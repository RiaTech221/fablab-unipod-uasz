import React, { useEffect, useState } from 'react';
import { apiRequest, downloadProtectedFile, formatFcfa } from '../api/client';
import { CategoryVisual } from '../components/Icons';
import { CheckoutSession, PaymentCheckoutModal } from '../components/PaymentCheckoutModal';
import { VideoTutorialPlayer } from '../components/VideoTutorialPlayer';
import { useApp } from '../context/AppContext';
import type { Course, CourseDetailResponse } from '../types';
import { downloadCoursePdf } from '../utils/pdfExport';

const JOURNEY = [
  { num: '01', title: 'Se former', sub: 'Modules vidéo & pratiques' },
  { num: '02', title: 'S’inscrire', sub: 'Wave · Orange Money · Carte' },
  { num: '03', title: 'Télécharger', sub: 'Tutoriel PDF & ressources' },
  { num: '04', title: 'Fabriquer', sub: 'Accès machines UniPod' },
];

export const CatalogPage: React.FC = () => {
  const { user, setView, addToCart, showToast } = useApp();
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [selectedDetail, setSelectedDetail] = useState<CourseDetailResponse | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [loadingCourseId, setLoadingCourseId] = useState<number | null>(null);
  const [payMethod, setPayMethod] = useState<'WAVE' | 'ORANGE_MONEY'>('WAVE');
  const [enrolling, setEnrolling] = useState(false);
  const [checkoutSession, setCheckoutSession] = useState<CheckoutSession | null>(null);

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
    setLoadingCourseId(id);
    try {
      const detail = await apiRequest<CourseDetailResponse>(`/api/courses/${id}`);
      setSelectedDetail(detail);
      setActiveLessonId(detail.lessons[0]?.id ?? null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e: any) {
      showToast(e.message, 'err');
    } finally {
      setLoadingCourseId(null);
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
      const res = await apiRequest<CheckoutSession & { alreadyUnlocked?: boolean }>('/api/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({ provider: payMethod, itemType: 'COURSE', itemId: courseId }),
      });
      if (res.alreadyUnlocked || res.status === 'COMPLETED') {
        showToast('Accès complet débloqué !');
        await openCourse(courseId);
      } else if (res.mode === 'LIVE' && res.launch_url) {
        window.location.href = res.launch_url;
      } else {
        setCheckoutSession(res);
      }
    } catch (e: any) {
      showToast(e.message, 'err');
    } finally {
      setEnrolling(false);
    }
  };

  // ==================== VUE DÉDIÉE À UNE FORMATION (STYLE UDEMY / OPENCLASSROOMS) ====================
  if (selectedDetail) {
    const { course, lessons, hasAccess } = selectedDetail;
    const currentLesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];

    return (
      <section className="view animate-view">
        {/* Bandeau haut vert foncé UASZ */}
        <div className="course-detail-hero">
          <div className="container">
            <button
              type="button"
              className="course-back-btn"
              onClick={() => {
                setSelectedDetail(null);
                setActiveLessonId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              ← Retour aux formations
            </button>
            <div className="course-detail-badges">
              <span>{course.category}</span>
              <span>{course.level}</span>
              <span>{course.duration}</span>
              <span>{lessons.length} chapitres</span>
            </div>
            <h1>{course.title}</h1>
            <p className="course-detail-lead">{course.description || course.summary}</p>
            <div className="course-detail-trainer">
              Formateur : <strong>{course.trainer_name}</strong>
            </div>
          </div>
        </div>

        {/* Corps 2 colonnes : Lecteur & Chapitres à gauche + Carte Inscription/PDF à droite */}
        <div className="container course-detail-layout">
          <div className="course-detail-main">
            {/* Lecteur principal du chapitre actif */}
            {currentLesson && (
              <div className="panel course-stage-card fade-up">
                <div className="course-stage-head">
                  <div>
                    <span className="badge">Chapitre {currentLesson.position}</span>{' '}
                    {currentLesson.is_free_preview && !hasAccess && (
                      <span className="badge">Aperçu gratuit</span>
                    )}
                    {currentLesson.locked && <span className="badge">Verrouillé</span>}
                    <h2 style={{ margin: '8px 0 0', fontSize: 21, color: '#063320' }}>
                      {currentLesson.title}
                    </h2>
                  </div>
                </div>

                {currentLesson.locked ? (
                  <div className="course-locked-stage">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <strong>Ce chapitre et sa vidéo sont réservés aux inscrits</strong>
                    <p>Validez votre inscription pour débloquer immédiatement toutes les vidéos et le guide PDF.</p>
                  </div>
                ) : (
                  <>
                    <VideoTutorialPlayer
                      videoUrl={currentLesson.video_url}
                      category={course.category}
                      lessonTitle={currentLesson.title}
                      lessonPosition={currentLesson.position}
                    />
                    <p className="course-stage-text">{currentLesson.content}</p>
                  </>
                )}
              </div>
            )}

            {/* Programme / Liste des chapitres */}
            <div className="panel" style={{ marginTop: 20 }}>
              <h3 style={{ margin: '0 0 14px', color: '#063320' }}>
                Programme du cours ({lessons.length} chapitres)
              </h3>
              <div className="course-chapters-list">
                {lessons.map((l) => {
                  const isActive = currentLesson?.id === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      className={`course-chapter-row ${isActive ? 'active' : ''} ${l.locked ? 'is-locked' : ''}`}
                      onClick={() => setActiveLessonId(l.id)}
                    >
                      <div className="chapter-row-left">
                        <span className="chapter-num">{String(l.position).padStart(2, '0')}</span>
                        <div>
                          <strong>{l.title}</strong>
                          <small>
                            {l.locked
                              ? 'Verrouillé · Vidéo + cours'
                              : l.is_free_preview && !hasAccess
                                ? 'Aperçu gratuit · Vidéo YouTube incluse'
                                : 'Débloqué · Vidéo YouTube incluse'}
                          </small>
                        </div>
                      </div>
                      <span className="chapter-status-tag">
                        {l.locked ? 'Verrouillé' : isActive ? 'En lecture' : 'Ouvrir'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Colonne latérale sticky : Paiement ou Téléchargement PDF */}
          <aside className="course-detail-sidebar">
            <div className="panel course-purchase-card">
              <div className="course-sidebar-visual">
                <CategoryVisual category={course.category} />
              </div>

              <div className="course-purchase-body">
                <div className="course-price-display">{formatFcfa(course.price)}</div>

                {!hasAccess ? (
                  <>
                    <div className="course-included-badge">
                      Vidéos complètes + PDF inclus après inscription
                    </div>

                    <label className="course-pay-label">
                      Moyen de paiement
                      <select
                        value={payMethod}
                        onChange={(e) => setPayMethod(e.target.value as 'WAVE' | 'ORANGE_MONEY')}
                      >
                        <option value="WAVE">Wave Sénégal</option>
                        <option value="ORANGE_MONEY">Orange Money Sénégal</option>
                      </select>
                    </label>

                    <button
                      type="button"
                      className="btn btn-violet"
                      style={{ width: '100%' }}
                      disabled={enrolling}
                      onClick={() => handleEnroll(course.id)}
                    >
                      {enrolling
                        ? 'Initialisation...'
                        : `Payer avec ${payMethod === 'WAVE' ? 'Wave' : 'Orange Money'} · ${formatFcfa(course.price)}`}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ width: '100%' }}
                      onClick={() =>
                        addToCart({
                          kind: 'course',
                          id: course.id,
                          title: course.title,
                          price: course.price,
                          meta: course.category,
                        })
                      }
                    >
                      + Ajouter au panier
                    </button>
                  </>
                ) : (
                  <>
                    <div className="course-unlocked-banner">
                      Accès complet actif · Tous les chapitres et vidéos sont débloqués
                    </div>

                    <button
                      type="button"
                      className="btn btn-violet"
                      style={{ width: '100%' }}
                      onClick={async () => {
                        if (course.has_pdf) {
                          try {
                            await downloadProtectedFile(
                              `/api/courses/${course.id}/pdf`,
                              course.pdf_filename || 'support-cours.pdf'
                            );
                            showToast('Support PDF téléchargé.');
                            return;
                          } catch {
                            // fall back to generated PDF
                          }
                        }
                        downloadCoursePdf(course, lessons);
                        showToast('Tutoriel PDF téléchargé.');
                      }}
                    >
                      ↓ {course.has_pdf ? 'Télécharger le support PDF' : 'Télécharger le tutoriel PDF'}
                    </button>

                    {user?.role === 'student' && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ width: '100%' }}
                        onClick={() => setView('my-courses')}
                      >
                        Ouvrir dans Mon Espace →
                      </button>
                    )}
                  </>
                )}

                <ul className="course-perks-list">
                  <li>{lessons.length} chapitres + tutoriels vidéo YouTube</li>
                  <li>Guide PDF téléchargeable après inscription</li>
                  <li>Accès illimité 24/7 depuis votre espace</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>

        <PaymentCheckoutModal
          session={checkoutSession}
          onClose={() => setCheckoutSession(null)}
          onCompleted={() => openCourse(course.id)}
        />
      </section>
    );
  }

  // ==================== VUE CATALOGUE DES FORMATIONS ====================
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
              Formations pratiques, tutoriels vidéo et guides PDF pour maîtriser les machines du campus.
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
              <strong>Vidéo</strong>
              <span>Tutoriels intégrés</span>
            </div>
            <div className="hero-stat-item">
              <strong>PDF</strong>
              <span>Guides inclus</span>
            </div>
            <div className="hero-stat-item">
              <strong>24/7</strong>
              <span>Accès en ligne</span>
            </div>
          </div>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container journey-strip">
        {JOURNEY.map((j, i) => (
          <div key={j.num} className={`journey-card fade-up delay-${(i % 4) + 1}`}>
            <span className="journey-num">{j.num}</span>
            <strong>{j.title}</strong>
            <small>{j.sub}</small>
          </div>
        ))}
      </div>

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
              <article
                key={c.id}
                className={`visual-course-card shein-card fade-up delay-${(idx % 4) + 1}`}
                style={{ cursor: 'pointer' }}
                onClick={() => openCourse(c.id)}
              >
                <div className="shein-media">
                  <CategoryVisual category={c.category} />
                  <div className="shein-overlay">
                    <span className="shein-meta-line">{c.level} · {c.duration} · {c.lesson_count ?? 0} leçons</span>
                    <p className="shein-summary">{c.summary}</p>
                    <div className="shein-actions">
                      <button
                        type="button"
                        className="shein-btn-ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart({ kind: 'course', id: c.id, title: c.title, price: c.price, meta: c.category });
                        }}
                      >
                        + Panier
                      </button>
                      <button
                        type="button"
                        className="shein-btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCourse(c.id);
                        }}
                      >
                        {loadingCourseId === c.id ? 'Ouverture...' : 'Voir le cours'}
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
        </div>
      </div>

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
