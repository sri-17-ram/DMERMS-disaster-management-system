package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.entity.VolunteerProfile;
import com.dmerms.service.VolunteerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/volunteers")
@RequiredArgsConstructor
public class VolunteerController {
    
    private final VolunteerService volunteerService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'VOLUNTEER', 'FIELD_AGENT')")
    public ResponseEntity<ApiResponse<List<VolunteerProfile>>> getAllVolunteers() {
        return ResponseEntity.ok(ApiResponse.success(volunteerService.getAllVolunteers()));
    }

    @GetMapping("/profile/{userId}")
    public ResponseEntity<ApiResponse<VolunteerProfile>> getProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(volunteerService.getProfile(userId)));
    }

    @PutMapping("/profile/{userId}")
    public ResponseEntity<ApiResponse<VolunteerProfile>> updateProfile(@PathVariable Long userId, @RequestBody VolunteerProfile updates) {
        return ResponseEntity.ok(ApiResponse.success(volunteerService.updateProfile(userId, updates), "Profile updated successfully"));
    }

    @PutMapping("/{id}/verify")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<VolunteerProfile>> verifyVolunteer(
            @PathVariable Long id, 
            @RequestParam(required = false) Boolean isVerified,
            @RequestParam(required = false) Boolean isTrained,
            @RequestParam(required = false) String trainingStatus) {
        return ResponseEntity.ok(ApiResponse.success(volunteerService.verifyVolunteer(id, isVerified, isTrained, trainingStatus), "Verification updated successfully"));
    }
}
