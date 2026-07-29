package com.backend.project.controller;

import com.backend.exception.ResourceNotFoundException;
import com.backend.project.entity.WorkRequestApplication;
import com.backend.project.repository.WorkRequestApplicationRepository;
import com.backend.project.repository.ProjectWorkRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/work-requests")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class WorkRequestApplicationController {

    private final WorkRequestApplicationRepository applicationRepository;
    private final ProjectWorkRequestRepository workRequestRepository;

    /**
     * Submit a teammate application for a work/teammate request post.
     * POST /api/work-requests/{workRequestId}/apply
     */
    @PostMapping("/{workRequestId}/apply")
    public ResponseEntity<?> applyToWorkRequest(
            @PathVariable Long workRequestId,
            @RequestBody Map<String, String> body) {

        // Verify work request exists
        workRequestRepository.findById(workRequestId)
                .orElseThrow(() -> new ResourceNotFoundException("Work request not found: " + workRequestId));

        String applicantIdStr = body.getOrDefault("applicantIdStr", body.getOrDefault("applicantId", "USER")).trim();
        String applicantRole = body.getOrDefault("applicantRole", "STUDENT").toUpperCase();
        String applicantName = body.getOrDefault("applicantName", "Applicant");
        String proposedRole = body.getOrDefault("proposedRole", "Teammate");
        String coverNote = body.getOrDefault("coverNote", "");

        // Check if already applied
        Optional<WorkRequestApplication> existing = applicationRepository
                .findByWorkRequestIdAndApplicantIdStrAndApplicantRole(workRequestId, applicantIdStr, applicantRole);

        if (existing.isPresent()) {
            WorkRequestApplication prev = existing.get();
            String prevStatus = prev.getStatus();
            boolean isExpired = "PENDING".equals(prevStatus)
                    && prev.getExpiresAt() != null
                    && LocalDateTime.now().isAfter(prev.getExpiresAt());

            // Block only active PENDING (not yet expired) or ACCEPTED
            if ("ACCEPTED".equals(prevStatus)) {
                return ResponseEntity.status(409)
                        .body(Map.of("error", "Your application was already ACCEPTED for this work request."));
            }
            if ("PENDING".equals(prevStatus) && !isExpired) {
                return ResponseEntity.status(409)
                        .body(Map.of("error", "You already have a pending application for this work request. Please wait for the owner to respond or for the 24h window to expire."));
            }

            // REJECTED or expired PENDING → allow re-apply by resetting the existing record
            prev.setApplicantName(applicantName);
            prev.setProposedRole(proposedRole);
            prev.setCoverNote(coverNote);
            prev.setStatus("PENDING");
            prev.setAppliedAt(LocalDateTime.now());
            prev.setExpiresAt(LocalDateTime.now().plusHours(24));
            prev.setReviewedAt(null);
            return ResponseEntity.ok(applicationRepository.save(prev));
        }

        WorkRequestApplication application = new WorkRequestApplication();
        application.setWorkRequestId(workRequestId);
        application.setApplicantIdStr(applicantIdStr);
        application.setApplicantRole(applicantRole);
        application.setApplicantName(applicantName);
        application.setProposedRole(proposedRole);
        application.setCoverNote(coverNote);
        application.setStatus("PENDING");

        return ResponseEntity.ok(applicationRepository.save(application));
    }

    /**
     * Get all applications for a specific work request (for owner/Notifications).
     * GET /api/work-requests/{workRequestId}/applications
     */
    @GetMapping("/{workRequestId}/applications")
    public ResponseEntity<List<WorkRequestApplication>> getApplications(@PathVariable Long workRequestId) {
        return ResponseEntity.ok(applicationRepository.findByWorkRequestId(workRequestId));
    }

    /**
     * Get all applications submitted by a specific user (for "My Applications" in Notifications).
     * GET /api/work-requests/my-applications?applicantIdStr=XXX&applicantRole=STUDENT
     */
    @GetMapping("/my-applications")
    public ResponseEntity<List<WorkRequestApplication>> getMyApplications(
            @RequestParam String applicantIdStr,
            @RequestParam(defaultValue = "STUDENT") String applicantRole) {
        try {
            return ResponseEntity.ok(applicationRepository.findByApplicantIdStrAndApplicantRole(applicantIdStr, applicantRole.toUpperCase()));
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }

    /**
     * Owner reviews (accepts or rejects) an application.
     * PUT /api/work-requests/applications/{applicationId}?accept=true
     */
    @PutMapping("/applications/{applicationId}")
    public ResponseEntity<WorkRequestApplication> reviewApplication(
            @PathVariable Long applicationId,
            @RequestParam boolean accept) {
        WorkRequestApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + applicationId));

        app.setStatus(accept ? "ACCEPTED" : "REJECTED");
        app.setReviewedAt(LocalDateTime.now());
        return ResponseEntity.ok(applicationRepository.save(app));
    }
}
