package com.backend.faculty.dto;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

@Data
public class DeleteManyFacultyRequest {

    @NotEmpty(message = "At least one id must be provided.")
    private List<Long> ids;

}
