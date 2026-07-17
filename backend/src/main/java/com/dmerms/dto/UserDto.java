package com.dmerms.dto;

import com.dmerms.entity.User;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserDto {
    private Long userId;
    private String name;
    private String email;
    private User.Role role;
    private String phoneNumber;
    private String district;
    private Boolean enabled;
    private Boolean twoFactorEnabled;
    private String profileImage;

    public static UserDto from(User user) {
        return UserDto.builder()
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .phoneNumber(user.getPhoneNumber())
                .district(user.getDistrict())
                .enabled(user.getEnabled())
                .twoFactorEnabled(user.getTwoFactorEnabled())
                .profileImage(user.getProfileImage())
                .build();
    }
}
