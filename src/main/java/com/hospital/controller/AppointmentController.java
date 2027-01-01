
package com.hospital.controller;

import com.hospital.dto.AppointmentRequest;
import com.hospital.dto.AppointmentResponse;
import com.hospital.dto.DoctorAppointmentApprovalView;
import com.hospital.dto.DoctorAppointmentDecisionRequest;
import com.hospital.service.AppointmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    // Public doctor link: secure, single-use token is the authorization.
    @GetMapping("/approval/{token}")
    public ResponseEntity<DoctorAppointmentApprovalView> getDoctorApproval(
            @PathVariable String token) {

        return ResponseEntity.ok(
                appointmentService.getDoctorApprovalView(token));
    }

    // Public doctor decision through secure approval token
    @PostMapping("/approval/{token}")
    public ResponseEntity<DoctorAppointmentApprovalView> decideDoctorApproval(
            @PathVariable String token,
            @Valid @RequestBody DoctorAppointmentDecisionRequest request) {

        return ResponseEntity.ok(
                appointmentService.decideAppointment(
                        token, request.getDecision()));
    }

    // Create appointment
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('APPOINTMENTS_ADD')")
    public ResponseEntity<AppointmentResponse> saveAppointment(
            @Valid @RequestBody AppointmentRequest request) {

        AppointmentResponse response =
                appointmentService.saveAppointment(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all appointments
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('APPOINTMENTS_VIEW')")
    public ResponseEntity<List<AppointmentResponse>> getAllAppointments() {

        return ResponseEntity.ok(
                appointmentService.getAllAppointments());
    }

    // Get appointment by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('APPOINTMENTS_VIEW')")
    public ResponseEntity<AppointmentResponse> getAppointmentById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                appointmentService.getAppointmentById(id));
    }

    // Update appointment
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('APPOINTMENTS_EDIT')")
    public ResponseEntity<AppointmentResponse> updateAppointment(
            @PathVariable Long id,
            @Valid @RequestBody AppointmentRequest request) {

        return ResponseEntity.ok(
                appointmentService.updateAppointment(id, request));
    }

    // Delete appointment
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('APPOINTMENTS_DELETE')")
    public ResponseEntity<Void> deleteAppointment(
            @PathVariable Long id) {

        appointmentService.deleteAppointment(id);

        return ResponseEntity.noContent().build();
    }
}
