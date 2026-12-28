import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { CategoryVisual } from '../components/Icons';
import { VideoTutorialPlayer } from '../components/VideoTutorialPlayer';
import { useApp } from '../context/AppContext';
import type { Course, CourseDetailResponse } from '../types';
import { downloadCoursePdf } from '../utils/pdfExport';

const JOURNEY = [
  { num: '01', title: 'Se former', sub: 'Modules vidéo & pratiques' },
  { num: '02', title: 'S’inscrire', sub: 'Wave · Orange Money · Carte' },
  { num: '03', title: 'Télécharger', sub: 'Plans STL, DXF & SVG' },
  { num: '04', title: 'Fabriquer', sub: 'Accès machines UniPod' },
];

export const CatalogPage: React.FC = () => {
  const { user, setView, addToCart, showToast } = useApp();
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Toutes');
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
      showToast('Connectez-vous pour vous inscrire.', 'err');
      return;
    }
    setEnrolling(true);
    try {
      await apiRequest(`/api/courses/${courseId}/enroll`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethod: payMethod }),
      });
      showToast('Inscription validée.');
      await openCourse(courseId);
    } catch (e: any) {
      showToast(e.message, 'err');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <section className="view animate-view">
      <div className="hero-banner hero-modern">
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-content fade-up">
            <span className="hero-kicker">FabLab UniPod · UASZ</span>
            <h1>Concevez. Apprenez. Fabriquez.</h1>
            <p className="hero-desc">
              Formations pratiques, modèles numériques et machines de prototypage sur le campus de Ziguinchor.
            </p>
            <div className="hero-pills">
              <a href="#coursesSection" className="hero-pill-btn">Explorer les formations</a>
              <button type="button" className="hero-pill-ghost" onClick={() => setView('machines')}>
                Réserver une machine
              </button>
            </div>
          </div>

          <div className="hero-stats-card fade-up delay-1">
            <div className="hero-stat-item">
              <strong>{courses.length || 6}+</strong>
              <span>Formations</span>
            </div>
            <div className="hero-stat-item">
              <strong>4</strong>
              <span>Pôles Machines</span>
            </div>
            <div className="hero-stat-item">
              <strong>100%</strong>
              <span>Pratique</span>
            </div>
            <div className="hero-stat-item">
              <strong>24/7</strong>
              <span>Accès en ligne</span>
            </div>
          </div>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      {/* 4 ETAPES ULTRA-COMPACTES */}
      <div className="container journey-strip">
        {JOURNEY.map((j, i) => (
          <div key={j.num} className={`journey-card fade-up delay-${(i % 4) + 1}`}>
            <span className="journey-num">{j.num}</span>
            <strong>{j.title}</strong>
            <small>{j.sub}</small>
          </div>
        ))}
      </div>

      {/* CATALOGUE VISUEL */}
      <div id="coursesSection" className="cream-band">
        <div className="container">
          <div className="band-head">
            <div>
              <h2>Formations</h2>
            </div>
            <div className="search-wrap">
              <input
                type="search"
                className="search-input"
                placeholder="Rechercher..."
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

          <div className="visual-courses-grid">
            {courses.map((c, idx) => (
              <article key={c.id} className={`visual-course-card shein-card fade-up delay-${(idx % 4) + 1}`}>
                <div className="shein-media">
                  <CategoryVisual category={c.category} />
                  <div className="shein-overlay">
                    <span className="shein-meta-line">{c.level} · {c.duration} · {c.lesson_count ?? 0} leçons</span>
                    <p className="shein-summary">{c.summary}</p>
                    <div className="shein-actions">
                      <button
                        type="button"
                        className="shein-btn-ghost"
                        onClick={() =>
                          addToCart({ kind: 'course', id: c.id, title: c.title, price: c.price, meta: c.category })
                        }
                      >
                        + Panier
                      </button>
                      <button type="button" className="shein-btn-primary" onClick={() => openCourse(c.id)}>
                        Voir le cours
                      </button>
                    </div>
                  </div>
                </div>
                <div className="vcc-body vcc-minimal">
                  <h3>{c.title}</h3>
                  <strong className="vcc-price">{formatFcfa(c.price)}</strong>
                </div>
              </article>
            ))}
          </div>

          {selectedDetail && (
            <div className="inline-course-panel fade-up" style={{ marginTop: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <span className="badge">{selectedDetail.course.category}</span>{' '}
                  <span className="badge">{selectedDetail.course.level}</span>
                  <h3 style={{ margin: '10px 0 6px' }}>{selectedDetail.course.title}</h3>
                  <p style={{ color: 'var(--muted)', margin: 0 }}>{selectedDetail.course.description}</p>
                  <p style={{ fontSize: 13, marginTop: 8 }}>
                    {selectedDetail.course.trainer_name} · <strong>{formatFcfa(selectedDetail.course.price)}</strong>
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-violet btn-sm"
                    onClick={() => {
                      downloadCoursePdf(selectedDetail.course, selectedDetail.lessons);
                      showToast('Tutoriel PDF téléchargé.');
                    }}
                  >
                    ↓ Tutoriel PDF
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDetail(null)}>
                    Fermer
                  </button>
                </div>
              </div>

              {!selectedDetail.hasAccess ? (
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
                    {enrolling ? 'Validation...' : `S'inscrire · ${formatFcfa(selectedDetail.course.price)}`}
                  </button>
                </div>
              ) : (
                <div style={{ padding: '10px 14px', background: '#e6f5ec', color: '#063320', borderRadius: 8, margin: '12px 0', fontWeight: 600 }}>
                  Accès complet actif · Vidéos &amp; PDF débloqués
                </div>
              )}

              <div className="lesson-list" style={{ marginTop: 14 }}>
                {selectedDetail.lessons.map((l) => (
                  <div key={l.id} className="lesson-item open">
                    <div className="lesson-head">
                      <strong>
                        {l.position}. {l.title}{' '}
                        {l.is_free_preview && <span className="badge">Aperçu libre</span>}
                        {l.locked && <span className="badge">Verrouillé</span>}
                      </strong>
                    </div>
                    <div className="lesson-collapse">
                      <div className="lesson-body">
                        {l.locked ? (
                          'Inscrivez-vous pour accéder à ce chapitre et sa vidéo.'
                        ) : (
                          <>
                            <p style={{ margin: '0 0 12px' }}>{l.content}</p>
                            <VideoTutorialPlayer
                              videoUrl={l.video_url}
                              category={selectedDetail.course.category}
                              lessonTitle={l.title}
                              lessonPosition={l.position}
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CTA PRATIQUE COMPACT */}
      <div className="lilac-band">
        <div className="container cta-inline-banner">
          <div>
            <h2 style={{ margin: '0 0 6px' }}>Prêt à passer sur machine ?</h2>
            <p style={{ margin: 0, color: 'var(--muted)' }}>Réservez votre créneau au FabLab UniPod-UASZ.</p>
          </div>
          <button type="button" className="btn btn-violet" onClick={() => setView('machines')}>
            Réserver un créneau →
          </button>
        </div>
      </div>
    </section>
  );
};
