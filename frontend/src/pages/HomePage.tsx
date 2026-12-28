import React from 'react';
import { CategoryVisual } from '../components/Icons';
import { useApp } from '../context/AppContext';
import type { AppView } from '../types';

const PILLARS: { view: AppView; category: string; title: string; subtitle: string }[] = [
  { view: 'catalog', category: 'Impression 3D', title: 'Formations', subtitle: 'Parcours pratiques en ligne' },
  { view: 'designs', category: 'Découpe Laser', title: 'Designs & MakerCase', subtitle: 'Plans STL, SVG et DXF' },
  { view: 'machines', category: 'Fraiseuse CNC', title: 'Parc Machines', subtitle: 'Réservation sur le campus' },
  { view: 'forum', category: 'Électronique', title: 'Communauté', subtitle: 'Entraide et projets UASZ' },
];

const TEAM_MEMBERS = [
  {
    initials: 'DD',
    name: 'Formateur UNIPOD-UASZ',
    tag: 'Responsable FabLab',
    role: 'Découpe laser, impression 3D et modélisation MakerCase.',
  },
  {
    initials: 'CM',
    name: 'Claire Martin',
    tag: 'Mentore Électronique',
    role: 'Électronique embarquée, Arduino, KiCad et prototypage.',
  },
  {
    initials: 'AK',
    name: 'Aminata Koné',
    tag: 'Designeuse CAO',
    role: 'Conception 3D, communauté forum et ateliers débutants.',
  },
];

export const HomePage: React.FC = () => {
  const { user, setView } = useApp();

  return (
    <section className="view animate-view">
      {/* 1. HERO ÉPURÉ */}
      <div className="hero-banner hero-modern home-hero">
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-content fade-up">
            <span className="hero-kicker">Université Assane Seck de Ziguinchor · UniPod</span>
            <h1>L&apos;innovation numérique au cœur de l&apos;UASZ.</h1>
            <p className="hero-desc">
              Apprenez, concevez et prototypez sur nos machines de fabrication numérique.
            </p>
            <div className="hero-pills">
              <button type="button" className="hero-pill-btn" onClick={() => setView('catalog')}>
                Explorer les formations
              </button>
              <button type="button" className="hero-pill-ghost" onClick={() => setView('machines')}>
                Réserver une machine
              </button>
            </div>
          </div>

          <div className="hero-stats-card fade-up delay-1">
            <div className="hero-stat-item">
              <strong>3D · Laser</strong>
              <span>Fabrication</span>
            </div>
            <div className="hero-stat-item">
              <strong>CNC · IoT</strong>
              <span>Prototypage</span>
            </div>
            <div className="hero-stat-item">
              <strong>100%</strong>
              <span>Campus UASZ</span>
            </div>
            <div className="hero-stat-item">
              <strong>Ouvert</strong>
              <span>À tous</span>
            </div>
          </div>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      {/* 2. QUI SOMMES-NOUS ? — ULTRA ÉPURÉ */}
      <div className="container fab-story-section">
        <div className="fab-story-grid">
          <div className="fade-up">
            <span className="fab-section-kicker">Qui sommes-nous ?</span>
            <h2 className="fab-section-title">
              <span className="uasz-hl">La Fabrique</span> de l&apos;Innovation
            </h2>
            <p className="fab-story-text">
              Le hub FabLab ouvert de l&apos;UASZ pour se former, concevoir et fabriquer de l&apos;idée au prototype.
            </p>
          </div>

          <div className="fab-hub-card fade-up delay-1">
            <div className="fab-hub-icon" aria-hidden="true">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 21h18" />
                <path d="M5 21V10" />
                <path d="M9 21V10" />
                <path d="M15 21V10" />
                <path d="M19 21V10" />
                <path d="M2 10l10-7 10 7H2z" />
              </svg>
            </div>
            <strong>Atelier &amp; Hub FabLab</strong>
            <span>Prototypage · Modélisation · Partage</span>
          </div>
        </div>

        {/* 2 CARTES HOVER-REVEAL (LE FABLAB / COMMENT REJOINDRE) */}
        <div className="fab-pill-cards">
          <div className="fab-hover-card fade-up">
            <div className="fab-hover-front">
              <h3 className="fab-sub-title" style={{ margin: 0 }}>
                Le <span className="uasz-hl">FabLab</span>
              </h3>
              <span className="fab-hover-hint">Survoler →</span>
            </div>
            <p className="fab-hover-reveal">
              Atelier « Do It Yourself » équipé d&apos;imprimantes 3D, découpeuse laser, fraiseuses CNC et stations électroniques.
            </p>
          </div>

          <div className="fab-hover-card fade-up delay-1">
            <div className="fab-hover-front">
              <h3 className="fab-sub-title" style={{ margin: 0 }}>
                Comment rejoindre ?
              </h3>
              <span className="fab-hover-hint">Survoler →</span>
            </div>
            <p className="fab-hover-reveal">
              Suivez une formation en ligne, préparez vos plans MakerCase puis réservez votre créneau machine.
            </p>
          </div>
        </div>
      </div>

      {/* 3. POUR QUI ? — AÉRÉ */}
      <div className="fab-soft-band">
        <div className="container fab-forwho-section">
          <div className="fab-forwho-head fade-up">
            <h2 className="fab-section-title" style={{ margin: 0 }}>
              Pour <span className="uasz-hl">qui ?</span>
            </h2>
            <p className="fab-forwho-sub">Étudiants, chercheurs, artisans et entrepreneurs.</p>
          </div>

          <div className="fab-forwho-two">
            <div className="fab-forwho-card fade-up delay-1">
              <div className="fab-forwho-circle" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </div>
              <h4>Étudiants &amp; Apprenants</h4>
              <button type="button" className="btn btn-violet btn-sm" onClick={() => setView('catalog')}>
                Accéder aux cours
              </button>
            </div>

            <div className="fab-forwho-card fade-up delay-2">
              <div className="fab-forwho-circle" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </div>
              <h4>Formateurs &amp; Créateurs</h4>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setView(user?.role === 'trainer' ? 'trainer' : 'auth')}
              >
                Devenir formateur
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. NOS 4 PÔLES (100% VISUEL HOVER-REVEAL) */}
      <div className="container home-section">
        <div className="home-sec-head fade-up">
          <h2>Nos pôles</h2>
        </div>
        <div className="pillars-grid">
          {PILLARS.map((p, i) => (
            <button
              key={p.title}
              type="button"
              className={`pillar-card shein-pillar fade-up delay-${(i % 4) + 1}`}
              onClick={() => setView(p.view)}
            >
              <div className="shein-media">
                <CategoryVisual category={p.category} />
                <div className="shein-overlay">
                  <span>{p.subtitle}</span>
                  <em>Découvrir →</em>
                </div>
              </div>
              <div className="pillar-body">
                <strong>{p.title}</strong>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 5. L'ÉQUIPE DU FABLAB (DÉGRADÉ VERT UASZ + DÉTAILS AU SURVOL) */}
      <div className="fab-team-band">
        <div className="container">
          <h2 className="fab-team-heading fade-up">
            <span className="uasz-hl-light">L&apos;équipe</span> du FabLab
          </h2>
          <div className="fab-team-grid">
            {TEAM_MEMBERS.map((member, idx) => (
              <div key={member.initials} className={`fab-team-card fab-team-clean fade-up delay-${idx + 1}`}>
                <div className="fab-team-avatar">{member.initials}</div>
                <h4>{member.name}</h4>
                <span className="fab-team-tag">{member.tag}</span>
                <p className="fab-team-bio">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
