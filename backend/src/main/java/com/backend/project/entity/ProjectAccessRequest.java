package com.backend.project.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "project_access_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectAccessRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "accessRequests"})
    private Project project;

    public Long getProjectId() {
        return project != null ? project.getId() : null;
    }

    public String getProjectTitle() {
        return project != null ? project.getTitle() : null;
    }

    @Column(name = "requester_id", nullable = true)
    private Long requesterId;

    @Column(name = "requester_id_str")
    private String requesterIdStr;

    @Column(name = "requester_role", nullable = false)
    private String requesterRole;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Enumerated(EnumType.STRING)
    private AccessStatus status = AccessStatus.PENDING;

    @Column(name = "requested_at")
    private LocalDateTime requestedAt;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @PrePersist
    public void onCreate() {
        requestedAt = LocalDateTime.now();
        expiresAt = requestedAt.plusHours(24);
    }

    public AccessStatus getStatus() {
        if (status == AccessStatus.PENDING && expiresAt != null && LocalDateTime.now().isAfter(expiresAt)) {
            return AccessStatus.EXPIRED;
        }
        return status;
    }

    public enum AccessStatus {
        PENDING,
        APPROVED,
        REJECTED,
        EXPIRED
    }
}
