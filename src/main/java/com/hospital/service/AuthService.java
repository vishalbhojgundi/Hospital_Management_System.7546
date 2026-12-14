
package com.hospital.service;

import com.hospital.entity.User;
import com.hospital.repository.UserRepository;
import com.hospital.config.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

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
    public User createFirstAdmin(User user) {

        if (userRepository.count() > 0) {
            throw new RuntimeException(
                    "An account already exists. First admin creation is disabled.");
        }

        user.setRole("ADMIN");
        user.setEnabled(true);

        // Encode password before saving
        user.setPassword(
                passwordEncoder.encode(user.getPassword()));

        return userRepository.save(user);
    }

    // Login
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

        String token = jwtService.generateToken(user.getEmail());

        Map<String, Object> response = new HashMap<>();

        response.put("accessToken", token);
        response.put("userId", user.getId());
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());

        return response;
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found with ID: " + id));
    }

    public User updateUser(Long id, User updatedUser) {

        User existing = getUserById(id);

        existing.setUsername(updatedUser.getUsername());
        existing.setEmail(updatedUser.getEmail());

        if (updatedUser.getPassword() != null &&
                !updatedUser.getPassword().isBlank()) {
            existing.setPassword(
                    passwordEncoder.encode(updatedUser.getPassword()));
        }

        existing.setRole(updatedUser.getRole());
        existing.setEnabled(updatedUser.getEnabled());

        return userRepository.save(existing);
    }

    public void deleteUser(Long id) {
        userRepository.delete(getUserById(id));
    }
}
