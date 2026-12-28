import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { DualBrandLogos } from '../components/Icons';
import { useApp } from '../context/AppContext';

type AdminTab = 'overview' | 'parc' | 'users' | 'catalog' | 'operations' | 'finance';
type ParcSubTab = 'machines' | 'plans' | 'logs' | 'anomalies' | 'reports';

export const AdminDashboard: React.FC = () => {
  const { user, setView, logout, showToast } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [parcTab, setParcTab] = useState<ParcSubTab>('machines');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [parc, setParc] = useState<any>(null);

  // Filters & toggles
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddMachine, setShowAddMachine] = useState(false);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [showAddLog, setShowAddLog] = useState(false);
  const [showAddAnomaly, setShowAddAnomaly] = useState(false);

  // Forms
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('demo1234');
  const [uRole, setURole] = useState('student');

  const [mRef, setMRef] = useState('');
  const [mEq, setMEq] = useState('');
  const [mAtelier, setMAtelier] = useState('FabLab UniPod-UASZ');
  const [mLoc, setMLoc] = useState('Zone Prototypage');

  const [pMachine, setPMachine] = useState('UN-050');
  const [pCode, setPCode] = useState('');
  const [pOp, setPOp] = useState('');
  const [pOrgane, setPOrgane] = useState('');
  const [pPer, setPPer] = useState('Hebdomadaire');

  const [lMachine, setLMachine] = useState('UN-050');
  const [lElem, setLElem] = useState('');
  const [lOp, setLOp] = useState('');

  const [aMachine, setAMachine] = useState('FSL-PS36');
  const [aSymp, setASymp] = useState('');
  const [aGrav, setAGrav] = useState('Moyenne');

  const load = async () => {
    setLoading(true);
    try {
      const [ov, pc] = await Promise.all([
        apiRequest('/api/admin/overview'),
        apiRequest('/api/admin/parc'),
      ]);
      setOverview(ov);
      setParc(pc);
    } catch (e: any) {
      showToast(e.message || 'Erreur de chargement des données admin', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Actions
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({ name: uName, email: uEmail, password: uPassword, role: uRole }),
      });
      showToast('Utilisateur créé.');
      setUName(''); setUEmail(''); setShowAddUser(false);
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleRoleChange = async (id: number, role: string) => {
    try {
      await apiRequest(`/api/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
      showToast('Rôle mis à jour.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleDeleteUser = async (id: number) => {
    try {
      await apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' });
      showToast('Utilisateur supprimé.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handlePriceEdit = async (kind: 'courses' | 'designs', id: number, currentPrice: number) => {
    const raw = window.prompt('Nouveau tarif en FCFA :', String(currentPrice));
    if (raw === null) return;
    const price = Math.max(0, Math.round(Number(raw)));
    if (Number.isNaN(price)) return;
    try {
      await apiRequest(`/api/admin/${kind}/${id}/price`, { method: 'PATCH', body: JSON.stringify({ price }) });
      showToast('Tarif mis à jour.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleDeleteCatalogItem = async (kind: 'courses' | 'designs', id: number) => {
    try {
      await apiRequest(`/api/${kind}/${id}`, { method: 'DELETE' });
      showToast('Élément supprimé.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleDeleteBooking = async (id: number) => {
    try {
      await apiRequest(`/api/admin/bookings/${id}`, { method: 'DELETE' });
      showToast('Réservation annulée.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleTogglePin = async (id: number) => {
    try {
      await apiRequest(`/api/admin/forum/${id}/pin`, { method: 'PATCH' });
      showToast('Statut épinglé mis à jour.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleDeleteTopic = async (id: number) => {
    try {
      await apiRequest(`/api/admin/forum/${id}`, { method: 'DELETE' });
      showToast('Discussion supprimée.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleAddMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/parc/machines', {
        method: 'POST',
        body: JSON.stringify({ ref_inventaire: mRef, equipement: mEq, atelier: mAtelier, location: mLoc }),
      });
      showToast('Équipement ajouté au parc.');
      setMRef(''); setMEq(''); setShowAddMachine(false);
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleMachineStatus = async (id: number, statut: string) => {
    try {
      await apiRequest(`/api/admin/parc/machines/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ statut, etat: statut === 'Opérationnelle' ? 'Vérifié' : 'À contrôler' }),
      });
      showToast('Statut machine mis à jour.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/parc/plans', {
        method: 'POST',
        body: JSON.stringify({ machine_ref: pMachine, code: pCode, operation: pOp, organe: pOrgane, periodicite: pPer }),
      });
      showToast('Opération préventive ajoutée.');
      setPCode(''); setPOp(''); setPOrgane(''); setShowAddPlan(false);
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/parc/logs', {
        method: 'POST',
        body: JSON.stringify({
          machine_ref: lMachine,
          date_op: new Date().toLocaleDateString('fr-FR'),
          element_machine: lElem,
          operation_realisee: lOp,
          realise_par: user?.name || 'Admin',
        }),
      });
      showToast('Contrôle consigné dans le carnet.');
      setLElem(''); setLOp(''); setShowAddLog(false);
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleAddAnomaly = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/parc/anomalies', {
        method: 'POST',
        body: JSON.stringify({
          date_signalement: new Date().toLocaleDateString('fr-FR'),
          machine_ref: aMachine,
          symptome: aSymp,
          gravite: aGrav,
          signale_par: user?.name || 'Admin',
        }),
      });
      showToast('Anomalie enregistrée.');
      setASymp(''); setShowAddAnomaly(false);
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  const handleAnomalyStatus = async (id: number, statut: string) => {
    try {
      await apiRequest(`/api/admin/parc/anomalies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ statut }),
      });
      showToast('Anomalie mise à jour.');
      await load();
    } catch (err: any) { showToast(err.message, 'err'); }
  };

  // Computed analytics for Vue d'ensemble
  const machines = parc?.machines || [];
  const operationalCount = machines.filter((m: any) => m.statut === 'Opérationnelle').length;
  const parcHealthPct = machines.length ? Math.round((operationalCount / machines.length) * 100) : 100;
  const openAnomalies = (parc?.anomalies || []).filter((a: any) => a.statut !== 'Remise en service').length;

  const courseRev = overview?.kpis?.courseRevenue || 0;
  const designRev = overview?.kpis?.designRevenue || 0;
  const totalRev = Math.max(1, courseRev + designRev);
  const coursePct = Math.round((courseRev / totalRev) * 100);
  const designPct = 100 - coursePct;

  const filteredUsers = (overview?.users || []).filter((u: any) => {
    const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchRole && matchQ;
  });

  const navItems: { id: AdminTab; label: string; badge?: number }[] = [
    { id: 'overview', label: "Vue d'ensemble" },
    { id: 'parc', label: 'Parc & Maintenance', badge: openAnomalies || undefined },
    { id: 'users', label: 'Utilisateurs', badge: overview?.kpis?.users },
    { id: 'catalog', label: 'Formations & Designs' },
    { id: 'operations', label: 'Réservations & Forum' },
    { id: 'finance', label: 'Transactions & Messages', badge: overview?.contacts?.length || undefined },
  ];

  const pageTitles: Record<AdminTab, string> = {
    overview: "Vue d'ensemble",
    parc: 'Parc Machines & Maintenance (GMAO)',
    users: 'Gestion des Utilisateurs',
    catalog: 'Catalogue Formations & Designs',
    operations: 'Réservations & Modération Forum',
    finance: 'Transactions & Messages Contact',
  };

  return (
    <section className="view animate-view">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="admin-side-brand">
            <DualBrandLogos dark compact />
          </div>
          <nav className="admin-side-nav">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-side-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && <em className="side-badge">{item.badge}</em>}
              </button>
            ))}
          </nav>
          <div className="admin-side-foot">
            <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => setView('home')}>
              ← Voir la vitrine
            </button>
          </div>
        </aside>

        <div className="admin-main">
          <div className="admin-topbar">
            <div>
              <h2 style={{ margin: 0, fontSize: 22, color: '#063320' }}>{pageTitles[tab]}</h2>
              <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                Pilotage FabLab UniPod · Université Assane Seck de Ziguinchor
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={load} disabled={loading}>
                {loading ? 'Chargement...' : 'Actualiser'}
              </button>
              <span className="admin-user-chip">{user?.name}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={logout}>Déconnexion</button>
            </div>
          </div>

          {loading && !overview ? (
            <div className="admin-skeleton-grid">
              <div className="skeleton-box" />
              <div className="skeleton-box" />
              <div className="skeleton-box" />
              <div className="skeleton-box" />
            </div>
          ) : overview && (
            <>
              {/* ==================== 1. VUE D'ENSEMBLE (ANALYTICS) ==================== */}
              {tab === 'overview' && (
                <div className="fade-up">
                  <div className="admin-kpi-grid">
                    <div className="admin-kpi-card accent-deep">
                      <span>Chiffre d&apos;affaires</span>
                      <strong>{formatFcfa(overview.kpis.totalRevenue)}</strong>
                      <small>{overview.kpis.totalSales} ventes validées</small>
                    </div>
                    <div className="admin-kpi-card">
                      <span>Membres inscrits</span>
                      <strong>{overview.kpis.users}</strong>
                      <small>
                        {overview.users.filter((u: any) => u.role === 'student').length} apprenants ·{' '}
                        {overview.users.filter((u: any) => u.role === 'trainer').length} formateurs
                      </small>
                    </div>
                    <div className="admin-kpi-card">
                      <span>Disponibilité Parc</span>
                      <strong>{parcHealthPct}%</strong>
                      <small>{operationalCount}/{machines.length} machines opérationnelles</small>
                    </div>
                    <div className="admin-kpi-card">
                      <span>Activité Atelier</span>
                      <strong>{overview.kpis.bookings}</strong>
                      <small>{overview.kpis.topics} sujets forum · {openAnomalies} anomalie(s)</small>
                    </div>
                  </div>

                  {/* GRAPHIQUES VISUELS */}
                  <div className="admin-charts-grid">
                    <div className="panel chart-card">
                      <div className="chart-head">
                        <h3>Répartition des revenus</h3>
                        <span className="badge">Formations vs Designs</span>
                      </div>
                      <div className="donut-wrap">
                        <svg viewBox="0 0 120 120" className="donut-svg">
                          <circle cx="60" cy="60" r="46" fill="none" stroke="#e6f5ec" strokeWidth="14" />
                          <circle
                            cx="60"
                            cy="60"
                            r="46"
                            fill="none"
                            stroke="#09402b"
                            strokeWidth="14"
                            strokeDasharray={`${(coursePct / 100) * 289} 289`}
                            transform="rotate(-90 60 60)"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="46"
                            fill="none"
                            stroke="#7cc22e"
                            strokeWidth="14"
                            strokeDasharray={`${(designPct / 100) * 289} 289`}
                            strokeDashoffset={`${-(coursePct / 100) * 289}`}
                            transform="rotate(-90 60 60)"
                          />
                          <text x="60" y="57" textAnchor="middle" fontSize="16" fontWeight="800" fill="#063320">
                            {coursePct}%
                          </text>
                          <text x="60" y="72" textAnchor="middle" fontSize="8.5" fill="#466356">
                            Formations
                          </text>
                        </svg>
                        <div className="donut-legend">
                          <div className="legend-row">
                            <span className="dot dot-deep" />
                            <div>
                              <strong>Formations ({coursePct}%)</strong>
                              <small>{formatFcfa(courseRev)}</small>
                            </div>
                          </div>
                          <div className="legend-row">
                            <span className="dot dot-leaf" />
                            <div>
                              <strong>Designs ({designPct}%)</strong>
                              <small>{formatFcfa(designRev)}</small>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="panel chart-card">
                      <div className="chart-head">
                        <h3>Performance des formations</h3>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('catalog')}>
                          Gérer →
                        </button>
                      </div>
                      <div className="bars-list">
                        {overview.courses.slice(0, 5).map((c: any) => {
                          const maxSales = Math.max(1, ...overview.courses.map((x: any) => x.sales_count || 0));
                          const widthPct = Math.max(8, Math.round(((c.sales_count || 0) / maxSales) * 100));
                          return (
                            <div key={c.id} className="bar-item">
                              <div className="bar-meta">
                                <span>{c.title}</span>
                                <strong>{c.sales_count} vente(s)</strong>
                              </div>
                              <div className="bar-track">
                                <div className="bar-fill" style={{ width: `${widthPct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* ACTIVITÉ RÉCENTE & ALERTES */}
                  <div className="admin-charts-grid" style={{ marginTop: 18 }}>
                    <div className="panel">
                      <div className="chart-head">
                        <h3>Dernières transactions</h3>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('finance')}>
                          Tout voir →
                        </button>
                      </div>
                      {overview.transactions.slice(0, 5).map((t: any, idx: number) => (
                        <div key={idx} className="activity-row">
                          <div>
                            <strong>{t.item_title}</strong>
                            <small>{t.buyer_name} · {t.payment_method}</small>
                          </div>
                          <strong style={{ color: '#09402b' }}>{formatFcfa(t.amount_paid)}</strong>
                        </div>
                      ))}
                    </div>

                    <div className="panel">
                      <div className="chart-head">
                        <h3>État rapide du Parc</h3>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('parc')}>
                          Ouvrir GMAO →
                        </button>
                      </div>
                      {machines.map((m: any) => (
                        <div key={m.id} className="activity-row">
                          <div>
                            <strong>{m.refInventaire} — {m.equipement}</strong>
                            <small>{m.atelier} · {m.location}</small>
                          </div>
                          <span className={`status-pill ${m.statut === 'Opérationnelle' ? 'st-ok' : 'st-warn'}`}>
                            {m.statut}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== 2. PARC & MAINTENANCE (GMAO) ==================== */}
              {tab === 'parc' && parc && (
                <div className="fade-up">
                  <div className="subtabs-bar">
                    <button type="button" className={`pill-btn ${parcTab === 'machines' ? 'active' : ''}`} onClick={() => setParcTab('machines')}>
                      Inventaire ({parc.machines.length})
                    </button>
                    <button type="button" className={`pill-btn ${parcTab === 'plans' ? 'active' : ''}`} onClick={() => setParcTab('plans')}>
                      Plan préventif ({parc.plans.length})
                    </button>
                    <button type="button" className={`pill-btn ${parcTab === 'logs' ? 'active' : ''}`} onClick={() => setParcTab('logs')}>
                      Carnet ({parc.logs.length})
                    </button>
                    <button type="button" className={`pill-btn ${parcTab === 'anomalies' ? 'active' : ''}`} onClick={() => setParcTab('anomalies')}>
                      Anomalies ({parc.anomalies.length})
                    </button>
                    <button type="button" className={`pill-btn ${parcTab === 'reports' ? 'active' : ''}`} onClick={() => setParcTab('reports')}>
                      Rapports ({parc.reports.length})
                    </button>
                  </div>

                  {parcTab === 'machines' && (
                    <div className="panel">
                      <div className="chart-head">
                        <h3>Inventaire des équipements</h3>
                        <button type="button" className="btn btn-violet btn-sm" onClick={() => setShowAddMachine(!showAddMachine)}>
                          {showAddMachine ? 'Fermer' : '+ Ajouter une machine'}
                        </button>
                      </div>
                      {showAddMachine && (
                        <form className="inline-admin-form" onSubmit={handleAddMachine}>
                          <input required placeholder="Réf (ex: UN-051)" value={mRef} onChange={(e) => setMRef(e.target.value)} />
                          <input required placeholder="Équipement" value={mEq} onChange={(e) => setMEq(e.target.value)} />
                          <input placeholder="Atelier" value={mAtelier} onChange={(e) => setMAtelier(e.target.value)} />
                          <input placeholder="Emplacement" value={mLoc} onChange={(e) => setMLoc(e.target.value)} />
                          <button type="submit" className="btn btn-violet btn-sm">Enregistrer</button>
                        </form>
                      )}
                      <div className="admin-table-wrap">
                        <table className="admin-table">
                          <thead>
                            <tr><th>Réf</th><th>Équipement</th><th>Atelier / Zone</th><th>Qté</th><th>Statut</th></tr>
                          </thead>
                          <tbody>
                            {parc.machines.map((m: any) => (
                              <tr key={m.id}>
                                <td><strong>{m.refInventaire}</strong></td>
                                <td>{m.equipement}</td>
                                <td>{m.atelier} · {m.location}</td>
                                <td>{m.quantite}</td>
                                <td>
                                  <select
                                    className="table-select"
                                    value={m.statut}
                                    onChange={(e) => handleMachineStatus(m.id, e.target.value)}
                                  >
                                    <option value="Opérationnelle">Opérationnelle</option>
                                    <option value="En maintenance">En maintenance</option>
                                    <option value="Hors service">Hors service</option>
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {parcTab === 'plans' && (
                    <div className="panel">
                      <div className="chart-head">
                        <h3>Plan de maintenance préventive</h3>
                        <button type="button" className="btn btn-violet btn-sm" onClick={() => setShowAddPlan(!showAddPlan)}>
                          {showAddPlan ? 'Fermer' : '+ Nouvelle opération'}
                        </button>
                      </div>
                      {showAddPlan && (
                        <form className="inline-admin-form" onSubmit={handleAddPlan}>
                          <input required placeholder="Réf machine (UN-050)" value={pMachine} onChange={(e) => setPMachine(e.target.value)} />
                          <input required placeholder="Code (P04)" value={pCode} onChange={(e) => setPCode(e.target.value)} />
                          <input required placeholder="Opération" value={pOp} onChange={(e) => setPOp(e.target.value)} />
                          <input required placeholder="Organe" value={pOrgane} onChange={(e) => setPOrgane(e.target.value)} />
                          <select value={pPer} onChange={(e) => setPPer(e.target.value)}>
                            <option>Chaque usage</option><option>Hebdomadaire</option><option>Mensuelle</option>
                          </select>
                          <button type="submit" className="btn btn-violet btn-sm">Ajouter</button>
                        </form>
                      )}
                      <div className="admin-table-wrap">
                        <table className="admin-table">
                          <thead><tr><th>Code</th><th>Machine</th><th>Opération</th><th>Organe</th><th>Périodicité</th></tr></thead>
                          <tbody>
                            {parc.plans.map((p: any) => (
                              <tr key={p.id}>
                                <td><span className="badge">{p.code}</span></td>
                                <td><strong>{p.machineRef}</strong></td>
                                <td>{p.operation}</td>
                                <td>{p.organe}</td>
                                <td>{p.periodicite}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {parcTab === 'logs' && (
                    <div className="panel">
                      <div className="chart-head">
                        <h3>Carnet de maintenance</h3>
                        <button type="button" className="btn btn-violet btn-sm" onClick={() => setShowAddLog(!showAddLog)}>
                          {showAddLog ? 'Fermer' : '+ Consigner un contrôle'}
                        </button>
                      </div>
                      {showAddLog && (
                        <form className="inline-admin-form" onSubmit={handleAddLog}>
                          <input required placeholder="Réf machine" value={lMachine} onChange={(e) => setLMachine(e.target.value)} />
                          <input required placeholder="Élément contrôlé" value={lElem} onChange={(e) => setLElem(e.target.value)} />
                          <input required placeholder="Opération réalisée" value={lOp} onChange={(e) => setLOp(e.target.value)} />
                          <button type="submit" className="btn btn-violet btn-sm">Consigner</button>
                        </form>
                      )}
                      <div className="admin-table-wrap">
                        <table className="admin-table">
                          <thead><tr><th>Date</th><th>Machine</th><th>Élément</th><th>Opération</th><th>Opérateur</th><th>Résultat</th></tr></thead>
                          <tbody>
                            {parc.logs.map((l: any) => (
                              <tr key={l.id}>
                                <td>{l.dateOp}</td>
                                <td><strong>{l.machineRef}</strong></td>
                                <td>{l.elementMachine}</td>
                                <td>{l.operationRealisee}</td>
                                <td>{l.realisePar}</td>
                                <td><span className="status-pill st-ok">{l.resultat}</span></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {parcTab === 'anomalies' && (
                    <div className="panel">
                      <div className="chart-head">
                        <h3>Registre des anomalies &amp; pannes</h3>
                        <button type="button" className="btn btn-violet btn-sm" onClick={() => setShowAddAnomaly(!showAddAnomaly)}>
                          {showAddAnomaly ? 'Fermer' : '+ Signaler une anomalie'}
                        </button>
                      </div>
                      {showAddAnomaly && (
                        <form className="inline-admin-form" onSubmit={handleAddAnomaly}>
                          <input required placeholder="Réf machine" value={aMachine} onChange={(e) => setAMachine(e.target.value)} />
                          <input required placeholder="Symptôme constaté" value={aSymp} onChange={(e) => setASymp(e.target.value)} />
                          <select value={aGrav} onChange={(e) => setAGrav(e.target.value)}>
                            <option>Faible</option><option>Moyenne</option><option>Élevée</option>
                          </select>
                          <button type="submit" className="btn btn-violet btn-sm">Signaler</button>
                        </form>
                      )}
                      <div className="admin-table-wrap">
                        <table className="admin-table">
                          <thead><tr><th>Réf</th><th>Machine</th><th>Symptôme</th><th>Gravité</th><th>Statut</th></tr></thead>
                          <tbody>
                            {parc.anomalies.map((a: any) => (
                              <tr key={a.id}>
                                <td><strong>{a.refPanne}</strong></td>
                                <td>{a.machineRef}</td>
                                <td>{a.symptome}</td>
                                <td><span className={`status-pill ${a.gravite === 'Élevée' ? 'st-err' : 'st-warn'}`}>{a.gravite}</span></td>
                                <td>
                                  <select className="table-select" value={a.statut} onChange={(e) => handleAnomalyStatus(a.id, e.target.value)}>
                                    <option value="Ouverte">Ouverte</option>
                                    <option value="En cours">En cours</option>
                                    <option value="Remise en service">Remise en service</option>
                                    <option value="Hors service">Hors service</option>
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {parcTab === 'reports' && (
                    <div className="panel">
                      <div className="chart-head"><h3>Rapports d&apos;intervention</h3></div>
                      <div className="admin-table-wrap">
                        <table className="admin-table">
                          <thead><tr><th>Réf Panne</th><th>Machine</th><th>Date</th><th>Intervenant</th><th>Diagnostic</th><th>Décision</th></tr></thead>
                          <tbody>
                            {parc.reports.map((r: any) => (
                              <tr key={r.id}>
                                <td><strong>{r.refPanne}</strong></td>
                                <td>{r.machineRef}</td>
                                <td>{r.dateHeure}</td>
                                <td>{r.intervenant}</td>
                                <td>{r.diagnostic}</td>
                                <td><span className="status-pill st-ok">{r.decision}</span></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==================== 3. UTILISATEURS ==================== */}
              {tab === 'users' && (
                <div className="panel fade-up">
                  <div className="chart-head" style={{ flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <input
                        type="search"
                        className="search-input"
                        style={{ maxWidth: 260 }}
                        placeholder="Rechercher un membre..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                      />
                      {['all', 'student', 'trainer', 'admin'].map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={`pill-btn ${userRoleFilter === r ? 'active' : ''}`}
                          onClick={() => setUserRoleFilter(r)}
                        >
                          {r === 'all' ? 'Tous' : r}
                        </button>
                      ))}
                    </div>
                    <button type="button" className="btn btn-violet btn-sm" onClick={() => setShowAddUser(!showAddUser)}>
                      {showAddUser ? 'Fermer' : '+ Nouvel utilisateur'}
                    </button>
                  </div>

                  {showAddUser && (
                    <form className="inline-admin-form" onSubmit={handleAddUser}>
                      <input required placeholder="Nom complet" value={uName} onChange={(e) => setUName(e.target.value)} />
                      <input required type="email" placeholder="Email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} />
                      <input required placeholder="Mot de passe" value={uPassword} onChange={(e) => setUPassword(e.target.value)} />
                      <select value={uRole} onChange={(e) => setURole(e.target.value)}>
                        <option value="student">student</option>
                        <option value="trainer">trainer</option>
                        <option value="admin">admin</option>
                      </select>
                      <button type="submit" className="btn btn-violet btn-sm">Créer</button>
                    </form>
                  )}

                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Action</th></tr></thead>
                      <tbody>
                        {filteredUsers.map((u: any) => (
                          <tr key={u.id}>
                            <td><strong>{u.name}</strong></td>
                            <td>{u.email}</td>
                            <td>
                              <select className="table-select" value={u.role} onChange={(e) => handleRoleChange(u.id, e.target.value)}>
                                <option value="student">student</option>
                                <option value="trainer">trainer</option>
                                <option value="admin">admin</option>
                              </select>
                            </td>
                            <td>
                              {u.id !== user?.id && (
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u.id)}>
                                  Supprimer
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ==================== 4. FORMATIONS & DESIGNS ==================== */}
              {tab === 'catalog' && (
                <div className="fade-up" style={{ display: 'grid', gap: 18 }}>
                  <div className="panel">
                    <div className="chart-head"><h3>Formations ({overview.courses.length})</h3></div>
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Titre</th><th>Catégorie</th><th>Formateur</th><th>Ventes</th><th>Tarif</th><th>Actions</th></tr></thead>
                        <tbody>
                          {overview.courses.map((c: any) => (
                            <tr key={c.id}>
                              <td><strong>{c.title}</strong></td>
                              <td><span className="badge">{c.category}</span></td>
                              <td>{c.trainer_name}</td>
                              <td>{c.sales_count}</td>
                              <td><strong>{formatFcfa(c.price)}</strong></td>
                              <td style={{ display: 'flex', gap: 6 }}>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => handlePriceEdit('courses', c.id, c.price)}>Tarif</button>
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteCatalogItem('courses', c.id)}>Supprimer</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="panel">
                    <div className="chart-head"><h3>Boutique Designs ({overview.designs.length})</h3></div>
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Modèle</th><th>Machine</th><th>Format</th><th>Ventes</th><th>Tarif</th><th>Actions</th></tr></thead>
                        <tbody>
                          {overview.designs.map((d: any) => (
                            <tr key={d.id}>
                              <td><strong>{d.title}</strong></td>
                              <td><span className="badge">{d.machine_type}</span></td>
                              <td>{d.file_format}</td>
                              <td>{d.sales_count}</td>
                              <td><strong>{formatFcfa(d.price)}</strong></td>
                              <td style={{ display: 'flex', gap: 6 }}>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => handlePriceEdit('designs', d.id, d.price)}>Tarif</button>
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteCatalogItem('designs', d.id)}>Supprimer</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== 5. RÉSERVATIONS & FORUM ==================== */}
              {tab === 'operations' && (
                <div className="fade-up" style={{ display: 'grid', gap: 18 }}>
                  <div className="panel">
                    <div className="chart-head"><h3>Réservations machines ({overview.bookings.length})</h3></div>
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Machine</th><th>Membre</th><th>Date</th><th>Créneau</th><th>Note</th><th>Action</th></tr></thead>
                        <tbody>
                          {overview.bookings.map((b: any) => (
                            <tr key={b.id}>
                              <td><strong>{b.machine_name}</strong></td>
                              <td>{b.user_name}</td>
                              <td>{b.booking_date}</td>
                              <td>{b.time_slot}</td>
                              <td>{b.project_note || '—'}</td>
                              <td>
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteBooking(b.id)}>Annuler</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="panel">
                    <div className="chart-head"><h3>Modération Forum ({overview.topics.length})</h3></div>
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Sujet</th><th>Auteur</th><th>Vues / Rép.</th><th>Statut</th><th>Actions</th></tr></thead>
                        <tbody>
                          {overview.topics.map((t: any) => (
                            <tr key={t.id}>
                              <td><strong>{t.title}</strong></td>
                              <td>{t.author_name}</td>
                              <td>{t.views} / {t.reply_count}</td>
                              <td>{t.pinned ? <span className="status-pill st-ok">Épinglé</span> : 'Standard'}</td>
                              <td style={{ display: 'flex', gap: 6 }}>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => handleTogglePin(t.id)}>
                                  {t.pinned ? 'Désépingler' : 'Épingler'}
                                </button>
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteTopic(t.id)}>Supprimer</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== 6. TRANSACTIONS & MESSAGES ==================== */}
              {tab === 'finance' && (
                <div className="fade-up" style={{ display: 'grid', gap: 18 }}>
                  <div className="panel">
                    <div className="chart-head"><h3>Journal des transactions ({overview.transactions.length})</h3></div>
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>Type</th><th>Article</th><th>Acheteur</th><th>Paiement</th><th>Réf</th><th>Montant</th></tr></thead>
                        <tbody>
                          {overview.transactions.map((t: any, idx: number) => (
                            <tr key={idx}>
                              <td><span className="badge">{t.kind}</span></td>
                              <td><strong>{t.item_title}</strong></td>
                              <td>{t.buyer_name}</td>
                              <td>{t.payment_method}</td>
                              <td><code>{t.payment_ref}</code></td>
                              <td><strong>{formatFcfa(t.amount_paid)}</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="panel">
                    <div className="chart-head"><h3>Messages reçus ({overview.contacts?.length || 0})</h3></div>
                    {(!overview.contacts || overview.contacts.length === 0) ? (
                      <p style={{ color: 'var(--muted)', margin: 0 }}>Aucun message reçu pour le moment.</p>
                    ) : (
                      overview.contacts.map((c: any) => (
                        <div key={c.id} className="activity-row">
                          <div>
                            <strong>{c.subject} — {c.name} ({c.email})</strong>
                            <small style={{ display: 'block', marginTop: 4 }}>{c.message}</small>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
