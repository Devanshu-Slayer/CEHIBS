package com.cehibs.repository;

import com.cehibs.entity.SOSRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SOSRequestRepository extends JpaRepository<SOSRequest, Long> {

    // 📄 Get SOS by status
    List<SOSRequest> findByStatus(String status);
}