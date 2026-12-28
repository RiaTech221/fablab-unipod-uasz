package com.unipod.fablearn.config;

import com.unipod.fablearn.entity.*;
import com.unipod.fablearn.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Component
public class DataSeeder implements CommandLineRunner {

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    private final UserRepository userRepo;
    private final CourseRepository courseRepo;
    private final LessonRepository lessonRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final DesignRepository designRepo;
    private final DesignPurchaseRepository designPurchaseRepo;
    private final ForumTopicRepository topicRepo;
    private final ForumReplyRepository replyRepo;
    private final MachineBookingRepository bookingRepo;
    private final TrainerServiceRepository serviceRepo;
    private final ParcMachineRepository parcMachineRepo;
    private final MaintenancePlanRepository planRepo;
    private final MaintenanceLogRepository logRepo;
    private final AnomalyRepository anomalyRepo;
    private final InterventionReportRepository reportRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepo,
            CourseRepository courseRepo,
            LessonRepository lessonRepo,
            EnrollmentRepository enrollmentRepo,
            DesignRepository designRepo,
            DesignPurchaseRepository designPurchaseRepo,
            ForumTopicRepository topicRepo,
            ForumReplyRepository replyRepo,
            MachineBookingRepository bookingRepo,
            TrainerServiceRepository serviceRepo,
            ParcMachineRepository parcMachineRepo,
            MaintenancePlanRepository planRepo,
            MaintenanceLogRepository logRepo,
            AnomalyRepository anomalyRepo,
            InterventionReportRepository reportRepo,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepo = userRepo;
        this.courseRepo = courseRepo;
        this.lessonRepo = lessonRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.designRepo = designRepo;
        this.designPurchaseRepo = designPurchaseRepo;
        this.topicRepo = topicRepo;
        this.replyRepo = replyRepo;
        this.bookingRepo = bookingRepo;
        this.serviceRepo = serviceRepo;
        this.parcMachineRepo = parcMachineRepo;
        this.planRepo = planRepo;
        this.logRepo = logRepo;
        this.anomalyRepo = anomalyRepo;
        this.reportRepo = reportRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled || userRepo.count() > 0) {
            return;
        }

        String defaultHash = passwordEncoder.encode("demo1234");

        User trainer1 = userRepo.save(new User(
                "UNIPOD-UASZ", "formateur@fablab.com", defaultHash, "trainer",
                "FabLab de l'Université Assane Seck de Ziguinchor — fabrication numérique, impression 3D, découpe laser et modélisation."
        ));
        User trainer2 = userRepo.save(new User(
                "Claire Martin", "claire@atelier.com", defaultHash, "trainer",
                "Formatrice en électronique embarquée, Arduino et modélisation paramétrique."
        ));
        User student1 = userRepo.save(new User(
                "Aminata Koné", "apprenant@fablab.com", defaultHash, "student",
                "Étudiante UASZ passionnée par le prototypage rapide et les objets connectés."
        ));
        userRepo.save(new User(
                "Administrateur UNIPOD-UASZ", "admin@fablab.com", defaultHash, "admin",
                "Superviseur de la plateforme FabLab UNIPOD-UASZ."
        ));
        User moussa = userRepo.save(new User(
                "Moussa Ndiaye", "moussa@maker.sn", defaultHash, "student",
                "Maker & étudiant en génie mécanique"
        ));
        User fatou = userRepo.save(new User(
                "Fatou Sarr", "fatou@design.sn", defaultHash, "student",
                "Designeuse produit & découpe laser"
        ));
        User ibrahima = userRepo.save(new User(
                "Ibrahima Fall", "ibrahima@iot.sn", defaultHash, "student",
                "Passionné Arduino & domotique"
        ));

        // Courses & Lessons
        Course c1 = saveCourse(trainer1, "Impression 3D filament : De la modélisation à la pièce", "Impression 3D", "Débutant", 2000,
                "Préparez votre fichier STL, paramétrez votre slicer (PrusaSlicer/Cura) et réussissez vos impressions PLA/PETG.",
                "Ce cours pratique vous guide étape par étape dans la maîtrise de l'impression 3D FDM au FabLab UNIPOD-UASZ : choix des filaments, calibration du plateau, supports, remplissage et post-traitement.",
                "🖨️", "2h 30");
        saveLesson(c1, 1, "Découvrir les imprimantes 3D (FDM vs Résine)", "Introduction aux technologies d'impression 3D disponibles au FabLab, sécurité et matériaux (PLA, PETG, ABS).", true);
        saveLesson(c1, 2, "Préparer son modèle avec PrusaSlicer / Cura", "Importation de fichiers STL, orientation optimale, hauteur de couche (0.2mm), taux de remplissage et génération de supports.", false);
        saveLesson(c1, 3, "Lancer l'impression et éviter les défauts courants", "Nivellement du plateau, température buse/lit, gestion du warping et du stringing.", false);

        Course c2 = saveCourse(trainer1, "Découpe Laser & Gravure sur Bois et Acrylique", "Découpe Laser", "Débutant", 1500,
                "Maîtrisez le dessin vectoriel (Inkscape/MakerCase) et les réglages puissance/vitesse pour découper au laser.",
                "Idéal pour démarrer sur une découpeuse laser CO2 : préparation des tracés vectoriels, calcul du trait de coupe (kerf), sécurité incendie et assemblage par encoches.",
                "🔦", "1h 45");
        saveLesson(c2, 1, "Règles de sécurité et matériaux compatibles", "Liste des matériaux autorisés (contreplaqué, MDF, PMMA) et matériaux interdits (PVC, chlore).", true);
        saveLesson(c2, 2, "Préparer un fichier vectoriel & encoches MakerCase", "Différence entre découpe (contour rouge 0.01mm) et gravure (remplissage noir), création de boîtes à encoches.", false);
        saveLesson(c2, 3, "Réglages puissance/vitesse et mise au point", "Faire un test de grille de puissance, focaliser la lentille et lancer la découpe proprement.", false);

        Course c3 = saveCourse(trainer2, "Fraiseuse CNC & Usinage Bois / Aluminium", "Fraiseuse CNC", "Intermédiaire", 2500,
                "Apprenez à générer vos parcours d'outils (CAM), fixer le brut et usiner des pièces précises en 2.5D/3D.",
                "Formation complète sur fraiseuse CNC 3 axes : choix des fraises, vitesse d'avance, bridage de la pièce et simulation avant usinage.",
                "⚙️", "3h 00");
        saveLesson(c3, 1, "Anatomie d'une fraiseuse CNC et sécurité", "Présentation des axes X/Y/Z, broche, pinces ER et équipement de protection.", true);
        saveLesson(c3, 2, "Générer le G-Code et faire le zéro pièce", "Paramétrage des passes d'ébauche et de finition, palpage Z et lancement du programme.", false);

        Course c4 = saveCourse(trainer2, "Initiation Arduino & Capteurs IoT", "Électronique", "Débutant", 1500,
                "Programmez vos premiers montages électroniques : LEDs, capteurs de température, relais et affichage LCD.",
                "Un parcours concret pour comprendre les bases de l'électronique et du code C++ sur Arduino Uno/ESP32 afin de prototyper des projets utiles.",
                "⚡", "2h 15");
        saveLesson(c4, 1, "Comprendre la carte Arduino et la breadboard", "Présentation des broches numériques, analogiques, alimentation 5V/3.3V.", true);
        saveLesson(c4, 2, "Lire un capteur et piloter un relais", "Lecture d'un capteur DHT11/ultrason et déclenchement automatique d'un actionneur.", false);

        Course c5 = saveCourse(trainer1, "Conception CAO sur Fusion 360 pour FabLab", "Conception & Modélisation", "Débutant", 2000,
                "Esquisses paramétriques, extrusions, assemblages et export STL/DXF prêts pour la fabrication.",
                "Maîtrisez les bases de la CAO paramétrique pour concevoir vos propres pièces mécaniques et boîtiers.",
                "📐", "3h 15");
        saveLesson(c5, 1, "Introduction & esquisses paramétriques", "Découverte de l'interface Fusion 360 et contraintes géométriques.", true);
        saveLesson(c5, 2, "Atelier pratique : boîtier sur mesure", "Extrusions, congés, assemblages et export STL/DXF.", false);

        Course c6 = saveCourse(trainer1, "MakerCase & Inkscape : Créer des boîtes sur mesure", "Découpe Laser", "Débutant", 1000,
                "Concevez des coffrets à encoches, rangements et présentoirs sans colle en 30 minutes.",
                "Calcul du trait de coupe (kerf), ajout de gravures vectorielles et optimisation de la plaque de bois.",
                "📦", "1h 20");
        saveLesson(c6, 1, "Prise en main de MakerCase", "Dimensions, épaisseur du matériau et encoches.", true);
        saveLesson(c6, 2, "Finalisation vectorielle sous Inkscape", "Ajout de gravures personnalisées et préparation découpe.", false);

        // Enrollments
        saveEnrollment(student1, c1, 2000, "Wave", "PAY-2026-881A");
        saveEnrollment(student1, c2, 1500, "Orange Money", "PAY-2026-882B");
        saveEnrollment(moussa, c2, 1500, "Wave", "PAY-2026-884D");
        saveEnrollment(moussa, c3, 2500, "Carte Bancaire", "PAY-2026-885E");
        saveEnrollment(fatou, c6, 1000, "Wave", "PAY-2026-886F");
        saveEnrollment(ibrahima, c4, 1500, "Orange Money", "PAY-2026-887G");

        // Designs
        Design d1 = saveDesign(trainer1, "Boîte MakerCase à encoches (Kit rangement)", "Découpe Laser", "SVG / DXF", "Contreplaqué 3 mm", "150 x 100 x 60 mm", 500,
                "Patron vectoriel prêt à découper avec encoches calibrées (kerf 0.15 mm) pour boîte de rangement atelier.",
                "<svg viewBox=\"0 0 220 120\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"12\" y=\"14\" width=\"90\" height=\"55\" fill=\"none\" stroke=\"#0f6b3a\" stroke-width=\"2\" stroke-dasharray=\"6 3\"/><rect x=\"114\" y=\"14\" width=\"90\" height=\"55\" fill=\"none\" stroke=\"#d97706\" stroke-width=\"2\"/><rect x=\"12\" y=\"78\" width=\"192\" height=\"28\" fill=\"none\" stroke=\"#0f6b3a\" stroke-width=\"2\"/></svg>",
                "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"300mm\" height=\"200mm\" viewBox=\"0 0 300 200\"><rect x=\"10\" y=\"10\" width=\"150\" height=\"100\" fill=\"none\" stroke=\"#ff0000\" stroke-width=\"0.1\"/></svg>",
                "boite-makercase-150x100x60.svg");
        Design d2 = saveDesign(trainer1, "Support Casque & Manette minimaliste", "Impression 3D", "STL / 3MF", "PLA / PETG", "110 x 95 x 220 mm", 800,
                "Modèle 3D optimisé sans supports, imprimable en 3h30 avec remplissage 15% gyroid.",
                "<svg viewBox=\"0 0 220 120\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M70 102 L150 102 L140 88 L118 88 L118 32 Q118 20 135 18 L92 18 Q104 20 104 32 L104 88 L80 88 Z\" fill=\"rgba(15,107,58,0.12)\" stroke=\"#0f6b3a\" stroke-width=\"2.2\"/></svg>",
                "solid support_casque_uasz\nendsolid support_casque_uasz\n",
                "support-casque-fablab.stl");
        Design d3 = saveDesign(trainer1, "Lampe Géométrique Paramétrique", "Découpe Laser", "SVG", "MDF 3 mm ou Acrylique", "180 x 180 x 240 mm", 1000,
                "12 ailettes emboîtables sans colle pour abat-jour design E27, idéal pour atelier découverte.",
                "<svg viewBox=\"0 0 220 120\" xmlns=\"http://www.w3.org/2000/svg\"><polygon points=\"110,12 165,42 150,104 70,104 55,42\" fill=\"rgba(217,119,6,0.14)\" stroke=\"#d97706\" stroke-width=\"2.2\"/><line x1=\"110\" y1=\"12\" x2=\"110\" y2=\"104\" stroke=\"#0f6b3a\" stroke-width=\"1.5\"/></svg>",
                "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 300\"><polygon points=\"110,12 165,42 150,104 70,104 55,42\" fill=\"none\" stroke=\"#ff0000\"/></svg>",
                "lampe-geometrique-laser.svg");
        saveDesign(trainer1, "Boîtier Arduino Uno + Écran OLED", "Fraiseuse CNC", "DXF / G-Code", "Bois dur 5 mm", "95 x 70 x 35 mm", 700,
                "Coffret usiné CNC avec découpe précise pour port USB, alimentation et écran OLED 0.96\".",
                "<svg viewBox=\"0 0 220 120\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"40\" y=\"20\" width=\"140\" height=\"80\" rx=\"8\" fill=\"rgba(15,107,58,0.08)\" stroke=\"#0f6b3a\" stroke-width=\"2\"/><rect x=\"65\" y=\"36\" width=\"60\" height=\"32\" rx=\"3\" fill=\"none\" stroke=\"#d97706\" stroke-width=\"2\"/><circle cx=\"152\" cy=\"52\" r=\"8\" fill=\"none\" stroke=\"#0f6b3a\" stroke-width=\"2\"/></svg>",
                "G21 ; mm\nG90\nG0 Z5.0\nM30\n",
                "boitier-arduino-cnc.nc");

        saveDesignPurchase(student1, d1, 500, "Wave", "DES-2026-401A");
        saveDesignPurchase(student1, d3, 1000, "Orange Money", "DES-2026-402B");
        saveDesignPurchase(moussa, d2, 800, "Wave", "DES-2026-403C");

        // Forum
        ForumTopic t1 = new ForumTopic();
        t1.setUser(trainer1);
        t1.setTitle("Bienvenue sur le Forum FabLab UNIPOD-UASZ — Entraide, Machines & Designs");
        t1.setCategory("Labs & Communauté");
        t1.setBody("Posez ici vos questions sur la découpe laser, l'impression 3D, MakerCase, ou partagez vos réalisations à l'UASZ !");
        t1.setViews(245);
        t1.setPinned(true);
        t1 = topicRepo.save(t1);

        ForumReply r1 = new ForumReply();
        r1.setTopic(t1);
        r1.setUser(student1);
        r1.setBody("Super initiative d'avoir les cours, la boutique de designs et le forum UNIPOD-UASZ au même endroit !");
        replyRepo.save(r1);

        ForumTopic t2 = new ForumTopic();
        t2.setUser(student1);
        t2.setTitle("Quel kerf utiliser sur MakerCase pour du contreplaqué 3mm ?");
        t2.setCategory("Machines");
        t2.setBody("Je prépare une boîte à encoches sur la découpeuse laser CO2. Quelle valeur de kerf donne un assemblage bien serré sans colle ?");
        t2.setViews(89);
        t2 = topicRepo.save(t2);

        ForumReply r2 = new ForumReply();
        r2.setTopic(t2);
        r2.setUser(trainer1);
        r2.setBody("Avec du contreplaqué peuplier 3mm sur notre laser FSL PS36, 0.15 mm fonctionne parfaitement.");
        replyRepo.save(r2);

        // Bookings
        String today = LocalDate.now().toString();
        saveBooking(student1, "Découpeuse Laser CO2", today, "09:00 - 11:00", "Boîte MakerCase contreplaqué 3mm");
        saveBooking(moussa, "Fraiseuse CNC 3 Axes", today, "11:00 - 13:00", "Boîtier Arduino bois dur");

        // Trainer services
        saveService(trainer1, "Découpe Laser sur mesure (Bois / PMMA)", "Prestation Laser", 3000, "24h - 48h",
                "Découpe et gravure de vos fichiers SVG/DXF sur contreplaqué 3-6mm ou acrylique.");
        saveService(trainer1, "Impression 3D à la demande (PLA / PETG)", "Prestation 3D", 4000, "48h",
                "Impression de vos pièces mécaniques ou prototypes à partir de vos fichiers STL.");
        saveService(trainer1, "Accompagnement Conception CAO & Prototypage", "Conseil & Mentorat", 7500, "Sur RDV",
                "Séance individuelle de 2h pour concevoir votre projet sur Fusion 360 ou MakerCase.");

        // Parc Machines & Maintenance
        saveParcMachine("UN-050", "Imprimante 3D — Bambu Lab H2D", "GreenTech", "UNIPOD-UASZ", "BL-H2D-001", "Zone Impression 3D", "UNIPOD-UASZ", "2026-01-15", "Opérationnelle", "Vérifié", 2);
        saveParcMachine("FSL-PS36", "Découpeuse Laser CO₂ — FSL PS36", "Découpe & Gravure", "UNIPOD-UASZ", "FSL-PS36-04", "Zone Laser", "UNIPOD-UASZ", "2025-11-10", "Opérationnelle", "Vérifié", 1);
        saveParcMachine("CNC-3AX", "Fraiseuse CNC 3 Axes", "Usinage Bois/Alu", "UNIPOD-UASZ", "CNC-3040-02", "Zone Usinage", "Claire Martin", "2025-09-20", "Opérationnelle", "Vérifié", 1);

        MaintenancePlan p1 = new MaintenancePlan();
        p1.setMachineRef("UN-050"); p1.setCode("P01"); p1.setOperation("Nettoyer et inspecter le plateau");
        p1.setOrgane("Plateau / chambre"); p1.setPeriodicite("Après utilisation"); p1.setProchaineEcheance("24/09/2026");
        p1.setConsigne("Machine refroidie ; état du plateau consigné");
        planRepo.save(p1);

        MaintenancePlan p2 = new MaintenancePlan();
        p2.setMachineRef("FSL-PS36"); p2.setCode("L01"); p2.setOperation("Nettoyer optiques (miroirs & lentille)");
        p2.setOrgane("Optiques & Aspiration"); p2.setPeriodicite("Hebdomadaire"); p2.setProchaineEcheance("30/09/2026");
        p2.setConsigne("Alcool isopropylique et chiffon optique");
        planRepo.save(p2);

        MaintenanceLog l1 = new MaintenanceLog();
        l1.setMachineRef("UN-050"); l1.setDateOp("23/09/2026"); l1.setCodeOp("P01");
        l1.setElementMachine("Plateau / chambre"); l1.setOperationRealisee("Résidus retirés ; état du plateau contrôlé");
        l1.setRealisePar("UNIPOD-UASZ"); l1.setProchaineEcheance("24/09/2026"); l1.setObservations("Surface intacte");
        logRepo.save(l1);

        Anomaly a1 = new Anomaly();
        a1.setDateSignalement("02/09/2026"); a1.setRefPanne("RI-LAS-2026-001"); a1.setMachineRef("FSL-PS36");
        a1.setActivite("Découpe contreplaqué 3mm"); a1.setSymptome("Aspiration faible ; fumée persistante.");
        a1.setGravite("Moyenne"); a1.setImmobilisee(true); a1.setSignalePar("Opérateur FabLab");
        a1.setStatut("Remise en service"); a1.setActionCorrective("Grille d'extraction nettoyée ; essai conforme.");
        anomalyRepo.save(a1);

        InterventionReport ir = new InterventionReport();
        ir.setRefPanne("RI-LAS-2026-001"); ir.setMachineRef("FSL-PS36"); ir.setDateHeure("02/09/2026 14:30");
        ir.setIntervenant("UNIPOD-UASZ (FabManager)"); ir.setAnomalieSignalee("Aspiration faible");
        ir.setMiseEnSecurite("Arrêt machine et coupure extraction"); ir.setDiagnostic("Colmatage partiel grille d'extraction");
        ir.setCauseRetenue("Poussières de découpe bois accumulées"); ir.setActionAutorisee("Nettoyage complet de la grille");
        reportRepo.save(ir);
    }

    private Course saveCourse(User trainer, String title, String category, String level, int price, String summary, String desc, String emoji, String duration) {
        Course c = new Course();
        c.setTrainer(trainer); c.setTitle(title); c.setCategory(category); c.setLevel(level);
        c.setPrice(price); c.setSummary(summary); c.setDescription(desc); c.setCoverEmoji(emoji); c.setDuration(duration);
        return courseRepo.save(c);
    }

    private void saveLesson(Course course, int pos, String title, String content, boolean free) {
        Lesson l = new Lesson();
        l.setCourse(course); l.setPosition(pos); l.setTitle(title); l.setContent(content); l.setFreePreview(free);
        lessonRepo.save(l);
    }

    private void saveEnrollment(User user, Course course, int amount, String method, String ref) {
        Enrollment e = new Enrollment();
        e.setUser(user); e.setCourse(course); e.setAmountPaid(amount); e.setPaymentMethod(method); e.setPaymentRef(ref);
        enrollmentRepo.save(e);
    }

    private Design saveDesign(User trainer, String title, String machineType, String format, String mat, String dim, int price, String summary, String svg, String content, String filename) {
        Design d = new Design();
        d.setTrainer(trainer); d.setTitle(title); d.setMachineType(machineType); d.setFileFormat(format);
        d.setMaterial(mat); d.setDimensions(dim); d.setPrice(price); d.setSummary(summary);
        d.setSvgPreview(svg); d.setDownloadContent(content); d.setDownloadFilename(filename);
        return designRepo.save(d);
    }

    private void saveDesignPurchase(User user, Design design, int amount, String method, String ref) {
        DesignPurchase dp = new DesignPurchase();
        dp.setUser(user); dp.setDesign(design); dp.setAmountPaid(amount); dp.setPaymentMethod(method); dp.setPaymentRef(ref);
        designPurchaseRepo.save(dp);
    }

    private void saveBooking(User user, String machine, String date, String slot, String note) {
        MachineBooking b = new MachineBooking();
        b.setUser(user); b.setMachineName(machine); b.setBookingDate(date); b.setTimeSlot(slot); b.setProjectNote(note);
        bookingRepo.save(b);
    }

    private void saveService(User trainer, String title, String category, int price, String delay, String desc) {
        TrainerService s = new TrainerService();
        s.setTrainer(trainer); s.setTitle(title); s.setCategory(category); s.setPrice(price); s.setDelayText(delay); s.setDescription(desc);
        serviceRepo.save(s);
    }

    private void saveParcMachine(String ref, String eq, String atelier, String site, String sn, String loc, String resp, String date, String statut, String etat, int qty) {
        ParcMachine m = new ParcMachine();
        m.setRefInventaire(ref); m.setEquipement(eq); m.setAtelier(atelier); m.setSite(site); m.setSerialNumber(sn);
        m.setLocation(loc); m.setResponsable(resp); m.setDateMiseEnService(date); m.setStatut(statut); m.setEtat(etat); m.setQuantite(qty);
        parcMachineRepo.save(m);
    }
}
