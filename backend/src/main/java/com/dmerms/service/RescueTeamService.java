package com.dmerms.service;

import com.dmerms.entity.RescueTeam;
import com.dmerms.repository.RescueTeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RescueTeamService {

    private final RescueTeamRepository rescueTeamRepository;
    private final AuditLogService auditLogService;

    public List<RescueTeam> getAll() {
        return rescueTeamRepository.findAll();
    }

    public RescueTeam getById(Long id) {
        return rescueTeamRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rescue team not found: " + id));
    }

    public RescueTeam create(RescueTeam team) {
        RescueTeam saved = rescueTeamRepository.save(team);
        auditLogService.log("TEAM_CREATED", null, "RescueTeam", saved.getId(), "Created: " + saved.getTeamName());
        return saved;
    }

    public RescueTeam update(Long id, RescueTeam updated) {
        RescueTeam existing = getById(id);
        existing.setTeamName(updated.getTeamName());
        existing.setLeaderName(updated.getLeaderName());
        existing.setContactNumber(updated.getContactNumber());
        existing.setStatus(updated.getStatus());
        existing.setCurrentLocation(updated.getCurrentLocation());
        existing.setCapacity(updated.getCapacity());
        return rescueTeamRepository.save(existing);
    }

    public RescueTeam deployTeam(Long id, String location) {
        RescueTeam team = getById(id);
        team.setStatus(RescueTeam.Status.DEPLOYED);
        team.setCurrentLocation(location);
        RescueTeam saved = rescueTeamRepository.save(team);
        auditLogService.log("TEAM_DEPLOYED", null, "RescueTeam", id, "Deployed to: " + location);
        return saved;
    }

    public RescueTeam recallTeam(Long id) {
        RescueTeam team = getById(id);
        team.setStatus(RescueTeam.Status.RETURNING);
        auditLogService.log("TEAM_RECALLED", null, "RescueTeam", id, "Recalled team: " + team.getTeamName());
        return rescueTeamRepository.save(team);
    }

    public RescueTeam markAvailable(Long id) {
        RescueTeam team = getById(id);
        team.setStatus(RescueTeam.Status.AVAILABLE);
        return rescueTeamRepository.save(team);
    }

    public void delete(Long id) {
        rescueTeamRepository.deleteById(id);
    }

    public List<RescueTeam> getByStatus(RescueTeam.Status status) {
        return rescueTeamRepository.findByStatus(status);
    }
}
