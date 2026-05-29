package com.medsync.patient.service;

import com.medsync.patient.entity.Bed;
import com.medsync.patient.repository.BedRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BedService {

    private final BedRepository bedRepository;

    public List<Bed> getAll() {
        return bedRepository.findAll();
    }

    public List<Bed> getByWard(String ward) {
        return bedRepository.findByWard(ward);
    }

    public Bed getById(UUID id) {
        return bedRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bed not found: " + id));
    }

    public Bed assignPatient(UUID bedId, UUID patientId) {
        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new RuntimeException("Bed not found: " + bedId));
        if (bed.getStatus() == Bed.BedStatus.OCCUPIED) {
            throw new RuntimeException("Bed " + bed.getBedNumber() + " is already occupied");
        }
        bed.setStatus(Bed.BedStatus.OCCUPIED);
        bed.setPatientId(patientId);
        bed.setAssignedAt(LocalDateTime.now());
        return bedRepository.save(bed);
    }

    public Bed releaseBed(UUID bedId) {
        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new RuntimeException("Bed not found: " + bedId));
        bed.setStatus(Bed.BedStatus.FREE);
        bed.setPatientId(null);
        bed.setAssignedAt(null);
        return bedRepository.save(bed);
    }

    public Bed updateStatus(UUID bedId, Bed.BedStatus status) {
        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new RuntimeException("Bed not found: " + bedId));
        bed.setStatus(status);
        return bedRepository.save(bed);
    }

    public Map<String, Long> getOccupancySummary() {
        return Map.of(
                "free",        bedRepository.countByStatus(Bed.BedStatus.FREE),
                "occupied",    bedRepository.countByStatus(Bed.BedStatus.OCCUPIED),
                "reserved",    bedRepository.countByStatus(Bed.BedStatus.RESERVED),
                "maintenance", bedRepository.countByStatus(Bed.BedStatus.MAINTENANCE),
                "total",       bedRepository.count()
        );
    }
}
