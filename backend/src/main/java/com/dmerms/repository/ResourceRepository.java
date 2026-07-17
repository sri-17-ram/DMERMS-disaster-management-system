package com.dmerms.repository;

import com.dmerms.entity.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {
    List<Resource> findByStatus(Resource.Status status);
    List<Resource> findByType(Resource.ResourceType type);
    long countByStatus(Resource.Status status);
    
    @Query("SELECT r FROM Resource r WHERE r.quantity < (r.maxQuantity * 0.2) AND r.status != 'DEPLETED'")
    List<Resource> findLowStockResources();
}
