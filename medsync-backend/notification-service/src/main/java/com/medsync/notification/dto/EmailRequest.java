package com.medsync.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailRequest {

    // Required fields
    private String type;
    private String recipient;

    // Optional fields
    private String subject;
    private String patientName;
    private String patientCode;
    private String doctorId;
    private String appointmentDate;
    private String appointmentTime;
    private String message;
}
