package com.backend.project.dto;

import java.time.LocalDateTime;

import com.backend.project.entity.ProjectWorkRequest;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectWorkRequestDTO {

    private Long id;
    private String title;
    private String description;
    private String category;
    private String createdBy;
    private String collaborationType;
    private String requiredSkills;
    private Boolean isPrivate;
    private Boolean isPaid;
    private String stipendAmount;
    private String createdByUserId;
    private String createdByUserRole;
    private LocalDateTime createdDate;
    private LocalDateTime updatedDate;

    public static ProjectWorkRequestDTO fromEntity(ProjectWorkRequest req) {
        return ProjectWorkRequestDTO.builder()
                .id(req.getId())
                .title(req.getTitle())
                .description(req.getDescription())
                .category(req.getCategory())
                .createdBy(req.getCreatedBy())
                .collaborationType(req.getCollaborationType())
                .requiredSkills(req.getRequiredSkills())
                .isPrivate(req.getIsPrivate() != null ? req.getIsPrivate() : false)
                .isPaid(req.getIsPaid() != null ? req.getIsPaid() : false)
                .stipendAmount(req.getStipendAmount())
                .createdByUserId(req.getCreatedByUserId())
                .createdByUserRole(req.getCreatedByUserRole())
                .createdDate(req.getCreatedDate())
                .updatedDate(req.getUpdatedDate())
                .build();
    }
}
