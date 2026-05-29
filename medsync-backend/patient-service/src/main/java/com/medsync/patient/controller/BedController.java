package com.medsync.patient.controller;

import com.medsync.patient.entity.Bed;
import com.medsync.patient.service.BedService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/beds")
@RequiredArgsConstructor
public class BedController {

    private final BedService bedService;

    @GetMapping
    public ResponseEntity<List<Bed>> getAll(@RequestParam(required = false) String ward) {
        if (ward != null) return ResponseEntity.ok(bedService.getByWard(ward));
        return ResponseEntity.ok(bedService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Bed> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(bedService.getById(id));
    }

    @PutMapping("/{id}/assign")
    public ResponseEntity<Bed> assign(@PathVariable UUID id,
                                       @RequestBody Map<String, String> body) {
        UUID patientId = UUID.fromString(body.get("patientId"));
        return ResponseEntity.ok(bedService.assignPatient(id, patientId));
    }

    @PutMapping("/{id}/release")
    public ResponseEntity<Bed> release(@PathVariable UUID id) {
        return ResponseEntity.ok(bedService.releaseBed(id));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Bed> updateStatus(@PathVariable UUID id,
                                             @RequestBody Map<String, String> body) {
        Bed.BedStatus status = Bed.BedStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(bedService.updateStatus(id, status));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Long>> summary() {
        return ResponseEntity.ok(bedService.getOccupancySummary());
    }
}
