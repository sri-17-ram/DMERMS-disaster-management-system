package com.dmerms.repository;

import com.dmerms.entity.AssignedResource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignedResourceRepository extends JpaRepository<AssignedResource, Long> {
    List<AssignedResource> findByDisasterId(Long disasterId);
}
