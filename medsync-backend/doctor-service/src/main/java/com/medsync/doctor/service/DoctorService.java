package com.medsync.doctor.service;

import com.medsync.doctor.dto.DoctorRequest;
import com.medsync.doctor.dto.DoctorResponse;
import com.medsync.doctor.entity.Doctor;
import com.medsync.doctor.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;

    public List<DoctorResponse> getAll() {
        return doctorRepository.findAll().stream().map(DoctorResponse::from).toList();
    }

    public List<DoctorResponse> getActive() {
        return doctorRepository.findByStatus(Doctor.DoctorStatus.ACTIVE)
                .stream().map(DoctorResponse::from).toList();
    }

    public DoctorResponse getById(UUID id) {
        return doctorRepository.findById(id)
                .map(DoctorResponse::from)
                .orElseThrow(() -> new RuntimeException("Doctor not found: " + id));
    }

    public DoctorResponse create(DoctorRequest req) {
        Doctor doctor = Doctor.builder()
                .userId(req.getUserId())
                .firstName(req.getFirstName())
                .lastName(req.getLastName())
                .specialisation(req.getSpecialisation())
                .department(req.getDepartment())
                .phone(req.getPhone())
                .email(req.getEmail())
                .qualification(req.getQualification())
                .status(req.getStatus() != null ? req.getStatus() : Doctor.DoctorStatus.ACTIVE)
                .build();
        return DoctorResponse.from(doctorRepository.save(doctor));
    }

    public DoctorResponse update(UUID id, DoctorRequest req) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found: " + id));

        if (req.getFirstName() != null)     doctor.setFirstName(req.getFirstName());
        if (req.getLastName() != null)      doctor.setLastName(req.getLastName());
        if (req.getSpecialisation() != null) doctor.setSpecialisation(req.getSpecialisation());
        if (req.getDepartment() != null)    doctor.setDepartment(req.getDepartment());
        if (req.getPhone() != null)         doctor.setPhone(req.getPhone());
        if (req.getEmail() != null)         doctor.setEmail(req.getEmail());
        if (req.getQualification() != null) doctor.setQualification(req.getQualification());
        if (req.getStatus() != null)        doctor.setStatus(req.getStatus());

        return DoctorResponse.from(doctorRepository.save(doctor));
    }

    public void delete(UUID id) {
        if (!doctorRepository.existsById(id)) {
            throw new RuntimeException("Doctor not found: " + id);
        }
        doctorRepository.deleteById(id);
    }

    public long countActive() {
        return doctorRepository.findByStatus(Doctor.DoctorStatus.ACTIVE).size();
    }
}
