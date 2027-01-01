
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
            "DASHBOARD", "PATIENTS", "DOCTORS", "APPOINTMENTS",
            "ADMISSIONS", "MEDICAL_RECORDS", "BILLING", "PAYMENTS",
            "LABORATORY", "ROOMS", "STAFF"
    );

    private static final Set<String> ACTIONS = Set.of(
            "VIEW", "ADD", "EDIT", "DELETE"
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

    private void checkAdmin(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"));

        if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Super Admin can manage roles"
            );
        }
    }

    @Transactional
    public RoleResponse createRole(RoleRequest request, String email) {

        checkAdmin(email);

        String name = validateName(request.getName());

        if (roleRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Role already exists");
        }

        Role role = new Role();
        role.setName(name);
        role.setDescription(request.getDescription());
        role.setEnabled(true);
        role.setPermissions(resolvePermissions(request.getPermissions()));

        return convert(roleRepository.save(role));
    }

    @Transactional(readOnly = true)
    public List<RoleResponse> getAllRoles(String email) {

        checkAdmin(email);

        return roleRepository.findAll()
                .stream()
                .map(this::convert)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RoleResponse getRoleById(Long id, String email) {

        checkAdmin(email);

        return convert(findRole(id));
    }

    @Transactional
    public RoleResponse updateRole(
            Long id, RoleRequest request, String email) {

        checkAdmin(email);

        Role role = findRole(id);
        String name = validateName(request.getName());

        roleRepository.findByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Role name already exists");
                });

        role.setName(name);
        role.setDescription(request.getDescription());
        role.setPermissions(resolvePermissions(request.getPermissions()));

        return convert(roleRepository.save(role));
    }

    @Transactional
    public void deleteRole(Long id, String email) {

        checkAdmin(email);

        Role role = findRole(id);
        roleRepository.delete(role);
    }

    private Role findRole(Long id) {

        return roleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Role not found"));
    }

    private String validateName(String name) {

        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Role name is required");
        }

        String value = name.trim();

        if (value.equalsIgnoreCase("ADMIN")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "ADMIN is reserved for the Super Admin"
            );
        }

        if (value.length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Role name is too long");
        }

        return value;
    }

    private Set<Permission> resolvePermissions(Set<String> codes) {

        Set<Permission> result = new HashSet<>();

        if (codes == null) {
            return result;
        }

        for (String code : codes) {

            if (code == null || code.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid permission");
            }

            String[] parts = code.trim()
                    .toUpperCase(Locale.ROOT).split("_");

            if (parts.length != 2 ||
                    !MODULES.contains(parts[0]) ||
                    !ACTIONS.contains(parts[1])) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid permission: " + code
                );
            }

            Permission permission =
                    permissionRepository
                            .findByModuleCodeAndActionCode(parts[0], parts[1])
                            .orElseGet(() -> permissionRepository.save(
                                    new Permission(parts[0], parts[1])
                            ));

            result.add(permission);
        }

        return result;
    }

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
