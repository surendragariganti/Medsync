package com.medsync.patient.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class PatientRequest {
    @NotBlank
    private String firstName;
    @NotBlank
    private String lastName;
    private LocalDate dateOfBirth;
    private String gender;
    private String bloodGroup;
    private String phone;
    private String email;
    private String address;
    private String[] allergies;
    private String[] chronicConditions;
    private UUID assignedDoctorId;
    private String insuranceNo;
    private String emergencyContact;
    private String aadhaarId;
}
