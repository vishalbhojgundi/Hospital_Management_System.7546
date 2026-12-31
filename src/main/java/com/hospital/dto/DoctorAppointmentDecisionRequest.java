package com.hospital.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class DoctorAppointmentDecisionRequest {
    @NotBlank(message = "Decision is required")
    @Pattern(regexp = "APPROVE|REJECT", flags = Pattern.Flag.CASE_INSENSITIVE,
            message = "Decision must be APPROVE or REJECT")
    private String decision;

    public String getDecision() { return decision; }
    public void setDecision(String decision) { this.decision = decision; }
}
