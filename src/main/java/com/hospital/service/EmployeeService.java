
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

import java.util.HashSet;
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

    // Verify Super Admin
    private void checkSuperAdmin(String email) {

        User admin = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Admin account not found"
                ));

        if (!"ADMIN".equalsIgnoreCase(admin.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Super Admin can manage employees"
            );
        }
    }

    // Create employee with multiple roles
    @Transactional
    public EmployeeResponse createEmployee(
            EmployeeRequest request,
            String adminEmail) {

        checkSuperAdmin(adminEmail);

        if (request.getUsername() == null ||
                request.getUsername().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Username is required"
            );
        }

        if (request.getEmail() == null ||
                request.getEmail().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email is required"
            );
        }

        if (request.getPassword() == null ||
                request.getPassword().length() < 8) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 8 characters"
            );
        }

        Set<Role> roles = resolveEnabledRoles(request.getRoleIds());

        String username = request.getUsername().trim();
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Username already exists"
            );
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists"
            );
        }

        User employee = new User();
        employee.setUsername(username);
        employee.setEmail(email);
        employee.setPassword(
                passwordEncoder.encode(request.getPassword())
        );
        employee.setRole("EMPLOYEE");
        employee.setAssignedRoles(roles);
        employee.setEnabled(true);

        return convert(userRepository.save(employee));
    }

    // Get all employees
    @Transactional(readOnly = true)
    public List<EmployeeResponse> getAllEmployees(String adminEmail) {

        checkSuperAdmin(adminEmail);

        return userRepository.findAll()
                .stream()
                .filter(user ->
                        "EMPLOYEE".equalsIgnoreCase(user.getRole()))
                .map(this::convert)
                .collect(Collectors.toList());
    }

    // Assign multiple roles
    @Transactional
    public EmployeeResponse assignRoles(
            Long employeeId,
            Set<Long> roleIds,
            String adminEmail) {

        checkSuperAdmin(adminEmail);

        User employee = getEmployee(employeeId);

        Set<Role> roles = resolveEnabledRoles(roleIds);

        employee.setAssignedRoles(roles);

        return convert(userRepository.save(employee));
    }

    // Enable or disable employee
    @Transactional
    public EmployeeResponse updateEmployeeStatus(
            Long employeeId,
            Boolean enabled,
            String adminEmail) {

        checkSuperAdmin(adminEmail);

        if (enabled == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enabled status is required"
            );
        }

        User employee = getEmployee(employeeId);

        employee.setEnabled(enabled);

        return convert(userRepository.save(employee));
    }

    // Find employee
    private User getEmployee(Long employeeId) {

        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employee not found"
                ));

        if (!"EMPLOYEE".equalsIgnoreCase(employee.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected account is not a system employee"
            );
        }

        return employee;
    }

    // Permanently delete employee
    @Transactional
    public void deleteEmployee(
            Long employeeId,
            String adminEmail) {

        checkSuperAdmin(adminEmail);

        User employee = getEmployee(employeeId);

        userRepository.delete(employee);
    }

    // Resolve and validate selected roles
    private Set<Role> resolveEnabledRoles(Set<Long> roleIds) {

        if (roleIds == null || roleIds.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "At least one role must be assigned"
            );
        }

        Set<Role> roles = new HashSet<>();

        for (Long roleId : roleIds) {

            if (roleId == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid role ID"
                );
            }

            Role role = roleRepository.findById(roleId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Role not found: " + roleId
                    ));

            if (!Boolean.TRUE.equals(role.getEnabled())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Role is disabled: " + role.getName()
                );
            }

            roles.add(role);
        }

        return roles;
    }

    // Convert entity to response
    private EmployeeResponse convert(User user) {

        Set<Role> roles = user.getAssignedRoles() == null
                ? Set.of()
                : user.getAssignedRoles();

        Set<Long> roleIds = roles.stream()
                .map(Role::getId)
                .collect(Collectors.toSet());

        Set<String> roleNames = roles.stream()
                .map(Role::getName)
                .collect(Collectors.toSet());

        Set<String> permissions = roles.stream()
                .filter(role -> Boolean.TRUE.equals(role.getEnabled()))
                .flatMap(role -> role.getPermissions().stream())
                .map(permission ->
                        permission.getModuleCode()
                                + "_"
                                + permission.getActionCode()
                )
                .collect(Collectors.toSet());

        return new EmployeeResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                roleIds,
                roleNames,
                user.getEnabled(),
                user.getCreatedAt(),
                permissions
        );
    }
}
