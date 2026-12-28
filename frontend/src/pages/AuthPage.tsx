import React, { useState } from 'react';
import { apiRequest } from '../api/client';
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
    <section className="view">
      <div className="auth-page-wrap">
        <div className="auth-split-card">
          <div className="auth-visual-side">
            <button type="button" className="auth-back-btn" onClick={() => setView('catalog')}>
              ← Retour à l&apos;accueil
            </button>
            <div className="auth-visual-content">
              <img
                src="/logo.jpg"
                alt="Logo UNIPOD-UASZ"
                className="brand-logo-img"
                style={{ width: 64, height: 64, marginBottom: 18, border: '2px solid rgba(255,255,255,0.35)' }}
              />
              <h2>FabLab UNIPOD-UASZ</h2>
              <p>
                Plateforme numérique de formation, de conception et de prototypage de l&apos;Université Assane Seck de Ziguinchor.
              </p>
              <ul className="auth-perks">
                <li><span>✓</span> Parcours de formation certifiants</li>
                <li><span>✓</span> Modèles numériques prêts à fabriquer</li>
                <li><span>✓</span> Réservation des équipements du FabLab</li>
              </ul>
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
                <h3 style={{ margin: '0 0 4px' }}>Accès membre</h3>
                <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--muted)' }}>
                  Connectez-vous avec vos identifiants pour accéder à votre espace personnel.
                </p>
                <label>
                  Adresse email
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
                <h3 style={{ margin: '0 0 4px' }}>Créer un compte</h3>
                <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--muted)' }}>
                  Rejoignez la communauté du FabLab UNIPOD-UASZ.
                </p>
                <label>
                  Nom complet *
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Aminata Diallo" />
                </label>
                <label>
                  Adresse email *
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom.nom@univ-zig.sn" />
                </label>
                <label>
                  Mot de passe *
                  <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 caractères minimum" />
                </label>
                <label>
                  Profil *
                  <select value={role} onChange={(e) => setRole(e.target.value as 'student' | 'trainer')}>
                    <option value="student">Étudiant / Apprenant</option>
                    <option value="trainer">Formateur / Encadrant</option>
                  </select>
                </label>
                <label>
                  Filière ou spécialité
                  <input type="text" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Ex: Génie Informatique, Physique, Électronique..." />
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
