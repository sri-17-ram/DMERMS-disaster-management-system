package com.dmerms.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmergencyIntelligenceResponse {
    private String riskLevel; // LOW, MEDIUM, HIGH, CRITICAL
    private Integer riskScore; // 0 - 100
    private Long incidentCount;
    private Long sosCount;
    private Integer clusterCount;
    private String assessment;
    private List<String> recommendations;
    private List<String> riskFactors;
    private List<PrioritizedIncidentDto> prioritizedIncidents;
    private List<IncidentClusterDto> clusters;
    private List<ResourceRecommendationDto> resourceRecommendations;
    private TrendAnalysisDto trendAnalysis;
    private String dataQuality; // GOOD, MODERATE, INSUFFICIENT_DATA
    private Boolean humanOversightRequired;
    private LocalDateTime lastAnalysisTime;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PrioritizedIncidentDto {
        private Long id;
        private String title;
        private String type;
        private String severity;
        private String priority;
        private String reason;
        private String location;
        private Double latitude;
        private Double longitude;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IncidentClusterDto {
        private Integer id;
        private Integer reportCount;
        private String areaName;
        private Double centerLat;
        private Double centerLng;
        private String severity;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResourceRecommendationDto {
        private String resourceType; // RESCUE_TEAM, MEDICAL, SHELTER
        private String name;
        private String recommendedAction;
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TrendAnalysisDto {
        private String status; // STABLE, INCREASING_INCIDENTS, INCREASING_SOS, INSUFFICIENT_DATA
        private String description;
        private List<String> trendFactors;
    }
}
