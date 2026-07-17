package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.entity.NotificationSubscription;
import com.dmerms.entity.User;
import com.dmerms.repository.NotificationSubscriptionRepository;
import com.dmerms.repository.UserRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationSubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<String>> register(@RequestBody RegisterRequest request, Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Optional<NotificationSubscription> existing = subscriptionRepository.findBySubscriptionId(request.getSubscriptionId());
        
        if (existing.isPresent()) {
            NotificationSubscription sub = existing.get();
            sub.setUserId(user.getId());
            sub.setRole(user.getRole());
            sub.setDistrict(user.getDistrict());
            sub.setPlatform(request.getPlatform());
            sub.setBrowser(request.getBrowser());
            subscriptionRepository.save(sub);
        } else {
            NotificationSubscription sub = NotificationSubscription.builder()
                    .userId(user.getId())
                    .role(user.getRole())
                    .district(user.getDistrict())
                    .subscriptionId(request.getSubscriptionId())
                    .platform(request.getPlatform())
                    .browser(request.getBrowser())
                    .build();
            subscriptionRepository.save(sub);
        }
        
        return ResponseEntity.ok(ApiResponse.success("Subscription registered successfully"));
    }

    @DeleteMapping("/unregister/{subscriptionId}")
    public ResponseEntity<ApiResponse<String>> unregister(@PathVariable String subscriptionId) {
        subscriptionRepository.deleteBySubscriptionId(subscriptionId);
        return ResponseEntity.ok(ApiResponse.success("Subscription removed successfully"));
    }

    @Data
    public static class RegisterRequest {
        private String subscriptionId;
        private String platform;
        private String browser;
    }
}
