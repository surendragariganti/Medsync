package com.medsync.notification.service;

import com.medsync.notification.dto.EmailRequest;
import com.medsync.notification.entity.EmailLog;
import com.medsync.notification.repository.EmailLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final EmailLogRepository emailLogRepository;

    @Value("${sendgrid.enabled}")
    private boolean sendgridEnabled;

    public Map<String, Object> sendEmail(EmailRequest req) {
        log.info("📧 MOCK EMAIL to: {} | Subject: {} | Type: {}",
                req.getRecipient(), req.getSubject(), req.getType());

        String payloadSummary = buildPayloadSummary(req);
        log.info("Payload summary: {}", payloadSummary);

        EmailLog emailLog = EmailLog.builder()
                .recipient(req.getRecipient())
                .subject(req.getSubject())
                .type(req.getType())
                .payload(payloadSummary)
                .status("SENT")
                .build();

        EmailLog saved = emailLogRepository.save(emailLog);

        if (sendgridEnabled) {
            sendViaSendGrid(req);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("status", "SENT");
        response.put("id", saved.getId().toString());
        response.put("recipient", saved.getRecipient());
        return response;
    }

    public Map<String, Object> sendAppointmentConfirmation(EmailRequest req) {
        req.setSubject("Appointment Confirmation - MedSync");
        req.setType("APPOINTMENT_CONFIRM");
        return sendEmail(req);
    }

    public Map<String, Object> sendDailySchedule(EmailRequest req) {
        req.setSubject("Your Daily Schedule - MedSync");
        req.setType("DAILY_SCHEDULE");
        return sendEmail(req);
    }

    public Map<String, Object> sendDischargeReady(EmailRequest req) {
        req.setSubject("Discharge Summary Ready - MedSync");
        req.setType("DISCHARGE_READY");
        return sendEmail(req);
    }

    public List<EmailLog> getAllLogs() {
        return emailLogRepository.findAll();
    }

    private String buildPayloadSummary(EmailRequest req) {
        StringBuilder sb = new StringBuilder();
        sb.append("type=").append(req.getType());
        if (req.getPatientName() != null) sb.append(", patientName=").append(req.getPatientName());
        if (req.getPatientCode() != null) sb.append(", patientCode=").append(req.getPatientCode());
        if (req.getDoctorId() != null) sb.append(", doctorId=").append(req.getDoctorId());
        if (req.getAppointmentDate() != null) sb.append(", appointmentDate=").append(req.getAppointmentDate());
        if (req.getAppointmentTime() != null) sb.append(", appointmentTime=").append(req.getAppointmentTime());
        if (req.getMessage() != null) sb.append(", message=").append(req.getMessage());
        return sb.toString();
    }

    private void sendViaSendGrid(EmailRequest req) {
        log.info("Real SendGrid would send here to: {}", req.getRecipient());
    }
}
