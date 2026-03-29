package com.cehibs.repository;

import com.cehibs.entity.Receipt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReceiptRepository extends JpaRepository<Receipt, Long> {

    // 🔍 Find receipt by ride ID
    Optional<Receipt> findByRideId(Long rideId);
}