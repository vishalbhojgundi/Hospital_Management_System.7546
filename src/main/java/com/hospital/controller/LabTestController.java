package com.hospital.controller;

import com.hospital.entity.LabTest;
import com.hospital.service.LabTestService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lab-tests")
@CrossOrigin(origins = "http://localhost:5173")
public class LabTestController {

    private final LabTestService labTestService;

    public LabTestController(LabTestService labTestService) {
        this.labTestService = labTestService;
    }

    @PostMapping
    public ResponseEntity<LabTest> saveLabTest(@RequestBody LabTest labTest) {
        return new ResponseEntity<>(
                labTestService.saveLabTest(labTest), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<LabTest>> getAllLabTests() {
        return ResponseEntity.ok(labTestService.getAllLabTests());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LabTest> getLabTestById(@PathVariable Long id) {
        return ResponseEntity.ok(labTestService.getLabTestById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LabTest> updateLabTest(
            @PathVariable Long id, @RequestBody LabTest labTest) {
        return ResponseEntity.ok(labTestService.updateLabTest(id, labTest));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLabTest(@PathVariable Long id) {
        labTestService.deleteLabTest(id);
        return ResponseEntity.noContent().build();
    }
}