package com.dmerms.service;

import com.dmerms.entity.RescueLocation;
import com.dmerms.entity.User;
import com.dmerms.repository.RescueLocationRepository;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RescueLocationService {

    private final RescueLocationRepository locationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public RescueLocation updateLocation(String userEmail, RescueLocation locationUpdate) {
        User rescueTeam = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        RescueLocation location = locationRepository.findByRescueTeamId(rescueTeam.getId())
                .orElseGet(() -> RescueLocation.builder().rescueTeam(rescueTeam).build());

        location.setLatitude(locationUpdate.getLatitude());
        location.setLongitude(locationUpdate.getLongitude());
        location.setHeading(locationUpdate.getHeading());
        location.setSpeed(locationUpdate.getSpeed());
        location.setStatus(locationUpdate.getStatus() != null ? locationUpdate.getStatus() : RescueLocation.Status.ACTIVE);
        location.setBatteryLevel(locationUpdate.getBatteryLevel());

        RescueLocation saved = locationRepository.save(location);
        broadcastLocationUpdate(saved);
        return saved;
    }

    public List<RescueLocation> getAllActiveTeams() {
        return locationRepository.findAll();
    }

    public RescueLocation getNearestTeam(double lat, double lon) {
        List<RescueLocation> allLocations = locationRepository.findAll();
        if (allLocations.isEmpty()) {
            return null;
        }

        RescueLocation nearest = null;
        double minDistance = Double.MAX_VALUE;

        for (RescueLocation loc : allLocations) {
            double distance = calculateHaversineDistance(lat, lon, loc.getLatitude(), loc.getLongitude());
            if (distance < minDistance) {
                minDistance = distance;
                nearest = loc;
            }
        }
        return nearest;
    }

    private void broadcastLocationUpdate(RescueLocation location) {
        try {
            messagingTemplate.convertAndSend("/topic/rescue-locations", locationRepository.findAll());
        } catch (Exception e) {
            log.warn("Failed to broadcast rescue location: {}", e.getMessage());
        }
    }

    private double calculateHaversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth radius in kilometers
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
