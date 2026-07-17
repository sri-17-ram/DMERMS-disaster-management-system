package com.dmerms.dto;

import com.dmerms.entity.User;
import lombok.Data;

@Data
public class UserManagementRequest {
    private User.Role role;
    private String district;
    private Boolean enabled;
}
