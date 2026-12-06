// Starting states and tolerant finders of parts 1 and 2 (chapters 2.3, 2.4,
// 2.6 and TP 2), on the running example Le Relais Sportif. Chapter 2.5 and
// its states live in relais-sportif.ts; 2.6 continues from them.
import type { EtatDepart } from '@fg/exercices/types';
import type { InspectionDoc, Table, Colonne } from '@fg/grist/inspection';
import type { Action } from '@fg/grist/panneau';
import { tableContenant, colonnesRefVers, egal, norm, texte, dateGrist, liste } from '@fg/exercices/tolerant';
import { SPORTS, ADHERENTS, adherents, sports, colRefSport, membres } from '@etats/relais-sportif';

// ---------- Data ----------

/** Birth dates of the members (chapter 2.4), as typed in the spreadsheet they came from, and as ISO dates. */
export const NAISSANCES: Record<string, [string, string]> = {
  Marie: ['14/03/2012', '2012-03-14'],
  Paul: ['02/11/2010', '2010-11-02'],
  Léa: ['27/06/2013', '2013-06-27'],
  Hugo: ['09/01/2011', '2011-01-09'],
  Emma: ['30/09/2012', '2012-09-30'],
  Lucas: ['18/04/1985', '1985-04-18'],
  Chloé: ['05/12/2014', '2014-12-05'],
  Nathan: ['21/07/1979', '1979-07-21'],
};
/** The members who have paid their membership fee (chapter 2.4). */
export const ONT_REGLE = ['Marie', 'Paul', 'Hugo', 'Lucas', 'Chloé'];

/** The tariffs of the sports, as a volunteer typed them (chapter 2.4, Débogage). */
export const TARIFS_TEXTE: Record<string, string> = { Judo: '120 €', Tennis: '150,00', Natation: '90', Yoga: '100 euros' };

/** Trial sessions asked for (chapter 2.4, Refonte): first name, last name, sport as typed. */
export const ESSAIS = [
  ['Inès', 'Garnier', 'Judo'],
  ['Karim', 'Haddad', 'judo'],
  ['Sarah', 'Lemoine', 'JUDO '],
  ['Tom', 'Fabre', 'Tennis'],
  ['Yasmine', 'Roux', 'tennis'],
  ['Julien', 'Morel', 'Judo'],
  ['Camille', 'Blanc', 'TENNIS'],
] as const;
/** The clean sport of each trial session, by first name. */
export const SPORT_ESSAI: Record<string, string> = Object.fromEntries(ESSAIS.map((e) => [e[0], texte(e[2]) === 'judo' ? 'Judo' : 'Tennis']));

/** Second sports (chapter 2.6): Marie also does yoga, Paul swimming. */
export const SPORT_2: Record<string, string> = { Marie: 'Yoga', Paul: 'Natation' };
/** Every (member, sport) pair once the second sports are added: 10 registrations. */
export const INSCRIPTIONS_ATTENDUES: [string, string][] = [
  ...ADHERENTS.map((a) => [a[1], a[3]] as [string, string]),
  ...Object.entries(SPORT_2),
];

// ---------- Starting states ----------

/** A new Grist document: one empty table, Table1, with columns A, B and C (chapter 2.3, TP 2). */
export const NOUVEAU_DOCUMENT: EtatDepart = {
  id: 'p12-nouveau-document',
  actions: [['AddEmptyTable', null]],
  page: 'Table1',
};

const SPORTS_TYPES = {
  id: 'Sports',
  cols: [{ id: 'Nom' }, { id: 'Tarif', type: 'Numeric' }, { id: 'Horaire' }, { id: 'Places', type: 'Int' }],
  lignes: SPORTS.map((s) => [...s]),
};

/** Chapter 2.4: the members pasted from a spreadsheet, the birth date still as text. */
export const ADHERENTS_TEXTE: EtatDepart = {
  id: 'p12-adherents-texte',
  tables: [
    SPORTS_TYPES,
    {
      id: 'Adherents',
      cols: [{ id: 'Nom' }, { id: 'Prenom', label: 'Prénom' }, { id: 'Email', label: 'E-mail' }, { id: 'Sport' }, { id: 'Naissance', label: 'Date de naissance' }],
      lignes: ADHERENTS.map((a) => [...a, NAISSANCES[a[1]][0]]),
    },
  ],
  page: 'Adherents',
};

/** Chapter 2.4, Débogage: the tariffs typed as text ("120 €", "150,00"…). */
export const TARIF_TEXTE: EtatDepart = {
  id: 'p12-tarif-texte',
  base: { apres: 'table-adherents-types' },
  actions: (doc) => {
    const ids = doc.lignes('Sports').map((r) => r.id);
    return [
      ['ModifyColumn', 'Sports', 'Tarif', { type: 'Text', widgetOptions: '' }],
      ['BulkUpdateRecord', 'Sports', ids, { Tarif: doc.lignes('Sports').map((r) => TARIFS_TEXTE[r.Nom]) }],
    ];
  },
  page: 'Sports',
};

/** Chapter 2.4, Refonte: the trial sessions, sport typed in every possible way. */
export const ESSAIS_DEPART: EtatDepart = {
  id: 'p12-essais',
  base: { apres: 'tarif-en-texte' },
  actions: [
    ['AddTable', 'Essais', [
      { id: 'Prenom', type: 'Text', isFormula: false },
      { id: 'Nom', type: 'Text', isFormula: false },
      { id: 'Sport', type: 'Text', isFormula: false },
    ]],
    ['BulkAddRecord', 'Essais', ESSAIS.map(() => null), {
      Prenom: ESSAIS.map((e) => e[0]), Nom: ESSAIS.map((e) => e[1]), Sport: ESSAIS.map((e) => e[2]),
    }],
    ['ModifyColumn', 'Essais', 'Prenom', { label: 'Prénom', untieColIdFromLabel: true }],
    ['ModifyColumn', 'Essais', 'Sport', { label: 'Sport souhaité', untieColIdFromLabel: true }],
  ],
  page: 'Essais',
};

/**
 * Columns added by actions (a solution replayed) are not shown in the
 * pages' views: adds them, as the learner who added them in the interface
 * would see them.
 */
export function montrerColonnes(doc: InspectionDoc, table: string): Action[] {
  const t = doc.table(table);
  if (!t) return [];
  const a: Action[] = [];
  for (const v of doc.vues().filter((x) => x.table === t.id && x.type === 'table')) {
    t.colonnes.filter((c) => !v.champs.includes(c.id)).forEach((c, i) => {
      a.push(['AddRecord', '_grist_Views_section_field', null, { parentId: v.ref, colRef: c.ref, parentPos: 1000 + i }]);
    });
  }
  return a;
}

/** Chapter 2.6: members linked to their sport, with the tariff and the timetable shown (end of 2.5). */
export const DEPART_DEUXIEME_SPORT: EtatDepart = {
  id: 'p12-depart-deuxieme-sport',
  base: { apres: 'afficher-horaire' },
  actions: (doc) => montrerColonnes(doc, 'Adherents'),
  page: 'Adherents',
};
/** Chapter 2.6, Refonte: Sport and Sport 2 columns. */
export const DEPART_INSCRIPTIONS: EtatDepart = { id: 'p12-depart-inscriptions', base: { apres: 'deuxieme-sport' }, page: 'Adherents' };
/** Chapter 2.6: the Inscriptions table built (for a screenshot). */
export const INSCRIPTIONS_FAITES: EtatDepart = { id: 'p12-inscriptions', base: { apres: 'table-inscriptions' }, page: 'Inscriptions' };

// ---------- Helpers for solutions ----------

/** Sets the display column of a reference (what "Montrer la colonne" does). */
export function afficherDansRef(doc: InspectionDoc, table: string, col: string, colAffichee: string): Action[] {
  const c = doc.colonne(table, col), cible = c?.cible, show = cible ? doc.colonne(cible, colAffichee) : undefined;
  if (!c || !show) return [];
  return [['ModifyColumn', doc.table(table)!.id, c.id, { visibleCol: show.ref }], ['SetDisplayFormula', doc.table(table)!.id, null, c.ref, `$${c.id}.${show.id}`]];
}

/** Row id of the row of `table` whose column `col` shows `valeur` (tolerant), or 0. */
export function idOu(doc: InspectionDoc, table: string, col: string, valeur: any): number {
  return doc.lignes(table).find((r) => egal(doc.affiche(table, r.id, col), valeur))?.id ?? 0;
}

// ---------- Tolerant finders ----------

/** A column whose name (id or label) is one of these words, or contains one (exact names first). */
export function colonneParNom(t: Table | undefined, mots: string[], sauf: Colonne[] = []): Colonne | undefined {
  if (!t) return undefined;
  const cols = t.colonnes.filter((c) => !sauf.includes(c));
  const n = (c: Colonne) => [norm(c.id), norm(c.label)];
  return cols.find((c) => n(c).some((x) => mots.includes(x))) ?? cols.find((c) => n(c).some((x) => mots.some((m) => x.includes(m))));
}

/** A default column name of Grist (A, B, C…), never renamed. */
export const nomParDefaut = (c: Colonne) => /^[A-Z]$/.test(c.id) && (!c.label || /^[A-Z]$/.test(c.label));

/** The sports table of chapter 2.3 and TP 2: the smallest table holding Judo and Tennis. */
export const tableSports = (doc: InspectionDoc) => tableContenant(doc, ['Judo', 'Tennis']);

/** Synonyms of the four columns of the sports table. */
export const NOMS_SPORTS = {
  nom: { mots: ['nom', 'sport', 'activite', 'discipline', 'nomdusport'], libelle: 'Nom' },
  tarif: { mots: ['tarif', 'prix', 'cotisation', 'montant', 'cout'], libelle: 'Tarif' },
  horaire: { mots: ['horaire', 'heure', 'creneau', 'jour', 'horaires'], libelle: 'Horaire' },
  places: { mots: ['places', 'place', 'capacite', 'nbplaces', 'nombredeplaces'], libelle: 'Places' },
} as const;
export type ColSport = keyof typeof NOMS_SPORTS;

/** The four columns of a sports table, found by their names (tolerant). */
export function colonnesSports(t: Table | undefined): Partial<Record<ColSport, Colonne>> {
  const out: Partial<Record<ColSport, Colonne>> = {};
  const pris: Colonne[] = [];
  // Most specific first: "Nom du sport" must not be taken for the tariff, "Nombre de places" not for the name.
  for (const k of ['tarif', 'places', 'horaire', 'nom'] as ColSport[]) {
    const c = colonneParNom(t, [...NOMS_SPORTS[k].mots], pris);
    if (c) { out[k] = c; pris.push(c); }
  }
  return out;
}

/** The column of a table whose values (displayed) include all of these. */
export function colonneAvec(doc: InspectionDoc, t: Table | undefined, valeurs: any[], sauf: Colonne[] = []): Colonne | undefined {
  if (!t) return undefined;
  const rows = doc.lignes(t.id);
  return t.colonnes.filter((c) => !sauf.includes(c)).find((c) => valeurs.every((v) => rows.some((r) => egal(doc.affiche(t.id, r.id, c.id), v))));
}

/** The members' birth date column (chapter 2.4): holds the dates, as dates or as text. */
export function colNaissance(doc: InspectionDoc): Colonne | undefined {
  const a = adherents(doc);
  if (!a) return undefined;
  const rows = doc.lignes(a.id);
  const ressemble = (v: any) => Object.values(NAISSANCES).some(([fr, iso]) => v === dateGrist(iso) || texte(v) === fr);
  return a.colonnes.find((c) => rows.filter((r) => ressemble(r[c.id])).length >= 3);
}

/** The members' "paid" column: a Bool column, else one named like it. */
export function colRegle(doc: InspectionDoc): Colonne | undefined {
  const a = adherents(doc);
  if (!a) return undefined;
  return a.colonnes.find((c) => c.typeBase === 'Bool') ?? colonneParNom(a, ['regle', 'reglee', 'paye', 'payee', 'cotisationreglee', 'paiement', 'regl']);
}

/** The tariff column of the sports table (chapter 2.4). */
export function colTarif(doc: InspectionDoc): Colonne | undefined {
  const s = sports(doc);
  return colonneParNom(s, ['tarif', 'prix', 'cotisation', 'montant']) ?? colonneAvec(doc, s, ['120 €']) ?? colonneAvec(doc, s, [120]);
}

/** The trial sessions table (chapter 2.4, Refonte). */
export const essais = (doc: InspectionDoc) => tableContenant(doc, ['Inès', 'Karim', 'Yasmine']);

/** Values of a cell as a list (a ChoiceList holds several). */
export const valeursCellule = (v: any): any[] => (Array.isArray(v) && v[0] === 'L' ? liste(v) : [v]);

/** The sport column of the trial sessions: named like it, else the one holding "judo" in any case. */
export function colSportEssai(doc: InspectionDoc): Colonne | undefined {
  const e = essais(doc);
  if (!e) return undefined;
  const rows = doc.lignes(e.id);
  return colonneParNom(e, ['sport', 'sportsouhaite', 'activite'])
    ?? e.colonnes.find((c) => rows.filter((r) => valeursCellule(r[c.id]).some((v) => texte(v) === 'judo')).length >= 2);
}

/** The reference columns from the members to the sports, the main one (colRefSport) first. */
export function refsSport(doc: InspectionDoc): Colonne[] {
  const a = adherents(doc), s = sports(doc);
  if (!a || !s) return [];
  return colonnesRefVers(doc, a.id, s.id);
}

/** The members' second sport column (chapter 2.6): a reference to Sports other than the main one. */
export function colSport2(doc: InspectionDoc): Colonne | undefined {
  const premier = colRefSport(doc);
  return refsSport(doc).find((c) => c.id !== premier?.id);
}

/** A member's row, by first name. */
export const membre = (doc: InspectionDoc, prenom: string) => membres(doc).find((m) => egal(m.prenom, prenom))?.r;

/** The registrations table (chapter 2.6, TP 2): a table, not the members nor the sports, with a reference to each. */
export function inscriptions(doc: InspectionDoc, tAdh = adherents(doc), tSports = sports(doc)): { t: Table; adh: Colonne; sport: Colonne } | undefined {
  if (!tAdh || !tSports) return undefined;
  for (const t of doc.tables()) {
    if (t.id === tAdh.id || t.id === tSports.id) continue;
    const adh = colonnesRefVers(doc, t.id, tAdh.id)[0], sport = colonnesRefVers(doc, t.id, tSports.id)[0];
    if (adh && sport) return { t, adh, sport };
  }
  return undefined;
}

/** Tables other than the members and the sports (a registrations table in the making). */
export const autresTables = (doc: InspectionDoc, tAdh = adherents(doc), tSports = sports(doc)) =>
  doc.tables().filter((t) => t.id !== tAdh?.id && t.id !== tSports?.id);

/** The (first name, sport) pairs of a registrations table, and its empty rows. */
export function paires(doc: InspectionDoc, ins: { t: Table; adh: Colonne; sport: Colonne }, prenomDe: (adhId: number) => string, sportDe: (sportId: number) => string) {
  const rows = doc.lignes(ins.t.id);
  const vides = rows.filter((r) => !r[ins.adh.id] && !r[ins.sport.id]).length;
  const liste = rows.filter((r) => r[ins.adh.id] || r[ins.sport.id]).map((r) => ({ r, prenom: prenomDe(r[ins.adh.id]), sport: sportDe(r[ins.sport.id]) }));
  return { liste, vides };
}


