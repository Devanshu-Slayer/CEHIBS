package com.cehibs.service;

import com.cehibs.entity.Ambulance;
import com.cehibs.entity.SOSRequest;
import com.cehibs.repository.AmbulanceRepository;
import com.cehibs.repository.SOSRequestRepository;
import com.cehibs.util.HaversineUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SOSService {

    private final SOSRequestRepository sosRepo;
    private final AmbulanceRepository ambulanceRepo;

    // 🚨 Create SOS
    public SOSRequest createSOS(Double lat, Double lon) {
        SOSRequest sos = new SOSRequest();
        sos.setLatitude(lat);
        sos.setLongitude(lon);
        sos.setStatus("PENDING");

        return sosRepo.save(sos);
    }

    // 🚑 Find nearest ambulance
    public Ambulance findNearestAmbulance(Double lat, Double lon) {

        List<Ambulance> ambulances = ambulanceRepo.findByAvailableTrue();

        return ambulances.stream()
                .min(Comparator.comparing(a ->
                        HaversineUtil.distance(lat, lon, a.getLatitude(), a.getLongitude())
                ))
                .orElse(null);
    }

    // 📄 Get SOS by ID
    public SOSRequest getSOSById(Long id) {
        return sosRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("SOS not found"));
    }

    // 🔄 Update status
    public SOSRequest updateStatus(Long id, String status) {
        SOSRequest sos = getSOSById(id);
        sos.setStatus(status);
        return sosRepo.save(sos);
    }
}