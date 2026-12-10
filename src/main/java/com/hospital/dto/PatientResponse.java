package com.hospital.dto;

import java.time.LocalDate;

public class PatientResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String gender;
    private LocalDate dateOfBirth;
    private String phone;
    private String email;
    private String bloodGroup;
    private String address;

    public PatientResponse() {}
    public PatientResponse(Long id, String firstName, String lastName, String gender,
                           LocalDate dateOfBirth, String phone, String email,
                           String bloodGroup, String address) {
        this.id = id; this.firstName = firstName; this.lastName = lastName;
        this.gender = gender; this.dateOfBirth = dateOfBirth; this.phone = phone;
        this.email = email; this.bloodGroup = bloodGroup; this.address = address;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
}
