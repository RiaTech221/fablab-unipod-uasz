import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { DualBrandLogos, SidebarIcon } from '../components/Icons';
import { ProfileMenu } from '../components/ProfileMenu';
import { ProfileView } from '../components/ProfileView';
import { useApp } from '../context/AppContext';

export const TrainerDashboard: React.FC = () => {
  const { user, setView, logout, showToast } = useApp();
  const [tab, setTabState] = useState<'overview' | 'courses' | 'designs' | 'services' | 'sales' | 'profile'>(
    () => (localStorage.getItem('fablearn_trainer_tab') as any) || 'overview'
  );
  const setTab = (next: 'overview' | 'courses' | 'designs' | 'services' | 'sales' | 'profile') => {
    setTabState(next);
    localStorage.setItem('fablearn_trainer_tab', next);
  };
  const [dash, setDash] = useState<any>(null);

  const [courseTitle, setCourseTitle] = useState('');
  const [courseCat, setCourseCat] = useState('Impression 3D');
  const [coursePrice, setCoursePrice] = useState(1500);
  const [courseSummary, setCourseSummary] = useState('');
  const [lessonTitle, setLessonTitle] = useState('Introduction & sécurité');
  const [lessonContent, setLessonContent] = useState('');

  const [svcTitle, setSvcTitle] = useState('');
  const [svcPrice, setSvcPrice] = useState(5000);
  const [svcDesc, setSvcDesc] = useState('');

  const load = async () => {
    try {
      const res = await apiRequest('/api/trainer/dashboard');
      setDash(res);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePublishCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/courses', {
        method: 'POST',
        body: JSON.stringify({
          title: courseTitle,
          category: courseCat,
          price: coursePrice,
          summary: courseSummary,
          description: courseSummary,
          lessons: [{ title: lessonTitle, content: lessonContent || courseSummary, is_free_preview: true }],
        }),
      });
      showToast('Formation publiée !');
      setCourseTitle('');
      setCourseSummary('');
      setLessonContent('');
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/trainer/services', {
        method: 'POST',
        body: JSON.stringify({ title: svcTitle, price: svcPrice, description: svcDesc }),
      });
      showToast('Prestation ajoutée !');
      setSvcTitle('');
      setSvcDesc('');
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  return (
    <section className="view admin-view-locked">
      <div className="admin-shell admin-shell-fixed">
        <aside className="admin-sidebar">
          <div className="admin-side-brand">
            <DualBrandLogos dark compact />
          </div>
          <nav className="admin-side-nav">
            <button type="button" className={`admin-side-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}><span className="side-btn-left"><SidebarIcon name="overview" /><span>Vue d&apos;ensemble</span></span></button>
            <button type="button" className={`admin-side-btn ${tab === 'courses' ? 'active' : ''}`} onClick={() => setTab('courses')}><span className="side-btn-left"><SidebarIcon name="courses" /><span>Mes Formations</span></span></button>
            <button type="button" className={`admin-side-btn ${tab === 'designs' ? 'active' : ''}`} onClick={() => setTab('designs')}><span className="side-btn-left"><SidebarIcon name="designs" /><span>Mes Designs</span></span></button>
            <button type="button" className={`admin-side-btn ${tab === 'services' ? 'active' : ''}`} onClick={() => setTab('services')}><span className="side-btn-left"><SidebarIcon name="services" /><span>Services</span></span></button>
            <button type="button" className={`admin-side-btn ${tab === 'sales' ? 'active' : ''}`} onClick={() => setTab('sales')}><span className="side-btn-left"><SidebarIcon name="sales" /><span>Ventes &amp; Revenus</span></span></button>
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
              <h2 className="topbar-title">{tab === 'profile' ? 'Mon profil' : 'Espace Formateur'}</h2>
            </div>
            <div className="topbar-actions">
              <ProfileMenu onOpenProfile={() => setTab('profile')} />
            </div>
          </div>
          <div className="admin-content-body">

          {tab === 'profile' && <ProfileView />}

          {tab !== 'profile' && dash && (
            <>
              <div className="kpi-row">
                <div className="kpi-card"><span>Revenus totaux</span><strong>{formatFcfa(dash.totals.total_revenue)}</strong></div>
                <div className="kpi-card"><span>Ventes totales</span><strong>{dash.totals.total_sales}</strong></div>
                <div className="kpi-card"><span>Formations publiées</span><strong>{dash.courses.length}</strong></div>
                <div className="kpi-card"><span>Designs publiés</span><strong>{dash.designs.length}</strong></div>
              </div>

              {(tab === 'overview' || tab === 'courses') && (
                <div className="panel" style={{ marginBottom: 18 }}>
                  <h3>Publier une nouvelle formation</h3>
                  <form className="form-stack" onSubmit={handlePublishCourse}>
                    <div className="form-row">
                      <label>Titre *<input type="text" required value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} /></label>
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
                    <div className="form-row">
                      <label>Prix (FCFA)<input type="number" value={coursePrice} onChange={(e) => setCoursePrice(Number(e.target.value))} /></label>
                      <label>Titre 1re leçon<input type="text" value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} /></label>
                    </div>
                    <label>Résumé *<textarea rows={2} required value={courseSummary} onChange={(e) => setCourseSummary(e.target.value)} /></label>
                    <label>Contenu 1re leçon<textarea rows={2} value={lessonContent} onChange={(e) => setLessonContent(e.target.value)} /></label>
                    <button type="submit" className="btn btn-violet btn-sm">Publier la formation</button>
                  </form>
                </div>
              )}

              {(tab === 'overview' || tab === 'services') && (
                <div className="panel" style={{ marginBottom: 18 }}>
                  <h3>🛠️ Services &amp; Prestations ({dash.services.length})</h3>
                  {dash.services.map((s: any) => (
                    <div key={s.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <strong>{s.title}</strong> <span className="badge">{s.active ? 'Actif' : 'Inactif'}</span>
                        <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{s.description}</div>
                      </div>
                      <strong>{formatFcfa(s.price)}</strong>
                    </div>
                  ))}
                  <form className="form-stack" style={{ marginTop: 14 }} onSubmit={handleAddService}>
                    <div className="form-row">
                      <label>Nouvelle prestation<input type="text" required value={svcTitle} onChange={(e) => setSvcTitle(e.target.value)} placeholder="Ex: Découpe PMMA sur mesure" /></label>
                      <label>Tarif (FCFA)<input type="number" value={svcPrice} onChange={(e) => setSvcPrice(Number(e.target.value))} /></label>
                    </div>
                    <label>Description<input type="text" required value={svcDesc} onChange={(e) => setSvcDesc(e.target.value)} /></label>
                    <button type="submit" className="btn btn-violet btn-sm">Ajouter la prestation</button>
                  </form>
                </div>
              )}

              {(tab === 'overview' || tab === 'sales') && (
                <div className="panel">
                  <h3>💰 Historique des ventes</h3>
                  {dash.sales.map((s: any, i: number) => (
                    <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                      <span><span className="badge">{s.kind}</span> <strong>{s.item_title}</strong> — {s.buyer_name} ({s.payment_method})</span>
                      <strong>{formatFcfa(s.amount_paid)}</strong>
                    </div>
                  ))}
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
