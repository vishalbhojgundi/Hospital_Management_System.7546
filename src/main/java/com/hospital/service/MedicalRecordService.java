
package com.hospital.service;

import com.hospital.dto.MedicalRecordRequest;
import com.hospital.dto.MedicalRecordResponse;
import com.hospital.entity.MedicalRecord;
import com.hospital.entity.Patient;
import com.hospital.entity.Doctor;
import com.hospital.repository.MedicalRecordRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class MedicalRecordService {

    private final MedicalRecordRepository recordRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public MedicalRecordService(
            MedicalRecordRepository recordRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository) {
        this.recordRepository = recordRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    public MedicalRecordResponse create(MedicalRecordRequest request) {
        MedicalRecord record = new MedicalRecord();
        applyRequest(record, request);
        return toResponse(recordRepository.save(record));
    }

    @Transactional(readOnly = true)
    public List<MedicalRecordResponse> getAll() {
        return recordRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MedicalRecordResponse getById(Long id) {
        return toResponse(findRecord(id));
    }

    public MedicalRecordResponse update(Long id, MedicalRecordRequest request) {
        MedicalRecord record = findRecord(id);
        applyRequest(record, request);
        return toResponse(recordRepository.save(record));
    }

    public void delete(Long id) {
        recordRepository.delete(findRecord(id));
    }

    private MedicalRecord findRecord(Long id) {
        return recordRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Medical record not found: " + id));
    }

    private void applyRequest(
            MedicalRecord record, MedicalRecordRequest request) {

        if (request.getPatientId() == null) {
            throw new IllegalArgumentException("Patient is required");
        }

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Patient not found"));

        record.setPatient(patient);

        if (request.getDoctorId() != null) {
            Doctor doctor = doctorRepository.findById(request.getDoctorId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Doctor not found"));
            record.setDoctor(doctor);
        } else {
            record.setDoctor(null);
        }

        record.setDiagnosis(request.getDiagnosis());
        record.setTreatment(request.getTreatment());
        record.setPrescription(request.getPrescription());
        record.setNotes(request.getNotes());
        record.setRecordDate(
                request.getRecordDate() != null
                        ? request.getRecordDate()
                        : LocalDate.now()
        );
    }

    private MedicalRecordResponse toResponse(MedicalRecord record) {
        MedicalRecordResponse response = new MedicalRecordResponse();

        response.setId(record.getId());
        response.setPatientId(record.getPatient().getId());
        response.setPatientName(
                record.getPatient().getFirstName() + " "
                        + record.getPatient().getLastName());

        if (record.getDoctor() != null) {
            response.setDoctorId(record.getDoctor().getId());
            response.setDoctorName(
                    record.getDoctor().getFirstName() + " "
                            + record.getDoctor().getLastName());
        }

        response.setDiagnosis(record.getDiagnosis());
        response.setTreatment(record.getTreatment());
        response.setPrescription(record.getPrescription());
        response.setNotes(record.getNotes());
        response.setRecordDate(record.getRecordDate());

        return response;
    }
}
