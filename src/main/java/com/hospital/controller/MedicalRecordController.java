
package com.hospital.controller;

import com.hospital.dto.MedicalRecordRequest;
import com.hospital.dto.MedicalRecordResponse;
import com.hospital.service.MedicalRecordService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medical-records")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicalRecordController {

    private final MedicalRecordService medicalRecordService;

    public MedicalRecordController(MedicalRecordService medicalRecordService) {
        this.medicalRecordService = medicalRecordService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('MEDICAL_RECORDS_ADD')")
    public ResponseEntity<MedicalRecordResponse> create(
            @Valid @RequestBody MedicalRecordRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(medicalRecordService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('MEDICAL_RECORDS_VIEW')")
    public ResponseEntity<List<MedicalRecordResponse>> getAll() {

        return ResponseEntity.ok(medicalRecordService.getAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('MEDICAL_RECORDS_VIEW')")
    public ResponseEntity<MedicalRecordResponse> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(medicalRecordService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('MEDICAL_RECORDS_EDIT')")
    public ResponseEntity<MedicalRecordResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody MedicalRecordRequest request) {

        return ResponseEntity.ok(
                medicalRecordService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('MEDICAL_RECORDS_DELETE')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {

        medicalRecordService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
