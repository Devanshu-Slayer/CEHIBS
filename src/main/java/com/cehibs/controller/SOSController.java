package com.cehibs.controller;

import com.cehibs.entity.Ambulance;
import com.cehibs.entity.SOSRequest;
import com.cehibs.service.SOSService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/sos")
@RequiredArgsConstructor
public class SOSController {

    private final SOSService sosService;

    // 🚨 Create SOS + Assign nearest ambulance
    @PostMapping("/request")
    public ResponseEntity<?> requestSOS(@RequestBody Map<String, Double> body) {

        Double lat = body.get("lat");
        Double lon = body.get("lng");

        SOSRequest sos = sosService.createSOS(lat, lon);
        Ambulance ambulance = sosService.findNearestAmbulance(lat, lon);

        return ResponseEntity.ok(Map.of(
                "sosId", sos.getId(),
                "ambulanceId", ambulance != null ? ambulance.getId() : null,
                "eta", "8 min"
        ));
    }

    // 📄 Get SOS by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getSOS(@PathVariable Long id) {
        return ResponseEntity.ok(sosService.getSOSById(id));
    }

    // 🔄 Update status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String status = body.get("status");
        return ResponseEntity.ok(sosService.updateStatus(id, status));
    }
}