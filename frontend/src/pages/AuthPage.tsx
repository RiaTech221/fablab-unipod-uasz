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

  const doLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      loginSuccess(res.token, res.user);
    } catch (err: any) {
      showToast(err.message, 'err');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    doLogin(email, password);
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
              ← Retour à la vitrine
            </button>
            <div className="auth-visual-content">
              <img src="/logo.jpg" alt="Logo UNIPOD-UASZ" className="brand-logo-img" style={{ width: 58, height: 58, marginBottom: 16 }} />
              <h2>FabLab UNIPOD-UASZ</h2>
              <p>Accédez à votre espace personnel selon votre profil : Apprenant, Formateur ou Administrateur.</p>
              <ul className="auth-perks">
                <li><span>✓</span> Formations pratiques dès 1 000 FCFA</li>
                <li><span>✓</span> Designs MakerCase, STL &amp; DXF prêts à l&apos;emploi</li>
                <li><span>✓</span> Réservation de machines &amp; forum d&apos;entraide</li>
              </ul>
            </div>
            <div className="auth-visual-foot">Université Assane Seck de Ziguinchor · Wave · Orange Money</div>
          </div>

          <div className="auth-form-side">
            <div className="auth-tabs" style={{ marginBottom: 22 }}>
              <button type="button" className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>
                Connexion
              </button>
              <button type="button" className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>
                Inscription
              </button>
            </div>

            {tab === 'login' ? (
              <form className="form-stack" onSubmit={handleLogin}>
                <h3 style={{ margin: '0 0 4px' }}>Bon retour parmi nous</h3>
                <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--muted)' }}>
                  Connectez-vous pour accéder à votre espace.
                </p>
                <label>
                  Adresse email
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@uasz.sn" />
                </label>
                <label>
                  Mot de passe
                  <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                </label>
                <button type="submit" className="btn btn-violet" style={{ padding: 12 }} disabled={loading}>
                  {loading ? 'Connexion...' : 'Se connecter'}
                </button>
                <div className="demo-box">
                  <span>Accès rapide démo (mot de passe : <code>demo1234</code>) :</span>
                  <div className="demo-btns">
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => doLogin('admin@fablab.com', 'demo1234')}>Admin</button>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => doLogin('formateur@fablab.com', 'demo1234')}>Formateur</button>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => doLogin('apprenant@fablab.com', 'demo1234')}>Apprenant</button>
                  </div>
                </div>
              </form>
            ) : (
              <form className="form-stack" onSubmit={handleRegister}>
                <h3 style={{ margin: '0 0 4px' }}>Créer un compte</h3>
                <label>
                  Nom complet *
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label>
                  Adresse email *
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label>
                  Mot de passe *
                  <input type="password" required minLength={4} value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                <label>
                  Mon profil *
                  <select value={role} onChange={(e) => setRole(e.target.value as 'student' | 'trainer')}>
                    <option value="student">Apprenant / Étudiant UASZ</option>
                    <option value="trainer">Formateur / Créateur</option>
                  </select>
                </label>
                <label>
                  Spécialité
                  <input type="text" value={bio} onChange={(e) => setBio(e.target.value)} />
                </label>
                <button type="submit" className="btn btn-violet" style={{ padding: 12 }} disabled={loading}>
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
