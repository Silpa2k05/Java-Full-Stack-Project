package com.backend.faculty.dto;

import com.backend.faculty.entity.Faculty;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FacultyStatusRequest {

    @NotNull(message = "Status is required.")
    private Faculty.Status status;

}