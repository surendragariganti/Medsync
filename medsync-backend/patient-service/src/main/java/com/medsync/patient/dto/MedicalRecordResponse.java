package com.medsync.patient.dto;

import com.medsync.patient.entity.MedicalRecord;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class MedicalRecordResponse {
    private UUID id;
    private UUID patientId;
    private UUID doctorId;
    private UUID appointmentId;
    private LocalDate visitDate;
    private String diagnosis;
    private String prescription;
    private String notes;
    private LocalDateTime createdAt;

    public static MedicalRecordResponse from(MedicalRecord r) {
        MedicalRecordResponse resp = new MedicalRecordResponse();
        resp.id            = r.getId();
        resp.patientId     = r.getPatientId();
        resp.doctorId      = r.getDoctorId();
        resp.appointmentId = r.getAppointmentId();
        resp.visitDate     = r.getVisitDate();
        resp.diagnosis     = r.getDiagnosis();
        resp.prescription  = r.getPrescription();
        resp.notes         = r.getNotes();
        resp.createdAt     = r.getCreatedAt();
        return resp;
    }
}
