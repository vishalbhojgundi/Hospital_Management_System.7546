
package com.hospital.controller;

import com.hospital.dto.StaffRequest;
import com.hospital.entity.Staff;
import com.hospital.service.StaffService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/staff")
@CrossOrigin(origins = "http://localhost:5173")
public class StaffController {

    private final StaffService staffService;

    public StaffController(StaffService staffService) {
        this.staffService = staffService;
    }

    // Add clinical staff record
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('STAFF_ADD')")
    public ResponseEntity<Staff> saveStaff(
            @Valid @RequestBody StaffRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(staffService.saveStaff(request));
    }

    // Get all clinical staff
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('STAFF_VIEW')")
    public ResponseEntity<List<Staff>> getAllStaff() {

        return ResponseEntity.ok(staffService.getAllStaff());
    }

    // Get clinical staff by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('STAFF_VIEW')")
    public ResponseEntity<Staff> getStaffById(
            @PathVariable Long id) {

        return ResponseEntity.ok(staffService.getStaffById(id));
    }

    // Update clinical staff
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('STAFF_EDIT')")
    public ResponseEntity<Staff> updateStaff(
            @PathVariable Long id,
            @Valid @RequestBody StaffRequest request) {

        return ResponseEntity.ok(
                staffService.updateStaff(id, request));
    }

    // Delete clinical staff
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('STAFF_DELETE')")
    public ResponseEntity<Void> deleteStaff(
            @PathVariable Long id) {

        staffService.deleteStaff(id);
        return ResponseEntity.noContent().build();
    }
}
