package com.dmerms.service;

import com.dmerms.entity.EvacuationZone;
import com.dmerms.repository.EvacuationZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EvacuationZoneService {

    private final EvacuationZoneRepository evacuationZoneRepository;

    public List<EvacuationZone> getAll() {
        return evacuationZoneRepository.findAll();
    }

    public EvacuationZone getById(Long id) {
        return evacuationZoneRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Evacuation Zone not found"));
    }

    public EvacuationZone create(EvacuationZone evacuationZone) {
        return evacuationZoneRepository.save(evacuationZone);
    }

    public EvacuationZone update(Long id, EvacuationZone details) {
        EvacuationZone existing = getById(id);
        existing.setName(details.getName());
        existing.setCenterLatitude(details.getCenterLatitude());
        existing.setCenterLongitude(details.getCenterLongitude());
        existing.setRadiusKm(details.getRadiusKm());
        existing.setStatus(details.getStatus());
        return evacuationZoneRepository.save(existing);
    }

    public void delete(Long id) {
        EvacuationZone existing = getById(id);
        evacuationZoneRepository.delete(existing);
    }
}
