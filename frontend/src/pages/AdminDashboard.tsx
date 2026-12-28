import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { useApp } from '../context/AppContext';

export const AdminDashboard: React.FC = () => {
  const { user, setView, logout, showToast } = useApp();
  const [tab, setTab] = useState<'overview' | 'parc' | 'users' | 'courses' | 'transactions'>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [parc, setParc] = useState<any>(null);

  const [newRef, setNewRef] = useState('');
  const [newEq, setNewEq] = useState('');
  const [newAtelier, setNewAtelier] = useState('FabLab UNIPOD-UASZ');

  const load = async () => {
    try {
      const [ov, pc] = await Promise.all([
        apiRequest('/api/admin/overview'),
        apiRequest('/api/admin/parc'),
      ]);
      setOverview(ov);
      setParc(pc);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/parc/machines', {
        method: 'POST',
        body: JSON.stringify({ ref_inventaire: newRef, equipement: newEq, atelier: newAtelier }),
      });
      showToast('Machine ajoutée au parc UNIPOD-UASZ !');
      setNewRef('');
      setNewEq('');
      await load();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  return (
    <section className="view">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="admin-side-brand">
            <img src="/logo.jpg" alt="Logo UNIPOD-UASZ" className="brand-logo-img" style={{ width: 42, height: 42 }} />
            <div className="brand-stack">
              <span className="bs-top">FABLAB</span>
              <span className="bs-mid">UNIPOD-UASZ</span>
            </div>
          </div>
          <nav className="admin-side-nav">
            <button type="button" className={`admin-side-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}><span>📊</span> Vue d&apos;ensemble</button>
            <button type="button" className={`admin-side-btn ${tab === 'parc' ? 'active' : ''}`} onClick={() => setTab('parc')}><span>🏭</span> Parc &amp; Maintenance</button>
            <button type="button" className={`admin-side-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}><span>👥</span> Utilisateurs</button>
            <button type="button" className={`admin-side-btn ${tab === 'courses' ? 'active' : ''}`} onClick={() => setTab('courses')}><span>🎓</span> Formations</button>
            <button type="button" className={`admin-side-btn ${tab === 'transactions' ? 'active' : ''}`} onClick={() => setTab('transactions')}><span>💰</span> Transactions</button>
          </nav>
          <div className="admin-side-foot">
            <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => setView('catalog')}>← Voir la vitrine</button>
          </div>
        </aside>

        <div className="admin-main">
          <div className="admin-topbar">
            <h2 style={{ margin: 0, fontSize: 22 }}>Administration — FabLab UNIPOD-UASZ</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--muted)' }}>{user?.name}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={logout}>Déconnexion</button>
            </div>
          </div>

          {overview && (
            <>
              <div className="kpi-row">
                <div className="kpi-card"><span>Utilisateurs</span><strong>{overview.kpis.users}</strong></div>
                <div className="kpi-card"><span>Formations</span><strong>{overview.kpis.courses}</strong></div>
                <div className="kpi-card"><span>Designs</span><strong>{overview.kpis.designs}</strong></div>
                <div className="kpi-card"><span>Chiffre d&apos;affaires</span><strong>{formatFcfa(overview.kpis.totalRevenue)}</strong></div>
              </div>

              {(tab === 'overview' || tab === 'parc') && parc && (
                <div className="panel" style={{ marginBottom: 18 }}>
                  <h3>🏭 Inventaire Parc Machines ({parc.machines.length})</h3>
                  {parc.machines.map((m: any) => (
                    <div key={m.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <strong>{m.refInventaire} — {m.equipement}</strong>
                        <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{m.atelier} · {m.location} · Qté : {m.quantite}</div>
                      </div>
                      <span className="badge">{m.statut}</span>
                    </div>
                  ))}
                  <form className="form-stack" style={{ marginTop: 14 }} onSubmit={handleAddMachine}>
                    <div className="form-row-3">
                      <label>Réf. Inventaire *<input type="text" required value={newRef} onChange={(e) => setNewRef(e.target.value)} placeholder="UN-051" /></label>
                      <label>Équipement *<input type="text" required value={newEq} onChange={(e) => setNewEq(e.target.value)} placeholder="Imprimante 3D..." /></label>
                      <label>Atelier<input type="text" value={newAtelier} onChange={(e) => setNewAtelier(e.target.value)} /></label>
                    </div>
                    <button type="submit" className="btn btn-violet btn-sm">+ Ajouter au parc</button>
                  </form>
                </div>
              )}

              {(tab === 'overview' || tab === 'users') && (
                <div className="panel" style={{ marginBottom: 18 }}>
                  <h3>👥 Utilisateurs ({overview.users.length})</h3>
                  {overview.users.map((u: any) => (
                    <div key={u.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                      <span><strong>{u.name}</strong> ({u.email})</span>
                      <span className="badge">{u.role}</span>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'courses' && (
                <div className="panel" style={{ marginBottom: 18 }}>
                  <h3>🎓 Formations ({overview.courses.length})</h3>
                  {overview.courses.map((c: any) => (
                    <div key={c.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                      <span><strong>{c.title}</strong> — {c.trainer_name} ({c.sales_count} ventes)</span>
                      <strong>{formatFcfa(c.price)}</strong>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'transactions' && (
                <div className="panel">
                  <h3>💰 Transactions ({overview.transactions.length})</h3>
                  {overview.transactions.map((t: any, idx: number) => (
                    <div key={idx} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                      <span><span className="badge">{t.kind}</span> <strong>{t.item_title}</strong> — {t.buyer_name} ({t.payment_method})</span>
                      <strong>{formatFcfa(t.amount_paid)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
