package com.dmerms.dto;

import com.dmerms.entity.Resource;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ResourceMapDto {
    private Long id;
    private String resourceName;
    private Double latitude;
    private Double longitude;
    private Resource.Status availability;
    private Long assignedDisasterId;
}
