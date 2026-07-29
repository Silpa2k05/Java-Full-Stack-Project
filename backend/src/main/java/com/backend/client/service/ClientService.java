package com.backend.client.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.backend.auth.security.CurrentUser;
import com.backend.client.dto.ClientChangePasswordRequest;
import com.backend.client.dto.ClientProfileUpdateRequest;
import com.backend.client.dto.ClientRequest;
import com.backend.client.dto.ClientResponse;
import com.backend.client.entity.Client;
import com.backend.client.entity.ClientType;
import com.backend.client.repository.ClientRepository;
import com.backend.client.repository.ClientTypeRepository;

@Service
public class ClientService {

    private final ClientRepository repository;

    private final ClientTypeRepository typeRepository;

    private final PasswordEncoder encoder;

    public ClientService(
            ClientRepository repository,
            ClientTypeRepository typeRepository,
            PasswordEncoder encoder
    ) {

        this.repository = repository;
        this.typeRepository = typeRepository;
        this.encoder = encoder;

    }

    public String register(
            ClientRequest request
    ) {

        if (repository.existsByClientId(
                request.getClientId()
        )) {

            return "Client ID already exists";

        }

        if (repository.existsByEmail(
                request.getEmail()
        )) {

            return "Email already registered";

        }

        ClientType clientType = null;
        if (request.getClientTypeId() != null && request.getClientTypeId() > 0) {
            clientType = typeRepository.findById(request.getClientTypeId()).orElse(null);
        }
        if (clientType == null) {
            clientType = typeRepository.findAll().stream().findFirst().orElseGet(() -> {
                ClientType defaultType = new ClientType();
                defaultType.setTypeName("Industry / Commercial Client");
                defaultType.setBadgeColor("#d90429");
                return typeRepository.save(defaultType);
            });
        }

        Client client = new Client();

        client.setClientId(
                request.getClientId()
        );

        client.setName(
                request.getName()
        );

        client.setEmail(
                request.getEmail()
        );

        client.setMobileNumber(
                request.getMobileNumber()
        );

        client.setPassword(
                encoder.encode(
                        request.getPassword()
                )
        );

        client.setClientType(
                clientType
        );

        client.setAbout(
                request.getAbout()
        );

        repository.save(client);

        return "Client registered successfully";

    }

    public ClientResponse getMyProfile() {
        String clientId = CurrentUser.getUsername();

        Client client = repository.findByClientId(clientId)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        return ClientResponse.fromEntity(client);
    }

    public ClientResponse updateMyProfile(ClientProfileUpdateRequest request) {
        String clientId = CurrentUser.getUsername();

        Client client = repository.findByClientId(clientId)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        if (request.getEmail() != null && !request.getEmail().equals(client.getEmail())) {
            if (repository.existsByEmail(request.getEmail())) {
                throw new RuntimeException("Email already registered");
            }
            client.setEmail(request.getEmail());
        }

        if (request.getName() != null) {
            client.setName(request.getName());
        }

        if (request.getMobileNumber() != null) {
            client.setMobileNumber(request.getMobileNumber());
        }

        if (request.getClientTypeId() != null && request.getClientTypeId() > 0) {
            ClientType clientType = typeRepository.findById(request.getClientTypeId()).orElse(null);
            if (clientType != null) {
                client.setClientType(clientType);
            }
        }

        if (request.getAbout() != null) {
            client.setAbout(request.getAbout());
        }

        Client saved = repository.save(client);
        return ClientResponse.fromEntity(saved);
    }

    public void changePassword(ClientChangePasswordRequest request) {
        String clientId = CurrentUser.getUsername();

        Client client = repository.findByClientId(clientId)
                .orElseThrow(() -> new RuntimeException("Client not found"));

        if (!encoder.matches(request.getOldPassword(), client.getPassword())) {
            throw new RuntimeException("Invalid current password.");
        }

        client.setPassword(encoder.encode(request.getNewPassword()));
        repository.save(client);
    }

}