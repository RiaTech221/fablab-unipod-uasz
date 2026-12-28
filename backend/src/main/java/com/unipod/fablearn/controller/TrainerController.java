package com.unipod.fablearn.controller;

import com.unipod.fablearn.entity.TrainerService;
import com.unipod.fablearn.entity.User;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/trainer")
public class TrainerController {

    private final CourseRepository courseRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final DesignRepository designRepo;
    private final DesignPurchaseRepository purchaseRepo;
    private final TrainerServiceRepository serviceRepo;
    private final UserRepository userRepo;

    public TrainerController(
            CourseRepository courseRepo,
            EnrollmentRepository enrollmentRepo,
            DesignRepository designRepo,
            DesignPurchaseRepository purchaseRepo,
            TrainerServiceRepository serviceRepo,
            UserRepository userRepo
    ) {
        this.courseRepo = courseRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.designRepo = designRepo;
        this.purchaseRepo = purchaseRepo;
        this.serviceRepo = serviceRepo;
        this.userRepo = userRepo;
    }

    @GetMapping("/dashboard")
    @Transactional(readOnly = true)
    public Map<String, Object> dashboard(@AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        if (!"trainer".equals(user.getRole()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Espace réservé aux formateurs.");
        }

        List<Map<String, Object>> courses = courseRepo.findByTrainerIdOrderByIdDesc(user.getId()).stream().map(c -> {
            var enrs = enrollmentRepo.findByCourseId(c.getId());
            int rev = enrs.stream().mapToInt(e -> e.getAmountPaid()).sum();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("title", c.getTitle());
            m.put("category", c.getCategory());
            m.put("level", c.getLevel());
            m.put("price", c.getPrice());
            m.put("currency", c.getCurrency());
            m.put("duration", c.getDuration());
            m.put("summary", c.getSummary());
            m.put("cover_emoji", c.getCoverEmoji());
            m.put("sales_count", enrs.size());
            m.put("revenue", rev);
            return m;
        }).toList();

        List<Map<String, Object>> designs = designRepo.findByTrainerIdOrderByIdDesc(user.getId()).stream().map(d -> {
            var buys = purchaseRepo.findByDesignId(d.getId());
            int rev = buys.stream().mapToInt(b -> b.getAmountPaid()).sum();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", d.getId());
            m.put("title", d.getTitle());
            m.put("machine_type", d.getMachineType());
            m.put("file_format", d.getFileFormat());
            m.put("material", d.getMaterial());
            m.put("dimensions", d.getDimensions());
            m.put("summary", d.getSummary());
            m.put("download_filename", d.getDownloadFilename());
            m.put("price", d.getPrice());
            m.put("sales_count", buys.size());
            m.put("revenue", rev);
            return m;
        }).toList();

        List<Map<String, Object>> services = serviceRepo.findByTrainerIdOrderByIdDesc(user.getId()).stream().map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("title", s.getTitle());
            m.put("category", s.getCategory());
            m.put("price", s.getPrice());
            m.put("delay_text", s.getDelayText());
            m.put("description", s.getDescription());
            m.put("active", s.getActive());
            return m;
        }).toList();

        List<Map<String, Object>> sales = new ArrayList<>();
        int courseRev = 0;
        int designRev = 0;

        for (var e : enrollmentRepo.findByCourseTrainerIdOrderByIdDesc(user.getId())) {
            courseRev += e.getAmountPaid();
            Map<String, Object> s = new LinkedHashMap<>();
            s.put("kind", "Formation");
            s.put("amount_paid", e.getAmountPaid());
            s.put("payment_method", e.getPaymentMethod());
            s.put("payment_ref", e.getPaymentRef());
            s.put("purchased_at", e.getPurchasedAt());
            s.put("buyer_name", e.getUser().getName());
            s.put("item_title", e.getCourse().getTitle());
            sales.add(s);
        }
        for (var dp : purchaseRepo.findByDesignTrainerIdOrderByIdDesc(user.getId())) {
            designRev += dp.getAmountPaid();
            Map<String, Object> s = new LinkedHashMap<>();
            s.put("kind", "Design");
            s.put("amount_paid", dp.getAmountPaid());
            s.put("payment_method", dp.getPaymentMethod());
            s.put("payment_ref", dp.getPaymentRef());
            s.put("purchased_at", dp.getPurchasedAt());
            s.put("buyer_name", dp.getUser().getName());
            s.put("item_title", dp.getDesign().getTitle());
            sales.add(s);
        }

        return Map.of(
                "courses", courses,
                "designs", designs,
                "services", services,
                "sales", sales,
                "totals", Map.of(
                        "total_sales", sales.size(),
                        "total_revenue", courseRev + designRev,
                        "course_revenue", courseRev,
                        "design_revenue", designRev
                )
        );
    }

    @PostMapping("/services")
    @Transactional
    public ResponseEntity<Map<String, Object>> createService(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null || (!"trainer".equals(user.getRole()) && !"admin".equals(user.getRole()))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Formateur requis.");
        }
        String title = str(body.get("title")).trim();
        String description = str(body.get("description")).trim();
        if (title.isEmpty() || description.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Titre et description requis.");
        }

        TrainerService s = new TrainerService();
        s.setTrainer(user);
        s.setTitle(title);
        s.setCategory(nonEmpty(str(body.get("category")), "Prestation FabLab"));
        s.setPrice(Math.max(0, toInt(body.get("price"), 5000)));
        s.setDelayText(nonEmpty(str(body.get("delay_text")), "48h"));
        s.setDescription(description);
        serviceRepo.save(s);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("ok", true));
    }

    @PutMapping("/services/{id}")
    @Transactional
    public Map<String, Object> updateService(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        TrainerService s = serviceRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Prestation introuvable."));
        if (!Objects.equals(s.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Non autorisé.");
        }
        if (body.containsKey("title") && !str(body.get("title")).trim().isEmpty()) s.setTitle(str(body.get("title")).trim());
        if (body.containsKey("category")) s.setCategory(nonEmpty(str(body.get("category")), s.getCategory()));
        if (body.containsKey("delay_text")) s.setDelayText(nonEmpty(str(body.get("delay_text")), s.getDelayText()));
        if (body.containsKey("price")) s.setPrice(Math.max(0, toInt(body.get("price"), s.getPrice())));
        if (body.containsKey("description")) s.setDescription(nonEmpty(str(body.get("description")), s.getDescription()));
        serviceRepo.save(s);
        return Map.of("ok", true);
    }

    @PatchMapping("/services/{id}/toggle")
    @Transactional
    public Map<String, Object> toggleService(@PathVariable Long id, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        TrainerService s = serviceRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Prestation introuvable."));
        if (!Objects.equals(s.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Non autorisé.");
        }
        s.setActive(!Boolean.TRUE.equals(s.getActive()));
        serviceRepo.save(s);
        return Map.of("ok", true, "active", s.getActive());
    }

    @DeleteMapping("/services/{id}")
    @Transactional
    public Map<String, Object> deleteService(@PathVariable Long id, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        TrainerService s = serviceRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Prestation introuvable."));
        if (!Objects.equals(s.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Non autorisé.");
        }
        serviceRepo.delete(s);
        return Map.of("ok", true);
    }

    @PatchMapping("/profile")
    @Transactional
    public Map<String, Object> updateProfile(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        User managed = userRepo.findById(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
        String name = str(body.get("name")).trim();
        if (!name.isEmpty()) managed.setName(name);
        if (body.containsKey("bio")) managed.setBio(str(body.get("bio")).trim());
        userRepo.save(managed);
        return Map.of("user", AuthController.toUserDto(managed));
    }

    private static String str(Object o) { return o == null ? "" : String.valueOf(o); }
    private static String nonEmpty(String v, String fallback) { return v.trim().isEmpty() ? fallback : v.trim(); }
    private static int toInt(Object o, int fallback) {
        try { return o == null ? fallback : Integer.parseInt(String.valueOf(o)); } catch (Exception e) { return fallback; }
    }
}
