package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.entity.RescueOperation;
import com.dmerms.service.OperationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/v1/operations")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM')")
public class OperationController {

    private final OperationService operationService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RescueOperation>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(operationService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RescueOperation>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(operationService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RescueOperation>> create(@Valid @RequestBody RescueOperation operation,
                                                   @RequestParam Long disasterId,
                                                   @RequestParam Long teamId) {
        return ResponseEntity.ok(ApiResponse.success(operationService.create(operation, disasterId, teamId), "Operation created successfully"));
    }

    @PutMapping("/{id}/outcome")
    public ResponseEntity<ApiResponse<RescueOperation>> updateOutcome(@PathVariable Long id,
                                                          @Valid @RequestBody Map<String, Object> body) {
        int survivors = Integer.parseInt(body.get("survivorsRescued").toString());
        int fatalities = Integer.parseInt(body.get("fatalities").toString());
        String notes = body.getOrDefault("notes", "").toString();
        return ResponseEntity.ok(ApiResponse.success(operationService.updateOutcome(id, survivors, fatalities, notes), "Outcome updated successfully"));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<RescueOperation>> complete(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(operationService.completeOperation(id), "Operation completed"));
    }

    @PutMapping("/{id}/abort")
    public ResponseEntity<ApiResponse<RescueOperation>> abort(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(operationService.abortOperation(id), "Operation aborted"));
    }
}
