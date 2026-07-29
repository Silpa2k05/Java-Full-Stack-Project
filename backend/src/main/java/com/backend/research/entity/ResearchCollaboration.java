package com.backend.research.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "research_collaborations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ResearchCollaboration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String topic;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "collaboration_type")
    private String collaborationType; // student-faculty, students-faculty, faculty-faculty, faculties-faculties

    @Column(name = "creator_id_str", nullable = false)
    private String creatorIdStr;

    @Column(name = "creator_role", nullable = false)
    private String creatorRole;

    @Column(name = "creator_name")
    private String creatorName;

    @Column(name = "required_skills", columnDefinition = "TEXT")
    private String requiredSkills;

    private String domain;

    @Column(name = "is_private")
    private Boolean isPrivate = false;

    @Column(name = "upvotes_count")
    private Integer upvotesCount = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        if (upvotesCount == null) upvotesCount = 0;
    }
}
