package com.dmerms.config;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
@Order(1)
public class RateLimitFilter extends OncePerRequestFilter {
    private final Map<String, Bucket> globalBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> sosBuckets = new ConcurrentHashMap<>();

    private Bucket getGlobalBucket(String ip) {
        return globalBuckets.computeIfAbsent(ip, k ->
            Bucket.builder()
                .addLimit(Bandwidth.classic(1000, Refill.greedy(1000, Duration.ofMinutes(1))))
                .build());
    }

    private Bucket getSosBucket(String ip) {
        return sosBuckets.computeIfAbsent(ip, k ->
            Bucket.builder()
                .addLimit(Bandwidth.classic(20, Refill.greedy(20, Duration.ofMinutes(1))))
                .build());
    }

    private String getClientIP(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String path = req.getRequestURI();
        
        // Skip rate limiting for static assets, health checks, websockets, and swagger
        if (path.startsWith("/uploads/") || path.startsWith("/actuator/") || path.startsWith("/ws/") || path.startsWith("/swagger-ui/")) {
            chain.doFilter(req, res);
            return;
        }

        String clientIp = getClientIP(req);
        
        Bucket bucket;
        if (path.startsWith("/api/v1/sos")) {
            bucket = getSosBucket(clientIp);
        } else {
            bucket = getGlobalBucket(clientIp);
        }

        if (!bucket.tryConsume(1)) {
            res.setStatus(429);
            res.setContentType("application/json");
            res.getWriter().write("{\"status\":429,\"error\":\"Too many requests\",\"message\":\"Rate limit exceeded\"}");
            return;
        }
        chain.doFilter(req, res);
    }
}
