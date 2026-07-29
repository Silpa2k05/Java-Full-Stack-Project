package com.backend.research.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "research_contributor_tags")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ResearchContributorTag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "paper_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private ResearchPaper researchPaper;

    @Column(name = "contributor_id_str", nullable = false)
    private String contributorIdStr;

    @Column(name = "contributor_role", nullable = false)
    private String contributorRole;

    @Column(name = "contributor_name")
    private String contributorName;

    @Column(name = "badge_type")
    private String badgeType; // FACULTY_VERIFIED, VERIFIED_RESEARCH_CONTRIBUTION, DEPARTMENT_VERIFIED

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
