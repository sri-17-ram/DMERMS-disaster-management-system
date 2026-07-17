package com.dmerms.controller;

import com.dmerms.entity.DamageAssessment;
import com.dmerms.service.DamageAssessmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ai/damage-assessment")
@RequiredArgsConstructor
public class DamageAssessmentController {

    private final DamageAssessmentService damageAssessmentService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<DamageAssessment> uploadAssessment(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "disasterId", required = false) Long disasterId) {
        
        try {
            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            DamageAssessment assessment = damageAssessmentService.analyzeAndSave(file, disasterId, email);
            return ResponseEntity.ok(assessment);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DamageAssessment>> getAllAssessments() {
        return ResponseEntity.ok(damageAssessmentService.getAllAssessments());
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DamageAssessment> getAssessment(@PathVariable Long id) {
        return ResponseEntity.ok(damageAssessmentService.getAssessment(id));
    }

    @GetMapping("/disaster/{disasterId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DamageAssessment>> getAssessmentsForDisaster(@PathVariable Long disasterId) {
        return ResponseEntity.ok(damageAssessmentService.getAssessmentsForDisaster(disasterId));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ResponseEntity<?> deleteAssessment(@PathVariable Long id) {
        damageAssessmentService.deleteAssessment(id);
        return ResponseEntity.ok().build();
    }
}
