package com.jonathan.ProjectManagement.service;

import com.jonathan.ProjectManagement.model.*;
import com.jonathan.ProjectManagement.repository.LocationRepository;
import com.jonathan.ProjectManagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Random;
import java.util.UUID;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.springframework.beans.factory.annotation.Value;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

        private final UserRepository userRepository;
        private final LocationRepository locationRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtService jwtService;
        private final AuthenticationManager authenticationManager;
        private final EmailService emailService;

        @Value("${google.client.id}")
        private String googleClientId;

        public AuthenticationResponse register(RegisterRequest request) {
                var location = locationRepository.findById(request.getLocationId())
                                .orElseThrow(() -> new IllegalArgumentException("Invalid location ID"));

                User.Role role = User.Role.USER;
                if (request.getRole() != null) {
                        try {
                                role = User.Role.valueOf(request.getRole().toUpperCase());
                        } catch (IllegalArgumentException e) {
                                System.err.println(
                                                "Invalid role provided: " + request.getRole() + ", defaulting to USER");
                        }
                }

                var user = User.builder()
                                .firstName(request.getFirstName())
                                .lastName(request.getLastName())
                                .email(request.getEmail())
                                .password(passwordEncoder.encode(request.getPassword()))
                                .role(role)
                                .location(location)
                                .twoFactorEnabled(true)
                                .build();

                userRepository.save(user);
                System.out.println("Registered user: " + user.getEmail() + " with role: " + user.getRole());

                var jwtToken = jwtService.generateToken(user);
                return AuthenticationResponse.builder()
                                .id(user.getId())
                                .token(jwtToken)
                                .firstName(user.getFirstName())
                                .lastName(user.getLastName())
                                .email(user.getEmail())
                                .role(user.getRole().name())
                                .twoFactorEnabled(user.isTwoFactorEnabled())
                                .build();
        }

        public AuthenticationResponse authenticate(AuthenticationRequest request) {
                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getEmail(),
                                                request.getPassword()));

                var user = userRepository.findByEmail(request.getEmail())
                                .orElseThrow();

                System.out.println("Login attempt for: " + user.getEmail() + " with role: " + user.getRole());

                if (user.isTwoFactorEnabled()) {
                        String code = String.format("%06d", new Random().nextInt(999999));
                        user.setTwoFactorCode(code);
                        user.setTwoFactorCodeExpires(LocalDateTime.now().plusMinutes(10));
                        userRepository.save(user);
                        emailService.sendEmail(user.getEmail(), "Your 2FA Code", "Your code is: " + code);
                        return AuthenticationResponse.builder()
                                        .mfaRequired(true)
                                        .email(user.getEmail())
                                        .build();
                }

                var jwtToken = jwtService.generateToken(user);
                return AuthenticationResponse.builder()
                                .id(user.getId())
                                .token(jwtToken)
                                .firstName(user.getFirstName())
                                .lastName(user.getLastName())
                                .email(user.getEmail())
                                .role(user.getRole().name())
                                .twoFactorEnabled(user.isTwoFactorEnabled())
                                .build();
        }

        public AuthenticationResponse verify2FA(String email, String code) {
                var user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                if (user.getTwoFactorCode() != null &&
                                user.getTwoFactorCode().equals(code) &&
                                user.getTwoFactorCodeExpires().isAfter(LocalDateTime.now())) {

                        user.setTwoFactorCode(null);
                        user.setTwoFactorCodeExpires(null);
                        userRepository.save(user);

                        System.out.println("2FA verified for: " + user.getEmail() + " with role: " + user.getRole());

                        var jwtToken = jwtService.generateToken(user);
                        return AuthenticationResponse.builder()
                                        .id(user.getId())
                                        .token(jwtToken)
                                        .firstName(user.getFirstName())
                                        .lastName(user.getLastName())
                                        .email(user.getEmail())
                                        .role(user.getRole().name())
                                        .twoFactorEnabled(user.isTwoFactorEnabled())
                                        .build();
                }
                throw new RuntimeException("Invalid or expired 2FA code");
        }

        public void forgotPassword(String email) {
                var user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                String token = UUID.randomUUID().toString();
                user.setResetToken(token);
                user.setResetTokenExpires(LocalDateTime.now().plusHours(1));
                userRepository.save(user);

                String resetLink = "http://localhost:5173/reset-password?token=" + token;
                emailService.sendEmail(user.getEmail(), "Password Reset",
                                "To reset your password, click the link below:\n\n" + resetLink +
                                                "\n\nThis link will expire in 1 hour.");
        }

        public void resetPassword(String token, String newPassword) {
                var user = userRepository.findByResetToken(token)
                                .orElseThrow(() -> new RuntimeException("Invalid token"));

                if (user.getResetTokenExpires().isBefore(LocalDateTime.now())) {
                        throw new RuntimeException("Token expired");
                }

                user.setPassword(passwordEncoder.encode(newPassword));
                user.setResetToken(null);
                user.setResetTokenExpires(null);
                userRepository.save(user);
        }

        public AuthenticationResponse googleLogin(String idTokenString) {
                try {
                        GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(),
                                        new GsonFactory())
                                        .setAudience(Collections.singletonList(googleClientId))
                                        .build();

                        GoogleIdToken idToken = verifier.verify(idTokenString);
                        if (idToken != null) {
                                GoogleIdToken.Payload payload = idToken.getPayload();
                                String email = payload.getEmail();
                                String firstName = (String) payload.get("given_name");
                                String lastName = (String) payload.get("family_name");

                                var user = userRepository.findByEmail(email)
                                                .orElseGet(() -> {
                                                        // Google users need a default location to satisfy the NOT NULL
                                                        // constraint
                                                        var defaultLocation = locationRepository.findById(1L)
                                                                        .orElseGet(() -> locationRepository.findAll()
                                                                                        .stream().findFirst()
                                                                                        .orElseThrow(() -> new RuntimeException(
                                                                                                        "No locations found in database. Please seed locations first.")));

                                                        var newUser = User.builder()
                                                                        .email(email)
                                                                        .firstName(firstName)
                                                                        .lastName(lastName)
                                                                        .password(passwordEncoder.encode(
                                                                                        UUID.randomUUID().toString()))
                                                                        .role(User.Role.USER)
                                                                        .location(defaultLocation)
                                                                        .twoFactorEnabled(false)
                                                                        .build();
                                                        return userRepository.save(newUser);
                                                });

                                var jwtToken = jwtService.generateToken(user);
                                return AuthenticationResponse.builder()
                                                .id(user.getId())
                                                .token(jwtToken)
                                                .firstName(user.getFirstName())
                                                .lastName(user.getLastName())
                                                .email(user.getEmail())
                                                .role(user.getRole().name())
                                                .twoFactorEnabled(user.isTwoFactorEnabled())
                                                .build();
                        } else {
                                throw new RuntimeException("Invalid ID token");
                        }
                } catch (Exception e) {
                        throw new RuntimeException("Google authentication failed: " + e.getMessage());
                }
        }
}
