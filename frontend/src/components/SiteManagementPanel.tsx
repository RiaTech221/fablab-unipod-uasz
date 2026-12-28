import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import { DEFAULT_SITE_CONTENT, type SiteContent } from '../utils/siteContent';

type SiteSubTab = 'intro' | 'pillars' | 'team' | 'hours';

function autoInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const SiteManagementPanel: React.FC = () => {
  const { siteContent, setSiteContent, showToast } = useApp();
  const [subTab, setSubTab] = useState<SiteSubTab>('intro');
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const cleaned: SiteContent = {
        ...draft,
        team: draft.team.map((m) => ({
          ...m,
          initials: (m.initials || autoInitials(m.name)).toUpperCase().slice(0, 3),
        })),
      };
      await apiRequest('/api/admin/site/content', {
        method: 'PUT',
        body: JSON.stringify(cleaned),
      });
      setSiteContent(cleaned);
      showToast('Vitrine mise à jour immédiatement !');
    } catch (err: any) {
      showToast(err.message || 'Erreur lors de la sauvegarde', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setDraft(DEFAULT_SITE_CONTENT);
    showToast('Valeurs par défaut restaurées (cliquez sur Enregistrer pour publier).');
  };

  return (
    <div className="fade-up" style={{ display: 'grid', gap: 18 }}>
      {/* Barre d'onglets clairs + bouton Enregistrer toujours accessible */}
      <div className="panel" style={{ padding: '16px 20px' }}>
        <div className="chart-head" style={{ marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>Gestion du contenu de la vitrine</h3>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>
              Réinitialiser
            </button>
            <button type="button" className="btn btn-violet btn-sm" disabled={saving} onClick={() => handleSave()}>
              {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </div>

        <div className="parc-subtabs" style={{ marginBottom: 0 }}>
          <button type="button" className={`parc-subtab ${subTab === 'intro' ? 'active' : ''}`} onClick={() => setSubTab('intro')}>
            Accueil &amp; Présentation
          </button>
          <button type="button" className={`parc-subtab ${subTab === 'pillars' ? 'active' : ''}`} onClick={() => setSubTab('pillars')}>
            Nos Pôles ({draft.pillars.length})
          </button>
          <button type="button" className={`parc-subtab ${subTab === 'team' ? 'active' : ''}`} onClick={() => setSubTab('team')}>
            Équipe du FabLab ({draft.team.length})
          </button>
          <button type="button" className={`parc-subtab ${subTab === 'hours' ? 'active' : ''}`} onClick={() => setSubTab('hours')}>
            Horaires &amp; Pied de page
          </button>
        </div>
      </div>

      {/* 1. ACCUEIL & PRÉSENTATION */}
      {subTab === 'intro' && (
        <form className="panel form-stack fade-up" onSubmit={handleSave}>
          <h3 style={{ margin: '0 0 6px' }}>Bannière principale</h3>
          <div className="form-row">
            <label>
              Surtitre institutionnel
              <input
                type="text"
                value={draft.heroKicker}
                onChange={(e) => setDraft({ ...draft, heroKicker: e.target.value })}
              />
            </label>
            <label>
              Grand titre d&apos;accueil
              <input
                type="text"
                value={draft.heroTitle}
                onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
              />
            </label>
          </div>
          <label>
            Phrase d&apos;accroche
            <input
              type="text"
              value={draft.heroDesc}
              onChange={(e) => setDraft({ ...draft, heroDesc: e.target.value })}
            />
          </label>

          <hr style={{ border: 'none', borderTop: '1px solid #e2eee7', margin: '8px 0' }} />

          <h3 style={{ margin: '0 0 6px' }}>Section « Qui sommes-nous ? »</h3>
          <div className="form-row-3">
            <label>
              Étiquette de section
              <input
                type="text"
                value={draft.aboutKicker}
                onChange={(e) => setDraft({ ...draft, aboutKicker: e.target.value })}
              />
            </label>
            <label>
              Texte surligné vert
              <input
                type="text"
                value={draft.aboutHighlight}
                onChange={(e) => setDraft({ ...draft, aboutHighlight: e.target.value })}
              />
            </label>
            <label>
              Suite du titre
              <input
                type="text"
                value={draft.aboutTitleSuffix}
                onChange={(e) => setDraft({ ...draft, aboutTitleSuffix: e.target.value })}
              />
            </label>
          </div>
          <label>
            Texte de présentation
            <textarea
              rows={2}
              value={draft.aboutText}
              onChange={(e) => setDraft({ ...draft, aboutText: e.target.value })}
            />
          </label>

          <div className="form-row">
            <label>
              Carte Atelier (Titre)
              <input
                type="text"
                value={draft.hubTitle}
                onChange={(e) => setDraft({ ...draft, hubTitle: e.target.value })}
              />
            </label>
            <label>
              Carte Atelier (Sous-titre)
              <input
                type="text"
                value={draft.hubSubtitle}
                onChange={(e) => setDraft({ ...draft, hubSubtitle: e.target.value })}
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Carte « Le FabLab » (description au survol)
              <textarea
                rows={2}
                value={draft.fablabCardText}
                onChange={(e) => setDraft({ ...draft, fablabCardText: e.target.value })}
              />
            </label>
            <label>
              Carte « Comment rejoindre ? » (description au survol)
              <textarea
                rows={2}
                value={draft.joinCardText}
                onChange={(e) => setDraft({ ...draft, joinCardText: e.target.value })}
              />
            </label>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #e2eee7', margin: '8px 0' }} />

          <h3 style={{ margin: '0 0 6px' }}>Section « Pour qui ? »</h3>
          <div className="form-row-3">
            <label>
              Sous-titre « Pour qui ? »
              <input
                type="text"
                value={draft.forWhoSubtitle}
                onChange={(e) => setDraft({ ...draft, forWhoSubtitle: e.target.value })}
              />
            </label>
            <label>
              Profil 1
              <input
                type="text"
                value={draft.forWhoStudentTitle}
                onChange={(e) => setDraft({ ...draft, forWhoStudentTitle: e.target.value })}
              />
            </label>
            <label>
              Profil 2
              <input
                type="text"
                value={draft.forWhoTrainerTitle}
                onChange={(e) => setDraft({ ...draft, forWhoTrainerTitle: e.target.value })}
              />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-violet" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      )}

      {/* 2. NOS PÔLES */}
      {subTab === 'pillars' && (
        <form className="panel form-stack fade-up" onSubmit={handleSave}>
          <h3 style={{ margin: '0 0 6px' }}>Modifier les 4 pôles du FabLab</h3>
          <div style={{ display: 'grid', gap: 14 }}>
            {draft.pillars.map((p, idx) => (
              <div
                key={idx}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: '1px solid #dcebe2',
                  background: '#f8fcfa',
                  display: 'grid',
                  gap: 10,
                }}
              >
                <strong style={{ fontSize: 13, color: '#09402b' }}>Pôle {idx + 1}</strong>
                <div className="form-row">
                  <label>
                    Titre affiché
                    <input
                      type="text"
                      value={p.title}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          pillars: draft.pillars.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item)),
                        })
                      }
                    />
                  </label>
                  <label>
                    Description au survol
                    <input
                      type="text"
                      value={p.subtitle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          pillars: draft.pillars.map((item, i) => (i === idx ? { ...item, subtitle: e.target.value } : item)),
                        })
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-violet" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer les pôles'}
            </button>
          </div>
        </form>
      )}

      {/* 3. ÉQUIPE DU FABLAB */}
      {subTab === 'team' && (
        <form className="panel form-stack fade-up" onSubmit={handleSave}>
          <div className="chart-head" style={{ marginBottom: 4 }}>
            <h3 style={{ margin: 0 }}>Membres de l&apos;équipe du FabLab</h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() =>
                setDraft({
                  ...draft,
                  team: [
                    ...draft.team,
                    { initials: 'NM', name: 'Nouveau Membre', tag: 'Formateur / Mentor', role: 'Spécialité au FabLab UniPod-UASZ.' },
                  ],
                })
              }
            >
              + Ajouter un membre
            </button>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            {draft.team.map((m, idx) => (
              <div
                key={idx}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: '1px solid #dcebe2',
                  background: '#f8fcfa',
                  display: 'grid',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 13.5, color: '#063320' }}>Membre #{idx + 1}</strong>
                  {draft.team.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setDraft({ ...draft, team: draft.team.filter((_, i) => i !== idx) })}
                    >
                      Supprimer
                    </button>
                  )}
                </div>
                <div className="form-row-3">
                  <label>
                    Nom complet
                    <input
                      type="text"
                      required
                      value={m.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        setDraft({
                          ...draft,
                          team: draft.team.map((item, i) =>
                            i === idx ? { ...item, name, initials: autoInitials(name) } : item
                          ),
                        });
                      }}
                    />
                  </label>
                  <label>
                    Initiales (avatar)
                    <input
                      type="text"
                      maxLength={3}
                      value={m.initials}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          team: draft.team.map((item, i) => (i === idx ? { ...item, initials: e.target.value.toUpperCase() } : item)),
                        })
                      }
                    />
                  </label>
                  <label>
                    Fonction / Poste
                    <input
                      type="text"
                      value={m.tag}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          team: draft.team.map((item, i) => (i === idx ? { ...item, tag: e.target.value } : item)),
                        })
                      }
                    />
                  </label>
                </div>
                <label>
                  Spécialité (affichée au survol)
                  <input
                    type="text"
                    value={m.role}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        team: draft.team.map((item, i) => (i === idx ? { ...item, role: e.target.value } : item)),
                      })
                    }
                  />
                </label>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-violet" disabled={saving}>
              {saving ? 'Enregistrement...' : "Enregistrer l'équipe"}
            </button>
          </div>
        </form>
      )}

      {/* 4. HORAIRES & PIED DE PAGE */}
      {subTab === 'hours' && (
        <form className="panel form-stack fade-up" onSubmit={handleSave}>
          <h3 style={{ margin: '0 0 6px' }}>Horaires d&apos;ouverture &amp; Informations pied de page</h3>
          <label>
            Horaires d&apos;ouverture du FabLab
            <input
              type="text"
              value={draft.footerHours}
              onChange={(e) => setDraft({ ...draft, footerHours: e.target.value })}
              placeholder="Ex: Lun – Jeu : 8h30 – 18h30 · Ven : 8h30 – 18h · Sam : 9h – 14h"
            />
          </label>
          <label>
            Devise &amp; Adresse
            <input
              type="text"
              value={draft.footerTagline}
              onChange={(e) => setDraft({ ...draft, footerTagline: e.target.value })}
            />
          </label>
          <label>
            Mention légale / Copyright
            <input
              type="text"
              value={draft.footerCopyright}
              onChange={(e) => setDraft({ ...draft, footerCopyright: e.target.value })}
            />
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-violet" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer les horaires'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
