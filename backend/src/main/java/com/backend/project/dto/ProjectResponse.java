package com.backend.project.dto;

import java.time.LocalDateTime;

import com.backend.project.entity.Project;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectResponse {

    private Long id;
    private String title;
    private String description;
    private String category;
    private String createdBy;
    private String collaborationType;
    private Boolean isPrivate;
    private Boolean isPaid;
    private String stipendAmount;
    private String createdByUserId;
    private String createdByUserRole;
    private String repositoryLink;
    private String projectDocumentPath;
    private String archivedCodeZipPath;
    private LocalDateTime createdDate;
    private LocalDateTime updatedDate;

    public static ProjectResponse fromEntity(Project project) {
        return ProjectResponse.builder()
                .id(project.getId())
                .title(project.getTitle())
                .description(project.getDescription())
                .category(project.getCategory())
                .createdBy(project.getCreatedBy())
                .collaborationType(project.getCollaborationType())
                .isPrivate(project.getIsPrivate() != null ? project.getIsPrivate() : false)
                .isPaid(project.getIsPaid() != null ? project.getIsPaid() : false)
                .stipendAmount(project.getStipendAmount())
                .createdByUserId(project.getCreatedByUserId())
                .createdByUserRole(project.getCreatedByUserRole())
                .repositoryLink(project.getRepositoryLink())
                .projectDocumentPath(project.getProjectDocumentPath())
                .archivedCodeZipPath(project.getArchivedCodeZipPath())
                .createdDate(project.getCreatedDate())
                .updatedDate(project.getUpdatedDate())
                .build();
    }
}
