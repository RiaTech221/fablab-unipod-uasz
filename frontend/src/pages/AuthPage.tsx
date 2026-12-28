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
      <div className="auth-page-wrap">
        <div className="auth-split-card fade-up">
          <div className="auth-visual-side">
            <button type="button" className="auth-back-btn" onClick={() => setView('catalog')}>
              ← Accueil
            </button>
            <div className="auth-visual-content">
              <div style={{ marginBottom: 22 }}>
                <DualBrandLogos dark />
              </div>
              <h2>Espace UniPod × UASZ</h2>
              <p>Formations, modèles numériques et réservation de machines en un seul accès.</p>
            </div>
            <div className="auth-visual-foot">
              Université Assane Seck de Ziguinchor · L&apos;Excellence, ma référence
            </div>
          </div>

          <div className="auth-form-side">
            <div className="auth-tabs" style={{ marginBottom: 24 }}>
              <button type="button" className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>
                Connexion
              </button>
              <button type="button" className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>
                Inscription
              </button>
            </div>

            {tab === 'login' ? (
              <form className="form-stack" onSubmit={handleLogin}>
                <h3 style={{ margin: '0 0 12px' }}>Connexion</h3>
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
                <button type="submit" className="btn btn-violet" style={{ padding: 12, marginTop: 6 }} disabled={loading}>
                  {loading ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>
            ) : (
              <form className="form-stack" onSubmit={handleRegister}>
                <h3 style={{ margin: '0 0 12px' }}>Créer un compte</h3>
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
                <button type="submit" className="btn btn-violet" style={{ padding: 12, marginTop: 6 }} disabled={loading}>
                  {loading ? 'Création...' : 'Créer mon compte'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
