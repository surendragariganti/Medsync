package com.medsync.patient.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "beds")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bed {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "bed_number", unique = true, nullable = false)
    private String bedNumber;

    @Column(nullable = false)
    private String ward;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private BedStatus status = BedStatus.FREE;

    @Column(name = "patient_id")
    private UUID patientId;

    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    public enum BedStatus {
        FREE, OCCUPIED, RESERVED, MAINTENANCE
    }
}
