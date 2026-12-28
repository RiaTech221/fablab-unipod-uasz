import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { useApp } from '../context/AppContext';
import type { Course, CourseDetailResponse } from '../types';

const ACCESS_STEPS = [
  {
    step: 1,
    title: 'Je me forme',
    sub: 'avec les tutoriels',
    detail: 'Suivez les modules en ligne conçus par les formateurs du FabLab UNIPOD-UASZ avec un premier chapitre gratuit en aperçu.',
  },
  {
    step: 2,
    title: 'Je règle à moindre coût',
    sub: 'dès 1 000 FCFA',
    detail: 'Réglez en quelques secondes via Wave, Orange Money ou Carte bancaire pour débloquer l’intégralité des leçons.',
  },
  {
    step: 3,
    title: 'Je télécharge les plans',
    sub: 'MakerCase, STL, DXF',
    detail: 'Préparez vos pièces grâce à notre générateur MakerCase Express et à la boutique de designs calibrés pour nos machines.',
  },
  {
    step: 4,
    title: "J'obtiens mon accès",
    sub: 'et je fabrique au Fablab !',
    detail: 'Réservez votre créneau machine en ligne et venez fabriquer votre prototype sur le campus de l’UASZ.',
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
      showToast('Connectez-vous pour acheter cette formation.', 'err');
      return;
    }
    setEnrolling(true);
    try {
      await apiRequest(`/api/courses/${courseId}/enroll`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethod: payMethod }),
      });
      showToast('Paiement validé ! Toutes les leçons sont débloquées.');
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
          <div className="breadcrumb">Accueil &gt; Formations</div>
          <h1>Formations</h1>
          <p className="hero-desc">
            Au FabLab UNIPOD-UASZ de l&apos;Université Assane Seck de Ziguinchor, apprenez à maîtriser l&apos;impression 3D,
            la découpe laser, la CNC et l&apos;électronique à moindre coût.
          </p>
          <div className="hero-pills">
            <a href="#accessSteps" className="hero-pill-btn">Comment avoir accès au fablab ?</a>
            <a href="#coursesSection" className="hero-pill-btn">Je me forme</a>
            <a href="#safetySection" className="hero-pill-btn">Les bons usages</a>
          </div>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div id="accessSteps" className="container steps-section">
        <h2><span className="hl-amber">Comment avoir accès</span> au Fablab ?</h2>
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
        <div className="amber-vline" />
        <div className="star-divider">✳</div>
      </div>

      <div id="coursesSection" className="cream-band">
        <div className="container">
          <div className="band-head">
            <div>
              <h2><span className="hl-amber">1.</span> Je me forme</h2>
              <p>Pour chacune de nos machines et outils, démarrez votre formation grâce à nos cours ci-dessous.</p>
            </div>
            <div className="search-wrap">
              <input
                type="search"
                className="search-input"
                placeholder="Rechercher un cours..."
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
                      onClick={() =>
                        addToCart({ kind: 'course', id: c.id, title: c.title, price: c.price, meta: c.category })
                      }
                    >
                      🛒
                    </button>
                    <button type="button" className="btn btn-violet btn-sm" onClick={() => openCourse(c.id)}>
                      Voir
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
                  <h3 style={{ margin: '8px 0' }}>
                    {selectedDetail.course.cover_emoji} {selectedDetail.course.title}
                  </h3>
                  <p style={{ color: 'var(--muted)', margin: 0 }}>{selectedDetail.course.description}</p>
                  <p style={{ fontSize: 13, marginTop: 6 }}>
                    Formateur : <strong>{selectedDetail.course.trainer_name}</strong> · Tarif :{' '}
                    <strong>{formatFcfa(selectedDetail.course.price)}</strong>
                  </p>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDetail(null)}>
                  Fermer ✕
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
                    {enrolling ? 'Validation...' : `Débloquer le cours (${formatFcfa(selectedDetail.course.price)})`}
                  </button>
                </div>
              )}

              {selectedDetail.hasAccess && (
                <div style={{ padding: '10px 14px', background: '#dcfce7', color: '#0a4a27', borderRadius: 8, margin: '12px 0', fontWeight: 600 }}>
                  ✓ Accès complet débloqué — Bon apprentissage !
                </div>
              )}

              <div className="lesson-list" style={{ marginTop: 14 }}>
                {selectedDetail.lessons.map((l) => (
                  <div key={l.id} className="lesson-item open">
                    <div className="lesson-head">
                      <strong>
                        {l.position}. {l.title}{' '}
                        {l.is_free_preview && <span className="badge">Aperçu gratuit</span>}{' '}
                        {l.locked && <span className="badge">🔒 Verrouillée</span>}
                      </strong>
                    </div>
                    <div className="lesson-collapse">
                      <div className="lesson-body">
                        {l.locked
                          ? 'Inscrivez-vous à cette formation pour débloquer le contenu complet de cette leçon.'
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
          <h2><span className="hl-amber">2.</span> Je valide ma formation</h2>
          <p style={{ maxWidth: 660, margin: '10px auto 22px', color: 'var(--text)' }}>
            Après avoir suivi la formation de la machine qui vous intéresse, réservez votre créneau au Fablab UNIPOD-UASZ pour passer à la pratique.
          </p>
          <button type="button" className="btn btn-violet" onClick={() => setView('machines')}>
            Réserver un créneau machine
          </button>
          <div className="amber-vline" style={{ marginTop: 34 }} />
        </div>
      </div>

      <div id="safetySection" className="container safety-section">
        <h2><span className="hl-amber">Les bons usages</span> de sécurité</h2>
        <div className="safety-grid">
          <div className="safety-card">
            <div className="safety-icon">🤔</div>
            <h4>J&apos;ai un doute, je demande !</h4>
            <p>Mal utiliser une machine présente un risque. Au moindre doute, posez la question au formateur ou sur le Forum.</p>
          </div>
          <div className="safety-card">
            <div className="safety-icon">🎧</div>
            <h4>La sécurité avant tout</h4>
            <p>Les Équipements de Protection Individuelle (EPI) sont obligatoires et disponibles dans chaque zone machine.</p>
          </div>
          <div className="safety-card">
            <div className="safety-icon">🖥️</div>
            <h4>Je prépare mon projet</h4>
            <p>Préparez vos fichiers vectoriels ou 3D (MakerCase, STL, DXF) en amont grâce à nos formations et modèles.</p>
          </div>
          <div className="safety-card">
            <div className="safety-icon">✨</div>
            <h4>Je nettoie mon plan de travail</h4>
            <p>Pensez à rendre l&apos;espace propre, aspiré et utilisable pour les créateurs suivants.</p>
          </div>
        </div>
      </div>
    </section>
  );
};
