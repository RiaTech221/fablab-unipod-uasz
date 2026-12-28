import React from 'react';
import { DualBrandLogos } from '../components/Icons';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { setView } = useApp();
  return (
    <section className="view animate-view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content fade-up">
          <span className="hero-kicker">UniPod × UASZ</span>
          <h1>Le FabLab</h1>
          <p className="hero-desc">Prototypage rapide, formation pratique et innovation à Ziguinchor.</p>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container page-pad">
        <div className="about-split fade-up">
          <div>
            <h2>Un atelier ouvert à tous les créateurs</h2>
            <p>
              Le FabLab UniPod de l&apos;Université Assane Seck de Ziguinchor met à disposition des équipements de
              fabrication numérique (3D, laser, CNC, électronique) et des parcours de prise en main accessibles.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button type="button" className="btn btn-violet" onClick={() => setView('catalog')}>
                Voir les formations
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setView('machines')}>
                Voir les machines
              </button>
            </div>
          </div>
          <div className="about-photo-card">
            <div className="about-photo-art">
              <DualBrandLogos />
              <strong style={{ marginTop: 14 }}>Université Assane Seck de Ziguinchor</strong>
              <small>L&apos;Excellence, ma référence</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
