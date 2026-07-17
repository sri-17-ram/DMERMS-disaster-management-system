package com.dmerms.service;

import com.dmerms.entity.Disaster;
import com.dmerms.entity.RescueOperation;
import com.dmerms.entity.RescueTeam;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.RescueOperationRepository;
import com.dmerms.repository.RescueTeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OperationService {

    private final RescueOperationRepository operationRepository;
    private final DisasterRepository disasterRepository;
    private final RescueTeamRepository teamRepository;
    private final AuditLogService auditLogService;
    private final OneSignalService oneSignalService;

    public List<RescueOperation> getAll() {
        return operationRepository.findAll();
    }

    public RescueOperation getById(Long id) {
        return operationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Operation not found: " + id));
    }

    public RescueOperation create(RescueOperation operation, Long disasterId, Long teamId) {
        Disaster disaster = disasterRepository.findById(disasterId)
                .orElseThrow(() -> new RuntimeException("Disaster not found"));
        RescueTeam team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));

        operation.setDisaster(disaster);
        operation.setTeam(team);
        operation.setStartTime(LocalDateTime.now());
        operation.setStatus(RescueOperation.Status.ONGOING);

        team.setStatus(RescueTeam.Status.DEPLOYED);
        teamRepository.save(team);

        RescueOperation saved = operationRepository.save(operation);
        auditLogService.log("OPERATION_STARTED", null, "RescueOperation", saved.getId(),
                "Operation: " + saved.getOperationName());
        
        oneSignalService.sendToRole(
                com.dmerms.entity.User.Role.RESCUE_TEAM_COORDINATOR, 
                "Operation Started: " + saved.getOperationName(), 
                "Team " + team.getTeamName() + " has been deployed for " + disaster.getTitle(), 
                "/dashboard/operations"
        );
        return saved;
    }

    public RescueOperation updateOutcome(Long id, Integer survivors, Integer fatalities, String notes) {
        RescueOperation operation = getById(id);
        operation.setSurvivorsRescued(survivors);
        operation.setFatalities(fatalities);
        operation.setNotes(notes);
        return operationRepository.save(operation);
    }

    public RescueOperation completeOperation(Long id) {
        RescueOperation operation = getById(id);
        operation.setStatus(RescueOperation.Status.COMPLETED);
        operation.setEndTime(LocalDateTime.now());
        operation.getTeam().setStatus(RescueTeam.Status.RETURNING);
        teamRepository.save(operation.getTeam());
        auditLogService.log("OPERATION_COMPLETED", null, "RescueOperation", id, "Completed");
        return operationRepository.save(operation);
    }

    public RescueOperation abortOperation(Long id) {
        RescueOperation operation = getById(id);
        operation.setStatus(RescueOperation.Status.ABORTED);
        operation.setEndTime(LocalDateTime.now());
        auditLogService.log("OPERATION_ABORTED", null, "RescueOperation", id, "Aborted");
        return operationRepository.save(operation);
    }

    public List<RescueOperation> getByStatus(RescueOperation.Status status) {
        return operationRepository.findByStatus(status);
    }
}
