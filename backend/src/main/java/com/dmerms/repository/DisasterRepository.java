package com.dmerms.repository;

import com.dmerms.entity.Disaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DisasterRepository extends JpaRepository<Disaster, Long> {
    List<Disaster> findByStatus(Disaster.Status status);
    List<Disaster> findByPriority(Disaster.Priority priority);
    List<Disaster> findByType(Disaster.DisasterType type);
    long countByStatus(Disaster.Status status);
    
    @Query("SELECT d FROM Disaster d WHERE d.priority = 'CRITICAL' AND d.status = 'ACTIVE' AND d.createdAt <= :threshold")
    List<Disaster> findCriticalDisastersOlderThan(@Param("threshold") LocalDateTime threshold);
    
    List<Disaster> findTop10ByOrderByCreatedAtDesc();
    List<Disaster> findByPriorityAndStatusNot(Disaster.Priority priority, Disaster.Status status);
}
