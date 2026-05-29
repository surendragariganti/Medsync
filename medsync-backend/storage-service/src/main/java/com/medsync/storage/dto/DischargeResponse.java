package com.medsync.storage.dto;

import com.medsync.storage.entity.DischargeSummary;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class DischargeResponse {

    private UUID id;
    private UUID patientId;
    private String patientName;
    private String patientCode;
    private UUID doctorId;
    private String doctorName;
    private LocalDate admissionDate;
    private LocalDate dischargeDate;
    private String diagnosis;
    private String treatment;
    private String followUpInstructions;
    private String aiDietPlan;
    private String pdfFileName;
    private String pdfUrl;
    private LocalDateTime createdAt;

    public static DischargeResponse from(DischargeSummary summary) {
        return DischargeResponse.builder()
                .id(summary.getId())
                .patientId(summary.getPatientId())
                .patientName(summary.getPatientName())
                .patientCode(summary.getPatientCode())
                .doctorId(summary.getDoctorId())
                .doctorName(summary.getDoctorName())
                .admissionDate(summary.getAdmissionDate())
                .dischargeDate(summary.getDischargeDate())
                .diagnosis(summary.getDiagnosis())
                .treatment(summary.getTreatment())
                .followUpInstructions(summary.getFollowUpInstructions())
                .aiDietPlan(summary.getAiDietPlan())
                .pdfFileName(summary.getPdfFileName())
                .pdfUrl(summary.getPdfUrl())
                .createdAt(summary.getCreatedAt())
                .build();
    }
}
