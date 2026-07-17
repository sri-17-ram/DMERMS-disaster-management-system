package com.dmerms.controller;

import com.dmerms.entity.User;
import com.dmerms.service.OneSignalService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/notifications")
@RequiredArgsConstructor
public class AdminNotificationController {

    private final OneSignalService oneSignalService;

    @PostMapping("/send")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ResponseEntity<?> sendNotification(@RequestBody NotificationRequest request) {
        if (request.getAudience() == null) {
            return ResponseEntity.badRequest().body("Audience is required");
        }

        switch (request.getAudience().toUpperCase()) {
            case "ALL":
                oneSignalService.sendToAll(request.getTitle(), request.getBody(), request.getClickAction());
                break;
            case "ROLE":
                if (request.getRole() == null) return ResponseEntity.badRequest().body("Role is required");
                oneSignalService.sendToRole(request.getRole(), request.getTitle(), request.getBody(), request.getClickAction());
                break;
            case "DISTRICT":
                if (request.getDistrict() == null) return ResponseEntity.badRequest().body("District is required");
                oneSignalService.sendToDistrict(request.getDistrict(), request.getTitle(), request.getBody(), request.getClickAction());
                break;
            case "USER":
                if (request.getUserId() == null) return ResponseEntity.badRequest().body("UserId is required");
                oneSignalService.sendToUser(request.getUserId(), request.getTitle(), request.getBody(), request.getClickAction());
                break;
            default:
                return ResponseEntity.badRequest().body("Invalid audience type");
        }

        return ResponseEntity.ok("Notification sent successfully");
    }

    @Data
    public static class NotificationRequest {
        private String audience; // "ALL", "ROLE", "DISTRICT", "USER"
        private User.Role role;
        private String district;
        private Long userId;
        private String title;
        private String body;
        private String type; // "EMERGENCY", "INFO", etc.
        private String clickAction;
    }
}
