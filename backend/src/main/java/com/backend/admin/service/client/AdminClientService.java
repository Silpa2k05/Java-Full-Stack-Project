package com.backend.admin.service.client;

import java.util.List;

import com.backend.client.dto.ClientResponse;
import com.backend.client.dto.ClientUpdateRequest;

public interface AdminClientService {

    List<ClientResponse> getAllClients();

    ClientResponse getClientById(Long id);

    ClientResponse updateClient(Long id, ClientUpdateRequest request);

    void deleteClient(Long id);

    void deleteClients(List<Long> ids);

}
