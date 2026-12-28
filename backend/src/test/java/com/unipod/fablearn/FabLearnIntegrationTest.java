package com.unipod.fablearn;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FabLearnIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAs(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(emptyOrNullString())))
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.get("token").asText();
    }

    @Test
    void healthEndpointReturnsOk() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok", is(true)))
                .andExpect(jsonPath("$.service", containsString("UNIPOD-UASZ")));
    }

    @Test
    void registerLoginAndMeFlowWorks() throws Exception {
        String email = "test.student@uasz.sn";
        MvcResult reg = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Étudiant Test UASZ",
                                "email", email,
                                "password", "secret123",
                                "role", "student"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", not(emptyOrNullString())))
                .andExpect(jsonPath("$.user.role", is("student")))
                .andReturn();

        String token = objectMapper.readTree(reg.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email", is(email)));
    }

    @Test
    void coursesCatalogAndEnrollmentUnlockLessons() throws Exception {
        mockMvc.perform(get("/api/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courses", hasSize(greaterThanOrEqualTo(4))));

        // Register a fresh student and enroll in course 1
        String regJson = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Nouveau Maker",
                                "email", "maker.enroll@uasz.sn",
                                "password", "pass1234",
                                "role", "student"
                        ))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String token = objectMapper.readTree(regJson).get("token").asText();

        // Before enrollment: hasAccess is false
        mockMvc.perform(get("/api/courses/1").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasAccess", is(false)));

        // Enroll
        mockMvc.perform(post("/api/courses/1/enroll")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("paymentMethod", "Wave"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.enrollment.payment_ref", startsWith("PAY-")));

        // After enrollment: hasAccess is true and all lessons unlocked
        mockMvc.perform(get("/api/courses/1").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasAccess", is(true)))
                .andExpect(jsonPath("$.lessons[1].locked", is(false)));
    }

    @Test
    void designPurchaseAndDownloadFlow() throws Exception {
        String token = loginAs("apprenant@fablab.com", "demo1234");

        // Design 1 is already purchased by seeded student -> download succeeds
        mockMvc.perform(get("/api/designs/1/download").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString("attachment")));
    }

    @Test
    void forumAndBookingsAndContactFlow() throws Exception {
        String token = loginAs("apprenant@fablab.com", "demo1234");

        // Forum create topic
        mockMvc.perform(post("/api/forum/topics")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Test découpe bois UASZ",
                                "category", "Machines",
                                "body", "Question sur la vitesse de gravure."
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()));

        // Machine booking + duplicate conflict 409
        Map<String, String> bookingPayload = Map.of(
                "machine_name", "Imprimante 3D Filament",
                "booking_date", "2026-12-30",
                "time_slot", "09:00 - 11:00",
                "project_note", "Prototype capteur"
        );
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookingPayload)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookingPayload)))
                .andExpect(status().isConflict());

        // Public contact form
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Visiteur UASZ",
                                "email", "visiteur@uasz.sn",
                                "subject", "Visite FabLab",
                                "message", "Bonjour, quels sont les horaires ?"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ok", is(true)));
    }

    @Test
    void adminEndpointsEnforceRoleAccess() throws Exception {
        String studentToken = loginAs("apprenant@fablab.com", "demo1234");
        String adminToken = loginAs("admin@fablab.com", "demo1234");

        mockMvc.perform(get("/api/admin/overview").header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/overview").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.users", greaterThanOrEqualTo(4)));

        mockMvc.perform(get("/api/admin/parc").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.machines", hasSize(greaterThanOrEqualTo(3))));

        // Admin & Trainer PUT update endpoints
        mockMvc.perform(put("/api/courses/1")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("price", 2200))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok", is(true)));

        mockMvc.perform(put("/api/designs/1")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("price", 650))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok", is(true)));
    }

    @Test
    void securityHardeningGuardsAndHeadersWork() throws Exception {
        // Unauthenticated access to protected endpoints returns 401 JSON + security headers
        mockMvc.perform(get("/api/admin/overview"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(jsonPath("$.error", not(emptyOrNullString())));

        // Student cannot access trainer dashboard (403)
        String studentToken = loginAs("apprenant@fablab.com", "demo1234");
        mockMvc.perform(get("/api/trainer/dashboard").header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // Registration cannot escalate role to admin
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Tentative Escalade",
                                "email", "escalade.test@uasz.sn",
                                "password", "securePass123",
                                "role", "admin"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role", is("student")));

        // Weak password rejected on register
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Court",
                                "email", "court.test@uasz.sn",
                                "password", "123",
                                "role", "student"
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void waveAndOrangeMoneyCheckoutLifecycleUnlocksCourse() throws Exception {
        // Providers status endpoint is public
        mockMvc.perform(get("/api/payments/providers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.wave.mode", is("SANDBOX")))
                .andExpect(jsonPath("$.orange_money.mode", is("SANDBOX")));

        String regJson = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Acheteur Wave",
                                "email", "wave.buyer@uasz.sn",
                                "password", "wavePass123",
                                "role", "student"
                        ))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String token = objectMapper.readTree(regJson).get("token").asText();

        // 1. Initiate Wave checkout -> PENDING transaction
        String checkoutJson = mockMvc.perform(post("/api/payments/checkout")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "provider", "WAVE",
                                "itemType", "COURSE",
                                "itemId", 3
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("PENDING")))
                .andExpect(jsonPath("$.client_reference", startsWith("WV-")))
                .andReturn().getResponse().getContentAsString();
        String ref = objectMapper.readTree(checkoutJson).get("client_reference").asText();

        // Course is still locked before confirmation
        mockMvc.perform(get("/api/courses/3").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasAccess", is(false)));

        // 2. Confirm sandbox transaction -> COMPLETED + course unlocked
        mockMvc.perform(post("/api/payments/sandbox/" + ref + "/confirm")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("COMPLETED")));

        mockMvc.perform(get("/api/courses/3").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasAccess", is(true)));
    }

    @Test
    void adminCanUpdateSiteContentAndPublicCanReadIt() throws Exception {
        String adminToken = loginAs("admin@fablab.com", "demo1234");
        String studentToken = loginAs("apprenant@fablab.com", "demo1234");

        // Public read returns default UASZ content
        mockMvc.perform(get("/api/site/content"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.footerHours", containsString("8h30")));

        // Student cannot update site content
        mockMvc.perform(put("/api/admin/site/content")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("footerHours", "Hacked"))))
                .andExpect(status().isForbidden());

        // Admin updates hours -> persisted and returned publicly
        mockMvc.perform(put("/api/admin/site/content")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "heroTitle", "FabLab UniPod UASZ 2026",
                                "footerHours", "Lun – Ven : 9h – 18h"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok", is(true)));

        mockMvc.perform(get("/api/site/content"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.footerHours", is("Lun – Ven : 9h – 18h")));
    }
}
