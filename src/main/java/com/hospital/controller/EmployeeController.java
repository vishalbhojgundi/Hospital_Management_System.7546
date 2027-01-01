
package com.hospital.controller;

import com.hospital.dto.EmployeeRequest;
import com.hospital.dto.EmployeeResponse;
import com.hospital.service.EmployeeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // Create a system employee account
    @PostMapping
    public ResponseEntity<EmployeeResponse> createEmployee(
            @RequestBody EmployeeRequest request,
            Authentication authentication) {

        EmployeeResponse response = employeeService.createEmployee(
                request, authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all system employees
    @GetMapping
    public ResponseEntity<List<EmployeeResponse>> getAllEmployees(
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.getAllEmployees(authentication.getName()));
    }

    // Assign or change employee role
    @PutMapping("/{employeeId}/role/{roleId}")
    public ResponseEntity<EmployeeResponse> assignRole(
            @PathVariable Long employeeId,
            @PathVariable Long roleId,
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.assignRole(
                        employeeId, roleId, authentication.getName()));
    }

    // Enable or disable employee account
    @PatchMapping("/{employeeId}/status")
    public ResponseEntity<EmployeeResponse> updateStatus(
            @PathVariable Long employeeId,
            @RequestParam Boolean enabled,
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.updateEmployeeStatus(
                        employeeId, enabled, authentication.getName()));
    }
}
