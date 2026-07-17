package com.dmerms.service;

import com.dmerms.entity.User;
import com.dmerms.entity.VolunteerProfile;
import com.dmerms.repository.UserRepository;
import com.dmerms.repository.VolunteerProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VolunteerService {
    private final VolunteerProfileRepository volunteerRepository;
    private final UserRepository userRepository;

    public VolunteerProfile getProfile(Long userId) {
        return volunteerRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId).orElseThrow();
            VolunteerProfile profile = VolunteerProfile.builder()
                    .user(user)
                    .isAvailable(true)
                    .isVerified(false)
                    .isTrained(false)
                    .points(0)
                    .build();
            return volunteerRepository.save(profile);
        });
    }

    public VolunteerProfile updateProfile(Long userId, VolunteerProfile updates) {
        VolunteerProfile profile = getProfile(userId);
        if (updates.getBloodGroup() != null) profile.setBloodGroup(updates.getBloodGroup());
        if (updates.getSkills() != null) profile.setSkills(updates.getSkills());
        if (updates.getIsAvailable() != null) profile.setIsAvailable(updates.getIsAvailable());
        if (updates.getLatitude() != null) profile.setLatitude(updates.getLatitude());
        if (updates.getLongitude() != null) profile.setLongitude(updates.getLongitude());
        if (updates.getCertificateUrl() != null) profile.setCertificateUrl(updates.getCertificateUrl());
        return volunteerRepository.save(profile);
    }

    public VolunteerProfile verifyVolunteer(Long id, Boolean isVerified, Boolean isTrained, String trainingStatus) {
        VolunteerProfile profile = volunteerRepository.findById(id).orElseThrow();
        if (isVerified != null) profile.setIsVerified(isVerified);
        if (isTrained != null) profile.setIsTrained(isTrained);
        if (trainingStatus != null) profile.setTrainingStatus(trainingStatus);
        return volunteerRepository.save(profile);
    }

    public List<VolunteerProfile> getAllVolunteers() {
        return volunteerRepository.findAll();
    }
}
