package com.dmerms.repository;

import com.dmerms.entity.IncidentReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncidentReportRepository extends JpaRepository<IncidentReport, Long> {
    List<IncidentReport> findByReportedById(Long userId);
    List<IncidentReport> findByDisasterId(Long disasterId);
    List<IncidentReport> findByVerified(Boolean verified);
}
