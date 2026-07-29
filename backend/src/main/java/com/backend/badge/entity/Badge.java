package com.backend.badge.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "badges")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Badge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "badge_type", nullable = false)
    private String badgeType; // CLIENT_VERIFIED, FACULTY_MENTORED, COLLEGE_DEPARTMENT, HACKATHON_WINNER

    @Column(name = "icon_url")
    private String iconUrl;

    private String description;

    @Column(name = "badge_color")
    private String badgeColor = "#3B82F6";
}
