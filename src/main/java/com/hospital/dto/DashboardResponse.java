package com.hospital.dto;

import java.math.BigDecimal;

/*
 * Dashboard aggregate values. These are summary values, not fields from
 * a single entity. Populate them in DashboardService using repository queries.
 */
public class DashboardResponse {
    private long totalPatients;
    private long totalDoctors;
    private long totalAppointments;
    private long totalAdmissions;
    private BigDecimal totalRevenue;

    public DashboardResponse() {}
    public DashboardResponse(long totalPatients, long totalDoctors,
                             long totalAppointments, long totalAdmissions,
                             BigDecimal totalRevenue) {
        this.totalPatients = totalPatients;
        this.totalDoctors = totalDoctors;
        this.totalAppointments = totalAppointments;
        this.totalAdmissions = totalAdmissions;
        this.totalRevenue = totalRevenue;
    }
    public long getTotalPatients() { return totalPatients; }
    public void setTotalPatients(long totalPatients) { this.totalPatients = totalPatients; }
    public long getTotalDoctors() { return totalDoctors; }
    public void setTotalDoctors(long totalDoctors) { this.totalDoctors = totalDoctors; }
    public long getTotalAppointments() { return totalAppointments; }
    public void setTotalAppointments(long totalAppointments) { this.totalAppointments = totalAppointments; }
    public long getTotalAdmissions() { return totalAdmissions; }
    public void setTotalAdmissions(long totalAdmissions) { this.totalAdmissions = totalAdmissions; }
    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
}
