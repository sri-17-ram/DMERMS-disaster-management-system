package com.dmerms.service;

import com.dmerms.entity.Disaster;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.ResourceRepository;
import com.dmerms.repository.RescueTeamRepository;
import com.dmerms.repository.SOSRepository;
import com.dmerms.repository.IncidentActivityRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;
import java.util.stream.Collectors;

@Service
@Slf4j
public class AIAssistantService {

    private final ChatClient chatClient;
    private final DisasterRepository disasterRepository;
    private final ResourceRepository resourceRepository;
    private final RescueTeamRepository rescueTeamRepository;
    private final SOSRepository sosRepository;
    private final DashboardStatisticsService statisticsService;
    private final IncidentActivityRepository activityRepository;

    public AIAssistantService(
            ChatClient.Builder chatClientBuilder,
            DisasterRepository disasterRepository,
            ResourceRepository resourceRepository,
            RescueTeamRepository rescueTeamRepository,
            SOSRepository sosRepository,
            DashboardStatisticsService statisticsService,
            IncidentActivityRepository activityRepository) {
        this.chatClient = chatClientBuilder
            .defaultSystem("You are the EOC AI Assistant for the Disaster Management and Emergency Response System (DMERMS). You provide highly accurate, concise, and professional operational intelligence to disaster commanders. Answer questions concisely.")
            .build();
        this.disasterRepository = disasterRepository;
        this.resourceRepository = resourceRepository;
        this.rescueTeamRepository = rescueTeamRepository;
        this.sosRepository = sosRepository;
        this.statisticsService = statisticsService;
        this.activityRepository = activityRepository;
    }

    private String getContextForIncident(Long incidentId) {
        Disaster disaster = disasterRepository.findById(incidentId).orElse(null);
        if (disaster == null) return "No disaster found with ID: " + incidentId;

        long sosCount = sosRepository.count();
        long activeDisasters = statisticsService.activeDisasters();
        
        String assignedResources = resourceRepository.findAll().stream()
            .filter(r -> r.getAssignedDisaster() != null && r.getAssignedDisaster().getId().equals(incidentId))
            .map(r -> r.getName() + " (" + r.getQuantity() + ")")
            .collect(Collectors.joining(", "));

        String context = String.format(
            "Current Disaster: %s\nType: %s\nPriority: %s\nStatus: %s\nLocation: %s, %s\nAssigned Resources: %s\nTotal active disasters globally: %d\nGlobal SOS count: %d\n",
            disaster.getTitle(), disaster.getType(), disaster.getPriority(), disaster.getStatus(), 
            disaster.getLocation(), disaster.getDistrict(),
            assignedResources.isEmpty() ? "None" : assignedResources,
            activeDisasters, sosCount
        );
        return context;
    }

    public String generateIncidentSummary(Long incidentId) {
        String context = getContextForIncident(incidentId);
        String prompt = "Based on the following incident context, generate a concise, professional executive summary (max 3 paragraphs) suitable for a situation report. Context:\n" + context;
        return callAi(prompt);
    }

    public String recommendResources(Long incidentId) {
        String context = getContextForIncident(incidentId);
        String prompt = "Based on the following incident context, recommend additional resources needed and explain why. Context:\n" + context;
        return callAi(prompt);
    }

    public String recommendEvacuationPlan(Long incidentId) {
        String context = getContextForIncident(incidentId);
        String prompt = "Based on the following incident context, provide a detailed step-by-step evacuation plan for civilians in the affected area. Context:\n" + context;
        return callAi(prompt);
    }

    public String generateSituationReport(Long incidentId) {
        String context = getContextForIncident(incidentId);
        String prompt = "Based on the following incident context, generate a comprehensive Situation Report (SitRep) including current status, risks, and next steps. Context:\n" + context;
        return callAi(prompt);
    }

    public String answerEmergencyQuestion(String question) {
        String prompt = "Answer the following emergency management question professionally and concisely: " + question;
        return callAi(prompt);
    }

    private String callAi(String prompt) {
        String apiKey = System.getenv("GEMINI_API_KEY");
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return "AI service is currently in standby mode (Missing Configuration). Please provide a valid Gemini API key to activate the intelligent assistant.";
        }
        try {
            return chatClient.prompt().user(prompt).call().content();
        } catch (Exception e) {
            log.error("AI call failed: {}", e.getMessage());
            return "Failed to generate AI response. Please try again.";
        }
    }
}
