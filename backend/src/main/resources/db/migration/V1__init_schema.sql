-- =====================================================================
-- FabLab UNIPOD-UASZ — Schema MySQL 8 (compatible H2 MODE=MySQL)
-- =====================================================================

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    bio TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trainer_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    level VARCHAR(60) NOT NULL DEFAULT 'Débutant',
    price INT NOT NULL DEFAULT 1500,
    currency VARCHAR(16) NOT NULL DEFAULT 'FCFA',
    summary TEXT NOT NULL,
    description TEXT NOT NULL,
    cover_emoji VARCHAR(16) NOT NULL DEFAULT '🛠️',
    duration VARCHAR(50) NOT NULL DEFAULT '2h',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_courses_trainer FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE lessons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_id BIGINT NOT NULL,
    position INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    video_url VARCHAR(500) DEFAULT '',
    is_free_preview BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_lessons_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE enrollments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    amount_paid INT NOT NULL,
    payment_method VARCHAR(80) NOT NULL,
    payment_ref VARCHAR(80) NOT NULL,
    purchased_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_enrollment_user_course UNIQUE (user_id, course_id),
    CONSTRAINT fk_enrollments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_enrollments_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE TABLE designs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trainer_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    machine_type VARCHAR(100) NOT NULL,
    file_format VARCHAR(80) NOT NULL,
    material VARCHAR(150) NOT NULL DEFAULT 'Contreplaqué 3mm / PLA',
    dimensions VARCHAR(120) NOT NULL DEFAULT '120 x 80 x 60 mm',
    price INT NOT NULL DEFAULT 500,
    currency VARCHAR(16) NOT NULL DEFAULT 'FCFA',
    summary TEXT NOT NULL,
    svg_preview TEXT,
    download_content TEXT NOT NULL,
    download_filename VARCHAR(200) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_designs_trainer FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE design_purchases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    design_id BIGINT NOT NULL,
    amount_paid INT NOT NULL,
    payment_method VARCHAR(80) NOT NULL,
    payment_ref VARCHAR(80) NOT NULL,
    purchased_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_design_purchase UNIQUE (user_id, design_id),
    CONSTRAINT fk_dp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_dp_design FOREIGN KEY (design_id) REFERENCES designs(id) ON DELETE CASCADE
);

CREATE TABLE forum_topics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    body TEXT NOT NULL,
    views INT NOT NULL DEFAULT 12,
    pinned BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_topics_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE forum_replies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_replies_topic FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE,
    CONSTRAINT fk_replies_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE machine_bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    machine_name VARCHAR(150) NOT NULL,
    booking_date VARCHAR(30) NOT NULL,
    time_slot VARCHAR(40) NOT NULL,
    project_note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_booking_slot UNIQUE (machine_name, booking_date, time_slot),
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE trainer_services (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trainer_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price INT NOT NULL DEFAULT 5000,
    delay_text VARCHAR(80) NOT NULL DEFAULT '48h',
    description TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_services_trainer FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE parc_machines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ref_inventaire VARCHAR(80) NOT NULL,
    equipement VARCHAR(200) NOT NULL,
    atelier VARCHAR(120) DEFAULT 'FabLab Central',
    site VARCHAR(120) DEFAULT 'UNIPOD-UASZ',
    serial_number VARCHAR(120) DEFAULT 'À renseigner',
    location VARCHAR(150) DEFAULT 'Atelier Principal',
    responsable VARCHAR(150) DEFAULT 'UNIPOD-UASZ',
    date_mise_en_service VARCHAR(40) DEFAULT '',
    statut VARCHAR(60) NOT NULL DEFAULT 'Opérationnelle',
    etat VARCHAR(60) NOT NULL DEFAULT 'Vérifié',
    quantite INT NOT NULL DEFAULT 1,
    documentation VARCHAR(255) DEFAULT ''
);

CREATE TABLE maintenance_plan (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    machine_ref VARCHAR(80) NOT NULL,
    code VARCHAR(40) NOT NULL,
    operation VARCHAR(255) NOT NULL,
    organe VARCHAR(150) NOT NULL,
    periodicite VARCHAR(80) NOT NULL,
    prochaine_echeance VARCHAR(60) DEFAULT 'À planifier',
    consigne TEXT
);

CREATE TABLE maintenance_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    machine_ref VARCHAR(80) NOT NULL,
    date_op VARCHAR(40) NOT NULL,
    code_op VARCHAR(40) DEFAULT '',
    element_machine VARCHAR(150) NOT NULL,
    operation_realisee TEXT NOT NULL,
    frequence VARCHAR(60) DEFAULT 'Chaque usage',
    duree VARCHAR(40) DEFAULT '10 min',
    resultat VARCHAR(60) DEFAULT 'Conforme',
    realise_par VARCHAR(150) NOT NULL,
    prochaine_echeance VARCHAR(60) DEFAULT '',
    observations TEXT,
    visa VARCHAR(60) DEFAULT 'Signé'
);

CREATE TABLE anomalies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    date_signalement VARCHAR(40) NOT NULL,
    ref_panne VARCHAR(80) NOT NULL,
    machine_ref VARCHAR(80) NOT NULL,
    activite VARCHAR(150) DEFAULT '',
    symptome TEXT NOT NULL,
    gravite VARCHAR(40) NOT NULL DEFAULT 'Moyenne',
    immobilisee BOOLEAN NOT NULL DEFAULT FALSE,
    signale_par VARCHAR(150) NOT NULL,
    statut VARCHAR(60) NOT NULL DEFAULT 'Ouverte',
    action_corrective TEXT,
    piece_remplacee VARCHAR(150) DEFAULT 'Aucune',
    indisponibilite VARCHAR(60) DEFAULT '',
    date_cloture VARCHAR(40) DEFAULT ''
);

CREATE TABLE intervention_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ref_panne VARCHAR(80) NOT NULL,
    machine_ref VARCHAR(80) NOT NULL,
    date_heure VARCHAR(60) NOT NULL,
    intervenant VARCHAR(150) NOT NULL,
    anomalie_signalee TEXT NOT NULL,
    mise_en_securite TEXT,
    diagnostic TEXT NOT NULL,
    cause_retenue TEXT,
    action_autorisee TEXT NOT NULL,
    pieces_remplacees VARCHAR(150) DEFAULT 'Aucune',
    test_final VARCHAR(255) DEFAULT 'Essai conforme',
    resultat VARCHAR(60) NOT NULL DEFAULT 'Conforme',
    decision VARCHAR(120) NOT NULL DEFAULT 'Remise en service',
    visa VARCHAR(60) DEFAULT 'Validé'
);

CREATE TABLE contact_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(180) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_courses_category ON courses(category);
CREATE INDEX idx_designs_machine ON designs(machine_type);
CREATE INDEX idx_topics_category ON forum_topics(category);
CREATE INDEX idx_bookings_machine_date ON machine_bookings(machine_name, booking_date);
