package com.hospital.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class AdmissionResponse {

    private Long id;
    private Long patientId;
    private String patientName;
    private Long roomId;
    private String roomNumber;
    private String roomType;
    private LocalDateTime admissionDate;
    private LocalDate dischargeDate;
    private String reason;
    private String status;

    public AdmissionResponse() {
    }

    public AdmissionResponse(
            Long id,
            Long patientId,
            String patientName,
            Long roomId,
            String roomNumber,
            String roomType,
            LocalDateTime admissionDate,
            LocalDate dischargeDate,
            String reason,
            String status) {

        this.id = id;
        this.patientId = patientId;
        this.patientName = patientName;
        this.roomId = roomId;
        this.roomNumber = roomNumber;
        this.roomType = roomType;
        this.admissionDate = admissionDate;
        this.dischargeDate = dischargeDate;
        this.reason = reason;
        this.status = status;
    }

    public Long getId() { return id; }
    public Long getPatientId() { return patientId; }
    public String getPatientName() { return patientName; }
    public Long getRoomId() { return roomId; }
    public String getRoomNumber() { return roomNumber; }
    public String getRoomType() { return roomType; }
    public LocalDateTime getAdmissionDate() { return admissionDate; }
    public LocalDate getDischargeDate() { return dischargeDate; }
    public String getReason() { return reason; }
    public String getStatus() { return status; }

    public void setId(Long id) { this.id = id; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }
    public void setPatientName(String patientName) { this.patientName = patientName; }
    public void setRoomId(Long roomId) { this.roomId = roomId; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    public void setRoomType(String roomType) { this.roomType = roomType; }
    public void setAdmissionDate(LocalDateTime admissionDate) { this.admissionDate = admissionDate; }
    public void setDischargeDate(LocalDate dischargeDate) { this.dischargeDate = dischargeDate; }
    public void setReason(String reason) { this.reason = reason; }
    public void setStatus(String status) { this.status = status; }
}