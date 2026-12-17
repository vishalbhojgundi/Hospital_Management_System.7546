
package com.hospital.service;

import com.hospital.dto.PaymentRequest;
import com.hospital.dto.PaymentResponse;
import com.hospital.entity.Bill;
import com.hospital.entity.Payment;
import com.hospital.repository.BillRepository;
import com.hospital.repository.PaymentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BillRepository billRepository;

    private static final Set<String> ALLOWED_STATUSES =
            Set.of("PENDING", "PAID", "FAILED", "REFUNDED");

    public PaymentService(
            PaymentRepository paymentRepository,
            BillRepository billRepository) {
        this.paymentRepository = paymentRepository;
        this.billRepository = billRepository;
    }

    public PaymentResponse create(PaymentRequest request) {
        Payment payment = new Payment();
        applyRequest(payment, request);
        return toResponse(paymentRepository.save(payment));
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAll() {
        return paymentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PaymentResponse getById(Long id) {
        return toResponse(findPayment(id));
    }

    public PaymentResponse update(Long id, PaymentRequest request) {
        Payment payment = findPayment(id);

        // Reverse the previous successful payment first.
        if ("PAID".equals(payment.getStatus())) {
            updateBillAmount(
                    payment.getBill(),
                    payment.getAmount().negate());
        }

        applyRequest(payment, request);

        return toResponse(paymentRepository.save(payment));
    }

    public void delete(Long id) {
        Payment payment = findPayment(id);

        if ("PAID".equals(payment.getStatus())) {
            updateBillAmount(
                    payment.getBill(),
                    payment.getAmount().negate());
        }

        paymentRepository.delete(payment);
    }

    private Payment findPayment(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Payment not found with ID: " + id));
    }

    private void applyRequest(
            Payment payment, PaymentRequest request) {

        if (request.getAmount() == null ||
                request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Payment amount must be greater than zero.");
        }

        String status = request.getStatus() == null ||
                request.getStatus().isBlank()
                ? "PENDING"
                : request.getStatus().trim().toUpperCase();

        if (!ALLOWED_STATUSES.contains(status)) {
            throw new IllegalArgumentException(
                    "Invalid payment status.");
        }

        Bill bill = billRepository.findById(request.getBillId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Bill not found with ID: " + request.getBillId()));

        if ("PAID".equals(status)) {
            updateBillAmount(bill, request.getAmount());
        }

        payment.setBill(bill);
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setTransactionReference(
                request.getTransactionReference() == null ||
                        request.getTransactionReference().isBlank()
                        ? null
                        : request.getTransactionReference().trim());
        payment.setPaymentDate(
                request.getPaymentDate() != null
                        ? request.getPaymentDate()
                        : LocalDateTime.now());
        payment.setStatus(status);
    }

    private void updateBillAmount(Bill bill, BigDecimal difference) {

        BigDecimal total = bill.getTotalAmount();
        BigDecimal paid = bill.getPaidAmount() == null
                ? BigDecimal.ZERO
                : bill.getPaidAmount();

        BigDecimal updatedPaid = paid.add(difference);

        if (updatedPaid.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Payment adjustment would make paid amount negative.");
        }

        if (updatedPaid.compareTo(total) > 0) {
            throw new IllegalArgumentException(
                    "Payment exceeds the remaining bill balance.");
        }

        BigDecimal balance = total.subtract(updatedPaid);

        bill.setPaidAmount(updatedPaid);
        bill.setBalanceAmount(balance);

        if (balance.compareTo(BigDecimal.ZERO) == 0) {
            bill.setStatus("PAID");
        } else if (updatedPaid.compareTo(BigDecimal.ZERO) > 0) {
            bill.setStatus("PARTIALLY_PAID");
        } else {
            bill.setStatus("UNPAID");
        }

        billRepository.save(bill);
    }

    private PaymentResponse toResponse(Payment payment) {
        PaymentResponse response = new PaymentResponse();

        response.setId(payment.getId());
        response.setBillId(payment.getBill().getId());
        response.setBillNumber(payment.getBill().getBillNumber());
        response.setPatientName(
                payment.getBill().getPatient().getFirstName() + " " +
                        payment.getBill().getPatient().getLastName());
        response.setAmount(payment.getAmount());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setTransactionReference(
                payment.getTransactionReference());
        response.setPaymentDate(payment.getPaymentDate());
        response.setStatus(payment.getStatus());

        return response;
    }
}
