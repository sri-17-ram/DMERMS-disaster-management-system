package com.dmerms.repository;

import com.dmerms.entity.DamageAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DamageAssessmentRepository extends JpaRepository<DamageAssessment, Long> {
    List<DamageAssessment> findByDisasterId(Long disasterId);
}
