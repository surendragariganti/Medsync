package com.medsync.storage.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class DischargeRequest {

    @NotNull(message = "Patient ID is required")
    private UUID patientId;

    @NotBlank(message = "Patient name is required")
    private String patientName;

    private String patientCode;

    private UUID doctorId;

    private String doctorName;

    private LocalDate admissionDate;

    private LocalDate dischargeDate;

    private String diagnosis;

    private String treatment;

    private String followUpInstructions;

    private String ward;

    private String bedNumber;
}
