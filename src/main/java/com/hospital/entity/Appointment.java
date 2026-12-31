
package com.hospital.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Column(name = "appointment_date_time", nullable = false)
    private LocalDateTime appointmentDateTime;
    @Column(length = 500)
    private String reason;

    @Column(length = 30)
    private String status;

    @Column(length = 1000)
    private String notes;

    // Only the SHA-256 hash is stored; the raw approval token is sent to the doctor.
    @Column(name = "approval_token_hash", length = 64, unique = true)
    private String approvalTokenHash;

    @Column(name = "approval_token_expires_at")
    private LocalDateTime approvalTokenExpiresAt;

    @Column(name = "approval_notification_status", length = 30)
    private String approvalNotificationStatus;

    public Appointment() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }

    public Doctor getDoctor() { return doctor; }
    public void setDoctor(Doctor doctor) { this.doctor = doctor; }

    public LocalDateTime getAppointmentDateTime() { return appointmentDateTime; }
    public void setAppointmentDateTime(LocalDateTime appointmentDateTime) {
        this.appointmentDateTime = appointmentDateTime;
    }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getApprovalTokenHash() { return approvalTokenHash; }
    public void setApprovalTokenHash(String approvalTokenHash) { this.approvalTokenHash = approvalTokenHash; }

    public LocalDateTime getApprovalTokenExpiresAt() { return approvalTokenExpiresAt; }
    public void setApprovalTokenExpiresAt(LocalDateTime approvalTokenExpiresAt) { this.approvalTokenExpiresAt = approvalTokenExpiresAt; }

    public String getApprovalNotificationStatus() { return approvalNotificationStatus; }
    public void setApprovalNotificationStatus(String approvalNotificationStatus) { this.approvalNotificationStatus = approvalNotificationStatus; }
}
