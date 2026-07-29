package com.backend.auth.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static UserPrincipal getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof UserPrincipal)) {

            return null;
        }

        return (UserPrincipal) authentication.getPrincipal();

    }

    public static String getCurrentUserId() {

        UserPrincipal user = getCurrentUser();

        return user != null ? user.getId() : null;

    }

    public static String getCurrentUsername() {

        UserPrincipal user = getCurrentUser();

        return user != null ? user.getUsername() : null;

    }

    public static String getCurrentRole() {

        UserPrincipal user = getCurrentUser();

        return user != null ? user.getRole() : null;

    }

    public static boolean hasRole(String role) {

        UserPrincipal user = getCurrentUser();

        return user != null && role.equals(user.getRole());

    }

}