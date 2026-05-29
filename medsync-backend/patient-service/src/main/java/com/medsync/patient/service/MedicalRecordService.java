package com.medsync.patient.service;

import com.medsync.patient.dto.MedicalRecordRequest;
import com.medsync.patient.dto.MedicalRecordResponse;
import com.medsync.patient.entity.MedicalRecord;
import com.medsync.patient.repository.MedicalRecordRepository;
import com.medsync.patient.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MedicalRecordService {

    private final MedicalRecordRepository recordRepository;
    private final PatientRepository patientRepository;

    public MedicalRecordResponse create(UUID patientId, MedicalRecordRequest req) {
        if (!patientRepository.existsById(patientId)) {
            throw new RuntimeException("Patient not found: " + patientId);
        }
        MedicalRecord record = MedicalRecord.builder()
                .patientId(patientId)
                .doctorId(req.getDoctorId())
                .appointmentId(req.getAppointmentId())
                .visitDate(req.getVisitDate())
                .diagnosis(req.getDiagnosis())
                .prescription(req.getPrescription())
                .notes(req.getNotes())
                .build();
        return MedicalRecordResponse.from(recordRepository.save(record));
    }

    public List<MedicalRecordResponse> getByPatient(UUID patientId) {
        return recordRepository.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream()
                .map(MedicalRecordResponse::from)
                .collect(Collectors.toList());
    }
}
