import React, { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';

export const ProfileMenu: React.FC = () => {
  const { user, logout, refreshMe, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setName(user?.name || '');
    setBio(user?.bio || '');
  }, [user]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/trainer/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, bio }),
      });
      await refreshMe();
      setEditOpen(false);
      showToast('Profil mis à jour.');
    } catch (err: any) {
      showToast(err.message || 'Erreur lors de la mise à jour', 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-menu-wrap" ref={menuRef}>
      <button
        type="button"
        className="profile-icon-btn"
        aria-label="Menu profil"
        title={user?.name || 'Profil'}
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </button>

      {open && (
        <div className="profile-dropdown fade-up">
          <div className="profile-dropdown-head">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
          <button
            type="button"
            className="profile-dropdown-item"
            onClick={() => {
              setOpen(false);
              setEditOpen(true);
            }}
          >
            Modifier le profil
          </button>
          <button
            type="button"
            className="profile-dropdown-item profile-dropdown-danger"
            onClick={() => {
              setOpen(false);
              logout();
            }}
          >
            Déconnexion
          </button>
        </div>
      )}

      {editOpen && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-backdrop" onClick={() => setEditOpen(false)} />
          <div className="modal-card">
            <button type="button" className="modal-close" onClick={() => setEditOpen(false)}>&times;</button>
            <h3 style={{ marginTop: 0 }}>Modifier mon profil</h3>
            <form className="form-stack" onSubmit={handleSaveProfile}>
              <label>
                Nom complet
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                Bio / Fonction
                <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditOpen(false)}>Annuler</button>
                <button type="submit" className="btn btn-violet btn-sm" disabled={saving}>
                  {saving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
