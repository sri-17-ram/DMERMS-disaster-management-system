package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.dto.AlertRequest;
import com.dmerms.entity.Alert;
import com.dmerms.repository.UserRepository;
import com.dmerms.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;


    @PostMapping("/send")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendAlert(@Valid @RequestBody AlertRequest request,
                                                          Authentication auth) {
        String email = auth.getName();
        Long adminId = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();

        Alert alert = alertService.sendAlert(request, adminId);

        Map<String, Object> payload = new HashMap<>();
        payload.put("alert", alert);
        payload.put("recipientsCount", alert.getRecipientsCount());
        payload.put("status", alert.getStatus());

        messagingTemplate.convertAndSend("/topic/alerts", payload);

        return ResponseEntity.ok(ApiResponse.success(payload, "Alert broadcasted successfully"));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<Alert>>> getHistory() {
        return ResponseEntity.ok(ApiResponse.success(alertService.getHistory()));
    }
}
