import React from 'react';
import { CategoryVisual } from '../components/Icons';
import { useApp } from '../context/AppContext';

export const HomePage: React.FC = () => {
  const { user, setView, siteContent } = useApp();

  return (
    <section className="view animate-view">
      {/* 1. HERO ÉPURÉ */}
      <div className="hero-banner hero-modern home-hero">
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-content fade-up">
            <span className="hero-kicker">{siteContent.heroKicker}</span>
            <h1>{siteContent.heroTitle}</h1>
            <p className="hero-desc">{siteContent.heroDesc}</p>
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

      {/* 2. QUI SOMMES-NOUS ? — ÉDITABLE PAR L'ADMIN */}
      <div className="container fab-story-section">
        <div className="fab-story-grid">
          <div className="fade-up">
            <span className="fab-section-kicker">{siteContent.aboutKicker}</span>
            <h2 className="fab-section-title">
              <span className="uasz-hl">{siteContent.aboutHighlight}</span> {siteContent.aboutTitleSuffix}
            </h2>
            <p className="fab-story-text">{siteContent.aboutText}</p>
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
            <strong>{siteContent.hubTitle}</strong>
            <span>{siteContent.hubSubtitle}</span>
          </div>
        </div>

        {/* 2 CARTES HOVER-REVEAL (LE FABLAB / COMMENT REJOINDRE) */}
        <div className="fab-pill-cards">
          <div className="fab-hover-card fade-up">
            <div className="fab-hover-front">
              <h3 className="fab-sub-title" style={{ margin: 0 }}>
                Le <span className="uasz-hl">{siteContent.fablabCardTitle}</span>
              </h3>
              <span className="fab-hover-hint">Survoler →</span>
            </div>
            <p className="fab-hover-reveal">{siteContent.fablabCardText}</p>
          </div>

          <div className="fab-hover-card fade-up delay-1">
            <div className="fab-hover-front">
              <h3 className="fab-sub-title" style={{ margin: 0 }}>
                {siteContent.joinCardTitle}
              </h3>
              <span className="fab-hover-hint">Survoler →</span>
            </div>
            <p className="fab-hover-reveal">{siteContent.joinCardText}</p>
          </div>
        </div>
      </div>

      {/* 3. POUR QUI ? — ÉDITABLE PAR L'ADMIN */}
      <div className="fab-soft-band">
        <div className="container fab-forwho-section">
          <div className="fab-forwho-head fade-up">
            <h2 className="fab-section-title" style={{ margin: 0 }}>
              Pour <span className="uasz-hl">qui ?</span>
            </h2>
            <p className="fab-forwho-sub">{siteContent.forWhoSubtitle}</p>
          </div>

          <div className="fab-forwho-two">
            <div className="fab-forwho-card fade-up delay-1">
              <div className="fab-forwho-circle" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </div>
              <h4>{siteContent.forWhoStudentTitle}</h4>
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
              <h4>{siteContent.forWhoTrainerTitle}</h4>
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

      {/* 4. NOS 4 PÔLES (ÉDITABLES PAR L'ADMIN) */}
      <div className="container home-section">
        <div className="home-sec-head fade-up">
          <h2>Nos pôles</h2>
        </div>
        <div className="pillars-grid">
          {siteContent.pillars.map((p, i) => (
            <button
              key={`${p.view}-${i}`}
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

      {/* 5. L'ÉQUIPE DU FABLAB (ÉDITABLE PAR L'ADMIN) */}
      <div className="fab-team-band">
        <div className="container">
          <h2 className="fab-team-heading fade-up">
            <span className="uasz-hl-light">L&apos;équipe</span> du FabLab
          </h2>
          <div className="fab-team-grid">
            {siteContent.team.map((member, idx) => (
              <div key={`${member.name}-${idx}`} className={`fab-team-card fab-team-clean fade-up delay-${(idx % 3) + 1}`}>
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
