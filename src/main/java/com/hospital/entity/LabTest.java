
package com.hospital.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "lab_tests")
public class LabTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @Column(nullable = false, length = 150)
    private String testName;

    @Column(length = 1000)
    private String testDescription;

    @Column(length = 2000)
    private String result;

    @Column(precision = 10, scale = 2)
    private BigDecimal testCharge;

    private LocalDate testDate;

    private LocalDate reportDate;

    @Column(length = 30)
    private String status;

    public LabTest() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }

    public Doctor getDoctor() { return doctor; }
    public void setDoctor(Doctor doctor) { this.doctor = doctor; }

    public String getTestName() { return testName; }
    public void setTestName(String testName) { this.testName = testName; }

    public String getTestDescription() { return testDescription; }
    public void setTestDescription(String testDescription) {
        this.testDescription = testDescription;
    }

    public String getResult() { return result; }
    public void setResult(String result) { this.result = result; }

    public BigDecimal getTestCharge() { return testCharge; }
    public void setTestCharge(BigDecimal testCharge) { this.testCharge = testCharge; }

    public LocalDate getTestDate() { return testDate; }
    public void setTestDate(LocalDate testDate) { this.testDate = testDate; }

    public LocalDate getReportDate() { return reportDate; }
    public void setReportDate(LocalDate reportDate) { this.reportDate = reportDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
