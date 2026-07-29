package com.backend.project.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "work_request_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WorkRequestApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "work_request_id", nullable = false)
    private Long workRequestId;

    @Column(name = "applicant_id_str", nullable = false)
    private String applicantIdStr;

    @Column(name = "applicant_role", nullable = false)
    private String applicantRole;

    @Column(name = "applicant_name")
    private String applicantName;

    @Column(name = "proposed_role", nullable = false)
    private String proposedRole;

    @Column(name = "cover_note", columnDefinition = "TEXT")
    private String coverNote;

    @Column(nullable = false)
    private String status = "PENDING"; // PENDING, ACCEPTED, REJECTED

    @Column(name = "applied_at")
    private LocalDateTime appliedAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @PrePersist
    public void onCreate() {
        appliedAt = LocalDateTime.now();
        expiresAt = appliedAt.plusHours(24);
        if (status == null) status = "PENDING";
    }
}
