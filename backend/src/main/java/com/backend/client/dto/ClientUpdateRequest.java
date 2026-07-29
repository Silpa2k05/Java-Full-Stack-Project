package com.backend.client.dto;

import lombok.Data;

@Data
public class ClientUpdateRequest {

    private String name;

    private String email;

    private String mobileNumber;

    private Long clientTypeId;

    private String about;

    private String status;

}
