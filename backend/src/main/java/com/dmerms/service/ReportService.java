package com.dmerms.service;

import com.dmerms.entity.Disaster;
import com.dmerms.entity.IncidentReport;
import com.dmerms.entity.User;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.IncidentReportRepository;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final IncidentReportRepository reportRepository;
    private final DisasterRepository disasterRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public List<IncidentReport> getAll() {
        return reportRepository.findAll();
    }

    public IncidentReport getById(Long id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Report not found: " + id));
    }

    public IncidentReport submit(IncidentReport report, Long disasterId, Long userId, org.springframework.web.multipart.MultipartFile photo) {
        Disaster disaster = disasterRepository.findById(disasterId)
                .orElseThrow(() -> new RuntimeException("Disaster not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (photo != null && !photo.isEmpty()) {
            if (photo.getSize() > 25 * 1024 * 1024) {
                throw new RuntimeException("File size exceeds 25MB limit");
            }
            String contentType = photo.getContentType();
            if (contentType == null || (!contentType.equals("image/jpeg") && !contentType.equals("image/png") && !contentType.equals("image/webp"))) {
                throw new RuntimeException("Invalid file type. Only JPG, PNG, and WEBP are allowed");
            }
            
            try {
                String originalFilename = org.springframework.util.StringUtils.cleanPath(photo.getOriginalFilename());
                if (originalFilename.contains("..")) {
                    throw new RuntimeException("Filename contains invalid path sequence");
                }
                
                String extension = "";
                int dotIndex = originalFilename.lastIndexOf('.');
                if (dotIndex > 0) {
                    extension = originalFilename.substring(dotIndex);
                }
                
                String newFilename = java.util.UUID.randomUUID().toString() + extension;
                java.nio.file.Path uploadDir = java.nio.file.Paths.get("uploads/incidents");
                if (!java.nio.file.Files.exists(uploadDir)) {
                    java.nio.file.Files.createDirectories(uploadDir);
                }
                
                java.nio.file.Path targetLocation = uploadDir.resolve(newFilename);
                java.nio.file.Files.copy(photo.getInputStream(), targetLocation, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
                
                report.setPhotoPath("uploads/incidents/" + newFilename);
            } catch (java.io.IOException ex) {
                throw new RuntimeException("Could not store photo. Please try again!", ex);
            }
        }

        report.setDisaster(disaster);
        report.setReportedBy(user);
        report.setVerified(false);

        IncidentReport saved = reportRepository.save(report);
        auditLogService.log("REPORT_SUBMITTED", userId, "IncidentReport", saved.getId(),
                "Report submitted for disaster: " + disaster.getTitle());
        return saved;
    }

    public IncidentReport verify(Long id) {
        IncidentReport report = getById(id);
        report.setVerified(true);
        auditLogService.log("REPORT_VERIFIED", null, "IncidentReport", id, "Report verified");
        return reportRepository.save(report);
    }

    public List<IncidentReport> getByUser(Long userId) {
        return reportRepository.findByReportedById(userId);
    }

    public List<IncidentReport> getByDisaster(Long disasterId) {
        return reportRepository.findByDisasterId(disasterId);
    }

    public void delete(Long id, String userEmail) {
        IncidentReport report = getById(id);
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (User.Role.ADMIN != user.getRole() && !report.getReportedBy().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized to delete this report");
        }

        reportRepository.delete(report);
        auditLogService.log("REPORT_DELETED", user.getId(), "IncidentReport", id, "Report deleted");
    }
}
