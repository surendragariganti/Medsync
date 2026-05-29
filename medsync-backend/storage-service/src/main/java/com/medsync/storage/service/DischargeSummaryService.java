package com.medsync.storage.service;

import com.medsync.storage.dto.DischargeRequest;
import com.medsync.storage.dto.DischargeResponse;
import com.medsync.storage.entity.DischargeSummary;
import com.medsync.storage.repository.DischargeSummaryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DischargeSummaryService {

    private final DischargeSummaryRepository dischargeSummaryRepository;
    private final AiDietService aiDietService;
    private final PdfService pdfService;
    private final StorageService storageService;

    public DischargeResponse create(DischargeRequest req) {
        log.info("Creating discharge summary for patient: {}", req.getPatientName());

        // Step 1: Generate AI diet plan
        String aiDietPlan = aiDietService.generateDietPlan(req.getDiagnosis(), req.getPatientName());

        // Step 2: Build and save entity to get ID
        DischargeSummary summary = DischargeSummary.builder()
                .patientId(req.getPatientId())
                .patientName(req.getPatientName())
                .patientCode(req.getPatientCode())
                .doctorId(req.getDoctorId())
                .doctorName(req.getDoctorName())
                .admissionDate(req.getAdmissionDate())
                .dischargeDate(req.getDischargeDate())
                .diagnosis(req.getDiagnosis())
                .treatment(req.getTreatment())
                .followUpInstructions(req.getFollowUpInstructions())
                .aiDietPlan(aiDietPlan)
                .build();

        summary = dischargeSummaryRepository.save(summary);

        // Step 3: Generate PDF
        byte[] pdfBytes = pdfService.generatePdf(summary);

        // Step 4: Save PDF to storage
        String fileName = "discharge-" + summary.getId() + ".pdf";
        String pdfUrl = storageService.savePdf(pdfBytes, fileName);

        // Step 5: Update entity with PDF info
        summary.setPdfFileName(fileName);
        summary.setPdfUrl(pdfUrl);
        summary = dischargeSummaryRepository.save(summary);

        log.info("Discharge summary created with ID: {}", summary.getId());
        return DischargeResponse.from(summary);
    }

    public DischargeResponse getById(UUID id) {
        DischargeSummary summary = dischargeSummaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Discharge summary not found with ID: " + id));
        return DischargeResponse.from(summary);
    }

    public List<DischargeResponse> getByPatient(UUID patientId) {
        return dischargeSummaryRepository.findByPatientId(patientId)
                .stream()
                .map(DischargeResponse::from)
                .collect(Collectors.toList());
    }

    public List<DischargeResponse> getAll() {
        return dischargeSummaryRepository.findAll()
                .stream()
                .map(DischargeResponse::from)
                .collect(Collectors.toList());
    }
}
