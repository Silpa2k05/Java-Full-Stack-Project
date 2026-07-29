package com.backend.project.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import com.backend.auth.security.UserPrincipal;
import com.backend.project.dto.ProjectRequest;
import com.backend.project.dto.ProjectWorkRequestDTO;
import com.backend.project.entity.Project;
import com.backend.project.entity.ProjectWorkRequest;
import com.backend.project.repository.ProjectRepository;
import com.backend.project.repository.ProjectWorkRequestRepository;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private ProjectWorkRequestRepository workRequestRepository;

    @InjectMocks
    private ProjectServiceImpl projectService;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.getContext().setAuthentication(
                new TestingAuthenticationToken(
                        new UserPrincipal("user-1", "admin-user", "ROLE_ADMIN"),
                        null
                )
        );
    }

    @Test
    void createProjectCapturesOwnershipAndWorkflowFields() {
        ProjectRequest request = new ProjectRequest();
        request.setTitle("AI Research Platform");
        request.setDescription("Build a research portal");
        request.setCategory("Senior Projects");
        request.setCollaborationType("student-faculty");
        request.setIsPrivate(true);
        request.setIsPaid(false);
        request.setRepositoryLink("https://github.com/org/repo");

        Project savedProject = new Project();
        savedProject.setId(7L);
        savedProject.setTitle(request.getTitle());
        savedProject.setDescription(request.getDescription());
        savedProject.setCategory(request.getCategory());
        savedProject.setCollaborationType(request.getCollaborationType());
        savedProject.setIsPrivate(request.getIsPrivate());
        savedProject.setIsPaid(request.getIsPaid());
        savedProject.setRepositoryLink(request.getRepositoryLink());
        savedProject.setCreatedBy("admin-user");

        when(projectRepository.save(any(Project.class))).thenReturn(savedProject);

        projectService.createProject(request);

        ArgumentCaptor<Project> projectCaptor = ArgumentCaptor.forClass(Project.class);
        verify(projectRepository).save(projectCaptor.capture());

        Project captured = projectCaptor.getValue();
        assertEquals("admin-user", captured.getCreatedBy());
        assertEquals("Senior Projects", captured.getCategory());
        assertEquals("student-faculty", captured.getCollaborationType());
        assertEquals(true, captured.getIsPrivate());
        assertEquals("https://github.com/org/repo", captured.getRepositoryLink());
    }

    @Test
    void createWorkRequestSavesWorkRequestInSeparateTable() {
        ProjectWorkRequestDTO request = new ProjectWorkRequestDTO();
        request.setTitle("Looking for ML Contributor");
        request.setDescription("Need PyTorch expert");
        request.setCategory("Skill-Request Posts");
        request.setCollaborationType("student-students");
        request.setRequiredSkills("Python, PyTorch, Docker");

        ProjectWorkRequest savedReq = new ProjectWorkRequest();
        savedReq.setId(10L);
        savedReq.setTitle(request.getTitle());
        savedReq.setDescription(request.getDescription());
        savedReq.setCategory(request.getCategory());
        savedReq.setCollaborationType(request.getCollaborationType());
        savedReq.setRequiredSkills(request.getRequiredSkills());
        savedReq.setCreatedBy("admin-user");

        when(workRequestRepository.save(any(ProjectWorkRequest.class))).thenReturn(savedReq);

        projectService.createWorkRequest(request);

        ArgumentCaptor<ProjectWorkRequest> reqCaptor = ArgumentCaptor.forClass(ProjectWorkRequest.class);
        verify(workRequestRepository).save(reqCaptor.capture());

        ProjectWorkRequest captured = reqCaptor.getValue();
        assertEquals("admin-user", captured.getCreatedBy());
        assertEquals("Skill-Request Posts", captured.getCategory());
        assertEquals("Python, PyTorch, Docker", captured.getRequiredSkills());
    }
}
