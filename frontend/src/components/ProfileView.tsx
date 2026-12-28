import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrateur',
  trainer: 'Formateur / Encadrant',
  student: 'Étudiant / Apprenant',
};

export const ProfileView: React.FC = () => {
  const { user, refreshMe, logout, showToast } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setBio(user?.bio || '');
  }, [user]);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/trainer/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, bio }),
      });
      await refreshMe();
      showToast('Profil enregistré avec succès.');
    } catch (err: any) {
      showToast(err.message || 'Impossible de mettre à jour le profil', 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fade-up profile-page-wrap">
      <div className="profile-hero-card">
        <div className="profile-avatar-lg">{initials}</div>
        <div className="profile-hero-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: 22, color: '#ffffff' }}>{user?.name}</h3>
            <span className="profile-role-pill">{ROLE_LABELS[user?.role || 'student'] || user?.role}</span>
          </div>
          <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.84)', fontSize: 13.5 }}>{user?.email}</p>
        </div>
      </div>

      <div className="profile-grid">
        <div className="panel">
          <div className="chart-head">
            <h3>Informations personnelles</h3>
          </div>
          <form className="form-stack" onSubmit={handleSave}>
            <label>
              Nom complet
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Adresse email
              <input type="email" value={user?.email || ''} disabled style={{ background: '#f4faf6', color: 'var(--muted)' }} />
            </label>
            <label>
              Fonction / Spécialité
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Décrivez votre rôle, filière ou domaine d'expertise au FabLab UniPod-UASZ..."
              />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button type="submit" className="btn btn-violet" disabled={saving}>
                {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </form>
        </div>

        <div className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
          <div>
            <div className="chart-head">
              <h3>Compte &amp; Sécurité</h3>
            </div>
            <div className="profile-meta-list">
              <div className="profile-meta-row">
                <span>Rôle attribué</span>
                <strong>{ROLE_LABELS[user?.role || 'student'] || user?.role}</strong>
              </div>
              <div className="profile-meta-row">
                <span>Établissement</span>
                <strong>Université Assane Seck de Ziguinchor</strong>
              </div>
              <div className="profile-meta-row">
                <span>Authentification</span>
                <span className="status-pill st-ok">Session JWT active</span>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #ebf3ee', paddingTop: 16 }}>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
              Déconnectez-vous en toute sécurité de votre session sur cet appareil.
            </p>
            <button type="button" className="btn btn-danger btn-sm" onClick={logout}>
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
