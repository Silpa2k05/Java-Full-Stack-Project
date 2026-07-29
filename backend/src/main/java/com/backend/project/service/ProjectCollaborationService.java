package com.backend.project.service;

import java.util.List;

import com.backend.project.entity.ProjectAccessRequest;
import com.backend.project.entity.ProjectJoinRequest;

public interface ProjectCollaborationService {
    ProjectJoinRequest submitJoinRequest(Long projectId, Long applicantId, String applicantRole, String proposedRole, String coverNote);
    List<ProjectJoinRequest> getProjectJoinRequests(Long projectId);
    List<ProjectJoinRequest> getUserJoinRequests(Long applicantId, String applicantRole);
    ProjectJoinRequest reviewJoinRequest(Long requestId, boolean accept);

    ProjectAccessRequest submitAccessRequest(Long projectId, String requesterIdStr, String requesterRole, String reason);
    List<ProjectAccessRequest> getProjectAccessRequests(Long projectId);
    List<ProjectAccessRequest> getUserAccessRequests(String requesterIdStr, String requesterRole);
    ProjectAccessRequest reviewAccessRequest(Long requestId, boolean approve);
    boolean hasAccessToProjectFiles(Long projectId, String userIdStr, String userRole);
}
