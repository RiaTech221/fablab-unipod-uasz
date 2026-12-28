import React, { useEffect, useState } from 'react';
import { apiRequest, downloadProtectedFile, formatFcfa } from '../api/client';
import { DualBrandLogos, SidebarIcon } from '../components/Icons';
import { ProfileMenu } from '../components/ProfileMenu';
import { ProfileView } from '../components/ProfileView';
import { useApp } from '../context/AppContext';

export const StudentDashboard: React.FC = () => {
  const { user, setView, logout, showToast } = useApp();
  const [tab, setTabState] = useState<'overview' | 'courses' | 'designs' | 'bookings' | 'profile'>(
    () => (localStorage.getItem('fablearn_student_tab') as any) || 'overview'
  );
  const setTab = (next: 'overview' | 'courses' | 'designs' | 'bookings' | 'profile') => {
    setTabState(next);
    localStorage.setItem('fablearn_student_tab', next);
  };
  const [data, setData] = useState<{ enrollments: any[]; designPurchases: any[]; bookings: any[] }>({
    enrollments: [],
    designPurchases: [],
    bookings: [],
  });

  const load = async () => {
    try {
      const res = await apiRequest<any>('/api/my/enrollments');
      setData(res);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancelBooking = async (id: number) => {
    try {
      await apiRequest(`/api/my/bookings/${id}`, { method: 'DELETE' });
      showToast('Réservation annulée.');
      await load();
    } catch (e: any) {
      showToast(e.message, 'err');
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
            <button type="button" className={`admin-side-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}><span className="side-btn-left"><SidebarIcon name="overview" /><span>Tableau de bord</span></span></button>
            <button type="button" className={`admin-side-btn ${tab === 'courses' ? 'active' : ''}`} onClick={() => setTab('courses')}><span className="side-btn-left"><SidebarIcon name="courses" /><span>Mes Formations</span></span></button>
            <button type="button" className={`admin-side-btn ${tab === 'designs' ? 'active' : ''}`} onClick={() => setTab('designs')}><span className="side-btn-left"><SidebarIcon name="designs" /><span>Mes Designs</span></span></button>
            <button type="button" className={`admin-side-btn ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}><span className="side-btn-left"><SidebarIcon name="bookings" /><span>Mes Réservations</span></span></button>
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
              <h2 className="topbar-title">{tab === 'profile' ? 'Mon profil' : 'Mon Espace'}</h2>
            </div>
            <div className="topbar-actions">
              <ProfileMenu onOpenProfile={() => setTab('profile')} />
            </div>
          </div>
          <div className="admin-content-body">

          {tab === 'profile' ? (
            <ProfileView />
          ) : (
            <>
          <div className="kpi-row">
            <div className="kpi-card"><span>Formations suivies</span><strong>{data.enrollments.length}</strong></div>
            <div className="kpi-card"><span>Designs achetés</span><strong>{data.designPurchases.length}</strong></div>
            <div className="kpi-card"><span>Créneaux machines</span><strong>{data.bookings.length}</strong></div>
          </div>

          {(tab === 'overview' || tab === 'courses') && (
            <div className="panel" style={{ marginBottom: 18 }}>
              <h3>🎓 Mes Formations débloquées</h3>
              {data.enrollments.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>Aucune formation achetée pour le moment.</p>
              ) : (
                data.enrollments.map((c) => (
                  <div key={c.enrollment_id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <strong>{c.cover_emoji} {c.title}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>Réf : {c.payment_ref} · {c.payment_method}</div>
                    </div>
                    <strong>{formatFcfa(c.amount_paid)}</strong>
                  </div>
                ))
              )}
            </div>
          )}

          {(tab === 'overview' || tab === 'designs') && (
            <div className="panel" style={{ marginBottom: 18 }}>
              <h3>🛍️ Mes Designs téléchargeables</h3>
              {data.designPurchases.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>Aucun design acheté.</p>
              ) : (
                data.designPurchases.map((d) => (
                  <div key={d.purchase_id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{d.title}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{d.machine_type} · {d.file_format}</div>
                    </div>
                    <button type="button" className="btn btn-violet btn-sm" onClick={() => downloadProtectedFile(`/api/designs/${d.id}/download`, d.download_filename)}>
                      ⬇ Télécharger
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {(tab === 'overview' || tab === 'bookings') && (
            <div className="panel">
              <h3>📅 Mes Réservations Machines</h3>
              {data.bookings.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>Aucune réservation.</p>
              ) : (
                data.bookings.map((b) => (
                  <div key={b.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{b.machine_name}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{b.booking_date} · {b.time_slot} {b.project_note ? `— ${b.project_note}` : ''}</div>
                    </div>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => cancelBooking(b.id)}>Annuler</button>
                  </div>
                ))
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
