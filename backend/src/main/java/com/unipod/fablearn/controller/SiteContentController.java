package com.unipod.fablearn.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.unipod.fablearn.entity.SiteSetting;
import com.unipod.fablearn.entity.User;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.repository.SiteSettingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
public class SiteContentController {

    private static final String SITE_CONTENT_KEY = "vitrine_content";

    private final SiteSettingRepository settingRepo;
    private final ObjectMapper objectMapper;

    public SiteContentController(SiteSettingRepository settingRepo, ObjectMapper objectMapper) {
        this.settingRepo = settingRepo;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/site/content")
    @Transactional(readOnly = true)
    public Map<String, Object> getSiteContent() {
        return settingRepo.findById(SITE_CONTENT_KEY)
                .map(s -> {
                    try {
                        return objectMapper.readValue(s.getValue(), new TypeReference<Map<String, Object>>() {});
                    } catch (Exception e) {
                        return defaultContent();
                    }
                })
                .orElseGet(this::defaultContent);
    }

    @PutMapping("/admin/site/content")
    @Transactional
    public Map<String, Object> updateSiteContent(
            @AuthenticationPrincipal User admin,
            @RequestBody Map<String, Object> payload
    ) {
        if (admin == null || !"admin".equals(admin.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Accès réservé aux administrateurs.");
        }
        try {
            String json = objectMapper.writeValueAsString(payload);
            SiteSetting setting = settingRepo.findById(SITE_CONTENT_KEY)
                    .orElse(new SiteSetting(SITE_CONTENT_KEY, json));
            setting.setValue(json);
            setting.setUpdatedAt(Instant.now());
            settingRepo.save(setting);
            return Map.of("ok", true, "content", payload);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Contenu invalide.");
        }
    }

    private Map<String, Object> defaultContent() {
        Map<String, Object> c = new LinkedHashMap<>();
        c.put("heroKicker", "Université Assane Seck de Ziguinchor · UniPod");
        c.put("heroTitle", "L'innovation numérique au cœur de l'UASZ.");
        c.put("heroDesc", "Apprenez, concevez et prototypez sur nos machines de fabrication numérique.");
        c.put("aboutKicker", "Qui sommes-nous ?");
        c.put("aboutHighlight", "La Fabrique");
        c.put("aboutTitleSuffix", "de l'Innovation");
        c.put("aboutText", "Le hub FabLab ouvert de l'UASZ pour se former, concevoir et fabriquer de l'idée au prototype.");
        c.put("hubTitle", "Atelier & Hub FabLab");
        c.put("hubSubtitle", "Prototypage · Modélisation · Partage");
        c.put("fablabCardTitle", "FabLab");
        c.put("fablabCardText", "Atelier « Do It Yourself » équipé d'imprimantes 3D, découpeuse laser, fraiseuses CNC et stations électroniques.");
        c.put("joinCardTitle", "Comment rejoindre ?");
        c.put("joinCardText", "Suivez une formation en ligne, préparez vos plans MakerCase puis réservez votre créneau machine.");
        c.put("forWhoSubtitle", "Étudiants, chercheurs, artisans et entrepreneurs.");
        c.put("forWhoStudentTitle", "Étudiants & Apprenants");
        c.put("forWhoTrainerTitle", "Formateurs & Créateurs");
        c.put("footerTagline", "L'Excellence, ma référence · BP 523, Ziguinchor, Sénégal.");
        c.put("footerHours", "Lun – Jeu : 8h30 – 18h30 · Ven : 8h30 – 18h · Sam : 9h – 14h");
        c.put("footerCopyright", "© 2026 UniPod × Université Assane Seck de Ziguinchor");

        c.put("pillars", List.of(
                Map.of("view", "catalog", "category", "Impression 3D", "title", "Formations", "subtitle", "Parcours pratiques en ligne"),
                Map.of("view", "designs", "category", "Découpe Laser", "title", "Designs & MakerCase", "subtitle", "Plans STL, SVG et DXF"),
                Map.of("view", "machines", "category", "Fraiseuse CNC", "title", "Parc Machines", "subtitle", "Réservation sur le campus"),
                Map.of("view", "forum", "category", "Électronique", "title", "Communauté", "subtitle", "Entraide et projets UASZ")
        ));

        c.put("team", List.of(
                Map.of("initials", "DD", "name", "Formateur UNIPOD-UASZ", "tag", "Responsable FabLab", "role", "Découpe laser, impression 3D et modélisation MakerCase."),
                Map.of("initials", "CM", "name", "Claire Martin", "tag", "Mentore Électronique", "role", "Électronique embarquée, Arduino, KiCad et prototypage."),
                Map.of("initials", "AK", "name", "Aminata Koné", "tag", "Designeuse CAO", "role", "Conception 3D, communauté forum et ateliers débutants.")
        ));
        return c;
    }
}
