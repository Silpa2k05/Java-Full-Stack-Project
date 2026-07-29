package com.backend.faculty.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class FacultyRegisterRequest {

    @NotBlank(message = "Faculty ID is required.")
    private String facultyId;

    @NotBlank(message = "Faculty name is required.")
    private String name;

    @Email(message = "Invalid email.")
    @NotBlank(message = "Email is required.")
    private String email;

    @Pattern(
            regexp = "^[6-9][0-9]{9}$",
            message = "Invalid mobile number."
    )
    private String mobileNumber;

    @NotBlank(message = "Password is required.")
    private String password;
}