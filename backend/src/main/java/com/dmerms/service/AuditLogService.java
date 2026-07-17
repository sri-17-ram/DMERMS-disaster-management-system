package com.dmerms.service;

import com.dmerms.entity.AuditLog;
import com.dmerms.entity.User;
import com.dmerms.repository.AuditLogRepository;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public void log(String action, Long performedById, String entityType, Long entityId, String details) {
        AuditLog log = AuditLog.builder()
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .build();

        if (performedById != null) {
            userRepository.findById(performedById).ifPresent(log::setPerformedBy);
        }

        auditLogRepository.save(log);
    }

    public List<AuditLog> getRecentLogs(int limit) {
        return auditLogRepository.findAllByOrderByTimestampDesc(PageRequest.of(0, limit));
    }
}
