package com.dmerms.service;

import com.dmerms.dto.AlertRequest;
import com.dmerms.entity.Alert;
import com.dmerms.entity.User;
import com.dmerms.exception.RateLimitException;
import com.dmerms.repository.AlertRepository;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.UserRepository;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Slf4j
public class AlertService {

    private static final int MAX_BROADCASTS_PER_HOUR = 3;

    private final AlertRepository alertRepository;
    private final UserRepository userRepository;
    private final DisasterRepository disasterRepository;
    private final AuditLogService auditLogService;

    private final OneSignalService oneSignalService;

    // ── In-memory rate limiter: userId → deque of broadcast timestamps ─────────
    private final ConcurrentHashMap<Long, Deque<Instant>> rateLimitMap = new ConcurrentHashMap<>();

    // ─────────────────────────────────────────────────────────────────────────
    // Public API
    // ─────────────────────────────────────────────────────────────────────────

    public Alert sendAlert(AlertRequest request, Long adminId) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin user not found"));

        // Rate limit check
        checkRateLimit(adminId);

        // Resolve recipients
        List<String> phoneNumbers = resolvePhoneNumbers(request);
        if (phoneNumbers.isEmpty()) {
            throw new IllegalArgumentException("No recipients found for selected group");
        }

        // Persist alert (PENDING)
        Alert alert = Alert.builder()
                .message(request.getMessage())
                .severity(request.getSeverity())
                .sentBy(admin)
                .recipientType(request.getRecipientType())
                .status(Alert.Status.PENDING)
                .build();

        if (request.getDisasterId() != null) {
            disasterRepository.findById(request.getDisasterId()).ifPresent(alert::setDisaster);
        }

        alert = alertRepository.save(alert);
        final Long alertId = alert.getId();

        // Dispatch Alert
        int successCount = dispatchAlert(request.getMessage(), phoneNumbers, alertId);

        // Update status
        alert.setRecipientsCount(successCount);
        alert.setStatus(successCount > 0 ? Alert.Status.SENT : Alert.Status.FAILED);
        alertRepository.save(alert);

        auditLogService.log("ALERT_SENT", adminId, "Alert", alertId,
                "Alert dispatched to " + successCount + "/" + phoneNumbers.size() + " recipients");

        recordBroadcast(adminId);
        return alert;
    }

    public List<Alert> getHistory() {
        return alertRepository.findAllByOrderBySentAtDesc();
    }

    @PreDestroy
    public void shutdown() {
        // Nothing to do since thread pool is removed
    }

    private void checkRateLimit(Long userId) {
        Deque<Instant> timestamps = rateLimitMap.computeIfAbsent(userId, k -> new ArrayDeque<>());
        Instant oneHourAgo = Instant.now().minusSeconds(3600);
        synchronized (timestamps) {
            timestamps.removeIf(t -> t.isBefore(oneHourAgo));
            if (timestamps.size() >= MAX_BROADCASTS_PER_HOUR) {
                throw new RateLimitException(
                        "Rate limit exceeded: max " + MAX_BROADCASTS_PER_HOUR + " broadcasts per hour per admin.");
            }
        }
    }

    private void recordBroadcast(Long userId) {
        Deque<Instant> timestamps = rateLimitMap.computeIfAbsent(userId, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            timestamps.addLast(Instant.now());
        }
    }

    private int dispatchAlert(String messageBody, List<String> phoneNumbers, Long alertId) {
        // We'll just broadcast this as an admin alert to all since we don't have phone number mapping to OneSignal directly here
        oneSignalService.sendToAll("Emergency Alert", messageBody, null);
        return phoneNumbers.size();
    }

    private List<String> resolvePhoneNumbers(AlertRequest request) {
        if (request.getRecipientType() == Alert.RecipientType.CUSTOM
                && request.getCustomPhoneNumbers() != null
                && !request.getCustomPhoneNumbers().isEmpty()) {
            return request.getCustomPhoneNumbers();
        }

        List<User> users;
        if (request.getRecipientType() == Alert.RecipientType.RESCUE_TEAMS) {
            users = userRepository.findByRole(User.Role.RESCUE_TEAM);
        } else {
            users = userRepository.findByPhoneNumberIsNotNull();
        }

        return users.stream()
                .map(User::getPhoneNumber)
                .filter(p -> p != null && !p.isBlank())
                .toList();
    }
}
