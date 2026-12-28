import type { AppView } from '../types';

export interface SitePillar {
  view: AppView;
  category: string;
  title: string;
  subtitle: string;
}

export interface SiteTeamMember {
  initials: string;
  name: string;
  tag: string;
  role: string;
}

export interface SiteContent {
  heroKicker: string;
  heroTitle: string;
  heroDesc: string;
  aboutKicker: string;
  aboutHighlight: string;
  aboutTitleSuffix: string;
  aboutText: string;
  hubTitle: string;
  hubSubtitle: string;
  fablabCardTitle: string;
  fablabCardText: string;
  joinCardTitle: string;
  joinCardText: string;
  forWhoSubtitle: string;
  forWhoStudentTitle: string;
  forWhoTrainerTitle: string;
  footerTagline: string;
  footerHours: string;
  footerCopyright: string;
  pillars: SitePillar[];
  team: SiteTeamMember[];
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroKicker: 'Université Assane Seck de Ziguinchor · UniPod',
  heroTitle: "L'innovation numérique au cœur de l'UASZ.",
  heroDesc: 'Apprenez, concevez et prototypez sur nos machines de fabrication numérique.',
  aboutKicker: 'Qui sommes-nous ?',
  aboutHighlight: 'La Fabrique',
  aboutTitleSuffix: "de l'Innovation",
  aboutText: "Le hub FabLab ouvert de l'UASZ pour se former, concevoir et fabriquer de l'idée au prototype.",
  hubTitle: 'Atelier & Hub FabLab',
  hubSubtitle: 'Prototypage · Modélisation · Partage',
  fablabCardTitle: 'FabLab',
  fablabCardText: "Atelier « Do It Yourself » équipé d'imprimantes 3D, découpeuse laser, fraiseuses CNC et stations électroniques.",
  joinCardTitle: 'Comment rejoindre ?',
  joinCardText: 'Suivez une formation en ligne, préparez vos plans MakerCase puis réservez votre créneau machine.',
  forWhoSubtitle: 'Étudiants, chercheurs, artisans et entrepreneurs.',
  forWhoStudentTitle: 'Étudiants & Apprenants',
  forWhoTrainerTitle: 'Formateurs & Créateurs',
  footerTagline: "L'Excellence, ma référence · BP 523, Ziguinchor, Sénégal.",
  footerHours: 'Lun – Jeu : 8h30 – 18h30 · Ven : 8h30 – 18h · Sam : 9h – 14h',
  footerCopyright: '© 2026 UniPod × Université Assane Seck de Ziguinchor',
  pillars: [
    { view: 'catalog', category: 'Impression 3D', title: 'Formations', subtitle: 'Parcours pratiques en ligne' },
    { view: 'designs', category: 'Découpe Laser', title: 'Designs & MakerCase', subtitle: 'Plans STL, SVG et DXF' },
    { view: 'machines', category: 'Fraiseuse CNC', title: 'Parc Machines', subtitle: 'Réservation sur le campus' },
    { view: 'forum', category: 'Électronique', title: 'Communauté', subtitle: 'Entraide et projets UASZ' },
  ],
  team: [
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
  ],
};

export function mergeSiteContent(partial: Partial<SiteContent> | null | undefined): SiteContent {
  if (!partial) return DEFAULT_SITE_CONTENT;
  return {
    ...DEFAULT_SITE_CONTENT,
    ...partial,
    pillars: Array.isArray(partial.pillars) && partial.pillars.length > 0 ? partial.pillars : DEFAULT_SITE_CONTENT.pillars,
    team: Array.isArray(partial.team) && partial.team.length > 0 ? partial.team : DEFAULT_SITE_CONTENT.team,
  };
}
