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
      {/* HERO VITRINE MODERNE */}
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

      {/* 4 PÔLES INTERACTIFS (BENTO) */}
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

      {/* APERÇU FORMATIONS PHARES */}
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

      {/* PARCOURS EN 4 ÉTAPES */}
      <div className="container journey-strip">
        {STEPS.map((s, i) => (
          <div key={s.num} className={`journey-card fade-up delay-${(i % 4) + 1}`}>
            <span className="journey-num">{s.num}</span>
            <strong>{s.title}</strong>
            <small>{s.sub}</small>
          </div>
        ))}
      </div>

      {/* CTA FINAL SOBRE */}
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
