package com.cehibs.service;

import com.cehibs.entity.Receipt;
import com.cehibs.repository.ReceiptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReceiptService {

    private final ReceiptRepository receiptRepo;

    // 💳 Generate receipt
    public Receipt generateReceipt(Long rideId, Double amount) {

        Receipt receipt = new Receipt();
        receipt.setRideId(rideId);
        receipt.setAmount(amount);

        return receiptRepo.save(receipt);
    }

    // 📄 Get receipt
    public Receipt getById(Long id) {
        return receiptRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Receipt not found"));
    }
}