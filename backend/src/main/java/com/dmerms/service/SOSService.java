package com.dmerms.service;

import com.dmerms.entity.RescueTeam;
import com.dmerms.entity.SOS;
import com.dmerms.entity.User;
import com.dmerms.repository.RescueTeamRepository;
import com.dmerms.repository.SOSRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SOSService {

    private final SOSRepository sosRepository;
    private final RescueTeamRepository rescueTeamRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final OneSignalService oneSignalService;

    public SOS createSOS(SOS sos, org.springframework.web.multipart.MultipartFile photo) {
        if (photo != null && !photo.isEmpty()) {
            if (photo.getSize() > 10 * 1024 * 1024) {
                throw new RuntimeException("File size exceeds 10MB limit");
            }
            String contentType = photo.getContentType();
            if (contentType == null || (!contentType.equals("image/jpeg") && !contentType.equals("image/png") && !contentType.equals("image/webp"))) {
                throw new RuntimeException("Invalid file type. Only JPG, PNG, and WEBP are allowed");
            }
            try {
                String originalFilename = org.springframework.util.StringUtils.cleanPath(photo.getOriginalFilename());
                if (originalFilename.contains("..")) throw new RuntimeException("Path traversal attempt");
                String extension = originalFilename.substring(originalFilename.lastIndexOf('.'));
                String newFilename = java.util.UUID.randomUUID().toString() + extension;
                java.nio.file.Path uploadDir = java.nio.file.Paths.get("uploads/incidents");
                if (!java.nio.file.Files.exists(uploadDir)) java.nio.file.Files.createDirectories(uploadDir);
                java.nio.file.Path targetLocation = uploadDir.resolve(newFilename);
                java.nio.file.Files.copy(photo.getInputStream(), targetLocation, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
                sos.setPhotoPath("uploads/incidents/" + newFilename);
            } catch (Exception ex) {
                log.error("Failed to upload SOS photo", ex);
            }
        }
        SOS saved = sosRepository.save(sos);
        broadcastSOS();
        oneSignalService.sendToRole(User.Role.ADMIN, "New SOS Alert", "A new SOS has been requested.", "/dashboard/sos");
        return saved;
    }

    public SOS assignRescueTeam(Long sosId, Long teamId) {
        SOS sos = getSOS(sosId);
        RescueTeam team = rescueTeamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Rescue team not found"));
        
        sos.setAssignedRescueTeam(team);
        sos.setStatus(SOS.Status.ASSIGNED);
        SOS saved = sosRepository.save(sos);
        broadcastSOS();
        oneSignalService.sendToUser(sos.getCitizen().getId(), "SOS Update", "A rescue team has been assigned to your SOS.", "/dashboard/sos");
        return saved;
    }

    public SOS updateStatus(Long sosId, SOS.Status status) {
        SOS sos = getSOS(sosId);
        sos.setStatus(status);
        SOS saved = sosRepository.save(sos);
        broadcastSOS();
        if (status == SOS.Status.RESOLVED) {
            oneSignalService.sendToUser(sos.getCitizen().getId(), "SOS Update", "Your SOS has been resolved.", "/dashboard/sos");
        }
        return saved;
    }

    public List<SOS> getNearbySOS(double lat, double lon, double radiusKm) {
        return sosRepository.findAll().stream()
                .filter(s -> calculateHaversineDistance(lat, lon, s.getLatitude(), s.getLongitude()) <= radiusKm)
                .collect(Collectors.toList());
    }

    public List<SOS> getCitizenSOSHistory(Long citizenId) {
        return sosRepository.findByCitizenId(citizenId);
    }
    
    public List<SOS> getAll() {
        return sosRepository.findAll();
    }

    private SOS getSOS(Long id) {
        return sosRepository.findById(id).orElseThrow(() -> new RuntimeException("SOS not found"));
    }

    private void broadcastSOS() {
        try {
            messagingTemplate.convertAndSend("/topic/sos", sosRepository.findAll());
        } catch (Exception e) {
            log.warn("Failed to broadcast SOS: {}", e.getMessage());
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
