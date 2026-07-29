package com.backend.badge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_badges")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserBadge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "user_id_str")
    private String userIdStr; // e.g. "2024-CSE-001", "ctli001", "FAC001", "CSE-AI"

    @Column(name = "user_type", nullable = false)
    private String userType; // STUDENT, FACULTY, DEPARTMENT, CLIENT

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "badge_id", nullable = true)
    private Badge badge;

    @Column(name = "badge_type")
    private String badgeType; // COLLEGE, CLIENT, DEPARTMENT, FACULTY

    @Column(name = "project_id")
    private Long projectId;

    @Column(name = "project_title")
    private String projectTitle;

    @Column(name = "issued_by", nullable = false)
    private String issuedBy;

    @Column(name = "issued_by_role")
    private String issuedByRole; // COLLEGE, CLIENT, DEPARTMENT, FACULTY

    @Column(name = "sequence_number")
    private Integer sequenceNumber = 1;

    @Column(name = "weight")
    private Integer weight = 1;

    @Column(name = "verification_proof")
    private String verificationProof;

    @Column(name = "issued_at")
    private LocalDateTime issuedAt;

    @PrePersist
    public void onCreate() {
        if (issuedAt == null) {
            issuedAt = LocalDateTime.now();
        }
    }
}
