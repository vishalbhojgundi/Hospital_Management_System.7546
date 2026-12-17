
package com.hospital.service;

import com.hospital.dto.LabTestRequest;
import com.hospital.dto.LabTestResponse;
import com.hospital.entity.Doctor;
import com.hospital.entity.LabTest;
import com.hospital.entity.Patient;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.LabTestRepository;
import com.hospital.repository.PatientRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class LabTestService {

    private final LabTestRepository labTestRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public LabTestService(
            LabTestRepository labTestRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository) {

        this.labTestRepository = labTestRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    public LabTestResponse createLabTest(LabTestRequest request) {

        LabTest test = new LabTest();
        applyRequest(test, request);

        return toResponse(labTestRepository.save(test));
    }

    @Transactional(readOnly = true)
    public List<LabTestResponse> getAllLabTests() {
        return labTestRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public LabTestResponse getLabTestById(Long id) {
        return toResponse(findLabTest(id));
    }

    public LabTestResponse updateLabTest(
            Long id, LabTestRequest request) {

        LabTest existing = findLabTest(id);
        applyRequest(existing, request);

        return toResponse(labTestRepository.save(existing));
    }

    public void deleteLabTest(Long id) {
        labTestRepository.delete(findLabTest(id));
    }

    private LabTest findLabTest(Long id) {
        return labTestRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Laboratory test not found with ID: " + id));
    }

    private void applyRequest(LabTest test, LabTestRequest request) {

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Patient not found"));

        Doctor doctor = null;

        if (request.getDoctorId() != null) {
            doctor = doctorRepository.findById(request.getDoctorId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Doctor not found"));
        }

        if (request.getTestCharge() != null &&
                request.getTestCharge().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Test charge cannot be negative");
        }

        LocalDate testDate = request.getTestDate() != null
                ? request.getTestDate() : LocalDate.now();

        if (request.getReportDate() != null &&
                request.getReportDate().isBefore(testDate)) {
            throw new IllegalArgumentException(
                    "Report date cannot be before test date");
        }

        String status = request.getStatus() == null ||
                request.getStatus().isBlank()
                ? "PENDING"
                : request.getStatus().trim().toUpperCase();

        if (!List.of("PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED")
                .contains(status)) {
            throw new IllegalArgumentException("Invalid laboratory test status");
        }

        test.setPatient(patient);
        test.setDoctor(doctor);
        test.setTestName(request.getTestName().trim());
        test.setTestDescription(request.getTestDescription());
        test.setResult(request.getResult());
        test.setTestCharge(request.getTestCharge());
        test.setTestDate(testDate);
        test.setReportDate(request.getReportDate());
        test.setStatus(status);
    }

    private LabTestResponse toResponse(LabTest test) {

        LabTestResponse response = new LabTestResponse();

        response.setId(test.getId());

        response.setPatientId(test.getPatient().getId());
        response.setPatientName(
                test.getPatient().getFirstName() + " " +
                        test.getPatient().getLastName());

        if (test.getDoctor() != null) {
            response.setDoctorId(test.getDoctor().getId());
            response.setDoctorName(
                    test.getDoctor().getFirstName() + " " +
                            test.getDoctor().getLastName());
        }

        response.setTestName(test.getTestName());
        response.setTestDescription(test.getTestDescription());
        response.setResult(test.getResult());
        response.setTestCharge(test.getTestCharge());
        response.setTestDate(test.getTestDate());
        response.setReportDate(test.getReportDate());
        response.setStatus(test.getStatus());

        return response;
    }
}
