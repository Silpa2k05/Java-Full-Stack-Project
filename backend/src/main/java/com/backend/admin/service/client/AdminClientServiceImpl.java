package com.backend.admin.service.client;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.client.dto.ClientResponse;
import com.backend.client.dto.ClientUpdateRequest;
import com.backend.client.entity.Client;
import com.backend.client.repository.ClientRepository;
import com.backend.client.repository.ClientTypeRepository;
import com.backend.exception.ResourceNotFoundException;

@Service
@Transactional
public class AdminClientServiceImpl implements AdminClientService {

    private final ClientRepository clientRepository;
    private final ClientTypeRepository clientTypeRepository;

    public AdminClientServiceImpl(
            ClientRepository clientRepository,
            ClientTypeRepository clientTypeRepository) {
        this.clientRepository = clientRepository;
        this.clientTypeRepository = clientTypeRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClientResponse> getAllClients() {
        return clientRepository.findAll()
                .stream()
                .map(ClientResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ClientResponse getClientById(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        return ClientResponse.fromEntity(client);
    }

    @Override
    public ClientResponse updateClient(Long id, ClientUpdateRequest request) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        if (request.getName() != null && !request.getName().isBlank()) {
            client.setName(request.getName());
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            client.setEmail(request.getEmail());
        }

        if (request.getMobileNumber() != null && !request.getMobileNumber().isBlank()) {
            client.setMobileNumber(request.getMobileNumber());
        }

        if (request.getClientTypeId() != null) {
            clientTypeRepository.findById(request.getClientTypeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Client type not found"));
            client.setClientType(clientTypeRepository.getReferenceById(request.getClientTypeId()));
        }

        if (request.getAbout() != null) {
            client.setAbout(request.getAbout());
        }

        if (request.getStatus() != null) {
            client.setStatus(Client.Status.valueOf(request.getStatus().toUpperCase()));
        }

        Client saved = clientRepository.save(client);

        return ClientResponse.fromEntity(saved);
    }

    @Override
    public void deleteClient(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        clientRepository.delete(client);
    }

    @Override
    public void deleteClients(List<Long> ids) {
        List<Client> clients = clientRepository.findAllById(ids);

        if (clients.isEmpty()) {
            throw new ResourceNotFoundException("No clients found for the provided ids");
        }

        clientRepository.deleteAll(clients);
    }

}
