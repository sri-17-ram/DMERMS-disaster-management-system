package com.dmerms.service;

import com.dmerms.dto.EmergencyIntelligenceResponse;
import com.dmerms.dto.EmergencyIntelligenceResponse.*;
import com.dmerms.entity.Disaster;
import com.dmerms.entity.IncidentReport;
import com.dmerms.entity.RescueTeam;
import com.dmerms.entity.Resource;
import com.dmerms.entity.SOS;
import com.dmerms.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class AIEmergencyIntelligenceService {

    private final ChatClient chatClient;
    private final DisasterRepository disasterRepository;
    private final IncidentReportRepository incidentReportRepository;
    private final SOSRepository sosRepository;
    private final RescueTeamRepository rescueTeamRepository;
    private final ResourceRepository resourceRepository;
    private final ObjectMapper objectMapper;

    public AIEmergencyIntelligenceService(
            ChatClient.Builder chatClientBuilder,
            DisasterRepository disasterRepository,
            IncidentReportRepository incidentReportRepository,
            SOSRepository sosRepository,
            RescueTeamRepository rescueTeamRepository,
            ResourceRepository resourceRepository,
            ObjectMapper objectMapper) {
        this.chatClient = chatClientBuilder
                .defaultSystem("You are the AI Emergency Intelligence Engine for DMERMS. You assist emergency commanders with risk evaluation, incident prioritization, and resource recommendation. Never claim control over operations. Return concise, professional intelligence.")
                .build();
        this.disasterRepository = disasterRepository;
        this.incidentReportRepository = incidentReportRepository;
        this.sosRepository = sosRepository;
        this.rescueTeamRepository = rescueTeamRepository;
        this.resourceRepository = resourceRepository;
        this.objectMapper = objectMapper;
    }

    public EmergencyIntelligenceResponse generateIntelligence() {
        log.info("Generating AI Emergency Intelligence from real system metrics...");

        // 1. Fetch real DB records
        List<Disaster> disasters = disasterRepository.findAll();
        List<IncidentReport> incidentReports = incidentReportRepository.findAll();
        List<SOS> sosList = sosRepository.findAll();
        List<RescueTeam> teams = rescueTeamRepository.findAll();
        List<Resource> resources = resourceRepository.findAll();

        // Active/recent subsets
        List<Disaster> activeDisasters = disasters.stream()
                .filter(d -> d.getStatus() == Disaster.Status.ACTIVE 
                        || d.getStatus() == Disaster.Status.REPORTED 
                        || d.getStatus() == Disaster.Status.VERIFIED)
                .collect(Collectors.toList());

        List<SOS> activeSos = sosList.stream()
                .filter(s -> s.getStatus() == SOS.Status.PENDING 
                        || s.getStatus() == SOS.Status.ASSIGNED 
                        || s.getStatus() == SOS.Status.IN_PROGRESS)
                .collect(Collectors.toList());

        long totalIncidentCount = activeDisasters.size() + incidentReports.size();
        long totalSosCount = activeSos.size();

        // 2. Risk Score & Factors Calculation
        int riskScore = calculateRiskScore(activeDisasters, activeSos, incidentReports);
        String riskLevel = determineRiskLevel(riskScore);
        List<String> riskFactors = buildRiskFactors(activeDisasters, activeSos, incidentReports);

        // 3. Geographic Incident Clustering (Real Lat/Lng)
        List<IncidentClusterDto> clusters = calculateClusters(activeDisasters, incidentReports, activeSos);

        // 4. Incident Prioritization
        List<PrioritizedIncidentDto> prioritizedIncidents = prioritizeIncidents(activeDisasters, incidentReports, activeSos);

        // 5. Resource Recommendations
        List<ResourceRecommendationDto> resourceRecommendations = recommendResources(activeDisasters, activeSos, teams, resources);

        // 6. Trend Analysis
        TrendAnalysisDto trendAnalysis = calculateTrendAnalysis(disasters, sosList, incidentReports);

        // 7. Data Quality Assessment
        String dataQuality = (disasters.isEmpty() && incidentReports.isEmpty() && sosList.isEmpty()) 
                ? "INSUFFICIENT_DATA" 
                : (activeDisasters.isEmpty() && activeSos.isEmpty()) ? "MODERATE" : "GOOD";

        // 8. Synthesize Assessment & Recommendations via AI (with rule-based fallback)
        AiSynthesis synthesis = synthesizeAssessment(riskLevel, riskScore, activeDisasters.size(), activeSos.size(), clusters.size(), resourceRecommendations);

        return EmergencyIntelligenceResponse.builder()
                .riskLevel(riskLevel)
                .riskScore(riskScore)
                .incidentCount(totalIncidentCount)
                .sosCount(totalSosCount)
                .clusterCount(clusters.size())
                .assessment(synthesis.assessment)
                .recommendations(synthesis.recommendations)
                .riskFactors(riskFactors)
                .prioritizedIncidents(prioritizedIncidents)
                .clusters(clusters)
                .resourceRecommendations(resourceRecommendations)
                .trendAnalysis(trendAnalysis)
                .dataQuality(dataQuality)
                .humanOversightRequired(true)
                .lastAnalysisTime(LocalDateTime.now())
                .build();
    }

    private int calculateRiskScore(List<Disaster> activeDisasters, List<SOS> activeSos, List<IncidentReport> reports) {
        int score = 0;
        for (Disaster d : activeDisasters) {
            Disaster.Priority p = d.getPriority();
            if (p == Disaster.Priority.CRITICAL) score += 25;
            else if (p == Disaster.Priority.HIGH) score += 15;
            else if (p == Disaster.Priority.MEDIUM) score += 10;
            else score += 5;
        }
        for (SOS s : activeSos) {
            if ("CRITICAL".equalsIgnoreCase(s.getPriority()) || "HIGH".equalsIgnoreCase(s.getPriority())) {
                score += 15;
            } else {
                score += 10;
            }
        }
        score += Math.min(20, reports.size() * 3);

        if (score == 0 && (!activeDisasters.isEmpty() || !activeSos.isEmpty())) {
            score = 15;
        }
        return Math.min(100, Math.max(0, score));
    }

    private String determineRiskLevel(int score) {
        if (score >= 80) return "CRITICAL";
        if (score >= 55) return "HIGH";
        if (score >= 30) return "MEDIUM";
        return "LOW";
    }

    private List<String> buildRiskFactors(List<Disaster> activeDisasters, List<SOS> activeSos, List<IncidentReport> reports) {
        List<String> factors = new ArrayList<>();
        if (!activeDisasters.isEmpty()) {
            long criticalCount = activeDisasters.stream().filter(d -> d.getPriority() == Disaster.Priority.CRITICAL).count();
            if (criticalCount > 0) {
                factors.add(criticalCount + " critical priority disaster(s) currently active");
            } else {
                factors.add(activeDisasters.size() + " active disaster hazard(s) monitored");
            }
        }
        if (!activeSos.isEmpty()) {
            factors.add(activeSos.size() + " unresolved SOS emergency request(s) awaiting response");
        }
        if (!reports.isEmpty()) {
            factors.add(reports.size() + " active citizen and field incident report(s) submitted");
        }
        if (factors.isEmpty()) {
            factors.add("No critical incident factors reported in system.");
        }
        return factors;
    }

    private List<IncidentClusterDto> calculateClusters(List<Disaster> activeDisasters, List<IncidentReport> reports, List<SOS> activeSos) {
        List<LocationPoint> points = new ArrayList<>();

        for (Disaster d : activeDisasters) {
            if (d.getLatitude() != null && d.getLongitude() != null && d.getLatitude() != 0.0 && d.getLongitude() != 0.0) {
                points.add(new LocationPoint(d.getLatitude(), d.getLongitude(), d.getLocation() != null ? d.getLocation() : "Disaster Zone", d.getPriority() != null ? d.getPriority().name() : "MEDIUM"));
            }
        }
        for (IncidentReport r : reports) {
            if (r.getLatitude() != null && r.getLongitude() != null && r.getLatitude() != 0.0 && r.getLongitude() != 0.0) {
                points.add(new LocationPoint(r.getLatitude(), r.getLongitude(), "Incident Area #" + r.getId(), "MEDIUM"));
            }
        }
        for (SOS s : activeSos) {
            if (s.getLatitude() != null && s.getLongitude() != null && s.getLatitude() != 0.0 && s.getLongitude() != 0.0) {
                points.add(new LocationPoint(s.getLatitude(), s.getLongitude(), "SOS Point #" + s.getId(), s.getPriority() != null ? s.getPriority() : "HIGH"));
            }
        }

        if (points.size() < 2) {
            return Collections.emptyList();
        }

        // Simple distance clustering (~0.1 deg / 10 km)
        List<List<LocationPoint>> rawClusters = new ArrayList<>();
        double threshold = 0.1;

        for (LocationPoint pt : points) {
            boolean added = false;
            for (List<LocationPoint> cluster : rawClusters) {
                double avgLat = cluster.stream().mapToDouble(p -> p.lat).average().orElse(0.0);
                double avgLng = cluster.stream().mapToDouble(p -> p.lng).average().orElse(0.0);
                if (Math.hypot(pt.lat - avgLat, pt.lng - avgLng) <= threshold) {
                    cluster.add(pt);
                    added = true;
                    break;
                }
            }
            if (!added) {
                List<LocationPoint> newCluster = new ArrayList<>();
                newCluster.add(pt);
                rawClusters.add(newCluster);
            }
        }

        List<IncidentClusterDto> result = new ArrayList<>();
        int clusterId = 1;
        for (List<LocationPoint> c : rawClusters) {
            if (c.size() >= 2) {
                double avgLat = c.stream().mapToDouble(p -> p.lat).average().orElse(0.0);
                double avgLng = c.stream().mapToDouble(p -> p.lng).average().orElse(0.0);
                String area = c.get(0).name;
                boolean hasCritical = c.stream().anyMatch(p -> "CRITICAL".equalsIgnoreCase(p.severity));
                boolean hasHigh = c.stream().anyMatch(p -> "HIGH".equalsIgnoreCase(p.severity));
                String sev = hasCritical ? "CRITICAL" : hasHigh ? "HIGH" : "MEDIUM";

                result.add(IncidentClusterDto.builder()
                        .id(clusterId++)
                        .reportCount(c.size())
                        .areaName(area)
                        .centerLat(Math.round(avgLat * 10000.0) / 10000.0)
                        .centerLng(Math.round(avgLng * 10000.0) / 10000.0)
                        .severity(sev)
                        .build());
            }
        }

        return result;
    }

    private List<PrioritizedIncidentDto> prioritizeIncidents(List<Disaster> activeDisasters, List<IncidentReport> reports, List<SOS> activeSos) {
        List<PrioritizedIncidentDto> list = new ArrayList<>();

        for (Disaster d : activeDisasters) {
            String pStr = d.getPriority() != null ? d.getPriority().name() : "MEDIUM";
            String reason = "High priority " + d.getType() + " disaster reported at " + d.getLocation() + ". Requires coordinator evaluation.";
            list.add(PrioritizedIncidentDto.builder()
                    .id(d.getId())
                    .title(d.getTitle())
                    .type("DISASTER")
                    .severity(pStr)
                    .priority(pStr)
                    .reason(reason)
                    .location(d.getLocation())
                    .latitude(d.getLatitude())
                    .longitude(d.getLongitude())
                    .build());
        }

        for (SOS s : activeSos) {
            String pStr = s.getPriority() != null ? s.getPriority().toUpperCase() : "HIGH";
            String reason = "Emergency SOS signal (" + (s.getEmergencyType() != null ? s.getEmergencyType() : "HELP") + ") received. Phone: " + s.getPhoneNumber();
            list.add(PrioritizedIncidentDto.builder()
                    .id(s.getId())
                    .title("SOS Emergency Request #" + s.getId())
                    .type("SOS")
                    .severity(pStr)
                    .priority(pStr)
                    .reason(reason)
                    .location("Lat: " + s.getLatitude() + ", Lng: " + s.getLongitude())
                    .latitude(s.getLatitude())
                    .longitude(s.getLongitude())
                    .build());
        }

        for (IncidentReport r : reports) {
            String reason = "Field incident report: " + (r.getDescription() != null && r.getDescription().length() > 60 ? r.getDescription().substring(0, 60) + "..." : r.getDescription());
            list.add(PrioritizedIncidentDto.builder()
                    .id(r.getId())
                    .title("Incident Report #" + r.getId())
                    .type("INCIDENT_REPORT")
                    .severity("MEDIUM")
                    .priority("MEDIUM")
                    .reason(reason)
                    .location(r.getLatitude() != null ? "Lat: " + r.getLatitude() + ", Lng: " + r.getLongitude() : "Location Unspecified")
                    .latitude(r.getLatitude())
                    .longitude(r.getLongitude())
                    .build());
        }

        // Sort: CRITICAL > HIGH > MEDIUM > LOW
        list.sort((a, b) -> Integer.compare(getPriorityRank(b.getPriority()), getPriorityRank(a.getPriority())));
        return list.stream().limit(10).collect(Collectors.toList());
    }

    private int getPriorityRank(String priority) {
        if ("CRITICAL".equalsIgnoreCase(priority)) return 4;
        if ("HIGH".equalsIgnoreCase(priority)) return 3;
        if ("MEDIUM".equalsIgnoreCase(priority)) return 2;
        return 1;
    }

    private List<ResourceRecommendationDto> recommendResources(List<Disaster> activeDisasters, List<SOS> activeSos, List<RescueTeam> teams, List<Resource> resources) {
        List<ResourceRecommendationDto> recs = new ArrayList<>();

        long availableTeams = teams.stream().filter(t -> t.getStatus() == RescueTeam.Status.AVAILABLE).count();
        long availableShelters = resources.stream().filter(r -> r.getType() == Resource.ResourceType.SHELTER && r.getStatus() == Resource.Status.AVAILABLE).count();
        long availableMedical = resources.stream().filter(r -> r.getType() == Resource.ResourceType.MEDICAL && r.getStatus() == Resource.Status.AVAILABLE).count();

        if (availableTeams > 0) {
            RescueTeam team = teams.stream().filter(t -> t.getStatus() == RescueTeam.Status.AVAILABLE).findFirst().orElse(null);
            recs.add(ResourceRecommendationDto.builder()
                    .resourceType("RESCUE_TEAM")
                    .name(team != null ? team.getTeamName() : "Available Rescue Team")
                    .recommendedAction("Deploy available rescue unit to top-priority disaster/SOS zone.")
                    .status("AVAILABLE")
                    .build());
        } else {
            recs.add(ResourceRecommendationDto.builder()
                    .resourceType("RESCUE_TEAM")
                    .name("Rescue Unit Capacity")
                    .recommendedAction("All rescue units currently deployed. Review ongoing missions for re-allocation.")
                    .status("DEPLOYED")
                    .build());
        }

        if (availableMedical > 0) {
            recs.add(ResourceRecommendationDto.builder()
                    .resourceType("MEDICAL")
                    .name("Medical Resources")
                    .recommendedAction("Allocate available emergency medical kits and field stations to high-risk areas.")
                    .status("AVAILABLE")
                    .build());
        }

        if (availableShelters > 0) {
            recs.add(ResourceRecommendationDto.builder()
                    .resourceType("SHELTER")
                    .name("Shelter Readiness")
                    .recommendedAction("Monitor shelter capacity and keep evacuation pathways open.")
                    .status("AVAILABLE")
                    .build());
        } else {
            recs.add(ResourceRecommendationDto.builder()
                    .resourceType("SHELTER")
                    .name("Shelter Capacity")
                    .recommendedAction("No open shelters logged. Identify additional emergency refuge locations.")
                    .status("UNAVAILABLE")
                    .build());
        }

        return recs;
    }

    private TrendAnalysisDto calculateTrendAnalysis(List<Disaster> disasters, List<SOS> sosList, List<IncidentReport> reports) {
        int total = disasters.size() + sosList.size() + reports.size();
        if (total < 2) {
            return TrendAnalysisDto.builder()
                    .status("INSUFFICIENT_DATA")
                    .description("Insufficient historical data for reliable trend analysis.")
                    .trendFactors(List.of("No sufficient historical records available in the database."))
                    .build();
        }

        LocalDateTime h24Ago = LocalDateTime.now().minusHours(24);
        long recentDisasters = disasters.stream().filter(d -> d.getCreatedAt() != null && d.getCreatedAt().isAfter(h24Ago)).count();
        long recentSos = sosList.stream().filter(s -> s.getCreatedAt() != null && s.getCreatedAt().isAfter(h24Ago)).count();
        long recentReports = reports.stream().filter(r -> r.getReportedAt() != null && r.getReportedAt().isAfter(h24Ago)).count();

        long recentTotal = recentDisasters + recentSos + recentReports;

        if (recentTotal > 0) {
            List<String> factors = new ArrayList<>();
            if (recentDisasters > 0) factors.add(recentDisasters + " new disaster(s) reported in the last 24 hours");
            if (recentSos > 0) factors.add(recentSos + " new SOS request(s) logged recently");
            if (recentReports > 0) factors.add(recentReports + " new field report(s) submitted");

            return TrendAnalysisDto.builder()
                    .status("TREND_ALERT")
                    .description("Incident reports increased significantly in the selected area.")
                    .trendFactors(factors)
                    .build();
        }

        return TrendAnalysisDto.builder()
                .status("STABLE")
                .description("Emergency incident rates remain stable across monitored regions.")
                .trendFactors(List.of("No sudden spike in emergency alerts within the last 24 hours."))
                .build();
    }

    private AiSynthesis synthesizeAssessment(String riskLevel, int riskScore, int activeDisasters, int activeSos, int clusters, List<ResourceRecommendationDto> recs) {
        String apiKey = System.getenv("GEMINI_API_KEY");
        if (apiKey != null && !apiKey.trim().isEmpty()) {
            try {
                String promptText = String.format(
                        "You are DMERMS AI Emergency Intelligence. Analyze this situation:\n" +
                        "- Risk Level: %s (Score: %d/100)\n" +
                        "- Active Disasters: %d\n" +
                        "- Active SOS Requests: %d\n" +
                        "- Incident Clusters: %d\n" +
                        "Respond ONLY in raw valid JSON format matching schema:\n" +
                        "{ \"assessment\": \"Short 2-sentence summary of risk condition...\", \"recommendations\": [\"Action 1\", \"Action 2\", \"Action 3\"] }\n" +
                        "Do not include markdown or ``` wrappers.",
                        riskLevel, riskScore, activeDisasters, activeSos, clusters
                );

                String rawResponse = chatClient.prompt().user(promptText).call().content();
                if (rawResponse != null) {
                    String clean = rawResponse.trim();
                    if (clean.startsWith("```json")) clean = clean.substring(7);
                    else if (clean.startsWith("```")) clean = clean.substring(3);
                    if (clean.endsWith("```")) clean = clean.substring(0, clean.length() - 3);
                    clean = clean.trim();

                    int start = clean.indexOf('{');
                    int end = clean.lastIndexOf('}');
                    if (start >= 0 && end > start) {
                        clean = clean.substring(start, end + 1);
                        Map<?, ?> map = objectMapper.readValue(clean, Map.class);
                        String assess = (String) map.get("assessment");
                        List<String> recList = (List<String>) map.get("recommendations");
                        if (assess != null && recList != null && !recList.isEmpty()) {
                            return new AiSynthesis(assess, recList);
                        }
                    }
                }
            } catch (Exception e) {
                log.warn("Gemini AI synthesis fallback triggered: {}", e.getMessage());
            }
        }

        // Rule-based fallback synthesis using real DB metrics
        String defaultAssessment = String.format(
                "AI assessment evaluates current risk as %s (Score: %d/100). System identifies %d active disaster hazard(s), %d pending SOS request(s), and %d geographic cluster(s) needing operational attention.",
                riskLevel, riskScore, activeDisasters, activeSos, clusters
        );

        List<String> defaultRecommendations = new ArrayList<>();
        defaultRecommendations.add("Deploy available rescue units to high-priority disaster zones and incident clusters.");
        defaultRecommendations.add("Allocate available medical and emergency supplies to affected shelters.");
        defaultRecommendations.add("Increase monitoring and review rescue readiness for high-risk locations.");

        return new AiSynthesis(defaultAssessment, defaultRecommendations);
    }

    private static class LocationPoint {
        double lat;
        double lng;
        String name;
        String severity;

        LocationPoint(double lat, double lng, String name, String severity) {
            this.lat = lat;
            this.lng = lng;
            this.name = name;
            this.severity = severity;
        }
    }

    private static class AiSynthesis {
        String assessment;
        List<String> recommendations;

        AiSynthesis(String assessment, List<String> recommendations) {
            this.assessment = assessment;
            this.recommendations = recommendations;
        }
    }
}
