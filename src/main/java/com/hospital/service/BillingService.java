package com.hospital.service;

import com.hospital.entity.Bill;
import com.hospital.repository.BillRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BillingService {

    private final BillRepository billRepository;

    public BillingService(BillRepository billRepository) {
        this.billRepository = billRepository;
    }

    public Bill saveBill(Bill bill) {
        return billRepository.save(bill);
    }

    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    public Bill getBillById(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Bill not found with ID: " + id));
    }

    public Bill updateBill(Long id, Bill updated) {
        Bill existing = getBillById(id);

        existing.setBillNumber(updated.getBillNumber());
        existing.setTotalAmount(updated.getTotalAmount());
        existing.setPaidAmount(updated.getPaidAmount());
        existing.setBalanceAmount(updated.getBalanceAmount());
        existing.setBillDate(updated.getBillDate());
        existing.setStatus(updated.getStatus());
        existing.setPatient(updated.getPatient());

        return billRepository.save(existing);
    }

    public void deleteBill(Long id) {
        billRepository.delete(getBillById(id));
    }
}