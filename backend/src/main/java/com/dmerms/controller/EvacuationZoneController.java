package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.entity.EvacuationZone;
import com.dmerms.service.EvacuationZoneService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/evacuation-zones")
@RequiredArgsConstructor
public class EvacuationZoneController {

    private final EvacuationZoneService evacuationZoneService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<EvacuationZone>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(evacuationZoneService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EvacuationZone>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(evacuationZoneService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<EvacuationZone>> create(@Valid @RequestBody EvacuationZone evacuationZone) {
        return ResponseEntity.ok(ApiResponse.success(evacuationZoneService.create(evacuationZone), "Evacuation Zone created successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<EvacuationZone>> update(@PathVariable Long id, @Valid @RequestBody EvacuationZone evacuationZone) {
        return ResponseEntity.ok(ApiResponse.success(evacuationZoneService.update(id, evacuationZone), "Evacuation Zone updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        evacuationZoneService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Evacuation Zone deleted successfully"));
    }
}
