package com.backend.project.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "projects")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String category; // Senior Projects, Contributed Projects, Collaboration Projects, Client Projects

    @Column(name = "created_by", nullable = false)
    private String createdBy;

    @Column(name = "created_by_user_id")
    private String createdByUserId;

    @Column(name = "created_by_user_role")
    private String createdByUserRole;

    @Column(name = "collaboration_type")
    private String collaborationType;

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

    @Column(name = "created_date")
    private LocalDateTime createdDate;

    @Column(name = "updated_date")
    private LocalDateTime updatedDate;

    @OneToMany(mappedBy = "project")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private List<ProjectAccessRequest> accessRequests = new ArrayList<>();

    @PrePersist
    public void onCreate() {
        createdDate = LocalDateTime.now();
        updatedDate = LocalDateTime.now();
        if (isPrivate == null) isPrivate = false;
        if (isPaid == null) isPaid = false;
    }

    @PreUpdate
    public void onUpdate() {
        updatedDate = LocalDateTime.now();
    }
}
