import React, { useState } from 'react';
import { apiRequest } from '../api/client';
import { DualBrandLogos } from '../components/Icons';
import { useApp } from '../context/AppContext';
import type { User } from '../types';

export const AuthPage: React.FC = () => {
  const { setView, loginSuccess, showToast } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'trainer'>('student');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      loginSuccess(res.token, res.user);
    } catch (err: any) {
      showToast(err.message, 'err');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role, bio }),
      });
      loginSuccess(res.token, res.user);
    } catch (err: any) {
      showToast(err.message, 'err');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="view animate-view">
      <div className="auth-page-wrap auth-fullscreen">
        <div className="auth-split-card auth-split-fullscreen">
          <div className="auth-visual-side">
            <div className="hero-orb hero-orb-1" aria-hidden="true" />
            <div className="hero-orb hero-orb-2" aria-hidden="true" />

            <button type="button" className="auth-back-btn" onClick={() => setView('catalog')}>
              ← Retour à l&apos;accueil
            </button>

            <div className="auth-visual-content fade-up">
              <div style={{ marginBottom: 26 }}>
                <DualBrandLogos dark />
              </div>
              <h2>Espace UniPod × UASZ</h2>
              <p>Formations, modèles numériques et réservation de machines en un seul accès.</p>
            </div>

            <div className="auth-visual-foot">
              Université Assane Seck de Ziguinchor · L&apos;Excellence, ma référence
            </div>

            <div className="auth-wave-wrap" aria-hidden="true">
              <svg className="auth-wave-layer auth-wave-back" viewBox="0 0 140 1600" preserveAspectRatio="none">
                <path
                  d="M140,0 L140,1600 L58,1600 C10,1400 106,1200 58,1000 C10,800 106,600 58,400 C10,200 106,0 58,0 Z"
                  fill="rgba(124, 194, 46, 0.32)"
                />
              </svg>
              <svg className="auth-wave-layer auth-wave-front" viewBox="0 0 140 1600" preserveAspectRatio="none">
                <path
                  d="M140,0 L140,1600 L72,1600 C24,1400 116,1200 72,1000 C24,800 116,600 72,400 C24,200 116,0 72,0 Z"
                  fill="#ffffff"
                />
              </svg>
            </div>
          </div>

          <div className="auth-form-side">
            <div className="auth-form-inner fade-up delay-1">
              <div className="auth-tabs" style={{ marginBottom: 26 }}>
                <button type="button" className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>
                  Connexion
                </button>
                <button type="button" className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>
                  Inscription
                </button>
              </div>

              {tab === 'login' ? (
                <form className="form-stack" onSubmit={handleLogin}>
                  <h3 style={{ margin: '0 0 14px', fontSize: 26 }}>Connexion</h3>
                  <label>
                    Email
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="prenom.nom@univ-zig.sn"
                    />
                  </label>
                  <label>
                    Mot de passe
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </label>
                  <button type="submit" className="btn btn-violet" style={{ padding: 13, marginTop: 8 }} disabled={loading}>
                    {loading ? 'Connexion...' : 'Se connecter'}
                  </button>
                </form>
              ) : (
                <form className="form-stack" onSubmit={handleRegister}>
                  <h3 style={{ margin: '0 0 14px', fontSize: 26 }}>Créer un compte</h3>
                  <label>
                    Nom complet *
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
                  </label>
                  <label>
                    Email *
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom.nom@univ-zig.sn" />
                  </label>
                  <label>
                    Mot de passe *
                    <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 caractères min." />
                  </label>
                  <label>
                    Profil *
                    <select value={role} onChange={(e) => setRole(e.target.value as 'student' | 'trainer')}>
                      <option value="student">Étudiant / Apprenant</option>
                      <option value="trainer">Formateur / Encadrant</option>
                    </select>
                  </label>
                  <label>
                    Spécialité
                    <input type="text" value={bio} onChange={(e) => setBio(e.target.value)} />
                  </label>
                  <button type="submit" className="btn btn-violet" style={{ padding: 13, marginTop: 8 }} disabled={loading}>
                    {loading ? 'Création...' : 'Créer mon compte'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
