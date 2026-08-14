package com.dmerms.controller;

import com.dmerms.entity.IncidentReport;
import com.dmerms.repository.UserRepository;
import com.dmerms.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<IncidentReport>> getAll() {
        return ResponseEntity.ok(reportService.getAll());
    }

    @GetMapping("/my")
    public ResponseEntity<List<IncidentReport>> getMy(Authentication auth) {
        Long userId = userRepository.findByEmail(auth.getName())
                .orElseThrow().getId();
        return ResponseEntity.ok(reportService.getByUser(userId));
    }

    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<IncidentReport> submit(@Valid @RequestPart("report") IncidentReport report,
                                                  @RequestParam("disasterId") Long disasterId,
                                                  @RequestPart(value = "photo", required = false) org.springframework.web.multipart.MultipartFile photo,
                                                  Authentication auth) {
        Long userId = userRepository.findByEmail(auth.getName())
                .orElseThrow().getId();
        return ResponseEntity.ok(reportService.submit(report, disasterId, userId, photo));
    }

    @PostMapping(consumes = {"application/json"})
    public ResponseEntity<IncidentReport> submitJson(@Valid @RequestBody IncidentReport report,
                                                      @RequestParam("disasterId") Long disasterId,
                                                      Authentication auth) {
        Long userId = userRepository.findByEmail(auth.getName())
                .orElseThrow().getId();
        return ResponseEntity.ok(reportService.submit(report, disasterId, userId, null));
    }

    @PutMapping("/{id}/verify")
    public ResponseEntity<IncidentReport> verify(@PathVariable Long id) {
        return ResponseEntity.ok(reportService.verify(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        reportService.delete(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
