// Part 3 « Calculer »: the starting states of the Relais Sportif once the
// club starts computing (prices, payments, dates, counts), and the tolerant
// finders and value helpers shared by the exercises of part 3.
//
// Every state is built from its own tables (the same club as in part 2:
// Sports and Adherents linked by a reference). `etatP3` also puts every
// column in the page's table view, in the order given here.
import type { EtatDepart, TableDef } from '@fg/exercices/types';
import type { InspectionDoc, Colonne, Ligne, Table } from '@fg/grist/inspection';
import type { Action } from '@fg/grist/panneau';
import { colonneNommee, egal, norm, texte, aujourdhui, dateGrist } from '@fg/exercices/tolerant';
import { ADHERENTS, adherents, sports, colRefSport, colPrenom } from './relais-sportif';

export { adherents, sports, colRefSport, colPrenom };

// ---------- The data ----------

/** The sports, with the price of a session and the number of sessions a year (Tarif = price × sessions). */
export const SPORTS_P3 = [
  // Nom, Prix d'une séance, Séances par an, Horaire, Places
  ['Judo', 4, 30, 'Mardi 18h', 20],
  ['Tennis', 5, 30, 'Mercredi 17h', 12],
  ['Natation', 3, 30, 'Samedi 10h', 25],
  ['Yoga', 4, 25, 'Jeudi 19h', 15],
] as const;
export const TARIF: Record<string, number> = { Judo: 120, Tennis: 150, Natation: 90, Yoga: 100 };

/** The members (same as part 2): Nom, Prénom, E-mail, Sport. */
export const MEMBRES = ADHERENTS.map((a) => [...a]);
export const PRENOMS = ADHERENTS.map((a) => a[1]);

const SPORTS_COLS = [
  { id: 'Nom' },
  { id: 'Prix_seance', label: "Prix d'une séance", type: 'Numeric' },
  { id: 'Seances', label: 'Séances par an', type: 'Int' },
];
/** Sports before chapter 3.1: no Tarif yet. */
export const TABLE_SPORTS_SANS_TARIF: TableDef = {
  id: 'Sports',
  cols: [...SPORTS_COLS, { id: 'Horaire' }, { id: 'Places', type: 'Int' }],
  lignes: SPORTS_P3.map((s) => [...s]),
};
/** Sports after chapter 3.1: Tarif is a formula. `places` changes the number of places (TP). */
export function tableSports(places?: Record<string, number>): TableDef {
  return {
    id: 'Sports',
    cols: [...SPORTS_COLS, { id: 'Tarif', type: 'Int', formule: '$Prix_seance * $Seances' }, { id: 'Horaire' }, { id: 'Places', type: 'Int' }],
    lignes: SPORTS_P3.map((s) => [s[0], s[1], s[2], null, s[3], places?.[s[0]] ?? s[4]]),
  };
}

const COLS_MEMBRE = [
  { id: 'Nom' }, { id: 'Prenom', label: 'Prénom' }, { id: 'Email', label: 'E-mail' }, { id: 'Sport', ref: 'Sports' },
];
/** The members table, with extra columns: `extra[i]` holds the extra values of the i-th member. */
export function tableAdherents(cols: TableDef['cols'], extra: any[][] = []): TableDef {
  return { id: 'Adherents', cols: [...COLS_MEMBRE, ...cols], lignes: MEMBRES.map((m, i) => [...m, ...(extra[i] ?? cols.map(() => null))]) };
}

// ---------- Dates that stay right whatever the day ----------

const DATE0 = new Date();
/** ISO date `ans` years and `jours` days before today (birth dates: never close to a birthday). */
export function ilYa(ans: number, jours: number): string {
  const d = new Date(Date.UTC(DATE0.getFullYear() - ans, DATE0.getMonth(), DATE0.getDate()) - jours * 86400000);
  return d.toISOString().slice(0, 10);
}

/** A Grist date (seconds, midnight UTC) from a cell value: Date column, ['d', s] from a formula, or ISO text. */
export function jour(v: any): number | undefined {
  if (typeof v === 'number') return Math.floor(v / 86400) * 86400;
  if (Array.isArray(v) && (v[0] === 'd' || v[0] === 'D') && typeof v[1] === 'number') return Math.floor(v[1] / 86400) * 86400;
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v.trim())) return dateGrist(v.trim().slice(0, 10));
  return undefined;
}
const ymd = (s: number) => { const d = new Date(s * 1000); return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()]; };
/** Full years between two Grist dates. */
export function ageEntre(naissance: number, ce_jour: number): number {
  const [y1, m1, d1] = ymd(naissance), [y2, m2, d2] = ymd(ce_jour);
  return y2 - y1 - (m2 < m1 || (m2 === m1 && d2 < d1) ? 1 : 0);
}
/** Today's age, or the age a day before or after (the document's time zone may differ). */
export const agesPossibles = (naissance: number) => [-1, 0, 1].map((j) => ageEntre(naissance, aujourdhui() + j * 86400));
/** A Grist date plus some years and months. */
export function ajouter(date: number, { ans = 0, mois = 0, jours = 0 }: { ans?: number; mois?: number; jours?: number }): number {
  const [y, m, d] = ymd(date);
  return Date.UTC(y + ans, m + mois, d + jours) / 1000;
}
export const isoDe = (s: number) => new Date(s * 1000).toISOString().slice(0, 10);

// ---------- Values ----------

export const nombre = (v: any): number | undefined => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && /^\s*-?\d+([.,]\d+)?\s*€?\s*$/.test(v)) return parseFloat(v.replace(',', '.'));
  return undefined;
};
export const memeNombre = (v: any, n: number | undefined) => n !== undefined && nombre(v) !== undefined && Math.abs(nombre(v)! - n) < 0.005;
export const estVrai = (v: any) => v === true || v === 1 || ['oui', 'vrai', 'true'].includes(norm(v));
export const estFaux = (v: any) => v === false || v === 0 || v === null || v === '' || ['non', 'faux', 'false'].includes(norm(v));
/** A boolean cell value matches `b` (True/False, or Oui/Non). */
export const memeBooleen = (v: any, b: boolean) => (b ? estVrai(v) : estFaux(v));
/** Same text, without case, accents or extra spaces. */
export const memeTexte = (v: any, t: string) => typeof v === 'string' && norm(v) === norm(t);
export const estListe = (v: any) => Array.isArray(v) && (v[0] === 'r' || v[0] === 'L');

/** How a value shows in a message. */
export function montrer(v: any): string {
  if (v === null || v === undefined || v === '') return 'vide';
  if (Array.isArray(v) && v[0] === 'E') return `#${v[1]}`;
  if (Array.isArray(v) && (v[0] === 'd' || v[0] === 'D')) return isoDe(v[1]);
  if (Array.isArray(v) && v[0] === 'r') return `${v[1]}[${(v[2] ?? []).join(', ')}]`;
  if (Array.isArray(v) && v[0] === 'U') return String(v[1]).slice(0, 40);
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number' && v > 1e8) return isoDe(v);
  return String(v);
}

// ---------- Finders ----------

/** A starting column, by its name (exact, without case, accents or underscores). */
export function colExacte(doc: InspectionDoc, t: Table | undefined, ...noms: string[]): Colonne | undefined {
  if (!t) return undefined;
  return t.colonnes.find((c) => noms.some((n) => norm(c.id) === norm(n) || norm(c.label) === norm(n)));
}
/** The Sports row an adherent points to. */
export function sportDe(doc: InspectionDoc, r: Ligne): Ligne | undefined {
  const s = sports(doc), ref = colRefSport(doc);
  if (!s || !ref) return undefined;
  return doc.lignes(s.id).find((x) => x.id === r[ref.id]);
}
/** A value of the sport of an adherent (Tarif, Horaire, Nom…). */
export function duSport(doc: InspectionDoc, r: Ligne, champ: string): any {
  const s = sports(doc), sp = sportDe(doc, r);
  const c = colExacte(doc, s, champ) ?? (s && colonneNommee(doc, s.id, champ));
  return sp && c ? sp[c.id] : undefined;
}
/** The first name of an adherent row. */
export function prenomDe(doc: InspectionDoc, r: Ligne): string {
  const p = colPrenom(doc);
  return p ? String(r[p.id] ?? '') : `ligne ${r.id}`;
}
/** The name of a sport row. */
export function nomSport(doc: InspectionDoc, r: Ligne): string {
  const s = sports(doc);
  return s ? String(r[s.colonnes[0].id] ?? '') : `ligne ${r.id}`;
}
/** Adherents of a sport (by row id of Sports). */
export function membresDuSport(doc: InspectionDoc, sportId: number): Ligne[] {
  const a = adherents(doc), ref = colRefSport(doc);
  if (!a || !ref) return [];
  return doc.lignes(a.id).filter((r) => r[ref.id] === sportId);
}
/** The Sports row of a sport name. */
export const ligneSport = (doc: InspectionDoc, nom: string) => {
  const s = sports(doc);
  return s ? doc.lignes(s.id).find((r) => egal(r[s.colonnes[0].id], nom)) : undefined;
};
/** A formula column of `t` in error (#TypeError…), optionally of a given kind. */
export function colEnErreur(doc: InspectionDoc, t: Table | undefined, nom?: string): Colonne | undefined {
  if (!t) return undefined;
  return t.colonnes.find((c) => c.estFormule && doc.lignes(t.id).some((r) => Array.isArray(r[c.id]) && r[c.id][0] === 'E' && (!nom || r[c.id][1] === nom)));
}
export const nomCol = (c: Colonne) => c.label || c.id;

// ---------- Actions ----------

/** Adds a formula column shown in the page's views (AddColumn alone only adds it to the raw data). */
export function formuleVisible(table: string, id: string, formule: string, label?: string, type = 'Any'): Action[] {
  const a: Action[] = [['AddVisibleColumn', table, id, { isFormula: true, formula: formule, type }]];
  if (label && label !== id) a.push(['ModifyColumn', table, id, { label, untieColIdFromLabel: true }]);
  return a;
}
/** Adds a data column shown in the page's views, with its values. */
export function donneesVisibles(doc: InspectionDoc, table: string, id: string, type: string, valeurs: any[], label?: string): Action[] {
  const a: Action[] = [['AddVisibleColumn', table, id, { isFormula: false, type }]];
  if (label && label !== id) a.push(['ModifyColumn', table, id, { label, untieColIdFromLabel: true }]);
  a.push(['BulkUpdateRecord', table, doc.lignes(table).map((r) => r.id), { [id]: valeurs }]);
  return a;
}
/** Test 5 for trigger formulas: no formula at all, every value typed. */
export function toutEnDur(doc: InspectionDoc): Action[] {
  const a: Action[] = [];
  for (const t of doc.tables()) for (const c of t.colonnes) {
    if (c.estFormule) a.push(['ModifyColumn', t.id, c.id, { isFormula: false, formula: '' }]);
    else if (c.formuleInit) a.push(['ModifyColumn', t.id, c.id, { formula: '' }]);
  }
  return a;
}

/**
 * A starting state of part 3. Columns added after the tables (references,
 * formulas) are not in the page views at first: they are put there, in the
 * order of the definition.
 */
export function etatP3(e: EtatDepart & { tables: TableDef[] }): EtatDepart {
  return {
    ...e,
    actions: (doc) => {
      const out: Action[] = [];
      const fields = { ids: [] as (number | null)[], parentId: [] as number[], colRef: [] as number[], parentPos: [] as number[] };
      const maj = { ids: [] as number[], parentPos: [] as number[] };
      for (const t of e.tables) {
        const table = doc.table(t.id);
        if (!table) continue;
        for (const v of doc.vues().filter((x) => x.table === table.id && x.type === 'table')) {
          t.cols.forEach((cd, i) => {
            const col = table.colonnes.find((c) => c.id === cd.id);
            if (!col) return;
            const k = v.champs.indexOf(col.id);
            if (k >= 0) { maj.ids.push(v.champsRefs[k]); maj.parentPos.push(i + 1); }
            else { fields.ids.push(null); fields.parentId.push(v.ref); fields.colRef.push(col.ref); fields.parentPos.push(i + 1); }
          });
        }
      }
      if (maj.ids.length) out.push(['BulkUpdateRecord', '_grist_Views_section_field', maj.ids, { parentPos: maj.parentPos }]);
      if (fields.ids.length) out.push(['BulkAddRecord', '_grist_Views_section_field', fields.ids, { parentId: fields.parentId, colRef: fields.colRef, parentPos: fields.parentPos }]);
      return out;
    },
  };
}

// ---------- The states ----------

/** 3.1: the sports with a price per session; Tarif is still to compute. */
export const P3_TARIF = etatP3({
  id: 'p3-tarif',
  tables: [TABLE_SPORTS_SANS_TARIF, tableAdherents([])],
  page: 'Sports',
});

/** 3.2: payments. Réglé, Étudiant, and the date of the medical certificate (empty when missing). */
export const REGLEMENTS = [
  // Réglé, Étudiant, Certificat médical
  [true, false, '2026-09-02'],
  [false, false, null],
  [true, true, '2026-09-05'],
  [false, true, '2026-09-10'],
  [true, false, null],
  [false, false, '2026-09-12'],
  [true, true, null],
  [false, true, '2026-09-03'],
];
export const P3_REGLEMENTS = etatP3({
  id: 'p3-reglements',
  tables: [
    tableSports(),
    tableAdherents([
      { id: 'Tarif', type: 'Numeric', formule: '$Sport.Tarif' },
      { id: 'Regle', label: 'Réglé', type: 'Bool' },
      { id: 'Etudiant', label: 'Étudiant', type: 'Bool' },
      { id: 'Certificat', label: 'Certificat médical', type: 'Date' },
    ], REGLEMENTS.map((r) => [null, ...r])),
  ],
  page: 'Adherents',
});

/** 3.3: birth dates (Nathan's is missing) and registration dates. */
export const NAISSANCES = [ilYa(34, 100), ilYa(41, 200), ilYa(16, 60), ilYa(9, 150), ilYa(27, 250), ilYa(62, 120), ilYa(13, 300), null];
export const INSCRIPTIONS = ['2026-09-02', '2025-09-15', '2026-09-05', '2026-09-10', '2024-10-01', '2026-09-12', '2026-01-15', '2026-09-03'];
export const P3_DATES = etatP3({
  id: 'p3-dates',
  tables: [
    tableSports(),
    tableAdherents([
      { id: 'Naissance', label: 'Date de naissance', type: 'Date' },
      { id: 'Inscription', label: "Date d'inscription", type: 'Date' },
    ], MEMBRES.map((_, i) => [NAISSANCES[i], INSCRIPTIONS[i]])),
  ],
  page: 'Adherents',
});

/** 3.4: registration dates typed by hand, and a status. */
export const STATUTS = ['Actif', 'Actif', 'Actif', 'Ancien', 'Actif', 'Actif', 'Ancien', 'Actif'];
export const CHOIX_STATUT = ['Nouveau', 'Actif', 'Ancien'];
export const P3_INSCRIPTIONS = etatP3({
  id: 'p3-inscriptions',
  tables: [
    tableSports(),
    tableAdherents([
      { id: 'Inscription', label: "Date d'inscription", type: 'Date' },
      { id: 'Statut', type: 'Choice', choix: CHOIX_STATUT },
    ], MEMBRES.map((_, i) => [INSCRIPTIONS[i], STATUTS[i]])),
  ],
  page: 'Adherents',
});

/** 3.5: what each member has paid so far. */
export const PAYES = [120, 75, 120, 0, 60, 100, 120, 150];
export const P3_RELATIONS = etatP3({
  id: 'p3-relations',
  tables: [
    tableSports(),
    tableAdherents([{ id: 'Paye', label: 'Montant payé', type: 'Numeric' }], PAYES.map((p) => [p])),
  ],
  page: 'Sports',
});

/** 3.6: three broken formulas. */
export const FORMULES_CASSEES = {
  fiche: '$Prenom + " : " + $Sport.Nom + ", " + $Sport.Tarif + " €"',
  horaire: '$Sport.Horaires',
  nomComplet: '$Prenom + " " + Nom.upper()',
};
export const P3_REPARER = etatP3({
  id: 'p3-reparer',
  tables: [
    tableSports(),
    tableAdherents([
      { id: 'Fiche', formule: FORMULES_CASSEES.fiche },
      { id: 'Horaire', label: 'Horaire du cours', formule: FORMULES_CASSEES.horaire },
      { id: 'Nom_complet', label: 'Nom complet', formule: FORMULES_CASSEES.nomComplet },
    ]),
  ],
  page: 'Adherents',
});

/** TP 3: students pay half price; tennis has 3 places, yoga only 1. */
export const TP_ETUDIANTS = [false, false, true, true, false, false, false, true];
export const TP_PAYES = [120, 75, 60, 0, 60, 100, 120, 75];
export const TP_PLACES = { Tennis: 3, Yoga: 1 };
export const P3_TP = etatP3({
  id: 'p3-tp',
  tables: [
    tableSports(TP_PLACES),
    tableAdherents([
      { id: 'Etudiant', label: 'Étudiant', type: 'Bool' },
      { id: 'Paye', label: 'Montant payé', type: 'Numeric' },
    ], MEMBRES.map((_, i) => [TP_ETUDIANTS[i], TP_PAYES[i]])),
  ],
  page: 'Adherents',
});

// Re-exported for the exercises.
export { egal, norm, texte, aujourdhui, dateGrist };
