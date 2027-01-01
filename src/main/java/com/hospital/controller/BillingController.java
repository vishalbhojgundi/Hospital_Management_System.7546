
package com.hospital.controller;

import com.hospital.dto.BillRequest;
import com.hospital.dto.BillResponse;
import com.hospital.service.BillingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "http://localhost:5173")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('BILLING_ADD')")
    public ResponseEntity<BillResponse> create(
            @Valid @RequestBody BillRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(billingService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('BILLING_VIEW')")
    public ResponseEntity<List<BillResponse>> getAll() {

        return ResponseEntity.ok(billingService.getAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('BILLING_VIEW')")
    public ResponseEntity<BillResponse> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(billingService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('BILLING_EDIT')")
    public ResponseEntity<BillResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody BillRequest request) {

        return ResponseEntity.ok(billingService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('BILLING_DELETE')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {

        billingService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
