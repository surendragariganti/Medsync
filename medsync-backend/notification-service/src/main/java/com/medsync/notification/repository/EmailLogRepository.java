package com.medsync.notification.repository;

import com.medsync.notification.entity.EmailLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface EmailLogRepository extends JpaRepository<EmailLog, UUID> {

    List<EmailLog> findByRecipient(String recipient);

    List<EmailLog> findByType(String type);

    List<EmailLog> findByStatus(String status);
}
