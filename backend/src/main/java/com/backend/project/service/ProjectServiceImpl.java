package com.backend.project.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.auth.security.SecurityUtils;
import com.backend.badge.entity.UserBadge;
import com.backend.badge.repository.UserBadgeRepository;
import com.backend.exception.ResourceNotFoundException;
import com.backend.project.dto.ProjectRequest;
import com.backend.project.dto.ProjectResponse;
import com.backend.project.dto.ProjectWorkRequestDTO;
import com.backend.project.entity.Project;
import com.backend.project.entity.ProjectContributorTag;
import com.backend.project.entity.ProjectWorkRequest;
import com.backend.project.repository.ProjectContributorTagRepository;
import com.backend.project.repository.ProjectRepository;
import com.backend.project.repository.ProjectWorkRequestRepository;

@Service
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectWorkRequestRepository workRequestRepository;
    private final ProjectContributorTagRepository contributorTagRepository;
    private final UserBadgeRepository userBadgeRepository;

    public ProjectServiceImpl(
            ProjectRepository projectRepository,
            ProjectWorkRequestRepository workRequestRepository,
            ProjectContributorTagRepository contributorTagRepository,
            UserBadgeRepository userBadgeRepository) {
        this.projectRepository = projectRepository;
        this.workRequestRepository = workRequestRepository;
        this.contributorTagRepository = contributorTagRepository;
        this.userBadgeRepository = userBadgeRepository;
    }

    // ==========================================
    // 1. COMPLETED PROJECTS SHOWCASE LOGIC
    // ==========================================

    @Override
    public ProjectResponse createProject(ProjectRequest request) {
        Project project = new Project();
        project.setTitle(request.getTitle());
        project.setDescription(request.getDescription());
        project.setCategory(request.getCategory());
        project.setCollaborationType(request.getCollaborationType());
        project.setIsPrivate(request.getIsPrivate() != null ? request.getIsPrivate() : false);
        project.setIsPaid(request.getIsPaid() != null ? request.getIsPaid() : false);
        project.setStipendAmount(request.getStipendAmount());

        String currentUsername = SecurityUtils.getCurrentUsername();
        String currentRole = SecurityUtils.getCurrentRole();
        String creatorId = (request.getCreatedByUserId() != null && !request.getCreatedByUserId().isBlank()) ? request.getCreatedByUserId() : currentUsername;
        String creatorRole = (request.getCreatedByUserRole() != null && !request.getCreatedByUserRole().isBlank()) ? request.getCreatedByUserRole() : currentRole;

        project.setCreatedBy(creatorId != null ? creatorId : "system");
        project.setCreatedByUserId(creatorId != null ? creatorId : "system");
        project.setCreatedByUserRole(creatorRole);

        project.setRepositoryLink(request.getRepositoryLink());
        project.setProjectDocumentPath(request.getProjectDocumentPath());
        project.setArchivedCodeZipPath(request.getArchivedCodeZipPath());

        return ProjectResponse.fromEntity(projectRepository.save(project));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findAll().stream()
                .map(ProjectResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Completed project not found with id: " + id));
        return ProjectResponse.fromEntity(project);
    }

    @Override
    public ProjectResponse updateProject(Long id, ProjectRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Completed project not found with id: " + id));

        if (request.getTitle() != null) project.setTitle(request.getTitle());
        if (request.getDescription() != null) project.setDescription(request.getDescription());
        if (request.getCategory() != null) project.setCategory(request.getCategory());
        if (request.getCollaborationType() != null) project.setCollaborationType(request.getCollaborationType());
        if (request.getIsPrivate() != null) project.setIsPrivate(request.getIsPrivate());
        if (request.getIsPaid() != null) project.setIsPaid(request.getIsPaid());
        if (request.getStipendAmount() != null) project.setStipendAmount(request.getStipendAmount());
        if (request.getRepositoryLink() != null) project.setRepositoryLink(request.getRepositoryLink());
        if (request.getProjectDocumentPath() != null) project.setProjectDocumentPath(request.getProjectDocumentPath());
        if (request.getArchivedCodeZipPath() != null) project.setArchivedCodeZipPath(request.getArchivedCodeZipPath());

        return ProjectResponse.fromEntity(projectRepository.save(project));
    }

    @Override
    public void deleteProject(Long id) {
        if (!projectRepository.existsById(id)) {
            throw new ResourceNotFoundException("Completed project not found with id: " + id);
        }
        projectRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectResponse> searchProjects(String query) {
        if (query == null || query.isBlank()) {
            return getAllProjects();
        }
        return projectRepository.findByTitleContainingIgnoreCaseOrCategoryContainingIgnoreCase(query, query)
                .stream()
                .map(ProjectResponse::fromEntity)
                .toList();
    }

    // ==========================================
    // 2. WORK / TEAMMATE REQUESTS LOGIC (project_requests)
    // ==========================================

    @Override
    public ProjectWorkRequestDTO createWorkRequest(ProjectWorkRequestDTO request) {
        ProjectWorkRequest req = new ProjectWorkRequest();
        req.setTitle(request.getTitle());
        req.setDescription(request.getDescription());
        req.setCategory(request.getCategory() != null ? request.getCategory() : "Skill-Request Posts");
        req.setCollaborationType(request.getCollaborationType());
        req.setRequiredSkills(request.getRequiredSkills());
        req.setIsPrivate(request.getIsPrivate() != null ? request.getIsPrivate() : false);
        req.setIsPaid(request.getIsPaid() != null ? request.getIsPaid() : false);
        req.setStipendAmount(request.getStipendAmount());

        String currentUsername = SecurityUtils.getCurrentUsername();
        String currentRole = SecurityUtils.getCurrentRole();
        String creatorId = (request.getCreatedByUserId() != null && !request.getCreatedByUserId().isBlank()) ? request.getCreatedByUserId() : currentUsername;
        String creatorRole = (request.getCreatedByUserRole() != null && !request.getCreatedByUserRole().isBlank()) ? request.getCreatedByUserRole() : currentRole;

        req.setCreatedBy(creatorId != null ? creatorId : "system");
        req.setCreatedByUserId(creatorId != null ? creatorId : "system");
        req.setCreatedByUserRole(creatorRole);

        return ProjectWorkRequestDTO.fromEntity(workRequestRepository.save(req));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectWorkRequestDTO> getAllWorkRequests() {
        return workRequestRepository.findAll().stream()
                .map(ProjectWorkRequestDTO::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectWorkRequestDTO getWorkRequestById(Long id) {
        ProjectWorkRequest req = workRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Work request not found with id: " + id));
        return ProjectWorkRequestDTO.fromEntity(req);
    }

    @Override
    public ProjectWorkRequestDTO updateWorkRequest(Long id, ProjectWorkRequestDTO request) {
        ProjectWorkRequest req = workRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Work request not found with id: " + id));

        if (request.getTitle() != null) req.setTitle(request.getTitle());
        if (request.getDescription() != null) req.setDescription(request.getDescription());
        if (request.getCategory() != null) req.setCategory(request.getCategory());
        if (request.getCollaborationType() != null) req.setCollaborationType(request.getCollaborationType());
        if (request.getRequiredSkills() != null) req.setRequiredSkills(request.getRequiredSkills());
        if (request.getIsPrivate() != null) req.setIsPrivate(request.getIsPrivate());
        if (request.getIsPaid() != null) req.setIsPaid(request.getIsPaid());
        if (request.getStipendAmount() != null) req.setStipendAmount(request.getStipendAmount());

        return ProjectWorkRequestDTO.fromEntity(workRequestRepository.save(req));
    }

    @Override
    public void deleteWorkRequest(Long id) {
        if (!workRequestRepository.existsById(id)) {
            throw new ResourceNotFoundException("Work request not found with id: " + id);
        }
        workRequestRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectWorkRequestDTO> searchWorkRequests(String query) {
        if (query == null || query.isBlank()) {
            return getAllWorkRequests();
        }
        return workRequestRepository.findByTitleContainingIgnoreCaseOrRequiredSkillsContainingIgnoreCaseOrCategoryContainingIgnoreCase(query, query, query)
                .stream()
                .map(ProjectWorkRequestDTO::fromEntity)
                .toList();
    }

    // ==========================================
    // 3. CONTRIBUTOR TAGGING & BADGE VERIFICATION LOGIC
    // ==========================================

    @Override
    public ProjectContributorTag tagContributor(Long projectId, String contributorIdStr, String contributorRole, String contributorName) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));

        String roleUpper = contributorRole != null ? contributorRole.toUpperCase() : "STUDENT";

        Optional<ProjectContributorTag> existing = contributorTagRepository
                .findByProjectIdAndContributorIdStrAndContributorRole(projectId, contributorIdStr, roleUpper);
        if (existing.isPresent()) {
            return existing.get();
        }

        ProjectContributorTag tag = new ProjectContributorTag();
        tag.setProject(project);
        tag.setContributorIdStr(contributorIdStr);
        tag.setContributorRole(roleUpper);
        tag.setContributorName(contributorName != null && !contributorName.isBlank() ? contributorName : contributorIdStr);

        String badge = switch (roleUpper) {
            case "FACULTY" -> "FACULTY_VERIFIED";
            case "CLIENT" -> "VERIFIED_CLIENT_PROJECT";
            case "DEPARTMENT" -> "DEPARTMENT_VERIFIED";
            default -> "VERIFIED_CONTRIBUTION";
        };
        tag.setBadgeType(badge);

        return contributorTagRepository.save(tag);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectContributorTag> getProjectTags(Long projectId) {
        return contributorTagRepository.findByProjectId(projectId);
    }

    @Override
    @Transactional
    public ProjectContributorTag verifyTag(Long projectId, String contributorIdStr, String contributorRole) {
        String roleUpper = contributorRole != null ? contributorRole.toUpperCase() : "STUDENT";

        ProjectContributorTag tag = contributorTagRepository
                .findByProjectIdAndContributorIdStrAndContributorRole(projectId, contributorIdStr, roleUpper)
                .orElseThrow(() -> new ResourceNotFoundException("Contributor tag not found for user: " + contributorIdStr));

        tag.setIsVerified(true);
        tag.setVerifiedAt(LocalDateTime.now());
        ProjectContributorTag saved = contributorTagRepository.save(tag);

        if (!userBadgeRepository.existsByUserIdStrAndProjectIdAndIssuedByRole(contributorIdStr, projectId, roleUpper)) {
            UserBadge badge = new UserBadge();
            badge.setUserIdStr(contributorIdStr);
            badge.setUserType(roleUpper);
            badge.setBadgeType(tag.getBadgeType());
            badge.setProjectId(projectId);
            badge.setProjectTitle(tag.getProject().getTitle());
            badge.setIssuedBy(tag.getProject().getCreatedBy());
            badge.setIssuedByRole(tag.getProject().getCreatedByUserRole());
            badge.setIssuedAt(LocalDateTime.now());
            userBadgeRepository.save(badge);
        }

        return saved;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectContributorTag> getUserTaggedProjects(String contributorIdStr, String contributorRole) {
        String roleUpper = contributorRole != null ? contributorRole.toUpperCase() : "STUDENT";
        return contributorTagRepository.findByContributorIdStrAndContributorRole(contributorIdStr, roleUpper);
    }
}
