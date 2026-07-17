package com.dmerms.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ResendOtpRequest {
    @NotBlank(message = "Phone number is required")
    private String phoneNumber;
}
