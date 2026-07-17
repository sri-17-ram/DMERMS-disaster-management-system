package com.dmerms.controller;

import com.dmerms.dto.AuthRequest;
import com.dmerms.dto.AuthResponse;
import com.dmerms.dto.ForgotPasswordRequest;
import com.dmerms.dto.OtpVerificationRequest;
import com.dmerms.dto.ResendOtpRequest;
import com.dmerms.dto.ResetPasswordRequest;
import com.dmerms.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.ResponseCookie;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.*;
import com.dmerms.dto.ApiResponse;

import java.util.Arrays;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String REFRESH_COOKIE = "dmerms_refresh";
    private static final int COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

    private final AuthService authService;
    private final com.dmerms.service.EmailService emailService;

    @org.springframework.beans.factory.annotation.Value("${cookie.secure:true}")
    private boolean cookieSecure;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(
            @Valid @RequestBody AuthRequest request) {
        Map<String, Object> auth = authService.register(request);
        return ResponseEntity.ok(ApiResponse.success(auth, "Registration successful"));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(
            @Valid @RequestBody AuthRequest request,
            HttpServletResponse response) {
        if (request.getEmail() != null) request.setEmail(request.getEmail().trim());
        AuthResponse authResponse = authService.login(request);

        // Set refresh token as httpOnly cookie
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE, authResponse.getRefreshToken())
            .httpOnly(true)
            .secure(cookieSecure)
            .path("/api/v1/auth/refresh")
            .maxAge(COOKIE_MAX_AGE)
            .sameSite("Lax")
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

        // Return only accessToken and user — not refresh token
        return ResponseEntity.ok(ApiResponse.success(Map.of(
            "accessToken", authResponse.getAccessToken(),
            "user", authResponse.getUser()
        ), "Login successful"));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            HttpServletRequest request,
            HttpServletResponse response) {
        String token = extractRefreshCookie(request);
        if (token == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Missing refresh token"));
        }
        AuthResponse auth = authService.refresh(token);
        // Rotate: set new refresh token cookie
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE, auth.getRefreshToken())
            .httpOnly(true)
            .secure(cookieSecure)
            .path("/api/v1/auth/refresh")
            .maxAge(COOKIE_MAX_AGE)
            .sameSite("Lax")
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        return ResponseEntity.ok(ApiResponse.success(auth, "Token refreshed successfully"));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(
            @Valid @RequestBody OtpVerificationRequest request,
            HttpServletResponse response) {
        AuthResponse authResponse = authService.verifyOtp(request.getPhoneNumber(), request.getOtp());

        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE, authResponse.getRefreshToken())
            .httpOnly(true)
            .secure(cookieSecure)
            .path("/api/v1/auth/refresh")
            .maxAge(COOKIE_MAX_AGE)
            .sameSite("Lax")
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

        return ResponseEntity.ok(ApiResponse.success(Map.of(
            "accessToken", authResponse.getAccessToken(),
            "user", authResponse.getUser()
        ), "OTP verified successfully"));
    }

    @PostMapping("/resend-otp")
    public ResponseEntity<ApiResponse<Void>> resendOtp(
            @Valid @RequestBody ResendOtpRequest request) {
        authService.resendOtp(request.getPhoneNumber());
        return ResponseEntity.ok(ApiResponse.success(null, "OTP resent successfully"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request.getPhoneNumber());
        // Always return success to prevent phone number enumeration
        return ResponseEntity.ok(ApiResponse.success(null, "OTP sent successfully."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request.getPhoneNumber(), request.getOtp(), request.getNewPassword());
        return ResponseEntity.ok(ApiResponse.success(null, "Password reset successful."));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            HttpServletRequest request,
            HttpServletResponse response) {
        String token = extractRefreshCookie(request);
        if (token != null) authService.logout(token);
        clearRefreshCookie(response);
        return ResponseEntity.ok(ApiResponse.success(null, "Logged out successfully"));
    }

    // ── Cookie helpers ──────────────────────────────────────────────────────

    private void setRefreshCookie(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie(REFRESH_COOKIE, token);
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/api/v1/auth");
        cookie.setMaxAge(COOKIE_MAX_AGE);
        response.addCookie(cookie);
    }

    private void clearRefreshCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie(REFRESH_COOKIE, "");
        cookie.setHttpOnly(true);
        cookie.setPath("/api/v1/auth/refresh");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    private String extractRefreshCookie(HttpServletRequest request) {
        if (request.getCookies() == null) return null;
        return Arrays.stream(request.getCookies())
                .filter(c -> REFRESH_COOKIE.equals(c.getName()))
                .map(Cookie::getValue)
                .findFirst().orElse(null);
    }
}
