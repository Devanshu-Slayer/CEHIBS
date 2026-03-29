package com.cehibs.controller;

import com.cehibs.entity.Hospital;
import com.cehibs.service.HospitalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hospitals")
@RequiredArgsConstructor
public class HospitalController {

    private final HospitalService hospitalService;

    // ➕ Add hospital
    @PostMapping
    public ResponseEntity<?> addHospital(@RequestBody Hospital hospital) {
        return ResponseEntity.ok(hospitalService.save(hospital));
    }

    // 📄 Get all hospitals
    @GetMapping
    public ResponseEntity<List<Hospital>> getAll() {
        return ResponseEntity.ok(hospitalService.getAll());
    }

    // 📍 Find nearest hospital
    @PostMapping("/nearest")
    public ResponseEntity<?> getNearest(@RequestBody Map<String, Double> body) {

        Double lat = body.get("lat");
        Double lon = body.get("lon");

        return ResponseEntity.ok(hospitalService.findNearest(lat, lon));
    }

    @PostMapping("/resources")
    public ResponseEntity<?> updateResources(@RequestBody Map<String, Integer> body) {
        return ResponseEntity.ok("Resources updated");
    }
}