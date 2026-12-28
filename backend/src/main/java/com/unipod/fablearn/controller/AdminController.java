package com.unipod.fablearn.controller;

import com.unipod.fablearn.entity.*;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepo;
    private final CourseRepository courseRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final DesignRepository designRepo;
    private final DesignPurchaseRepository purchaseRepo;
    private final MachineBookingRepository bookingRepo;
    private final ForumTopicRepository topicRepo;
    private final ForumReplyRepository replyRepo;
    private final ParcMachineRepository parcMachineRepo;
    private final MaintenancePlanRepository planRepo;
    private final MaintenanceLogRepository logRepo;
    private final AnomalyRepository anomalyRepo;
    private final InterventionReportRepository reportRepo;
    private final ContactMessageRepository contactRepo;
    private final PasswordEncoder passwordEncoder;

    public AdminController(
            UserRepository userRepo,
            CourseRepository courseRepo,
            EnrollmentRepository enrollmentRepo,
            DesignRepository designRepo,
            DesignPurchaseRepository purchaseRepo,
            MachineBookingRepository bookingRepo,
            ForumTopicRepository topicRepo,
            ForumReplyRepository replyRepo,
            ParcMachineRepository parcMachineRepo,
            MaintenancePlanRepository planRepo,
            MaintenanceLogRepository logRepo,
            AnomalyRepository anomalyRepo,
            InterventionReportRepository reportRepo,
            ContactMessageRepository contactRepo,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepo = userRepo;
        this.courseRepo = courseRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.designRepo = designRepo;
        this.purchaseRepo = purchaseRepo;
        this.bookingRepo = bookingRepo;
        this.topicRepo = topicRepo;
        this.replyRepo = replyRepo;
        this.parcMachineRepo = parcMachineRepo;
        this.planRepo = planRepo;
        this.logRepo = logRepo;
        this.anomalyRepo = anomalyRepo;
        this.reportRepo = reportRepo;
        this.contactRepo = contactRepo;
        this.passwordEncoder = passwordEncoder;
    }

    private void requireAdmin(User user) {
        if (user == null || !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Accès réservé aux administrateurs.");
        }
    }

    @GetMapping("/overview")
    @Transactional(readOnly = true)
    public Map<String, Object> overview(@AuthenticationPrincipal User user) {
        requireAdmin(user);

        var users = userRepo.findAllByOrderByIdDesc().stream().map(AuthController::toUserDto).toList();
        var courses = courseRepo.findAllByOrderByIdDesc().stream().map(c -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("title", c.getTitle());
            m.put("category", c.getCategory());
            m.put("price", c.getPrice());
            m.put("trainer_name", c.getTrainer().getName());
            m.put("sales_count", enrollmentRepo.countByCourseId(c.getId()));
            return m;
        }).toList();

        var designs = designRepo.findAllByOrderByIdDesc().stream().map(d -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", d.getId());
            m.put("title", d.getTitle());
            m.put("machine_type", d.getMachineType());
            m.put("file_format", d.getFileFormat());
            m.put("price", d.getPrice());
            m.put("trainer_name", d.getTrainer().getName());
            m.put("sales_count", purchaseRepo.countByDesignId(d.getId()));
            return m;
        }).toList();

        var bookings = bookingRepo.findAllByOrderByIdDesc().stream().map(b -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", b.getId());
            m.put("machine_name", b.getMachineName());
            m.put("booking_date", b.getBookingDate());
            m.put("time_slot", b.getTimeSlot());
            m.put("project_note", b.getProjectNote());
            m.put("user_name", b.getUser().getName());
            return m;
        }).toList();

        var topics = topicRepo.findAllByOrderByPinnedDescIdDesc().stream().map(t -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", t.getId());
            m.put("title", t.getTitle());
            m.put("category", t.getCategory());
            m.put("views", t.getViews());
            m.put("pinned", Boolean.TRUE.equals(t.getPinned()));
            m.put("author_name", t.getUser().getName());
            m.put("reply_count", replyRepo.countByTopicId(t.getId()));
            return m;
        }).toList();

        List<Map<String, Object>> transactions = new ArrayList<>();
        int courseRev = 0;
        int designRev = 0;
        for (var e : enrollmentRepo.findAll()) {
            courseRev += e.getAmountPaid();
            Map<String, Object> tx = new LinkedHashMap<>();
            tx.put("kind", "Formation");
            tx.put("amount_paid", e.getAmountPaid());
            tx.put("payment_method", e.getPaymentMethod());
            tx.put("payment_ref", e.getPaymentRef());
            tx.put("purchased_at", e.getPurchasedAt());
            tx.put("buyer_name", e.getUser().getName());
            tx.put("item_title", e.getCourse().getTitle());
            transactions.add(tx);
        }
        for (var dp : purchaseRepo.findAll()) {
            designRev += dp.getAmountPaid();
            Map<String, Object> tx = new LinkedHashMap<>();
            tx.put("kind", "Design");
            tx.put("amount_paid", dp.getAmountPaid());
            tx.put("payment_method", dp.getPaymentMethod());
            tx.put("payment_ref", dp.getPaymentRef());
            tx.put("purchased_at", dp.getPurchasedAt());
            tx.put("buyer_name", dp.getUser().getName());
            tx.put("item_title", dp.getDesign().getTitle());
            transactions.add(tx);
        }

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("users", users.size());
        kpis.put("courses", courses.size());
        kpis.put("designs", designs.size());
        kpis.put("bookings", bookings.size());
        kpis.put("topics", topics.size());
        kpis.put("totalSales", transactions.size());
        kpis.put("totalRevenue", courseRev + designRev);
        kpis.put("courseRevenue", courseRev);
        kpis.put("designRevenue", designRev);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("kpis", kpis);
        res.put("users", users);
        res.put("courses", courses);
        res.put("designs", designs);
        res.put("bookings", bookings);
        res.put("topics", topics);
        res.put("transactions", transactions);
        res.put("contacts", contactRepo.findAllByOrderByIdDesc());
        return res;
    }

    @PostMapping("/users")
    @Transactional
    public ResponseEntity<Map<String, Object>> createUser(@AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        String name = str(b.get("name")).trim();
        String email = str(b.get("email")).trim().toLowerCase();
        String password = nonEmpty(str(b.get("password")), "demo1234");
        String role = List.of("student", "trainer", "admin").contains(str(b.get("role"))) ? str(b.get("role")) : "student";
        if (name.isEmpty() || email.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "Nom et email requis.");
        if (userRepo.existsByEmailIgnoreCase(email)) throw new ApiException(HttpStatus.CONFLICT, "Email déjà utilisé.");
        User saved = userRepo.save(new User(name, email, passwordEncoder.encode(password), role, str(b.get("bio")).trim()));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", saved.getId(), "ok", true));
    }

    @PutMapping("/users/{id}")
    @Transactional
    public Map<String, Object> updateUser(@PathVariable Long id, @AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        User target = userRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
        if (b.containsKey("name") && !str(b.get("name")).trim().isEmpty()) target.setName(str(b.get("name")).trim());
        if (b.containsKey("email") && !str(b.get("email")).trim().isEmpty()) {
            String newEmail = str(b.get("email")).trim().toLowerCase();
            if (!newEmail.equalsIgnoreCase(target.getEmail()) && userRepo.existsByEmailIgnoreCase(newEmail)) {
                throw new ApiException(HttpStatus.CONFLICT, "Cet email est déjà utilisé par un autre compte.");
            }
            target.setEmail(newEmail);
        }
        if (b.containsKey("role") && List.of("student", "trainer", "admin").contains(str(b.get("role")))) target.setRole(str(b.get("role")));
        if (b.containsKey("bio")) target.setBio(str(b.get("bio")).trim());
        userRepo.save(target);
        return Map.of("ok", true);
    }

    @PatchMapping("/users/{id}/role")
    @Transactional
    public Map<String, Object> updateUserRole(@PathVariable Long id, @AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        String role = str(b.get("role"));
        if (!List.of("student", "trainer", "admin").contains(role)) throw new ApiException(HttpStatus.BAD_REQUEST, "Rôle invalide.");
        User target = userRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
        target.setRole(role);
        userRepo.save(target);
        return Map.of("ok", true);
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public Map<String, Object> deleteUser(@PathVariable Long id, @AuthenticationPrincipal User admin) {
        requireAdmin(admin);
        if (Objects.equals(id, admin.getId())) throw new ApiException(HttpStatus.BAD_REQUEST, "Impossible de supprimer votre propre compte.");
        userRepo.deleteById(id);
        return Map.of("ok", true);
    }

    @PatchMapping("/courses/{id}/price")
    @Transactional
    public Map<String, Object> updateCoursePrice(@PathVariable Long id, @AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        Course c = courseRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cours introuvable."));
        c.setPrice(Math.max(0, toInt(b.get("price"), c.getPrice())));
        courseRepo.save(c);
        return Map.of("ok", true);
    }

    @PatchMapping("/designs/{id}/price")
    @Transactional
    public Map<String, Object> updateDesignPrice(@PathVariable Long id, @AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        Design d = designRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Modèle introuvable."));
        d.setPrice(Math.max(0, toInt(b.get("price"), d.getPrice())));
        designRepo.save(d);
        return Map.of("ok", true);
    }

    @DeleteMapping("/bookings/{id}")
    @Transactional
    public Map<String, Object> deleteBooking(@PathVariable Long id, @AuthenticationPrincipal User admin) {
        requireAdmin(admin);
        bookingRepo.deleteById(id);
        return Map.of("ok", true);
    }

    @PatchMapping("/forum/{id}/pin")
    @Transactional
    public Map<String, Object> togglePin(@PathVariable Long id, @AuthenticationPrincipal User admin) {
        requireAdmin(admin);
        ForumTopic t = topicRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sujet introuvable."));
        t.setPinned(!Boolean.TRUE.equals(t.getPinned()));
        topicRepo.save(t);
        return Map.of("ok", true, "pinned", t.getPinned());
    }

    @DeleteMapping("/forum/{id}")
    @Transactional
    public Map<String, Object> deleteTopic(@PathVariable Long id, @AuthenticationPrincipal User admin) {
        requireAdmin(admin);
        topicRepo.deleteById(id);
        return Map.of("ok", true);
    }

    // ==================== PARC & MAINTENANCE ====================
    @GetMapping("/parc")
    @Transactional(readOnly = true)
    public Map<String, Object> getParc(@AuthenticationPrincipal User admin) {
        requireAdmin(admin);
        return Map.of(
                "machines", parcMachineRepo.findAllByOrderByIdAsc(),
                "plans", planRepo.findAllByOrderByIdAsc(),
                "logs", logRepo.findAllByOrderByIdDesc(),
                "anomalies", anomalyRepo.findAllByOrderByIdDesc(),
                "reports", reportRepo.findAllByOrderByIdDesc()
        );
    }

    @PostMapping("/parc/machines")
    @Transactional
    public ResponseEntity<Map<String, Object>> addParcMachine(@AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        String ref = str(b.get("ref_inventaire")).trim();
        String eq = str(b.get("equipement")).trim();
        if (ref.isEmpty() || eq.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "Référence et équipement requis.");
        ParcMachine m = new ParcMachine();
        m.setRefInventaire(ref);
        m.setEquipement(eq);
        m.setAtelier(nonEmpty(str(b.get("atelier")), "FabLab"));
        m.setSite(nonEmpty(str(b.get("site")), "UNIPOD-UASZ"));
        m.setSerialNumber(nonEmpty(str(b.get("serial_number")), "À renseigner"));
        m.setLocation(nonEmpty(str(b.get("location")), "Atelier"));
        m.setResponsable(nonEmpty(str(b.get("responsable")), "UNIPOD-UASZ"));
        m.setStatut(nonEmpty(str(b.get("statut")), "Opérationnelle"));
        m.setEtat(nonEmpty(str(b.get("etat")), "Vérifié"));
        m.setQuantite(Math.max(1, toInt(b.get("quantite"), 1)));
        parcMachineRepo.save(m);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("ok", true));
    }

    @PutMapping("/parc/machines/{id}")
    @Transactional
    public Map<String, Object> updateParcMachine(@PathVariable Long id, @AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        ParcMachine m = parcMachineRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Machine introuvable."));
        if (b.containsKey("ref_inventaire") && !str(b.get("ref_inventaire")).trim().isEmpty()) m.setRefInventaire(str(b.get("ref_inventaire")).trim());
        if (b.containsKey("equipement") && !str(b.get("equipement")).trim().isEmpty()) m.setEquipement(str(b.get("equipement")).trim());
        if (b.containsKey("atelier")) m.setAtelier(nonEmpty(str(b.get("atelier")), m.getAtelier()));
        if (b.containsKey("location")) m.setLocation(nonEmpty(str(b.get("location")), m.getLocation()));
        if (b.containsKey("statut")) m.setStatut(nonEmpty(str(b.get("statut")), m.getStatut()));
        if (b.containsKey("quantite")) m.setQuantite(Math.max(1, toInt(b.get("quantite"), m.getQuantite())));
        parcMachineRepo.save(m);
        return Map.of("ok", true);
    }

    @PatchMapping("/parc/machines/{id}/status")
    @Transactional
    public Map<String, Object> updateParcMachineStatus(@PathVariable Long id, @AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        ParcMachine m = parcMachineRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Machine introuvable."));
        m.setStatut(nonEmpty(str(b.get("statut")), m.getStatut()));
        m.setEtat(nonEmpty(str(b.get("etat")), m.getEtat()));
        parcMachineRepo.save(m);
        return Map.of("ok", true);
    }

    @PostMapping("/parc/plans")
    @Transactional
    public ResponseEntity<Map<String, Object>> addPlan(@AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        MaintenancePlan p = new MaintenancePlan();
        p.setMachineRef(str(b.get("machine_ref")));
        p.setCode(str(b.get("code")));
        p.setOperation(str(b.get("operation")));
        p.setOrgane(nonEmpty(str(b.get("organe")), "Général"));
        p.setPeriodicite(nonEmpty(str(b.get("periodicite")), "Mensuelle"));
        p.setProchaineEcheance(nonEmpty(str(b.get("prochaine_echeance")), "À planifier"));
        p.setConsigne(str(b.get("consigne")));
        planRepo.save(p);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("ok", true));
    }

    @PostMapping("/parc/logs")
    @Transactional
    public ResponseEntity<Map<String, Object>> addLog(@AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        MaintenanceLog l = new MaintenanceLog();
        l.setMachineRef(str(b.get("machine_ref")));
        l.setDateOp(str(b.get("date_op")));
        l.setCodeOp(str(b.get("code_op")));
        l.setElementMachine(str(b.get("element_machine")));
        l.setOperationRealisee(str(b.get("operation_realisee")));
        l.setFrequence(nonEmpty(str(b.get("frequence")), "Chaque usage"));
        l.setDuree(nonEmpty(str(b.get("duree")), "10 min"));
        l.setResultat(nonEmpty(str(b.get("resultat")), "Conforme"));
        l.setRealisePar(nonEmpty(str(b.get("realise_par")), admin.getName()));
        l.setProchaineEcheance(str(b.get("prochaine_echeance")));
        l.setObservations(str(b.get("observations")));
        l.setVisa(nonEmpty(str(b.get("visa")), "Signé"));
        logRepo.save(l);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("ok", true));
    }

    @PostMapping("/parc/anomalies")
    @Transactional
    public ResponseEntity<Map<String, Object>> addAnomaly(@AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        Anomaly a = new Anomaly();
        a.setDateSignalement(str(b.get("date_signalement")));
        a.setRefPanne(nonEmpty(str(b.get("ref_panne")), "RI-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase()));
        a.setMachineRef(str(b.get("machine_ref")));
        a.setActivite(str(b.get("activite")));
        a.setSymptome(str(b.get("symptome")));
        a.setGravite(nonEmpty(str(b.get("gravite")), "Moyenne"));
        a.setImmobilisee(Boolean.TRUE.equals(b.get("immobilisee")));
        a.setSignalePar(nonEmpty(str(b.get("signale_par")), admin.getName()));
        a.setStatut(nonEmpty(str(b.get("statut")), "Ouverte"));
        a.setActionCorrective(str(b.get("action_corrective")));
        anomalyRepo.save(a);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("ok", true));
    }

    @PatchMapping("/parc/anomalies/{id}")
    @Transactional
    public Map<String, Object> updateAnomaly(@PathVariable Long id, @AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        Anomaly a = anomalyRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Anomalie introuvable."));
        a.setStatut(nonEmpty(str(b.get("statut")), a.getStatut()));
        if (b.containsKey("action_corrective")) a.setActionCorrective(str(b.get("action_corrective")));
        anomalyRepo.save(a);
        return Map.of("ok", true);
    }

    @PostMapping("/parc/reports")
    @Transactional
    public ResponseEntity<Map<String, Object>> addReport(@AuthenticationPrincipal User admin, @RequestBody Map<String, Object> b) {
        requireAdmin(admin);
        InterventionReport r = new InterventionReport();
        r.setRefPanne(str(b.get("ref_panne")));
        r.setMachineRef(str(b.get("machine_ref")));
        r.setDateHeure(str(b.get("date_heure")));
        r.setIntervenant(nonEmpty(str(b.get("intervenant")), admin.getName()));
        r.setAnomalieSignalee(str(b.get("anomalie_signalee")));
        r.setMiseEnSecurite(str(b.get("mise_en_securite")));
        r.setDiagnostic(str(b.get("diagnostic")));
        r.setCauseRetenue(str(b.get("cause_retenue")));
        r.setActionAutorisee(str(b.get("action_autorisee")));
        r.setPiecesRemplacees(nonEmpty(str(b.get("pieces_remplacees")), "Aucune"));
        r.setTestFinal(nonEmpty(str(b.get("test_final")), "Essai conforme"));
        r.setResultat(nonEmpty(str(b.get("resultat")), "Conforme"));
        r.setDecision(nonEmpty(str(b.get("decision")), "Remise en service"));
        r.setVisa("Validé");
        reportRepo.save(r);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("ok", true));
    }

    private static String str(Object o) { return o == null ? "" : String.valueOf(o); }
    private static String nonEmpty(String v, String fallback) { return v.trim().isEmpty() ? fallback : v.trim(); }
    private static int toInt(Object o, int fallback) {
        try { return o == null ? fallback : Integer.parseInt(String.valueOf(o)); } catch (Exception e) { return fallback; }
    }
}
