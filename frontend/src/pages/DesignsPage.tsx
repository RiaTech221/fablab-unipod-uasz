import React, { useEffect, useState } from 'react';
import { apiRequest, downloadProtectedFile, formatFcfa } from '../api/client';
import { MakerCaseGenerator } from '../components/MakerCaseGenerator';
import { useApp } from '../context/AppContext';
import type { Design } from '../types';

const MACHINES = ['Toutes', 'Découpe Laser', 'Impression 3D', 'Fraiseuse CNC'];

export const DesignsPage: React.FC = () => {
  const { user, setView, addToCart, showToast } = useApp();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [search, setSearch] = useState('');
  const [machine, setMachine] = useState('Toutes');

  const loadDesigns = async () => {
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (machine !== 'Toutes') qs.set('machine', machine);
      const data = await apiRequest<{ designs: Design[] }>(`/api/designs?${qs.toString()}`);
      setDesigns(data.designs || []);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  useEffect(() => {
    loadDesigns();
  }, [search, machine, user]);

  const handleBuy = async (d: Design) => {
    if (!user) {
      setView('auth');
      showToast('Connectez-vous pour acheter ce design.', 'err');
      return;
    }
    try {
      await apiRequest(`/api/designs/${d.id}/buy`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethod: 'Wave' }),
      });
      showToast(`Fichier « ${d.title} » débloqué !`);
      await loadDesigns();
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  const handleDownload = async (d: Design) => {
    try {
      await downloadProtectedFile(`/api/designs/${d.id}/download`, d.download_filename);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  return (
    <section className="view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content">
          <div className="breadcrumb">Accueil &gt; Projets &amp; Designs</div>
          <h1>Projets &amp; Boutique Designs</h1>
          <p className="hero-desc">Modèles prêts à découper ou imprimer (MakerCase, SVG, DXF, STL) à moindre coût.</p>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container page-pad">
        <MakerCaseGenerator />

        <div className="toolbar" style={{ marginTop: 28 }}>
          <div className="category-pills" style={{ marginBottom: 0 }}>
            {MACHINES.map((m) => (
              <button
                key={m}
                type="button"
                className={`pill-btn ${machine === m ? 'active' : ''}`}
                onClick={() => setMachine(m)}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="etsy-search-pill" style={{ maxWidth: 360 }}>
            <input
              type="search"
              placeholder="MakerCase, STL, lampe..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="etsy-grid" style={{ marginTop: 18 }}>
          {designs.map((d) => (
            <article key={d.id} className="etsy-card">
              <div
                className="etsy-thumb"
                dangerouslySetInnerHTML={{ __html: d.svg_preview || '<div style="padding:24px">📐</div>' }}
              />
              <div className="etsy-body">
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="badge">{d.machine_type}</span>
                  <span className="badge">{d.file_format}</span>
                </div>
                <h4 style={{ margin: '4px 0' }}>{d.title}</h4>
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 8px' }}>{d.summary}</p>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>
                  {d.material} · {d.dimensions}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong>{formatFcfa(d.price)}</strong>
                  {d.unlocked ? (
                    <button type="button" className="btn btn-violet btn-sm" onClick={() => handleDownload(d)}>
                      ⬇ Télécharger
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          addToCart({ kind: 'design', id: d.id, title: d.title, price: d.price, meta: d.machine_type })
                        }
                      >
                        🛒
                      </button>
                      <button type="button" className="btn btn-violet btn-sm" onClick={() => handleBuy(d)}>
                        Acheter
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
