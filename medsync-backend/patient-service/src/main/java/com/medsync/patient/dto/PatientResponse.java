package com.medsync.patient.dto;

import com.medsync.patient.entity.Patient;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientResponse {
    private UUID id;
    private String patientCode;
    private String firstName;
    private String lastName;
    private String fullName;
    private LocalDate dateOfBirth;
    private Integer age;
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
    private LocalDateTime createdAt;

    public static PatientResponse from(Patient p) {
        int age = p.getDateOfBirth() != null
                ? Period.between(p.getDateOfBirth(), LocalDate.now()).getYears() : 0;
        return PatientResponse.builder()
                .id(p.getId())
                .patientCode(p.getPatientCode())
                .firstName(p.getFirstName())
                .lastName(p.getLastName())
                .fullName(p.getFirstName() + " " + p.getLastName())
                .dateOfBirth(p.getDateOfBirth())
                .age(age)
                .gender(p.getGender())
                .bloodGroup(p.getBloodGroup())
                .phone(p.getPhone())
                .email(p.getEmail())
                .address(p.getAddress())
                .allergies(p.getAllergies())
                .chronicConditions(p.getChronicConditions())
                .assignedDoctorId(p.getAssignedDoctorId())
                .insuranceNo(p.getInsuranceNo())
                .emergencyContact(p.getEmergencyContact())
                .aadhaarId(p.getAadhaarId())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
