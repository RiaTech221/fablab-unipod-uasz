package com.unipod.fablearn.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.unipod.fablearn.entity.*;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

/**
 * Direct integration service for:
 *  - Wave Checkout API (https://api.wave.com/v1/checkout/sessions)
 *  - Orange Money Web Payment API (https://api.orange.com/orange-money-webpay/sn/v1/webpayment)
 *
 * Automatically switches from SANDBOX to LIVE as soon as the official provider credentials
 * are set in environment variables (WAVE_API_KEY / OM_CLIENT_ID + OM_CLIENT_SECRET + OM_MERCHANT_KEY).
 */
@Service
public class PaymentGatewayService {

    private static final Logger log = LoggerFactory.getLogger(PaymentGatewayService.class);

    private final PaymentTransactionRepository txRepo;
    private final CourseRepository courseRepo;
    private final DesignRepository designRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final DesignPurchaseRepository purchaseRepo;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${app.payments.wave.api-key:}")
    private String waveApiKey;

    @Value("${app.payments.wave.webhook-secret:}")
    private String waveWebhookSecret;

    @Value("${app.payments.wave.api-base:https://api.wave.com}")
    private String waveApiBase;

    @Value("${app.payments.orange-money.client-id:}")
    private String omClientId;

    @Value("${app.payments.orange-money.client-secret:}")
    private String omClientSecret;

    @Value("${app.payments.orange-money.merchant-key:}")
    private String omMerchantKey;

    @Value("${app.payments.orange-money.api-base:https://api.orange.com}")
    private String omApiBase;

    @Value("${app.payments.frontend-base-url:https://fablab-unipod-uasz.vercel.app}")
    private String frontendBaseUrl;

    @Value("${app.payments.backend-base-url:https://fablab-unipod-uasz-api.onrender.com}")
    private String backendBaseUrl;

    public PaymentGatewayService(
            PaymentTransactionRepository txRepo,
            CourseRepository courseRepo,
            DesignRepository designRepo,
            EnrollmentRepository enrollmentRepo,
            DesignPurchaseRepository purchaseRepo,
            ObjectMapper objectMapper
    ) {
        this.txRepo = txRepo;
        this.courseRepo = courseRepo;
        this.designRepo = designRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.purchaseRepo = purchaseRepo;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(15)).build();
    }

    public boolean isWaveLive() {
        return waveApiKey != null && !waveApiKey.isBlank();
    }

    public boolean isOrangeMoneyLive() {
        return omClientId != null && !omClientId.isBlank()
                && omClientSecret != null && !omClientSecret.isBlank()
                && omMerchantKey != null && !omMerchantKey.isBlank();
    }

    public Map<String, Object> getProvidersStatus() {
        return Map.of(
                "wave", Map.of("mode", isWaveLive() ? "LIVE" : "SANDBOX", "label", "Wave Sénégal"),
                "orange_money", Map.of("mode", isOrangeMoneyLive() ? "LIVE" : "SANDBOX", "label", "Orange Money")
        );
    }

    @Transactional
    public Map<String, Object> initiateCheckout(User user, String providerRaw, String itemTypeRaw, Long itemId) {
        String provider = normalizeProvider(providerRaw);
        String itemType = normalizeItemType(itemTypeRaw);

        int amount;
        String itemTitle;

        if ("COURSE".equals(itemType)) {
            Course course = courseRepo.findById(itemId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Formation introuvable."));
            if (Objects.equals(course.getTrainer().getId(), user.getId())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Vous êtes le formateur de cette formation.");
            }
            if (enrollmentRepo.findByUserIdAndCourseId(user.getId(), itemId).isPresent()) {
                return Map.of("alreadyUnlocked", true, "status", "COMPLETED", "message", "Formation déjà débloquée.");
            }
            amount = Math.max(0, course.getPrice());
            itemTitle = course.getTitle();
        } else {
            Design design = designRepo.findById(itemId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Modèle introuvable."));
            if (Objects.equals(design.getTrainer().getId(), user.getId())
                    || purchaseRepo.existsByUserIdAndDesignId(user.getId(), itemId)) {
                return Map.of("alreadyUnlocked", true, "status", "COMPLETED", "message", "Modèle déjà débloqué.");
            }
            amount = Math.max(0, design.getPrice());
            itemTitle = design.getTitle();
        }

        String prefix = "WAVE".equals(provider) ? "WV" : "OM";
        String clientRef = prefix + "-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();

        PaymentTransaction tx = new PaymentTransaction();
        tx.setUser(user);
        tx.setProvider(provider);
        tx.setItemType(itemType);
        tx.setItemId(itemId);
        tx.setAmount(amount);
        tx.setCurrency("XOF");
        tx.setStatus("PENDING");
        tx.setClientReference(clientRef);

        // Free items unlock immediately without external payment call
        if (amount == 0) {
            tx.setMode("FREE");
            tx = txRepo.save(tx);
            completeAndFulfill(tx);
            return buildCheckoutResponse(tx, itemTitle);
        }

        boolean live = "WAVE".equals(provider) ? isWaveLive() : isOrangeMoneyLive();
        tx.setMode(live ? "LIVE" : "SANDBOX");

        if (live && "WAVE".equals(provider)) {
            callWaveCheckoutApi(tx);
        } else if (live && "ORANGE_MONEY".equals(provider)) {
            callOrangeMoneyWebPayApi(tx);
        } else {
            // Sandbox session mirrors the exact same PENDING -> confirm -> COMPLETED lifecycle
            tx.setProviderSessionId("sbx_" + clientRef.toLowerCase());
            tx.setLaunchUrl(null);
        }

        tx = txRepo.save(tx);
        return buildCheckoutResponse(tx, itemTitle);
    }

    private void callWaveCheckoutApi(PaymentTransaction tx) {
        try {
            String targetView = "COURSE".equals(tx.getItemType()) ? "catalog" : "designs";
            String successUrl = frontendBaseUrl + "/#/" + targetView + "?payment_ref=" + tx.getClientReference();
            String errorUrl = frontendBaseUrl + "/#/" + targetView + "?payment_error=" + tx.getClientReference();

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("amount", String.valueOf(tx.getAmount()));
            payload.put("currency", "XOF");
            payload.put("client_reference", tx.getClientReference());
            payload.put("success_url", successUrl);
            payload.put("error_url", errorUrl);

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(waveApiBase + "/v1/checkout/sessions"))
                    .header("Authorization", "Bearer " + waveApiKey.trim())
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(15))
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                log.error("Wave Checkout API error ({}): {}", resp.statusCode(), resp.body());
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Impossible d'initialiser la session Wave. Réessayez.");
            }

            JsonNode root = objectMapper.readTree(resp.body());
            tx.setProviderSessionId(root.path("id").asText(""));
            tx.setLaunchUrl(root.path("wave_launch_url").asText(""));
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            log.error("Erreur appel Wave Checkout API", e);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Erreur de communication avec Wave.");
        }
    }

    private void callOrangeMoneyWebPayApi(PaymentTransaction tx) {
        try {
            // 1. Obtain OAuth2 Bearer Token from Orange Developer API
            String basic = Base64.getEncoder().encodeToString(
                    (omClientId.trim() + ":" + omClientSecret.trim()).getBytes(StandardCharsets.UTF_8)
            );
            HttpRequest tokenReq = HttpRequest.newBuilder()
                    .uri(URI.create(omApiBase + "/oauth/v3/token"))
                    .header("Authorization", "Basic " + basic)
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .timeout(Duration.ofSeconds(15))
                    .POST(HttpRequest.BodyPublishers.ofString("grant_type=" + URLEncoder.encode("client_credentials", StandardCharsets.UTF_8)))
                    .build();

            HttpResponse<String> tokenResp = httpClient.send(tokenReq, HttpResponse.BodyHandlers.ofString());
            if (tokenResp.statusCode() < 200 || tokenResp.statusCode() >= 300) {
                log.error("Orange Money OAuth error ({}): {}", tokenResp.statusCode(), tokenResp.body());
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Authentification Orange Money indisponible.");
            }
            String accessToken = objectMapper.readTree(tokenResp.body()).path("access_token").asText("");

            // 2. Create Web Payment Session
            String targetView = "COURSE".equals(tx.getItemType()) ? "catalog" : "designs";
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("merchant_key", omMerchantKey.trim());
            payload.put("currency", "XOF");
            payload.put("order_id", tx.getClientReference());
            payload.put("amount", tx.getAmount());
            payload.put("return_url", frontendBaseUrl + "/#/" + targetView + "?payment_ref=" + tx.getClientReference());
            payload.put("cancel_url", frontendBaseUrl + "/#/" + targetView + "?payment_error=" + tx.getClientReference());
            payload.put("notif_url", backendBaseUrl + "/api/payments/orange-money/webhook");
            payload.put("lang", "fr");
            payload.put("reference", "UniPod-UASZ");

            HttpRequest payReq = HttpRequest.newBuilder()
                    .uri(URI.create(omApiBase + "/orange-money-webpay/sn/v1/webpayment"))
                    .header("Authorization", "Bearer " + accessToken)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(15))
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> payResp = httpClient.send(payReq, HttpResponse.BodyHandlers.ofString());
            if (payResp.statusCode() < 200 || payResp.statusCode() >= 300) {
                log.error("Orange Money WebPay error ({}): {}", payResp.statusCode(), payResp.body());
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Impossible d'initialiser le paiement Orange Money.");
            }

            JsonNode root = objectMapper.readTree(payResp.body());
            tx.setProviderSessionId(root.path("notif_token").asText(""));
            tx.setLaunchUrl(root.path("payment_url").asText(""));
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            log.error("Erreur appel Orange Money API", e);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Erreur de communication avec Orange Money.");
        }
    }

    @Transactional
    public Map<String, Object> confirmSandboxPayment(User user, String clientRef) {
        PaymentTransaction tx = txRepo.findByClientReference(clientRef)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Transaction introuvable."));
        if (!Objects.equals(tx.getUser().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Accès refusé à cette transaction.");
        }
        if (!"SANDBOX".equals(tx.getMode())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Confirmation manuelle interdite en mode LIVE.");
        }
        completeAndFulfill(tx);
        return Map.of(
                "ok", true,
                "status", tx.getStatus(),
                "client_reference", tx.getClientReference(),
                "message", "Paiement confirmé ! Votre accès est débloqué."
        );
    }

    @Transactional
    public Map<String, Object> cancelPayment(User user, String clientRef) {
        PaymentTransaction tx = txRepo.findByClientReference(clientRef)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Transaction introuvable."));
        if (!Objects.equals(tx.getUser().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Accès refusé.");
        }
        if ("PENDING".equals(tx.getStatus())) {
            tx.setStatus("CANCELLED");
            txRepo.save(tx);
        }
        return Map.of("ok", true, "status", tx.getStatus());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getTransactionStatus(User user, String clientRef) {
        PaymentTransaction tx = txRepo.findByClientReference(clientRef)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Transaction introuvable."));
        if (!Objects.equals(tx.getUser().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Accès refusé.");
        }
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("client_reference", tx.getClientReference());
        res.put("provider", tx.getProvider());
        res.put("mode", tx.getMode());
        res.put("status", tx.getStatus());
        res.put("item_type", tx.getItemType());
        res.put("item_id", tx.getItemId());
        res.put("amount", tx.getAmount());
        res.put("currency", tx.getCurrency());
        return res;
    }

    /**
     * Official Wave Webhook handler with HMAC-SHA256 signature verification (Wave-Signature: t=...,v1=...).
     */
    @Transactional
    public void handleWaveWebhook(String rawBody, String waveSignatureHeader) {
        if (waveWebhookSecret == null || waveWebhookSecret.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "WAVE_WEBHOOK_SECRET non configuré.");
        }
        if (!verifyWaveSignature(rawBody, waveSignatureHeader, waveWebhookSecret.trim())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Signature Wave invalide.");
        }
        try {
            JsonNode root = objectMapper.readTree(rawBody);
            String eventType = root.path("type").asText("");
            JsonNode data = root.path("data");
            String clientRef = data.path("client_reference").asText("");
            String sessionId = data.path("id").asText("");

            Optional<PaymentTransaction> opt = !clientRef.isBlank()
                    ? txRepo.findByClientReference(clientRef)
                    : txRepo.findByProviderSessionId(sessionId);

            if (opt.isEmpty()) return;
            PaymentTransaction tx = opt.get();

            if ("checkout.session.completed".equals(eventType)) {
                completeAndFulfill(tx);
            } else if ("checkout.session.expired".equals(eventType) || "checkout.session.failed".equals(eventType)) {
                if ("PENDING".equals(tx.getStatus())) {
                    tx.setStatus("FAILED");
                    txRepo.save(tx);
                }
            }
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            log.error("Erreur traitement webhook Wave", e);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Payload webhook Wave invalide.");
        }
    }

    /**
     * Official Orange Money WebPay Webhook handler verifying notif_token against stored session.
     */
    @Transactional
    public void handleOrangeMoneyWebhook(Map<String, Object> body) {
        String notifToken = body.get("notif_token") != null ? String.valueOf(body.get("notif_token")).trim() : "";
        String status = body.get("status") != null ? String.valueOf(body.get("status")).trim().toUpperCase() : "";

        if (notifToken.isEmpty()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "notif_token manquant.");
        }
        PaymentTransaction tx = txRepo.findByProviderSessionId(notifToken)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Session Orange Money inconnue."));

        if ("SUCCESS".equals(status)) {
            completeAndFulfill(tx);
        } else if ("FAILED".equals(status) || "EXPIRED".equals(status) || "CANCELLED".equals(status)) {
            if ("PENDING".equals(tx.getStatus())) {
                tx.setStatus("FAILED");
                txRepo.save(tx);
            }
        }
    }

    private void completeAndFulfill(PaymentTransaction tx) {
        if ("COMPLETED".equals(tx.getStatus())) {
            return; // Idempotent
        }
        tx.setStatus("COMPLETED");
        tx.setCompletedAt(Instant.now());
        txRepo.save(tx);

        String methodLabel = "WAVE".equals(tx.getProvider()) ? "Wave" : "Orange Money";
        if ("COURSE".equals(tx.getItemType())) {
            if (enrollmentRepo.findByUserIdAndCourseId(tx.getUser().getId(), tx.getItemId()).isEmpty()) {
                courseRepo.findById(tx.getItemId()).ifPresent(course -> {
                    Enrollment e = new Enrollment();
                    e.setUser(tx.getUser());
                    e.setCourse(course);
                    e.setAmountPaid(tx.getAmount());
                    e.setPaymentMethod(methodLabel);
                    e.setPaymentRef(tx.getClientReference());
                    enrollmentRepo.save(e);
                });
            }
        } else if ("DESIGN".equals(tx.getItemType())) {
            if (!purchaseRepo.existsByUserIdAndDesignId(tx.getUser().getId(), tx.getItemId())) {
                designRepo.findById(tx.getItemId()).ifPresent(design -> {
                    DesignPurchase dp = new DesignPurchase();
                    dp.setUser(tx.getUser());
                    dp.setDesign(design);
                    dp.setAmountPaid(tx.getAmount());
                    dp.setPaymentMethod(methodLabel);
                    dp.setPaymentRef(tx.getClientReference());
                    purchaseRepo.save(dp);
                });
            }
        }
    }

    private boolean verifyWaveSignature(String payload, String header, String secret) {
        if (header == null || header.isBlank()) return false;
        String timestamp = null;
        String signature = null;
        for (String part : header.split(",")) {
            String[] kv = part.trim().split("=", 2);
            if (kv.length == 2) {
                if ("t".equals(kv[0])) timestamp = kv[1];
                if ("v1".equals(kv[0])) signature = kv[1];
            }
        }
        if (timestamp == null || signature == null) return false;
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] expected = mac.doFinal((timestamp + payload).getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : expected) hex.append(String.format("%02x", b));
            return MessageDigest.isEqual(
                    hex.toString().getBytes(StandardCharsets.UTF_8),
                    signature.toLowerCase().getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception e) {
            return false;
        }
    }

    private Map<String, Object> buildCheckoutResponse(PaymentTransaction tx, String itemTitle) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("client_reference", tx.getClientReference());
        m.put("provider", tx.getProvider());
        m.put("mode", tx.getMode());
        m.put("status", tx.getStatus());
        m.put("amount", tx.getAmount());
        m.put("currency", tx.getCurrency());
        m.put("item_type", tx.getItemType());
        m.put("item_id", tx.getItemId());
        m.put("item_title", itemTitle);
        m.put("launch_url", tx.getLaunchUrl());
        return m;
    }

    private String normalizeProvider(String raw) {
        String s = raw == null ? "" : raw.trim().toUpperCase();
        if (s.contains("ORANGE") || "OM".equals(s)) return "ORANGE_MONEY";
        return "WAVE";
    }

    private String normalizeItemType(String raw) {
        String s = raw == null ? "" : raw.trim().toUpperCase();
        if ("DESIGN".equals(s)) return "DESIGN";
        return "COURSE";
    }
}
