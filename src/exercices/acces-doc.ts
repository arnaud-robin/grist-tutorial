// The access rules as Grist stores them, in the document itself:
// _grist_ACLResources (a table and its columns, '*' for all; '*' table for
// the default rules; '*SPECIAL' for the special rules) and _grist_ACLRules
// (a condition and a permissions text such as "-CUD", or a user attribute).
// The learner edits them in Grist's real page (Outils › Permissions
// avancées); the checker reads them back into a ConfigAcces and evaluates
// them on fictional users (acces.ts).
import type { Action, PanneauGrist } from '../grist/panneau';
import { ConfigAcces, Effet, Perm, PERMS, Regle, Ressource, accesVide } from './acces';

type Rec = Record<string, any> & { id: number };
const recs = (docData: any, t: string): Rec[] => docData?.getTable(t)?.getRecords() ?? [];

/** "+R-CUD", "-CUD", "all", "none" to our permissions (the S bit, structure, is not ours). */
export function lirePermissions(txt: string): Partial<Record<Perm, Effet>> {
  const out: Partial<Record<Perm, Effet>> = {};
  const t = (txt || '').trim();
  if (t === 'all') { for (const p of PERMS) out[p] = 'autoriser'; return out; }
  if (t === 'none') { for (const p of PERMS) out[p] = 'refuser'; return out; }
  let effet: Effet | null = null;
  for (const ch of t) {
    if (ch === '+') effet = 'autoriser';
    else if (ch === '-') effet = 'refuser';
    else if (effet && (PERMS as string[]).includes(ch)) out[ch as Perm] = effet;
  }
  return out;
}

export function ecrirePermissions(p: Partial<Record<Perm, Effet>>): string {
  const plus = PERMS.filter((x) => p[x] === 'autoriser').join('');
  const moins = PERMS.filter((x) => p[x] === 'refuser').join('');
  return (plus ? `+${plus}` : '') + (moins ? `-${moins}` : '');
}

/** The rules saved in the document. */
export function lireAccesDoc(docData: any): ConfigAcces {
  const cfg = accesVide();
  const ressources = recs(docData, '_grist_ACLResources');
  const regles = recs(docData, '_grist_ACLRules').slice().sort((a, b) => (a.rulePos ?? 0) - (b.rulePos ?? 0));
  const parRessource = new Map<number, Ressource>();
  // Grist's page lists the tables in their order of creation: keep it.
  for (const r of ressources.slice().sort((a, b) => a.id - b.id)) {
    if (!r.tableId || r.tableId.startsWith('*SPECIAL')) continue;
    const res: Ressource = { table: r.tableId, colonnes: !r.colIds || r.colIds === '*' ? '*' : String(r.colIds).split(',').filter(Boolean), regles: [] };
    parRessource.set(r.id, res);
  }
  for (const g of regles) {
    if (g.userAttributes) {
      try {
        const a = JSON.parse(g.userAttributes);
        cfg.attributs.push({ nom: a.name, table: a.tableId, colonne: a.lookupColId, cle: a.charId && a.charId !== 'Email' ? a.charId : undefined });
      } catch { /* a broken attribute is ignored, as Grist does */ }
      continue;
    }
    const res = parRessource.get(g.resource);
    if (!res) continue;
    const permissions = lirePermissions(g.permissionsText);
    // A rule about the structure only (S), or empty: nothing for us.
    if (!Object.keys(permissions).length) continue;
    const regle: Regle = { condition: g.aclFormula ?? '', permissions };
    if (g.memo) regle.memo = g.memo;
    res.regles.push(regle);
  }
  for (const res of parRessource.values()) if (res.regles.length) cfg.ressources.push(res);
  return cfg;
}

/**
 * Actions that make the document's rules be `cfg`: every rule and resource
 * is replaced, except the special ones (structure, seed rule…), which the
 * learner sets in Grist and the checker does not need.
 */
export function actionsAccesDoc(docData: any, cfg: ConfigAcces): Action[] {
  const ressources = recs(docData, '_grist_ACLResources');
  const speciales = new Set(ressources.filter((r) => String(r.tableId).startsWith('*SPECIAL')).map((r) => r.id));
  const vieillesRegles = recs(docData, '_grist_ACLRules').filter((g) => !speciales.has(g.resource));
  // Grist keeps an empty placeholder resource ('' / ''): leave it.
  const vieillesRessources = ressources.filter((r) => !speciales.has(r.id) && r.tableId);
  const actions: Action[] = [];
  if (vieillesRegles.length) actions.push(['BulkRemoveRecord', '_grist_ACLRules', vieillesRegles.map((g) => g.id)]);
  if (vieillesRessources.length) actions.push(['BulkRemoveRecord', '_grist_ACLResources', vieillesRessources.map((r) => r.id)]);
  let id = -1;
  let pos = 1;
  const ressource = (tableId: string, colIds: string) => {
    const r = id--;
    actions.push(['AddRecord', '_grist_ACLResources', r, { tableId, colIds }]);
    return r;
  };
  const regle = (resource: number, champs: Record<string, any>) =>
    actions.push(['AddRecord', '_grist_ACLRules', null, { resource, rulePos: pos++, ...champs }]);
  const defaut = cfg.attributs.length || cfg.ressources.some((r) => r.table === '*') ? ressource('*', '*') : 0;
  for (const a of cfg.attributs) {
    regle(defaut, { aclFormula: '', permissionsText: '', userAttributes: JSON.stringify({ name: a.nom, tableId: a.table, lookupColId: a.colonne, charId: a.cle ?? 'Email' }) });
  }
  for (const r of cfg.ressources) {
    const res = r.table === '*' ? defaut : ressource(r.table, r.colonnes === '*' ? '*' : r.colonnes.join(','));
    for (const g of r.regles) regle(res, { aclFormula: g.condition, permissionsText: ecrirePermissions(g.permissions), memo: g.memo ?? '' });
  }
  return actions;
}

/** Makes the document's rules be `cfg` (nothing to do if they already are). */
export async function ecrireAccesDoc(p: PanneauGrist, cfg: ConfigAcces): Promise<void> {
  if (JSON.stringify(lireAccesDoc(p.docData)) === JSON.stringify(cfg)) return;
  await p.envoyerRegles(actionsAccesDoc(p.docData, cfg));
}

export const accesVideDoc = (c: ConfigAcces) => !c.attributs.length && !c.ressources.length;
