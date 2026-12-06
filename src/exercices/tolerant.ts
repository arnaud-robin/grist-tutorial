// Tolerant checking (PRD §6): find things by their properties rather than
// their exact names, and compare values loosely. A capital letter or an
// accent never fails an exercise.
import { InspectionDoc, Table, Colonne, Ligne, norm, estErreur, liste } from '../grist/inspection';
import type { Resultat } from './types';

export { norm, estErreur, liste };

export const ok = (): Resultat => ({ ok: true });
export const ko = (cle = 'defaut', vars?: Resultat['vars']): Resultat => ({ ok: false, cle, vars });

/** Loose equality: numbers within 1e-6 (or 0.01 for money-like values), text without case and extra spaces. */
export function egal(a: any, b: any): boolean {
  if (a == null || a === '') return b == null || b === '';
  if (typeof b === 'number') {
    const x = typeof a === 'string' ? parseFloat(a.replace(/\s/g, '').replace(',', '.')) : a;
    return typeof x === 'number' && Math.abs(x - b) < Math.max(1e-6, Math.abs(b) * 1e-9);
  }
  if (typeof b === 'string') return typeof a === 'string' && texte(a) === texte(b);
  if (typeof b === 'boolean') return a === b;
  return a === b;
}
export const texte = (s: any) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
export const texteSansAccent = (s: any) => norm(s);

/** Today's date as Grist stores it (seconds since 1970, midnight UTC). */
export function aujourdhui(): number {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 1000;
}
export const dateGrist = (iso: string) => Date.parse(iso + 'T00:00:00Z') / 1000;

/** A table named like this (tolerant), or undefined. */
export function tableNommee(doc: InspectionDoc, ...noms: string[]): Table | undefined {
  const ts = doc.tables();
  for (const n of noms) {
    const t = ts.find((x) => norm(x.id) === norm(n)) ?? ts.find((x) => norm(x.id).replace(/s$/, '') === norm(n).replace(/s$/, ''));
    if (t) return t;
  }
  return undefined;
}

/** The table holding these values in one of its columns ("la table qui contient Judo et Tennis"). */
export function tableContenant(doc: InspectionDoc, valeurs: string[], sauf: string[] = []): Table | undefined {
  const voulu = valeurs.map(texte);
  let best: { t: Table; n: number; lignes: number } | undefined;
  for (const t of doc.tables()) {
    if (sauf.includes(t.id)) continue;
    const rows = doc.lignes(t.id);
    for (const c of t.colonnes) {
      if (/^Ref/.test(c.type)) continue;
      const vals = new Set(rows.map((r) => texte(r[c.id])));
      const n = voulu.filter((v) => vals.has(v)).length;
      if (n === voulu.length && (!best || rows.length < best.lignes)) best = { t, n, lignes: rows.length };
    }
  }
  return best?.t;
}

/** The column whose values are these (by row), in any table. */
export function colonneContenant(doc: InspectionDoc, table: string, valeurs: any[]): Colonne | undefined {
  const t = doc.table(table);
  if (!t) return undefined;
  const rows = doc.lignes(t.id);
  return t.colonnes.find((c) => valeurs.every((v) => rows.some((r) => egal(r[c.id], v))));
}

/** Columns of `table` that reference `cible` (Ref or RefList). */
export function colonnesRefVers(doc: InspectionDoc, table: string, cible: string, liste = false): Colonne[] {
  const t = doc.table(table);
  return (t?.colonnes ?? []).filter((c) => c.typeBase === (liste ? 'RefList' : 'Ref') && c.cible && norm(c.cible) === norm(cible));
}

/** A column by name (tolerant), or by a name that contains a word ("tarif" finds "Tarif annuel"). */
export function colonneNommee(doc: InspectionDoc, table: string, ...noms: string[]): Colonne | undefined {
  const t = doc.table(table);
  if (!t) return undefined;
  for (const n of noms) {
    const c = t.colonnes.find((x) => norm(x.id) === norm(n) || norm(x.label) === norm(n));
    if (c) return c;
  }
  for (const n of noms) {
    const c = t.colonnes.find((x) => norm(x.label).includes(norm(n)) || norm(x.id).includes(norm(n)));
    if (c) return c;
  }
  return undefined;
}

/** The row whose display value in `col` is `valeur` (tolerant). */
export function ligneOu(doc: InspectionDoc, table: string, col: string, valeur: any): Ligne | undefined {
  return doc.lignes(table).find((r) => egal(doc.affiche(table, r.id, col), valeur));
}

/** First non-reference column of a table (Grist's usual display column). */
export const premiereColonne = (t: Table | undefined) => t?.colonnes.find((c) => !c.typeBase.startsWith('Ref') && !c.estFormule)?.id ?? t?.colonnes[0]?.id;

/** The column whose values follow `attendu(row)` on every row, among `candidats`. */
export function colonneDonnant(doc: InspectionDoc, table: string, attendu: (r: Ligne) => any, candidats?: Colonne[]): Colonne | undefined {
  const t = doc.table(table);
  const rows = doc.lignes(table);
  if (!t || !rows.length) return undefined;
  return (candidats ?? t.colonnes).find((c) => rows.every((r) => egal(doc.affiche(table, r.id, c.id), attendu(r))));
}

/** Errors (#TypeError…) in a column. */
export const erreursDans = (doc: InspectionDoc, table: string, col: string) =>
  doc.lignes(table).map((r) => r[col]).filter(estErreur);

export const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;

const TYPES_FR: Record<string, string> = {
  Text: 'Texte', Numeric: 'Numérique', Int: 'Entier', Bool: 'Booléen', Date: 'Date', DateTime: 'Date et heure',
  Choice: 'Choix unique', ChoiceList: 'Choix multiple', Ref: 'Référence', RefList: 'Référence multiple',
  Attachments: 'Pièce jointe', Any: 'Any',
};
/** A column type as Grist's French interface names it ("Ref:Sports" → "Référence"). */
export const typeFr = (type: string) => TYPES_FR[String(type).split(':')[0]] ?? String(type);
