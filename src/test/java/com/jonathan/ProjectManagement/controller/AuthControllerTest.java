package com.jonathan.ProjectManagement.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jonathan.ProjectManagement.model.AuthenticationRequest;
import com.jonathan.ProjectManagement.model.RegisterRequest;
import com.jonathan.ProjectManagement.model.Location;
import com.jonathan.ProjectManagement.repository.LocationRepository;
import com.jonathan.ProjectManagement.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class AuthControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private LocationRepository locationRepository;

        @Autowired
        private ObjectMapper objectMapper;

        private Location testLocation;

        @BeforeEach
        void setUp() {
                userRepository.deleteAll();
                locationRepository.deleteAll();

                testLocation = new Location();
                testLocation.setName("Kigali");
                testLocation.setCode("KGL");
                testLocation.setLevel("PROVINCE");
                locationRepository.save(testLocation);
        }

        @Test
        void shouldRegisterUser() throws Exception {
                RegisterRequest request = RegisterRequest.builder()
                                .firstName("John")
                                .lastName("Doe")
                                .email("john.doe@example.com")
                                .password("password123")
                                .locationId(testLocation.getId())
                                .build();

                mockMvc.perform(post("/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.token").exists());
        }

        @Test
        void shouldAuthenticateUser() throws Exception {
                // First register
                RegisterRequest registerRequest = RegisterRequest.builder()
                                .firstName("Jane")
                                .lastName("Doe")
                                .email("jane.doe@example.com")
                                .password("password123")
                                .locationId(testLocation.getId())
                                .build();

                mockMvc.perform(post("/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(registerRequest)))
                                .andExpect(status().isOk());

                // Then authenticate
                AuthenticationRequest authRequest = AuthenticationRequest.builder()
                                .email("jane.doe@example.com")
                                .password("password123")
                                .build();

                mockMvc.perform(post("/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(authRequest)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.token").exists());
        }
}
