package com.hospital.service;

import com.hospital.entity.Payment;
import com.hospital.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public Payment savePayment(Payment payment) {
        return paymentRepository.save(payment);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Payment not found with ID: " + id));
    }

    public Payment updatePayment(Long id, Payment updated) {
        Payment existing = getPaymentById(id);

        existing.setAmount(updated.getAmount());
        existing.setPaymentMethod(updated.getPaymentMethod());
        existing.setTransactionReference(updated.getTransactionReference());
        existing.setPaymentDate(updated.getPaymentDate());
        existing.setStatus(updated.getStatus());
        existing.setBill(updated.getBill());

        return paymentRepository.save(existing);
    }

    public void deletePayment(Long id) {
        paymentRepository.delete(getPaymentById(id));
    }
}