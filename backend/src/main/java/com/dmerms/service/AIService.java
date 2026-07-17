package com.dmerms.service;

import com.dmerms.dto.DecisionSupportResponse;
import com.dmerms.repository.ResourceRepository;
import com.dmerms.repository.RescueTeamRepository;
import com.dmerms.entity.Resource;
import com.dmerms.entity.RescueTeam;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AIService {

    private final ChatClient chatClient;
    private final ResourceRepository resourceRepository;
    private final RescueTeamRepository rescueTeamRepository;
    private final ObjectMapper objectMapper;
    private static final Logger logger = LoggerFactory.getLogger(AIService.class);

    public AIService(ChatClient.Builder chatClientBuilder, ResourceRepository resourceRepository, RescueTeamRepository rescueTeamRepository, ObjectMapper objectMapper) {
        this.chatClient = chatClientBuilder
            .defaultSystem("You are the EOC AI Assistant for the Disaster Management and Emergency Response System (DMERMS). You provide highly accurate, concise, and professional operational intelligence to disaster commanders. Answer questions concisely.")
            .build();
        this.resourceRepository = resourceRepository;
        this.rescueTeamRepository = rescueTeamRepository;
        this.objectMapper = objectMapper;
    }

    public String generateResponse(String message) {
        logger.info("Incoming prompt to Gemini: {}", message);
        String apiKey = System.getenv("GEMINI_API_KEY");
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return "AI service is currently in standby mode (Missing Configuration). Please provide a valid Gemini API key to activate the intelligent assistant.";
        }
        
        long startTime = System.currentTimeMillis();
        try {
            String response = chatClient
                .prompt()
                .user(message)
                .call()
                .content();
            long timeTaken = System.currentTimeMillis() - startTime;
            logger.info("Received response from Gemini in {} ms", timeTaken);
            return response;
        } catch (org.springframework.web.client.ResourceAccessException e) {
            logger.error("Network or timeout error while communicating with Gemini: {}", e.getMessage());
            return "Network/Timeout error communicating with AI provider. Please check Gemini configuration.";
        } catch (Exception e) {
            logger.error("Failed to generate AI response from Gemini. Error: {}", e.getMessage());
            return "AI service is currently unavailable. Please verify the Gemini API key.";
        }
    }

    public DecisionSupportResponse getDecisionSupport(Double lat, Double lng) {
        logger.info("Generating Decision Support via Gemini...");
        
        String apiKey = System.getenv("GEMINI_API_KEY");
        if (apiKey == null || apiKey.trim().isEmpty()) {
            DecisionSupportResponse fallback = new DecisionSupportResponse();
            fallback.setPriority("UNKNOWN");
            fallback.setActionPlan(List.of("AI service is currently in standby mode (Missing Configuration). Please provide a valid Gemini API key."));
            return fallback;
        }

        long startTime = System.currentTimeMillis();
        
        List<Resource> shelters = resourceRepository.findByType(Resource.ResourceType.SHELTER).stream().limit(5).collect(Collectors.toList());
        List<Resource> hospitals = resourceRepository.findByType(Resource.ResourceType.MEDICAL).stream().limit(5).collect(Collectors.toList());
        List<RescueTeam> teams = rescueTeamRepository.findByStatus(RescueTeam.Status.AVAILABLE).stream().limit(5).collect(Collectors.toList());
        
        String context = String.format("Current Coordinates: lat=%f, lng=%f.\nAvailable Shelters: %s\nAvailable Hospitals: %s\nAvailable Teams: %s",
            lat != null ? lat : 0.0, lng != null ? lng : 0.0,
            shelters.stream().map(s -> s.getName() + " (" + s.getLocation() + ")").collect(Collectors.joining(", ")),
            hospitals.stream().map(s -> s.getName() + " (" + s.getLocation() + ")").collect(Collectors.joining(", ")),
            teams.stream().map(s -> s.getTeamName() + " (" + s.getCurrentLocation() + ")").collect(Collectors.joining(", ")));
            
        String promptText = "You are a disaster management decision support AI. Based on the following context, recommend the nearest shelter, nearest hospital, and nearest team (with fabricated reasonable ETA/distances since exact coordinates are missing), a priority level (LOW, MEDIUM, HIGH, CRITICAL), and an action plan (list of steps). Context: " + context + "\nRESPOND ONLY WITH VALID JSON matching exactly this schema: { \"nearestShelter\": { \"name\": \"...\", \"distance\": \"...\", \"eta\": \"...\" }, \"nearestHospital\": { \"name\": \"...\", \"distance\": \"...\", \"eta\": \"...\" }, \"nearestTeam\": { \"name\": \"...\", \"distance\": \"...\", \"eta\": \"...\" }, \"priority\": \"CRITICAL\", \"actionPlan\": [\"...\", \"...\"] }. IMPORTANT: Return ONLY raw JSON. No markdown formatting. No ```json wrappers. No explanations. Just the JSON object starting with { and ending with }.";
        
        try {
            String jsonResponse = chatClient
                .prompt()
                .user(promptText)
                .call()
                .content();
                
            long timeTaken = System.currentTimeMillis() - startTime;
            logger.info("Received Decision Support response from Gemini in {} ms", timeTaken);
            
            // Robust parsing
            jsonResponse = jsonResponse != null ? jsonResponse.trim() : "";
            
            if (jsonResponse.startsWith("```json")) {
                jsonResponse = jsonResponse.substring(7);
            } else if (jsonResponse.startsWith("```")) {
                jsonResponse = jsonResponse.substring(3);
            }
            if (jsonResponse.endsWith("```")) {
                jsonResponse = jsonResponse.substring(0, jsonResponse.length() - 3);
            }
            
            jsonResponse = jsonResponse.trim();
            
            int startIndex = jsonResponse.indexOf('{');
            int endIndex = jsonResponse.lastIndexOf('}');
            
            if (startIndex >= 0 && endIndex >= startIndex) {
                jsonResponse = jsonResponse.substring(startIndex, endIndex + 1);
            }

            return objectMapper.readValue(jsonResponse, DecisionSupportResponse.class);
            
        } catch (Exception e) {
            logger.error("Failed to parse Decision Support JSON from Gemini. Error: {}", e.getMessage());
            DecisionSupportResponse fallback = new DecisionSupportResponse();
            fallback.setPriority("UNKNOWN");
            fallback.setActionPlan(List.of("Error communicating with AI or parsing response. Please review logs.", e.getMessage()));
            return fallback;
        }
    }
}
