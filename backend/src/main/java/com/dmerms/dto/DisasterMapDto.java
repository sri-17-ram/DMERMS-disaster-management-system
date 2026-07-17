package com.dmerms.dto;

import com.dmerms.entity.Disaster;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class DisasterMapDto {
    private Long id;
    private String title;
    private Disaster.DisasterType disasterType;
    private Disaster.Priority priority;
    private Disaster.Status status;
    private Double latitude;
    private Double longitude;
    private String district;
    private LocalDateTime createdAt;
}
