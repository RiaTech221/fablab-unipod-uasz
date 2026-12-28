import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export const ProfileMenu: React.FC<{ onOpenProfile: () => void }> = ({ onOpenProfile }) => {
  const { user, logout } = useApp();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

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
              onOpenProfile();
            }}
          >
            Mon profil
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
    </div>
  );
};
