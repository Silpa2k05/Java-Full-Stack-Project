package com.backend.client.controller;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.backend.client.dto.ClientChangePasswordRequest;
import com.backend.client.dto.ClientProfileUpdateRequest;
import com.backend.client.dto.ClientRequest;
import com.backend.client.dto.ClientResponse;
import com.backend.client.service.ClientService;



@RestController
@RequestMapping("/api/clients")
@CrossOrigin(origins="http://localhost:5173")
public class ClientController {



private final ClientService service;
private final com.backend.admin.service.client.AdminClientService adminClientService;

public ClientController(
        ClientService service,
        com.backend.admin.service.client.AdminClientService adminClientService
){
    this.service = service;
    this.adminClientService = adminClientService;
}

@GetMapping("/all")
public ResponseEntity<java.util.List<ClientResponse>> getAllClients() {
    return ResponseEntity.ok(adminClientService.getAllClients());
}




@PostMapping("/register")
public ResponseEntity<String> register(
        @RequestBody ClientRequest request
){

    return ResponseEntity.ok(
            service.register(request)
    );

}

@GetMapping("/me")
public ResponseEntity<ClientResponse> getMyProfile() {
    return ResponseEntity.ok(service.getMyProfile());
}

@PutMapping("/me")
public ResponseEntity<ClientResponse> updateMyProfile(
        @RequestBody ClientProfileUpdateRequest request) {
    return ResponseEntity.ok(service.updateMyProfile(request));
}

@PutMapping("/change-password")
public ResponseEntity<?> changePassword(
        @RequestBody ClientChangePasswordRequest request) {
    service.changePassword(request);
    return ResponseEntity.ok("Password changed successfully.");
}

}