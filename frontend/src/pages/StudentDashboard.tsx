import React, { useEffect, useState } from 'react';
import { apiRequest, downloadProtectedFile, formatFcfa } from '../api/client';
import { CategoryVisual, DualBrandLogos, SidebarIcon } from '../components/Icons';
import { ProfileMenu } from '../components/ProfileMenu';
import { ProfileView } from '../components/ProfileView';
import { VideoTutorialPlayer } from '../components/VideoTutorialPlayer';
import { useApp } from '../context/AppContext';
import type { CourseDetailResponse } from '../types';
import { downloadCoursePdf } from '../utils/pdfExport';

type StudentTab = 'overview' | 'courses' | 'designs' | 'bookings' | 'profile';

const MACHINES = [
  'Découpeuse Laser CO2',
  'Imprimante 3D Filament',
  'Fraiseuse CNC 3 Axes',
  'Station Électronique & IoT',
];

export const StudentDashboard: React.FC = () => {
  const { setView, showToast } = useApp();
  const [tab, setTabState] = useState<StudentTab>(
    () => (localStorage.getItem('fablearn_student_tab') as StudentTab) || 'overview'
  );
  const setTab = (next: StudentTab) => {
    setTabState(next);
    localStorage.setItem('fablearn_student_tab', next);
  };

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{ enrollments: any[]; designPurchases: any[]; bookings: any[] }>({
    enrollments: [],
    designPurchases: [],
    bookings: [],
  });

  // Course reader & progress tracking
  const [activeCourse, setActiveCourse] = useState<CourseDetailResponse | null>(null);
  const [completedLessons, setCompletedLessons] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('fablearn_completed_lessons') || '[]');
    } catch {
      return [];
    }
  });

  // Quick booking form
  const [showBookForm, setShowBookForm] = useState(false);
  const [bMachine, setBMachine] = useState(MACHINES[0]);
  const [bDate, setBDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [bSlot, setBSlot] = useState('09:00 - 11:00');
  const [bNote, setBNote] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any>('/api/my/enrollments');
      setData(res);
    } catch (e: any) {
      showToast(e.message, 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCourseReader = async (courseId: number) => {
    try {
      const detail = await apiRequest<CourseDetailResponse>(`/api/courses/${courseId}`);
      setActiveCourse(detail);
      setTab('courses');
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  const toggleLessonDone = (lessonId: number) => {
    setCompletedLessons((prev) => {
      const next = prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
      localStorage.setItem('fablearn_completed_lessons', JSON.stringify(next));
      return next;
    });
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ message: string }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          machine_name: bMachine,
          booking_date: bDate,
          time_slot: bSlot,
          project_note: bNote,
        }),
      });
      showToast(res.message);
      setBNote('');
      setShowBookForm(false);
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const cancelBooking = async (id: number) => {
    try {
      await apiRequest(`/api/my/bookings/${id}`, { method: 'DELETE' });
      showToast('Réservation annulée.');
      await load();
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  const totalSpent =
    data.enrollments.reduce((acc, e) => acc + (e.amount_paid || 0), 0) +
    data.designPurchases.reduce((acc, d) => acc + (d.amount_paid || 0), 0);

  const totalLessonsCount = data.enrollments.reduce((acc, c) => acc + (c.lesson_count || 2), 0);
  const progressPct = totalLessonsCount > 0 ? Math.min(100, Math.round((completedLessons.length / totalLessonsCount) * 100)) : 0;

  const pageTitles: Record<StudentTab, string> = {
    overview: 'Tableau de bord',
    courses: 'Mes Formations',
    designs: 'Mes Designs',
    bookings: 'Mes Réservations',
    profile: 'Mon profil',
  };

  return (
    <section className="view admin-view-locked">
      <div className="admin-shell admin-shell-fixed">
        <aside className="admin-sidebar">
          <div className="admin-side-brand">
            <DualBrandLogos dark compact />
          </div>
          <nav className="admin-side-nav">
            <button type="button" className={`admin-side-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
              <span className="side-btn-left"><SidebarIcon name="overview" /><span>Tableau de bord</span></span>
            </button>
            <button type="button" className={`admin-side-btn ${tab === 'courses' ? 'active' : ''}`} onClick={() => setTab('courses')}>
              <span className="side-btn-left"><SidebarIcon name="courses" /><span>Mes Formations</span></span>
              {data.enrollments.length > 0 && <em className="side-badge">{data.enrollments.length}</em>}
            </button>
            <button type="button" className={`admin-side-btn ${tab === 'designs' ? 'active' : ''}`} onClick={() => setTab('designs')}>
              <span className="side-btn-left"><SidebarIcon name="designs" /><span>Mes Designs</span></span>
              {data.designPurchases.length > 0 && <em className="side-badge">{data.designPurchases.length}</em>}
            </button>
            <button type="button" className={`admin-side-btn ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>
              <span className="side-btn-left"><SidebarIcon name="bookings" /><span>Mes Réservations</span></span>
              {data.bookings.length > 0 && <em className="side-badge">{data.bookings.length}</em>}
            </button>
          </nav>
          <div className="admin-side-foot">
            <button type="button" className="side-vitrine-btn" onClick={() => setView('home')}>
              <SidebarIcon name="home" />
              <span>Retour à la vitrine</span>
            </button>
          </div>
        </aside>

        <div className="admin-main">
          <div className="admin-topbar refined-topbar">
            <div className="topbar-breadcrumb">
              <span className="topbar-root">Apprenant</span>
              <span className="topbar-sep">/</span>
              <h2 className="topbar-title">{pageTitles[tab]}</h2>
            </div>
            <div className="topbar-actions">
              <button
                type="button"
                className={`topbar-icon-btn ${loading ? 'is-spinning' : ''}`}
                onClick={load}
                disabled={loading}
                aria-label="Actualiser"
                title="Actualiser"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 4 23 10 17 10" />
                  <polyline points="1 20 1 14 7 14" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
              </button>
              <ProfileMenu onOpenProfile={() => setTab('profile')} />
            </div>
          </div>

          <div className="admin-content-body">
            {tab === 'profile' ? (
              <ProfileView />
            ) : loading && data.enrollments.length === 0 && data.designPurchases.length === 0 ? (
              <div className="admin-skeleton-grid">
                <div className="skeleton-box" /><div className="skeleton-box" /><div className="skeleton-box" /><div className="skeleton-box" />
              </div>
            ) : (
              <>
                {/* ==================== 1. TABLEAU DE BORD ==================== */}
                {tab === 'overview' && (
                  <div className="fade-up">
                    <div className="admin-kpi-grid">
                      <div className="admin-kpi-card accent-deep has-tooltip">
                        <span>Formations actives</span>
                        <strong>{data.enrollments.length}</strong>
                        <div className="hover-tooltip">{completedLessons.length} chapitre(s) terminé(s)</div>
                      </div>
                      <div className="admin-kpi-card has-tooltip">
                        <span>Designs acquis</span>
                        <strong>{data.designPurchases.length}</strong>
                        <div className="hover-tooltip">Téléchargement illimité</div>
                      </div>
                      <div className="admin-kpi-card has-tooltip">
                        <span>Créneaux machines</span>
                        <strong>{data.bookings.length}</strong>
                        <div className="hover-tooltip">FabLab UniPod-UASZ</div>
                      </div>
                      <div className="admin-kpi-card has-tooltip">
                        <span>Investissement</span>
                        <strong>{formatFcfa(totalSpent)}</strong>
                        <div className="hover-tooltip">Formations &amp; modèles</div>
                      </div>
                    </div>

                    <div className="admin-charts-asymmetric">
                      {/* REPRENDRE L'APPRENTISSAGE */}
                      <div className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                        <div className="chart-head" style={{ marginBottom: 0 }}>
                          <h3>Reprendre l&apos;apprentissage</h3>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setView('catalog')}>
                            Catalogue →
                          </button>
                        </div>
                        {data.enrollments.length === 0 ? (
                          <div>
                            <p style={{ color: 'var(--muted)', margin: '0 0 14px' }}>
                              Vous n&apos;avez pas encore démarré de formation.
                            </p>
                            <button type="button" className="btn btn-violet btn-sm" onClick={() => setView('catalog')}>
                              Découvrir les formations
                            </button>
                          </div>
                        ) : (
                          <div className="resume-course-card">
                            <CategoryVisual category={data.enrollments[0].category} />
                            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                              <div>
                                <span className="badge">{data.enrollments[0].level} · {data.enrollments[0].duration}</span>
                                <h4 style={{ margin: '8px 0 4px', fontSize: 16.5, color: '#063320' }}>{data.enrollments[0].title}</h4>
                              </div>
                              <div>
                                <button type="button" className="btn btn-violet btn-sm" onClick={() => openCourseReader(data.enrollments[0].id)}>
                                  Ouvrir les leçons →
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* ANNEAU DE PROGRESSION */}
                      <div className="panel chart-card">
                        <div className="chart-head"><h3>Ma progression</h3></div>
                        <div className="radial-gauge">
                          <svg viewBox="0 0 130 130" className="donut-svg-lg">
                            <circle cx="65" cy="65" r="50" fill="none" stroke="#eaf5ee" strokeWidth="14" />
                            <circle
                              cx="65" cy="65" r="50" fill="none" stroke="#138a55" strokeWidth="14"
                              strokeLinecap="round"
                              strokeDasharray={`${(progressPct / 100) * 314} 314`}
                              transform="rotate(-90 65 65)"
                            />
                            <text x="65" y="63" textAnchor="middle" fontSize="20" fontWeight="800" fill="#063320">{progressPct}%</text>
                            <text x="65" y="79" textAnchor="middle" fontSize="9.5" fill="#466356">Complété</text>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================== 2. MES FORMATIONS + LECTEUR ==================== */}
                {tab === 'courses' && (
                  <div className="fade-up" style={{ display: 'grid', gap: 20 }}>
                    {activeCourse && (
                      <div className="panel fade-up">
                        <div className="chart-head">
                          <div>
                            <span className="badge">{activeCourse.course.category}</span>
                            <h3 style={{ marginTop: 8 }}>{activeCourse.course.title}</h3>
                          </div>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-violet btn-sm"
                              onClick={async () => {
                                if (activeCourse.course.has_pdf) {
                                  try {
                                    await downloadProtectedFile(
                                      `/api/courses/${activeCourse.course.id}/pdf`,
                                      activeCourse.course.pdf_filename || 'support-cours.pdf'
                                    );
                                    showToast('Support PDF téléchargé.');
                                    return;
                                  } catch {
                                    // fallback
                                  }
                                }
                                downloadCoursePdf(activeCourse.course, activeCourse.lessons);
                                showToast('Guide PDF téléchargé.');
                              }}
                            >
                              ↓ Tutoriel PDF
                            </button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveCourse(null)}>
                              Fermer le lecteur
                            </button>
                          </div>
                        </div>
                        <div className="lesson-list">
                          {activeCourse.lessons.map((l) => {
                            const done = completedLessons.includes(l.id);
                            return (
                              <div key={l.id} className="lesson-item open">
                                <div className="lesson-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                                  <strong>{l.position}. {l.title}</strong>
                                  <button
                                    type="button"
                                    className={`btn btn-sm ${done ? 'btn-violet' : 'btn-outline'}`}
                                    onClick={() => toggleLessonDone(l.id)}
                                  >
                                    {done ? 'Terminé ✓' : 'Marquer terminé'}
                                  </button>
                                </div>
                                <div className="lesson-collapse">
                                  <div className="lesson-body">
                                    <p style={{ margin: '0 0 12px' }}>{l.content}</p>
                                    <VideoTutorialPlayer
                                      videoUrl={l.video_url}
                                      category={activeCourse.course.category}
                                      lessonTitle={l.title}
                                      lessonPosition={l.position}
                                    />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {data.enrollments.length === 0 ? (
                      <div className="panel">
                        <p style={{ color: 'var(--muted)', margin: '0 0 12px' }}>Aucune formation inscrite pour le moment.</p>
                        <button type="button" className="btn btn-violet btn-sm" onClick={() => setView('catalog')}>
                          Explorer le catalogue
                        </button>
                      </div>
                    ) : (
                      <div className="visual-courses-grid">
                        {data.enrollments.map((c) => (
                          <article key={c.enrollment_id} className="visual-course-card shein-card">
                            <div className="shein-media">
                              <CategoryVisual category={c.category} />
                              <div className="shein-overlay">
                                <span className="shein-meta-line">{c.level} · {c.duration}</span>
                                <p className="shein-summary">Réf : {c.payment_ref} · {c.payment_method}</p>
                                <div className="shein-actions">
                                  <button type="button" className="shein-btn-primary" onClick={() => openCourseReader(c.id)}>
                                    Suivre les leçons
                                  </button>
                                </div>
                              </div>
                            </div>
                            <div className="vcc-body vcc-minimal">
                              <h3>{c.title}</h3>
                              <span className="status-pill st-ok">Débloqué</span>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== 3. MES DESIGNS ==================== */}
                {tab === 'designs' && (
                  <div className="fade-up">
                    {data.designPurchases.length === 0 ? (
                      <div className="panel">
                        <p style={{ color: 'var(--muted)', margin: '0 0 12px' }}>Aucun design acquis pour le moment.</p>
                        <button type="button" className="btn btn-violet btn-sm" onClick={() => setView('designs')}>
                          Voir la boutique Designs
                        </button>
                      </div>
                    ) : (
                      <div className="visual-courses-grid">
                        {data.designPurchases.map((d) => (
                          <article key={d.purchase_id} className="etsy-card shein-card">
                            <div className="shein-media">
                              <div className="etsy-thumb" dangerouslySetInnerHTML={{ __html: d.svg_preview || '' }} />
                              <div className="shein-overlay">
                                <span className="shein-meta-line">{d.machine_type} · {d.file_format}</span>
                                <p className="shein-summary">{d.material} · {d.dimensions}</p>
                                <div className="shein-actions">
                                  <button
                                    type="button"
                                    className="shein-btn-primary"
                                    onClick={() => downloadProtectedFile(`/api/designs/${d.id}/download`, d.download_filename)}
                                  >
                                    Télécharger
                                  </button>
                                </div>
                              </div>
                            </div>
                            <div className="etsy-body vcc-minimal">
                              <h4 style={{ margin: 0 }}>{d.title}</h4>
                              <span className="badge">{d.file_format}</span>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== 4. MES RÉSERVATIONS ==================== */}
                {tab === 'bookings' && (
                  <div className="panel fade-up">
                    <div className="chart-head">
                      <h3>Mes créneaux machines ({data.bookings.length})</h3>
                      <button type="button" className="btn btn-violet btn-sm" onClick={() => setShowBookForm(!showBookForm)}>
                        {showBookForm ? 'Fermer' : '+ Réserver un créneau'}
                      </button>
                    </div>

                    {showBookForm && (
                      <form className="inline-admin-form" onSubmit={handleBook}>
                        <select value={bMachine} onChange={(e) => setBMachine(e.target.value)}>
                          {MACHINES.map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                        <input type="date" required value={bDate} onChange={(e) => setBDate(e.target.value)} />
                        <select value={bSlot} onChange={(e) => setBSlot(e.target.value)}>
                          <option>09:00 - 11:00</option>
                          <option>11:00 - 13:00</option>
                          <option>14:00 - 16:00</option>
                          <option>16:00 - 18:00</option>
                        </select>
                        <input placeholder="Note projet" value={bNote} onChange={(e) => setBNote(e.target.value)} />
                        <button type="submit" className="btn btn-violet btn-sm">Confirmer</button>
                      </form>
                    )}

                    {data.bookings.length === 0 ? (
                      <p style={{ color: 'var(--muted)', margin: 0 }}>Aucune réservation planifiée.</p>
                    ) : (
                      <div className="admin-table-wrap">
                        <table className="admin-table">
                          <thead><tr><th>Machine</th><th>Date</th><th>Créneau</th><th>Projet</th><th>Action</th></tr></thead>
                          <tbody>
                            {data.bookings.map((b) => (
                              <tr key={b.id}>
                                <td><strong>{b.machine_name}</strong></td>
                                <td>{b.booking_date}</td>
                                <td><span className="badge">{b.time_slot}</span></td>
                                <td>{b.project_note || '—'}</td>
                                <td>
                                  <button type="button" className="btn btn-danger btn-sm" onClick={() => cancelBooking(b.id)}>
                                    Annuler
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
