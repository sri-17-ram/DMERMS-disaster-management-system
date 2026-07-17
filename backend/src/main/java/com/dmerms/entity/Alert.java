package com.dmerms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "alerts", indexes = {
    @Index(name = "idx_alerts_sent_at", columnList = "sent_at"),
    @Index(name = "idx_alerts_status", columnList = "status")
})
@Getter
@Setter
@ToString(exclude = {"disaster", "sentBy"})
@EqualsAndHashCode(of = "id")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disaster_id")
    private Disaster disaster;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    private Severity severity;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sent_by")
    private User sentBy;

    @CreationTimestamp
    @Column(name = "sent_at")
    private LocalDateTime sentAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "recipient_type")
    private RecipientType recipientType;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(name = "status")
    private Status status = Status.PENDING;

    @Builder.Default
    @Column(name = "recipients_count")
    private Integer recipientsCount = 0;

    // Removed twilioSid as Twilio dependency is removed

    public enum Severity {
        LOW, MEDIUM, HIGH, CRITICAL
    }

    public enum RecipientType {
        ALL, RESCUE_TEAMS, CUSTOM
    }

    public enum Status {
        SENT, FAILED, PENDING, DELIVERED, UNDELIVERED
    }
}
