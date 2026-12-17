
package com.hospital.service;

import com.hospital.dto.StaffRequest;
import com.hospital.entity.Staff;
import com.hospital.repository.StaffRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class StaffService {

    private final StaffRepository staffRepository;

    public StaffService(StaffRepository staffRepository) {
        this.staffRepository = staffRepository;
    }

    public Staff saveStaff(StaffRequest request) {

        validateStaff(request);

        String email = normalizeEmail(request.getEmail());

        if (email != null && staffRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Email already exists: " + email);
        }

        Staff staff = new Staff();
        applyRequest(staff, request);

        return staffRepository.save(staff);
    }

    @Transactional(readOnly = true)
    public List<Staff> getAllStaff() {
        return staffRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Staff getStaffById(Long id) {
        return staffRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Staff not found with ID: " + id));
    }

    public Staff updateStaff(Long id, StaffRequest request) {

        validateStaff(request);

        Staff existing = getStaffById(id);

        String email = normalizeEmail(request.getEmail());

        if (email != null &&
                staffRepository.existsByEmailAndIdNot(email, id)) {
            throw new IllegalArgumentException(
                    "Email already belongs to another staff member");
        }

        applyRequest(existing, request);

        return staffRepository.save(existing);
    }

    public void deleteStaff(Long id) {
        staffRepository.delete(getStaffById(id));
    }

    private void validateStaff(StaffRequest request) {

        if (request.getSalary() != null &&
                request.getSalary().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Salary cannot be negative");
        }

        String status = request.getEmploymentStatus();

        if (status != null && !status.isBlank()) {
            status = status.trim().toUpperCase();

            if (!List.of("ACTIVE", "INACTIVE", "ON_LEAVE").contains(status)) {
                throw new IllegalArgumentException(
                        "Employment status must be ACTIVE, INACTIVE or ON_LEAVE");
            }
        }
    }

    private void applyRequest(Staff staff, StaffRequest request) {

        staff.setFirstName(request.getFirstName().trim());
        staff.setLastName(request.getLastName().trim());
        staff.setDesignation(request.getDesignation());
        staff.setDepartment(request.getDepartment());
        staff.setPhone(request.getPhone());
        staff.setEmail(normalizeEmail(request.getEmail()));
        staff.setJoiningDate(request.getJoiningDate());
        staff.setSalary(request.getSalary());

        String status = request.getEmploymentStatus();

        staff.setEmploymentStatus(
                status == null || status.isBlank()
                        ? "ACTIVE"
                        : status.trim().toUpperCase()
        );
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim().toLowerCase();
    }
}
