package com.dmerms.repository;

import com.dmerms.entity.IncidentActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncidentActivityRepository extends JpaRepository<IncidentActivity, Long> {
    List<IncidentActivity> findByDisasterIdOrderByTimestampDesc(Long disasterId);
    List<IncidentActivity> findTop20ByOrderByTimestampDesc();
}
