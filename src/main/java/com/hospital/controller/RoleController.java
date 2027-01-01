
package com.hospital.controller;

import com.hospital.dto.RoleRequest;
import com.hospital.dto.RoleResponse;
import com.hospital.service.RoleService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/roles")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @PostMapping
    public ResponseEntity<RoleResponse> createRole(
            @Valid @RequestBody RoleRequest request,
            Authentication authentication) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(roleService.createRole(
                        request, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<RoleResponse>> getAllRoles(
            Authentication authentication) {

        return ResponseEntity.ok(
                roleService.getAllRoles(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoleResponse> getRoleById(
            @PathVariable Long id,
            Authentication authentication) {

        return ResponseEntity.ok(
                roleService.getRoleById(id, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RoleResponse> updateRole(
            @PathVariable Long id,
            @RequestBody RoleRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                roleService.updateRole(
                        id, request, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteRole(
            @PathVariable Long id,
            Authentication authentication) {

        roleService.deleteRole(id, authentication.getName());

        return ResponseEntity.ok(
                Map.of("message", "Role deleted successfully"));
    }
}
