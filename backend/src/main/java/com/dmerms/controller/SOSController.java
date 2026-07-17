package com.dmerms.controller;

import com.dmerms.entity.SOS;
import com.dmerms.entity.User;
import com.dmerms.service.SOSService;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sos")
@RequiredArgsConstructor
public class SOSController {

    private final SOSService sosService;
    private final UserRepository userRepository;

    @PostMapping(consumes = "multipart/form-data")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<SOS> createSOS(@RequestPart("sos") SOS sos, @RequestPart(value = "photo", required = false) org.springframework.web.multipart.MultipartFile photo) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User citizen = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        sos.setCitizen(citizen);
        if (sos.getPhoneNumber() == null) {
            sos.setPhoneNumber(citizen.getPhoneNumber() != null ? citizen.getPhoneNumber() : "Unknown");
        }
        if (sos.getPriority() == null) {
            sos.setPriority("CRITICAL");
        }
        return ResponseEntity.ok(sosService.createSOS(sos, photo));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<List<SOS>> getCitizenSOSHistory() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User citizen = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(sosService.getCitizenSOSHistory(citizen.getId()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'FIELD_AGENT', 'VOLUNTEER')")
    public ResponseEntity<List<SOS>> getAllSOS() {
        return ResponseEntity.ok(sosService.getAll());
    }

    @PutMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<SOS> assignRescueTeam(@PathVariable Long id, @RequestParam Long teamId) {
        return ResponseEntity.ok(sosService.assignRescueTeam(id, teamId));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<SOS> updateStatus(@PathVariable Long id, @RequestParam SOS.Status status) {
        return ResponseEntity.ok(sosService.updateStatus(id, status));
    }
}
