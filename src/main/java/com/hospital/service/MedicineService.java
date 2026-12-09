package com.hospital.service;

import com.hospital.entity.Medicine;
import com.hospital.repository.MedicineRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;

    public MedicineService(MedicineRepository medicineRepository) {
        this.medicineRepository = medicineRepository;
    }

    public Medicine saveMedicine(Medicine medicine) {
        return medicineRepository.save(medicine);
    }

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    public Medicine getMedicineById(Long id) {
        return medicineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Medicine not found with ID: " + id));
    }

    public Medicine updateMedicine(Long id, Medicine updated) {
        Medicine existing = getMedicineById(id);

        existing.setMedicineName(updated.getMedicineName());
        existing.setCategory(updated.getCategory());
        existing.setManufacturer(updated.getManufacturer());
        existing.setBatchNumber(updated.getBatchNumber());
        existing.setQuantity(updated.getQuantity());
        existing.setUnitPrice(updated.getUnitPrice());
        existing.setExpiryDate(updated.getExpiryDate());
        existing.setStatus(updated.getStatus());

        return medicineRepository.save(existing);
    }

    public void deleteMedicine(Long id) {
        medicineRepository.delete(getMedicineById(id));
    }
}