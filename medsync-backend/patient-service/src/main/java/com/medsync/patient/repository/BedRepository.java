package com.medsync.patient.repository;

import com.medsync.patient.entity.Bed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BedRepository extends JpaRepository<Bed, UUID> {
    List<Bed> findByWard(String ward);
    List<Bed> findByStatus(Bed.BedStatus status);
    Optional<Bed> findByBedNumber(String bedNumber);
    Optional<Bed> findByPatientId(UUID patientId);
    long countByStatus(Bed.BedStatus status);
}
