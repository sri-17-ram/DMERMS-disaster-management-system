package com.dmerms.dto;

import lombok.Data;
import java.util.List;

@Data
public class DecisionSupportResponse {
    private LocationInfo nearestShelter;
    private LocationInfo nearestHospital;
    private LocationInfo nearestTeam;
    private String priority;
    private List<String> actionPlan;
    
    @Data
    public static class LocationInfo {
        private String name;
        private String distance;
        private String eta;
    }
}
