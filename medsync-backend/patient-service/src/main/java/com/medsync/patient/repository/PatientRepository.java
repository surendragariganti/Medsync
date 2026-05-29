package com.medsync.patient.repository;

import com.medsync.patient.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PatientRepository extends JpaRepository<Patient, UUID> {
    Optional<Patient> findByPatientCode(String patientCode);
    List<Patient> findByAssignedDoctorId(UUID doctorId);
    boolean existsByEmail(String email);

    @Query("SELECT MAX(p.patientCode) FROM Patient p WHERE p.patientCode LIKE 'P-%'")
    Optional<String> findMaxPatientCode();
}
