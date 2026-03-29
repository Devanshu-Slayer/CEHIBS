package com.cehibs.service;

import com.cehibs.entity.Hospital;
import com.cehibs.repository.HospitalRepository;
import com.cehibs.util.HaversineUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HospitalService {

    private final HospitalRepository hospitalRepo;

    // ➕ Save hospital
    public Hospital save(Hospital hospital) {
        return hospitalRepo.save(hospital);
    }

    // 📄 Get all
    public List<Hospital> getAll() {
        return hospitalRepo.findAll();
    }

    // 📍 Find nearest hospital
    public Hospital findNearest(Double lat, Double lon) {

        List<Hospital> hospitals = hospitalRepo.findAll();

        return hospitals.stream()
                .min(Comparator.comparing(h ->
                        HaversineUtil.distance(lat, lon, h.getLatitude(), h.getLongitude())
                ))
                .orElse(null);
    }
}