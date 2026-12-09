package com.hospital.service;

import com.hospital.entity.MedicalRecord;
import com.hospital.repository.MedicalRecordRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MedicalRecordService {

    private final MedicalRecordRepository medicalRecordRepository;

    public MedicalRecordService(
            MedicalRecordRepository medicalRecordRepository) {
        this.medicalRecordRepository = medicalRecordRepository;
    }

    public MedicalRecord saveMedicalRecord(MedicalRecord record) {
        return medicalRecordRepository.save(record);
    }

    public List<MedicalRecord> getAllMedicalRecords() {
        return medicalRecordRepository.findAll();
    }

    public MedicalRecord getMedicalRecordById(Long id) {
        return medicalRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Medical record not found with ID: " + id));
    }

    public MedicalRecord updateMedicalRecord(
            Long id, MedicalRecord updated) {

        MedicalRecord existing = getMedicalRecordById(id);

        existing.setDiagnosis(updated.getDiagnosis());
        existing.setTreatment(updated.getTreatment());
        existing.setPrescription(updated.getPrescription());
        existing.setNotes(updated.getNotes());
        existing.setRecordDate(updated.getRecordDate());
        existing.setPatient(updated.getPatient());
        existing.setDoctor(updated.getDoctor());

        return medicalRecordRepository.save(existing);
    }

    public void deleteMedicalRecord(Long id) {
        medicalRecordRepository.delete(getMedicalRecordById(id));
    }
}