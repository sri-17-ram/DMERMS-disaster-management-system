package com.dmerms.controller;

import com.dmerms.entity.RescueTeam;
import com.dmerms.service.RescueTeamService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/v1/rescue-teams")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'FIELD_AGENT', 'VOLUNTEER')")
public class RescueTeamController {

    private final RescueTeamService rescueTeamService;

    @GetMapping
    public ResponseEntity<List<RescueTeam>> getAll() {
        return ResponseEntity.ok(rescueTeamService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RescueTeam> getById(@PathVariable Long id) {
        return ResponseEntity.ok(rescueTeamService.getById(id));
    }

    @PostMapping
    public ResponseEntity<RescueTeam> create(@Valid @RequestBody RescueTeam team) {
        return ResponseEntity.ok(rescueTeamService.create(team));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RescueTeam> update(@PathVariable Long id, @Valid @RequestBody RescueTeam team) {
        return ResponseEntity.ok(rescueTeamService.update(id, team));
    }

    @PutMapping("/{id}/deploy")
    public ResponseEntity<RescueTeam> deploy(@PathVariable Long id, @Valid @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(rescueTeamService.deployTeam(id, body.getOrDefault("location", "")));
    }

    @PutMapping("/{id}/recall")
    public ResponseEntity<RescueTeam> recall(@PathVariable Long id) {
        return ResponseEntity.ok(rescueTeamService.recallTeam(id));
    }

    @PutMapping("/{id}/available")
    public ResponseEntity<RescueTeam> markAvailable(@PathVariable Long id) {
        return ResponseEntity.ok(rescueTeamService.markAvailable(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        rescueTeamService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
