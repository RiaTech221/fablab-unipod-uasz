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
