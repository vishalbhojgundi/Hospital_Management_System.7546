
package com.hospital.controller;

import com.hospital.dto.EmployeeRequest;
import com.hospital.dto.EmployeeResponse;
import com.hospital.service.EmployeeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // Create employee
    @PostMapping
    public ResponseEntity<EmployeeResponse> createEmployee(
            @RequestBody EmployeeRequest request,
            Authentication authentication) {

        EmployeeResponse response = employeeService.createEmployee(
                request,
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all employees
    @GetMapping
    public ResponseEntity<List<EmployeeResponse>> getAllEmployees(
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.getAllEmployees(authentication.getName())
        );
    }

    // Assign multiple roles
    @PutMapping("/{employeeId}/roles")
    public ResponseEntity<EmployeeResponse> assignRoles(
            @PathVariable Long employeeId,
            @RequestBody Set<Long> roleIds,
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.assignRoles(
                        employeeId,
                        roleIds,
                        authentication.getName()
                )
        );
    }

    // Enable or disable employee
    @PatchMapping("/{employeeId}/status")
    public ResponseEntity<EmployeeResponse> updateStatus(
            @PathVariable Long employeeId,
            @RequestParam Boolean enabled,
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.updateEmployeeStatus(
                        employeeId,
                        enabled,
                        authentication.getName()
                )
        );
    }

    // Permanently delete employee
    @DeleteMapping("/{employeeId}")
    public ResponseEntity<Void> deleteEmployee(
            @PathVariable Long employeeId,
            Authentication authentication) {

        employeeService.deleteEmployee(
                employeeId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }
}
