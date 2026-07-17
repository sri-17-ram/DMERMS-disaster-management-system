package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.dto.DisasterMapDto;
import com.dmerms.dto.ResourceMapDto;
import com.dmerms.entity.Disaster;
import com.dmerms.entity.EvacuationZone;
import com.dmerms.entity.SafeZone;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.ResourceRepository;
import com.dmerms.service.EvacuationZoneService;
import com.dmerms.service.SafeZoneService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/map")
@RequiredArgsConstructor
public class MapController {

    private final DisasterRepository disasterRepository;
    private final ResourceRepository resourceRepository;
    private final EvacuationZoneService evacuationZoneService;
    private final SafeZoneService safeZoneService;

    @GetMapping("/disasters")
    public ResponseEntity<ApiResponse<List<DisasterMapDto>>> getDisasters() {
        List<DisasterMapDto> dtos = disasterRepository.findAll().stream().map(d -> DisasterMapDto.builder()
                .id(d.getId())
                .title(d.getTitle())
                .disasterType(d.getType())
                .priority(d.getPriority())
                .status(d.getStatus())
                .latitude(d.getLatitude())
                .longitude(d.getLongitude())
                .district(d.getDistrict())
                .createdAt(d.getCreatedAt())
                .build()).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @GetMapping("/resources")
    public ResponseEntity<ApiResponse<List<ResourceMapDto>>> getResources() {
        List<ResourceMapDto> dtos = resourceRepository.findAll().stream().map(r -> ResourceMapDto.builder()
                .id(r.getId())
                .resourceName(r.getName())
                .latitude(0.0) // Resource does not have latitude/longitude in the entity
                .longitude(0.0)
                .availability(r.getStatus())
                .assignedDisasterId(r.getAssignedDisaster() != null ? r.getAssignedDisaster().getId() : null)
                .build()).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }

    @GetMapping("/evacuation-zones")
    public ResponseEntity<ApiResponse<List<EvacuationZone>>> getEvacuationZones() {
        return ResponseEntity.ok(ApiResponse.success(evacuationZoneService.getAll()));
    }

    @GetMapping("/safe-zones")
    public ResponseEntity<ApiResponse<List<SafeZone>>> getSafeZones() {
        return ResponseEntity.ok(ApiResponse.success(safeZoneService.getAll()));
    }

    @GetMapping("/nearby")
    public ResponseEntity<ApiResponse<List<DisasterMapDto>>> getNearby(
            @RequestParam double latitude,
            @RequestParam double longitude,
            @RequestParam double radiusKm) {
        
        List<DisasterMapDto> nearby = disasterRepository.findAll().stream()
                .filter(d -> d.getLatitude() != null && d.getLongitude() != null)
                .filter(d -> calculateHaversineDistance(latitude, longitude, d.getLatitude(), d.getLongitude()) <= radiusKm)
                .map(d -> DisasterMapDto.builder()
                        .id(d.getId())
                        .title(d.getTitle())
                        .disasterType(d.getType())
                        .priority(d.getPriority())
                        .status(d.getStatus())
                        .latitude(d.getLatitude())
                        .longitude(d.getLongitude())
                        .district(d.getDistrict())
                        .createdAt(d.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
                
        return ResponseEntity.ok(ApiResponse.success(nearby));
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
