package com.hospital.controller;

import com.hospital.dto.AdmissionRequest;
import com.hospital.dto.AdmissionResponse;
import com.hospital.service.AdmissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admissions")
@CrossOrigin(origins = "http://localhost:5173")
public class AdmissionController {

    private final AdmissionService admissionService;

    public AdmissionController(AdmissionService admissionService) {
        this.admissionService = admissionService;
    }

    @PostMapping
    public ResponseEntity<AdmissionResponse> createAdmission(
            @Valid @RequestBody AdmissionRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(admissionService.saveAdmission(request));
    }

    @GetMapping
    public ResponseEntity<List<AdmissionResponse>> getAllAdmissions() {

        return ResponseEntity.ok(admissionService.getAllAdmissions());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdmissionResponse> getAdmissionById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                admissionService.getAdmissionById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdmissionResponse> updateAdmission(
            @PathVariable Long id,
            @Valid @RequestBody AdmissionRequest request) {

        return ResponseEntity.ok(
                admissionService.updateAdmission(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAdmission(
            @PathVariable Long id) {

        admissionService.deleteAdmission(id);
        return ResponseEntity.noContent().build();
    }
}