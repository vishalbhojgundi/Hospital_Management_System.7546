
package com.hospital.service;

import com.hospital.dto.BillRequest;
import com.hospital.dto.BillResponse;
import com.hospital.entity.Bill;
import com.hospital.entity.Patient;
import com.hospital.repository.BillRepository;
import com.hospital.repository.PatientRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class BillingService {

    private final BillRepository billRepository;
    private final PatientRepository patientRepository;

    public BillingService(
            BillRepository billRepository,
            PatientRepository patientRepository) {
        this.billRepository = billRepository;
        this.patientRepository = patientRepository;
    }

    public BillResponse create(BillRequest request) {
        Bill bill = new Bill();
        applyRequest(bill, request);
        return toResponse(billRepository.save(bill));
    }

    @Transactional(readOnly = true)
    public List<BillResponse> getAll() {
        return billRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BillResponse getById(Long id) {
        return toResponse(findBill(id));
    }

    public BillResponse update(Long id, BillRequest request) {
        Bill bill = findBill(id);
        applyRequest(bill, request);
        return toResponse(billRepository.save(bill));
    }

    public void delete(Long id) {
        Bill bill = findBill(id);

        if (bill.getPayments() != null && !bill.getPayments().isEmpty()) {
            throw new IllegalArgumentException(
                    "This bill has payment records and cannot be deleted.");
        }

        billRepository.delete(bill);
    }

    private Bill findBill(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Bill not found with ID: " + id));
    }

    private void applyRequest(Bill bill, BillRequest request) {

        if (request.getTotalAmount() == null ||
                request.getPaidAmount() == null) {
            throw new IllegalArgumentException(
                    "Total amount and paid amount are required.");
        }

        if (request.getTotalAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Total amount must be greater than zero.");
        }

        if (request.getPaidAmount().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Paid amount cannot be negative.");
        }

        if (request.getPaidAmount().compareTo(
                request.getTotalAmount()) > 0) {
            throw new IllegalArgumentException(
                    "Paid amount cannot exceed total amount.");
        }

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Patient not found with ID: " +
                                request.getPatientId()));

        String billNumber = request.getBillNumber().trim();

        boolean duplicate = bill.getId() == null
                ? billRepository.existsByBillNumber(billNumber)
                : billRepository.existsByBillNumberAndIdNot(
                billNumber, bill.getId());

        if (duplicate) {
            throw new IllegalArgumentException(
                    "Bill number already exists.");
        }

        bill.setPatient(patient);
        bill.setBillNumber(billNumber);
        bill.setTotalAmount(request.getTotalAmount());
        bill.setPaidAmount(request.getPaidAmount());
        bill.setBalanceAmount(
                request.getTotalAmount().subtract(request.getPaidAmount()));
        bill.setBillDate(
                request.getBillDate() != null
                        ? request.getBillDate()
                        : LocalDate.now());

        if (bill.getBalanceAmount().compareTo(BigDecimal.ZERO) == 0) {
            bill.setStatus("PAID");
        } else if (bill.getPaidAmount().compareTo(BigDecimal.ZERO) > 0) {
            bill.setStatus("PARTIALLY_PAID");
        } else {
            bill.setStatus("UNPAID");
        }
    }

    private BillResponse toResponse(Bill bill) {
        BillResponse response = new BillResponse();

        response.setId(bill.getId());
        response.setPatientId(bill.getPatient().getId());
        response.setPatientName(
                bill.getPatient().getFirstName() + " " +
                        bill.getPatient().getLastName());
        response.setBillNumber(bill.getBillNumber());
        response.setTotalAmount(bill.getTotalAmount());
        response.setPaidAmount(bill.getPaidAmount());
        response.setBalanceAmount(bill.getBalanceAmount());
        response.setBillDate(bill.getBillDate());
        response.setStatus(bill.getStatus());

        return response;
    }
}
