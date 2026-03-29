package com.cehibs.repository;

import com.cehibs.entity.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HospitalRepository extends JpaRepository<Hospital, Long> {

    // 🔍 Search hospital by name
    List<Hospital> findByNameContainingIgnoreCase(String name);
}