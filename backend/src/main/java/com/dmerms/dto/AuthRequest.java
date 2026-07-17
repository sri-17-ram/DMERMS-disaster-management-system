package com.dmerms.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;
import com.dmerms.entity.User;

@Data
public class AuthRequest {

    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Pattern(regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[!@#$%^&*()_+\\-=?.,:;<>\\[\\]{}])[A-Za-z\\d!@#$%^&*()_+\\-=?.,:;<>\\[\\]{}]{8,32}$", message = "Password must contain: 8–32 characters, one uppercase letter, one lowercase letter, one number, and one special character")
    private String password;

    private User.Role role;

    private String phoneNumber;
}
