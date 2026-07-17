package com.dmerms.repository;

import com.dmerms.entity.EvacuationZone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EvacuationZoneRepository extends JpaRepository<EvacuationZone, Long> {
}
