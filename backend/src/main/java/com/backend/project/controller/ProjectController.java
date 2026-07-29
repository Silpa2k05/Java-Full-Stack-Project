package com.backend.project.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.backend.project.dto.ProjectRequest;
import com.backend.project.dto.ProjectResponse;
import com.backend.project.dto.ProjectWorkRequestDTO;
import com.backend.project.entity.ProjectContributorTag;
import com.backend.project.service.ProjectService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    // ==========================================
    // 1. COMPLETED PROJECTS SHOWCASE ENDPOINTS
    // ==========================================

    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(@Valid @RequestBody ProjectRequest request) {
        return ResponseEntity.ok(projectService.createProject(request));
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponse> getProjectById(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getProjectById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectResponse> updateProject(@PathVariable Long id, @Valid @RequestBody ProjectRequest request) {
        return ResponseEntity.ok(projectService.updateProject(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<ProjectResponse>> searchProjects(@RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(projectService.searchProjects(keyword));
    }

    // ==========================================
    // 2. WORK / TEAMMATE / SKILL REQUEST ENDPOINTS (project_requests)
    // ==========================================

    @PostMapping("/requests")
    public ResponseEntity<ProjectWorkRequestDTO> createWorkRequest(@RequestBody ProjectWorkRequestDTO request) {
        return ResponseEntity.ok(projectService.createWorkRequest(request));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<ProjectWorkRequestDTO>> getAllWorkRequests() {
        return ResponseEntity.ok(projectService.getAllWorkRequests());
    }

    @GetMapping("/requests/{id}")
    public ResponseEntity<ProjectWorkRequestDTO> getWorkRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getWorkRequestById(id));
    }

    @PutMapping("/requests/{id}")
    public ResponseEntity<ProjectWorkRequestDTO> updateWorkRequest(@PathVariable Long id, @RequestBody ProjectWorkRequestDTO request) {
        return ResponseEntity.ok(projectService.updateWorkRequest(id, request));
    }

    @DeleteMapping("/requests/{id}")
    public ResponseEntity<Void> deleteWorkRequest(@PathVariable Long id) {
        projectService.deleteWorkRequest(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/requests/search")
    public ResponseEntity<List<ProjectWorkRequestDTO>> searchWorkRequests(@RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(projectService.searchWorkRequests(keyword));
    }

    // ==========================================
    // 3. CONTRIBUTOR TAGGING & BADGE VERIFICATION ENDPOINTS
    // ==========================================

    @PostMapping("/{id}/tags")
    public ResponseEntity<ProjectContributorTag> tagContributor(
            @PathVariable Long id,
            @RequestParam String contributorIdStr,
            @RequestParam String contributorRole,
            @RequestParam(required = false) String contributorName) {
        return ResponseEntity.ok(projectService.tagContributor(id, contributorIdStr, contributorRole, contributorName));
    }

    @GetMapping("/{id}/tags")
    public ResponseEntity<List<ProjectContributorTag>> getProjectTags(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getProjectTags(id));
    }

    @PostMapping("/{id}/tags/verify")
    public ResponseEntity<ProjectContributorTag> verifyTag(
            @PathVariable Long id,
            @RequestParam String contributorIdStr,
            @RequestParam String contributorRole) {
        return ResponseEntity.ok(projectService.verifyTag(id, contributorIdStr, contributorRole));
    }

    @GetMapping("/user-tagged-projects")
    public ResponseEntity<List<ProjectContributorTag>> getUserTaggedProjects(
            @RequestParam String contributorIdStr,
            @RequestParam String contributorRole) {
        return ResponseEntity.ok(projectService.getUserTaggedProjects(contributorIdStr, contributorRole));
    }
}
