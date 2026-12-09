package com.hospital.service;

import com.hospital.entity.LabTest;
import com.hospital.repository.LabTestRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LabTestService {

    private final LabTestRepository labTestRepository;

    public LabTestService(LabTestRepository labTestRepository) {
        this.labTestRepository = labTestRepository;
    }

    public LabTest saveLabTest(LabTest labTest) {
        return labTestRepository.save(labTest);
    }

    public List<LabTest> getAllLabTests() {
        return labTestRepository.findAll();
    }

    public LabTest getLabTestById(Long id) {
        return labTestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Lab test not found with ID: " + id));
    }

    public LabTest updateLabTest(Long id, LabTest updated) {
        LabTest existing = getLabTestById(id);

        existing.setTestName(updated.getTestName());
        existing.setTestDescription(updated.getTestDescription());
        existing.setResult(updated.getResult());
        existing.setTestCharge(updated.getTestCharge());
        existing.setTestDate(updated.getTestDate());
        existing.setReportDate(updated.getReportDate());
        existing.setStatus(updated.getStatus());
        existing.setPatient(updated.getPatient());
        existing.setDoctor(updated.getDoctor());

        return labTestRepository.save(existing);
    }

    public void deleteLabTest(Long id) {
        labTestRepository.delete(getLabTestById(id));
    }
}