package com.dmerms.service;

import com.dmerms.dto.DashboardStats;
import com.dmerms.entity.Disaster;
import com.dmerms.entity.RescueOperation;
import com.dmerms.entity.RescueTeam;
import com.dmerms.entity.Resource;
import com.dmerms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final DisasterRepository disasterRepository;
    private final RescueTeamRepository teamRepository;
    private final ResourceRepository resourceRepository;
    private final AlertRepository alertRepository;
    private final RescueOperationRepository operationRepository;
    private final UserRepository userRepository;
    private final IncidentReportRepository reportRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public DashboardStats getStats() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        return DashboardStats.builder()
                .activeDisasters(disasterRepository.countByStatus(Disaster.Status.ACTIVE))
                .deployedTeams(teamRepository.countByStatus(RescueTeam.Status.DEPLOYED))
                .availableResources(resourceRepository.countByStatus(Resource.Status.AVAILABLE))
                .alertsSentToday(alertRepository.countAlertsSentToday(startOfDay))
                .ongoingOperations(operationRepository.countByStatus(RescueOperation.Status.ONGOING))
                .totalUsers(userRepository.count())
                .criticalDisasters(disasterRepository.countByStatus(Disaster.Status.ACTIVE))
                .build();
    }

    public void broadcastStats() {
        DashboardStats stats = getStats();
        messagingTemplate.convertAndSend("/topic/dashboard", stats);
    }
}
