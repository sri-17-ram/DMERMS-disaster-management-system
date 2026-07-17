package com.dmerms.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AssignedResourceRequest {
    @NotBlank(message = "Resource type is required")
    private String resourceType;
    
    @NotBlank(message = "Team name is required")
    private String teamName;
    
    private Long assignedById;
}
