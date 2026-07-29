package com.backend.event.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "event_type", nullable = false)
    private String eventType; // HACKATHON, WORKSHOP, WEBINAR

    @Column(name = "event_date")
    private String eventDate;

    private String organizer;

    @Column(name = "author_id")
    private String authorId;

    @Column(name = "author_role")
    private String authorRole;

    @Column(name = "author_name")
    private String authorName;

    @Column(name = "department_id")
    private String departmentId;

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
