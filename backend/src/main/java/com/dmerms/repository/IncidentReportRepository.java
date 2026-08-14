package com.dmerms.repository;

import com.dmerms.entity.IncidentReport;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncidentReportRepository extends JpaRepository<IncidentReport, Long> {

    @Override
    @EntityGraph(attributePaths = {"disaster", "reportedBy"})
    List<IncidentReport> findAll();

    @EntityGraph(attributePaths = {"disaster", "reportedBy"})
    List<IncidentReport> findByReportedById(Long userId);

    @EntityGraph(attributePaths = {"disaster", "reportedBy"})
    List<IncidentReport> findByDisasterId(Long disasterId);

    @EntityGraph(attributePaths = {"disaster", "reportedBy"})
    List<IncidentReport> findByVerified(Boolean verified);
}
