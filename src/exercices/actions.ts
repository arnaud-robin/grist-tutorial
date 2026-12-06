// Ready-made Grist actions for solutions, mutations and test variants, so
// that exercise authors do not need to know Grist's action format.
import type { Action } from '../grist/panneau';
import { InspectionDoc, liste } from '../grist/inspection';
import { egal } from './tolerant';

/** Turns a text column into a reference: each value becomes the row of `cible` whose `colAffichee` matches. */
export function convertirEnRef(doc: InspectionDoc, table: string, col: string, cible: string, colAffichee: string): Action[] {
  const t = doc.table(table)!.id, c = doc.colonne(table, col)!, tc = doc.table(cible)!.id, show = doc.colonne(cible, colAffichee)!;
  const cibles = doc.lignes(tc);
  const rows = doc.lignes(t);
  const ids = rows.map((r) => cibles.find((x) => egal(x[show.id], r[c.id]))?.id ?? 0);
  return [
    ['ModifyColumn', t, c.id, { type: `Ref:${tc}` }],
    ['BulkUpdateRecord', t, rows.map((r) => r.id), { [c.id]: ids }],
    ['ModifyColumn', t, c.id, { visibleCol: show.ref }],
    ['SetDisplayFormula', t, null, c.ref, `$${c.id}.${show.id}`],
  ];
}

/** Adds a formula column (with a label). */
export function ajouterFormule(table: string, id: string, formule: string, label?: string, type = 'Any'): Action[] {
  const a: Action[] = [['AddColumn', table, id, { isFormula: true, formula: formule, type }]];
  if (label && label !== id) a.push(['ModifyColumn', table, id, { label, untieColIdFromLabel: true }]);
  return a;
}

/** Adds a data column. */
export function ajouterColonne(table: string, id: string, type = 'Text', opts: Record<string, any> = {}): Action[] {
  return [['AddColumn', table, id, { isFormula: false, type, ...opts }]];
}

/** Updates the rows of `table` whose `col` displays `valeur`. */
export function modifierOu(doc: InspectionDoc, table: string, col: string, valeur: any, changes: Record<string, any>): Action[] {
  const t = doc.table(table)!.id;
  const ids = doc.lignes(t).filter((r) => egal(doc.affiche(t, r.id, col), valeur)).map((r) => r.id);
  const cols: Record<string, any[]> = {};
  for (const [k, v] of Object.entries(changes)) cols[doc.colonne(t, k)?.id ?? k] = ids.map(() => v);
  return ids.length ? [['BulkUpdateRecord', t, ids, cols]] : [];
}

/** Test 4 (tolerance): every table and column renamed, keeping the meaning (case, accents, underscores). */
export function varianteNoms(doc: InspectionDoc): Action[] {
  const a: Action[] = [];
  for (const t of doc.tables()) {
    for (const c of t.colonnes) {
      a.push(['RenameColumn', t.id, c.id, c.id.toLowerCase() + '_']);
    }
  }
  for (const t of doc.tables()) {
    const n = t.id.toUpperCase();
    if (n !== t.id) a.push(['RenameTable', t.id, n]);
  }
  return a;
}

/** Test 5: the same values "typed by hand": every formula column becomes a data column. */
export function formulesEnDur(doc: InspectionDoc): Action[] {
  const a: Action[] = [];
  for (const t of doc.tables()) for (const c of t.colonnes) if (c.estFormule) a.push(['ModifyColumn', t.id, c.id, { isFormula: false, formula: '' }]);
  return a;
}

export { liste };
