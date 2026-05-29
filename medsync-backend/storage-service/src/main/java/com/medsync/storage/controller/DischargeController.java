package com.medsync.storage.controller;

import com.medsync.storage.dto.DischargeRequest;
import com.medsync.storage.dto.DischargeResponse;
import com.medsync.storage.service.DischargeSummaryService;
import com.medsync.storage.service.StorageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/discharge")
@RequiredArgsConstructor
public class DischargeController {

    private final DischargeSummaryService dischargeSummaryService;
    private final StorageService storageService;

    @PostMapping("/generate")
    public ResponseEntity<DischargeResponse> generateDischargeSummary(
            @Valid @RequestBody DischargeRequest request) {
        DischargeResponse response = dischargeSummaryService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DischargeResponse> getById(@PathVariable UUID id) {
        DischargeResponse response = dischargeSummaryService.getById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<DischargeResponse>> getByPatient(@PathVariable UUID patientId) {
        List<DischargeResponse> responses = dischargeSummaryService.getByPatient(patientId);
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/download/{fileName}")
    public ResponseEntity<byte[]> downloadByFileName(@PathVariable String fileName) {
        byte[] pdfBytes = storageService.loadPdf(fileName);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", fileName);

        return ResponseEntity.ok().headers(headers).body(pdfBytes);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadById(@PathVariable UUID id) {
        DischargeResponse summary = dischargeSummaryService.getById(id);
        String fileName = summary.getPdfFileName();

        byte[] pdfBytes = storageService.loadPdf(fileName);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", fileName);

        return ResponseEntity.ok().headers(headers).body(pdfBytes);
    }

    @GetMapping
    public ResponseEntity<List<DischargeResponse>> getAll() {
        List<DischargeResponse> responses = dischargeSummaryService.getAll();
        return ResponseEntity.ok(responses);
    }
}
