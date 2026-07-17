package com.dmerms.repository;

import com.dmerms.entity.RescueTeam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RescueTeamRepository extends JpaRepository<RescueTeam, Long> {
    List<RescueTeam> findByStatus(RescueTeam.Status status);
    long countByStatus(RescueTeam.Status status);
}
