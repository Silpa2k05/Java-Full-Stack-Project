package com.backend.project.dto;

import lombok.Data;

@Data
public class ProjectRequest {

    private String title;

    private String description;

    private String category; // Senior Projects, Contributed Projects, Skill-Request Posts, Collaboration Projects, Client Projects

    private String collaborationType; // student-student, student-faculty, student-client, students-client, students-faculty, students-department-client, students-college

    private Boolean isPrivate = false;

    private Boolean isPaid = false;

    private String requiredSkills;

    private String documents;

    private String repositoryLink;

    private String tags;

    private String projectDocumentPath;

    private String archivedCodeZipPath;

    private String stipendAmount;

    private String createdByUserId;

    private String createdByUserRole;
}
