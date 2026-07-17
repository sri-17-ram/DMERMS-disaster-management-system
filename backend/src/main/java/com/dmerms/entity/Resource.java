package com.dmerms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;

@Entity
@Table(name = "resources")
@Where(clause = "deleted_at IS NULL")
@SQLDelete(sql = "UPDATE resources SET deleted_at = NOW() WHERE id = ?")
@Getter
@Setter
@ToString(exclude = {"assignedDisaster"})
@EqualsAndHashCode(of = "id")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ResourceType type;

    @Column(nullable = false)
    private Integer quantity;

    @Builder.Default
    private Integer maxQuantity = 100;

    private String unit;
    private String location;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.AVAILABLE;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_disaster_id")
    private Disaster assignedDisaster;

    @UpdateTimestamp
    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    public enum ResourceType {
        MEDICAL, FOOD, SHELTER, EQUIPMENT, VEHICLE
    }

    public enum Status {
        AVAILABLE, IN_USE, DEPLETED
    }
}
