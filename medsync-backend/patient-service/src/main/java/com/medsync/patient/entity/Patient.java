package com.medsync.patient.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "patients")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "patient_code", unique = true)
    private String patientCode;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    private String gender;
    @Column(name = "blood_group")
    private String bloodGroup;
    private String phone;
    private String email;

    @Column(columnDefinition = "TEXT")
    private String address;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "text[]")
    private String[] allergies;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "chronic_conditions", columnDefinition = "text[]")
    private String[] chronicConditions;

    @Column(name = "assigned_doctor_id")
    private UUID assignedDoctorId;

    @Column(name = "insurance_no")
    private String insuranceNo;

    @Column(name = "emergency_contact")
    private String emergencyContact;

    @Column(name = "aadhaar_id")
    private String aadhaarId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
