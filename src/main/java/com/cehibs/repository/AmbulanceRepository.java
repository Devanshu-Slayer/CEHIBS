package com.cehibs.repository;

import com.cehibs.entity.Ambulance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AmbulanceRepository extends JpaRepository<Ambulance, Long> {

    // ✅ Get all available ambulances
    List<Ambulance> findByAvailableTrue();

    // 🔍 Find by driver name (optional feature)
    List<Ambulance> findByDriverNameContainingIgnoreCase(String driverName);
}