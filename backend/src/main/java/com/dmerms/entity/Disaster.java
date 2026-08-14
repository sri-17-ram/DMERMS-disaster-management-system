package com.dmerms.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;

@Entity
@Table(name = "disasters", indexes = {
    @Index(name = "idx_disaster_status", columnList = "status"),
    @Index(name = "idx_disaster_priority", columnList = "priority")
})
@Where(clause = "deleted_at IS NULL")
@SQLDelete(sql = "UPDATE disasters SET deleted_at = NOW() WHERE id = ?")
@Getter
@Setter
@ToString(exclude = {"reportedBy"})
@EqualsAndHashCode(of = "id")
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Disaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DisasterType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @JsonAlias({"severity", "priority"})
    private Priority priority;

    @Column(nullable = false)
    private Integer severityScore; // 1-10

    @Column(nullable = false)
    private String location;

    private String district;
    private String state;
    private String country;
    private String address;

    private Double latitude;
    private Double longitude;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.REPORTED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_by")
    private User reportedBy;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @com.fasterxml.jackson.annotation.JsonProperty("severity")
    public Priority getSeverity() {
        return priority;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("severity")
    public void setSeverity(Object severity) {
        if (severity != null) {
            try {
                this.priority = Priority.valueOf(severity.toString().toUpperCase());
            } catch (Exception ignored) {}
        }
    }

    @PrePersist
    @PreUpdate
    public void ensureDefaults() {
        if (priority == null) {
            priority = Priority.MEDIUM;
        }
        if (severityScore == null) {
            if (priority == Priority.CRITICAL) severityScore = 10;
            else if (priority == Priority.HIGH) severityScore = 8;
            else if (priority == Priority.MEDIUM) severityScore = 5;
            else severityScore = 2;
        }
        if (status == null) {
            status = Status.ACTIVE;
        }
    }

    public enum DisasterType {
        FLOOD, EARTHQUAKE, FIRE, CYCLONE, OTHER
    }

    public enum Priority {
        LOW, MEDIUM, HIGH, CRITICAL
    }

    public enum Status {
        REPORTED, VERIFIED, ACTIVE, CONTAINED, RECOVERY, CLOSED, MONITORING, RESOLVED
    }
}

