import React, { useState } from 'react';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';

export const ContactPage: React.FC = () => {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Question sur une formation');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      showToast(res.message);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err: any) {
      showToast(err.message, 'err');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content">
          <div className="breadcrumb">Accueil &gt; Contact</div>
          <h1>Contact</h1>
          <p className="hero-desc">Une question sur un cours, un devis découpe, ou une visite du FabLab UNIPOD-UASZ ? Écrivez-nous.</p>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container page-pad">
        <div className="trainer-layout">
          <div className="panel">
            <h3>Envoyer un message</h3>
            <form className="form-stack" onSubmit={handleSubmit}>
              <label>
                Nom complet *
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre nom" />
              </label>
              <label>
                Email *
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@uasz.sn" />
              </label>
              <label>
                Sujet
                <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                  <option>Question sur une formation</option>
                  <option>Devenir formateur / vendre des designs</option>
                  <option>Réservation machine / Prestation</option>
                  <option>Autre demande</option>
                </select>
              </label>
              <label>
                Message *
                <textarea rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Votre message..." />
              </label>
              <button type="submit" className="btn btn-violet" disabled={sending}>
                {sending ? 'Envoi...' : 'Envoyer'}
              </button>
            </form>
          </div>
          <div className="panel">
            <h3>Questions fréquentes (FAQ)</h3>
            <div className="lesson-list">
              <div className="lesson-item open">
                <div className="lesson-head"><strong>Comment accéder aux cours payants ?</strong></div>
                <div className="lesson-collapse">
                  <div className="lesson-body">
                    Cliquez sur une formation puis réglez par Wave, Orange Money ou Carte pour débloquer instantanément toutes les leçons.
                  </div>
                </div>
              </div>
              <div className="lesson-item open">
                <div className="lesson-head"><strong>Comment vendre mes designs ou formations ?</strong></div>
                <div className="lesson-collapse">
                  <div className="lesson-body">
                    Créez un compte Formateur depuis « Accès membre » et publiez vos cours ou fichiers STL/SVG en 2 minutes.
                  </div>
                </div>
              </div>
              <div className="lesson-item open">
                <div className="lesson-head"><strong>Quels fichiers sont acceptés sur les machines ?</strong></div>
                <div className="lesson-collapse">
                  <div className="lesson-body">
                    SVG et DXF pour la découpe laser, STL/3MF pour l&apos;impression 3D, et G-Code/DXF pour la fraiseuse CNC.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
