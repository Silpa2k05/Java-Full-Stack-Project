package com.backend.project.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "project_contributions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectContribution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "contributor_id_str", nullable = false)
    private String contributorIdStr;

    @Column(name = "contributor_role", nullable = false)
    private String contributorRole;

    @Column(name = "contributor_name")
    private String contributorName;

    @Column(name = "skills_used", columnDefinition = "TEXT")
    private String skillsUsed;

    @Column(name = "repository_link")
    private String repositoryLink;

    @Column(name = "demo_url")
    private String demoUrl;

    @Column(name = "document_path")
    private String documentPath;

    @Column(name = "upvotes_count")
    private Integer upvotesCount = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        if (upvotesCount == null) upvotesCount = 0;
    }
}
