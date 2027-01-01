
package com.hospital.controller;

import com.hospital.dto.LabTestRequest;
import com.hospital.dto.LabTestResponse;
import com.hospital.service.LabTestService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lab-tests")
@CrossOrigin(origins = "http://localhost:5173")
public class LabTestController {

    private final LabTestService labTestService;

    public LabTestController(LabTestService labTestService) {
        this.labTestService = labTestService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('LABORATORY_ADD')")
    public ResponseEntity<LabTestResponse> createLabTest(
            @Valid @RequestBody LabTestRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(labTestService.createLabTest(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('LABORATORY_VIEW')")
    public ResponseEntity<List<LabTestResponse>> getAllLabTests() {

        return ResponseEntity.ok(labTestService.getAllLabTests());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('LABORATORY_VIEW')")
    public ResponseEntity<LabTestResponse> getLabTestById(
            @PathVariable Long id) {

        return ResponseEntity.ok(labTestService.getLabTestById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('LABORATORY_EDIT')")
    public ResponseEntity<LabTestResponse> updateLabTest(
            @PathVariable Long id,
            @Valid @RequestBody LabTestRequest request) {

        return ResponseEntity.ok(
                labTestService.updateLabTest(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('LABORATORY_DELETE')")
    public ResponseEntity<Void> deleteLabTest(@PathVariable Long id) {

        labTestService.deleteLabTest(id);
        return ResponseEntity.noContent().build();
    }
}
