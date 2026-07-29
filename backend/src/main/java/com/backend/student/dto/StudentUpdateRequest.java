package com.backend.student.dto;

import lombok.Data;

@Data
public class StudentUpdateRequest {

    private String name;

    private String email;

    private String mobileNumber;

    private String departmentId;

    private Integer passingYear;

    private String about;

    private String status;

}
