package com.medsync.appointment.service;

import com.medsync.appointment.dto.AppointmentRequest;
import com.medsync.appointment.dto.AppointmentResponse;
import com.medsync.appointment.entity.Appointment;
import com.medsync.appointment.entity.AppointmentStatus;
import com.medsync.appointment.repository.AppointmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final RestTemplate restTemplate;

    @Value("${notification.service.url}")
    private String notificationUrl;

    public List<AppointmentResponse> getAll() {
        return appointmentRepository.findAll().stream()
                .map(AppointmentResponse::from)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getByDoctor(UUID doctorId) {
        return appointmentRepository.findByDoctorId(doctorId).stream()
                .map(AppointmentResponse::from)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getByPatient(UUID patientId) {
        return appointmentRepository.findByPatientId(patientId).stream()
                .map(AppointmentResponse::from)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getToday() {
        return appointmentRepository.findByAppointmentDate(LocalDate.now()).stream()
                .map(AppointmentResponse::from)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getTodayByDoctor(UUID doctorId) {
        return appointmentRepository.findByDoctorIdAndAppointmentDate(doctorId, LocalDate.now()).stream()
                .map(AppointmentResponse::from)
                .collect(Collectors.toList());
    }

    public AppointmentResponse getById(UUID id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found with id: " + id));
        return AppointmentResponse.from(appointment);
    }

    public AppointmentResponse create(AppointmentRequest req) {
        Appointment appointment = Appointment.builder()
                .patientId(req.getPatientId())
                .doctorId(req.getDoctorId())
                .appointmentDate(req.getAppointmentDate())
                .appointmentTime(req.getAppointmentTime())
                .reason(req.getReason())
                .notes(req.getNotes())
                .status(AppointmentStatus.SCHEDULED)
                .emailSent(false)
                .createdBy(req.getCreatedBy())
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        sendConfirmationNotification(saved);
        return AppointmentResponse.from(saved);
    }

    public AppointmentResponse update(UUID id, AppointmentRequest req) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found with id: " + id));

        if (req.getPatientId() != null) appointment.setPatientId(req.getPatientId());
        if (req.getDoctorId() != null) appointment.setDoctorId(req.getDoctorId());
        if (req.getAppointmentDate() != null) appointment.setAppointmentDate(req.getAppointmentDate());
        if (req.getAppointmentTime() != null) appointment.setAppointmentTime(req.getAppointmentTime());
        if (req.getReason() != null) appointment.setReason(req.getReason());
        if (req.getNotes() != null) appointment.setNotes(req.getNotes());
        if (req.getCreatedBy() != null) appointment.setCreatedBy(req.getCreatedBy());

        return AppointmentResponse.from(appointmentRepository.save(appointment));
    }

    public AppointmentResponse updateStatus(UUID id, String status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found with id: " + id));

        try {
            appointment.setStatus(AppointmentStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status value: " + status);
        }

        return AppointmentResponse.from(appointmentRepository.save(appointment));
    }

    public void delete(UUID id) {
        if (!appointmentRepository.existsById(id)) {
            throw new RuntimeException("Appointment not found with id: " + id);
        }
        appointmentRepository.deleteById(id);
    }

    public Map<String, Long> countToday() {
        long count = appointmentRepository.countByAppointmentDate(LocalDate.now());
        return Map.of("count", count);
    }

    private void sendConfirmationNotification(Appointment appointment) {
        try {
            Map<String, Object> payload = Map.of(
                    "type", "APPOINTMENT_CONFIRMATION",
                    "doctorId", appointment.getDoctorId().toString(),
                    "patientId", appointment.getPatientId().toString(),
                    "appointmentDate", appointment.getAppointmentDate().toString(),
                    "appointmentTime", appointment.getAppointmentTime().toString()
            );
            restTemplate.postForObject(notificationUrl + "/notify/appointment-confirm", payload, Void.class);
            log.info("Confirmation notification sent for appointment: {}", appointment.getId());
        } catch (Exception e) {
            log.warn("Failed to send confirmation notification for appointment {}: {}", appointment.getId(), e.getMessage());
        }
    }
}
