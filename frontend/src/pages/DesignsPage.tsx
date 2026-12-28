import React, { useEffect, useState } from 'react';
import { apiRequest, downloadProtectedFile, formatFcfa } from '../api/client';
import { DesignStudio } from '../components/DesignStudio';
import { CheckoutSession, PaymentCheckoutModal } from '../components/PaymentCheckoutModal';
import { useApp } from '../context/AppContext';
import type { Design } from '../types';

const MACHINES = ['Toutes', 'Découpe Laser', 'Impression 3D', 'Fraiseuse CNC'];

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
      showToast('Connectez-vous pour débloquer ce design.', 'err');
      return;
    }
    setPaying(true);
    try {
      const res = await apiRequest<CheckoutSession & { alreadyUnlocked?: boolean }>('/api/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({ provider: payMethod, itemType: 'DESIGN', itemId: d.id }),
      });
      if (res.alreadyUnlocked || res.status === 'COMPLETED') {
        showToast(`Modèle « ${d.title} » débloqué !`);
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

  // ==================== STUDIO PARAMÉTRIQUE STYLE MAKERCASE ====================
  if (selectedDesign) {
    return (
      <>
        <DesignStudio
          design={selectedDesign}
          payMethod={payMethod}
          paying={paying}
          onPayMethodChange={setPayMethod}
          onBuy={handleBuy}
          onAddToCart={(d) =>
            addToCart({ kind: 'design', id: d.id, title: d.title, price: d.price, meta: d.machine_type })
          }
          onBack={() => {
            setSelectedDesign(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
        <PaymentCheckoutModal
          session={checkoutSession}
          onClose={() => setCheckoutSession(null)}
          onCompleted={loadDesigns}
        />
      </>
    );
  }

  // ==================== GALERIE DES DESIGNS ====================
  return (
    <section className="view animate-view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content fade-up">
          <span className="hero-kicker">UniPod × UASZ · Studio Paramétrique</span>
          <h1>Designs &amp; Modèles</h1>
          <p className="hero-desc">
            Cliquez sur un modèle pour ajuster ses dimensions en 3D, visualiser chaque face et exporter en SVG ou DXF.
          </p>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container page-pad">
        <div className="toolbar">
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

        <div className="etsy-grid" style={{ marginTop: 22 }}>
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
                      <>
                        <button
                          type="button"
                          className="shein-btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDesign(d);
                          }}
                        >
                          Ouvrir le Studio
                        </button>
                        <button
                          type="button"
                          className="shein-btn-ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(d);
                          }}
                        >
                          ↓ Fichier
                        </button>
                      </>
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
                          Personnaliser →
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
