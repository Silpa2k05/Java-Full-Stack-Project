package com.backend.project.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.backend.project.entity.ProjectAccessRequest;
import com.backend.project.entity.ProjectJoinRequest;
import com.backend.project.service.ProjectCollaborationService;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectCollaborationController {

    private final ProjectCollaborationService collaborationService;

    public ProjectCollaborationController(ProjectCollaborationService collaborationService) {
        this.collaborationService = collaborationService;
    }

    @PostMapping("/{projectId}/join-requests")
    public ResponseEntity<ProjectJoinRequest> submitJoinRequest(
            @PathVariable Long projectId,
            @RequestBody Map<String, String> body) {
        Long applicantId = parseLongSafely(body.get("applicantId"), 1L);
        String applicantRole = body.getOrDefault("applicantRole", "STUDENT");
        String proposedRole = body.getOrDefault("proposedRole", "Contributor");
        String coverNote = body.getOrDefault("coverNote", "");

        return ResponseEntity.ok(collaborationService.submitJoinRequest(projectId, applicantId, applicantRole, proposedRole, coverNote));
    }

    @GetMapping("/{projectId}/join-requests")
    public ResponseEntity<List<ProjectJoinRequest>> getJoinRequests(@PathVariable Long projectId) {
        return ResponseEntity.ok(collaborationService.getProjectJoinRequests(projectId));
    }

    @GetMapping("/user-join-requests")
    public ResponseEntity<List<ProjectJoinRequest>> getUserJoinRequests(
            @RequestParam String applicantId,
            @RequestParam(defaultValue = "STUDENT") String applicantRole) {
        Long id = parseLongSafely(applicantId, 1L);
        return ResponseEntity.ok(collaborationService.getUserJoinRequests(id, applicantRole));
    }

    @PutMapping("/join-requests/{requestId}")
    public ResponseEntity<ProjectJoinRequest> reviewJoinRequest(
            @PathVariable Long requestId,
            @RequestParam boolean accept) {
        return ResponseEntity.ok(collaborationService.reviewJoinRequest(requestId, accept));
    }

    @PostMapping("/{projectId}/access-requests")
    public ResponseEntity<ProjectAccessRequest> submitAccessRequest(
            @PathVariable Long projectId,
            @RequestBody Map<String, String> body) {
        String requesterIdStr = body.containsKey("requesterIdStr") ? body.get("requesterIdStr") : body.getOrDefault("requesterId", "USER");
        String requesterRole = body.getOrDefault("requesterRole", "STUDENT");
        String reason = body.getOrDefault("reason", "");

        return ResponseEntity.ok(collaborationService.submitAccessRequest(projectId, requesterIdStr, requesterRole, reason));
    }

    private Long parseLongSafely(String val, Long defaultVal) {
        if (val == null || val.isBlank()) return defaultVal;
        try {
            return Long.parseLong(val.trim());
        } catch (Exception e) {
            return defaultVal;
        }
    }

    @GetMapping("/{projectId}/access-requests")
    public ResponseEntity<List<ProjectAccessRequest>> getAccessRequests(@PathVariable Long projectId) {
        return ResponseEntity.ok(collaborationService.getProjectAccessRequests(projectId));
    }

    @GetMapping("/user-access-requests")
    public ResponseEntity<List<ProjectAccessRequest>> getUserAccessRequests(
            @RequestParam String requesterId,
            @RequestParam(defaultValue = "STUDENT") String requesterRole) {
        try {
            List<ProjectAccessRequest> reqs = collaborationService.getUserAccessRequests(requesterId, requesterRole);
            return ResponseEntity.ok(reqs != null ? reqs : List.of());
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }

    @PutMapping("/access-requests/{requestId}")
    public ResponseEntity<ProjectAccessRequest> reviewAccessRequest(
            @PathVariable Long requestId,
            @RequestParam boolean approve) {
        return ResponseEntity.ok(collaborationService.reviewAccessRequest(requestId, approve));
    }

    @GetMapping("/{projectId}/access-check")
    public ResponseEntity<Map<String, Boolean>> checkAccess(
            @PathVariable Long projectId,
            @RequestParam String userId,
            @RequestParam(defaultValue = "STUDENT") String userRole) {
        boolean hasAccess = collaborationService.hasAccessToProjectFiles(projectId, userId, userRole);
        return ResponseEntity.ok(Map.of("hasAccess", hasAccess));
    }
}
