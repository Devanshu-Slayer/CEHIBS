package com.cehibs.controller;

import com.cehibs.entity.Ambulance;
import com.cehibs.service.DriverService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/driver")
@RequiredArgsConstructor
public class DriverController {

    private final DriverService driverService;

    // 📍 Update driver location
    @PutMapping("/location/{id}")
    public ResponseEntity<?> updateLocation(
            @PathVariable Long id,
            @RequestBody Map<String, Double> body) {

        Double lat = body.get("lat");
        Double lon = body.get("lon");

        Ambulance ambulance = driverService.updateLocation(id, lat, lon);
        return ResponseEntity.ok(ambulance);
    }

    // ✅ Accept SOS
    @PostMapping("/accept/{sosId}")
    public ResponseEntity<?> acceptSOS(@PathVariable Long sosId) {

        Long ambulanceId = 1L; // TEMP (later from JWT)

        return ResponseEntity.ok(driverService.acceptSOS(ambulanceId, sosId));
    }

    // ❌ Reject SOS
    @PostMapping("/reject/{sosId}")
    public ResponseEntity<?> rejectSOS(@PathVariable Long sosId) {

        Long ambulanceId = 1L;

        return ResponseEntity.ok(driverService.rejectSOS(ambulanceId, sosId));
    }
}