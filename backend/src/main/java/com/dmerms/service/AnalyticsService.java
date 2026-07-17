package com.dmerms.service;

import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.SOSRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {
    
    private final DisasterRepository disasterRepository;
    private final SOSRepository sosRepository;
    private final ChatClient.Builder chatClientBuilder;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        long totalDisasters = disasterRepository.count();
        long totalSOS = sosRepository.count();
        stats.put("totalDisasters", totalDisasters);
        stats.put("totalSOS", totalSOS);
        stats.put("activeDisasters", disasterRepository.findAll().stream().filter(d -> "ACTIVE".equals(d.getStatus())).count());
        stats.put("criticalDisasters", disasterRepository.findAll().stream().filter(d -> "CRITICAL".equals(d.getPriority())).count());
        return stats;
    }

    public String generatePredictiveAnalysis() {
        String promptText = "Based on general disaster management data, provide predictive analysis including risk prediction, disaster trend prediction, resource demand prediction, and emergency preparedness suggestions. Return as JSON.";
        try {
            ChatClient chatClient = chatClientBuilder.build();
            return chatClient.prompt().user(promptText).call().content();
        } catch (Exception e) {
            log.error("Failed to generate predictive analysis", e);
            return "{\"error\": \"AI prediction unavailable\"}";
        }
    }
}
