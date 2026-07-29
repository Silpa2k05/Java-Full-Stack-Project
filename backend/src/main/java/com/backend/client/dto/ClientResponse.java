package com.backend.client.dto;

import java.time.LocalDateTime;

import com.backend.client.entity.Client;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClientResponse {

    private Long id;

    private String clientId;

    private String name;

    private String email;

    private String mobileNumber;

    private String clientType;

    private String about;

    private Client.Status status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public static ClientResponse fromEntity(Client client) {
        return ClientResponse.builder()
                .id(client.getId())
                .clientId(client.getClientId())
                .name(client.getName())
                .email(client.getEmail())
                .mobileNumber(client.getMobileNumber())
                .clientType(client.getClientType() != null ? client.getClientType().getTypeName() : "CLIENT")
                .about(client.getAbout())
                .status(client.getStatus())
                .createdAt(client.getCreatedAt())
                .updatedAt(client.getUpdatedAt())
                .build();
    }

}
