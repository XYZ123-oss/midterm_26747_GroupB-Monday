package com.jonathan.ProjectManagement.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthenticationResponse {
    private Long id;
    private String token;
    private boolean mfaRequired;
    private String email;
    private String firstName;
    private String lastName;
    private String role;
    private boolean twoFactorEnabled;
}
