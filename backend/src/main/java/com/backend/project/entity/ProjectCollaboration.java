package com.backend.project.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "project_collaborations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectCollaboration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String category; // Senior Projects, Skill-Request Posts, Collaboration Projects, Client Projects

    @Column(name = "collaboration_type")
    private String collaborationType; // student-student, student-faculty, student-client, students-client, students-faculty, students-department-client, students-college

    @Column(name = "created_by_user_id", nullable = false)
    private String createdByUserId;

    @Column(name = "created_by_user_role", nullable = false)
    private String createdByUserRole;

    @Column(name = "created_by_name")
    private String createdByName;

    @Column(name = "created_by_email")
    private String createdByEmail;

    @Column(name = "required_skills", columnDefinition = "TEXT")
    private String requiredSkills;

    private String domain;

    @Column(name = "is_private")
    private Boolean isPrivate = false;

    @Column(name = "is_paid")
    private Boolean isPaid = false;

    @Column(name = "stipend_amount")
    private String stipendAmount;

    @Column(name = "repository_link")
    private String repositoryLink;

    @Column(name = "project_document_path")
    private String projectDocumentPath;

    @Column(name = "archived_code_zip_path")
    private String archivedCodeZipPath;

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
