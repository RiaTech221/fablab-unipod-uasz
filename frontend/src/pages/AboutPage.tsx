import React from 'react';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { setView } = useApp();
  return (
    <section className="view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content">
          <div className="breadcrumb">Accueil &gt; Qui sommes-nous ?</div>
          <h1>Qui sommes-nous ?</h1>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container page-pad">
        <div className="about-split">
          <div>
            <h2><span className="hl-amber">La Fabrique</span> de l&apos;Innovation — UNIPOD-UASZ</h2>
            <p>
              Le FabLab UNIPOD de l&apos;Université Assane Seck de Ziguinchor est un hub ouvert permettant aux étudiants,
              makers, chercheurs et formateurs indépendants de partager leurs compétences, vendre leurs designs numériques
              et accéder aux machines de prototypage rapide.
            </p>
            <p>Nous proposons un parcours complet allant de la formation en ligne à moindre coût jusqu&apos;à la fabrication réelle.</p>
            <button type="button" className="btn btn-violet" onClick={() => setView('catalog')}>
              Découvrir nos formations
            </button>
          </div>
          <div className="about-photo-card">
            <div className="about-photo-art">
              <span style={{ fontSize: 42 }}>🏛️</span>
              <strong>Atelier &amp; Hub UNIPOD-UASZ</strong>
              <small>Prototypage · Modélisation · Partage</small>
            </div>
          </div>
        </div>

        <div className="about-two-col">
          <div>
            <h3>Le <span className="hl-amber">fablab</span></h3>
            <p>
              Le Fablab — fabrication laboratory — est un atelier basé sur l&apos;apprentissage par la pratique (« Do It Yourself »).
              Il dispose d&apos;imprimantes 3D, découpeuses laser CO2, fraiseuses CNC et stations électroniques.
            </p>
          </div>
          <div>
            <h3>Comment rejoindre le Fablab ?</h3>
            <p>
              Avant d&apos;utiliser les machines en autonomie, formez-vous grâce aux cours en ligne, téléchargez vos gabarits
              MakerCase et réservez votre créneau sur le campus UASZ.
            </p>
          </div>
        </div>
      </div>

      <div className="team-band">
        <div className="container">
          <h2><span className="hl-amber">L&apos;équipe</span> du Fablab</h2>
          <div className="team-grid">
            <div className="team-card">
              <div className="team-avatar">UZ</div>
              <h4>Équipe <strong>UNIPOD-UASZ</strong></h4>
              <p>Coordination FabLab, découpe laser, impression 3D et modélisation MakerCase.</p>
            </div>
            <div className="team-card">
              <div className="team-avatar">CM</div>
              <h4>Claire <strong>Martin</strong></h4>
              <p>Mentore en électronique embarquée, Arduino, KiCad et prototypage IoT.</p>
            </div>
            <div className="team-card">
              <div className="team-avatar">AK</div>
              <h4>Aminata <strong>Koné</strong></h4>
              <p>Designeuse CAO &amp; animatrice communauté forum et ateliers étudiants.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container page-pad">
        <h2>Pour <span className="hl-amber">qui ?</span></h2>
        <div className="forwho-grid">
          <div className="forwho-note">
            Le FabLab UNIPOD-UASZ est ouvert aux étudiants, chercheurs, artisans, entrepreneurs et passionnés de la Casamance et d&apos;ailleurs.
          </div>
          <div className="forwho-col">
            <div className="forwho-circle">🎓</div>
            <h4>Étudiants &amp; Apprenants</h4>
            <button type="button" className="btn btn-violet btn-sm" onClick={() => setView('catalog')}>
              Accéder aux cours
            </button>
          </div>
          <div className="forwho-col">
            <div className="forwho-circle">🧑‍🏫</div>
            <h4>Formateurs &amp; Créateurs</h4>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setView('auth')}>
              Devenir formateur
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
