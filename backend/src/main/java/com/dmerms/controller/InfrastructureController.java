package com.dmerms.controller;

import com.dmerms.dto.MapInfrastructureResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/infrastructure")
public class InfrastructureController {

    @GetMapping
    public ResponseEntity<List<MapInfrastructureResponse>> getInfrastructure() {
        return ResponseEntity.ok(List.of(
            MapInfrastructureResponse.builder()
                .id(UUID.randomUUID().toString())
                .type("SHELTER")
                .name("Central Relief Camp")
                .status("OPEN")
                .description("Providing food, water, and temporary bedding.")
                .capacity(500)
                .latitude(21.1)
                .longitude(79.0)
                .build(),
            MapInfrastructureResponse.builder()
                .id(UUID.randomUUID().toString())
                .type("SHELTER")
                .name("Community Hall Shelter")
                .status("FULL")
                .description("Maximum capacity reached.")
                .capacity(200)
                .latitude(19.2)
                .longitude(73.1)
                .build(),
            MapInfrastructureResponse.builder()
                .id(UUID.randomUUID().toString())
                .type("HOSPITAL")
                .name("City General Hospital")
                .status("CRITICAL")
                .description("Emergency trauma center. High influx of patients.")
                .capacity(1200)
                .latitude(20.5)
                .longitude(78.5)
                .build(),
            MapInfrastructureResponse.builder()
                .id(UUID.randomUUID().toString())
                .type("HOSPITAL")
                .name("District Medical Center")
                .status("AVAILABLE")
                .description("Standard operational capacity.")
                .capacity(450)
                .latitude(22.3)
                .longitude(87.3)
                .build()
        ));
    }
}
