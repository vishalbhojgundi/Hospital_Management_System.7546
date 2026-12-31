package com.hospital.dto;

import java.time.LocalDateTime;

public class DoctorAppointmentApprovalView {
    private final Long appointmentId;
    private final String patientName;
    private final String doctorName;
    private final LocalDateTime appointmentDateTime;
    private final String reason;
    private final String status;
    private final LocalDateTime expiresAt;

    public DoctorAppointmentApprovalView(Long appointmentId, String patientName,
                                         String doctorName, LocalDateTime appointmentDateTime, String reason,
                                         String status, LocalDateTime expiresAt) {
        this.appointmentId = appointmentId;
        this.patientName = patientName;
        this.doctorName = doctorName;
        this.appointmentDateTime = appointmentDateTime;
        this.reason = reason;
        this.status = status;
        this.expiresAt = expiresAt;
    }

    public Long getAppointmentId() { return appointmentId; }
    public String getPatientName() { return patientName; }
    public String getDoctorName() { return doctorName; }
    public LocalDateTime getAppointmentDateTime() { return appointmentDateTime; }
    public String getReason() { return reason; }
    public String getStatus() { return status; }
    public LocalDateTime getExpiresAt() { return expiresAt; }
}
