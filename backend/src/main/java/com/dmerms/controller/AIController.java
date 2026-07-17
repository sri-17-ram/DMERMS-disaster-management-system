package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.dto.AIChatRequest;
import com.dmerms.dto.AIChatResponse;
import com.dmerms.dto.DecisionSupportRequest;
import com.dmerms.dto.DecisionSupportResponse;
import com.dmerms.service.AIService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/v1/ai")
@Tag(name = "AI", description = "AI chat and decision support endpoints")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    private static final Logger logger = LoggerFactory.getLogger(AIController.class);

    @PostMapping("/chat")
    @Operation(summary = "Generate a chat response")
    public ResponseEntity<ApiResponse<AIChatResponse>> chat(@Valid @RequestBody AIChatRequest request) {
        logger.info("Received prompt: {}", request.getMessage());
        long startTime = System.currentTimeMillis();
        try {
            logger.info("Calling Gemini API...");
            String answer = aiService.generateResponse(request.getMessage());
            long timeTaken = System.currentTimeMillis() - startTime;
            logger.info("Received response in {} ms", timeTaken);
            return ResponseEntity.ok(ApiResponse.success(new AIChatResponse(answer)));
        } catch (Exception e) {
            long timeTaken = System.currentTimeMillis() - startTime;
            logger.error("Error occurred while calling Gemini after {} ms: {}", timeTaken, e.getMessage(), e);
            throw e;
        }
    }

    @PostMapping("/decision-support")
    @Operation(summary = "Generate decision support plan based on location")
    public ResponseEntity<ApiResponse<DecisionSupportResponse>> decisionSupport(@RequestBody DecisionSupportRequest request) {
        DecisionSupportResponse response = aiService.getDecisionSupport(request.getLat(), request.getLng());
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
