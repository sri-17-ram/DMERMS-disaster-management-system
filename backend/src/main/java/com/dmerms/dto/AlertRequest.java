package com.dmerms.dto;

import com.dmerms.entity.Alert;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertRequest {
    @NotBlank(message = "Message is required")
    @Size(max = 500, message = "Message must not exceed 500 characters")
    private String message;
    
    @NotNull(message = "Severity is required")
    private Alert.Severity severity;
    private Alert.RecipientType recipientType;
    private Long disasterId;
    private List<String> customPhoneNumbers;
}
