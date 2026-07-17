package com.dmerms.service;

import com.dmerms.dto.AlertRequest;
import com.dmerms.entity.Alert;
import com.dmerms.entity.Disaster;
import com.dmerms.entity.Resource;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.RescueOperationRepository;
import com.dmerms.repository.ResourceRepository;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ScheduledTaskService {

    private final DisasterRepository disasterRepository;
    private final ResourceRepository resourceRepository;
    private final AlertService alertService;
    private final UserRepository userRepository;
    private final DashboardService dashboardService;

    // Every 15 seconds - broadcast dashboard stats via WebSocket
    @Scheduled(fixedDelay = 15000)
    public void broadcastDashboardStats() {
        try {
            dashboardService.broadcastStats();
        } catch (Exception e) {
            log.error("Failed to broadcast dashboard stats: {}", e.getMessage());
        }
    }

    // Every 5 minutes - check critical disasters without teams
    @Scheduled(fixedDelay = 300000)
    public void checkCriticalDisastersWithoutTeams() {
        LocalDateTime thirtyMinutesAgo = LocalDateTime.now().minusMinutes(30);
        List<Disaster> criticalDisasters = disasterRepository.findCriticalDisastersOlderThan(thirtyMinutesAgo);

        if (!criticalDisasters.isEmpty()) {
            criticalDisasters.forEach(disaster -> {
                log.warn("ALERT: Critical disaster '{}' has been active for 30+ minutes without escalation!", disaster.getTitle());
                // Send admin alert
                userRepository.findByRole(com.dmerms.entity.User.Role.ADMIN)
                        .stream()
                        .findFirst()
                        .ifPresent(admin -> {
                            AlertRequest req = AlertRequest.builder()
                                    .message("⚠️ CRITICAL: Disaster '" + disaster.getTitle() + "' in " + disaster.getLocation() +
                                             " has been active for 30+ minutes. Immediate action required!")
                                    .severity(Alert.Severity.CRITICAL)
                                    .recipientType(Alert.RecipientType.ALL)
                                    .disasterId(disaster.getId())
                                    .build();
                            try {
                                alertService.sendAlert(req, admin.getId());
                            } catch (Exception e) {
                                log.error("Failed to send auto-escalation alert: {}", e.getMessage());
                            }
                        });
            });
        }
    }

    // Every 10 minutes - check resource depletion
    @Scheduled(fixedDelay = 600000)
    public void checkResourceDepletion() {
        List<Resource> lowStock = resourceRepository.findLowStockResources();
        if (!lowStock.isEmpty()) {
            String resourceNames = lowStock.stream()
                    .map(r -> r.getName() + " (" + r.getQuantity() + " " + r.getUnit() + " left)")
                    .reduce("", (a, b) -> a.isEmpty() ? b : a + ", " + b);

            log.warn("Low stock resources detected: {}", resourceNames);

            userRepository.findByRole(com.dmerms.entity.User.Role.ADMIN)
                    .stream()
                    .findFirst()
                    .ifPresent(admin -> {
                        AlertRequest req = AlertRequest.builder()
                                .message("⚠️ LOW STOCK ALERT: Resources critically low - " + resourceNames + ". Restock immediately!")
                                .severity(Alert.Severity.HIGH)
                                .recipientType(Alert.RecipientType.ALL)
                                .build();
                        try {
                            alertService.sendAlert(req, admin.getId());
                        } catch (Exception e) {
                            log.error("Failed to send depletion alert: {}", e.getMessage());
                        }
                    });
        }
    }
}
