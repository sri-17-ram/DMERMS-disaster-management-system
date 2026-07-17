package com.dmerms.service;

import com.dmerms.entity.SafeZone;
import com.dmerms.repository.SafeZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SafeZoneService {

    private final SafeZoneRepository safeZoneRepository;

    public List<SafeZone> getAll() {
        return safeZoneRepository.findAll();
    }

    public SafeZone getById(Long id) {
        return safeZoneRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Safe Zone not found"));
    }

    public SafeZone create(SafeZone safeZone) {
        return safeZoneRepository.save(safeZone);
    }

    public SafeZone update(Long id, SafeZone details) {
        SafeZone existing = getById(id);
        existing.setName(details.getName());
        existing.setLatitude(details.getLatitude());
        existing.setLongitude(details.getLongitude());
        existing.setCapacity(details.getCapacity());
        existing.setAvailableCapacity(details.getAvailableCapacity());
        existing.setContactNumber(details.getContactNumber());
        return safeZoneRepository.save(existing);
    }

    public void delete(Long id) {
        SafeZone existing = getById(id);
        safeZoneRepository.delete(existing);
    }
}
