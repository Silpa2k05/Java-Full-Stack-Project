package com.backend.admin.dto;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;

public class BulkDeleteRequest {

    @NotEmpty(message = "At least one id must be provided.")
    private List<Long> ids;

    public List<Long> getIds() {
        return ids;
    }

    public void setIds(List<Long> ids) {
        this.ids = ids;
    }

}
