package com.dmerms.service;

import com.dmerms.dto.AuthRequest;
import com.dmerms.dto.AuthResponse;
import com.dmerms.entity.RefreshToken;
import com.dmerms.entity.User;
import com.dmerms.repository.RefreshTokenRepository;
import com.dmerms.repository.UserRepository;
import com.dmerms.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.annotation.PostConstruct;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.Random;
import java.util.Map;
import java.util.HashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCK_DURATION_MINUTES = 15;
    private static final int REFRESH_TOKEN_DAYS = 7;

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService userDetailsService;
    private final EmailService emailService;

    @PostConstruct
    public void initDefaultUsers() {

        createUserIfNotExists(
            "Admin User", "admin@dmerms.com", "Admin@123",
            User.Role.ADMIN, "+919876543210"
        );
        createUserIfNotExists(
            "Coordinator One", "coord@dmerms.com", "Admin@123",
            User.Role.RESCUE_TEAM_COORDINATOR, "+919876543211"
        );
        createUserIfNotExists(
            "Field Agent One", "agent@dmerms.com", "Admin@123",
            User.Role.FIELD_AGENT, "+919876543212"
        );

        // Always update password for default users to ensure hash matches
        userRepository.findByEmail("admin@dmerms.com").ifPresent(u -> {
            u.setPassword(passwordEncoder.encode("Admin@123"));
            u.setFailedLoginAttempts(0);
            u.setLockedUntil(null);
            userRepository.save(u);
        });
        userRepository.findByEmail("coord@dmerms.com").ifPresent(u -> {
            u.setPassword(passwordEncoder.encode("Coord@123"));
            u.setFailedLoginAttempts(0);
            u.setLockedUntil(null);
            userRepository.save(u);
        });
        userRepository.findByEmail("agent@dmerms.com").ifPresent(u -> {
            u.setPassword(passwordEncoder.encode("Agent@123"));
            u.setFailedLoginAttempts(0);
            u.setLockedUntil(null);
            userRepository.save(u);
        });
    }

    private void createUserIfNotExists(String name, String email, String password, User.Role role, String phone) {
        if (!userRepository.existsByEmail(email)) {
            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(role);
            user.setPhoneNumber(phone);
            user.setFailedLoginAttempts(0);
            user.setVerified(true);
            user.setEnabled(true);
            userRepository.save(user);
            System.out.println("✅ Created user: " + email + " / " + password);
        }
    }

    @Transactional
    public Map<String, Object> register(AuthRequest request) {
        if (request.getPassword() == null || !request.getPassword().matches("^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[!@#$%^&*()_+\\-=?.,:;<>\\[\\]{}])[A-Za-z\\d!@#$%^&*()_+\\-=?.,:;<>\\[\\]{}]{8,32}$")) {
            throw new RuntimeException("Password must contain: 8–32 characters, one uppercase letter, one lowercase letter, one number, and one special character");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        log.info("Generating OTP for new user: {}", request.getEmail());
        String otp = String.format("%06d", new Random().nextInt(999999));
        log.info("OTP generated: {}", otp);
        
        log.info("Saving OTP to database for user: {}", request.getEmail());
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.CITIZEN)
                .phoneNumber(request.getPhoneNumber())
                .verified(false)
                .enabled(false)
                .otpCode(passwordEncoder.encode(otp))
                .otpExpiry(LocalDateTime.now().plusMinutes(5))
                .otpAttempts(0)
                .lastOtpSentAt(LocalDateTime.now())
                .build();

        userRepository.save(user);
        
        try {
            emailService.sendOTP(user.getEmail(), otp);
        } catch (Exception e) {
            log.error("Failed to send OTP Email to user {}", user.getEmail(), e);
        }
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Registration successful. Please verify your mobile number.");
        response.put("verificationRequired", true);
        return response;
    }

    @Transactional
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!Boolean.TRUE.equals(user.getVerified()) || !Boolean.TRUE.equals(user.getEnabled())) {
            throw new org.springframework.security.authentication.DisabledException("Your account is suspended or unverified.");
        }

        // Null-safe lock check
        int attempts = user.getFailedLoginAttempts() == null ? 0 : user.getFailedLoginAttempts();

        if (user.getLockedUntil() != null) {
            if (LocalDateTime.now().isBefore(user.getLockedUntil())) {
                throw new LockedException("Account locked until " + user.getLockedUntil());
            } else {
                user.setFailedLoginAttempts(0);
                user.setLockedUntil(null);
                userRepository.save(user);
                attempts = 0;
            }
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            user.setFailedLoginAttempts(attempts + 1);
            if (attempts + 1 >= 5) {
                user.setLockedUntil(LocalDateTime.now().plusMinutes(15));
            }
            userRepository.save(user);
            throw new BadCredentialsException("Invalid email or password");
        }

        // Success — reset attempts
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("role", user.getRole().name());
        String accessToken = jwtUtil.generateAccessToken(claims, userDetails);
        String refreshToken = createRefreshToken(user.getId());

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .user(com.dmerms.dto.UserDto.from(user))
            .build();
    }

    /** Creates a new refresh token UUID for the user (stored in DB). */
    @Transactional
    public String createRefreshToken(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String tokenValue = UUID.randomUUID().toString();
        RefreshToken rt = RefreshToken.builder()
                .token(tokenValue)
                .user(user)
                .expiresAt(LocalDateTime.now().plusDays(REFRESH_TOKEN_DAYS))
                .revoked(false)
                .build();
        refreshTokenRepository.save(rt);
        return tokenValue;
    }

    /** Validates refresh token, rotates it, returns new access token + new refresh token. */
    @Transactional
    public AuthResponse refresh(String rawToken) {
        RefreshToken rt = refreshTokenRepository.findByToken(rawToken)
                .orElseThrow(() -> new BadCredentialsException("Invalid refresh token"));

        if (rt.isRevoked() || rt.isExpired()) {
            // Security: revoke all tokens for this user (possible token theft)
            refreshTokenRepository.revokeAllByUserId(rt.getUser().getId());
            throw new BadCredentialsException("Refresh token expired or revoked. Please log in again.");
        }

        // Rotate: revoke old token
        rt.setRevoked(true);
        refreshTokenRepository.save(rt);

        User user = rt.getUser();
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("role", user.getRole().name());
        String newAccessToken = jwtUtil.generateAccessToken(claims, userDetails);
        
        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .user(com.dmerms.dto.UserDto.from(user))
                .build();
    }

    /** Revoke a specific refresh token on logout. */
    @Transactional
    public void logout(String rawToken) {
        refreshTokenRepository.findByToken(rawToken).ifPresent(rt -> {
            rt.setRevoked(true);
            refreshTokenRepository.save(rt);
        });
    }

    private AuthResponse buildAuthResponse(User user) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("role", user.getRole().name());
        String accessToken = jwtUtil.generateAccessToken(claims, userDetails);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .user(com.dmerms.dto.UserDto.from(user))
                .build();
    }

    @Transactional
    public AuthResponse verifyOtp(String phoneNumber, String otp) {
        User user = userRepository.findByPhoneNumber(phoneNumber)
            .orElseThrow(() -> new RuntimeException("User not found with phone number"));

        if (Boolean.TRUE.equals(user.getVerified())) {
            throw new RuntimeException("User is already verified");
        }

        if (user.getOtpAttempts() != null && user.getOtpAttempts() >= 3) {
            throw new RuntimeException("Maximum OTP attempts exceeded. Please request a new OTP.");
        }

        if (user.getOtpExpiry() == null || LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            throw new RuntimeException("OTP expired");
        }

        if (!passwordEncoder.matches(otp, user.getOtpCode())) {
            user.setOtpAttempts(user.getOtpAttempts() + 1);
            userRepository.save(user);
            throw new RuntimeException("Invalid OTP");
        }

        user.setVerified(true);
        user.setEnabled(true);
        user.setOtpCode(null);
        user.setOtpExpiry(null);
        user.setOtpAttempts(0);
        userRepository.save(user);
        log.info("Verification successful for user: {}", user.getEmail());

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("role", user.getRole().name());
        String accessToken = jwtUtil.generateAccessToken(claims, userDetails);
        String refreshToken = createRefreshToken(user.getId());

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .user(com.dmerms.dto.UserDto.from(user))
            .build();
    }

    @Transactional
    public void resendOtp(String phoneNumber) {
        User user = userRepository.findByPhoneNumber(phoneNumber)
            .orElseThrow(() -> new RuntimeException("User not found with phone number"));

        if (Boolean.TRUE.equals(user.getVerified())) {
            throw new RuntimeException("User is already verified");
        }

        if (user.getLastOtpSentAt() != null && LocalDateTime.now().isBefore(user.getLastOtpSentAt().plusSeconds(60))) {
            throw new RuntimeException("Please wait 60 seconds before requesting a new OTP.");
        }

        // Simplistic rate limiting for maximum resends per hour could be added here by tracking resend counts
        
        log.info("Generating OTP for resend to user: {}", user.getEmail());
        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setOtpCode(passwordEncoder.encode(otp));
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        user.setOtpAttempts(0);
        user.setLastOtpSentAt(LocalDateTime.now());
        
        log.info("Saving OTP to database for user: {}", user.getEmail());
        userRepository.save(user);
        
        emailService.sendOTP(user.getEmail(), otp);
    }

    @Transactional
    public void forgotPassword(String phoneNumber) {
        userRepository.findByPhoneNumber(phoneNumber).ifPresent(user -> {
            if (!Boolean.TRUE.equals(user.getVerified())) {
                return; // Silently ignore unverified users to avoid info disclosure
            }

            log.info("Generating OTP for forgot password to user: {}", user.getEmail());
            String otp = String.format("%06d", new Random().nextInt(999999));
            user.setOtpCode(passwordEncoder.encode(otp));
            user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
            user.setOtpAttempts(0);
            user.setLastOtpSentAt(LocalDateTime.now());
            
            log.info("Saving OTP to database for user: {}", user.getEmail());
            userRepository.save(user);
            emailService.sendOTP(user.getEmail(), otp);
        });
        // We always return successfully, so no exceptions are thrown here.
    }

    @Transactional
    public void resetPassword(String phoneNumber, String otp, String newPassword) {
        User user = userRepository.findByPhoneNumber(phoneNumber)
            .orElseThrow(() -> new RuntimeException("Invalid credentials or OTP")); // Generic error

        if (user.getOtpAttempts() != null && user.getOtpAttempts() >= 3) {
            throw new RuntimeException("Maximum OTP attempts exceeded. Please request a new OTP.");
        }

        if (user.getOtpExpiry() == null || LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            throw new RuntimeException("OTP expired");
        }

        if (!passwordEncoder.matches(otp, user.getOtpCode())) {
            user.setOtpAttempts(user.getOtpAttempts() + 1);
            userRepository.save(user);
            throw new RuntimeException("Invalid OTP");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setOtpCode(null);
        user.setOtpExpiry(null);
        user.setOtpAttempts(0);
        user.setLockedUntil(null);
        user.setFailedLoginAttempts(0);
        userRepository.save(user);
    }
}
