
package com.hospital.controller;

import com.hospital.entity.Doctor;
import com.hospital.service.DoctorService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@CrossOrigin(origins = "http://localhost:5173")
public class DoctorController {

    private final DoctorService doctorService;

    public DoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    // Get all doctors
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('DOCTORS_VIEW')")
    public ResponseEntity<List<Doctor>> getAllDoctors() {

        List<Doctor> doctors = doctorService.getAllDoctors();

        return ResponseEntity.ok(doctors);
    }

    // Get doctor by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('DOCTORS_VIEW')")
    public ResponseEntity<Doctor> getDoctorById(@PathVariable Long id) {

        Doctor doctor = doctorService.getDoctorById(id);

        return ResponseEntity.ok(doctor);
    }

    // Add a new doctor
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('DOCTORS_ADD')")
    public ResponseEntity<Doctor> addDoctor(@RequestBody Doctor doctor) {

        Doctor savedDoctor = doctorService.addDoctor(doctor);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedDoctor);
    }

    // Update doctor
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('DOCTORS_EDIT')")
    public ResponseEntity<Doctor> updateDoctor(
            @PathVariable Long id,
            @RequestBody Doctor doctor) {

        Doctor updatedDoctor = doctorService.updateDoctor(id, doctor);

        return ResponseEntity.ok(updatedDoctor);
    }

    // Delete doctor
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('DOCTORS_DELETE')")
    public ResponseEntity<String> deleteDoctor(@PathVariable Long id) {

        doctorService.deleteDoctor(id);

        return ResponseEntity.ok("Doctor deleted successfully");
    }
}
