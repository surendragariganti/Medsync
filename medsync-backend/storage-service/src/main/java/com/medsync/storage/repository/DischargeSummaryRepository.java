package com.medsync.storage.repository;

import com.medsync.storage.entity.DischargeSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DischargeSummaryRepository extends JpaRepository<DischargeSummary, UUID> {

    List<DischargeSummary> findByPatientId(UUID patientId);

    List<DischargeSummary> findByDoctorId(UUID doctorId);

    List<DischargeSummary> findByPatientCode(String patientCode);
}
