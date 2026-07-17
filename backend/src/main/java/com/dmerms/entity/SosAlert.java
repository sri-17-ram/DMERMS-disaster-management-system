package com.dmerms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "sos_alerts")
@Getter
@Setter
@ToString
@EqualsAndHashCode(of = "id")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SosAlert {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String phone;
    
    @Column(nullable = false)
    private Double latitude;
    @Column(nullable = false)
    private Double longitude;
    
    @Column(name = "emergency_type")
    private String emergencyType;
    
    @Column(name = "photo_url")
    private String photoUrl;
    
    @Enumerated(EnumType.STRING)
    private Status status;
    
    @Column(name = "assigned_team_id")
    private Long assignedTeamId;
    
    @Column(name = "estimated_arrival")
    private Integer estimatedArrivalMinutes;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    @UpdateTimestamp
    private LocalDateTime updatedAt;
    
    public enum Status {
        PENDING, ACCEPTED, ENROUTE, REACHED, COMPLETED
    }
}
