package com.backend.research.controller;

import com.backend.research.entity.ResearchPaper;
import com.backend.research.entity.ResearchUpvote;
import com.backend.research.entity.ResearchCollaborationRequest;
import com.backend.research.repository.ResearchPaperRepository;
import com.backend.research.repository.ResearchUpvoteRepository;
import com.backend.research.repository.ResearchCollaborationRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/research/papers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ResearchPaperController {

    private final ResearchPaperRepository researchPaperRepository;
    private final ResearchUpvoteRepository upvoteRepository;
    private final ResearchCollaborationRequestRepository collaborationRequestRepository;

    @GetMapping
    public ResponseEntity<List<ResearchPaper>> getAllPapers() {
        return ResponseEntity.ok(researchPaperRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createPaper(@RequestBody ResearchPaper paper) {
        return ResponseEntity.ok(researchPaperRepository.save(paper));
    }

    @PostMapping("/{paperId}/like")
    public ResponseEntity<ResearchPaper> toggleUpvote(
            @PathVariable Long paperId,
            @RequestBody Map<String, Object> body) {
        String userId = body.get("userId").toString();
        String userRole = body.getOrDefault("userRole", "STUDENT").toString();

        ResearchPaper paper = researchPaperRepository.findById(paperId)
                .orElseThrow(() -> new RuntimeException("Research paper not found"));

        Optional<ResearchUpvote> existing = upvoteRepository.findByPaperIdAndUserIdStrAndUserRole(paperId, userId, userRole);
        if (existing.isPresent()) {
            upvoteRepository.delete(existing.get());
            paper.setUpvotesCount(Math.max(0, (paper.getUpvotesCount() == null ? 1 : paper.getUpvotesCount()) - 1));
        } else {
            ResearchUpvote upvote = new ResearchUpvote();
            upvote.setPaperId(paperId);
            upvote.setUserIdStr(userId);
            upvote.setUserRole(userRole);
            upvoteRepository.save(upvote);
            paper.setUpvotesCount((paper.getUpvotesCount() == null ? 0 : paper.getUpvotesCount()) + 1);
        }

        return ResponseEntity.ok(researchPaperRepository.save(paper));
    }

    @PostMapping("/{paperId}/collaboration-requests")
    public ResponseEntity<ResearchCollaborationRequest> submitCollaborationRequest(
            @PathVariable Long paperId,
            @RequestBody Map<String, String> body) {
        ResearchCollaborationRequest req = new ResearchCollaborationRequest();
        req.setPaperId(paperId);
        req.setApplicantId(body.getOrDefault("applicantId", "1"));
        req.setApplicantRole(body.getOrDefault("applicantRole", "STUDENT"));
        req.setApplicantName(body.getOrDefault("applicantName", "Innovator"));
        req.setProposedRole(body.getOrDefault("proposedRole", "Co-Researcher"));
        req.setCoverNote(body.getOrDefault("coverNote", ""));
        req.setStatus("PENDING");

        return ResponseEntity.ok(collaborationRequestRepository.save(req));
    }

    @GetMapping("/{paperId}/collaboration-requests")
    public ResponseEntity<List<ResearchCollaborationRequest>> getPaperCollaborationRequests(@PathVariable Long paperId) {
        return ResponseEntity.ok(collaborationRequestRepository.findByPaperId(paperId));
    }

    @GetMapping("/user-collaboration-requests")
    public ResponseEntity<List<ResearchCollaborationRequest>> getUserRequests(
            @RequestParam String applicantId,
            @RequestParam(defaultValue = "STUDENT") String applicantRole) {
        return ResponseEntity.ok(collaborationRequestRepository.findByApplicantIdAndApplicantRole(applicantId, applicantRole));
    }

    @PutMapping("/collaboration-requests/{requestId}")
    public ResponseEntity<ResearchCollaborationRequest> reviewRequest(
            @PathVariable Long requestId,
            @RequestParam boolean accept) {
        ResearchCollaborationRequest req = collaborationRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Collaboration request not found"));

        req.setStatus(accept ? "ACCEPTED" : "REJECTED");
        req.setReviewedAt(LocalDateTime.now());
        return ResponseEntity.ok(collaborationRequestRepository.save(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResearchPaper> updatePaper(@PathVariable Long id, @RequestBody ResearchPaper paperDetails) {
        ResearchPaper paper = researchPaperRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research paper not found"));

        if (paperDetails.getTitle() != null) paper.setTitle(paperDetails.getTitle());
        if (paperDetails.getJournal() != null) paper.setJournal(paperDetails.getJournal());
        if (paperDetails.getAbstractText() != null) paper.setAbstractText(paperDetails.getAbstractText());
        if (paperDetails.getPaperUrl() != null) paper.setPaperUrl(paperDetails.getPaperUrl());
        if (paperDetails.getCategory() != null) paper.setCategory(paperDetails.getCategory());
        if (paperDetails.getRequiredMembersCount() != null) paper.setRequiredMembersCount(paperDetails.getRequiredMembersCount());
        if (paperDetails.getAllowJoinRequests() != null) paper.setAllowJoinRequests(paperDetails.getAllowJoinRequests());

        return ResponseEntity.ok(researchPaperRepository.save(paper));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePaper(@PathVariable Long id) {
        researchPaperRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Research/Innovation post deleted successfully"));
    }
}
