package com.dmerms.repository;

import com.dmerms.entity.RescueLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RescueLocationRepository extends JpaRepository<RescueLocation, Long> {
    Optional<RescueLocation> findByRescueTeamId(Long rescueTeamId);
}
