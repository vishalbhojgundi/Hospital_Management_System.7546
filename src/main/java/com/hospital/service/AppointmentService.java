
package com.hospital.service;

import com.hospital.dto.AppointmentRequest;
import com.hospital.dto.AppointmentResponse;
import com.hospital.entity.Appointment;
import com.hospital.entity.Patient;
import com.hospital.entity.Doctor;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.DoctorRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository) {

        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    @Transactional
    public AppointmentResponse saveAppointment(AppointmentRequest request) {

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException(
                        "Patient not found with ID: " + request.getPatientId()
                ));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new RuntimeException(
                        "Doctor not found with ID: " + request.getDoctorId()
                ));

        Appointment appointment = new Appointment();

        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDateTime(
                request.getAppointmentDateTime()
        );
        appointment.setReason(request.getReason());
        appointment.setStatus(
                request.getStatus() == null || request.getStatus().isBlank()
                        ? "SCHEDULED"
                        : request.getStatus().toUpperCase()
        );
        appointment.setNotes(request.getNotes());

        Appointment saved = appointmentRepository.save(appointment);

        return convertToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAllAppointments() {

        return appointmentRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getAppointmentById(Long id) {

        Appointment appointment = findAppointment(id);
        return convertToResponse(appointment);
    }

    @Transactional
    public AppointmentResponse updateAppointment(
            Long id, AppointmentRequest request) {

        Appointment existing = findAppointment(id);

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException(
                        "Patient not found with ID: " + request.getPatientId()
                ));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new RuntimeException(
                        "Doctor not found with ID: " + request.getDoctorId()
                ));

        existing.setPatient(patient);
        existing.setDoctor(doctor);
        existing.setAppointmentDateTime(
                request.getAppointmentDateTime()
        );
        existing.setReason(request.getReason());
        existing.setStatus(
                request.getStatus() == null || request.getStatus().isBlank()
                        ? "SCHEDULED"
                        : request.getStatus().toUpperCase()
        );
        existing.setNotes(request.getNotes());

        return convertToResponse(appointmentRepository.save(existing));
    }

    @Transactional
    public void deleteAppointment(Long id) {
        appointmentRepository.delete(findAppointment(id));
    }

    private Appointment findAppointment(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Appointment not found with ID: " + id
                ));
    }

    private AppointmentResponse convertToResponse(Appointment appointment) {

        String patientName =
                appointment.getPatient().getFirstName() + " " +
                        appointment.getPatient().getLastName();

        String doctorName =
                appointment.getDoctor().getFirstName() + " " +
                        appointment.getDoctor().getLastName();

        return new AppointmentResponse(
                appointment.getId(),
                appointment.getPatient().getId(),
                patientName,
                appointment.getDoctor().getId(),
                doctorName,
                appointment.getAppointmentDateTime(),
                appointment.getReason(),
                appointment.getStatus(),
                appointment.getNotes()
        );
    }
}
