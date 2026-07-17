package com.dmerms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "volunteer_profiles")
@Getter
@Setter
@ToString(exclude = {"user"})
@EqualsAndHashCode(of = "id")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VolunteerProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    private String bloodGroup;
    private String skills; // Comma separated
    private String certificateUrl;
    
    @Builder.Default
    private Boolean isAvailable = true;
    @Builder.Default
    private Boolean isVerified = false;
    @Builder.Default
    private Boolean isTrained = false;
    
    private String trainingStatus;
    
    private Double latitude;
    private Double longitude;
    
    @Column(name = "assigned_disaster_id")
    private Long assignedDisasterId;
    
    @Builder.Default
    private Integer points = 0; // For Leaderboard
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
