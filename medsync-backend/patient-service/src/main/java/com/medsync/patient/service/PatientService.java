package com.medsync.patient.service;

import com.medsync.patient.dto.PatientRequest;
import com.medsync.patient.dto.PatientResponse;
import com.medsync.patient.entity.Patient;
import com.medsync.patient.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PatientService {

    private final PatientRepository patientRepository;
    private final RestTemplate restTemplate;

    @Value("${notification.service.url}")
    private String notificationServiceUrl;

    public List<PatientResponse> getAll() {
        return patientRepository.findAll().stream().map(PatientResponse::from).toList();
    }

    public PatientResponse getById(UUID id) {
        return patientRepository.findById(id)
                .map(PatientResponse::from)
                .orElseThrow(() -> new RuntimeException("Patient not found: " + id));
    }

    public PatientResponse getByCode(String code) {
        return patientRepository.findByPatientCode(code)
                .map(PatientResponse::from)
                .orElseThrow(() -> new RuntimeException("Patient not found: " + code));
    }

    public List<PatientResponse> getByDoctor(UUID doctorId) {
        return patientRepository.findByAssignedDoctorId(doctorId)
                .stream().map(PatientResponse::from).toList();
    }

    public PatientResponse create(PatientRequest req) {
        Patient patient = Patient.builder()
                .patientCode(generateNextCode())
                .firstName(req.getFirstName())
                .lastName(req.getLastName())
                .dateOfBirth(req.getDateOfBirth())
                .gender(req.getGender())
                .bloodGroup(req.getBloodGroup())
                .phone(req.getPhone())
                .email(req.getEmail())
                .address(req.getAddress())
                .allergies(req.getAllergies())
                .chronicConditions(req.getChronicConditions())
                .assignedDoctorId(req.getAssignedDoctorId())
                .insuranceNo(req.getInsuranceNo())
                .emergencyContact(req.getEmergencyContact())
                .aadhaarId(req.getAadhaarId())
                .build();

        Patient saved = patientRepository.save(patient);
        sendRegistrationNotification(saved);
        return PatientResponse.from(saved);
    }

    public PatientResponse update(UUID id, PatientRequest req) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found: " + id));

        if (req.getFirstName() != null)        patient.setFirstName(req.getFirstName());
        if (req.getLastName() != null)         patient.setLastName(req.getLastName());
        if (req.getDateOfBirth() != null)      patient.setDateOfBirth(req.getDateOfBirth());
        if (req.getGender() != null)           patient.setGender(req.getGender());
        if (req.getBloodGroup() != null)       patient.setBloodGroup(req.getBloodGroup());
        if (req.getPhone() != null)            patient.setPhone(req.getPhone());
        if (req.getEmail() != null)            patient.setEmail(req.getEmail());
        if (req.getAddress() != null)          patient.setAddress(req.getAddress());
        if (req.getAllergies() != null)        patient.setAllergies(req.getAllergies());
        if (req.getChronicConditions() != null) patient.setChronicConditions(req.getChronicConditions());
        if (req.getAssignedDoctorId() != null) patient.setAssignedDoctorId(req.getAssignedDoctorId());
        if (req.getInsuranceNo() != null)      patient.setInsuranceNo(req.getInsuranceNo());

        return PatientResponse.from(patientRepository.save(patient));
    }

    public long countTotal() {
        return patientRepository.count();
    }

    private String generateNextCode() {
        String max = patientRepository.findMaxPatientCode().orElse("P-00000");
        int next = Integer.parseInt(max.substring(2)) + 1;
        return String.format("P-%05d", next);
    }

    private void sendRegistrationNotification(Patient patient) {
        if (patient.getEmail() == null || patient.getEmail().isBlank()) return;
        try {
            Map<String, String> payload = new HashMap<>();
            payload.put("type", "PATIENT_REGISTRATION");
            payload.put("recipient", patient.getEmail());
            payload.put("subject", "Welcome to MedSync Hospital");
            payload.put("patientName", patient.getFirstName() + " " + patient.getLastName());
            payload.put("patientCode", patient.getPatientCode());
            restTemplate.postForObject(notificationServiceUrl + "/notify/email", payload, Map.class);
        } catch (Exception e) {
            log.warn("Failed to send registration notification: {}", e.getMessage());
        }
    }
}
