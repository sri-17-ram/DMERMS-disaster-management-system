package com.dmerms.service;

import com.dmerms.entity.Disaster;
import com.dmerms.entity.Resource;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.ResourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final DisasterRepository disasterRepository;
    private final AuditLogService auditLogService;

    public List<Resource> getAll() {
        return resourceRepository.findAll();
    }

    public Resource getById(Long id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resource not found: " + id));
    }

    public Resource create(Resource resource) {
        if (resource.getMaxQuantity() == null) resource.setMaxQuantity(resource.getQuantity());
        Resource saved = resourceRepository.save(resource);
        auditLogService.log("RESOURCE_CREATED", null, "Resource", saved.getId(), "Created: " + saved.getName());
        return saved;
    }

    public Resource update(Long id, Resource updated) {
        Resource existing = getById(id);
        existing.setName(updated.getName());
        existing.setType(updated.getType());
        existing.setQuantity(updated.getQuantity());
        existing.setUnit(updated.getUnit());
        existing.setLocation(updated.getLocation());
        existing.setStatus(updated.getStatus());
        return resourceRepository.save(existing);
    }

    public Resource allocateToDisaster(Long resourceId, Long disasterId, int quantity) {
        Resource resource = getById(resourceId);
        Disaster disaster = disasterRepository.findById(disasterId)
                .orElseThrow(() -> new RuntimeException("Disaster not found"));

        if (resource.getQuantity() < quantity) {
            throw new RuntimeException("Insufficient quantity");
        }

        resource.setQuantity(resource.getQuantity() - quantity);
        resource.setAssignedDisaster(disaster);
        resource.setStatus(resource.getQuantity() == 0 ? Resource.Status.DEPLETED : Resource.Status.IN_USE);

        Resource saved = resourceRepository.save(resource);
        auditLogService.log("RESOURCE_ALLOCATED", null, "Resource", resourceId,
                "Allocated " + quantity + " " + resource.getUnit() + " to disaster " + disasterId);
        return saved;
    }

    public List<Resource> getLowStockResources() {
        return resourceRepository.findLowStockResources();
    }

    public void delete(Long id) {
        resourceRepository.deleteById(id);
    }
}
