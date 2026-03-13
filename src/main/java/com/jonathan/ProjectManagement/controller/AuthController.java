package com.jonathan.ProjectManagement.controller;

import com.jonathan.ProjectManagement.model.AuthenticationRequest;
import com.jonathan.ProjectManagement.model.AuthenticationResponse;
import com.jonathan.ProjectManagement.model.RegisterRequest;
import com.jonathan.ProjectManagement.service.AuthenticationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationService service;

    @PostMapping("/register")
    public ResponseEntity<AuthenticationResponse> register(
            @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(service.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthenticationResponse> authenticate(
            @RequestBody AuthenticationRequest request) {
        return ResponseEntity.ok(service.authenticate(request));
    }

    @PostMapping("/verify-2fa")
    public ResponseEntity<AuthenticationResponse> verify2FA(
            @RequestBody Map<String, String> request) {
        return ResponseEntity.ok(service.verify2FA(request.get("email"), request.get("code")));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Void> forgotPassword(
            @RequestBody Map<String, String> request) {
        service.forgotPassword(request.get("email"));
        return ResponseEntity.ok().build();
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(
            @RequestBody Map<String, String> request) {
        service.resetPassword(request.get("token"), request.get("newPassword"));
        return ResponseEntity.ok().build();
    }

    @PostMapping("/google-login")
    public ResponseEntity<AuthenticationResponse> googleLogin(
            @RequestBody Map<String, String> request) {
        return ResponseEntity.ok(service.googleLogin(request.get("idToken")));
    }
}
