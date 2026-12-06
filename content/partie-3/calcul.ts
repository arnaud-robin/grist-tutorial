// Shared by most exercises of part 3: "a column of this table computes
// this, for every row". The column is found by its values, whatever its
// name; each criterion says what it found (the column, how many rows are
// right, the first wrong row). A criterion with a mutation changes the data
// and checks that the columns found before follow: values typed by hand
// do not.
import type { ExerciceCode, Critere, ErreurFrequente, Etape, EtatDepart, TypeExercice } from '@fg/exercices/types';
import type { InspectionDoc, Colonne, Ligne, Table } from '@fg/grist/inspection';
import type { Action } from '@fg/grist/panneau';
import { ok, ko, norm } from '@fg/exercices/tolerant';
import { montrer, nomCol } from '@etats/partie-3';

export interface Calcul {
  /** Criterion id (its texts are in the YAML). */
  id: string;
  table: (doc: InspectionDoc) => Table | undefined;
  /** Is `v` (the cell's value) right for row `r`? */
  accepte: (doc: InspectionDoc, r: Ligne, v: any) => boolean;
  /** How the row is named in messages (a first name, a sport). */
  nomLigne: (doc: InspectionDoc, r: Ligne) => string;
  /** Starting columns, never taken for an attempt (names, without case or accents). */
  depart?: string[];
  lien?: string;
}

export interface Trouvee { c: Colonne; bons: number; total: number; faux?: Ligne }

const valeurDe = (doc: InspectionDoc, t: Table, r: Ligne, c: Colonne) => (c.typeBase === 'Ref' ? doc.affiche(t.id, r.id, c.id) : r[c.id]);

/** Scores a column for a computation. */
export function score(doc: InspectionDoc, k: Calcul, c: Colonne): Trouvee | undefined {
  const t = k.table(doc);
  if (!t) return undefined;
  const rows = doc.lignes(t.id);
  let bons = 0, faux: Ligne | undefined;
  for (const r of rows) {
    let b = false;
    try { b = k.accepte(doc, r, valeurDe(doc, t, r, c)); } catch { b = false; }
    if (b) bons++; else faux ??= r;
  }
  return { c, bons, total: rows.length, faux };
}

const deDepart = (k: Calcul, c: Colonne) => (k.depart ?? []).some((n) => norm(c.id) === norm(n) || norm(c.label) === norm(n));

/**
 * The column computing `k`: a column right on every row (formula first), or
 * else the formula column (not a starting one) right on the most rows.
 */
export function trouver(doc: InspectionDoc, k: Calcul): Trouvee | undefined {
  const t = k.table(doc);
  if (!t) return undefined;
  const scores = t.colonnes.map((c) => score(doc, k, c)!).filter((s) => s.total > 0);
  const pleins = scores.filter((s) => s.bons === s.total);
  const plein = pleins.find((s) => s.c.estFormule) ?? pleins[0];
  if (plein) return plein;
  return scores.filter((s) => s.c.estFormule && !deDepart(k, s.c) && s.bons > 0).sort((a, b) => b.bons - a.bons)[0];
}

/** Criterion: a formula column computes `k` on every row. Keys: defaut, partiel, tapee. */
export function critereCalcul(k: Calcul): Critere {
  return {
    id: k.id,
    lien: k.lien,
    verifier: ({ doc }) => {
      const t = k.table(doc);
      if (!t) return ko('defaut');
      const f = trouver(doc, k);
      if (!f) return ko('defaut');
      if (f.bons < f.total) {
        const r = f.faux!;
        return ko('partiel', { colonne: nomCol(f.c), n: f.bons, total: f.total, ligne: k.nomLigne(doc, r), valeur: montrer(valeurDe(doc, t, r, f.c)) });
      }
      return f.c.estFormule ? ok() : ko('tapee', { colonne: nomCol(f.c) });
    },
  };
}

/**
 * Criterion with a mutation: the data changes, and every column found
 * before must follow. Keys: absente, defaut (with {colonne}, {ligne}, {valeur}).
 */
export function critereSuit(o: { id: string; lien?: string; calculs: Calcul[]; actions: (doc: InspectionDoc) => Action[][] }): Critere {
  let avant = new Map<string, string>();
  return {
    id: o.id,
    lien: o.lien,
    mutation: ({ doc }) => {
      avant = new Map();
      for (const k of o.calculs) {
        const f = trouver(doc, k);
        if (f && f.bons === f.total) avant.set(k.id, f.c.id);
      }
      return avant.size === o.calculs.length ? o.actions(doc) : [];
    },
    verifier: ({ doc }) => {
      if (avant.size < o.calculs.length) return ko('absente');
      for (const k of o.calculs) {
        const t = k.table(doc)!;
        const c = t.colonnes.find((x) => x.id === avant.get(k.id));
        if (!c) return ko('absente');
        const s = score(doc, k, c)!;
        if (s.bons < s.total) return ko('defaut', { colonne: nomCol(c), ligne: k.nomLigne(doc, s.faux!), valeur: montrer(valeurDe(doc, t, s.faux!, c)), n: s.bons, total: s.total });
      }
      return ok();
    },
  };
}

/** A new column (not a starting one) with these properties, for the frequent errors. */
export function colonneNeuve(doc: InspectionDoc, t: Table | undefined, depart: string[], test: (c: Colonne, valeurs: any[]) => boolean): Colonne | undefined {
  if (!t) return undefined;
  const rows = doc.lignes(t.id);
  return t.colonnes.find((c) => !depart.some((n) => norm(c.id) === norm(n) || norm(c.label) === norm(n)) && test(c, rows.map((r) => r[c.id])));
}

export function exerciceCalcul(o: {
  id: string; type: TypeExercice; depart: string | EtatDepart;
  calculs: Calcul[];
  suit?: { id: string; lien?: string; actions: (doc: InspectionDoc) => Action[][] };
  autres?: Critere[];
  erreurs?: ErreurFrequente[];
  solution: Etape[];
  tests?: ExerciceCode['tests'];
}): ExerciceCode {
  return {
    id: o.id,
    type: o.type,
    depart: o.depart,
    criteres: [
      ...o.calculs.map(critereCalcul),
      ...(o.autres ?? []),
      ...(o.suit ? [critereSuit({ ...o.suit, calculs: o.calculs })] : []),
    ],
    erreurs: o.erreurs,
    solution: o.solution,
    tests: o.tests,
  };
}

/** The computation is done: a formula column right on every row. */
export function reussi(doc: InspectionDoc, k: Calcul): boolean {
  const f = trouver(doc, k);
  return !!f && f.bons === f.total && f.c.estFormule;
}
