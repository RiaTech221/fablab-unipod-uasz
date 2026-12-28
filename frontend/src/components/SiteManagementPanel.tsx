import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import { DEFAULT_SITE_CONTENT, type SiteContent } from '../utils/siteContent';

type SiteSubTab = 'banner' | 'about' | 'pillars' | 'team' | 'hours';

function autoInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const SiteManagementPanel: React.FC = () => {
  const { siteContent, setSiteContent, showToast } = useApp();
  const [subTab, setSubTab] = useState<SiteSubTab>('banner');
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
      showToast('Modifications publiées sur la vitrine.');
    } catch (err: any) {
      showToast(err.message || 'Erreur lors de la sauvegarde', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setDraft(DEFAULT_SITE_CONTENT);
    showToast('Valeurs par défaut restaurées (cliquez sur Enregistrer).');
  };

  return (
    <div className="fade-up" style={{ display: 'grid', gap: 20 }}>
      {/* Barre d'onglets UASZ épurée + actions */}
      <div className="panel" style={{ padding: '18px 22px' }}>
        <div className="chart-head" style={{ marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Vitrine UniPod × UASZ</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>
              Réinitialiser
            </button>
            <button type="button" className="btn btn-violet btn-sm" disabled={saving} onClick={() => handleSave()}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>

        <div className="parc-subtabs" style={{ marginBottom: 0 }}>
          <button type="button" className={`parc-subtab ${subTab === 'banner' ? 'active' : ''}`} onClick={() => setSubTab('banner')}>
            Bannière
          </button>
          <button type="button" className={`parc-subtab ${subTab === 'about' ? 'active' : ''}`} onClick={() => setSubTab('about')}>
            Qui sommes-nous &amp; Pour qui
          </button>
          <button type="button" className={`parc-subtab ${subTab === 'pillars' ? 'active' : ''}`} onClick={() => setSubTab('pillars')}>
            Nos Pôles ({draft.pillars.length})
          </button>
          <button type="button" className={`parc-subtab ${subTab === 'team' ? 'active' : ''}`} onClick={() => setSubTab('team')}>
            Équipe ({draft.team.length})
          </button>
          <button type="button" className={`parc-subtab ${subTab === 'hours' ? 'active' : ''}`} onClick={() => setSubTab('hours')}>
            Horaires &amp; Pied de page
          </button>
        </div>
      </div>

      {/* 1. BANNIÈRE PRINCIPALE (3 CHAMPS AÉRÉS) */}
      {subTab === 'banner' && (
        <form className="panel form-stack fade-up" style={{ padding: 26, gap: 18 }} onSubmit={handleSave}>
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
          <label>
            Phrase d&apos;accroche
            <input
              type="text"
              value={draft.heroDesc}
              onChange={(e) => setDraft({ ...draft, heroDesc: e.target.value })}
            />
          </label>
        </form>
      )}

      {/* 2. QUI SOMMES-NOUS & POUR QUI (AÉRÉ EN 2 CARTES DISTINCTES) */}
      {subTab === 'about' && (
        <div className="fade-up" style={{ display: 'grid', gap: 18 }}>
          <form className="panel form-stack" style={{ padding: 24, gap: 16 }} onSubmit={handleSave}>
            <h3 style={{ margin: 0, fontSize: 16, color: '#063320' }}>Qui sommes-nous ?</h3>
            <div className="form-row">
              <label>
                Mot surligné vert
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
              Présentation courte
              <textarea
                rows={2}
                value={draft.aboutText}
                onChange={(e) => setDraft({ ...draft, aboutText: e.target.value })}
              />
            </label>
            <div className="form-row">
              <label>
                Carte « Le FabLab »
                <textarea
                  rows={2}
                  value={draft.fablabCardText}
                  onChange={(e) => setDraft({ ...draft, fablabCardText: e.target.value })}
                />
              </label>
              <label>
                Carte « Comment rejoindre ? »
                <textarea
                  rows={2}
                  value={draft.joinCardText}
                  onChange={(e) => setDraft({ ...draft, joinCardText: e.target.value })}
                />
              </label>
            </div>
          </form>

          <form className="panel form-stack" style={{ padding: 24, gap: 16 }} onSubmit={handleSave}>
            <h3 style={{ margin: 0, fontSize: 16, color: '#063320' }}>Pour qui ?</h3>
            <div className="form-row-3">
              <label>
                Sous-titre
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
          </form>
        </div>
      )}

      {/* 3. NOS PÔLES (GRILLE 2x2 AÉRÉE) */}
      {subTab === 'pillars' && (
        <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {draft.pillars.map((p, idx) => (
            <div key={idx} className="panel form-stack" style={{ padding: 20, gap: 12 }}>
              <span className="badge" style={{ width: 'fit-content' }}>Pôle {idx + 1}</span>
              <label>
                Titre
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
          ))}
        </div>
      )}

      {/* 4. ÉQUIPE DU FABLAB */}
      {subTab === 'team' && (
        <div className="fade-up" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
            {draft.team.map((m, idx) => (
              <div key={idx} className="panel form-stack" style={{ padding: 20, gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge">{m.initials || 'FB'}</span>
                  {draft.team.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setDraft({ ...draft, team: draft.team.filter((_, i) => i !== idx) })}
                    >
                      Retirer
                    </button>
                  )}
                </div>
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
                  Fonction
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
                <label>
                  Spécialité (au survol)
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
        </div>
      )}

      {/* 5. HORAIRES & PIED DE PAGE */}
      {subTab === 'hours' && (
        <form className="panel form-stack fade-up" style={{ padding: 26, gap: 18 }} onSubmit={handleSave}>
          <label>
            Horaires d&apos;ouverture
            <input
              type="text"
              value={draft.footerHours}
              onChange={(e) => setDraft({ ...draft, footerHours: e.target.value })}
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
            Mention légale
            <input
              type="text"
              value={draft.footerCopyright}
              onChange={(e) => setDraft({ ...draft, footerCopyright: e.target.value })}
            />
          </label>
        </form>
      )}
    </div>
  );
};
