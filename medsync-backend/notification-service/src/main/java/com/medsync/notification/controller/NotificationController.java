package com.medsync.notification.controller;

import com.medsync.notification.dto.EmailRequest;
import com.medsync.notification.entity.EmailLog;
import com.medsync.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping("/notify/email")
    public ResponseEntity<Map<String, Object>> sendEmail(@RequestBody EmailRequest request) {
        Map<String, Object> result = notificationService.sendEmail(request);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/notify/appointment-confirm")
    public ResponseEntity<Map<String, Object>> sendAppointmentConfirmation(@RequestBody EmailRequest request) {
        Map<String, Object> result = notificationService.sendAppointmentConfirmation(request);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/notify/daily-schedule")
    public ResponseEntity<Map<String, Object>> sendDailySchedule(@RequestBody EmailRequest request) {
        Map<String, Object> result = notificationService.sendDailySchedule(request);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/notify/discharge-ready")
    public ResponseEntity<Map<String, Object>> sendDischargeReady(@RequestBody EmailRequest request) {
        Map<String, Object> result = notificationService.sendDischargeReady(request);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/notify/logs")
    public ResponseEntity<List<EmailLog>> getAllLogs() {
        List<EmailLog> logs = notificationService.getAllLogs();
        return ResponseEntity.ok(logs);
    }
}
