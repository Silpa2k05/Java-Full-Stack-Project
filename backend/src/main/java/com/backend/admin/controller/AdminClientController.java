package com.backend.admin.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.backend.admin.dto.BulkDeleteRequest;
import com.backend.admin.service.client.AdminClientService;
import com.backend.client.dto.ClientResponse;
import com.backend.client.dto.ClientUpdateRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/clients")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminClientController {

    private final AdminClientService adminClientService;

    public AdminClientController(AdminClientService adminClientService) {
        this.adminClientService = adminClientService;
    }

    @GetMapping
    public ResponseEntity<List<ClientResponse>> getAllClients() {
        return ResponseEntity.ok(adminClientService.getAllClients());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClientResponse> getClientById(@PathVariable Long id) {
        return ResponseEntity.ok(adminClientService.getClientById(id));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ClientResponse> updateClient(
            @PathVariable Long id,
            @Valid @RequestBody ClientUpdateRequest request) {
        return ResponseEntity.ok(adminClientService.updateClient(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClient(@PathVariable Long id) {
        adminClientService.deleteClient(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteClients(
            @Valid @RequestBody BulkDeleteRequest request) {
        adminClientService.deleteClients(request.getIds());
        return ResponseEntity.noContent().build();
    }

}

