package com.medsync.doctor.dto;

import com.medsync.doctor.entity.Doctor;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.UUID;

@Data
public class DoctorRequest {
    private UUID userId;
    @NotBlank
    private String firstName;
    @NotBlank
    private String lastName;
    private String specialisation;
    private String department;
    private String phone;
    private String email;
    private String qualification;
    private Doctor.DoctorStatus status;
}
