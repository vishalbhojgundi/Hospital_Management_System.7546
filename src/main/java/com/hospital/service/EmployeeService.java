
package com.hospital.service;

import com.hospital.dto.EmployeeRequest;
import com.hospital.dto.EmployeeResponse;
import com.hospital.entity.Role;
import com.hospital.entity.User;
import com.hospital.repository.RoleRepository;
import com.hospital.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public EmployeeService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private void checkSuperAdmin(String email) {

        User admin = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Admin account not found"));

        if (!"ADMIN".equalsIgnoreCase(admin.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Super Admin can manage employees");
        }
    }

    @Transactional
    public EmployeeResponse createEmployee(
            EmployeeRequest request, String adminEmail) {

        checkSuperAdmin(adminEmail);

        if (request.getUsername() == null ||
                request.getUsername().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Username is required");
        }

        if (request.getEmail() == null ||
                request.getEmail().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Email is required");
        }

        if (request.getPassword() == null ||
                request.getPassword().length() < 8) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 8 characters");
        }

        if (request.getRoleId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Role is required");
        }

        String username = request.getUsername().trim();
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Username already exists");
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists");
        }

        Role assignedRole = getEnabledRole(request.getRoleId());

        User employee = new User();
        employee.setUsername(username);
        employee.setEmail(email);
        employee.setPassword(passwordEncoder.encode(request.getPassword()));
        employee.setRole("EMPLOYEE");
        employee.setAssignedRole(assignedRole);
        employee.setEnabled(true);

        return convert(userRepository.save(employee));
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> getAllEmployees(String adminEmail) {

        checkSuperAdmin(adminEmail);

        return userRepository.findAll()
                .stream()
                .filter(user -> "EMPLOYEE".equalsIgnoreCase(user.getRole()))
                .map(this::convert)
                .collect(Collectors.toList());
    }

    @Transactional
    public EmployeeResponse assignRole(
            Long employeeId, Long roleId, String adminEmail) {

        checkSuperAdmin(adminEmail);

        User employee = getEmployee(employeeId);
        Role role = getEnabledRole(roleId);

        employee.setAssignedRole(role);

        return convert(userRepository.save(employee));
    }

    @Transactional
    public EmployeeResponse updateEmployeeStatus(
            Long employeeId, Boolean enabled, String adminEmail) {

        checkSuperAdmin(adminEmail);

        if (enabled == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Enabled status is required");
        }

        User employee = getEmployee(employeeId);
        employee.setEnabled(enabled);

        return convert(userRepository.save(employee));
    }

    private User getEmployee(Long employeeId) {

        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"));

        if (!"EMPLOYEE".equalsIgnoreCase(employee.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected account is not a system employee");
        }

        return employee;
    }

    private Role getEnabledRole(Long roleId) {

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Role not found"));

        if (!Boolean.TRUE.equals(role.getEnabled())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Selected role is disabled");
        }

        return role;
    }

    private EmployeeResponse convert(User user) {

        Role role = user.getAssignedRole();

        Set<String> permissions = role == null
                ? Set.of()
                : role.getPermissions().stream()
                .map(p -> p.getModuleCode() + "_" + p.getActionCode())
                .collect(Collectors.toSet());

        return new EmployeeResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                role == null ? null : role.getId(),
                role == null ? null : role.getName(),
                user.getEnabled(),
                user.getCreatedAt(),
                permissions
        );
    }
}
