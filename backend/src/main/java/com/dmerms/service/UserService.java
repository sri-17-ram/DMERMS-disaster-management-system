package com.dmerms.service;

import com.dmerms.dto.ProfileUpdateRequest;
import com.dmerms.dto.UserDto;
import com.dmerms.dto.UserManagementRequest;
import com.dmerms.entity.User;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.jdbc.core.JdbcTemplate;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;
    private final AuditLogService auditLogService;

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserDto::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDto updateUser(Long id, UserManagementRequest request) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        if (request.getRole() != null) user.setRole(request.getRole());
        if (request.getDistrict() != null) user.setDistrict(request.getDistrict());
        if (request.getEnabled() != null) user.setEnabled(request.getEnabled());
        return UserDto.from(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long targetUserId, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail).orElseThrow(() -> new RuntimeException("Current user not found"));
        Long currentUserId = currentUser.getId();
        boolean isCurrentSuperAdmin = currentUser.getRole() == User.Role.SUPER_ADMIN;

        if (targetUserId.equals(currentUserId) && !isCurrentSuperAdmin) {
            throw new RuntimeException("Cannot delete yourself. Super Admin confirmation required.");
        }

        User targetUser = userRepository.findById(targetUserId).orElseThrow(() -> new RuntimeException("User not found"));

        if (targetUser.getRole() == User.Role.SUPER_ADMIN) {
            long superAdminCount = userRepository.countByRole(User.Role.SUPER_ADMIN);
            if (superAdminCount <= 1) {
                throw new RuntimeException("Cannot delete the final SUPER_ADMIN.");
            }
        }

        if (targetUser.getEmail().toLowerCase().startsWith("system")) {
            throw new RuntimeException("Cannot delete system accounts.");
        }

        // Delete dependencies safely using native queries to ensure hard deletion
        jdbcTemplate.update("DELETE FROM notification_subscriptions WHERE user_id = ?", targetUserId);
        jdbcTemplate.update("DELETE FROM refresh_tokens WHERE user_id = ?", targetUserId);
        jdbcTemplate.update("DELETE FROM volunteer_profiles WHERE user_id = ?", targetUserId);
        jdbcTemplate.update("DELETE FROM user_locations WHERE user_id = ?", targetUserId);
        jdbcTemplate.update("DELETE FROM rescue_locations WHERE rescue_team_user_id = ?", targetUserId);
        
        // Nullify optional relations
        jdbcTemplate.update("UPDATE audit_logs SET performed_by = NULL WHERE performed_by = ?", targetUserId);
        jdbcTemplate.update("UPDATE alerts SET sent_by = NULL WHERE sent_by = ?", targetUserId);
        jdbcTemplate.update("UPDATE disasters SET reported_by = NULL WHERE reported_by = ?", targetUserId);
        jdbcTemplate.update("UPDATE incident_activity SET performed_by = NULL WHERE performed_by = ?", targetUserId);
        jdbcTemplate.update("UPDATE incident_timeline SET updated_by = NULL WHERE updated_by = ?", targetUserId);
        jdbcTemplate.update("UPDATE damage_assessments SET uploaded_by = NULL WHERE uploaded_by = ?", targetUserId);
        jdbcTemplate.update("UPDATE assigned_resource SET assigned_by = NULL WHERE assigned_by = ?", targetUserId);
        
        // Delete mandatory relations (cannot be null)
        jdbcTemplate.update("DELETE FROM sos_requests WHERE citizen_id = ?", targetUserId);
        jdbcTemplate.update("DELETE FROM incident_reports WHERE reported_by = ?", targetUserId);

        // Finally hard delete the user from database bypassing hibernate's soft delete
        jdbcTemplate.update("DELETE FROM users WHERE id = ?", targetUserId);

        auditLogService.log("DELETE_USER", currentUserId, "User", targetUserId, 
            "User deleted permanently: " + targetUser.getEmail());
    }

    @Transactional
    public void resetPassword(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setPassword(passwordEncoder.encode("Default@123"));
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);
    }

    @Transactional
    public UserDto updateProfile(String email, ProfileUpdateRequest request) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        if (request.getName() != null && !request.getName().isEmpty()) user.setName(request.getName());
        if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());
        if (request.getDistrict() != null) user.setDistrict(request.getDistrict());
        if (request.getProfileImage() != null) user.setProfileImage(request.getProfileImage());

        if (request.getCurrentPassword() != null && request.getNewPassword() != null) {
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                throw new RuntimeException("Incorrect current password");
            }
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }
        return UserDto.from(userRepository.save(user));
    }

    @Transactional
    public String uploadProfilePicture(String email, org.springframework.web.multipart.MultipartFile photo) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        
        if (photo == null || photo.isEmpty()) {
            throw new RuntimeException("File is empty");
        }
        if (photo.getSize() > 5 * 1024 * 1024) {
            throw new RuntimeException("File size exceeds 5MB limit");
        }
        String contentType = photo.getContentType();
        if (contentType == null || (!contentType.equals("image/jpeg") && !contentType.equals("image/png") && !contentType.equals("image/webp"))) {
            throw new RuntimeException("Invalid file type. Only JPG, PNG, and WEBP are allowed");
        }
        
        try {
            String originalFilename = org.springframework.util.StringUtils.cleanPath(photo.getOriginalFilename());
            if (originalFilename.contains("..")) {
                throw new RuntimeException("Filename contains invalid path sequence");
            }
            
            String extension = "";
            int dotIndex = originalFilename.lastIndexOf('.');
            if (dotIndex > 0) {
                extension = originalFilename.substring(dotIndex);
            }
            
            String newFilename = java.util.UUID.randomUUID().toString() + extension;
            java.nio.file.Path uploadDir = java.nio.file.Paths.get("uploads/profile");
            if (!java.nio.file.Files.exists(uploadDir)) {
                java.nio.file.Files.createDirectories(uploadDir);
            }
            
            java.nio.file.Path targetLocation = uploadDir.resolve(newFilename);
            java.nio.file.Files.copy(photo.getInputStream(), targetLocation, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            
            String path = "uploads/profile/" + newFilename;
            user.setProfileImage(path);
            userRepository.save(user);
            return path;
        } catch (java.io.IOException ex) {
            throw new RuntimeException("Could not store photo. Please try again!", ex);
        }
    }

    @Transactional
    public void deleteProfilePicture(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        user.setProfileImage(null);
        userRepository.save(user);
    }
}
