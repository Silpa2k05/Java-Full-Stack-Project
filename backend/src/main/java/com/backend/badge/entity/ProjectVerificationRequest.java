package com.backend.badge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "project_verification_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectVerificationRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "project_id", nullable = false)
    private Long projectId;

    @Column(name = "project_title", nullable = false)
    private String projectTitle;

    @Column(name = "requester_id_str", nullable = false)
    private String requesterIdStr;

    @Column(name = "requester_role", nullable = false)
    private String requesterRole; // STUDENT, FACULTY

    @Column(name = "verifier_role", nullable = false)
    private String verifierRole; // FACULTY, DEPARTMENT, CLIENT, COLLEGE

    @Column(name = "verifier_id_str")
    private String verifierIdStr; // e.g. "FAC001", "CSE-AI", "ctli001", "College Admin"

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private VerificationStatus status = VerificationStatus.PENDING;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "requested_at")
    private LocalDateTime requestedAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @PrePersist
    public void onCreate() {
        requestedAt = LocalDateTime.now();
    }

    public enum VerificationStatus {
        PENDING,
        APPROVED,
        REJECTED
    }
}
