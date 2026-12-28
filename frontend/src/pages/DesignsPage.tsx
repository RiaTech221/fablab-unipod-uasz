import React, { useEffect, useState } from 'react';
import { apiRequest, downloadProtectedFile, formatFcfa } from '../api/client';
import { MakerCaseGenerator } from '../components/MakerCaseGenerator';
import { CheckoutSession, PaymentCheckoutModal } from '../components/PaymentCheckoutModal';
import { useApp } from '../context/AppContext';
import type { Design } from '../types';

const MACHINES = ['Toutes', 'Découpe Laser', 'Impression 3D', 'Fraiseuse CNC'];

function getDesignParts(d: Design): { code: string; name: string; spec: string }[] {
  const m = (d.machine_type || '').toLowerCase();
  if (m.includes('laser')) {
    return [
      { code: 'P1', name: 'Panneaux principaux (découpe)', spec: `${d.material} · trait rouge 0.01 mm` },
      { code: 'P2', name: 'Encoches & assemblages calibrés', spec: `Jeu (kerf) optimisé · ${d.dimensions}` },
      { code: 'P3', name: 'Calque gravure & repères de montage', spec: `Format ${d.file_format} prêt LightBurn / Inkscape` },
    ];
  }
  if (m.includes('3d')) {
    return [
      { code: 'P1', name: 'Corps principal haute précision', spec: `Maillage fermé prêt slicer · ${d.dimensions}` },
      { code: 'P2', name: 'Fixations & tolérances d’emboîtement', spec: `Optimisé sans support · ${d.material}` },
      { code: 'P3', name: 'Paramètres d’impression recommandés', spec: `Buse 0.4 mm · Couche 0.2 mm · Remplissage 20%` },
    ];
  }
  return [
    { code: 'P1', name: 'Parcours d’outil ébauche & finition', spec: `Programme ${d.file_format} · ${d.material}` },
    { code: 'P2', name: 'Perçages & poches de fixation', spec: `Encombrement brut : ${d.dimensions}` },
    { code: 'P3', name: 'Origine pièce & bridage CNC', spec: `Compatible GRBL / Mach3 / Candle` },
  ];
}

export const DesignsPage: React.FC = () => {
  const { user, setView, addToCart, showToast } = useApp();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [search, setSearch] = useState('');
  const [machine, setMachine] = useState('Toutes');
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [payMethod, setPayMethod] = useState<'WAVE' | 'ORANGE_MONEY'>('WAVE');
  const [paying, setPaying] = useState(false);
  const [checkoutSession, setCheckoutSession] = useState<CheckoutSession | null>(null);

  const loadDesigns = async () => {
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (machine !== 'Toutes') qs.set('machine', machine);
      const data = await apiRequest<{ designs: Design[] }>(`/api/designs?${qs.toString()}`);
      const list = data.designs || [];
      setDesigns(list);
      if (selectedDesign) {
        const updated = list.find((item) => item.id === selectedDesign.id);
        if (updated) setSelectedDesign(updated);
      }
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  useEffect(() => {
    loadDesigns();
  }, [search, machine, user]);

  const openDesign = (d: Design) => {
    setSelectedDesign(d);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuy = async (d: Design) => {
    if (!user) {
      setView('auth');
      showToast('Connectez-vous pour acheter ce design.', 'err');
      return;
    }
    setPaying(true);
    try {
      const res = await apiRequest<CheckoutSession & { alreadyUnlocked?: boolean }>('/api/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({ provider: payMethod, itemType: 'DESIGN', itemId: d.id }),
      });
      if (res.alreadyUnlocked || res.status === 'COMPLETED') {
        showToast(`Fichier « ${d.title} » débloqué.`);
        await loadDesigns();
      } else if (res.mode === 'LIVE' && res.launch_url) {
        window.location.href = res.launch_url;
      } else {
        setCheckoutSession(res);
      }
    } catch (e: any) {
      showToast(e.message, 'err');
    } finally {
      setPaying(false);
    }
  };

  const handleDownload = async (d: Design) => {
    try {
      await downloadProtectedFile(`/api/designs/${d.id}/download`, d.download_filename);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  // ==================== VUE DÉDIÉE À UN DESIGN (STYLE PRINTABLES / MAKERWORLD) ====================
  if (selectedDesign) {
    const parts = getDesignParts(selectedDesign);
    return (
      <section className="view animate-view">
        <div className="course-detail-hero">
          <div className="container">
            <button
              type="button"
              className="course-back-btn"
              onClick={() => {
                setSelectedDesign(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              ← Retour aux designs
            </button>
            <div className="course-detail-badges">
              <span>{selectedDesign.machine_type}</span>
              <span>{selectedDesign.file_format}</span>
              <span>{selectedDesign.material}</span>
              <span>{selectedDesign.dimensions}</span>
            </div>
            <h1>{selectedDesign.title}</h1>
            <p className="course-detail-lead">{selectedDesign.summary}</p>
            <div className="course-detail-trainer">
              Créateur : <strong>{selectedDesign.trainer_name}</strong> · Fichier livré :{' '}
              <code>{selectedDesign.download_filename}</code>
            </div>
          </div>
        </div>

        <div className="container course-detail-layout">
          <div className="course-detail-main">
            {/* Aperçu visuel grand format */}
            <div className="panel fade-up">
              <div className="chart-head" style={{ marginBottom: 14 }}>
                <h3 style={{ margin: 0 }}>Aperçu du plan &amp; géométrie</h3>
                <span className="badge">{selectedDesign.file_format}</span>
              </div>
              <div
                className="design-detail-stage"
                dangerouslySetInnerHTML={{ __html: selectedDesign.svg_preview || '' }}
              />
            </div>

            {/* Pièces & composants inclus */}
            <div className="panel" style={{ marginTop: 20 }}>
              <h3 style={{ margin: '0 0 14px', color: '#063320' }}>
                Pièces &amp; éléments inclus ({parts.length})
              </h3>
              <div className="course-chapters-list">
                {parts.map((p) => (
                  <div key={p.code} className={`course-chapter-row ${selectedDesign.unlocked ? '' : 'is-locked'}`} style={{ cursor: 'default' }}>
                    <div className="chapter-row-left">
                      <span className="chapter-num">{p.code}</span>
                      <div>
                        <strong>{p.name}</strong>
                        <small>{p.spec}</small>
                      </div>
                    </div>
                    <span className="chapter-status-tag">
                      {selectedDesign.unlocked ? 'Prêt' : 'Inclus'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Fiche technique */}
            <div className="panel" style={{ marginTop: 20 }}>
              <h3 style={{ margin: '0 0 14px', color: '#063320' }}>Fiche technique FabLab</h3>
              <div className="design-specs-grid">
                <div><span>Machine</span><strong>{selectedDesign.machine_type}</strong></div>
                <div><span>Format fichier</span><strong>{selectedDesign.file_format}</strong></div>
                <div><span>Matériau conseillé</span><strong>{selectedDesign.material}</strong></div>
                <div><span>Dimensions</span><strong>{selectedDesign.dimensions}</strong></div>
              </div>
            </div>
          </div>

          {/* Colonne latérale sticky : Wave / Orange Money ou Téléchargement */}
          <aside className="course-detail-sidebar">
            <div className="panel course-purchase-card">
              <div className="course-purchase-body">
                <div className="course-price-display">{formatFcfa(selectedDesign.price)}</div>

                {!selectedDesign.unlocked ? (
                  <>
                    <div className="course-included-badge">
                      Fichier complet ({selectedDesign.download_filename}) débloqué immédiatement après paiement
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
                      disabled={paying}
                      onClick={() => handleBuy(selectedDesign)}
                    >
                      {paying
                        ? 'Initialisation...'
                        : `Payer avec ${payMethod === 'WAVE' ? 'Wave' : 'Orange Money'} · ${formatFcfa(selectedDesign.price)}`}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ width: '100%' }}
                      onClick={() =>
                        addToCart({
                          kind: 'design',
                          id: selectedDesign.id,
                          title: selectedDesign.title,
                          price: selectedDesign.price,
                          meta: selectedDesign.machine_type,
                        })
                      }
                    >
                      + Ajouter au panier
                    </button>
                  </>
                ) : (
                  <>
                    <div className="course-unlocked-banner">
                      Modèle acquis · Téléchargement illimité actif
                    </div>
                    <button
                      type="button"
                      className="btn btn-violet"
                      style={{ width: '100%' }}
                      onClick={() => handleDownload(selectedDesign)}
                    >
                      ↓ Télécharger ({selectedDesign.download_filename})
                    </button>
                  </>
                )}

                <ul className="course-perks-list">
                  <li>Fichier vérifié pour les machines UniPod-UASZ</li>
                  <li>Téléchargement illimité depuis Mon Espace</li>
                  <li>Licence usage éducatif &amp; prototypage</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>

        <PaymentCheckoutModal
          session={checkoutSession}
          onClose={() => setCheckoutSession(null)}
          onCompleted={loadDesigns}
        />
      </section>
    );
  }

  // ==================== VUE CATALOGUE DES DESIGNS ====================
  return (
    <section className="view animate-view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content fade-up">
          <span className="hero-kicker">UniPod × UASZ</span>
          <h1>Designs &amp; Modèles</h1>
          <p className="hero-desc">Fichiers SVG, DXF, STL, NC prêts à fabriquer + générateur MakerCase.</p>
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
          <div className="etsy-search-pill" style={{ maxWidth: 320 }}>
            <input
              type="search"
              placeholder="Rechercher un modèle..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="etsy-grid" style={{ marginTop: 18 }}>
          {designs.map((d, idx) => (
            <article
              key={d.id}
              className={`etsy-card shein-card fade-up delay-${(idx % 4) + 1}`}
              style={{ cursor: 'pointer' }}
              onClick={() => openDesign(d)}
            >
              <div className="shein-media">
                <div className="etsy-thumb" dangerouslySetInnerHTML={{ __html: d.svg_preview || '' }} />
                <div className="shein-overlay">
                  <span className="shein-meta-line">{d.machine_type} · {d.file_format}</span>
                  <p className="shein-summary">{d.summary}</p>
                  <div className="shein-actions">
                    {d.unlocked ? (
                      <button
                        type="button"
                        className="shein-btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(d);
                        }}
                      >
                        ↓ Télécharger
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="shein-btn-ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart({ kind: 'design', id: d.id, title: d.title, price: d.price, meta: d.machine_type });
                          }}
                        >
                          + Panier
                        </button>
                        <button
                          type="button"
                          className="shein-btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDesign(d);
                          }}
                        >
                          Voir les pièces
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="etsy-body vcc-minimal">
                <h4 style={{ margin: 0 }}>{d.title}</h4>
                <strong className="vcc-price">{formatFcfa(d.price)}</strong>
              </div>
            </article>
          ))}
        </div>
      </div>

      <PaymentCheckoutModal
        session={checkoutSession}
        onClose={() => setCheckoutSession(null)}
        onCompleted={loadDesigns}
      />
    </section>
  );
};
