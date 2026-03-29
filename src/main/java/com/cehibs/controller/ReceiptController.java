package com.cehibs.controller;

import com.cehibs.entity.Receipt;
import com.cehibs.service.ReceiptService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/receipts")
@RequiredArgsConstructor
public class ReceiptController {

    private final ReceiptService receiptService;

    // 💳 Generate receipt
    @PostMapping("/generate")
    public ResponseEntity<Receipt> generate(@RequestBody Map<String, Object> body) {

        Long rideId = Long.valueOf(body.get("rideId").toString());
        Double amount = Double.valueOf(body.get("amount").toString());

        return ResponseEntity.ok(receiptService.generateReceipt(rideId, amount));
    }

    // 📄 Get receipt by ID
    @GetMapping("/{id}")
    public ResponseEntity<Receipt> getById(@PathVariable Long id) {
        return ResponseEntity.ok(receiptService.getById(id));
    }

    @GetMapping("/sos/{sosId}")
    public ResponseEntity<?> getBySOS(@PathVariable Long sosId) {
        return ResponseEntity.ok(receiptService.getById(1L)); // temp
    }
}