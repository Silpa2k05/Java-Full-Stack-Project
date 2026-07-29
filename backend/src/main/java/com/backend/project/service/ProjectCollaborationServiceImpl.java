package com.backend.project.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.exception.ResourceNotFoundException;
import com.backend.project.entity.Project;
import com.backend.project.entity.ProjectAccessRequest;
import com.backend.project.entity.ProjectJoinRequest;
import com.backend.project.repository.ProjectAccessRequestRepository;
import com.backend.project.repository.ProjectJoinRequestRepository;
import com.backend.project.repository.ProjectRepository;

@Service
public class ProjectCollaborationServiceImpl implements ProjectCollaborationService {

    private final ProjectRepository projectRepository;
    private final ProjectJoinRequestRepository joinRequestRepository;
    private final ProjectAccessRequestRepository accessRequestRepository;

    public ProjectCollaborationServiceImpl(
            ProjectRepository projectRepository,
            ProjectJoinRequestRepository joinRequestRepository,
            ProjectAccessRequestRepository accessRequestRepository) {
        this.projectRepository = projectRepository;
        this.joinRequestRepository = joinRequestRepository;
        this.accessRequestRepository = accessRequestRepository;
    }

    @Override
    @Transactional
    public ProjectJoinRequest submitJoinRequest(Long projectId, Long applicantId, String applicantRole, String proposedRole, String coverNote) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));

        ProjectJoinRequest request = new ProjectJoinRequest();
        request.setProject(project);
        request.setApplicantId(applicantId);
        request.setApplicantRole(applicantRole != null ? applicantRole.toUpperCase() : "STUDENT");
        request.setProposedRole(proposedRole);
        request.setCoverNote(coverNote);
        request.setStatus(ProjectJoinRequest.RequestStatus.PENDING);

        return joinRequestRepository.save(request);
    }

    @Override
    public List<ProjectJoinRequest> getProjectJoinRequests(Long projectId) {
        return joinRequestRepository.findByProjectId(projectId);
    }

    @Override
    public List<ProjectJoinRequest> getUserJoinRequests(Long applicantId, String applicantRole) {
        return joinRequestRepository.findByApplicantIdAndApplicantRole(applicantId, applicantRole);
    }

    @Override
    @Transactional
    public ProjectJoinRequest reviewJoinRequest(Long requestId, boolean accept) {
        ProjectJoinRequest request = joinRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Join request not found: " + requestId));

        request.setStatus(accept ? ProjectJoinRequest.RequestStatus.ACCEPTED : ProjectJoinRequest.RequestStatus.REJECTED);
        request.setReviewedAt(LocalDateTime.now());
        return joinRequestRepository.save(request);
    }

    @Override
    @Transactional
    public ProjectAccessRequest submitAccessRequest(Long projectId, String requesterIdStr, String requesterRole, String reason) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));

        String reqStr = requesterIdStr != null ? requesterIdStr.trim() : "USER";

        if ((project.getCreatedByUserId() != null && project.getCreatedByUserId().equalsIgnoreCase(reqStr)) ||
            (project.getCreatedBy() != null && project.getCreatedBy().equalsIgnoreCase(reqStr))) {
            throw new IllegalArgumentException("Project owners cannot submit codebase access requests for their own project.");
        }

        ProjectAccessRequest request = new ProjectAccessRequest();
        request.setProject(project);
        request.setRequesterIdStr(reqStr);
        try {
            request.setRequesterId(Long.parseLong(reqStr));
        } catch (Exception e) {
            request.setRequesterId(null);
        }
        request.setRequesterRole(requesterRole != null ? requesterRole.toUpperCase() : "STUDENT");
        request.setReason(reason);
        request.setStatus(ProjectAccessRequest.AccessStatus.PENDING);

        return accessRequestRepository.save(request);
    }

    @Override
    public List<ProjectAccessRequest> getProjectAccessRequests(Long projectId) {
        return accessRequestRepository.findByProjectId(projectId);
    }

    @Override
    public List<ProjectAccessRequest> getUserAccessRequests(String requesterIdStr, String requesterRole) {
        String roleUpper = requesterRole != null ? requesterRole.toUpperCase() : "STUDENT";
        return accessRequestRepository.findByRequesterIdStrAndRequesterRole(requesterIdStr, roleUpper);
    }

    @Override
    @Transactional
    public ProjectAccessRequest reviewAccessRequest(Long requestId, boolean approve) {
        ProjectAccessRequest request = accessRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Access request not found: " + requestId));

        request.setStatus(approve ? ProjectAccessRequest.AccessStatus.APPROVED : ProjectAccessRequest.AccessStatus.REJECTED);
        request.setApprovedAt(LocalDateTime.now());
        return accessRequestRepository.save(request);
    }

    @Override
    public boolean hasAccessToProjectFiles(Long projectId, String userIdStr, String userRole) {
        Project project = projectRepository.findById(projectId).orElse(null);
        if (project == null) return false;

        if (Boolean.FALSE.equals(project.getIsPrivate())) return true;

        String roleUpper = userRole != null ? userRole.toUpperCase() : "STUDENT";
        return accessRequestRepository.findByProjectIdAndRequesterIdStrAndRequesterRoleAndStatus(
                projectId, userIdStr, roleUpper, ProjectAccessRequest.AccessStatus.APPROVED
        ).isPresent();
    }
}
