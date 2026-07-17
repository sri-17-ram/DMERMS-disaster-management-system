package com.dmerms.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LocationResponse {
    private Long userId;
    private String name;
    private String role;
    private Double latitude;
    private Double longitude;
    private String updatedAt;
}