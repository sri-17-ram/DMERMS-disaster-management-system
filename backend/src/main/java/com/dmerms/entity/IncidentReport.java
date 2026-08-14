package com.dmerms.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;

@Entity
@Table(name = "incident_reports")
@Where(clause = "deleted_at IS NULL")
@SQLDelete(sql = "UPDATE incident_reports SET deleted_at = NOW() WHERE id = ?")
@Getter
@Setter
@ToString(exclude = {"disaster", "reportedBy"})
@EqualsAndHashCode(of = "id")
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class IncidentReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disaster_id", nullable = false)
    private Disaster disaster;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_by", nullable = false)
    private User reportedBy;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "photo_path")
    private String photoPath;

    private Double latitude;
    private Double longitude;

    @CreationTimestamp
    @Column(name = "reported_at")
    private LocalDateTime reportedAt;

    @Builder.Default
    private Boolean verified = false;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
}
