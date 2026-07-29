package com.backend.project.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "project_contributor_tags")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectContributorTag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Project project;

    @Column(name = "contributor_id_str", nullable = false)
    private String contributorIdStr;

    @Column(name = "contributor_role", nullable = false)
    private String contributorRole;

    @Column(name = "contributor_name")
    private String contributorName;

    @Column(name = "badge_type")
    private String badgeType; // FACULTY_VERIFIED, VERIFIED_CONTRIBUTION, VERIFIED_CLIENT_PROJECT, DEPARTMENT_VERIFIED

    @Column(name = "is_verified")
    private Boolean isVerified = false;

    @Column(name = "tagged_at")
    private LocalDateTime taggedAt;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @PrePersist
    public void onCreate() {
        taggedAt = LocalDateTime.now();
    }
}
