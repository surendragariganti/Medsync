package com.medsync.patient.dto;

import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class MedicalRecordRequest {
    private UUID doctorId;
    private UUID appointmentId;
    private LocalDate visitDate;
    private String diagnosis;
    private String prescription;
    private String notes;
}
