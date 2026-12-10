package com.hospital.dto;

import java.math.BigDecimal;

public class DoctorResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String specialization;
    private String gender;
    private String phone;
    private String email;
    private String qualification;
    private Integer experienceYears;
    private BigDecimal consultationFee;
    private String availabilityStatus;

    public DoctorResponse() {}
    public DoctorResponse(Long id, String firstName, String lastName, String specialization,
                          String gender, String phone, String email, String qualification,
                          Integer experienceYears, BigDecimal consultationFee, String availabilityStatus) {
        this.id = id; this.firstName = firstName; this.lastName = lastName;
        this.specialization = specialization; this.gender = gender; this.phone = phone;
        this.email = email; this.qualification = qualification;
        this.experienceYears = experienceYears; this.consultationFee = consultationFee;
        this.availabilityStatus = availabilityStatus;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getSpecialization() { return specialization; }
    public void setSpecialization(String specialization) { this.specialization = specialization; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getQualification() { return qualification; }
    public void setQualification(String qualification) { this.qualification = qualification; }
    public Integer getExperienceYears() { return experienceYears; }
    public void setExperienceYears(Integer experienceYears) { this.experienceYears = experienceYears; }
    public BigDecimal getConsultationFee() { return consultationFee; }
    public void setConsultationFee(BigDecimal consultationFee) { this.consultationFee = consultationFee; }
    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }
}
