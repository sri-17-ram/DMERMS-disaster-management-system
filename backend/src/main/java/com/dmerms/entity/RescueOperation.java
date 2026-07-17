package com.dmerms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;

@Entity
@Table(name = "rescue_operations")
@Where(clause = "deleted_at IS NULL")
@SQLDelete(sql = "UPDATE rescue_operations SET deleted_at = NOW() WHERE id = ?")
@Getter
@Setter
@ToString(exclude = {"disaster", "team"})
@EqualsAndHashCode(of = "id")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RescueOperation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disaster_id", nullable = false)
    private Disaster disaster;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    private RescueTeam team;

    @Column(name = "operation_name", nullable = false)
    private String operationName;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.ONGOING;

    @Builder.Default
    @Column(name = "survivors_rescued")
    private Integer survivorsRescued = 0;

    @Builder.Default
    private Integer fatalities = 0;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    public enum Status {
        ONGOING, COMPLETED, ABORTED
    }
}
