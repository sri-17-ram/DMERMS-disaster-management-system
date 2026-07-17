package com.dmerms.service;

import com.dmerms.entity.NotificationSubscription;
import com.dmerms.entity.User;
import com.dmerms.repository.NotificationSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OneSignalService {

    private final NotificationSubscriptionRepository subscriptionRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${onesignal.app.id:}")
    private String appId;

    @Value("${onesignal.api.key:}")
    private String apiKey;

    private static final String ONESIGNAL_API_URL = "https://onesignal.com/api/v1/notifications";

    public void sendToAll(String title, String body, String clickAction) {
        List<NotificationSubscription> subscriptions = subscriptionRepository.findAll();
        sendNotifications(subscriptions, title, body, clickAction);
    }

    public void sendToRole(User.Role role, String title, String body, String clickAction) {
        List<NotificationSubscription> subscriptions = subscriptionRepository.findByRole(role);
        sendNotifications(subscriptions, title, body, clickAction);
    }

    public void sendToDistrict(String district, String title, String body, String clickAction) {
        List<NotificationSubscription> subscriptions = subscriptionRepository.findByDistrict(district);
        sendNotifications(subscriptions, title, body, clickAction);
    }

    public void sendToUser(Long userId, String title, String body, String clickAction) {
        List<NotificationSubscription> subscriptions = subscriptionRepository.findByUserId(userId);
        sendNotifications(subscriptions, title, body, clickAction);
    }

    public void sendTest(String title, String body) {
        sendToAll(title, body, null);
    }

    private void sendNotifications(List<NotificationSubscription> subscriptions, String title, String body, String clickAction) {
        if (subscriptions == null || subscriptions.isEmpty()) {
            log.info("No OneSignal subscriptions found for this target.");
            return;
        }
        
        List<String> playerIds = subscriptions.stream()
                .map(NotificationSubscription::getSubscriptionId)
                .distinct()
                .collect(Collectors.toList());

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Basic " + apiKey);

            Map<String, Object> payload = new HashMap<>();
            payload.put("app_id", appId);
            payload.put("include_player_ids", playerIds);
            
            Map<String, String> contents = new HashMap<>();
            contents.put("en", body);
            payload.put("contents", contents);
            
            Map<String, String> headings = new HashMap<>();
            headings.put("en", title);
            payload.put("headings", headings);
            
            if (clickAction != null && !clickAction.isEmpty()) {
                payload.put("url", clickAction);
            }

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);
            Map response = restTemplate.postForObject(ONESIGNAL_API_URL, request, Map.class);
            log.info("Successfully sent OneSignal notification to {} recipients: {}", playerIds.size(), response);
        } catch (Exception e) {
            log.error("Failed to send OneSignal notification: {}", e.getMessage());
        }
    }
}
