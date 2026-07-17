package com.dmerms.service;

import com.dmerms.entity.Disaster;
import com.dmerms.entity.Resource;
import com.dmerms.entity.User;
import com.dmerms.repository.AssignedResourceRepository;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.RescueTeamRepository;
import com.dmerms.repository.ResourceRepository;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardStatisticsService {

    private final DisasterRepository disasterRepository;
    private final UserRepository userRepository;
    private final RescueTeamRepository rescueTeamRepository;
    private final ResourceRepository resourceRepository;
    private final AssignedResourceRepository assignedResourceRepository;

    public long totalDisasters() {
        return disasterRepository.count();
    }

    public long activeDisasters() {
        return disasterRepository.countByStatus(Disaster.Status.ACTIVE);
    }

    public long criticalDisasters() {
        // We use Priority.CRITICAL and status != CLOSED (or ACTIVE) based on the requirement
        return disasterRepository.findByPriority(Disaster.Priority.CRITICAL).stream()
                .filter(d -> d.getStatus() != Disaster.Status.CLOSED)
                .count();
    }

    public long resolvedDisasters() {
        return disasterRepository.countByStatus(Disaster.Status.CLOSED);
    }

    public long totalCitizens() {
        return userRepository.countByRole(User.Role.CITIZEN);
    }

    public long totalVolunteers() {
        return userRepository.countByRole(User.Role.VOLUNTEER);
    }

    public long totalRescueTeams() {
        return rescueTeamRepository.count();
    }

    public long totalResources() {
        return resourceRepository.count();
    }

    public long assignedResources() {
        return assignedResourceRepository.count();
    }

    public long availableResources() {
        return resourceRepository.countByStatus(Resource.Status.AVAILABLE);
    }
}
