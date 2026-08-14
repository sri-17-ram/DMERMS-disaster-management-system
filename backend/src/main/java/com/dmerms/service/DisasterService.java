package com.dmerms.service;

import com.dmerms.dto.AssignedResourceRequest;
import com.dmerms.entity.AssignedResource;
import com.dmerms.entity.Disaster;
import com.dmerms.entity.IncidentActivity;
import com.dmerms.entity.IncidentTimeline;
import com.dmerms.entity.User;
import com.dmerms.repository.AssignedResourceRepository;
import com.dmerms.repository.DisasterRepository;
import com.dmerms.repository.IncidentActivityRepository;
import com.dmerms.repository.IncidentTimelineRepository;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.security.core.context.SecurityContextHolder;
import com.dmerms.entity.VolunteerProfile;
import com.dmerms.repository.VolunteerProfileRepository;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DisasterService {

    private final DisasterRepository disasterRepository;
    private final UserRepository userRepository;
    private final AssignedResourceRepository assignedResourceRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final IncidentTimelineRepository timelineRepository;
    private final IncidentActivityRepository activityRepository;
    private final AuditLogService auditLogService;
    private final SimpMessagingTemplate messagingTemplate;
    private final OneSignalService oneSignalService;
    private final DashboardStatisticsService statisticsService;

    // ── Broadcast ────────────────────────────────────────────────────────────
    private void broadcastDisaster(Disaster disaster) {
        try {
            messagingTemplate.convertAndSend("/topic/disasters", disaster);
            broadcastDashboardStats();
        } catch (Exception e) {
            log.warn("[WS] Failed to broadcast disaster update: {}", e.getMessage());
        }
    }

    private void broadcastActivity(IncidentActivity activity) {
        try {
            messagingTemplate.convertAndSend("/topic/activities", activity);
            broadcastDashboardStats();
        } catch (Exception e) {
            log.warn("[WS] Failed to broadcast activity update: {}", e.getMessage());
        }
    }

    private void broadcastDashboardStats() {
        try {
            java.util.Map<String, Long> stats = java.util.Map.of(
                "totalDisasters", statisticsService.totalDisasters(),
                "activeDisasters", statisticsService.activeDisasters(),
                "criticalDisasters", statisticsService.criticalDisasters(),
                "resolvedDisasters", statisticsService.resolvedDisasters(),
                "totalCitizens", statisticsService.totalCitizens(),
                "totalVolunteers", statisticsService.totalVolunteers(),
                "totalRescueTeams", statisticsService.totalRescueTeams(),
                "totalResources", statisticsService.totalResources(),
                "assignedResources", statisticsService.assignedResources(),
                "availableResources", statisticsService.availableResources()
            );
            messagingTemplate.convertAndSend("/topic/dashboard", stats);
        } catch (Exception e) {
            log.warn("[WS] Failed to broadcast dashboard stats: {}", e.getMessage());
        }
    }

    // ── Read ─────────────────────────────────────────────────────────────────
    public List<Disaster> getAll() {
        return disasterRepository.findAll();
    }

    public List<Disaster> getAssignedDisastersForCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return new ArrayList<>();

        // If Field Agent or Volunteer, check VolunteerProfile
        if ("FIELD_AGENT".equals(user.getRole().name()) || "VOLUNTEER".equals(user.getRole().name())) {
            VolunteerProfile profile = volunteerProfileRepository.findByUserId(user.getId()).orElse(null);
            if (profile != null && profile.getAssignedDisasterId() != null) {
                return disasterRepository.findById(profile.getAssignedDisasterId())
                        .map(List::of)
                        .orElseGet(ArrayList::new);
            }
            return new ArrayList<>();
        }

        // For Rescue Team Coordinator / Team (Return those where resources match)
        List<AssignedResource> assigned = assignedResourceRepository.findAll().stream()
                .filter(r -> r.getAssignedBy() != null && r.getAssignedBy().getId().equals(user.getId()))
                .toList();

        return assigned.stream()
                .map(AssignedResource::getDisaster)
                .distinct()
                .toList();
    }

    public Disaster getById(Long id) {
        return disasterRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Disaster not found: " + id));
    }

    public List<Disaster> getByStatus(Disaster.Status status) {
        return disasterRepository.findByStatus(status);
    }

    public List<Disaster> getByPriority(Disaster.Priority priority) {
        return disasterRepository.findByPriority(priority);
    }

    // ── Write ────────────────────────────────────────────────────────────────
    public Disaster create(Disaster disaster, Long reportedById) {
        if (disaster.getPriority() == null) {
            disaster.setPriority(Disaster.Priority.MEDIUM);
        }
        if (disaster.getSeverityScore() == null) {
            int score = switch (disaster.getPriority()) {
                case CRITICAL -> 10;
                case HIGH -> 8;
                case MEDIUM -> 5;
                case LOW -> 2;
            };
            disaster.setSeverityScore(score);
        }
        if (disaster.getStatus() == null) {
            disaster.setStatus(Disaster.Status.ACTIVE);
        }

        if (reportedById != null) {
            userRepository.findById(reportedById).ifPresent(disaster::setReportedBy);
        }
        Disaster saved = disasterRepository.save(disaster);
        
        IncidentActivity activity = IncidentActivity.builder()
                .disaster(saved)
                .activityType("DISASTER_CREATED")
                .description("Disaster reported: " + saved.getTitle())
                .performedBy(saved.getReportedBy())
                .build();
        activityRepository.save(activity);

        auditLogService.log("DISASTER_CREATED", null, "Disaster", saved.getId(), "Created: " + saved.getTitle());
        broadcastDisaster(saved);
        broadcastActivity(activity);
        
        String title = "🚨 " + saved.getType() + " Alert";
        String body = saved.getTitle() + (saved.getDistrict() != null ? " in " + saved.getDistrict() : "");
        
        if (saved.getPriority() == Disaster.Priority.CRITICAL || saved.getPriority() == Disaster.Priority.HIGH) {
            oneSignalService.sendToAll(title, body, "/dashboard/disasters/" + saved.getId());
        } else {
            oneSignalService.sendToDistrict(saved.getDistrict(), title, body, "/dashboard/disasters/" + saved.getId());
        }
        
        return saved;
    }

    public Disaster update(Long id, Disaster updated) {
        Disaster existing = getById(id);
        existing.setTitle(updated.getTitle());
        existing.setType(updated.getType());
        if (updated.getPriority() != null) {
            existing.setPriority(updated.getPriority());
        }
        if (updated.getSeverityScore() != null) {
            existing.setSeverityScore(updated.getSeverityScore());
        }
        existing.setLatitude(updated.getLatitude());
        existing.setLongitude(updated.getLongitude());
        existing.setDistrict(updated.getDistrict());
        existing.setState(updated.getState());
        existing.setCountry(updated.getCountry());
        existing.setAddress(updated.getAddress());
        existing.setLocation(updated.getLocation());
        existing.setLatitude(updated.getLatitude());
        existing.setLongitude(updated.getLongitude());
        existing.setDescription(updated.getDescription());
        existing.setStatus(updated.getStatus());
        Disaster saved = disasterRepository.save(existing);
        auditLogService.log("DISASTER_UPDATED", null, "Disaster", saved.getId(), "Updated: " + saved.getTitle());
        broadcastDisaster(saved);
        return saved;
    }

    public Disaster updateStatus(Long id, Disaster.Status status, Long updatedById) {
        Disaster disaster = getById(id);
        Disaster.Status oldStatus = disaster.getStatus();
        if (oldStatus == status) return disaster;
        
        disaster.setStatus(status);
        Disaster saved = disasterRepository.save(disaster);
        
        User updatedBy = null;
        if (updatedById != null) {
            updatedBy = userRepository.findById(updatedById).orElse(null);
        }
        
        IncidentTimeline timeline = IncidentTimeline.builder()
                .disaster(saved)
                .previousStatus(oldStatus)
                .newStatus(status)
                .remarks("Status updated to " + status)
                .updatedBy(updatedBy)
                .build();
        timelineRepository.save(timeline);

        IncidentActivity activity = IncidentActivity.builder()
                .disaster(saved)
                .activityType("STATUS_CHANGED")
                .description("Status changed from " + oldStatus + " to " + status)
                .performedBy(updatedBy)
                .build();
        activityRepository.save(activity);

        auditLogService.log("DISASTER_STATUS_CHANGED", null, "Disaster", id, "Status changed to: " + status);
        broadcastDisaster(saved);
        broadcastActivity(activity);
        return saved;
    }

    public Disaster escalatePriority(Long id) {
        Disaster disaster = getById(id);
        Disaster.Priority current = disaster.getPriority();
        Disaster.Priority next = switch (current) {
            case LOW -> Disaster.Priority.MEDIUM;
            case MEDIUM -> Disaster.Priority.HIGH;
            case HIGH -> Disaster.Priority.CRITICAL;
            case CRITICAL -> Disaster.Priority.CRITICAL;
        };
        disaster.setPriority(next);
        Disaster saved = disasterRepository.save(disaster);
        if (next == Disaster.Priority.CRITICAL) {
            oneSignalService.sendToAll("Disaster CRITICAL", saved.getTitle() + " is now CRITICAL.", "/dashboard/disasters/" + saved.getId());
        }
        broadcastDisaster(saved);
        return saved;
    }

    public void delete(Long id) {
        disasterRepository.deleteById(id);
        auditLogService.log("DISASTER_DELETED", null, "Disaster", id, "Deleted disaster id: " + id);
        broadcastDashboardStats();
    }
    
    // ── Resources & Timeline ────────────────────────────────────────────────
    public AssignedResource assignResource(Long disasterId, AssignedResourceRequest request) {
        Disaster disaster = getById(disasterId);
        User assignedBy = null;
        if (request.getAssignedById() != null) {
            assignedBy = userRepository.findById(request.getAssignedById()).orElse(null);
        }
        
        AssignedResource resource = AssignedResource.builder()
                .disaster(disaster)
                .resourceType(request.getResourceType())
                .teamName(request.getTeamName())
                .assignedBy(assignedBy)
                .status("ASSIGNED")
                .build();
        AssignedResource saved = assignedResourceRepository.save(resource);
        
        IncidentActivity activity = IncidentActivity.builder()
                .disaster(disaster)
                .activityType("RESOURCE_ASSIGNED")
                .description("Resource assigned: " + request.getTeamName())
                .performedBy(assignedBy)
                .build();
        activityRepository.save(activity);
        
        broadcastActivity(activity);
        broadcastDisaster(disaster);
        
        return saved;
    }
    
    public void removeResource(Long disasterId, Long resourceId, Long removedById) {
        Disaster disaster = getById(disasterId);
        AssignedResource resource = assignedResourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));
                
        if (!resource.getDisaster().getId().equals(disasterId)) {
            throw new RuntimeException("Resource does not belong to this disaster");
        }
        
        assignedResourceRepository.delete(resource);
        
        User removedBy = null;
        if (removedById != null) {
            removedBy = userRepository.findById(removedById).orElse(null);
        }
        
        IncidentActivity activity = IncidentActivity.builder()
                .disaster(disaster)
                .activityType("RESOURCE_REMOVED")
                .description("Resource removed: " + resource.getTeamName())
                .performedBy(removedBy)
                .build();
        activityRepository.save(activity);
        
        broadcastActivity(activity);
        broadcastDisaster(disaster);
    }
    
    public List<IncidentTimeline> getTimeline(Long disasterId) {
        return timelineRepository.findByDisasterIdOrderByTimestampDesc(disasterId);
    }
    
    public List<IncidentActivity> getActivities(Long disasterId) {
        return activityRepository.findByDisasterIdOrderByTimestampDesc(disasterId);
    }
    
    public List<AssignedResource> getAssignedResources(Long disasterId) {
        return assignedResourceRepository.findByDisasterId(disasterId);
    }
}
