package com.dmerms.controller;

import com.dmerms.dto.ApiResponse;
import com.dmerms.dto.AssignedResourceRequest;
import com.dmerms.entity.AssignedResource;
import com.dmerms.entity.Disaster;
import com.dmerms.entity.IncidentActivity;
import com.dmerms.entity.IncidentTimeline;
import com.dmerms.service.DisasterService;
import com.dmerms.service.PdfExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/disasters")
@RequiredArgsConstructor
public class DisasterController {

    private final DisasterService disasterService;
    private final PdfExportService pdfExportService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Disaster>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(disasterService.getAll()));
    }

    @GetMapping("/assigned")
    public ResponseEntity<ApiResponse<List<Disaster>>> getAssigned() {
        return ResponseEntity.ok(ApiResponse.success(disasterService.getAssignedDisastersForCurrentUser()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Disaster>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(disasterService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Disaster>> create(@Valid @RequestBody Disaster disaster,
                                           @RequestParam(required = false) Long reportedById) {
        return ResponseEntity.ok(ApiResponse.success(disasterService.create(disaster, reportedById), "Disaster reported successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Disaster>> update(@PathVariable Long id, @Valid @RequestBody Disaster disaster) {
        return ResponseEntity.ok(ApiResponse.success(disasterService.update(id, disaster), "Disaster updated successfully"));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Disaster>> updateStatus(@PathVariable Long id,
                                                  @Valid @RequestBody Map<String, String> body) {
        Disaster.Status status = Disaster.Status.valueOf(body.get("status"));
        Long updatedById = body.containsKey("updatedById") ? Long.parseLong(body.get("updatedById")) : null;
        return ResponseEntity.ok(ApiResponse.success(disasterService.updateStatus(id, status, updatedById), "Status updated to " + status));
    }

    @PutMapping("/{id}/escalate")
    public ResponseEntity<ApiResponse<Disaster>> escalate(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(disasterService.escalatePriority(id), "Priority escalated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        disasterService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Disaster record deleted successfully"));
    }

    @GetMapping("/filter")
    public ResponseEntity<ApiResponse<List<Disaster>>> filter(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority) {
        if (status != null) {
            return ResponseEntity.ok(ApiResponse.success(disasterService.getByStatus(Disaster.Status.valueOf(status))));
        }
        if (priority != null) {
            return ResponseEntity.ok(ApiResponse.success(disasterService.getByPriority(Disaster.Priority.valueOf(priority))));
        }
        return ResponseEntity.ok(ApiResponse.success(disasterService.getAll()));
    }

    @GetMapping("/{id}/export-pdf")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<byte[]> exportPdf(@PathVariable Long id) throws Exception {
        byte[] pdf = pdfExportService.generateDisasterReport(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=disaster-report-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping("/{id}/assign-resource")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<ApiResponse<AssignedResource>> assignResource(
            @PathVariable Long id,
            @Valid @RequestBody AssignedResourceRequest request) {
        return ResponseEntity.ok(ApiResponse.success(disasterService.assignResource(id, request)));
    }

    @DeleteMapping("/{id}/resources/{resourceId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR')")
    public ResponseEntity<Void> removeResource(
            @PathVariable Long id,
            @PathVariable Long resourceId,
            @RequestParam(required = false) Long removedById) {
        disasterService.removeResource(id, resourceId, removedById);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/timeline")
    public ResponseEntity<ApiResponse<List<IncidentTimeline>>> getTimeline(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(disasterService.getTimeline(id)));
    }

    @GetMapping("/{id}/activities")
    public ResponseEntity<ApiResponse<List<IncidentActivity>>> getActivities(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(disasterService.getActivities(id)));
    }

    @GetMapping("/{id}/resources")
    public ResponseEntity<ApiResponse<List<AssignedResource>>> getAssignedResources(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(disasterService.getAssignedResources(id)));
    }
}
