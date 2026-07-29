package com.backend.badge.controller;

import com.backend.badge.entity.Badge;
import com.backend.badge.entity.UserBadge;
import com.backend.badge.service.BadgeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/badges")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BadgeController {

    private final BadgeService badgeService;

    @GetMapping
    public ResponseEntity<List<Badge>> getAllBadges() {
        return ResponseEntity.ok(badgeService.getAllBadges());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserBadge>> getUserBadges(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "STUDENT") String userType) {
        return ResponseEntity.ok(badgeService.getUserBadges(userId, userType));
    }

    @PostMapping("/award")
    public ResponseEntity<UserBadge> awardBadge(@RequestBody Map<String, Object> body) {
        Long userId = Long.parseLong(body.get("userId").toString());
        String userType = body.getOrDefault("userType", "STUDENT").toString();
        String badgeType = body.get("badgeType").toString();
        Long projectId = body.get("projectId") != null ? Long.parseLong(body.get("projectId").toString()) : null;
        String issuedBy = body.getOrDefault("issuedBy", "System Admin").toString();
        String verificationProof = body.getOrDefault("verificationProof", "").toString();

        return ResponseEntity.ok(badgeService.awardBadge(userId, userType, badgeType, projectId, issuedBy, verificationProof));
    }

    @GetMapping("/user-str/{userIdStr}")
    public ResponseEntity<List<UserBadge>> getUserBadgesStr(@PathVariable String userIdStr) {
        return ResponseEntity.ok(badgeService.getUserBadgesStr(userIdStr));
    }

    @PostMapping("/award-project")
    public ResponseEntity<UserBadge> awardProjectBadge(@RequestBody Map<String, Object> body) {
        String userIdStr = body.get("userIdStr").toString();
        String userType = body.getOrDefault("userType", "STUDENT").toString();
        String issuedByRole = body.get("issuedByRole").toString();
        String issuedBy = body.getOrDefault("issuedBy", "System Admin").toString();
        Long projectId = body.get("projectId") != null ? Long.parseLong(body.get("projectId").toString()) : null;
        String projectTitle = body.getOrDefault("projectTitle", "Project").toString();
        String verificationProof = body.getOrDefault("verificationProof", "Verified Completion").toString();

        return ResponseEntity.ok(badgeService.awardProjectBadge(userIdStr, userType, issuedByRole, issuedBy, projectId, projectTitle, verificationProof));
    }

    @PostMapping("/request-verification")
    public ResponseEntity<com.backend.badge.entity.ProjectVerificationRequest> requestVerification(@RequestBody Map<String, Object> body) {
        Long projectId = Long.parseLong(body.get("projectId").toString());
        String projectTitle = body.getOrDefault("projectTitle", "Project #" + projectId).toString();
        String requesterIdStr = body.get("requesterIdStr").toString();
        String requesterRole = body.getOrDefault("requesterRole", "STUDENT").toString();
        String verifierRole = body.get("verifierRole").toString();
        String verifierIdStr = body.getOrDefault("verifierIdStr", "").toString();

        return ResponseEntity.ok(badgeService.requestVerification(projectId, projectTitle, requesterIdStr, requesterRole, verifierRole, verifierIdStr));
    }

    @PostMapping("/approve-verification/{requestId}")
    public ResponseEntity<UserBadge> approveVerification(
            @PathVariable Long requestId,
            @RequestBody(required = false) Map<String, Object> body) {
        String reviewerName = (body != null && body.containsKey("reviewerName")) ? body.get("reviewerName").toString() : "Authorized Verifier";
        return ResponseEntity.ok(badgeService.approveVerification(requestId, reviewerName));
    }

    @PostMapping("/reject-verification/{requestId}")
    public ResponseEntity<com.backend.badge.entity.ProjectVerificationRequest> rejectVerification(
            @PathVariable Long requestId,
            @RequestBody(required = false) Map<String, Object> body) {
        String reason = (body != null && body.containsKey("rejectionReason")) ? body.get("rejectionReason").toString() : "Declined by stakeholder";
        return ResponseEntity.ok(badgeService.rejectVerification(requestId, reason));
    }

    @GetMapping("/project-requests/{projectId}")
    public ResponseEntity<List<com.backend.badge.entity.ProjectVerificationRequest>> getProjectVerificationRequests(@PathVariable Long projectId) {
        return ResponseEntity.ok(badgeService.getVerificationRequestsForProject(projectId));
    }
}
