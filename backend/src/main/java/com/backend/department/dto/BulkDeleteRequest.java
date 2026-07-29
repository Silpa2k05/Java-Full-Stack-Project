package com.backend.department.dto;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

@Data
public class BulkDeleteRequest {

    @NotEmpty(message = "At least one id must be provided.")
    private List<Long> ids;

}
