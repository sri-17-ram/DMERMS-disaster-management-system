package com.dmerms.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MapInfrastructureResponse {
    private String id;
    private String type; // SHELTER, HOSPITAL
    private String name;
    private String status;
    private String description;
    private Integer capacity;
    private Double latitude;
    private Double longitude;
}
