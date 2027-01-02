
package com.hospital.service;

import com.hospital.dto.RoleRequest;
import com.hospital.dto.RoleResponse;
import com.hospital.entity.Permission;
import com.hospital.entity.Role;
import com.hospital.entity.User;

import com.hospital.repository.PermissionRepository;
import com.hospital.repository.RoleRepository;
import com.hospital.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class RoleService {

    private static final Set<String> MODULES = Set.of(
            "DASHBOARD",
            "PATIENTS",
            "DOCTORS",
            "APPOINTMENTS",
            "ADMISSIONS",
            "MEDICAL_RECORDS",
            "BILLING",
            "PAYMENTS",
            "LABORATORY",
            "ROOMS",
            "STAFF"
    );

    private static final Set<String> ACTIONS = Set.of(
            "VIEW",
            "ADD",
            "EDIT",
            "DELETE"
    );

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRepository userRepository;

    public RoleService(
            RoleRepository roleRepository,
            PermissionRepository permissionRepository,
            UserRepository userRepository) {

        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.userRepository = userRepository;
    }

    // Check Super Admin
    private void checkAdmin(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Super Admin can manage roles");
        }
    }

    // Create custom role
    @Transactional
    public RoleResponse createRole(
            RoleRequest request,
            String email) {

        checkAdmin(email);

        String name = validateName(request.getName());

        if (roleRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Role already exists");
        }

        Role role = new Role();

        role.setName(name);
        role.setDescription(request.getDescription());
        role.setEnabled(true);
        role.setPermissions(
                resolvePermissions(request.getPermissions()));

        return convert(roleRepository.save(role));
    }

    // Get all roles
    @Transactional(readOnly = true)
    public List<RoleResponse> getAllRoles(String email) {

        checkAdmin(email);

        return roleRepository.findAll()
                .stream()
                .map(this::convert)
                .collect(Collectors.toList());
    }

    // Get role by ID
    @Transactional(readOnly = true)
    public RoleResponse getRoleById(Long id, String email) {

        checkAdmin(email);

        return convert(findRole(id));
    }

    // Update role
    @Transactional
    public RoleResponse updateRole(
            Long id,
            RoleRequest request,
            String email) {

        checkAdmin(email);

        Role role = findRole(id);

        String name = validateName(request.getName());

        roleRepository.findByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Role name already exists");
                });

        role.setName(name);
        role.setDescription(request.getDescription());
        role.setPermissions(
                resolvePermissions(request.getPermissions()));

        return convert(roleRepository.save(role));
    }

    // Delete role
    @Transactional
    public void deleteRole(Long id, String email) {

        checkAdmin(email);

        Role role = findRole(id);

        boolean roleAssigned = userRepository.findAll()
                .stream()
                .anyMatch(user ->
                        user.getAssignedRoles() != null &&
                                user.getAssignedRoles().stream()
                                        .anyMatch(assignedRole ->
                                                assignedRole.getId().equals(id))
                );

        if (roleAssigned) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this role because employees are assigned to it");
        }

        roleRepository.delete(role);
    }
    // Find role
    private Role findRole(Long id) {

        return roleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Role not found"));
    }

    // Validate role name
    private String validateName(String name) {

        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Role name is required");
        }

        String value = name.trim();

        if (value.equalsIgnoreCase("ADMIN")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "ADMIN is reserved for the Super Admin");
        }

        if (value.length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Role name is too long");
        }

        return value;
    }

    // Resolve permissions
    // Supports module names containing underscores,
    // such as MEDICAL_RECORDS_VIEW.
    private Set<Permission> resolvePermissions(Set<String> codes) {

        Set<Permission> result = new HashSet<>();

        if (codes == null) {
            return result;
        }

        for (String code : codes) {

            if (code == null || code.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid permission");
            }

            String normalized =
                    code.trim().toUpperCase(Locale.ROOT);

            int separator = normalized.lastIndexOf('_');

            if (separator <= 0 ||
                    separator == normalized.length() - 1) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid permission: " + code);
            }

            String module =
                    normalized.substring(0, separator);

            String action =
                    normalized.substring(separator + 1);

            if (!MODULES.contains(module) ||
                    !ACTIONS.contains(action)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid permission: " + code);
            }

            Permission permission = permissionRepository
                    .findByModuleCodeAndActionCode(module, action)
                    .orElseGet(() -> permissionRepository.save(
                            new Permission(module, action)));

            result.add(permission);
        }

        return result;
    }

    // Convert entity to response
    private RoleResponse convert(Role role) {

        Set<String> permissions = role.getPermissions()
                .stream()
                .map(p -> p.getModuleCode() + "_" + p.getActionCode())
                .collect(Collectors.toSet());

        return new RoleResponse(
                role.getId(),
                role.getName(),
                role.getDescription(),
                role.getEnabled(),
                permissions
        );
    }
}
