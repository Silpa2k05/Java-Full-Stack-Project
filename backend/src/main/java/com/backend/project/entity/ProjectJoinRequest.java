package com.backend.project.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "project_join_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectJoinRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "department", "facultyMentor", "members"})
    private Project project;

    public Long getProjectId() {
        return project != null ? project.getId() : null;
    }

    public String getProjectTitle() {
        return project != null ? project.getTitle() : null;
    }

    @Column(name = "applicant_id", nullable = false)
    private Long applicantId;

    @Column(name = "applicant_role", nullable = false)
    private String applicantRole; // STUDENT, FACULTY

    @Column(name = "proposed_role", nullable = false)
    private String proposedRole;

    @Column(name = "cover_note", columnDefinition = "TEXT")
    private String coverNote;

    @Enumerated(EnumType.STRING)
    private RequestStatus status = RequestStatus.PENDING;

    @Column(name = "applied_at")
    private LocalDateTime appliedAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @PrePersist
    public void onCreate() {
        appliedAt = LocalDateTime.now();
    }

    public enum RequestStatus {
        PENDING,
        ACCEPTED,
        REJECTED
    }
}
