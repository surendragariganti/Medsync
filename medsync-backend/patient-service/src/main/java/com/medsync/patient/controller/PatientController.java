package com.medsync.patient.controller;

import com.medsync.patient.dto.MedicalRecordRequest;
import com.medsync.patient.dto.MedicalRecordResponse;
import com.medsync.patient.dto.PatientRequest;
import com.medsync.patient.dto.PatientResponse;
import com.medsync.patient.service.MedicalRecordService;
import com.medsync.patient.service.PatientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientService patientService;
    private final MedicalRecordService medicalRecordService;

    @GetMapping
    public ResponseEntity<List<PatientResponse>> getAll(
            @RequestParam(required = false) UUID doctorId) {
        if (doctorId != null) return ResponseEntity.ok(patientService.getByDoctor(doctorId));
        return ResponseEntity.ok(patientService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(patientService.getById(id));
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<PatientResponse> getByCode(@PathVariable String code) {
        return ResponseEntity.ok(patientService.getByCode(code));
    }

    @PostMapping
    public ResponseEntity<PatientResponse> create(@Valid @RequestBody PatientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientResponse> update(
            @PathVariable UUID id, @RequestBody PatientRequest request) {
        return ResponseEntity.ok(patientService.update(id, request));
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> count() {
        return ResponseEntity.ok(Map.of("total", patientService.countTotal()));
    }

    @PostMapping("/{id}/records")
    public ResponseEntity<MedicalRecordResponse> addRecord(
            @PathVariable UUID id,
            @RequestBody MedicalRecordRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(medicalRecordService.create(id, request));
    }

    @GetMapping("/{id}/records")
    public ResponseEntity<List<MedicalRecordResponse>> getRecords(@PathVariable UUID id) {
        return ResponseEntity.ok(medicalRecordService.getByPatient(id));
    }
}
