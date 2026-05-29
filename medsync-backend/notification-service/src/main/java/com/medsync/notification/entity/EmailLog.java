package com.medsync.notification.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "email_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(columnDefinition = "uuid")
    private UUID id;

    @Column(nullable = false)
    private String recipient;

    private String subject;

    private String type;

    @Column(columnDefinition = "TEXT")
    private String payload;

    private LocalDateTime sentAt;

    @Builder.Default
    private String status = "SENT";

    @PrePersist
    protected void prePersist() {
        this.sentAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = "SENT";
        }
    }
}
