import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa, uploadProtectedFile } from '../api/client';
import { CategoryVisual, DualBrandLogos, SidebarIcon } from '../components/Icons';
import { ProfileMenu } from '../components/ProfileMenu';
import { ProfileView } from '../components/ProfileView';
import { useApp } from '../context/AppContext';

type TrainerTab = 'overview' | 'courses' | 'designs' | 'services' | 'sales' | 'profile';

interface DraftLesson {
  title: string;
  content: string;
  video_url: string;
  is_free_preview: boolean;
}

export const TrainerDashboard: React.FC = () => {
  const { setView, showToast } = useApp();
  const [tab, setTabState] = useState<TrainerTab>(
    () => (localStorage.getItem('fablearn_trainer_tab') as TrainerTab) || 'overview'
  );
  const setTab = (next: TrainerTab) => {
    setTabState(next);
    localStorage.setItem('fablearn_trainer_tab', next);
  };

  const [loading, setLoading] = useState(true);
  const [dash, setDash] = useState<any>(null);
  const [hoveredDonut, setHoveredDonut] = useState<'courses' | 'designs' | null>(null);
  const [salesFilter, setSalesFilter] = useState<'all' | 'Formation' | 'Design'>('all');

  // Collapsible creation / edit panels
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [showNewDesign, setShowNewDesign] = useState(false);
  const [editingDesignId, setEditingDesignId] = useState<number | null>(null);
  const [showNewService, setShowNewService] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);

  // Course form
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCat, setCourseCat] = useState('Impression 3D');
  const [courseLevel, setCourseLevel] = useState('Débutant');
  const [courseDuration, setCourseDuration] = useState('2h 00');
  const [coursePrice, setCoursePrice] = useState(1500);
  const [courseSummary, setCourseSummary] = useState('');
  const [coursePdfFile, setCoursePdfFile] = useState<File | null>(null);
  const [lessons, setLessons] = useState<DraftLesson[]>([
    { title: 'Introduction & prise en main', content: '', video_url: '', is_free_preview: true },
  ]);

  // Design form
  const [dTitle, setDTitle] = useState('');
  const [dMachine, setDMachine] = useState('Découpe Laser');
  const [dFormat, setDFormat] = useState('SVG / DXF');
  const [dMaterial, setDMaterial] = useState('Contreplaqué 3 mm');
  const [dDimensions, setDDimensions] = useState('150 x 100 x 60 mm');
  const [dPrice, setDPrice] = useState(500);
  const [dSummary, setDSummary] = useState('');
  const [dFilename, setDFilename] = useState('modele-unipod.svg');
  const [designFile, setDesignFile] = useState<File | null>(null);

  // Service form
  const [svcTitle, setSvcTitle] = useState('');
  const [svcCat, setSvcCat] = useState('Prestation FabLab');
  const [svcDelay, setSvcDelay] = useState('48h');
  const [svcPrice, setSvcPrice] = useState(5000);
  const [svcDesc, setSvcDesc] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/trainer/dashboard');
      setDash(res);
    } catch (e: any) {
      showToast(e.message, 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startEditCourse = (c: any) => {
    setEditingCourseId(c.id);
    setCourseTitle(c.title || '');
    setCourseCat(c.category || 'Impression 3D');
    setCourseLevel(c.level || 'Débutant');
    setCourseDuration(c.duration || '2h 00');
    setCoursePrice(c.price || 0);
    setCourseSummary(c.summary || '');
    setShowNewCourse(true);
  };

  const handlePublishCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let savedCourseId = editingCourseId;
      if (editingCourseId) {
        await apiRequest(`/api/courses/${editingCourseId}`, {
          method: 'PUT',
          body: JSON.stringify({
            title: courseTitle,
            category: courseCat,
            level: courseLevel,
            duration: courseDuration,
            price: coursePrice,
            summary: courseSummary,
            description: courseSummary,
          }),
        });
      } else {
        const created = await apiRequest<{ id: number }>('/api/courses', {
          method: 'POST',
          body: JSON.stringify({
            title: courseTitle,
            category: courseCat,
            level: courseLevel,
            duration: courseDuration,
            price: coursePrice,
            summary: courseSummary,
            description: courseSummary,
            lessons: lessons.map((l) => ({
              title: l.title || 'Chapitre',
              content: l.content || courseSummary,
              video_url: l.video_url.trim(),
              is_free_preview: l.is_free_preview,
            })),
          }),
        });
        savedCourseId = created.id;
      }
      if (coursePdfFile && savedCourseId) {
        await uploadProtectedFile(`/api/courses/${savedCourseId}/pdf`, coursePdfFile);
      }
      showToast(editingCourseId ? 'Formation mise à jour.' : 'Formation publiée avec succès.');
      setEditingCourseId(null);
      setCourseTitle('');
      setCourseSummary('');
      setCoursePdfFile(null);
      setLessons([{ title: 'Introduction & prise en main', content: '', video_url: '', is_free_preview: true }]);
      setShowNewCourse(false);
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const handleDeleteCourse = async (id: number) => {
    try {
      await apiRequest(`/api/courses/${id}`, { method: 'DELETE' });
      showToast('Formation supprimée.');
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const startEditDesign = (d: any) => {
    setEditingDesignId(d.id);
    setDTitle(d.title || '');
    setDMachine(d.machine_type || 'Découpe Laser');
    setDFormat(d.file_format || 'SVG / DXF');
    setDMaterial(d.material || 'Contreplaqué 3 mm');
    setDDimensions(d.dimensions || '150 x 100 x 60 mm');
    setDPrice(d.price || 0);
    setDSummary(d.summary || '');
    setDFilename(d.download_filename || 'modele-unipod.svg');
    setShowNewDesign(true);
  };

  const handlePublishDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: dTitle,
        machine_type: dMachine,
        file_format: dFormat,
        material: dMaterial,
        dimensions: dDimensions,
        price: dPrice,
        summary: dSummary,
        download_filename: dFilename,
      };
      let savedDesignId = editingDesignId;
      if (editingDesignId) {
        await apiRequest(`/api/designs/${editingDesignId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        const created = await apiRequest<{ id: number }>('/api/designs', { method: 'POST', body: JSON.stringify(payload) });
        savedDesignId = created.id;
      }
      if (designFile && savedDesignId) {
        await uploadProtectedFile(`/api/designs/${savedDesignId}/file`, designFile);
      }
      showToast(editingDesignId ? 'Design mis à jour.' : 'Design publié dans la boutique.');
      setEditingDesignId(null);
      setDTitle('');
      setDSummary('');
      setDesignFile(null);
      setShowNewDesign(false);
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const handleDeleteDesign = async (id: number) => {
    try {
      await apiRequest(`/api/designs/${id}`, { method: 'DELETE' });
      showToast('Design supprimé.');
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const startEditService = (s: any) => {
    setEditingServiceId(s.id);
    setSvcTitle(s.title || '');
    setSvcCat(s.category || 'Prestation FabLab');
    setSvcDelay(s.delay_text || '48h');
    setSvcPrice(s.price || 0);
    setSvcDesc(s.description || '');
    setShowNewService(true);
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: svcTitle,
        category: svcCat,
        delay_text: svcDelay,
        price: svcPrice,
        description: svcDesc,
      };
      if (editingServiceId) {
        await apiRequest(`/api/trainer/services/${editingServiceId}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Prestation mise à jour.');
      } else {
        await apiRequest('/api/trainer/services', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Prestation ajoutée.');
      }
      setEditingServiceId(null);
      setSvcTitle('');
      setSvcDesc('');
      setShowNewService(false);
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const handleToggleService = async (id: number) => {
    try {
      await apiRequest(`/api/trainer/services/${id}/toggle`, { method: 'PATCH' });
      showToast('Statut mis à jour.');
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const handleDeleteService = async (id: number) => {
    try {
      await apiRequest(`/api/trainer/services/${id}`, { method: 'DELETE' });
      showToast('Prestation supprimée.');
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const pageTitles: Record<TrainerTab, string> = {
    overview: "Vue d'ensemble",
    courses: 'Mes Formations',
    designs: 'Mes Designs',
    services: 'Services & Prestations',
    sales: 'Ventes & Revenus',
    profile: 'Mon profil',
  };

  // Analytics calculations
  const courseRev = dash?.totals?.course_revenue || 0;
  const designRev = dash?.totals?.design_revenue || 0;
  const totalRev = Math.max(1, courseRev + designRev);
  const coursePct = Math.round((courseRev / totalRev) * 100);
  const designPct = 100 - coursePct;

  const perfItems = [
    ...(dash?.courses || []).map((c: any) => ({
      id: `c-${c.id}`,
      label: c.title.split(':')[0].trim().slice(0, 14),
      revenue: c.revenue || 0,
      sales: c.sales_count || 0,
    })),
    ...(dash?.designs || []).map((d: any) => ({
      id: `d-${d.id}`,
      label: d.title.split('(')[0].trim().slice(0, 14),
      revenue: d.revenue || 0,
      sales: d.sales_count || 0,
    })),
  ]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);
  const maxPerfRev = Math.max(500, ...perfItems.map((x) => x.revenue));

  const filteredSales = (dash?.sales || []).filter(
    (s: any) => salesFilter === 'all' || s.kind === salesFilter
  );

  return (
    <section className="view admin-view-locked">
      <div className="admin-shell admin-shell-fixed">
        <aside className="admin-sidebar">
          <div className="admin-side-brand">
            <DualBrandLogos dark compact />
          </div>
          <nav className="admin-side-nav">
            <button type="button" className={`admin-side-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
              <span className="side-btn-left"><SidebarIcon name="overview" /><span>Vue d&apos;ensemble</span></span>
            </button>
            <button type="button" className={`admin-side-btn ${tab === 'courses' ? 'active' : ''}`} onClick={() => setTab('courses')}>
              <span className="side-btn-left"><SidebarIcon name="courses" /><span>Mes Formations</span></span>
              {dash?.courses && <em className="side-badge">{dash.courses.length}</em>}
            </button>
            <button type="button" className={`admin-side-btn ${tab === 'designs' ? 'active' : ''}`} onClick={() => setTab('designs')}>
              <span className="side-btn-left"><SidebarIcon name="designs" /><span>Mes Designs</span></span>
              {dash?.designs && <em className="side-badge">{dash.designs.length}</em>}
            </button>
            <button type="button" className={`admin-side-btn ${tab === 'services' ? 'active' : ''}`} onClick={() => setTab('services')}>
              <span className="side-btn-left"><SidebarIcon name="services" /><span>Services</span></span>
              {dash?.services && <em className="side-badge">{dash.services.length}</em>}
            </button>
            <button type="button" className={`admin-side-btn ${tab === 'sales' ? 'active' : ''}`} onClick={() => setTab('sales')}>
              <span className="side-btn-left"><SidebarIcon name="sales" /><span>Ventes &amp; Revenus</span></span>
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
              <span className="topbar-root">Formateur</span>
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
            ) : loading && !dash ? (
              <div className="admin-skeleton-grid">
                <div className="skeleton-box" /><div className="skeleton-box" /><div className="skeleton-box" /><div className="skeleton-box" />
              </div>
            ) : dash && (
              <>
                {/* ==================== 1. VUE D'ENSEMBLE FORMATEUR ==================== */}
                {tab === 'overview' && (
                  <div className="fade-up">
                    <div className="admin-kpi-grid">
                      <div className="admin-kpi-card accent-deep has-tooltip">
                        <span>Revenus totaux</span>
                        <strong>{formatFcfa(dash.totals.total_revenue)}</strong>
                        <div className="hover-tooltip">{dash.totals.total_sales} vente(s) au total</div>
                      </div>
                      <div className="admin-kpi-card has-tooltip">
                        <span>Formations</span>
                        <strong>{dash.courses.length}</strong>
                        <div className="hover-tooltip">{formatFcfa(courseRev)} générés</div>
                      </div>
                      <div className="admin-kpi-card has-tooltip">
                        <span>Designs</span>
                        <strong>{dash.designs.length}</strong>
                        <div className="hover-tooltip">{formatFcfa(designRev)} générés</div>
                      </div>
                      <div className="admin-kpi-card has-tooltip">
                        <span>Services actifs</span>
                        <strong>{dash.services.filter((s: any) => s.active).length}</strong>
                        <div className="hover-tooltip">{dash.services.length} prestation(s) au catalogue</div>
                      </div>
                    </div>

                    <div className="admin-charts-asymmetric">
                      <div className="panel chart-card">
                        <div className="chart-head">
                          <h3>Top contenus par revenus</h3>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button type="button" className="btn btn-violet btn-sm" onClick={() => { setTab('courses'); setShowNewCourse(true); }}>
                              + Formation
                            </button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setTab('designs'); setShowNewDesign(true); }}>
                              + Design
                            </button>
                          </div>
                        </div>
                        <div className="vbar-chart vbar-interactive">
                          <div className="vbar-grid-lines" aria-hidden="true"><span /><span /><span /><span /></div>
                          <div className="vbar-columns">
                            {perfItems.map((item, idx) => {
                              const heightPct = Math.max(12, Math.round((item.revenue / maxPerfRev) * 100));
                              return (
                                <div key={item.id} className="vbar-col vbar-hover-col">
                                  <div className="vbar-tooltip">
                                    <strong>{formatFcfa(item.revenue)}</strong>
                                    <span>{item.sales} vente(s)</span>
                                  </div>
                                  <div className="vbar-track">
                                    <div className={`vbar-bar ${idx % 2 === 0 ? 'vbar-deep' : 'vbar-emerald'}`} style={{ height: `${heightPct}%` }} />
                                  </div>
                                  <span className="vbar-label">{item.label}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="panel chart-card">
                        <div className="chart-head"><h3>Répartition de mes revenus</h3></div>
                        <div className="donut-vertical">
                          <svg viewBox="0 0 140 140" className="donut-svg-lg">
                            <circle cx="70" cy="70" r="52" fill="none" stroke="#eaf5ee" strokeWidth="16" />
                            <circle
                              cx="70" cy="70" r="52" fill="none" stroke="#09402b"
                              strokeWidth={hoveredDonut === 'courses' ? 19 : 16}
                              strokeLinecap="round"
                              strokeDasharray={`${(coursePct / 100) * 326.7} 326.7`}
                              transform="rotate(-90 70 70)"
                              style={{ cursor: 'pointer', transition: 'stroke-width 0.2s ease' }}
                              onMouseEnter={() => setHoveredDonut('courses')}
                              onMouseLeave={() => setHoveredDonut(null)}
                            />
                            <circle
                              cx="70" cy="70" r="52" fill="none" stroke="#7cc22e"
                              strokeWidth={hoveredDonut === 'designs' ? 19 : 16}
                              strokeLinecap="round"
                              strokeDasharray={`${(designPct / 100) * 326.7} 326.7`}
                              strokeDashoffset={`${-(coursePct / 100) * 326.7}`}
                              transform="rotate(-90 70 70)"
                              style={{ cursor: 'pointer', transition: 'stroke-width 0.2s ease' }}
                              onMouseEnter={() => setHoveredDonut('designs')}
                              onMouseLeave={() => setHoveredDonut(null)}
                            />
                            <text x="70" y="66" textAnchor="middle" fontSize="17" fontWeight="800" fill="#063320">
                              {hoveredDonut === 'designs' ? `${designPct}%` : `${coursePct}%`}
                            </text>
                            <text x="70" y="83" textAnchor="middle" fontSize="9.5" fill="#466356">
                              {hoveredDonut === 'designs' ? formatFcfa(designRev) : hoveredDonut === 'courses' ? formatFcfa(courseRev) : 'Formations'}
                            </text>
                          </svg>
                          <div className="donut-pills">
                            <div className={`donut-pill ${hoveredDonut === 'courses' ? 'donut-pill-active' : ''}`} onMouseEnter={() => setHoveredDonut('courses')} onMouseLeave={() => setHoveredDonut(null)}>
                              <span className="dot dot-deep" /><span>Formations</span>
                            </div>
                            <div className={`donut-pill ${hoveredDonut === 'designs' ? 'donut-pill-active' : ''}`} onMouseEnter={() => setHoveredDonut('designs')} onMouseLeave={() => setHoveredDonut(null)}>
                              <span className="dot dot-leaf" /><span>Designs</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="panel">
                      <div className="chart-head">
                        <h3>Dernières ventes</h3>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('sales')}>Tout voir →</button>
                      </div>
                      {dash.sales.slice(0, 4).map((s: any, i: number) => (
                        <div key={i} className="activity-row">
                          <div>
                            <strong>{s.item_title}</strong>
                            <small>{s.kind} · {s.buyer_name} · {s.payment_method}</small>
                          </div>
                          <strong style={{ color: '#09402b' }}>{formatFcfa(s.amount_paid)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ==================== 2. MES FORMATIONS ==================== */}
                {tab === 'courses' && (
                  <div className="fade-up" style={{ display: 'grid', gap: 18 }}>
                    <div className="chart-head" style={{ marginBottom: 0 }}>
                      <h3>Catalogue de mes formations ({dash.courses.length})</h3>
                      <button type="button" className="btn btn-violet btn-sm" onClick={() => { setEditingCourseId(null); setShowNewCourse(!showNewCourse); }}>
                        {showNewCourse ? 'Fermer le formulaire' : '+ Nouvelle formation'}
                      </button>
                    </div>

                    {showNewCourse && (
                      <div className="panel fade-up">
                        <h3 style={{ marginTop: 0 }}>{editingCourseId ? 'Modifier la formation' : 'Publier une formation'}</h3>
                        <form className="form-stack" onSubmit={handlePublishCourse}>
                          <div className="form-row">
                            <label>Titre *<input type="text" required value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="Ex: Maîtriser la découpe laser" /></label>
                            <label>Catégorie
                              <select value={courseCat} onChange={(e) => setCourseCat(e.target.value)}>
                                <option>Impression 3D</option>
                                <option>Découpe Laser</option>
                                <option>Fraiseuse CNC</option>
                                <option>Électronique</option>
                                <option>Conception &amp; Modélisation</option>
                              </select>
                            </label>
                          </div>
                          <div className="form-row-3">
                            <label>Niveau
                              <select value={courseLevel} onChange={(e) => setCourseLevel(e.target.value)}>
                                <option>Débutant</option><option>Intermédiaire</option><option>Avancé</option>
                              </select>
                            </label>
                            <label>Durée<input type="text" value={courseDuration} onChange={(e) => setCourseDuration(e.target.value)} /></label>
                            <label>Tarif (FCFA)<input type="number" min={0} value={coursePrice} onChange={(e) => setCoursePrice(Number(e.target.value))} /></label>
                          </div>
                          <label>Résumé *<textarea rows={2} required value={courseSummary} onChange={(e) => setCourseSummary(e.target.value)} /></label>

                          <label className="file-upload-field">
                            <span>Support PDF du cours (optionnel · max 10 Mo)</span>
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              onChange={(e) => setCoursePdfFile(e.target.files?.[0] || null)}
                            />
                            {coursePdfFile && <small>Fichier sélectionné : {coursePdfFile.name}</small>}
                          </label>

                          <div style={{ background: '#f4faf6', padding: 14, borderRadius: 10, border: '1px solid #d7e6de' }}>
                            <div className="chart-head" style={{ marginBottom: 10 }}>
                              <strong style={{ fontSize: 13.5, color: '#063320' }}>Chapitres / Leçons ({lessons.length})</strong>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => setLessons([...lessons, { title: `Leçon ${lessons.length + 1}`, content: '', video_url: '', is_free_preview: false }])}
                              >
                                + Ajouter une leçon
                              </button>
                            </div>
                            {lessons.map((l, idx) => (
                              <div key={idx} style={{ display: 'grid', gap: 8, padding: '10px 0', borderTop: idx > 0 ? '1px solid #dcebe2' : 'none' }}>
                                <div className="form-row">
                                  <input
                                    type="text"
                                    required
                                    placeholder={`Titre leçon ${idx + 1}`}
                                    value={l.title}
                                    onChange={(e) => setLessons(lessons.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))}
                                  />
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0, fontSize: 12.5 }}>
                                      <input
                                        type="checkbox"
                                        checked={l.is_free_preview}
                                        onChange={(e) => setLessons(lessons.map((x, i) => (i === idx ? { ...x, is_free_preview: e.target.checked } : x)))}
                                      />
                                      Aperçu libre
                                    </label>
                                    {lessons.length > 1 && (
                                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setLessons(lessons.filter((_, i) => i !== idx))}>
                                        Retirer
                                      </button>
                                    )}
                                  </div>
                                </div>
                                <input
                                  type="url"
                                  placeholder="Lien vidéo YouTube ou MP4 (optionnel, ex: https://youtu.be/...)"
                                  value={l.video_url}
                                  onChange={(e) => setLessons(lessons.map((x, i) => (i === idx ? { ...x, video_url: e.target.value } : x)))}
                                />
                                <textarea
                                  rows={2}
                                  placeholder="Contenu pédagogique du chapitre..."
                                  value={l.content}
                                  onChange={(e) => setLessons(lessons.map((x, i) => (i === idx ? { ...x, content: e.target.value } : x)))}
                                />
                              </div>
                            ))}
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            {editingCourseId && (
                              <button type="button" className="btn btn-outline" onClick={() => { setEditingCourseId(null); setShowNewCourse(false); }}>
                                Annuler
                              </button>
                            )}
                            <button type="submit" className="btn btn-violet">
                              {editingCourseId ? 'Enregistrer les modifications' : 'Publier la formation'}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    <div className="visual-courses-grid">
                      {dash.courses.map((c: any) => (
                        <article key={c.id} className="visual-course-card shein-card">
                          <div className="shein-media">
                            <CategoryVisual category={c.category} />
                            <div className="shein-overlay">
                              <span className="shein-meta-line">{c.level} · {c.duration} · {c.sales_count} vente(s)</span>
                              <p className="shein-summary">Revenu généré : {formatFcfa(c.revenue)}</p>
                              <div className="shein-actions">
                                <button type="button" className="shein-btn-primary" onClick={() => startEditCourse(c)}>
                                  Modifier
                                </button>
                                <button type="button" className="shein-btn-ghost" onClick={() => handleDeleteCourse(c.id)}>
                                  Supprimer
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
                )}

                {/* ==================== 3. MES DESIGNS ==================== */}
                {tab === 'designs' && (
                  <div className="fade-up" style={{ display: 'grid', gap: 18 }}>
                    <div className="chart-head" style={{ marginBottom: 0 }}>
                      <h3>Mes modèles numériques ({dash.designs.length})</h3>
                      <button type="button" className="btn btn-violet btn-sm" onClick={() => { setEditingDesignId(null); setShowNewDesign(!showNewDesign); }}>
                        {showNewDesign ? 'Fermer le formulaire' : '+ Publier un design'}
                      </button>
                    </div>

                    {showNewDesign && (
                      <div className="panel fade-up">
                        <h3 style={{ marginTop: 0 }}>{editingDesignId ? 'Modifier le design' : 'Publier un nouveau modèle'}</h3>
                        <form className="form-stack" onSubmit={handlePublishDesign}>
                          <div className="form-row">
                            <label>Titre *<input type="text" required value={dTitle} onChange={(e) => setDTitle(e.target.value)} placeholder="Ex: Boîtier capteur IoT" /></label>
                            <label>Machine
                              <select value={dMachine} onChange={(e) => setDMachine(e.target.value)}>
                                <option>Découpe Laser</option><option>Impression 3D</option><option>Fraiseuse CNC</option>
                              </select>
                            </label>
                          </div>
                          <div className="form-row-3">
                            <label>Format<input type="text" value={dFormat} onChange={(e) => setDFormat(e.target.value)} /></label>
                            <label>Matériau<input type="text" value={dMaterial} onChange={(e) => setDMaterial(e.target.value)} /></label>
                            <label>Prix (FCFA)<input type="number" min={0} value={dPrice} onChange={(e) => setDPrice(Number(e.target.value))} /></label>
                          </div>
                          <div className="form-row">
                            <label>Dimensions<input type="text" value={dDimensions} onChange={(e) => setDDimensions(e.target.value)} /></label>
                            <label>Nom du fichier<input type="text" value={dFilename} onChange={(e) => setDFilename(e.target.value)} /></label>
                          </div>
                          <label>Description *<textarea rows={2} required value={dSummary} onChange={(e) => setDSummary(e.target.value)} /></label>
                          <label className="file-upload-field">
                            <span>Fichier de fabrication (.svg, .dxf, .stl, .nc, .gcode, .step, .zip · max 10 Mo)</span>
                            <input
                              type="file"
                              accept=".svg,.dxf,.stl,.nc,.gcode,.obj,.3mf,.step,.stp,.zip"
                              onChange={(e) => {
                                const f = e.target.files?.[0] || null;
                                setDesignFile(f);
                                if (f) setDFilename(f.name);
                              }}
                            />
                            {designFile && <small>Fichier prêt à l&apos;envoi : {designFile.name}</small>}
                          </label>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            {editingDesignId && (
                              <button type="button" className="btn btn-outline" onClick={() => { setEditingDesignId(null); setShowNewDesign(false); }}>
                                Annuler
                              </button>
                            )}
                            <button type="submit" className="btn btn-violet">
                              {editingDesignId ? 'Enregistrer les modifications' : 'Publier le design'}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    <div className="visual-courses-grid">
                      {dash.designs.map((d: any) => (
                        <article key={d.id} className="visual-course-card shein-card">
                          <div className="shein-media">
                            <CategoryVisual category={d.machine_type} />
                            <div className="shein-overlay">
                              <span className="shein-meta-line">{d.file_format} · {d.sales_count} vente(s)</span>
                              <p className="shein-summary">Revenu généré : {formatFcfa(d.revenue)}</p>
                              <div className="shein-actions">
                                <button type="button" className="shein-btn-primary" onClick={() => startEditDesign(d)}>
                                  Modifier
                                </button>
                                <button type="button" className="shein-btn-ghost" onClick={() => handleDeleteDesign(d.id)}>
                                  Supprimer
                                </button>
                              </div>
                            </div>
                          </div>
                          <div className="vcc-body vcc-minimal">
                            <h3>{d.title}</h3>
                            <strong className="vcc-price">{formatFcfa(d.price)}</strong>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {/* ==================== 4. SERVICES & PRESTATIONS ==================== */}
                {tab === 'services' && (
                  <div className="panel fade-up">
                    <div className="chart-head">
                      <h3>Mes prestations ({dash.services.length})</h3>
                      <button type="button" className="btn btn-violet btn-sm" onClick={() => { setEditingServiceId(null); setShowNewService(!showNewService); }}>
                        {showNewService ? 'Fermer' : '+ Nouvelle prestation'}
                      </button>
                    </div>

                    {showNewService && (
                      <form className="inline-admin-form" onSubmit={handleAddService}>
                        <input required placeholder="Titre prestation" value={svcTitle} onChange={(e) => setSvcTitle(e.target.value)} />
                        <input placeholder="Catégorie" value={svcCat} onChange={(e) => setSvcCat(e.target.value)} />
                        <input placeholder="Délai (ex: 48h)" value={svcDelay} onChange={(e) => setSvcDelay(e.target.value)} />
                        <input type="number" min={0} placeholder="Tarif FCFA" value={svcPrice} onChange={(e) => setSvcPrice(Number(e.target.value))} />
                        <input required placeholder="Description courte" value={svcDesc} onChange={(e) => setSvcDesc(e.target.value)} />
                        <button type="submit" className="btn btn-violet btn-sm">Enregistrer</button>
                      </form>
                    )}

                    <div className="services-clean-grid">
                      {dash.services.map((s: any) => (
                        <article key={s.id} className="service-clean-card">
                          <div className="service-clean-top">
                            <span className={`status-pill ${s.active ? 'st-ok' : 'st-warn'}`}>
                              {s.active ? 'Actif' : 'En pause'}
                            </span>
                            <strong className="vcc-price">{formatFcfa(s.price)}</strong>
                          </div>
                          <h4>{s.title}</h4>
                          <div className="service-hover-drawer">
                            <p>{s.description}</p>
                            <span className="service-delay">{s.category} · Délai : {s.delay_text}</span>
                            <div className="service-hover-actions">
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => startEditService(s)}>
                                Modifier
                              </button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggleService(s.id)}>
                                {s.active ? 'Pause' : 'Activer'}
                              </button>
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteService(s.id)}>
                                Supprimer
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {/* ==================== 5. VENTES & REVENUS ==================== */}
                {tab === 'sales' && (
                  <div className="panel fade-up">
                    <div className="chart-head">
                      <h3>Journal des ventes ({filteredSales.length})</h3>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {(['all', 'Formation', 'Design'] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            className={`pill-btn ${salesFilter === f ? 'active' : ''}`}
                            onClick={() => setSalesFilter(f)}
                          >
                            {f === 'all' ? 'Tout' : `${f}s`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr><th>Type</th><th>Contenu</th><th>Acheteur</th><th>Paiement</th><th>Référence</th><th>Montant</th></tr>
                        </thead>
                        <tbody>
                          {filteredSales.map((s: any, i: number) => (
                            <tr key={i}>
                              <td><span className="badge">{s.kind}</span></td>
                              <td><strong>{s.item_title}</strong></td>
                              <td>{s.buyer_name}</td>
                              <td>{s.payment_method}</td>
                              <td><code>{s.payment_ref}</code></td>
                              <td><strong>{formatFcfa(s.amount_paid)}</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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
