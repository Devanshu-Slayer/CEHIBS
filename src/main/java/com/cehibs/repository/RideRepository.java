package com.cehibs.repository;

import com.cehibs.entity.Ride;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RideRepository extends JpaRepository<Ride, Long> {

    // 🔍 Find rides by ambulance
    List<Ride> findByAmbulanceId(Long ambulanceId);

    // 🔍 Find ride by SOS
    Optional<Ride> findBySosId(Long sosId);
}