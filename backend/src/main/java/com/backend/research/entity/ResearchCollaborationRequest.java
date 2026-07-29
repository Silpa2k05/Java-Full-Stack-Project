package com.backend.research.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "research_collaboration_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ResearchCollaborationRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "paper_id", nullable = false)
    private Long paperId;

    @Column(name = "applicant_id", nullable = false)
    private String applicantId;

    @Column(name = "applicant_role", nullable = false)
    private String applicantRole;

    @Column(name = "applicant_name", nullable = false)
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

    @PrePersist
    public void onCreate() {
        appliedAt = LocalDateTime.now();
        if (status == null) status = "PENDING";
    }
}
