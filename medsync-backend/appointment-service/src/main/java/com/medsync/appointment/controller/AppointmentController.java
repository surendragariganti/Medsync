package com.medsync.appointment.controller;

import com.medsync.appointment.dto.AppointmentRequest;
import com.medsync.appointment.dto.AppointmentResponse;
import com.medsync.appointment.service.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping
    public ResponseEntity<List<AppointmentResponse>> getAppointments(
            @RequestParam(required = false) UUID doctorId,
            @RequestParam(required = false) UUID patientId) {

        if (doctorId != null) {
            return ResponseEntity.ok(appointmentService.getByDoctor(doctorId));
        } else if (patientId != null) {
            return ResponseEntity.ok(appointmentService.getByPatient(patientId));
        }
        return ResponseEntity.ok(appointmentService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(appointmentService.getById(id));
    }

    @GetMapping("/today")
    public ResponseEntity<List<AppointmentResponse>> getToday(
            @RequestParam(required = false) UUID doctorId) {
        if (doctorId != null) {
            return ResponseEntity.ok(appointmentService.getTodayByDoctor(doctorId));
        }
        return ResponseEntity.ok(appointmentService.getToday());
    }

    @GetMapping("/count/today")
    public ResponseEntity<Map<String, Long>> countToday() {
        return ResponseEntity.ok(appointmentService.countToday());
    }

    @PostMapping
    public ResponseEntity<AppointmentResponse> create(@Valid @RequestBody AppointmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AppointmentResponse> update(
            @PathVariable UUID id,
            @RequestBody AppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.update(id, request));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<AppointmentResponse> updateStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return ResponseEntity.ok(appointmentService.updateStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        appointmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
