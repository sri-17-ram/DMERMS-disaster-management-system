package com.dmerms.controller;

import com.dmerms.dto.DashboardStats;
import com.dmerms.entity.AuditLog;
import com.dmerms.entity.Disaster;
import com.dmerms.entity.IncidentActivity;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.IncidentActivityRepository;
import com.dmerms.service.AuditLogService;
import com.dmerms.service.DashboardService;
import com.dmerms.service.DashboardStatisticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final AuditLogService auditLogService;
    private final DashboardStatisticsService statisticsService;
    private final DisasterRepository disasterRepository;
    private final IncidentActivityRepository activityRepository;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStats> getStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/dashboard/statistics")
    public ResponseEntity<java.util.Map<String, Long>> getDashboardStatistics() {
        return ResponseEntity.ok(java.util.Map.of(
            "totalDisasters", statisticsService.totalDisasters(),
            "activeDisasters", statisticsService.activeDisasters(),
            "criticalDisasters", statisticsService.criticalDisasters(),
            "resolvedDisasters", statisticsService.resolvedDisasters(),
            "totalCitizens", statisticsService.totalCitizens(),
            "totalVolunteers", statisticsService.totalVolunteers(),
            "totalRescueTeams", statisticsService.totalRescueTeams(),
            "totalResources", statisticsService.totalResources(),
            "assignedResources", statisticsService.assignedResources(),
            "availableResources", statisticsService.availableResources()
        ));
    }

    @GetMapping("/dashboard/recent-incidents")
    public ResponseEntity<List<Disaster>> getRecentIncidents() {
        return ResponseEntity.ok(disasterRepository.findTop10ByOrderByCreatedAtDesc());
    }

    @GetMapping("/dashboard/live-activities")
    public ResponseEntity<List<IncidentActivity>> getLiveActivities() {
        return ResponseEntity.ok(activityRepository.findTop20ByOrderByTimestampDesc());
    }

    @GetMapping("/dashboard/critical-incidents")
    public ResponseEntity<List<Disaster>> getCriticalIncidents() {
        return ResponseEntity.ok(disasterRepository.findByPriorityAndStatusNot(Disaster.Priority.CRITICAL, Disaster.Status.CLOSED));
    }

    @GetMapping("/audit/logs")
    public ResponseEntity<List<AuditLog>> getAuditLogs(@RequestParam(defaultValue = "50") int limit) {
        return ResponseEntity.ok(auditLogService.getRecentLogs(limit));
    }
}
