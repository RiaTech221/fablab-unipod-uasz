import React, { useEffect, useState } from 'react';
import { apiRequest, formatFcfa } from '../api/client';
import { CategoryVisual } from '../components/Icons';
import { useApp } from '../context/AppContext';
import type { AppView, Course } from '../types';

const PILLARS: { view: AppView; category: string; title: string; subtitle: string }[] = [
  { view: 'catalog', category: 'Impression 3D', title: 'Formations', subtitle: 'Parcours pratiques en ligne' },
  { view: 'designs', category: 'Découpe Laser', title: 'Designs & MakerCase', subtitle: 'Plans STL, SVG et DXF' },
  { view: 'machines', category: 'Fraiseuse CNC', title: 'Parc Machines', subtitle: 'Réservation sur le campus' },
  { view: 'forum', category: 'Électronique', title: 'Communauté', subtitle: 'Entraide et projets UASZ' },
];

const STEPS = [
  { num: '01', title: 'Apprendre', sub: 'Modules guidés' },
  { num: '02', title: 'Concevoir', sub: 'Modèles & CAO' },
  { num: '03', title: 'Réserver', sub: 'Créneau machine' },
  { num: '04', title: 'Fabriquer', sub: 'Au FabLab UniPod' },
];

const TEAM_MEMBERS = [
  {
    initials: 'DD',
    name: 'Formateur UNIPOD-UASZ',
    role: 'Responsable FabLab & formateur en découpe laser, impression 3D et modélisation MakerCase.',
  },
  {
    initials: 'CM',
    name: 'Claire Martin',
    role: 'Mentore en électronique embarquée, Arduino, KiCad et accompagnement prototypage.',
  },
  {
    initials: 'AK',
    name: 'Aminata Koné',
    role: 'Designeuse CAO & animatrice communauté forum et ateliers débutants.',
  },
];

export const HomePage: React.FC = () => {
  const { user, setView } = useApp();
  const [featured, setFeatured] = useState<Course[]>([]);

  useEffect(() => {
    apiRequest<{ courses: Course[] }>('/api/courses')
      .then((d) => setFeatured((d.courses || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <section className="view animate-view">
      {/* 1. HERO VITRINE MODERNE */}
      <div className="hero-banner hero-modern home-hero">
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-content fade-up">
            <span className="hero-kicker">Université Assane Seck de Ziguinchor · UniPod</span>
            <h1>L&apos;innovation numérique au cœur de l&apos;UASZ.</h1>
            <p className="hero-desc">
              Formez-vous, préparez vos designs et prototypez vos idées sur nos machines de fabrication numérique.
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
              <span>Fabrication rapide</span>
            </div>
            <div className="hero-stat-item">
              <strong>CNC · IoT</strong>
              <span>Prototypage avancé</span>
            </div>
            <div className="hero-stat-item">
              <strong>100%</strong>
              <span>Accès campus UASZ</span>
            </div>
            <div className="hero-stat-item">
              <strong>Ouvert</strong>
              <span>Étudiants &amp; makers</span>
            </div>
          </div>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      {/* 2. QUI SOMMES-NOUS ? — LA FABRIQUE DE L'INNOVATION + LE FABLAB */}
      <div className="container fab-story-section">
        <div className="fab-story-grid">
          <div className="fade-up">
            <span className="fab-section-kicker">Qui sommes-nous ?</span>
            <h2 className="fab-section-title">
              <span className="uasz-hl">La Fabrique</span> de l&apos;Innovation
            </h2>
            <p className="fab-story-text">
              UniPod × UASZ est un hub FabLab ouvert permettant aux apprenants, makers, étudiants et formateurs
              de partager leurs compétences, diffuser leurs designs numériques et accéder aux machines de
              prototypage rapide.
            </p>
            <p className="fab-story-text">
              Un parcours complet allant de la formation en ligne à moindre coût jusqu&apos;à la fabrication
              réelle sur le campus de Ziguinchor.
            </p>
            <button
              type="button"
              className="btn btn-violet"
              style={{ marginTop: 10 }}
              onClick={() => setView('catalog')}
            >
              Découvrir nos formations
            </button>
          </div>

          <div className="fab-hub-card fade-up delay-1">
            <div className="fab-hub-icon" aria-hidden="true">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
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

        <div className="fab-info-two-col">
          <div className="fab-info-block fade-up">
            <h3 className="fab-sub-title">
              Le <span className="uasz-hl">FabLab</span>
            </h3>
            <p>
              Le FabLab — <em>fabrication laboratory</em> — est un atelier basé sur l&apos;apprentissage par la
              pratique (« Do It Yourself »). Il dispose d&apos;imprimantes 3D, découpeuse laser, fraiseuses CNC
              et stations électroniques.
            </p>
          </div>
          <div className="fab-info-block fade-up delay-1">
            <h3 className="fab-sub-title">Comment rejoindre le FabLab ?</h3>
            <p>
              Avant d&apos;utiliser les machines en autonomie, formez-vous grâce aux cours en ligne, téléchargez
              vos premiers gabarits MakerCase et réservez votre créneau sur le campus.
            </p>
          </div>
        </div>
      </div>

      {/* 3. POUR QUI ? */}
      <div className="fab-soft-band">
        <div className="container fab-forwho-section">
          <h2 className="fab-section-title fade-up">
            Pour <span className="uasz-hl">qui ?</span>
          </h2>
          <div className="fab-forwho-grid">
            <div className="fab-forwho-note fade-up">
              Le FabLab est ouvert aux étudiants, chercheurs, artisans, entrepreneurs et passionnés qui souhaitent
              apprendre et prototyper à moindre coût.
            </div>

            <div className="fab-forwho-card fade-up delay-1">
              <div className="fab-forwho-circle" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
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
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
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

      {/* 4. UN ÉCOSYSTÈME COMPLET (4 PÔLES HOVER-REVEAL) */}
      <div className="container home-section">
        <div className="home-sec-head fade-up">
          <h2>Un écosystème complet</h2>
          <p>Tout ce qu&apos;il faut pour passer de l&apos;idée au prototype.</p>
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

      {/* 5. FORMATIONS À LA UNE */}
      {featured.length > 0 && (
        <div className="cream-band">
          <div className="container">
            <div className="band-head" style={{ marginBottom: 24 }}>
              <div>
                <h2 style={{ margin: 0 }}>Formations à la une</h2>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setView('catalog')}>
                Tout voir →
              </button>
            </div>
            <div className="visual-courses-grid">
              {featured.map((c, idx) => (
                <article
                  key={c.id}
                  className={`visual-course-card shein-card fade-up delay-${(idx % 3) + 1}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setView('catalog')}
                >
                  <div className="shein-media">
                    <CategoryVisual category={c.category} />
                    <div className="shein-overlay">
                      <span className="shein-meta-line">{c.level} · {c.duration}</span>
                      <p className="shein-summary">{c.summary}</p>
                      <span className="shein-cta-pill">Découvrir la formation →</span>
                    </div>
                  </div>
                  <div className="vcc-body vcc-minimal">
                    <h3>{c.title}</h3>
                    <strong className="vcc-price">{formatFcfa(c.price)}</strong>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. PARCOURS EN 4 ÉTAPES */}
      <div className="container fab-journey-wrap">
        <div className="home-sec-head fade-up" style={{ marginBottom: 24 }}>
          <h2>De l&apos;idée au prototype</h2>
          <p>Quatre étapes simples pour donner vie à vos projets.</p>
        </div>
        <div className="journey-strip" style={{ padding: 0 }}>
          {STEPS.map((s, i) => (
            <div key={s.num} className={`journey-card fade-up delay-${(i % 4) + 1}`}>
              <span className="journey-num">{s.num}</span>
              <strong>{s.title}</strong>
              <small>{s.sub}</small>
            </div>
          ))}
        </div>
      </div>

      {/* 7. L'ÉQUIPE DU FABLAB (DÉGRADÉ VERT UASZ) */}
      <div className="fab-team-band">
        <div className="container">
          <h2 className="fab-team-heading fade-up">
            <span className="uasz-hl-light">L&apos;équipe</span> du FabLab
          </h2>
          <div className="fab-team-grid">
            {TEAM_MEMBERS.map((member, idx) => (
              <div key={member.initials} className={`fab-team-card fade-up delay-${idx + 1}`}>
                <div className="fab-team-avatar">{member.initials}</div>
                <h4>{member.name}</h4>
                <p>{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 8. CTA FINAL SOBRE */}
      <div className="lilac-band">
        <div className="container cta-inline-banner">
          <div>
            <h2 style={{ margin: '0 0 6px' }}>Un projet à prototyper ?</h2>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              Rejoignez le FabLab UniPod de l&apos;Université Assane Seck de Ziguinchor.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {!user && (
              <button type="button" className="btn btn-violet" onClick={() => setView('auth')}>
                Rejoindre la plateforme
              </button>
            )}
            <button type="button" className="btn btn-outline" onClick={() => setView('contact')}>
              Nous contacter
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
