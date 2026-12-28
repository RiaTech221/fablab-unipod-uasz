import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { useApp } from '../context/AppContext';
import type { Course, CourseDetailResponse } from '../types';

const ACCESS_STEPS = [
  {
    step: 1,
    title: 'Je me forme',
    sub: 'avec les modules en ligne',
    detail: 'Suivez les modules conçus par les formateurs du FabLab UNIPOD-UASZ avec un premier chapitre en accès libre.',
  },
  {
    step: 2,
    title: 'Je valide mon inscription',
    sub: 'paiement mobile ou carte',
    detail: 'Réglez votre formation via Wave, Orange Money ou carte bancaire pour débloquer l’intégralité du parcours.',
  },
  {
    step: 3,
    title: 'Je prépare mes fichiers',
    sub: 'MakerCase, STL, DXF',
    detail: 'Utilisez le générateur MakerCase et la bibliothèque de modèles calibrés pour les machines de l’atelier.',
  },
  {
    step: 4,
    title: 'Je fabrique au FabLab',
    sub: 'réservation sur le campus',
    detail: 'Réservez votre créneau machine en ligne et réalisez votre prototype au FabLab UNIPOD de l’UASZ.',
  },
];

export const CatalogPage: React.FC = () => {
  const { user, setView, addToCart, showToast } = useApp();
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<CourseDetailResponse | null>(null);
  const [payMethod, setPayMethod] = useState('Wave');
  const [enrolling, setEnrolling] = useState(false);

  const loadCourses = async () => {
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (category !== 'Toutes') qs.set('category', category);
      const data = await apiRequest<{ courses: Course[] }>(`/api/courses?${qs.toString()}`);
      setCourses(data.courses || []);
    } catch (e: any) {
      showToast(e.message || 'Impossible de charger les formations', 'err');
    }
  };

  useEffect(() => {
    loadCourses();
  }, [search, category]);

  const categories = ['Toutes', ...Array.from(new Set(courses.map((c) => c.category)))];

  const openCourse = async (id: number) => {
    try {
      const detail = await apiRequest<CourseDetailResponse>(`/api/courses/${id}`);
      setSelectedDetail(detail);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  const handleEnroll = async (courseId: number) => {
    if (!user) {
      setView('auth');
      showToast('Connectez-vous pour vous inscrire à cette formation.', 'err');
      return;
    }
    setEnrolling(true);
    try {
      await apiRequest(`/api/courses/${courseId}/enroll`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethod: payMethod }),
      });
      showToast('Inscription validée. Toutes les leçons sont désormais accessibles.');
      await openCourse(courseId);
    } catch (e: any) {
      showToast(e.message, 'err');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <section className="view">
      <div className="hero-banner">
        <div className="container hero-content">
          <div className="breadcrumb">FabLab UNIPOD-UASZ · Formations</div>
          <h1>Formations</h1>
          <p className="hero-desc">
            Développez vos compétences en fabrication numérique au FabLab de l&apos;Université Assane Seck de Ziguinchor :
            impression 3D, découpe laser, usinage CNC et électronique embarquée.
          </p>
          <div className="hero-pills">
            <a href="#accessSteps" className="hero-pill-btn">Comment accéder au FabLab ?</a>
            <a href="#coursesSection" className="hero-pill-btn">Catalogue des formations</a>
            <a href="#safetySection" className="hero-pill-btn">Règles de sécurité</a>
          </div>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div id="accessSteps" className="container steps-section">
        <h2><span className="hl-amber">Comment accéder</span> au FabLab ?</h2>
        <div className="steps-flow">
          {ACCESS_STEPS.map((s) => (
            <div
              key={s.step}
              className={`step-item step-interactive ${activeStep === s.step ? 'active' : ''}`}
              onClick={() => setActiveStep(activeStep === s.step ? null : s.step)}
            >
              <div>
                <strong>{s.title}</strong>
                <span>{s.sub}</span>
              </div>
              <button type="button" className="step-arrow-btn" aria-label={`Étape ${s.step}`}>&rsaquo;</button>
            </div>
          ))}
        </div>
        {activeStep !== null && (
          <div className="access-step-detail">
            <strong>Étape {activeStep} — {ACCESS_STEPS[activeStep - 1].title} :</strong>{' '}
            {ACCESS_STEPS[activeStep - 1].detail}
          </div>
        )}
      </div>

      <div id="coursesSection" className="cream-band">
        <div className="container">
          <div className="band-head">
            <div>
              <h2><span className="hl-amber">1.</span> Je me forme</h2>
              <p>Choisissez une machine ou une discipline et démarrez votre parcours en ligne.</p>
            </div>
            <div className="search-wrap">
              <input
                type="search"
                className="search-input"
                placeholder="Rechercher une formation..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="category-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="fab-courses-grid-2rows">
            {courses.map((c) => (
              <article key={c.id} className="fab-course-card">
                <div className="fab-card-emoji">{c.cover_emoji}</div>
                <div className="fab-card-meta">
                  <span className="badge">{c.category}</span>
                  <span className="badge">{c.level}</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.summary}</p>
                <div className="fab-card-foot">
                  <div>
                    <strong>{formatFcfa(c.price)}</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {c.duration} · {c.lesson_count ?? 0} leçons
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      title="Ajouter au panier"
                      onClick={() =>
                        addToCart({ kind: 'course', id: c.id, title: c.title, price: c.price, meta: c.category })
                      }
                    >
                      Panier
                    </button>
                    <button type="button" className="btn btn-violet btn-sm" onClick={() => openCourse(c.id)}>
                      Découvrir
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {selectedDetail && (
            <div className="inline-course-panel" style={{ marginTop: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <span className="badge">{selectedDetail.course.category}</span>{' '}
                  <span className="badge">{selectedDetail.course.level}</span>
                  <h3 style={{ margin: '8px 0' }}>{selectedDetail.course.title}</h3>
                  <p style={{ color: 'var(--muted)', margin: 0 }}>{selectedDetail.course.description}</p>
                  <p style={{ fontSize: 13, marginTop: 6 }}>
                    Formateur : <strong>{selectedDetail.course.trainer_name}</strong> · Tarif :{' '}
                    <strong>{formatFcfa(selectedDetail.course.price)}</strong>
                  </p>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDetail(null)}>
                  Fermer
                </button>
              </div>

              {!selectedDetail.hasAccess && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '16px 0', flexWrap: 'wrap' }}>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)' }}
                  >
                    <option value="Wave">Wave Sénégal</option>
                    <option value="Orange Money">Orange Money</option>
                    <option value="Carte Bancaire">Carte Bancaire</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-violet"
                    disabled={enrolling}
                    onClick={() => handleEnroll(selectedDetail.course.id)}
                  >
                    {enrolling ? 'Validation...' : `S'inscrire (${formatFcfa(selectedDetail.course.price)})`}
                  </button>
                </div>
              )}

              {selectedDetail.hasAccess && (
                <div style={{ padding: '10px 14px', background: '#e6f5ec', color: '#073824', borderRadius: 8, margin: '12px 0', fontWeight: 600 }}>
                  Accès complet actif — vous pouvez consulter toutes les leçons.
                </div>
              )}

              <div className="lesson-list" style={{ marginTop: 14 }}>
                {selectedDetail.lessons.map((l) => (
                  <div key={l.id} className="lesson-item open">
                    <div className="lesson-head">
                      <strong>
                        {l.position}. {l.title}{' '}
                        {l.is_free_preview && <span className="badge">Aperçu libre</span>}{' '}
                        {l.locked && <span className="badge">Réservée aux inscrits</span>}
                      </strong>
                    </div>
                    <div className="lesson-collapse">
                      <div className="lesson-body">
                        {l.locked
                          ? 'Inscrivez-vous à cette formation pour accéder au contenu complet de ce chapitre.'
                          : l.content}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lilac-band">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2><span className="hl-amber">2.</span> Je passe à la pratique</h2>
          <p style={{ maxWidth: 640, margin: '10px auto 22px', color: 'var(--text)' }}>
            Une fois votre formation suivie, réservez directement votre créneau sur les machines du FabLab UNIPOD-UASZ.
          </p>
          <button type="button" className="btn btn-violet" onClick={() => setView('machines')}>
            Réserver un créneau machine
          </button>
        </div>
      </div>

      <div id="safetySection" className="container safety-section">
        <h2><span className="hl-amber">Règles d&apos;usage</span> et sécurité</h2>
        <div className="safety-grid">
          <div className="safety-card">
            <h4>Validation encadrant</h4>
            <p>Au moindre doute sur un réglage machine, sollicitez le FabManager ou l&apos;encadrant avant de lancer un travail.</p>
          </div>
          <div className="safety-card">
            <h4>Équipements de protection</h4>
            <p>Le port des EPI (lunettes, protections auditives, aspiration) est obligatoire dans chaque zone technique.</p>
          </div>
          <div className="safety-card">
            <h4>Préparation des fichiers</h4>
            <p>Vérifiez vos fichiers (SVG, DXF, STL, G-Code) avant votre séance pour optimiser votre temps sur machine.</p>
          </div>
          <div className="safety-card">
            <h4>Propreté du poste</h4>
            <p>Laissez l&apos;espace de travail propre, rangé et prêt pour les utilisateurs suivants après chaque session.</p>
          </div>
        </div>
      </div>
    </section>
  );
};
