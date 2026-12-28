package com.unipod.fablearn.controller;

import com.unipod.fablearn.entity.Design;
import com.unipod.fablearn.entity.DesignPurchase;
import com.unipod.fablearn.entity.User;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.repository.DesignPurchaseRepository;
import com.unipod.fablearn.repository.DesignRepository;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/designs")
public class DesignController {

    private final DesignRepository designRepo;
    private final DesignPurchaseRepository purchaseRepo;

    public DesignController(DesignRepository designRepo, DesignPurchaseRepository purchaseRepo) {
        this.designRepo = designRepo;
        this.purchaseRepo = purchaseRepo;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Map<String, Object> listDesigns(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String machine,
            @AuthenticationPrincipal User user
    ) {
        String s = search == null ? "" : search.trim().toLowerCase();
        String mType = machine == null ? "" : machine.trim();

        Set<Long> boughtIds = new HashSet<>();
        if (user != null) {
            purchaseRepo.findByUserIdOrderByIdDesc(user.getId())
                    .forEach(dp -> boughtIds.add(dp.getDesign().getId()));
        }

        List<Map<String, Object>> designs = designRepo.findAllByOrderByIdDesc().stream()
                .filter(d -> mType.isEmpty() || "Toutes".equalsIgnoreCase(mType) || d.getMachineType().equalsIgnoreCase(mType))
                .filter(d -> s.isEmpty()
                        || d.getTitle().toLowerCase().contains(s)
                        || d.getSummary().toLowerCase().contains(s)
                        || d.getFileFormat().toLowerCase().contains(s))
                .map(d -> {
                    boolean unlocked = user != null && (Objects.equals(user.getId(), d.getTrainer().getId())
                            || boughtIds.contains(d.getId())
                            || "admin".equals(user.getRole()));
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("id", d.getId());
                    map.put("trainer_id", d.getTrainer().getId());
                    map.put("trainer_name", d.getTrainer().getName());
                    map.put("title", d.getTitle());
                    map.put("machine_type", d.getMachineType());
                    map.put("file_format", d.getFileFormat());
                    map.put("material", d.getMaterial());
                    map.put("dimensions", d.getDimensions());
                    map.put("price", d.getPrice());
                    map.put("currency", d.getCurrency());
                    map.put("summary", d.getSummary());
                    map.put("svg_preview", d.getSvgPreview());
                    map.put("download_filename", d.getDownloadFilename());
                    map.put("sales_count", purchaseRepo.countByDesignId(d.getId()));
                    map.put("unlocked", unlocked);
                    map.put("created_at", d.getCreatedAt());
                    return map;
                }).toList();

        return Map.of("designs", designs);
    }

    @PostMapping
    @Transactional
    public ResponseEntity<Map<String, Object>> createDesign(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        if (!"trainer".equals(user.getRole()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Seuls les formateurs peuvent publier des modèles.");
        }

        String title = str(body.get("title")).trim();
        String summary = str(body.get("summary")).trim();
        if (title.isEmpty() || summary.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Titre et description courte requis.");
        }

        Design d = new Design();
        d.setTrainer(user);
        d.setTitle(title);
        d.setMachineType(nonEmpty(str(body.get("machine_type")), "Découpe Laser"));
        d.setFileFormat(nonEmpty(str(body.get("file_format")), "SVG / DXF"));
        d.setMaterial(nonEmpty(str(body.get("material")), "Contreplaqué 3mm"));
        d.setDimensions(nonEmpty(str(body.get("dimensions")), "120 x 80 x 50 mm"));
        d.setPrice(Math.max(0, toInt(body.get("price"), 500)));
        d.setSummary(summary);
        d.setSvgPreview(str(body.get("svg_preview")).trim());
        d.setDownloadContent(nonEmpty(str(body.get("download_content")),
                "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 120\"><rect x=\"10\" y=\"10\" width=\"180\" height=\"100\" fill=\"none\" stroke=\"#ff0000\"/></svg>"));
        d.setDownloadFilename(nonEmpty(str(body.get("download_filename")), "modele-uasz.svg")
                .replaceAll("[^a-zA-Z0-9._-]", "-"));

        d = designRepo.save(d);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", d.getId(), "message", "Modèle publié !"));
    }

    @PutMapping("/{id}")
    @Transactional
    public Map<String, Object> updateDesign(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        Design d = designRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Modèle introuvable."));
        if (!Objects.equals(d.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Action non autorisée.");
        }
        if (body.containsKey("title") && !str(body.get("title")).trim().isEmpty()) d.setTitle(str(body.get("title")).trim());
        if (body.containsKey("machine_type")) d.setMachineType(nonEmpty(str(body.get("machine_type")), d.getMachineType()));
        if (body.containsKey("file_format")) d.setFileFormat(nonEmpty(str(body.get("file_format")), d.getFileFormat()));
        if (body.containsKey("material")) d.setMaterial(nonEmpty(str(body.get("material")), d.getMaterial()));
        if (body.containsKey("dimensions")) d.setDimensions(nonEmpty(str(body.get("dimensions")), d.getDimensions()));
        if (body.containsKey("price")) d.setPrice(Math.max(0, toInt(body.get("price"), d.getPrice())));
        if (body.containsKey("summary")) d.setSummary(nonEmpty(str(body.get("summary")), d.getSummary()));
        if (body.containsKey("download_filename")) {
            d.setDownloadFilename(nonEmpty(str(body.get("download_filename")), d.getDownloadFilename())
                    .replaceAll("[^a-zA-Z0-9._-]", "-"));
        }
        designRepo.save(d);
        return Map.of("ok", true);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public Map<String, Object> deleteDesign(@PathVariable Long id, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        Design d = designRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Modèle introuvable."));
        if (!Objects.equals(d.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Action non autorisée.");
        }
        designRepo.delete(d);
        return Map.of("ok", true);
    }

    private static final Set<String> ALLOWED_DESIGN_EXT = Set.of(
            ".svg", ".dxf", ".stl", ".nc", ".gcode", ".obj", ".3mf", ".step", ".stp", ".zip"
    );

    @PostMapping(value = "/{id}/file", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public Map<String, Object> uploadDesignFile(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestParam("file") MultipartFile file
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        Design d = designRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Modèle introuvable."));
        if (!Objects.equals(d.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Action non autorisée.");
        }
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Fichier vide.");
        }
        if (file.getSize() > 10L * 1024 * 1024) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Le fichier ne doit pas dépasser 10 Mo.");
        }
        String rawName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "modele.svg";
        String lower = rawName.toLowerCase();
        boolean extOk = ALLOWED_DESIGN_EXT.stream().anyMatch(lower::endsWith);
        if (!extOk) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Format non supporté. Formats acceptés : SVG, DXF, STL, NC, GCODE, OBJ, 3MF, STEP, ZIP.");
        }
        try {
            byte[] bytes = file.getBytes();
            String safeName = rawName.replaceAll("[^a-zA-Z0-9._-]", "-");
            d.setDownloadFilename(safeName);
            d.setDownloadContent("BASE64:" + Base64.getEncoder().encodeToString(bytes));
            if (lower.endsWith(".svg")) {
                String svgText = new String(bytes, StandardCharsets.UTF_8);
                if (svgText.contains("<svg") && !svgText.toLowerCase().contains("<script")) {
                    d.setSvgPreview(svgText);
                }
            }
            designRepo.save(d);
            return Map.of("ok", true, "download_filename", safeName);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur lors de l'enregistrement du fichier.");
        }
    }

    @PostMapping("/{id}/buy")
    @Transactional
    public ResponseEntity<Map<String, Object>> buyDesign(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody(required = false) Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Veuillez vous connecter pour acheter ce modèle.");
        Design d = designRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Modèle introuvable."));

        if (Objects.equals(d.getTrainer().getId(), user.getId())) {
            return ResponseEntity.ok(Map.of("alreadyOwned", true));
        }

        Optional<DesignPurchase> existing = purchaseRepo.findByUserIdAndDesignId(user.getId(), id);
        if (existing.isPresent()) {
            return ResponseEntity.ok(Map.of("alreadyPurchased", true));
        }

        String method = body != null && body.get("paymentMethod") != null
                ? String.valueOf(body.get("paymentMethod")).trim() : "Wave";
        String ref = "DES-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        DesignPurchase dp = new DesignPurchase();
        dp.setUser(user);
        dp.setDesign(d);
        dp.setAmountPaid(d.getPrice());
        dp.setPaymentMethod(method);
        dp.setPaymentRef(ref);
        purchaseRepo.save(dp);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Fichier débloqué ! Téléchargement prêt.",
                "payment_ref", ref
        ));
    }

    @GetMapping("/{id}/download")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> downloadDesign(@PathVariable Long id, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        Design d = designRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Modèle introuvable."));

        boolean allowed = Objects.equals(d.getTrainer().getId(), user.getId())
                || "admin".equals(user.getRole())
                || purchaseRepo.existsByUserIdAndDesignId(user.getId(), id);
        if (!allowed) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Veuillez acheter ce modèle avant de le télécharger.");
        }

        String safeFilename = nonEmpty(d.getDownloadFilename(), "modele-uasz.svg")
                .replaceAll("[^a-zA-Z0-9._-]", "-");
        String stored = d.getDownloadContent() != null ? d.getDownloadContent() : "";
        byte[] payload = stored.startsWith("BASE64:")
                ? Base64.getDecoder().decode(stored.substring(7))
                : stored.getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + safeFilename + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(payload);
    }

    private static String str(Object o) { return o == null ? "" : String.valueOf(o); }
    private static String nonEmpty(String v, String fallback) { return v.trim().isEmpty() ? fallback : v.trim(); }
    private static int toInt(Object o, int fallback) {
        try { return o == null ? fallback : Integer.parseInt(String.valueOf(o)); } catch (Exception e) { return fallback; }
    }
}
