package com.dmerms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "damage_assessments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DamageAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disaster_id")
    private Disaster disaster;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by")
    private User uploadedBy;

    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "damage_level")
    private DamageLevel damageLevel;

    private Double confidence;

    @Column(name = "estimated_affected_people")
    private Integer estimatedAffectedPeople;

    @Column(name = "estimated_buildings_damaged")
    private Integer estimatedBuildingsDamaged;

    @Column(name = "estimated_road_blockage")
    private Boolean estimatedRoadBlockage;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @ElementCollection
    @CollectionTable(name = "damage_assessment_recommendations", joinColumns = @JoinColumn(name = "assessment_id"))
    @Column(name = "recommendation")
    private List<String> recommendations;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum DamageLevel {
        LOW, MEDIUM, HIGH, CRITICAL
    }
}
