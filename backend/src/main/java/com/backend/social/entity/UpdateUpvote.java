package com.backend.social.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "update_upvotes", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"post_id", "user_id_str", "user_role"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUpvote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "post_id", nullable = false)
    private Long postId;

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
