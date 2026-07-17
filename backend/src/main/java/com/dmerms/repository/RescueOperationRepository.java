package com.dmerms.repository;

import com.dmerms.entity.RescueOperation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RescueOperationRepository extends JpaRepository<RescueOperation, Long> {
    List<RescueOperation> findByStatus(RescueOperation.Status status);
    List<RescueOperation> findByDisasterId(Long disasterId);
    List<RescueOperation> findByTeamId(Long teamId);
    long countByStatus(RescueOperation.Status status);
}
