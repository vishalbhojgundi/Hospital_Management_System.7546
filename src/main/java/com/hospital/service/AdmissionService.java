package com.hospital.service;

import com.hospital.dto.AdmissionRequest;
import com.hospital.dto.AdmissionResponse;
import com.hospital.entity.Admission;
import com.hospital.entity.Patient;
import com.hospital.entity.Room;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AdmissionRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final PatientRepository patientRepository;
    private final RoomRepository roomRepository;

    public AdmissionService(
            AdmissionRepository admissionRepository,
            PatientRepository patientRepository,
            RoomRepository roomRepository) {

        this.admissionRepository = admissionRepository;
        this.patientRepository = patientRepository;
        this.roomRepository = roomRepository;
    }

    @Transactional
    public AdmissionResponse saveAdmission(AdmissionRequest request) {

        validateDates(request);

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Patient not found with ID: " + request.getPatientId()));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Room not found with ID: " + request.getRoomId()));

        Admission admission = new Admission();

        admission.setPatient(patient);
        admission.setRoom(room);
        admission.setAdmissionDate(request.getAdmissionDate());
        admission.setDischargeDate(request.getDischargeDate());
        admission.setReason(request.getReason());
        admission.setStatus(normalizeStatus(request.getStatus()));

        return toResponse(admissionRepository.save(admission));
    }

    @Transactional(readOnly = true)
    public List<AdmissionResponse> getAllAdmissions() {

        return admissionRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdmissionResponse getAdmissionById(Long id) {

        Admission admission = findAdmission(id);
        return toResponse(admission);
    }

    @Transactional
    public AdmissionResponse updateAdmission(
            Long id, AdmissionRequest request) {

        validateDates(request);

        Admission existing = findAdmission(id);

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Patient not found with ID: " + request.getPatientId()));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Room not found with ID: " + request.getRoomId()));

        existing.setPatient(patient);
        existing.setRoom(room);
        existing.setAdmissionDate(request.getAdmissionDate());
        existing.setDischargeDate(request.getDischargeDate());
        existing.setReason(request.getReason());
        existing.setStatus(normalizeStatus(request.getStatus()));

        return toResponse(admissionRepository.save(existing));
    }

    @Transactional
    public void deleteAdmission(Long id) {
        admissionRepository.delete(findAdmission(id));
    }

    private Admission findAdmission(Long id) {
        return admissionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Admission not found with ID: " + id));
    }

    private void validateDates(AdmissionRequest request) {

        if (request.getAdmissionDate() == null) {
            throw new IllegalArgumentException("Admission date is required.");
        }

        if (request.getDischargeDate() != null &&
                request.getDischargeDate()
                        .isBefore(request.getAdmissionDate().toLocalDate())) {

            throw new IllegalArgumentException(
                    "Discharge date cannot be before admission date.");
        }
    }

    private String normalizeStatus(String status) {

        if (status == null || status.isBlank()) {
            return "ADMITTED";
        }

        String normalized = status.trim().toUpperCase();

        if (!normalized.equals("ADMITTED") &&
                !normalized.equals("DISCHARGED")) {
            throw new IllegalArgumentException(
                    "Status must be ADMITTED or DISCHARGED.");
        }

        return normalized;
    }

    private AdmissionResponse toResponse(Admission admission) {

        Patient patient = admission.getPatient();
        Room room = admission.getRoom();

        String patientName =
                patient.getFirstName() + " " + patient.getLastName();

        return new AdmissionResponse(
                admission.getId(),
                patient.getId(),
                patientName,
                room.getId(),
                room.getRoomNumber(),
                room.getRoomType(),
                admission.getAdmissionDate(),
                admission.getDischargeDate(),
                admission.getReason(),
                admission.getStatus()
        );
    }
}