import React, { useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { useApp } from '../context/AppContext';
import type { AppView } from '../types';

export const TopUtility: React.FC = () => {
  const { user, setView, cart, setCartOpen, logout } = useApp();

  return (
    <div className="top-utility">
      <div className="container top-utility-inner">
        <button type="button" className="top-util-link" onClick={() => setView('forum')}>
          💬 Rejoindre la communauté UASZ
        </button>
        <div className="top-util-right">
          <button type="button" className="top-util-link" onClick={() => setCartOpen(true)}>
            🛒 Panier (<span>{cart.length}</span>)
          </button>
          {user ? (
            <>
              <button
                type="button"
                className="top-util-link"
                onClick={() =>
                  setView(user.role === 'admin' ? 'admin' : user.role === 'trainer' ? 'trainer' : 'my-courses')
                }
              >
                👤 {user.name} ({user.role})
              </button>
              <button type="button" className="top-util-link" onClick={logout}>
                Déconnexion
              </button>
            </>
          ) : (
            <button type="button" className="top-util-link" onClick={() => setView('auth')}>
              👤 Accès membre
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const Navbar: React.FC = () => {
  const { user, view, setView } = useApp();

  const items: { id: AppView; label: string }[] = [
    { id: 'about', label: 'Le Fablab' },
    { id: 'catalog', label: 'Formations' },
    { id: 'designs', label: 'Projets & Designs' },
    { id: 'machines', label: 'Nos machines' },
    { id: 'forum', label: 'Forum' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <div className="brand" onClick={() => setView('catalog')}>
          <img src="/logo.jpg" alt="Logo UNIPOD-UASZ" className="brand-logo-img" />
          <div className="brand-stack">
            <span className="bs-top">FABLAB</span>
            <span className="bs-mid">UNIPOD-UASZ</span>
            <span className="bs-sub">Université Assane Seck</span>
          </div>
          <div className="brand-sep" />
          <span className="brand-title">Le Fablab</span>
        </div>

        <nav className="nav-links">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${view === item.id ? 'active' : ''}`}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </button>
          ))}
          {user?.role === 'student' && (
            <button
              type="button"
              className={`nav-btn ${view === 'my-courses' ? 'active' : ''}`}
              onClick={() => setView('my-courses')}
            >
              Mon Espace
            </button>
          )}
          {user?.role === 'trainer' && (
            <button
              type="button"
              className={`nav-btn ${view === 'trainer' ? 'active' : ''}`}
              onClick={() => setView('trainer')}
            >
              Formateur
            </button>
          )}
          {user?.role === 'admin' && (
            <button
              type="button"
              className={`nav-btn ${view === 'admin' ? 'active' : ''}`}
              onClick={() => setView('admin')}
            >
              Admin
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

export const Footer: React.FC = () => {
  const { setView } = useApp();
  return (
    <footer className="fab-footer">
      <div className="fab-footer-top">
        <div className="container">
          <div className="star-divider" style={{ marginBottom: 14 }}>
            ✳
          </div>
          <h2 className="fab-footer-brand">UNIPOD-UASZ</h2>
          <div className="fab-footer-cols">
            <div>
              <h4>Adresse</h4>
              <p>
                Université Assane Seck de Ziguinchor
                <br />
                BP 523, Ziguinchor · Sénégal
              </p>
            </div>
            <div>
              <h4>Horaires</h4>
              <p>
                Lundi - Jeudi : 8h30 à 18h30
                <br />
                Vendredi : 8h30 - 13h et 15h - 18h
                <br />
                Samedi : 9h à 14h (Ateliers)
              </p>
            </div>
            <div>
              <h4>Contact</h4>
              <p>Vous avez une question, un projet, une suggestion ?</p>
              <button type="button" className="btn btn-violet btn-sm" onClick={() => setView('contact')}>
                Contactez-nous
              </button>
            </div>
            <div>
              <h4>La FAQ du Fablab</h4>
              <p>Les réponses à toutes les questions fréquemment posées.</p>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setView('contact')}>
                Trouvez vos réponses
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="container fab-footer-bottom">
        <span>© 2026 FabLab UNIPOD-UASZ · Formations, Modélisation, Forum &amp; Machines</span>
        <span>Université Assane Seck de Ziguinchor · Charte Verte UASZ</span>
      </div>
    </footer>
  );
};

export const CartDrawer: React.FC = () => {
  const { user, cart, cartOpen, setCartOpen, removeFromCart, clearCart, setView, showToast } = useApp();
  const [method, setMethod] = useState('Wave');
  const [loading, setLoading] = useState(false);

  if (!cartOpen) return null;
  const total = cart.reduce((acc, item) => acc + item.price, 0);

  const handleCheckout = async () => {
    if (!user) {
      setCartOpen(false);
      setView('auth');
      showToast('Connectez-vous pour finaliser votre commande.', 'err');
      return;
    }
    setLoading(true);
    try {
      for (const item of cart) {
        if (item.kind === 'course') {
          await apiRequest(`/api/courses/${item.id}/enroll`, {
            method: 'POST',
            body: JSON.stringify({ paymentMethod: method }),
          });
        } else {
          await apiRequest(`/api/designs/${item.id}/buy`, {
            method: 'POST',
            body: JSON.stringify({ paymentMethod: method }),
          });
        }
      }
      clearCart();
      setCartOpen(false);
      showToast('Commande validée ! Vos accès sont débloqués.');
      setView('my-courses');
    } catch (e: any) {
      showToast(e.message || 'Erreur lors du paiement', 'err');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="drawer" role="dialog" aria-modal="true">
      <div className="drawer-backdrop" onClick={() => setCartOpen(false)} />
      <div className="drawer-panel">
        <div className="drawer-head">
          <h3>🛒 Mon Panier</h3>
          <button type="button" className="modal-close" style={{ position: 'static' }} onClick={() => setCartOpen(false)}>
            &times;
          </button>
        </div>
        <div className="drawer-body">
          {cart.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>Votre panier est vide.</p>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.kind}-${item.id}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 0',
                  borderBottom: '1px solid var(--border)',
                  gap: 10,
                }}
              >
                <div>
                  <strong style={{ fontSize: 14 }}>{item.title}</strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {item.kind === 'course' ? 'Formation' : 'Design'} · {formatFcfa(item.price)}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeFromCart(item.kind, item.id)}
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
        {cart.length > 0 && (
          <div className="drawer-foot">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontWeight: 700 }}>
              <span>Total</span>
              <span>{formatFcfa(total)}</span>
            </div>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginBottom: 10 }}
            >
              <option value="Wave">Wave Sénégal</option>
              <option value="Orange Money">Orange Money</option>
              <option value="Carte Bancaire">Carte Bancaire</option>
            </select>
            <button type="button" className="btn btn-violet" style={{ width: '100%' }} disabled={loading} onClick={handleCheckout}>
              {loading ? 'Validation...' : `Payer ${formatFcfa(total)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type === 'err' ? 'toast-error' : 'toast-success'}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
};
