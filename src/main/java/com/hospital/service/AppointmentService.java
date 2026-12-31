
package com.hospital.service;

import com.hospital.dto.AppointmentRequest;
import com.hospital.dto.AppointmentResponse;
import com.hospital.dto.DoctorAppointmentApprovalView;
import com.hospital.entity.Appointment;
import com.hospital.entity.Doctor;
import com.hospital.entity.Patient;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.List;

@Service
public class AppointmentService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private static final DateTimeFormatter MESSAGE_DATE =
            DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final EmailNotificationService emailNotificationService;

    // Constructor
    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            EmailNotificationService emailNotificationService) {

        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.emailNotificationService = emailNotificationService;
    }

    // Create appointment
    @Transactional
    public AppointmentResponse saveAppointment(AppointmentRequest request) {

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Patient not found with ID: " + request.getPatientId()));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Doctor not found with ID: " + request.getDoctorId()));

        Appointment appointment = new Appointment();

        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDateTime(request.getAppointmentDateTime());
        appointment.setReason(request.getReason().trim());
        appointment.setNotes(request.getNotes());
        appointment.setStatus("PENDING_APPROVAL");

        String rawToken = prepareApprovalToken(appointment);

        Appointment saved = appointmentRepository.save(appointment);

        sendApprovalMessage(saved, rawToken);

        return convertToResponse(saved);
    }

    // Get all appointments
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAllAppointments() {

        return appointmentRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get appointment by ID
    @Transactional(readOnly = true)
    public AppointmentResponse getAppointmentById(Long id) {

        return convertToResponse(findAppointment(id));
    }

    // Update appointment
    @Transactional
    public AppointmentResponse updateAppointment(
            Long id,
            AppointmentRequest request) {

        Appointment existing = findAppointment(id);

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Patient not found with ID: " + request.getPatientId()));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Doctor not found with ID: " + request.getDoctorId()));

        boolean needsNewApproval =
                "PENDING_APPROVAL".equals(existing.getStatus());

        existing.setPatient(patient);
        existing.setDoctor(doctor);
        existing.setAppointmentDateTime(request.getAppointmentDateTime());
        existing.setReason(request.getReason().trim());
        existing.setNotes(request.getNotes());

        String rawToken = null;

        if (needsNewApproval) {
            rawToken = prepareApprovalToken(existing);
        }

        Appointment saved = appointmentRepository.save(existing);

        if (rawToken != null) {
            sendApprovalMessage(saved, rawToken);
        }

        return convertToResponse(saved);
    }

    // Delete appointment
    @Transactional
    public void deleteAppointment(Long id) {

        appointmentRepository.delete(findAppointment(id));
    }

    // Get doctor approval details
    @Transactional(readOnly = true)
    public DoctorAppointmentApprovalView getDoctorApprovalView(
            String rawToken) {

        Appointment appointment = findPendingAppointment(rawToken);

        return new DoctorAppointmentApprovalView(
                appointment.getId(),
                appointment.getPatient().getFirstName() + " "
                        + appointment.getPatient().getLastName(),
                appointment.getDoctor().getFirstName() + " "
                        + appointment.getDoctor().getLastName(),
                appointment.getAppointmentDateTime(),
                appointment.getReason(),
                appointment.getStatus(),
                appointment.getApprovalTokenExpiresAt()
        );
    }

    // Doctor approves or rejects appointment
    @Transactional
    public DoctorAppointmentApprovalView decideAppointment(
            String rawToken,
            String decision) {

        if (!"APPROVE".equalsIgnoreCase(decision)
                && !"REJECT".equalsIgnoreCase(decision)) {
            throw new IllegalArgumentException(
                    "Invalid decision. Use APPROVE or REJECT.");
        }

        Appointment appointment =
                findPendingAppointmentForUpdate(rawToken);

        boolean approved = "APPROVE".equalsIgnoreCase(decision);

        appointment.setStatus(
                approved ? "CONFIRMED" : "REJECTED"
        );

        // Invalidate approval link after decision
        appointment.setApprovalTokenHash(null);
        appointment.setApprovalTokenExpiresAt(null);

        appointmentRepository.save(appointment);

        return new DoctorAppointmentApprovalView(
                appointment.getId(),
                appointment.getPatient().getFirstName() + " "
                        + appointment.getPatient().getLastName(),
                appointment.getDoctor().getFirstName() + " "
                        + appointment.getDoctor().getLastName(),
                appointment.getAppointmentDateTime(),
                appointment.getReason(),
                appointment.getStatus(),
                null
        );
    }

    // Generate secure approval token
    private String prepareApprovalToken(Appointment appointment) {

        byte[] bytes = new byte[32];

        SECURE_RANDOM.nextBytes(bytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        appointment.setApprovalTokenHash(sha256(rawToken));

        appointment.setApprovalTokenExpiresAt(
                LocalDateTime.now().plusHours(48)
        );

        appointment.setApprovalNotificationStatus("PENDING");

        return rawToken;
    }

    // Send Gmail appointment approval notification
    private void sendApprovalMessage(
            Appointment appointment,
            String rawToken) {

        Doctor doctor = appointment.getDoctor();

        String patientName =
                appointment.getPatient().getFirstName() + " "
                        + appointment.getPatient().getLastName();

        String doctorName =
                doctor.getFirstName() + " "
                        + doctor.getLastName();

        String approvalUrl =
                emailNotificationService.createApprovalUrl(rawToken);

        String result =
                emailNotificationService.sendAppointmentApproval(
                        doctor.getEmail(),
                        doctorName,
                        patientName,
                        appointment.getAppointmentDateTime()
                                .format(MESSAGE_DATE),
                        approvalUrl
                );

        appointment.setApprovalNotificationStatus(result);

        appointmentRepository.save(appointment);
    }

    // Find pending appointment for approval or rejection
    private Appointment findPendingAppointmentForUpdate(
            String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new ResourceNotFoundException(
                    "This approval link is invalid.");
        }

        Appointment appointment = appointmentRepository
                .findByApprovalTokenHashForUpdate(sha256(rawToken))
                .orElseThrow(() -> new ResourceNotFoundException(
                        "This approval link is invalid or has already been used."));

        validatePendingAndNotExpired(appointment);

        return appointment;
    }

    // Find pending appointment for displaying approval details
    private Appointment findPendingAppointment(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new ResourceNotFoundException(
                    "This approval link is invalid.");
        }

        Appointment appointment = appointmentRepository
                .findByApprovalTokenHash(sha256(rawToken))
                .orElseThrow(() -> new ResourceNotFoundException(
                        "This approval link is invalid or has already been used."));

        validatePendingAndNotExpired(appointment);

        return appointment;
    }

    // Validate approval link
    private void validatePendingAndNotExpired(
            Appointment appointment) {

        if (!"PENDING_APPROVAL".equals(appointment.getStatus())
                || appointment.getApprovalTokenExpiresAt() == null
                || appointment.getApprovalTokenExpiresAt()
                .isBefore(LocalDateTime.now())) {

            throw new ResourceNotFoundException(
                    "This approval link has expired or has already been used.");
        }
    }

    // SHA-256 token hashing
    private String sha256(String value) {

        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));

            return java.util.HexFormat.of().formatHex(digest);

        } catch (Exception ex) {

            throw new IllegalStateException(
                    "Unable to generate approval token hash.", ex);
        }
    }

    // Find appointment
    private Appointment findAppointment(Long id) {

        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Appointment not found with ID: " + id));
    }

    // Convert entity to response DTO
    private AppointmentResponse convertToResponse(
            Appointment appointment) {

        String patientName =
                appointment.getPatient().getFirstName() + " "
                        + appointment.getPatient().getLastName();

        String doctorName =
                appointment.getDoctor().getFirstName() + " "
                        + appointment.getDoctor().getLastName();

        return new AppointmentResponse(
                appointment.getId(),
                appointment.getPatient().getId(),
                patientName,
                appointment.getDoctor().getId(),
                doctorName,
                appointment.getAppointmentDateTime(),
                appointment.getReason(),
                appointment.getStatus(),
                appointment.getNotes(),
                appointment.getApprovalNotificationStatus()
        );
    }
}
