package com.hospital.service;

import com.hospital.entity.Admission;
import com.hospital.repository.AdmissionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;

    public AdmissionService(AdmissionRepository admissionRepository) {
        this.admissionRepository = admissionRepository;
    }

    public Admission saveAdmission(Admission admission) {
        return admissionRepository.save(admission);
    }

    public List<Admission> getAllAdmissions() {
        return admissionRepository.findAll();
    }

    public Admission getAdmissionById(Long id) {
        return admissionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Admission not found with ID: " + id));
    }

    public Admission updateAdmission(Long id, Admission updatedAdmission) {
        Admission existing = getAdmissionById(id);

        existing.setAdmissionDate(updatedAdmission.getAdmissionDate());
        existing.setDischargeDate(updatedAdmission.getDischargeDate());
        existing.setReason(updatedAdmission.getReason());
        existing.setStatus(updatedAdmission.getStatus());
        existing.setPatient(updatedAdmission.getPatient());
        existing.setRoom(updatedAdmission.getRoom());

        return admissionRepository.save(existing);
    }

    public void deleteAdmission(Long id) {
        admissionRepository.delete(getAdmissionById(id));
    }
}