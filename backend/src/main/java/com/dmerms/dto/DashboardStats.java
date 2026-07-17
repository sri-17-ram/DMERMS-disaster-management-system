package com.dmerms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStats {
    private long activeDisasters;
    private long deployedTeams;
    private long availableResources;
    private long alertsSentToday;
    private long ongoingOperations;
    private long totalUsers;
    private long unresolvedReports;
    private long criticalDisasters;
}
