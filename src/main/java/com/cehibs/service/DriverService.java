package com.cehibs.service;

import com.cehibs.entity.Ambulance;
import com.cehibs.entity.Ride;
import com.cehibs.entity.SOSRequest;
import com.cehibs.repository.AmbulanceRepository;
import com.cehibs.repository.RideRepository;
import com.cehibs.repository.SOSRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DriverService {

    private final AmbulanceRepository ambulanceRepo;
    private final SOSRequestRepository sosRepo;
    private final RideRepository rideRepo;

    // 📍 Update driver location
    public Ambulance updateLocation(Long id, Double lat, Double lon) {

        Ambulance ambulance = ambulanceRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Ambulance not found"));

        ambulance.setLatitude(lat);
        ambulance.setLongitude(lon);

        return ambulanceRepo.save(ambulance);
    }

    // ✅ Accept SOS
    public Ride acceptSOS(Long ambulanceId, Long sosId) {

        Ambulance ambulance = ambulanceRepo.findById(ambulanceId)
                .orElseThrow(() -> new RuntimeException("Ambulance not found"));

        SOSRequest sos = sosRepo.findById(sosId)
                .orElseThrow(() -> new RuntimeException("SOS not found"));

        ambulance.setAvailable(false);
        ambulanceRepo.save(ambulance);

        sos.setStatus("ACCEPTED");
        sosRepo.save(sos);

        Ride ride = new Ride();
        ride.setAmbulanceId(ambulanceId);
        ride.setSosId(sosId);
        ride.setStatus("ONGOING");

        return rideRepo.save(ride);
    }

    // ❌ Reject SOS
    public String rejectSOS(Long ambulanceId, Long sosId) {
        return "SOS rejected by driver " + ambulanceId;
    }
}