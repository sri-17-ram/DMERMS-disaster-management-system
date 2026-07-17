package com.dmerms.dto;

import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ProfileUpdateRequest {
    private String name;
    private String phoneNumber;
    private String district;
    private String profileImage;
    private String currentPassword;
    @Pattern(regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[!@#$%^&*()_+\\-=?.,:;<>\\[\\]{}])[A-Za-z\\d!@#$%^&*()_+\\-=?.,:;<>\\[\\]{}]{8,32}$", message = "Password must contain: 8–32 characters, one uppercase letter, one lowercase letter, one number, and one special character")
    private String newPassword;
}
