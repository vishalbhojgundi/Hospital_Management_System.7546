
package com.hospital.service;

import com.hospital.dto.AdmissionRequest;
import com.hospital.dto.AdmissionResponse;
import com.hospital.entity.Admission;
import com.hospital.entity.Patient;
import com.hospital.entity.Room;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AdmissionRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.RoomRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hospital.entity.Bill;
import com.hospital.repository.BillRepository;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;

import java.util.List;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final PatientRepository patientRepository;
    private final RoomRepository roomRepository;
    private final BillRepository billRepository;

    public AdmissionService(
            AdmissionRepository admissionRepository,
            PatientRepository patientRepository,
            RoomRepository roomRepository,
            BillRepository billRepository) {

        this.admissionRepository = admissionRepository;
        this.patientRepository = patientRepository;
        this.roomRepository = roomRepository;
        this.billRepository = billRepository;
    }

    // CREATE ADMISSION
    @Transactional
    public AdmissionResponse saveAdmission(AdmissionRequest request) {

        validateDates(request);

        Patient patient = findPatient(request.getPatientId());
        Room room = findRoom(request.getRoomId());

        String status = normalizeStatus(request.getStatus());

        if (status.equals("ADMITTED")) {

            // Prevent multiple active admissions for one patient
            validatePatientHasNoOtherActiveAdmission(
                    patient.getId(), null
            );

            // Check room capacity
            validateRoomCapacity(room, null);
        }

        Admission admission = new Admission();

        admission.setPatient(patient);
        admission.setRoom(room);
        admission.setAdmissionDate(request.getAdmissionDate());
        admission.setDischargeDate(request.getDischargeDate());
        admission.setReason(request.getReason());
        admission.setStatus(status);

        Admission saved = admissionRepository.save(admission);

        synchronizeRoomAvailability(room);

        return toResponse(saved);
    }

    // GET ALL ADMISSIONS
    @Transactional(readOnly = true)
    public List<AdmissionResponse> getAllAdmissions() {

        return admissionRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET ADMISSION BY ID
    @Transactional(readOnly = true)
    public AdmissionResponse getAdmissionById(Long id) {

        return toResponse(findAdmission(id));
    }

    // UPDATE ADMISSION
    @Transactional
    public AdmissionResponse updateAdmission(
            Long id, AdmissionRequest request) {

        validateDates(request);

        Admission existing = findAdmission(id);
        String previousStatus = existing.getStatus();

        Room oldRoom = existing.getRoom();

        Patient patient = findPatient(request.getPatientId());
        Room newRoom = findRoom(request.getRoomId());

        String newStatus = normalizeStatus(request.getStatus());

        if (newStatus.equals("ADMITTED")) {

            // Exclude the current admission while checking for duplicates
            validatePatientHasNoOtherActiveAdmission(
                    patient.getId(), existing.getId()
            );

            validateRoomCapacity(newRoom, existing);
        }

        existing.setPatient(patient);
        existing.setRoom(newRoom);
        existing.setAdmissionDate(request.getAdmissionDate());
        existing.setDischargeDate(request.getDischargeDate());
        existing.setReason(request.getReason());
        existing.setStatus(newStatus);

        Admission updated = admissionRepository.save(existing);
        // Generate the final room bill only when patient is discharged
        if ("ADMITTED".equalsIgnoreCase(previousStatus)
                && "DISCHARGED".equalsIgnoreCase(newStatus)) {

            generateFinalRoomBill(updated);
        }

        if (!oldRoom.getId().equals(newRoom.getId())) {
            synchronizeRoomAvailability(oldRoom);
        }

        synchronizeRoomAvailability(newRoom);

        return toResponse(updated);
    }

    // DELETE ADMISSION
    @Transactional
    public void deleteAdmission(Long id) {

        Admission admission = findAdmission(id);

        Room room = admission.getRoom();

        admissionRepository.delete(admission);

        synchronizeRoomAvailability(room);
    }

    // FIND PATIENT
    private Patient findPatient(Long id) {

        return patientRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Patient not found with ID: " + id
                        )
                );
    }

    // FIND ROOM
    private Room findRoom(Long id) {

        return roomRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Room not found with ID: " + id
                        )
                );
    }

    // FIND ADMISSION
    private Admission findAdmission(Long id) {

        return admissionRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Admission not found with ID: " + id
                        )
                );
    }

    // CHECK PATIENT ACTIVE ADMISSION
    private void validatePatientHasNoOtherActiveAdmission(
            Long patientId, Long currentAdmissionId) {

        boolean alreadyAdmitted;

        if (currentAdmissionId == null) {

            alreadyAdmitted =
                    admissionRepository
                            .existsByPatient_IdAndStatusIgnoreCase(
                                    patientId,
                                    "ADMITTED"
                            );

        } else {

            alreadyAdmitted =
                    admissionRepository
                            .existsByPatient_IdAndStatusIgnoreCaseAndIdNot(
                                    patientId,
                                    "ADMITTED",
                                    currentAdmissionId
                            );
        }

        if (alreadyAdmitted) {

            throw new IllegalArgumentException(
                    "This patient already has an active admission. "
                            + "Please discharge the patient before creating "
                            + "another admission."
            );
        }
    }

    // CHECK ROOM CAPACITY
    private void validateRoomCapacity(
            Room room, Admission existing) {

        long occupiedBeds =
                admissionRepository
                        .countByRoom_IdAndStatusIgnoreCase(
                                room.getId(),
                                "ADMITTED"
                        );

        if (existing != null
                && existing.getRoom().getId().equals(room.getId())
                && "ADMITTED".equalsIgnoreCase(existing.getStatus())) {

            occupiedBeds--;
        }

        int totalBeds = room.getTotalBeds() == null
                ? 0 : room.getTotalBeds();

        if (occupiedBeds >= totalBeds) {

            throw new IllegalArgumentException(
                    "Room " + room.getRoomNumber()
                            + " is full. No beds are available."
            );
        }
    }

    // UPDATE ROOM AVAILABILITY
    private void synchronizeRoomAvailability(Room room) {

        long occupiedBeds =
                admissionRepository
                        .countByRoom_IdAndStatusIgnoreCase(
                                room.getId(),
                                "ADMITTED"
                        );

        int totalBeds = room.getTotalBeds() == null
                ? 0 : room.getTotalBeds();

        int availableBeds = Math.max(
                0,
                totalBeds - (int) occupiedBeds
        );

        room.setAvailableBeds(availableBeds);

        if (!"MAINTENANCE".equalsIgnoreCase(room.getStatus())) {

            room.setStatus(
                    availableBeds == 0
                            ? "OCCUPIED"
                            : "AVAILABLE"
            );
        }

        roomRepository.save(room);
    }

    // DATE VALIDATION
    private void validateDates(AdmissionRequest request) {

        if (request.getAdmissionDate() == null) {

            throw new IllegalArgumentException(
                    "Admission date is required."
            );
        }

        if (request.getDischargeDate() != null
                && request.getDischargeDate()
                .isBefore(
                        request.getAdmissionDate().toLocalDate()
                )) {

            throw new IllegalArgumentException(
                    "Discharge date cannot be before admission date."
            );
        }
    }

    // STATUS VALIDATION
    private String normalizeStatus(String status) {

        if (status == null || status.isBlank()) {
            return "ADMITTED";
        }

        String normalized = status.trim().toUpperCase();

        if (!normalized.equals("ADMITTED")
                && !normalized.equals("DISCHARGED")) {

            throw new IllegalArgumentException(
                    "Status must be ADMITTED or DISCHARGED."
            );
        }

        return normalized;
    }

    // ENTITY TO RESPONSE DTO
    private AdmissionResponse toResponse(Admission admission) {

        Patient patient = admission.getPatient();
        Room room = admission.getRoom();

        String patientName =
                patient.getFirstName() + " " + patient.getLastName();

        return new AdmissionResponse(
                admission.getId(),
                patient.getId(),
                patientName,
                room.getId(),
                room.getRoomNumber(),
                room.getRoomType(),
                admission.getAdmissionDate(),
                admission.getDischargeDate(),
                admission.getReason(),
                admission.getStatus()
        );
    }

    private void generateFinalRoomBill(Admission admission) {

        // Prevent duplicate bills for the same admission
        if (billRepository.existsByAdmission_Id(admission.getId())) {
            return;
        }

        if (admission.getDischargeDate() == null) {
            throw new IllegalArgumentException(
                    "Discharge date is required to generate the final bill."
            );
        }

        if (admission.getAdmissionDate() == null) {
            throw new IllegalArgumentException(
                    "Admission date is required to generate the final bill."
            );
        }

        Room room = admission.getRoom();

        BigDecimal dailyRate = room.getDailyCharge();

        if (dailyRate == null || dailyRate.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Please configure a valid daily charge for room "
                            + room.getRoomNumber()
            );
        }

        // Count admission and discharge dates inclusively
        long days = ChronoUnit.DAYS.between(
                admission.getAdmissionDate().toLocalDate(),
                admission.getDischargeDate()
        ) + 1;

        int stayDays = (int) Math.max(1, days);

        BigDecimal roomCharge = dailyRate.multiply(
                BigDecimal.valueOf(stayDays)
        );

        Bill bill = new Bill();

        bill.setPatient(admission.getPatient());
        bill.setAdmission(admission);

        bill.setBillNumber(
                "BILL-ADM-" + String.format("%04d", admission.getId())
        );

        bill.setRoomNumber(room.getRoomNumber());
        bill.setDailyRate(dailyRate);
        bill.setStayDays(stayDays);
        bill.setRoomCharge(roomCharge);

        bill.setTotalAmount(roomCharge);
        bill.setPaidAmount(BigDecimal.ZERO);
        bill.setBalanceAmount(roomCharge);

        bill.setBillDate(admission.getDischargeDate());
        bill.setStatus("UNPAID");

        billRepository.save(bill);
    }

}
