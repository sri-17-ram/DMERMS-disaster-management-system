package com.dmerms.controller;

import com.dmerms.entity.AuditLog;
import com.dmerms.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.dmerms.dto.ApiResponse;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.criteria.Predicate;

@RestController
@RequestMapping("/api/v1/audit")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
@RequiredArgsConstructor
public class AuditController {

    private final AuditLogRepository auditLogRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogs(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to
    ) {
        Specification<AuditLog> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (userId != null) predicates.add(cb.equal(root.get("performedBy").get("id"), userId));
            if (entityType != null && !entityType.isEmpty()) predicates.add(cb.equal(root.get("entityType"), entityType));
            if (from != null) predicates.add(cb.greaterThanOrEqualTo(root.get("timestamp"), from));
            if (to != null) predicates.add(cb.lessThanOrEqualTo(root.get("timestamp"), to));
            query.orderBy(cb.desc(root.get("timestamp")));
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return ResponseEntity.ok(ApiResponse.success(auditLogRepository.findAll(spec)));
    }

    @GetMapping("/export-csv")
    public ResponseEntity<String> exportCsv() {
        List<AuditLog> logs = auditLogRepository.findAll();
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);
        pw.println("ID,Action,User,Entity Type,Entity ID,Timestamp,Details");
        for (AuditLog log : logs) {
            String userName = log.getPerformedBy() != null ? log.getPerformedBy().getName() : "System";
            pw.printf("%d,\"%s\",\"%s\",\"%s\",%d,\"%s\",\"%s\"%n",
                    log.getId(), log.getAction(), userName, log.getEntityType(),
                    log.getEntityId(), log.getTimestamp(), log.getDetails());
        }

        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=audit_logs.csv");
        headers.set(HttpHeaders.CONTENT_TYPE, "text/csv");
        return ResponseEntity.ok().headers(headers).body(sw.toString());
    }
}
