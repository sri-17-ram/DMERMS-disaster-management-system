package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.dto.DecisionSupportRequest;
import com.dmerms.dto.DecisionSupportResponse;
import com.dmerms.dto.EmergencyIntelligenceResponse;
import com.dmerms.service.AIEmergencyIntelligenceService;
import com.dmerms.service.AIService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/v1/ai")
@Tag(name = "AI Emergency Intelligence", description = "AI Emergency Intelligence and Decision Support endpoints")
public class AIController {

    private final AIService aiService;
    private final AIEmergencyIntelligenceService intelligenceService;

    public AIController(AIService aiService, AIEmergencyIntelligenceService intelligenceService) {
        this.aiService = aiService;
        this.intelligenceService = intelligenceService;
    }

    private static final Logger logger = LoggerFactory.getLogger(AIController.class);

    @GetMapping("/emergency-intelligence")
    @Operation(summary = "Get AI Emergency Intelligence & Decision Support analysis")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'FIELD_AGENT')")
    public ResponseEntity<ApiResponse<EmergencyIntelligenceResponse>> getEmergencyIntelligence() {
        logger.info("Fetching AI Emergency Intelligence data");
        EmergencyIntelligenceResponse response = intelligenceService.generateIntelligence();
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/decision-support")
    @Operation(summary = "Generate decision support plan based on location")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'FIELD_AGENT')")
    public ResponseEntity<ApiResponse<DecisionSupportResponse>> decisionSupport(@RequestBody DecisionSupportRequest request) {
        DecisionSupportResponse response = aiService.getDecisionSupport(request.getLat(), request.getLng());
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}

