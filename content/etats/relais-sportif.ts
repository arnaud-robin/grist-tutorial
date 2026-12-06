// Le Relais Sportif, the running example of parts 1 to 5 (taken from the
// on-site training): an association with sports and members. Starting
// states and tolerant finders shared by the exercises.
import type { EtatDepart } from '@fg/exercices/types';
import type { InspectionDoc, Table } from '@fg/grist/inspection';
import { tableContenant, colonnesRefVers, colonneNommee, egal } from '@fg/exercices/tolerant';

export const SPORTS = [
  // Nom, Tarif (€ par an), Horaire, Places
  ['Judo', 120, 'Mardi 18h', 20],
  ['Tennis', 150, 'Mercredi 17h', 12],
  ['Natation', 90, 'Samedi 10h', 25],
  ['Yoga', 100, 'Jeudi 19h', 15],
] as const;

export const ADHERENTS = [
  // Nom, Prénom, E-mail, Sport
  ['Martin', 'Marie', 'marie.martin@exemple.fr', 'Judo'],
  ['Durand', 'Paul', 'paul.durand@exemple.fr', 'Tennis'],
  ['Bernard', 'Léa', 'lea.bernard@exemple.fr', 'Judo'],
  ['Petit', 'Hugo', 'hugo.petit@exemple.fr', 'Natation'],
  ['Robert', 'Emma', 'emma.robert@exemple.fr', 'Judo'],
  ['Richard', 'Lucas', 'lucas.richard@exemple.fr', 'Yoga'],
  ['Moreau', 'Chloé', 'chloe.moreau@exemple.fr', 'Judo'],
  ['Simon', 'Nathan', 'nathan.simon@exemple.fr', 'Tennis'],
] as const;

/** The sport of each member, by first name. */
export const SPORT_DE: Record<string, string> = Object.fromEntries(ADHERENTS.map((a) => [a[1], a[3]]));
export const sportInfo = (nom: string) => SPORTS.find((s) => s[0] === nom)!;

/** Two tables, the members' sport typed as text (before chapter 2.5). */
export const RELAIS_SPORT_TEXTE: EtatDepart = {
  id: 'relais-sport-texte',
  tables: [
    {
      id: 'Sports',
      cols: [{ id: 'Nom' }, { id: 'Tarif', type: 'Numeric' }, { id: 'Horaire' }, { id: 'Places', type: 'Int' }],
      lignes: SPORTS.map((s) => [...s]),
    },
    {
      id: 'Adherents',
      cols: [{ id: 'Nom' }, { id: 'Prenom', label: 'Prénom' }, { id: 'Email', label: 'E-mail' }, { id: 'Sport' }],
      lignes: ADHERENTS.map((a) => [...a]),
    },
  ],
  page: 'Adherents',
};

/** The members' sport is a reference to the Sports table. */
export const RELAIS_SPORT_REF: EtatDepart = {
  id: 'relais-sport-ref',
  tables: [
    RELAIS_SPORT_TEXTE.tables![0],
    {
      id: 'Adherents',
      cols: [{ id: 'Nom' }, { id: 'Prenom', label: 'Prénom' }, { id: 'Email', label: 'E-mail' }, { id: 'Sport', ref: 'Sports' }],
      lignes: ADHERENTS.map((a) => [...a]),
    },
  ],
  page: 'Adherents',
};

// ---------- Tolerant finders ----------

/** The sports table: the smallest table holding "Judo" and "Tennis". */
export const sports = (doc: InspectionDoc): Table | undefined => tableContenant(doc, ['Judo', 'Tennis', 'Natation']);
/** The members table: the one holding "Marie" and "Paul". */
export const adherents = (doc: InspectionDoc): Table | undefined => tableContenant(doc, ['Marie', 'Paul']);
/** The reference column from members to sports. */
export function colRefSport(doc: InspectionDoc) {
  const a = adherents(doc), s = sports(doc);
  return a && s ? colonnesRefVers(doc, a.id, s.id)[0] : undefined;
}
/** The first-name column of the members table. */
export const colPrenom = (doc: InspectionDoc) => {
  const a = adherents(doc);
  return a && (colonneNommee(doc, a.id, 'Prenom') ?? a.colonnes.find((c) => doc.lignes(a.id).some((r) => egal(r[c.id], 'Marie'))));
};
/** The members' rows with their first name. */
export function membres(doc: InspectionDoc) {
  const a = adherents(doc), p = colPrenom(doc);
  if (!a || !p) return [];
  return doc.lignes(a.id).map((r) => ({ r, prenom: String(r[p.id] ?? '') }));
}

/** Sandbox of chapter 2.5: members linked to their sport, with the tariff shown. */
export const BAC_2_5: EtatDepart = { id: 'bac-2-5', base: { apres: 'afficher-tarif' }, page: 'Adherents' };
