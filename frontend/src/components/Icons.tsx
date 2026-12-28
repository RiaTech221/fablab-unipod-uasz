import React from 'react';

export const DualBrandLogos: React.FC<{ dark?: boolean; compact?: boolean }> = ({ dark = false, compact = false }) => (
  <div className={`dual-logos ${dark ? 'dual-logos-dark' : ''} ${compact ? 'dual-logos-compact' : ''}`}>
    <img src="/logo-uasz.jpg" alt="Université Assane Seck de Ziguinchor" className="logo-uasz-img" />
    <span className="dual-logos-sep" aria-hidden="true" />
    <div className="brand-lockup-right">
      <img src="/logo-unipod.png" alt="UniPod" className="logo-unipod-clean" />
      <span className="brand-lockup-sub">FABLAB · UASZ</span>
    </div>
  </div>
);

export const CategoryVisual: React.FC<{ category: string }> = ({ category }) => {
  const c = category.toLowerCase();
  if (c.includes('3d')) {
    return (
      <div className="course-visual cv-3d">
        <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.2">
          <polygon points="40,12 66,26 66,54 40,68 14,54 14,26" />
          <polyline points="14,26 40,40 66,26" />
          <line x1="40" y1="40" x2="40" y2="68" />
        </svg>
        <span className="cv-tag">{category}</span>
      </div>
    );
  }
  if (c.includes('laser')) {
    return (
      <div className="course-visual cv-laser">
        <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.2">
          <line x1="40" y1="10" x2="40" y2="44" />
          <polygon points="32,44 48,44 40,56" fill="currentColor" fillOpacity="0.25" />
          <line x1="16" y1="64" x2="64" y2="64" />
          <circle cx="40" cy="64" r="4" fill="currentColor" />
        </svg>
        <span className="cv-tag">{category}</span>
      </div>
    );
  }
  if (c.includes('cnc')) {
    return (
      <div className="course-visual cv-cnc">
        <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="16" y="16" width="48" height="48" rx="8" />
          <circle cx="40" cy="40" r="14" />
          <circle cx="40" cy="40" r="4" fill="currentColor" />
        </svg>
        <span className="cv-tag">{category}</span>
      </div>
    );
  }
  if (c.includes('électro') || c.includes('electro')) {
    return (
      <div className="course-visual cv-elec">
        <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="24" y="24" width="32" height="32" rx="4" />
          <line x1="32" y1="12" x2="32" y2="24" /><line x1="48" y1="12" x2="48" y2="24" />
          <line x1="32" y1="56" x2="32" y2="68" /><line x1="48" y1="56" x2="48" y2="68" />
          <line x1="12" y1="32" x2="24" y2="32" /><line x1="12" y1="48" x2="24" y2="48" />
          <line x1="56" y1="32" x2="68" y2="32" /><line x1="56" y1="48" x2="68" y2="48" />
        </svg>
        <span className="cv-tag">{category}</span>
      </div>
    );
  }
  return (
    <div className="course-visual cv-cad">
      <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.2">
        <rect x="14" y="20" width="52" height="40" rx="6" />
        <line x1="14" y1="34" x2="66" y2="34" />
        <circle cx="30" cy="48" r="6" />
        <line x1="42" y1="45" x2="58" y2="45" />
        <line x1="42" y1="52" x2="54" y2="52" />
      </svg>
      <span className="cv-tag">{category}</span>
    </div>
  );
};


export const SidebarIcon: React.FC<{ name: string }> = ({ name }) => {
  const props = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (name) {
    case 'overview':
      return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>;
    case 'parc':
      return <svg {...props}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>;
    case 'users':
      return <svg {...props}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'catalog':
    case 'courses':
      return <svg {...props}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>;
    case 'designs':
      return <svg {...props}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>;
    case 'operations':
    case 'bookings':
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'services':
      return <svg {...props}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
    case 'finance':
    case 'sales':
      return <svg {...props}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>;
    default:
      return <svg {...props}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>;
  }
};
