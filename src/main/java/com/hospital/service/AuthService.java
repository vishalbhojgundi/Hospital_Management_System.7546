
package com.hospital.service;

import com.hospital.entity.User;
import com.hospital.entity.Role;
import com.hospital.repository.UserRepository;
import com.hospital.config.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Create the first ADMIN account only
    @Transactional
    public User createFirstAdmin(User user) {

        if (userRepository.count() > 0) {
            throw new RuntimeException(
                    "An account already exists. First admin creation is disabled.");
        }

        user.setRole("ADMIN");
        user.setAssignedRole(null);
        user.setEnabled(true);

        user.setPassword(
                passwordEncoder.encode(user.getPassword()));

        return userRepository.save(user);
    }

    // Login
    @Transactional(readOnly = true)
    public Map<String, Object> login(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password"));

        if (!Boolean.TRUE.equals(user.getEnabled())) {
            throw new RuntimeException("Your account is disabled");
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        // Validate account role and employee assignment before issuing JWT
        if ("EMPLOYEE".equalsIgnoreCase(user.getRole())) {

            Role assignedRole = user.getAssignedRole();

            if (assignedRole == null ||
                    !Boolean.TRUE.equals(assignedRole.getEnabled())) {

                throw new RuntimeException(
                        "No active custom role assigned to this employee");
            }

        } else if (!"ADMIN".equalsIgnoreCase(user.getRole())) {

            throw new RuntimeException("Invalid account role");
        }

        String token = jwtService.generateToken(user.getEmail());

        Map<String, Object> response = new HashMap<>();

        response.put("accessToken", token);
        response.put("userId", user.getId());
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());

        // Employee login information
        if ("EMPLOYEE".equalsIgnoreCase(user.getRole())) {

            Role assignedRole = user.getAssignedRole();

            response.put("assignedRoleId", assignedRole.getId());
            response.put("assignedRoleName", assignedRole.getName());

            Set<String> permissions = assignedRole.getPermissions()
                    .stream()
                    .map(p -> p.getModuleCode() + "_" + p.getActionCode())
                    .collect(Collectors.toSet());

            response.put("permissions", permissions);

        } else {

            response.put("assignedRoleId", null);
            response.put("assignedRoleName", "Super Admin");
            response.put("permissions", Set.of("ALL"));
        }

        return response;
    }

    // Get user by ID
    @Transactional(readOnly = true)
    public User getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found with ID: " + id));
    }

    // Update user profile only
    // Role and enabled status are managed separately by Super Admin APIs.
    @Transactional
    public User updateUser(Long id, User updatedUser) {

        User existing = getUserById(id);

        if (updatedUser.getUsername() != null &&
                !updatedUser.getUsername().isBlank()) {

            existing.setUsername(updatedUser.getUsername().trim());
        }

        if (updatedUser.getEmail() != null &&
                !updatedUser.getEmail().isBlank()) {

            existing.setEmail(updatedUser.getEmail().trim());
        }

        if (updatedUser.getPassword() != null &&
                !updatedUser.getPassword().isBlank()) {

            existing.setPassword(
                    passwordEncoder.encode(updatedUser.getPassword()));
        }

        // Do not change role, assignedRole or enabled here.

        return userRepository.save(existing);
    }

    // Delete user
    @Transactional
    public void deleteUser(Long id) {

        userRepository.delete(getUserById(id));
    }
}
