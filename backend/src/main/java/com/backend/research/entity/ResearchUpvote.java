package com.backend.research.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "research_upvotes", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"paper_id", "user_id_str", "user_role"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ResearchUpvote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "paper_id", nullable = false)
    private Long paperId;

    @Column(name = "user_id_str", nullable = false)
    private String userIdStr;

    @Column(name = "user_role", nullable = false)
    private String userRole;

    @Column(name = "upvoted_at")
    private LocalDateTime upvotedAt;

    @PrePersist
    public void onCreate() {
        upvotedAt = LocalDateTime.now();
    }
}
