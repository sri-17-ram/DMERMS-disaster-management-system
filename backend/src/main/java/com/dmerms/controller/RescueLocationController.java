package com.dmerms.controller;

import com.dmerms.entity.RescueLocation;
import com.dmerms.service.RescueLocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rescue")
@RequiredArgsConstructor
public class RescueLocationController {

    private final RescueLocationService locationService;

    @PostMapping("/location")
    @PreAuthorize("hasRole('RESCUE_TEAM')")
    public ResponseEntity<RescueLocation> updateLocation(@RequestBody RescueLocation location) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(locationService.updateLocation(email, location));
    }

    @GetMapping("/live")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<List<RescueLocation>> getLiveLocations() {
        return ResponseEntity.ok(locationService.getAllActiveTeams());
    }

    @GetMapping("/nearest")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<RescueLocation> getNearestTeam(@RequestParam double latitude, @RequestParam double longitude) {
        return ResponseEntity.ok(locationService.getNearestTeam(latitude, longitude));
    }
}
