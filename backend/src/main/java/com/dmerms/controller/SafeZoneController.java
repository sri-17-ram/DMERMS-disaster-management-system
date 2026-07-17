package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.entity.SafeZone;
import com.dmerms.service.SafeZoneService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/safe-zones")
@RequiredArgsConstructor
public class SafeZoneController {

    private final SafeZoneService safeZoneService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SafeZone>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(safeZoneService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SafeZone>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(safeZoneService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<SafeZone>> create(@Valid @RequestBody SafeZone safeZone) {
        return ResponseEntity.ok(ApiResponse.success(safeZoneService.create(safeZone), "Safe Zone created successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<SafeZone>> update(@PathVariable Long id, @Valid @RequestBody SafeZone safeZone) {
        return ResponseEntity.ok(ApiResponse.success(safeZoneService.update(id, safeZone), "Safe Zone updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        safeZoneService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Safe Zone deleted successfully"));
    }
}
