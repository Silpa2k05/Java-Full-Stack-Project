package com.backend.faculty.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class FacultyUpdateRequest {

    @Size(
            min = 2,
            max = 100,
            message = "Faculty name must be between 2 and 100 characters."
    )
    private String name;

    @Email(message = "Invalid email.")
    private String email;

    @Pattern(
            regexp = "^[6-9][0-9]{9}$",
            message = "Invalid mobile number."
    )
    private String mobileNumber;

    private String departmentId;

    private String status;

}