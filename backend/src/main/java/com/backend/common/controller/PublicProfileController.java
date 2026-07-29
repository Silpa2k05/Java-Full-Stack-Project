package com.backend.common.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.backend.badge.entity.UserBadge;
import com.backend.badge.repository.UserBadgeRepository;
import com.backend.client.entity.Client;
import com.backend.client.repository.ClientRepository;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;
import com.backend.faculty.entity.Faculty;
import com.backend.faculty.repository.FacultyRepository;
import com.backend.project.entity.Project;
import com.backend.project.repository.ProjectRepository;
import com.backend.research.entity.ResearchPaper;
import com.backend.research.repository.ResearchPaperRepository;
import com.backend.student.entity.Student;
import com.backend.student.repository.StudentRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/public/p")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PublicProfileController {

    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final ClientRepository clientRepository;
    private final DepartmentRepository departmentRepository;
    private final UserBadgeRepository userBadgeRepository;
    private final ProjectRepository projectRepository;
    private final ResearchPaperRepository researchPaperRepository;

    @GetMapping("/suggestions")
    public ResponseEntity<List<Map<String, String>>> getUserSuggestions(
            @RequestParam String role,
            @RequestParam(required = false, defaultValue = "") String query,
            @RequestParam(required = false, defaultValue = "") String excludeId) {

        String r = role != null ? role.toUpperCase() : "STUDENT";
        String q = query != null ? query.trim().toLowerCase() : "";
        final String excl = excludeId != null ? excludeId.trim() : "";

        List<Map<String, String>> suggestions = new ArrayList<>();

        if (r.equals("STUDENT")) {
            studentRepository.findAll().stream()
                    .filter(s -> (s.getStudentId() != null && s.getStudentId().toLowerCase().contains(q)) ||
                                 (s.getName() != null && s.getName().toLowerCase().contains(q)))
                    .filter(s -> excl.isEmpty() || !excl.equalsIgnoreCase(s.getStudentId()))
                    .limit(10)
                    .forEach(s -> {
                        Map<String, String> item = new HashMap<>();
                        item.put("userId", s.getStudentId());
                        item.put("name", s.getName());
                        item.put("role", "STUDENT");
                        suggestions.add(item);
                    });
        } else if (r.equals("FACULTY")) {
            facultyRepository.findAll().stream()
                    .filter(f -> (f.getFacultyId() != null && f.getFacultyId().toLowerCase().contains(q)) ||
                                 (f.getName() != null && f.getName().toLowerCase().contains(q)))
                    .filter(f -> excl.isEmpty() || !excl.equalsIgnoreCase(f.getFacultyId()))
                    .limit(10)
                    .forEach(f -> {
                        Map<String, String> item = new HashMap<>();
                        item.put("userId", f.getFacultyId());
                        item.put("name", f.getName());
                        item.put("role", "FACULTY");
                        suggestions.add(item);
                    });
        } else if (r.equals("CLIENT")) {
            clientRepository.findAll().stream()
                    .filter(c -> (c.getClientId() != null && c.getClientId().toLowerCase().contains(q)) ||
                                 (c.getName() != null && c.getName().toLowerCase().contains(q)))
                    .filter(c -> excl.isEmpty() || !excl.equalsIgnoreCase(c.getClientId()))
                    .limit(10)
                    .forEach(c -> {
                        Map<String, String> item = new HashMap<>();
                        item.put("userId", c.getClientId());
                        item.put("name", c.getName());
                        item.put("role", "CLIENT");
                        suggestions.add(item);
                    });
        } else if (r.equals("DEPARTMENT")) {
            departmentRepository.findAll().stream()
                    .filter(d -> (d.getDepartmentId() != null && d.getDepartmentId().toLowerCase().contains(q)) ||
                                 (d.getDepartmentName() != null && d.getDepartmentName().toLowerCase().contains(q)))
                    .filter(d -> excl.isEmpty() || !excl.equalsIgnoreCase(d.getDepartmentId()))
                    .limit(10)
                    .forEach(d -> {
                        Map<String, String> item = new HashMap<>();
                        item.put("userId", d.getDepartmentId());
                        item.put("name", d.getDepartmentName());
                        item.put("role", "DEPARTMENT");
                        suggestions.add(item);
                    });
        }

        return ResponseEntity.ok(suggestions);
    }

    @GetMapping("/{userRole}/{userId}")
    public ResponseEntity<Map<String, Object>> getProfileByRoleAndId(
            @PathVariable String userRole,
            @PathVariable String userId) {

        Map<String, Object> response = new HashMap<>();
        String role = userRole.toUpperCase();

        if (role.equals("STUDENT")) {
            Student student = null;
            try {
                Long sId = Long.parseLong(userId);
                student = studentRepository.findById(sId).orElse(null);
            } catch (NumberFormatException e) {
                student = studentRepository.findByStudentId(userId).orElse(null);
            }

            if (student != null) {
                final Student targetStudent = student;
                response.put("role", "STUDENT");
                response.put("userId", targetStudent.getId());
                response.put("userCode", targetStudent.getStudentId());
                response.put("displayName", targetStudent.getName());
                response.put("email", targetStudent.getEmail());
                response.put("department", targetStudent.getDepartment() != null ? targetStudent.getDepartment().getDepartmentName() : "General");
                response.put("passingYear", targetStudent.getPassingYear());
                response.put("about", targetStudent.getAbout());
                response.put("aboutMarkdown", targetStudent.getAboutMarkdown() != null ? targetStudent.getAboutMarkdown() : targetStudent.getAbout());
                response.put("skills", targetStudent.getSkills());
                response.put("githubUrl", targetStudent.getGithubUrl());
                response.put("linkedinUrl", targetStudent.getLinkedinUrl());
                response.put("portfolioUrl", targetStudent.getPortfolioUrl());
                response.put("isAlumni", targetStudent.getIsAlumni() != null ? targetStudent.getIsAlumni() : false);

                List<UserBadge> badges = userBadgeRepository.findByUserIdAndUserType(targetStudent.getId(), "STUDENT");
                response.put("badges", badges);

                List<Project> projects = projectRepository.findAll().stream()
                        .filter(p -> p.getCreatedByUserId() != null && p.getCreatedByUserId().equalsIgnoreCase(targetStudent.getStudentId()))
                        .toList();
                response.put("projects", projects);

                List<ResearchPaper> papers = researchPaperRepository.findAll().stream()
                        .filter(rp -> rp.getStudentId() != null && rp.getStudentId().equals(targetStudent.getId()))
                        .toList();
                response.put("research", papers);

                return ResponseEntity.ok(response);
            }
        } else if (role.equals("FACULTY")) {
            Faculty faculty = null;
            try {
                Long fId = Long.parseLong(userId);
                faculty = facultyRepository.findById(fId).orElse(null);
            } catch (NumberFormatException e) {
                faculty = facultyRepository.findByFacultyId(userId).orElse(null);
            }

            if (faculty != null) {
                final Faculty targetFaculty = faculty;
                response.put("role", "FACULTY");
                response.put("userId", targetFaculty.getId());
                response.put("userCode", targetFaculty.getFacultyId());
                response.put("displayName", targetFaculty.getName());
                response.put("email", targetFaculty.getEmail());
                response.put("department", targetFaculty.getDepartment() != null ? targetFaculty.getDepartment().getDepartmentName() : "General");
                response.put("designation", targetFaculty.getDesignation());
                response.put("about", targetFaculty.getResearchInterests());
                response.put("aboutMarkdown", targetFaculty.getAboutMarkdown() != null ? targetFaculty.getAboutMarkdown() : targetFaculty.getResearchInterests());
                response.put("skills", targetFaculty.getSkills());
                response.put("githubUrl", targetFaculty.getGithubUrl());
                response.put("linkedinUrl", targetFaculty.getLinkedinUrl());
                response.put("portfolioUrl", targetFaculty.getPortfolioUrl());

                List<UserBadge> badges = userBadgeRepository.findByUserIdAndUserType(targetFaculty.getId(), "FACULTY");
                response.put("badges", badges);

                List<Project> projects = projectRepository.findAll().stream()
                        .filter(p -> (p.getCreatedByUserId() != null && p.getCreatedByUserId().equalsIgnoreCase(targetFaculty.getFacultyId())) ||
                                (p.getCreatedBy() != null && p.getCreatedBy().equalsIgnoreCase(targetFaculty.getName())))
                        .toList();
                response.put("projects", projects);

                List<ResearchPaper> papers = researchPaperRepository.findAll().stream()
                        .filter(rp -> rp.getAuthorName() != null && rp.getAuthorName().toLowerCase().contains(targetFaculty.getName().toLowerCase()))
                        .toList();
                response.put("research", papers);

                return ResponseEntity.ok(response);
            }
        } else if (role.equals("CLIENT")) {
            Client client = null;
            try {
                Long cId = Long.parseLong(userId);
                client = clientRepository.findById(cId).orElse(null);
            } catch (NumberFormatException e) {
                client = clientRepository.findByClientId(userId).orElse(null);
            }

            if (client != null) {
                final Client targetClient = client;
                response.put("role", "CLIENT");
                response.put("userId", targetClient.getId());
                response.put("userCode", targetClient.getClientId());
                response.put("displayName", targetClient.getName());
                response.put("email", targetClient.getEmail());
                response.put("clientType", targetClient.getClientType());
                response.put("companyName", targetClient.getCompanyName());
                response.put("about", targetClient.getAbout());
                response.put("aboutMarkdown", targetClient.getAbout());
                response.put("website", targetClient.getWebsite());

                List<Project> projects = projectRepository.findAll().stream()
                        .filter(p -> p.getCreatedByUserId() != null && p.getCreatedByUserId().equalsIgnoreCase(targetClient.getClientId()))
                        .toList();
                response.put("projects", projects);

                return ResponseEntity.ok(response);
            }
        }

        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{userRole}/{userId}")
    public ResponseEntity<?> updatePublicProfile(
            @PathVariable String userRole,
            @PathVariable String userId,
            @RequestBody Map<String, String> body) {

        String role = userRole.toUpperCase();

        if (role.equals("STUDENT")) {
            Student student = null;
            try {
                Long sId = Long.parseLong(userId);
                student = studentRepository.findById(sId).orElse(null);
            } catch (NumberFormatException e) {
                student = studentRepository.findByStudentId(userId).orElse(null);
            }
            if (student != null) {
                if (body.containsKey("displayName")) student.setName(body.get("displayName"));
                if (body.containsKey("aboutMarkdown")) student.setAboutMarkdown(body.get("aboutMarkdown"));
                if (body.containsKey("skills")) student.setSkills(body.get("skills"));
                if (body.containsKey("githubUrl")) student.setGithubUrl(body.get("githubUrl"));
                if (body.containsKey("linkedinUrl")) student.setLinkedinUrl(body.get("linkedinUrl"));
                if (body.containsKey("portfolioUrl")) student.setPortfolioUrl(body.get("portfolioUrl"));
                studentRepository.save(student);
                return ResponseEntity.ok("Student profile updated.");
            }
        } else if (role.equals("FACULTY")) {
            Faculty faculty = null;
            try {
                Long fId = Long.parseLong(userId);
                faculty = facultyRepository.findById(fId).orElse(null);
            } catch (NumberFormatException e) {
                faculty = facultyRepository.findByFacultyId(userId).orElse(null);
            }
            if (faculty != null) {
                if (body.containsKey("displayName")) faculty.setName(body.get("displayName"));
                if (body.containsKey("aboutMarkdown")) faculty.setAboutMarkdown(body.get("aboutMarkdown"));
                if (body.containsKey("skills")) faculty.setSkills(body.get("skills"));
                if (body.containsKey("githubUrl")) faculty.setGithubUrl(body.get("githubUrl"));
                if (body.containsKey("linkedinUrl")) faculty.setLinkedinUrl(body.get("linkedinUrl"));
                if (body.containsKey("portfolioUrl")) faculty.setPortfolioUrl(body.get("portfolioUrl"));
                facultyRepository.save(faculty);
                return ResponseEntity.ok("Faculty profile updated.");
            }
        } else if (role.equals("CLIENT")) {
            Client client = null;
            try {
                Long cId = Long.parseLong(userId);
                client = clientRepository.findById(cId).orElse(null);
            } catch (NumberFormatException e) {
                client = clientRepository.findByClientId(userId).orElse(null);
            }
            if (client != null) {
                if (body.containsKey("displayName")) client.setName(body.get("displayName"));
                if (body.containsKey("aboutMarkdown")) client.setAbout(body.get("aboutMarkdown"));
                if (body.containsKey("companyName")) client.setCompanyName(body.get("companyName"));
                if (body.containsKey("website")) client.setWebsite(body.get("website"));
                clientRepository.save(client);
                return ResponseEntity.ok("Client profile updated.");
            }
        }

        return ResponseEntity.notFound().build();
    }
}
