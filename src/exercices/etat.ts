// Builds a starting state in the live panel: tables, columns (types,
// references, formulas, trigger formulas, choices), rows, extra actions.
// An exercise's starting state is often the previous exercise's solution
// (`base: { apres: id }`). The undo history is cleared afterwards, as in the
// speedrun. Each built state is kept as a snapshot, so loading it again
// (Recommencer, coming back) skips the preparation.
import type { PanneauGrist, Action } from '../grist/panneau';
import { InspectionDoc } from '../grist/inspection';
import type { EtatDepart, TableDef, Etape, Actions } from './types';
import { ETATS, CODES } from './registre';
import { ConfigAcces, accesVide } from './acces';
import { ecrireAccesDoc, lireAccesDoc } from './acces-doc';

export type EtatCharge = { acces: ConfigAcces };
const cache = new Map<string, { snapshot: string; acces: ConfigAcces }>();

export const resoudreActions = (a: Actions | undefined, doc: InspectionDoc): Action[] => (typeof a === 'function' ? a(doc) : a ?? []);

export function etatDef(e: string | EtatDepart): EtatDepart {
  if (typeof e !== 'string') return e;
  const d = ETATS.get(e);
  if (!d) throw new Error(`État de départ inconnu : ${e}`);
  return d;
}

/** The starting state of an exercise. */
export function departDe(exoId: string): EtatDepart {
  const code = CODES.get(exoId);
  if (!code?.depart) return { id: 'vide', tables: [] };
  return etatDef(code.depart);
}

/**
 * Sends actions, then shows the columns they created on the page's table
 * and card widgets. A column added through Grist's interface appears on the
 * page; one added by an action does not, which would leave the learner (or
 * a demonstration) with a column nobody can see.
 */
export async function envoyerEnMontrant(p: PanneauGrist, actions: Action[]): Promise<any> {
  const refs = () => new Set<number>(p.docData.getTable('_grist_Tables_column').getRecords().map((c: any) => c.id));
  const avant = refs();
  const res = await p.envoyer(actions);
  const champs = p.docData.getTable('_grist_Views_section_field').getRecords();
  const sections = p.docData.getTable('_grist_Views_section').getRecords().filter((s: any) => s.parentId && ['record', 'detail'].includes(s.parentKey));
  const nouvelles = p.docData.getTable('_grist_Tables_column').getRecords()
    .filter((c: any) => !avant.has(c.id) && c.colId !== 'manualSort' && !String(c.colId).startsWith('gristHelper_'));
  const ajouts: Action[] = [];
  for (const c of nouvelles) for (const s of sections) {
    if (s.tableRef !== c.parentId || champs.some((f: any) => f.parentId === s.id && f.colRef === c.id)) continue;
    ajouts.push(['AddRecord', '_grist_Views_section_field', null, { parentId: s.id, colRef: c.id, parentPos: 10000 + c.parentPos }]);
  }
  if (ajouts.length) await p.envoyer(ajouts);
  return res;
}

/** Plays a solution's actions on the live document (no animation). */
export async function jouerSolution(p: PanneauGrist, etapes: Etape[], acces: ConfigAcces): Promise<ConfigAcces> {
  const doc = new InspectionDoc(p);
  for (const e of etapes) {
    const a = resoudreActions(e.actions, doc);
    if (a.length) await envoyerEnMontrant(p, a);
    if (e.acces) acces = e.acces(structuredClone(acces));
  }
  // The rules live in the document, where Grist's rules page shows them.
  await ecrireAccesDoc(p, acces);
  return acces;
}

export async function chargerEtat(p: PanneauGrist, e: string | EtatDepart, opts: { sansCache?: boolean } = {}): Promise<EtatCharge> {
  const def = etatDef(e);
  const c = !opts.sansCache && cache.get(def.id);
  if (c) {
    await p.charger({ snapshot: c.snapshot });
    p.viderHistorique();
    await ouvrirPage(p, def.page);
    return { acces: structuredClone(c.acces) };
  }
  let acces = accesVide();
  if (def.base) {
    if (typeof def.base === 'string') {
      acces = (await chargerEtat(p, def.base, opts)).acces;
    } else {
      const exo = CODES.get(def.base.apres);
      if (!exo) throw new Error(`Exercice inconnu : ${def.base.apres}`);
      acces = (await chargerEtat(p, departDe(exo.id), opts)).acces;
      if (exo.acces?.depart && !acces.ressources.length && !acces.attributs.length) acces = structuredClone(exo.acces.depart);
      acces = await jouerSolution(p, exo.solution, acces);
    }
  } else {
    await p.charger({ csv: 'A\n1\n' });
  }
  const doc = new InspectionDoc(p);
  const initial = !def.base;
  if (def.tables?.length) await creerTables(p, def.tables);
  if (initial) {
    // Remove the table made from the boot CSV.
    const boot = doc.tables().find((t) => t.id === 'Data');
    if (boot) await p.envoyer([['RemoveTable', 'Data']]);
  }
  const extra = resoudreActions(def.actions, doc);
  if (extra.length) await p.envoyer(extra);
  await ecrireAccesDoc(p, acces);
  acces = lireAccesDoc(p.docData);
  p.viderHistorique();
  await ouvrirPage(p, def.page);
  if (!opts.sansCache) {
    try { cache.set(def.id, { snapshot: p.instantane(), acces: structuredClone(acces) }); } catch (err) { console.warn(err); }
  }
  return { acces };
}

export async function ouvrirPage(p: PanneauGrist, nom?: string) {
  const views = p.docData.getTable('_grist_Views').getRecords();
  const pages = p.docData.getTable('_grist_Pages').getRecords().sort((a: any, b: any) => a.pagePos - b.pagePos);
  const v = nom ? views.find((x: any) => x.name === nom) : views.find((x: any) => x.id === pages[0]?.viewRef);
  if (v) await p.gd.openDocPage(v.id);
}

/** Creates tables, columns and rows from definitions, in a few bundles. */
export async function creerTables(p: PanneauGrist, tables: TableDef[]) {
  const dd = p.docData;
  const meta = (t: string) => dd.getTable(t).getRecords();
  // 1. Tables with their data columns (references added once every table exists).
  await p.envoyer(tables.map((t) => ['AddTable', t.id, t.cols.filter((c) => !c.ref && !c.refListe && !c.formule).map((c) => ({
    id: c.id,
    type: c.type ?? 'Text',
    isFormula: false,
    formula: c.formuleInit ?? '',
    widgetOptions: c.choix ? JSON.stringify({ choices: c.choix }) : '',
  }))]));
  // 2. Reference columns.
  const refs: Action[] = [];
  for (const t of tables) for (const c of t.cols) {
    if (c.ref) refs.push(['AddColumn', t.id, c.id, { type: `Ref:${c.ref}`, isFormula: false }]);
    if (c.refListe) refs.push(['AddColumn', t.id, c.id, { type: `RefList:${c.refListe}`, isFormula: false }]);
  }
  if (refs.length) await envoyerEnMontrant(p, refs);
  // 3. Rows. A reference value is the target's first-column value; row ids are 1..n in order.
  const rowActions: Action[] = [];
  for (const t of tables) {
    if (!t.lignes?.length) continue;
    const dataCols = t.cols.filter((c) => !c.formule);
    const colValues: Record<string, any[]> = {};
    dataCols.forEach((c) => { colValues[c.id] = []; });
    for (const l of t.lignes) {
      t.cols.forEach((c, i) => {
        if (c.formule) return;
        let v = l[i];
        if (c.ref) v = v == null || v === '' ? 0 : idDans(tables, c.ref, v);
        else if (c.refListe) v = v == null || v === '' ? null : ['L', ...(Array.isArray(v) ? v : [v]).map((x) => idDans(tables, c.refListe!, x))];
        else if (c.type === 'Date' && typeof v === 'string') v = Date.parse(v + 'T00:00:00Z') / 1000;
        else if (c.type === 'ChoiceList' && Array.isArray(v)) v = ['L', ...v];
        colValues[c.id].push(v);
      });
    }
    rowActions.push(['BulkAddRecord', t.id, t.lignes.map(() => null), colValues]);
  }
  if (rowActions.length) await p.envoyer(rowActions);
  // 4. Formula columns, then labels and the display column of references.
  const after: Action[] = [];
  for (const t of tables) for (const c of t.cols) {
    if (c.formule) after.push(['AddColumn', t.id, c.id, { type: c.type ?? 'Any', isFormula: true, formula: c.formule }]);
  }
  if (after.length) await envoyerEnMontrant(p, after);
  const cols = meta('_grist_Tables_column');
  const tabs = meta('_grist_Tables');
  const colRef = (table: string, colId: string) => {
    const tref = tabs.find((x: any) => x.tableId === table)?.id;
    return cols.find((x: any) => x.parentId === tref && x.colId === colId)?.id;
  };
  const finish: Action[] = [];
  for (const t of tables) for (const c of t.cols) {
    if (c.label && c.label !== c.id) finish.push(['ModifyColumn', t.id, c.id, { label: c.label, untieColIdFromLabel: true }]);
    const target = c.ref ?? c.refListe;
    if (target) {
      const tdef = tables.find((x) => x.id === target);
      const show = c.affiche ?? tdef?.cols[0]?.id;
      const showRef = show && colRef(target, show);
      if (showRef) {
        finish.push(['ModifyColumn', t.id, c.id, { visibleCol: showRef }]);
        finish.push(['SetDisplayFormula', t.id, null, colRef(t.id, c.id), `$${c.id}.${show}`]);
      }
    }
  }
  if (finish.length) await p.envoyer(finish);
}

function idDans(tables: TableDef[], table: string, valeur: any): number {
  if (typeof valeur === 'number') return valeur;
  const t = tables.find((x) => x.id === table);
  const i = t?.lignes?.findIndex((l) => String(l[0]).toLowerCase() === String(valeur).toLowerCase()) ?? -1;
  if (i < 0) throw new Error(`Référence introuvable : ${table} « ${valeur} »`);
  return i + 1;
}
