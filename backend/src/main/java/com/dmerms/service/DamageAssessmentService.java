package com.dmerms.service;

import com.dmerms.entity.DamageAssessment;
import com.dmerms.entity.Disaster;
import com.dmerms.entity.User;
import com.dmerms.repository.DamageAssessmentRepository;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.messages.Media;
import org.springframework.core.io.FileSystemResource;
import org.springframework.stereotype.Service;
import org.springframework.util.MimeTypeUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class DamageAssessmentService {

    private final DamageAssessmentRepository damageAssessmentRepository;
    private final DisasterRepository disasterRepository;
    private final UserRepository userRepository;
    private final ChatClient.Builder chatClientBuilder;
    private final ObjectMapper objectMapper;

    private final String UPLOAD_DIR = "uploads/";

    public DamageAssessment analyzeAndSave(MultipartFile file, Long disasterId, String uploaderEmail) throws IOException {
        User uploader = userRepository.findByEmail(uploaderEmail).orElseThrow();
        Disaster disaster = disasterId != null ? disasterRepository.findById(disasterId).orElse(null) : null;

        File directory = new File(UPLOAD_DIR);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(UPLOAD_DIR + fileName);
        Files.write(filePath, file.getBytes());

        String imageUrl = "/uploads/" + fileName;

        // Perform Gemini Vision Analysis
        String promptText = "Analyze this disaster image. Provide the response as a raw JSON object with the following fields: 'damageLevel' (LOW, MEDIUM, HIGH, CRITICAL), 'confidence' (double 0.0-1.0), 'estimatedAffectedPeople' (integer), 'estimatedBuildingsDamaged' (integer), 'estimatedRoadBlockage' (boolean), 'summary' (string), 'recommendations' (array of strings). Do not use ```json markdown.";
        
        ChatClient chatClient = chatClientBuilder.build();
        
        String jsonResponse = null;
        try {
            var media = new Media(MimeTypeUtils.parseMimeType(file.getContentType()), new FileSystemResource(filePath.toFile()));
            var userMessage = new UserMessage(promptText, List.of(media));

            jsonResponse = chatClient.prompt().messages(userMessage).call().content();
        } catch (Exception e) {
            log.error("AI Vision analysis failed", e);
            throw new RuntimeException("Failed to analyze image using AI", e);
        }

        // Parse Response
        DamageAssessment assessment = DamageAssessment.builder()
                .disaster(disaster)
                .uploadedBy(uploader)
                .imageUrl(imageUrl)
                .build();

        try {
            jsonResponse = jsonResponse != null ? jsonResponse.trim() : "";
            if (jsonResponse.startsWith("```json")) {
                jsonResponse = jsonResponse.substring(7);
            } else if (jsonResponse.startsWith("```")) {
                jsonResponse = jsonResponse.substring(3);
            }
            if (jsonResponse.endsWith("```")) {
                jsonResponse = jsonResponse.substring(0, jsonResponse.length() - 3);
            }
            
            JsonNode root = objectMapper.readTree(jsonResponse);
            
            String levelStr = root.path("damageLevel").asText("MEDIUM");
            assessment.setDamageLevel(DamageAssessment.DamageLevel.valueOf(levelStr));
            assessment.setConfidence(root.path("confidence").asDouble(0.5));
            assessment.setEstimatedAffectedPeople(root.path("estimatedAffectedPeople").asInt(0));
            assessment.setEstimatedBuildingsDamaged(root.path("estimatedBuildingsDamaged").asInt(0));
            assessment.setEstimatedRoadBlockage(root.path("estimatedRoadBlockage").asBoolean(false));
            assessment.setSummary(root.path("summary").asText("No summary provided."));
            
            List<String> recs = new ArrayList<>();
            root.path("recommendations").forEach(node -> recs.add(node.asText()));
            assessment.setRecommendations(recs);

        } catch (Exception e) {
            log.warn("Failed to parse AI JSON response. Setting defaults.", e);
            assessment.setDamageLevel(DamageAssessment.DamageLevel.MEDIUM);
            assessment.setConfidence(0.0);
            assessment.setSummary("AI Analysis failed to generate a valid summary.");
            assessment.setRecommendations(List.of("Review image manually."));
        }

        return damageAssessmentRepository.save(assessment);
    }

    public List<DamageAssessment> getAllAssessments() {
        return damageAssessmentRepository.findAll();
    }

    public DamageAssessment getAssessment(Long id) {
        return damageAssessmentRepository.findById(id).orElseThrow();
    }

    public List<DamageAssessment> getAssessmentsForDisaster(Long disasterId) {
        return damageAssessmentRepository.findByDisasterId(disasterId);
    }

    public void deleteAssessment(Long id) {
        damageAssessmentRepository.deleteById(id);
    }
}
