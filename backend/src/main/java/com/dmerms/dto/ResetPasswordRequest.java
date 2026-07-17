package com.dmerms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ResetPasswordRequest {
    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    @NotBlank(message = "OTP is required")
    private String otp;

    @NotBlank(message = "New password is required")
    @Pattern(regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[!@#$%^&*()_+\\-=?.,:;<>\\[\\]{}])[A-Za-z\\d!@#$%^&*()_+\\-=?.,:;<>\\[\\]{}]{8,32}$", message = "Password must contain: 8–32 characters, one uppercase letter, one lowercase letter, one number, and one special character")
    private String newPassword;
}
