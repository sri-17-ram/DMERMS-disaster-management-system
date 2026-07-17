package com.dmerms.controller;

import com.dmerms.dto.LocationRequest;
import com.dmerms.dto.LocationResponse;
import com.dmerms.entity.User;
import com.dmerms.entity.UserLocation;
import com.dmerms.repository.UserLocationRepository;
import com.dmerms.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/location")
@RequiredArgsConstructor
@Slf4j
public class LocationController {

    private final UserLocationRepository locationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Field agent pushes GPS coords.
     * Upsert into user_locations, then broadcast updated payload to /topic/locations.
     */
    @PostMapping("/update")
    public ResponseEntity<Map<String, String>> updateLocation(
            @Valid @RequestBody LocationRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Upsert
        UserLocation loc = locationRepository.findByUserId(user.getId())
                .orElse(UserLocation.builder().user(user).build());
        loc.setLatitude(request.getLatitude());
        loc.setLongitude(request.getLongitude());
        locationRepository.save(loc);

        // Build response payload
        LocationResponse payload = LocationResponse.builder()
                .userId(user.getId())
                .name(user.getName())
                .role(user.getRole().name())
                .latitude(loc.getLatitude())
                .longitude(loc.getLongitude())
                .updatedAt(loc.getUpdatedAt() != null ? loc.getUpdatedAt().toString() : LocalDateTime.now().toString())
                .build();

        // Broadcast to map subscribers
        messagingTemplate.convertAndSend("/topic/locations", payload);
        log.debug("[Location] Updated: user={} lat={} lng={}", user.getId(), request.getLatitude(), request.getLongitude());

        return ResponseEntity.ok(Map.of("status", "updated"));
    }

    /**
     * Returns all agent locations updated within the last 2 hours.
     */
    @GetMapping("/all")
    public ResponseEntity<List<LocationResponse>> getAllLocations() {
        LocalDateTime twoHoursAgo = LocalDateTime.now().minusHours(2);
        List<LocationResponse> responses = locationRepository
                .findAllByUpdatedAtAfter(twoHoursAgo)
                .stream()
                .map(loc -> LocationResponse.builder()
                        .userId(loc.getUser().getId())
                        .name(loc.getUser().getName())
                        .role(loc.getUser().getRole().name())
                        .latitude(loc.getLatitude())
                        .longitude(loc.getLongitude())
                        .updatedAt(loc.getUpdatedAt() != null ? loc.getUpdatedAt().toString() : "")
                        .build())
                .toList();
        return ResponseEntity.ok(responses);
    }
}
