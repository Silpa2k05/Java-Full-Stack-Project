package com.backend.auth.service;

import com.backend.auth.dto.LoginRequest;
import com.backend.auth.dto.LoginResponse;

public interface AuthProvider {

    boolean supports(String role);

    LoginResponse login(LoginRequest request);

}