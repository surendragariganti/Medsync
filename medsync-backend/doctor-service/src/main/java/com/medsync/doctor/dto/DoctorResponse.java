package com.medsync.doctor.dto;

import com.medsync.doctor.entity.Doctor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DoctorResponse {
    private UUID id;
    private UUID userId;
    private String firstName;
    private String lastName;
    private String fullName;
    private String specialisation;
    private String department;
    private String phone;
    private String email;
    private String qualification;
    private Doctor.DoctorStatus status;
    private LocalDateTime createdAt;

    public static DoctorResponse from(Doctor d) {
        return DoctorResponse.builder()
                .id(d.getId())
                .userId(d.getUserId())
                .firstName(d.getFirstName())
                .lastName(d.getLastName())
                .fullName("Dr. " + d.getFirstName() + " " + d.getLastName())
                .specialisation(d.getSpecialisation())
                .department(d.getDepartment())
                .phone(d.getPhone())
                .email(d.getEmail())
                .qualification(d.getQualification())
                .status(d.getStatus())
                .createdAt(d.getCreatedAt())
                .build();
    }
}
