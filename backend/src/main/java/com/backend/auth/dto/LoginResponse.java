package com.backend.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private String token;
    private String role;
    private String userRole;
    private String id;
    private String userId;
    private String domainId;
    private String name;
    private String displayName;
    private String email;

    public LoginResponse(String token, String role, String id, String name) {
        this.token = token;
        this.role = role;
        this.userRole = role;
        this.id = id;
        this.userId = id;
        this.domainId = id;
        this.name = name;
        this.displayName = name;
    }
}