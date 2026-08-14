package com.dmerms.config;

import com.dmerms.dto.ApiResponse;
import com.dmerms.exception.RateLimitException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.concurrent.RejectedExecutionException;
import java.util.stream.Collectors;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // ── Validation ─────────────────────────────────────────────────────────
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidation(MethodArgumentNotValidException ex,
                                                                 HttpServletRequest req) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .collect(Collectors.joining(", "));
        return error(HttpStatus.BAD_REQUEST, "Validation Failed: " + message);
    }

    // ── Auth ───────────────────────────────────────────────────────────────
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadCredentials(BadCredentialsException ex,
                                                                     HttpServletRequest req) {
        return error(HttpStatus.UNAUTHORIZED, "Authentication Failed: " + ex.getMessage());
    }

    @ExceptionHandler(LockedException.class)
    public ResponseEntity<ApiResponse<Void>> handleLocked(LockedException ex, HttpServletRequest req) {
        return error(HttpStatus.LOCKED, "Account Locked: " + ex.getMessage());
    }

    @ExceptionHandler(org.springframework.security.authentication.DisabledException.class)
    public ResponseEntity<ApiResponse<Void>> handleDisabled(org.springframework.security.authentication.DisabledException ex, HttpServletRequest req) {
        return error(HttpStatus.FORBIDDEN, "Account Disabled: " + ex.getMessage());
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDenied(AccessDeniedException ex,
                                                                   HttpServletRequest req) {
        return error(HttpStatus.FORBIDDEN, "Access Denied: You do not have permission to perform this action");
    }

    // ── SMS / Rate Limit ───────────────────────────────────────────────────
    @ExceptionHandler(RateLimitException.class)
    public ResponseEntity<ApiResponse<Void>> handleRateLimit(RateLimitException ex, HttpServletRequest req) {
        return error(HttpStatus.TOO_MANY_REQUESTS, "Rate Limit Exceeded: " + ex.getMessage());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalArgument(IllegalArgumentException ex,
                                                                      HttpServletRequest req) {
        return error(HttpStatus.BAD_REQUEST, "Bad Request: " + ex.getMessage());
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalState(IllegalStateException ex,
                                                                   HttpServletRequest req) {
        log.warn("IllegalStateException: {}", ex.getMessage());
        return error(HttpStatus.SERVICE_UNAVAILABLE, "Service Unavailable: " + ex.getMessage());
    }

    @ExceptionHandler(RejectedExecutionException.class)
    public ResponseEntity<ApiResponse<Void>> handleRejectedExecution(RejectedExecutionException ex,
                                                                        HttpServletRequest req) {
        log.error("Thread pool rejected task: {}", ex.getMessage());
        return error(HttpStatus.SERVICE_UNAVAILABLE, "Service Overloaded. Please try again shortly.");
    }

    // ── Generic fallbacks (order matters: specific before RuntimeException) ─
    @ExceptionHandler(org.springframework.http.converter.HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponse<Void>> handleHttpMessageNotReadable(org.springframework.http.converter.HttpMessageNotReadableException ex, HttpServletRequest req) {
        log.warn("HttpMessageNotReadableException [{}]: {}", req.getRequestURI(), ex.getMessage());
        String detail = ex.getMostSpecificCause() != null ? ex.getMostSpecificCause().getMessage() : ex.getMessage();
        return error(HttpStatus.BAD_REQUEST, "Malformed JSON Request: " + detail);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse<Void>> handleRuntime(RuntimeException ex, HttpServletRequest req) {
        log.error("RuntimeException [{}]: {}", req.getRequestURI(), ex.getMessage(), ex);
        return error(HttpStatus.INTERNAL_SERVER_ERROR, ex.getMessage());
    }

    @ExceptionHandler(org.springframework.web.multipart.MultipartException.class)
    public ResponseEntity<ApiResponse<Void>> handleMultipart(org.springframework.web.multipart.MultipartException ex, HttpServletRequest req) {
        log.warn("MultipartException [{}]: {}", req.getRequestURI(), ex.getMessage());
        return error(HttpStatus.BAD_REQUEST, "Multipart Upload Error: " + ex.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGeneric(Exception ex, HttpServletRequest req) {
        log.error("Unhandled exception at [{}]", req.getRequestURI(), ex);
        String msg = ex.getMessage() != null ? ex.getMessage() : "An unexpected error occurred";
        return error(HttpStatus.INTERNAL_SERVER_ERROR, msg);
    }

    // ── Helper ─────────────────────────────────────────────────────────────
    private ResponseEntity<ApiResponse<Void>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(ApiResponse.error(message));
    }
}
