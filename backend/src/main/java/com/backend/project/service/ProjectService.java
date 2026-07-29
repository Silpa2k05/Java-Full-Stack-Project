package com.backend.project.service;

import java.util.List;

import com.backend.project.dto.ProjectRequest;
import com.backend.project.dto.ProjectResponse;
import com.backend.project.dto.ProjectWorkRequestDTO;
import com.backend.project.entity.ProjectContributorTag;

public interface ProjectService {

    // Completed Projects Store APIs
    ProjectResponse createProject(ProjectRequest request);

    List<ProjectResponse> getAllProjects();

    ProjectResponse getProjectById(Long id);

    ProjectResponse updateProject(Long id, ProjectRequest request);

    void deleteProject(Long id);

    List<ProjectResponse> searchProjects(String keyword);

    // Work / Teammate / Skill Request APIs (project_requests)
    ProjectWorkRequestDTO createWorkRequest(ProjectWorkRequestDTO request);

    List<ProjectWorkRequestDTO> getAllWorkRequests();

    ProjectWorkRequestDTO getWorkRequestById(Long id);

    ProjectWorkRequestDTO updateWorkRequest(Long id, ProjectWorkRequestDTO request);

    void deleteWorkRequest(Long id);

    List<ProjectWorkRequestDTO> searchWorkRequests(String keyword);

    // Contributor Tagging & Badge Verification APIs
    ProjectContributorTag tagContributor(Long projectId, String contributorIdStr, String contributorRole, String contributorName);

    List<ProjectContributorTag> getProjectTags(Long projectId);

    ProjectContributorTag verifyTag(Long projectId, String contributorIdStr, String contributorRole);

    List<ProjectContributorTag> getUserTaggedProjects(String contributorIdStr, String contributorRole);
}
