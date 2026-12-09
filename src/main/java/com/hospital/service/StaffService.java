package com.hospital.service;

import com.hospital.entity.Staff;
import com.hospital.repository.StaffRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StaffService {

    private final StaffRepository staffRepository;

    public StaffService(StaffRepository staffRepository) {
        this.staffRepository = staffRepository;
    }

    public Staff saveStaff(Staff staff) {
        return staffRepository.save(staff);
    }

    public List<Staff> getAllStaff() {
        return staffRepository.findAll();
    }

    public Staff getStaffById(Long id) {
        return staffRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Staff not found with ID: " + id));
    }

    public Staff updateStaff(Long id, Staff updated) {
        Staff existing = getStaffById(id);

        existing.setFirstName(updated.getFirstName());
        existing.setLastName(updated.getLastName());
        existing.setDesignation(updated.getDesignation());
        existing.setDepartment(updated.getDepartment());
        existing.setPhone(updated.getPhone());
        existing.setEmail(updated.getEmail());
        existing.setJoiningDate(updated.getJoiningDate());
        existing.setSalary(updated.getSalary());
        existing.setEmploymentStatus(updated.getEmploymentStatus());

        return staffRepository.save(existing);
    }

    public void deleteStaff(Long id) {
        staffRepository.delete(getStaffById(id));
    }
}