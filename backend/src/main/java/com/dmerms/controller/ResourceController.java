package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.entity.Resource;
import com.dmerms.service.ResourceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/v1/resources")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'SHELTER_MANAGER', 'FIELD_AGENT', 'VOLUNTEER')")
public class ResourceController {

    private final ResourceService resourceService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Resource>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(resourceService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Resource>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(resourceService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Resource>> create(@Valid @RequestBody Resource resource) {
        return ResponseEntity.ok(ApiResponse.success(resourceService.create(resource), "Resource created successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Resource>> update(@PathVariable Long id, @Valid @RequestBody Resource resource) {
        return ResponseEntity.ok(ApiResponse.success(resourceService.update(id, resource), "Resource updated successfully"));
    }

    @PutMapping("/{id}/allocate")
    public ResponseEntity<ApiResponse<Resource>> allocate(@PathVariable Long id,
                                              @Valid @RequestBody Map<String, Object> body) {
        Long disasterId = Long.valueOf(body.get("disasterId").toString());
        int quantity = Integer.parseInt(body.get("quantity").toString());
        return ResponseEntity.ok(ApiResponse.success(resourceService.allocateToDisaster(id, disasterId, quantity), "Resource allocated successfully"));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<ApiResponse<List<Resource>>> getLowStock() {
        return ResponseEntity.ok(ApiResponse.success(resourceService.getLowStockResources()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        resourceService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Resource deleted successfully"));
    }
}
