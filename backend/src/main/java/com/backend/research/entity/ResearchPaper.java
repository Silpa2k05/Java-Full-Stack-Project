package com.backend.research.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "research_papers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ResearchPaper {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String journal;

    @Column(name = "abstract_text", columnDefinition = "TEXT")
    private String abstractText;

    @Column(name = "paper_url")
    private String paperUrl;

    @Column(name = "author_id")
    private String authorId;

    @Column(name = "author_role")
    private String authorRole;

    @Column(name = "author_name")
    private String authorName;

    @Column(name = "department_id")
    private String departmentId;

    @Column(name = "category")
    private String category = "RESEARCH"; // RESEARCH, PUBLICATION, COLLABORATION_POST, MSME, CONSULTANCY

    @Column(name = "collaboration_type")
    private String collaborationType; // student-faculty, students-faculty, faculty-faculty, faculties-faculties

    @Column(name = "is_private")
    private Boolean isPrivate = false;

    @Column(name = "required_skills", columnDefinition = "TEXT")
    private String requiredSkills;

    private String domain;

    @Column(name = "required_members_count")
    private Integer requiredMembersCount = 1;

    @Column(name = "allow_join_requests")
    private Boolean allowJoinRequests = true;

    @Column(name = "upvotes_count")
    private Integer upvotesCount = 0;

    @Column(name = "faculty_id")
    private Long facultyId;

    @Column(name = "student_id")
    private Long studentId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        if (upvotesCount == null) upvotesCount = 0;
    }
}
