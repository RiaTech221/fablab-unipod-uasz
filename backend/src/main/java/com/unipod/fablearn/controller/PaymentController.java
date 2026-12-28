package com.unipod.fablearn.controller;

import com.unipod.fablearn.entity.User;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.service.PaymentGatewayService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentGatewayService paymentService;

    public PaymentController(PaymentGatewayService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/providers")
    public Map<String, Object> providers() {
        return paymentService.getProvidersStatus();
    }

    @PostMapping("/checkout")
    public ResponseEntity<Map<String, Object>> checkout(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Connectez-vous pour effectuer un paiement.");
        }
        String provider = body.get("provider") != null ? String.valueOf(body.get("provider")) : "WAVE";
        String itemType = body.get("itemType") != null ? String.valueOf(body.get("itemType")) : "COURSE";
        Long itemId;
        try {
            itemId = Long.parseLong(String.valueOf(body.get("itemId")));
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Identifiant d'article invalide.");
        }

        Map<String, Object> result = paymentService.initiateCheckout(user, provider, itemType, itemId);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @GetMapping("/sessions/{ref}")
    public Map<String, Object> status(@PathVariable String ref, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        return paymentService.getTransactionStatus(user, ref);
    }

    @PostMapping("/sandbox/{ref}/confirm")
    public Map<String, Object> confirmSandbox(@PathVariable String ref, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        return paymentService.confirmSandboxPayment(user, ref);
    }

    @PostMapping("/sessions/{ref}/cancel")
    public Map<String, Object> cancel(@PathVariable String ref, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        return paymentService.cancelPayment(user, ref);
    }

    @PostMapping("/wave/webhook")
    public ResponseEntity<Map<String, Object>> waveWebhook(
            @RequestBody String rawBody,
            @RequestHeader(value = "Wave-Signature", required = false) String waveSignature
    ) {
        paymentService.handleWaveWebhook(rawBody, waveSignature);
        return ResponseEntity.ok(Map.of("received", true));
    }

    @PostMapping("/orange-money/webhook")
    public ResponseEntity<Map<String, Object>> orangeMoneyWebhook(@RequestBody Map<String, Object> body) {
        paymentService.handleOrangeMoneyWebhook(body);
        return ResponseEntity.ok(Map.of("received", true));
    }
}
