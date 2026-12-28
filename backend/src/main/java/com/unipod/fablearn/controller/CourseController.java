package com.unipod.fablearn.controller;

import com.unipod.fablearn.entity.*;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.repository.*;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@RestController
@RequestMapping("/api")
public class CourseController {

    private final CourseRepository courseRepo;
    private final LessonRepository lessonRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final DesignPurchaseRepository designPurchaseRepo;
    private final MachineBookingRepository bookingRepo;

    public CourseController(
            CourseRepository courseRepo,
            LessonRepository lessonRepo,
            EnrollmentRepository enrollmentRepo,
            DesignPurchaseRepository designPurchaseRepo,
            MachineBookingRepository bookingRepo
    ) {
        this.courseRepo = courseRepo;
        this.lessonRepo = lessonRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.designPurchaseRepo = designPurchaseRepo;
        this.bookingRepo = bookingRepo;
    }

    @GetMapping("/courses")
    @Transactional(readOnly = true)
    public Map<String, Object> listCourses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer maxPrice
    ) {
        String s = search == null ? "" : search.trim().toLowerCase();
        String cat = category == null ? "" : category.trim();

        List<Map<String, Object>> list = courseRepo.findAllByOrderByIdDesc().stream()
                .filter(c -> cat.isEmpty() || "Toutes".equalsIgnoreCase(cat) || c.getCategory().equalsIgnoreCase(cat))
                .filter(c -> maxPrice == null || c.getPrice() <= maxPrice)
                .filter(c -> s.isEmpty()
                        || c.getTitle().toLowerCase().contains(s)
                        || c.getSummary().toLowerCase().contains(s)
                        || c.getTrainer().getName().toLowerCase().contains(s))
                .map(this::toCourseDto)
                .toList();

        return Map.of("courses", list);
    }

    @GetMapping("/courses/{id}")
    @Transactional(readOnly = true)
    public Map<String, Object> getCourseDetail(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Course course = courseRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cours introuvable."));

        boolean isOwner = user != null && Objects.equals(user.getId(), course.getTrainer().getId());
        Enrollment enrollment = user != null
                ? enrollmentRepo.findByUserIdAndCourseId(user.getId(), id).orElse(null)
                : null;
        boolean hasAccess = isOwner || enrollment != null || (user != null && "admin".equals(user.getRole()));

        List<Map<String, Object>> lessons = lessonRepo.findByCourseIdOrderByPositionAsc(id).stream().map(l -> {
            boolean unlocked = hasAccess || Boolean.TRUE.equals(l.getFreePreview());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", l.getId());
            m.put("position", l.getPosition());
            m.put("title", l.getTitle());
            m.put("is_free_preview", Boolean.TRUE.equals(l.getFreePreview()));
            m.put("locked", !unlocked);
            m.put("content", unlocked ? l.getContent() : null);
            m.put("video_url", unlocked ? l.getVideoUrl() : null);
            return m;
        }).toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("course", toCourseDto(course));
        res.put("lessons", lessons);
        res.put("hasAccess", hasAccess);
        res.put("isOwner", isOwner);
        res.put("enrollment", enrollment != null ? toEnrollmentSummary(enrollment) : null);
        return res;
    }

    @PostMapping("/courses")
    @Transactional
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, Object>> createCourse(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        if (!"trainer".equals(user.getRole()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Seuls les formateurs et admins peuvent publier des cours.");
        }

        String title = str(body.get("title")).trim();
        String summary = str(body.get("summary")).trim();
        List<Map<String, Object>> lessonsInput = body.get("lessons") instanceof List<?> list
                ? (List<Map<String, Object>>) list : List.of();

        if (title.isEmpty() || summary.isEmpty() || lessonsInput.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Titre, résumé et au moins une leçon sont requis.");
        }

        Course c = new Course();
        c.setTrainer(user);
        c.setTitle(title);
        c.setCategory(nonEmpty(str(body.get("category")), "FabLab"));
        c.setLevel(nonEmpty(str(body.get("level")), "Débutant"));
        c.setPrice(Math.max(0, toInt(body.get("price"), 1500)));
        c.setCurrency(nonEmpty(str(body.get("currency")), "FCFA"));
        c.setSummary(summary);
        c.setDescription(nonEmpty(str(body.get("description")), summary));
        c.setCoverEmoji(nonEmpty(str(body.get("cover_emoji")), "🛠️"));
        c.setDuration(nonEmpty(str(body.get("duration")), "1h 30"));
        c = courseRepo.save(c);

        int idx = 1;
        for (Map<String, Object> lMap : lessonsInput) {
            Lesson l = new Lesson();
            l.setCourse(c);
            l.setPosition(idx++);
            l.setTitle(nonEmpty(str(lMap.get("title")), "Leçon " + (idx - 1)));
            l.setContent(str(lMap.get("content")).trim());
            l.setVideoUrl(sanitizeUrl(str(lMap.get("video_url")).trim()));
            l.setFreePreview(Boolean.TRUE.equals(lMap.get("is_free_preview")));
            lessonRepo.save(l);
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("id", c.getId(), "message", "Cours publié avec succès !"));
    }

    @PutMapping("/courses/{id}")
    @Transactional
    public Map<String, Object> updateCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        Course c = courseRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cours introuvable."));
        if (!Objects.equals(c.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Action non autorisée.");
        }
        if (body.containsKey("title") && !str(body.get("title")).trim().isEmpty()) c.setTitle(str(body.get("title")).trim());
        if (body.containsKey("category")) c.setCategory(nonEmpty(str(body.get("category")), c.getCategory()));
        if (body.containsKey("level")) c.setLevel(nonEmpty(str(body.get("level")), c.getLevel()));
        if (body.containsKey("duration")) c.setDuration(nonEmpty(str(body.get("duration")), c.getDuration()));
        if (body.containsKey("price")) c.setPrice(Math.max(0, toInt(body.get("price"), c.getPrice())));
        if (body.containsKey("summary")) c.setSummary(nonEmpty(str(body.get("summary")), c.getSummary()));
        if (body.containsKey("description")) c.setDescription(nonEmpty(str(body.get("description")), c.getDescription()));
        courseRepo.save(c);
        return Map.of("ok", true, "course", toCourseDto(c));
    }

    @DeleteMapping("/courses/{id}")
    @Transactional
    public Map<String, Object> deleteCourse(@PathVariable Long id, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        Course c = courseRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cours introuvable."));
        if (!Objects.equals(c.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Action non autorisée.");
        }
        courseRepo.delete(c);
        return Map.of("ok", true);
    }

    @PostMapping(value = "/courses/{id}/pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public Map<String, Object> uploadCoursePdf(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestParam("file") MultipartFile file
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        Course c = courseRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cours introuvable."));
        if (!Objects.equals(c.getTrainer().getId(), user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Action non autorisée.");
        }
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Fichier PDF vide.");
        }
        if (file.getSize() > 10L * 1024 * 1024) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Le fichier PDF ne doit pas dépasser 10 Mo.");
        }
        try {
            byte[] bytes = file.getBytes();
            if (bytes.length < 5 || bytes[0] != '%' || bytes[1] != 'P' || bytes[2] != 'D' || bytes[3] != 'F') {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Le fichier fourni n'est pas un PDF valide.");
            }
            String rawName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "support-cours.pdf";
            String safeName = rawName.replaceAll("[^a-zA-Z0-9._-]", "-");
            if (!safeName.toLowerCase().endsWith(".pdf")) safeName += ".pdf";

            c.setPdfFilename(safeName);
            c.setPdfBase64(Base64.getEncoder().encodeToString(bytes));
            courseRepo.save(c);
            return Map.of("ok", true, "pdf_filename", safeName);
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Erreur lors de l'enregistrement du PDF.");
        }
    }

    @GetMapping("/courses/{id}/pdf")
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> downloadCoursePdf(@PathVariable Long id, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        Course c = courseRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cours introuvable."));
        boolean allowed = Objects.equals(c.getTrainer().getId(), user.getId())
                || "admin".equals(user.getRole())
                || enrollmentRepo.findByUserIdAndCourseId(user.getId(), id).isPresent();
        if (!allowed) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Veuillez vous inscrire pour télécharger le support PDF.");
        }
        if (c.getPdfBase64() == null || c.getPdfBase64().isBlank()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Aucun support PDF uploadé pour cette formation.");
        }
        byte[] bytes = Base64.getDecoder().decode(c.getPdfBase64());
        String safeName = nonEmpty(c.getPdfFilename(), "support-cours.pdf").replaceAll("[^a-zA-Z0-9._-]", "-");
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + safeName + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.APPLICATION_PDF)
                .body(bytes);
    }

    @PostMapping("/courses/{id}/enroll")
    @Transactional
    public ResponseEntity<Map<String, Object>> enroll(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody(required = false) Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Veuillez vous connecter pour acheter ce cours.");
        Course course = courseRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cours introuvable."));

        if (Objects.equals(course.getTrainer().getId(), user.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Vous êtes le formateur de ce cours.");
        }

        Optional<Enrollment> existing = enrollmentRepo.findByUserIdAndCourseId(user.getId(), id);
        if (existing.isPresent()) {
            return ResponseEntity.ok(Map.of("alreadyEnrolled", true, "enrollment", toEnrollmentSummary(existing.get())));
        }

        String paymentMethod = body != null && body.get("paymentMethod") != null
                ? String.valueOf(body.get("paymentMethod")).trim() : "Wave";
        String paymentRef = "PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Enrollment e = new Enrollment();
        e.setUser(user);
        e.setCourse(course);
        e.setAmountPaid(course.getPrice());
        e.setPaymentMethod(paymentMethod);
        e.setPaymentRef(paymentRef);
        e = enrollmentRepo.save(e);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Paiement validé ! Accès débloqué.",
                "enrollment", toEnrollmentSummary(e)
        ));
    }

    @GetMapping("/my/enrollments")
    @Transactional(readOnly = true)
    public Map<String, Object> myEnrollments(@AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");

        List<Map<String, Object>> enrollments = enrollmentRepo.findByUserIdOrderByIdDesc(user.getId()).stream().map(e -> {
            Map<String, Object> m = toCourseDto(e.getCourse());
            m.put("enrollment_id", e.getId());
            m.put("amount_paid", e.getAmountPaid());
            m.put("payment_method", e.getPaymentMethod());
            m.put("payment_ref", e.getPaymentRef());
            m.put("purchased_at", e.getPurchasedAt());
            return m;
        }).toList();

        List<Map<String, Object>> designPurchases = designPurchaseRepo.findByUserIdOrderByIdDesc(user.getId()).stream().map(dp -> {
            Design d = dp.getDesign();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("purchase_id", dp.getId());
            m.put("amount_paid", dp.getAmountPaid());
            m.put("payment_method", dp.getPaymentMethod());
            m.put("payment_ref", dp.getPaymentRef());
            m.put("purchased_at", dp.getPurchasedAt());
            m.put("id", d.getId());
            m.put("title", d.getTitle());
            m.put("machine_type", d.getMachineType());
            m.put("file_format", d.getFileFormat());
            m.put("material", d.getMaterial());
            m.put("dimensions", d.getDimensions());
            m.put("price", d.getPrice());
            m.put("currency", d.getCurrency());
            m.put("summary", d.getSummary());
            m.put("svg_preview", d.getSvgPreview());
            m.put("download_filename", d.getDownloadFilename());
            m.put("trainer_name", d.getTrainer().getName());
            return m;
        }).toList();

        List<Map<String, Object>> bookings = bookingRepo.findByUserIdOrderByIdDesc(user.getId()).stream().map(b -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", b.getId());
            m.put("machine_name", b.getMachineName());
            m.put("booking_date", b.getBookingDate());
            m.put("time_slot", b.getTimeSlot());
            m.put("project_note", b.getProjectNote());
            m.put("created_at", b.getCreatedAt());
            return m;
        }).toList();

        return Map.of(
                "enrollments", enrollments,
                "designPurchases", designPurchases,
                "bookings", bookings
        );
    }

    private Map<String, Object> toCourseDto(Course c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("trainer_id", c.getTrainer().getId());
        m.put("trainer_name", c.getTrainer().getName());
        m.put("trainer_bio", c.getTrainer().getBio());
        m.put("title", c.getTitle());
        m.put("category", c.getCategory());
        m.put("level", c.getLevel());
        m.put("price", c.getPrice());
        m.put("currency", c.getCurrency());
        m.put("summary", c.getSummary());
        m.put("description", c.getDescription());
        m.put("cover_emoji", c.getCoverEmoji());
        m.put("duration", c.getDuration());
        m.put("has_pdf", c.getPdfBase64() != null && !c.getPdfBase64().isBlank());
        m.put("pdf_filename", c.getPdfFilename());
        m.put("lesson_count", lessonRepo.countByCourseId(c.getId()));
        m.put("student_count", enrollmentRepo.countByCourseId(c.getId()));
        m.put("created_at", c.getCreatedAt());
        return m;
    }

    private Map<String, Object> toEnrollmentSummary(Enrollment e) {
        return Map.of(
                "id", e.getId(),
                "payment_ref", e.getPaymentRef(),
                "payment_method", e.getPaymentMethod(),
                "purchased_at", e.getPurchasedAt()
        );
    }

    private static String str(Object o) { return o == null ? "" : String.valueOf(o); }
    private static String nonEmpty(String v, String fallback) { return v.trim().isEmpty() ? fallback : v.trim(); }
    private static String sanitizeUrl(String url) {
        if (url == null || url.isEmpty()) return "";
        String lower = url.toLowerCase();
        return (lower.startsWith("https://") || lower.startsWith("http://")) ? url : "";
    }
    private static int toInt(Object o, int fallback) {
        try { return o == null ? fallback : Integer.parseInt(String.valueOf(o)); } catch (Exception e) { return fallback; }
    }
}
