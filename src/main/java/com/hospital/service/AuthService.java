package com.hospital.service;

import com.hospital.entity.User;
import com.hospital.entity.Role;
import com.hospital.repository.UserRepository;
import com.hospital.config.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.HashSet;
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

    @Transactional
    public User createFirstAdmin(User user) {

        if (userRepository.count() > 0) {
            throw new RuntimeException(
                    "An account already exists. First admin creation is disabled.");
        }

        user.setRole("ADMIN");
        user.setAssignedRoles(new HashSet<>());
        user.setEnabled(true);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return userRepository.save(user);
    }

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

        Set<Role> assignedRoles = user.getAssignedRoles() == null
                ? Set.of()
                : user.getAssignedRoles();

        Set<Role> activeRoles = assignedRoles.stream()
                .filter(role -> Boolean.TRUE.equals(role.getEnabled()))
                .collect(Collectors.toSet());

        if ("EMPLOYEE".equalsIgnoreCase(user.getRole())) {

            if (activeRoles.isEmpty()) {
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

        if ("EMPLOYEE".equalsIgnoreCase(user.getRole())) {

            Set<Long> roleIds = activeRoles.stream()
                    .map(Role::getId)
                    .collect(Collectors.toSet());

            Set<String> roleNames = activeRoles.stream()
                    .map(Role::getName)
                    .collect(Collectors.toSet());

            Set<String> permissions = activeRoles.stream()
                    .flatMap(role -> role.getPermissions().stream())
                    .map(permission ->
                            permission.getModuleCode()
                                    + "_"
                                    + permission.getActionCode())
                    .collect(Collectors.toSet());

            response.put("assignedRoleIds", roleIds);
            response.put("assignedRoleNames", roleNames);
            response.put("permissions", permissions);

        } else {

            response.put("assignedRoleIds", Set.of());
            response.put("assignedRoleNames", Set.of("Super Admin"));
            response.put("permissions", Set.of("ALL"));
        }

        return response;
    }

    @Transactional(readOnly = true)
    public User getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found with ID: " + id));
    }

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

        return userRepository.save(existing);
    }

    @Transactional
    public void deleteUser(Long id) {
        userRepository.delete(getUserById(id));
    }
}