package com.dmerms.controller;

import com.dmerms.service.AIAssistantService;
import lombok.RequiredArgsConstructor;
import lombok.Data;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai-assistant")
@RequiredArgsConstructor
public class AIAssistantController {

    private final AIAssistantService aiService;

    @PostMapping("/incident-summary/{incidentId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<String> generateIncidentSummary(@PathVariable Long incidentId) {
        return ResponseEntity.ok(aiService.generateIncidentSummary(incidentId));
    }

    @PostMapping("/resource-recommendation/{incidentId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<String> recommendResources(@PathVariable Long incidentId) {
        return ResponseEntity.ok(aiService.recommendResources(incidentId));
    }

    @PostMapping("/evacuation-plan/{incidentId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<String> recommendEvacuationPlan(@PathVariable Long incidentId) {
        return ResponseEntity.ok(aiService.recommendEvacuationPlan(incidentId));
    }

    @PostMapping("/situation-report/{incidentId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<String> generateSituationReport(@PathVariable Long incidentId) {
        return ResponseEntity.ok(aiService.generateSituationReport(incidentId));
    }

    @PostMapping("/chat")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'FIELD_AGENT', 'VOLUNTEER', 'CITIZEN')")
    public ResponseEntity<String> chat(@RequestBody ChatRequest request) {
        return ResponseEntity.ok(aiService.answerEmergencyQuestion(request.getMessage()));
    }

    @Data
    public static class ChatRequest {
        private String message;
    }
}
