import React from 'react';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { setView } = useApp();
  return (
    <section className="view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content">
          <div className="breadcrumb">FabLab UNIPOD-UASZ · À propos</div>
          <h1>Le FabLab UNIPOD-UASZ</h1>
          <p className="hero-desc">
            Un espace d&apos;innovation, de formation pratique et de prototypage au cœur de l&apos;Université Assane Seck de Ziguinchor.
          </p>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container page-pad">
        <div className="about-split">
          <div>
            <h2><span className="hl-amber">Innovation &amp; Prototypage</span> à l&apos;UASZ</h2>
            <p>
              Le FabLab UNIPOD-UASZ accompagne les étudiants, enseignants-chercheurs, entrepreneurs et artisans de la région
              dans la conception et la fabrication numérique de projets à fort impact.
            </p>
            <p>
              De l&apos;apprentissage en ligne jusqu&apos;à l&apos;utilisation autonome des machines, la plateforme centralise
              les parcours de formation, les plans numériques et la réservation des équipements.
            </p>
            <button type="button" className="btn btn-violet" onClick={() => setView('catalog')}>
              Découvrir nos formations
            </button>
          </div>
          <div className="about-photo-card">
            <div className="about-photo-art">
              <img src="/logo.jpg" alt="Logo UNIPOD-UASZ" style={{ width: 76, height: 76, borderRadius: 16, objectFit: 'cover', marginBottom: 10 }} />
              <strong>FabLab UNIPOD-UASZ</strong>
              <small>L&apos;Excellence, ma référence</small>
            </div>
          </div>
        </div>

        <div className="about-two-col">
          <div>
            <h3>Nos <span className="hl-amber">équipements</span></h3>
            <p>
              Imprimantes 3D filament, découpeuse laser CO2, fraiseuse CNC 3 axes et bancs d&apos;électronique / IoT
              accessibles après validation des modules de prise en main.
            </p>
          </div>
          <div>
            <h3>Comment nous rejoindre ?</h3>
            <p>
              Créez votre compte membre, suivez la formation associée à la machine souhaitée et réservez votre créneau en ligne.
            </p>
          </div>
        </div>
      </div>

      <div className="container page-pad">
        <h2>Pour <span className="hl-amber">qui ?</span></h2>
        <div className="forwho-grid">
          <div className="forwho-note">
            Le FabLab UNIPOD-UASZ est ouvert aux étudiants, chercheurs, porteurs de projets et professionnels souhaitant prototyper leurs idées.
          </div>
          <div className="forwho-col">
            <h4>Étudiants &amp; Apprenants</h4>
            <button type="button" className="btn btn-violet btn-sm" onClick={() => setView('catalog')}>
              Accéder aux formations
            </button>
          </div>
          <div className="forwho-col">
            <h4>Formateurs &amp; Encadrants</h4>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setView('auth')}>
              Espace formateur
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
