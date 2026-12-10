// Access rules simulator (prototype P2: grist-static reloads the document
// and drops the rules when they are saved). It keeps Grist's model:
// user attributes, rules per table, per column and default rules, a
// condition written in Grist's formula language, and permissions
// Read / Update / Create / Delete. The checker evaluates them itself on
// fictional users, as "Voir en tant que" would.
import { InspectionDoc, norm, liste } from '../grist/inspection';

export type Perm = 'R' | 'U' | 'C' | 'D';
export const PERMS: Perm[] = ['R', 'U', 'C', 'D'];
export type Effet = 'autoriser' | 'refuser';

export interface Regle {
  /** Grist formula, empty = "Tout le monde". */
  condition: string;
  permissions: Partial<Record<Perm, Effet>>;
  memo?: string;
}
export interface Ressource {
  /** Table id, or '*' for the default rules. */
  table: string;
  /** Column ids, or '*' for the whole table. */
  colonnes: string[] | '*';
  regles: Regle[];
}
export interface AttributUtilisateur {
  /** user.<nom> in formulas. */
  nom: string;
  table: string;
  /** Column of the table compared with the user attribute below. */
  colonne: string;
  /** What to look up: user.Email by default. */
  cle?: string;
}
export interface ConfigAcces { attributs: AttributUtilisateur[]; ressources: Ressource[] }
export interface UtilisateurFictif { email: string; nom: string; acces: 'owners' | 'editors' | 'viewers' }

export const accesVide = (): ConfigAcces => ({ attributs: [], ressources: [] });

// ---------- A small evaluator for Grist's condition formulas ----------
// Supports: user.X, rec.X, newRec.X, attribute chains through references,
// == != < > <= >= in, not in, and or not, strings, numbers, True False None,
// lists, OWNER EDITOR VIEWER, len(), .lower() .upper() .strip().

type Tok = { t: 'num' | 'str' | 'id' | 'op' | 'eof'; v: string };
function lex(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c)) { let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++; out.push({ t: 'num', v: src.slice(i, j) }); i = j; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1, s = '';
      while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; s += src[j++]; }
      out.push({ t: 'str', v: s }); i = j + 1; continue;
    }
    if (/[A-Za-z_À-ſ]/.test(c)) { let j = i; while (j < src.length && /[\wÀ-ſ]/.test(src[j])) j++; out.push({ t: 'id', v: src.slice(i, j) }); i = j; continue; }
    const two = src.slice(i, i + 2);
    if (['==', '!=', '<=', '>='].includes(two)) { out.push({ t: 'op', v: two }); i += 2; continue; }
    if ('<>()[],.'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    throw new Error(`Caractère inattendu « ${c} »`);
  }
  out.push({ t: 'eof', v: '' });
  return out;
}

type Noeud = (env: Env) => any;
type Env = { user: any; rec: any; newRec: any };

export function compiler(src: string): Noeud {
  const toks = lex(src);
  let k = 0;
  const peek = () => toks[k];
  const eat = (v?: string) => {
    const t = toks[k];
    if (v !== undefined && t.v !== v) throw new Error(`« ${v} » attendu`);
    k++;
    return t;
  };
  const orE = (): Noeud => {
    let a = andE();
    while (peek().v === 'or') { eat(); const l = a, r = andE(); a = (e) => truthy(l(e)) || truthy(r(e)); }
    return a;
  };
  const andE = (): Noeud => {
    let a = notE();
    while (peek().v === 'and') { eat(); const l = a, r = notE(); a = (e) => truthy(l(e)) && truthy(r(e)); }
    return a;
  };
  const notE = (): Noeud => {
    if (peek().v === 'not') { eat(); const a = notE(); return (e) => !truthy(a(e)); }
    return cmp();
  };
  const cmp = (): Noeud => {
    const a = postfix();
    const t = peek();
    if (['==', '!=', '<', '>', '<=', '>='].includes(t.v)) {
      eat(); const b = postfix(); const op = t.v;
      return (e) => compare(op, a(e), b(e));
    }
    if (t.v === 'in' || (t.v === 'not' && toks[k + 1]?.v === 'in')) {
      const neg = t.v === 'not'; eat(); if (neg) eat('in');
      const b = postfix();
      return (e) => { const r = contient(b(e), a(e)); return neg ? !r : r; };
    }
    return a;
  };
  const postfix = (): Noeud => {
    let a = atom();
    for (;;) {
      if (peek().v === '.') {
        eat(); const name = eat().v; const base = a;
        if (peek().v === '(') {
          eat('('); eat(')');
          a = (e) => methode(base(e), name);
        } else a = (e) => attr(base(e), name);
      } else break;
    }
    return a;
  };
  const atom = (): Noeud => {
    const t = eat();
    if (t.t === 'num') { const n = parseFloat(t.v); return () => n; }
    if (t.t === 'str') return () => t.v;
    if (t.v === '(') { const a = orE(); eat(')'); return a; }
    if (t.v === '[') {
      const items: Noeud[] = [];
      while (peek().v !== ']') { items.push(orE()); if (peek().v === ',') eat(); }
      eat(']');
      return (e) => items.map((f) => f(e));
    }
    if (t.t === 'id') {
      switch (t.v) {
        case 'True': return () => true;
        case 'False': return () => false;
        case 'None': return () => null;
        case 'OWNER': return () => 'owners';
        case 'EDITOR': return () => 'editors';
        case 'VIEWER': return () => 'viewers';
        case 'user': return (e) => e.user;
        case 'rec': return (e) => e.rec;
        case 'newRec': return (e) => e.newRec;
        case 'len': { eat('('); const a = orE(); eat(')'); return (e) => { const v = a(e); return Array.isArray(v) ? v.length : String(v ?? '').length; }; }
      }
      throw new Error(`Nom inconnu : ${t.v}`);
    }
    throw new Error(`Formule incomplète`);
  };
  const n = orE();
  if (peek().t !== 'eof') throw new Error(`Fin de formule attendue près de « ${peek().v} »`);
  return n;
}

/** A record seen from a formula: rec.Sport is the referenced record, rec.Sport.Nom its name. */
class Enreg {
  constructor(public doc: InspectionDoc, public table: string, public id: number) {}
}
// As in Grist, where the rules run in JavaScript: a record is always true,
// even the empty one of a user attribute that found no row (user.Prof for
// someone who is not a prof). Test its id instead: user.Prof.id.
const truthy = (v: any) => (v instanceof Enreg ? true : Array.isArray(v) ? v.length > 0 : !!v);
const valeurComparable = (v: any) => (v instanceof Enreg ? `${v.table}#${v.id}` : v);
function compare(op: string, a: any, b: any): boolean {
  const x = valeurComparable(a), y = valeurComparable(b);
  switch (op) {
    case '==': return x === y || (x == null && y == null);
    case '!=': return !(x === y || (x == null && y == null));
    case '<': return x < y;
    case '>': return x > y;
    case '<=': return x <= y;
    default: return x >= y;
  }
}
function contient(coll: any, v: any): boolean {
  if (typeof coll === 'string') return typeof v === 'string' && coll.includes(v);
  if (Array.isArray(coll)) return coll.some((x) => valeurComparable(x) === valeurComparable(v));
  return false;
}
function methode(v: any, name: string) {
  const s = String(v ?? '');
  if (name === 'lower') return s.toLowerCase();
  if (name === 'upper') return s.toUpperCase();
  if (name === 'strip') return s.trim();
  throw new Error(`Méthode inconnue : ${name}()`);
}
function attr(o: any, name: string): any {
  if (o == null) return null;
  if (o instanceof Enreg) {
    if (name === 'id') return o.id;
    if (!o.id) return null;
    const c = o.doc.colonne(o.table, name);
    if (!c) throw new Error(`Colonne inconnue : ${o.table}.${name}`);
    const v = o.doc.valeur(o.table, o.id, c.id);
    if (c.typeBase === 'Ref' && c.cible) return new Enreg(o.doc, c.cible, v || 0);
    if (c.typeBase === 'RefList' && c.cible) return liste(v).map((id) => new Enreg(o.doc, c.cible!, id));
    if (c.typeBase === 'ChoiceList') return liste(v);
    return v;
  }
  if (typeof o === 'object' && name in o) return o[name];
  if (typeof o === 'object' && o.__attributs) throw new Error(`Attribut utilisateur inconnu : user.${name}`);
  return null;
}

export function utilisateurPour(doc: InspectionDoc, cfg: ConfigAcces, u: UtilisateurFictif) {
  const user: any = { Email: u.email, Name: u.nom, Access: u.acces, UserID: u.email.length, IsLoggedIn: true, __attributs: true };
  for (const a of cfg.attributs) {
    const t = doc.table(a.table);
    const c = t && doc.colonne(t.id, a.colonne);
    const cle = String(user[a.cle ?? 'Email'] ?? '');
    const row = t && c ? doc.lignes(t.id).find((r) => norm(doc.affiche(t.id, r.id, c.id)) === norm(cle)) : undefined;
    user[a.nom] = new Enreg(doc, t?.id ?? a.table, row?.id ?? 0);
  }
  return user;
}

export type Decision = { autorise: boolean; regle?: Regle; ressource?: Ressource; erreur?: string };

/**
 * Can `u` do `perm` on row `rowId` (and column `col`) of `table`? Column
 * rules come first, then table rules, then default rules, then Grist's
 * defaults (owners and editors may do everything, viewers only read).
 */
export function decider(doc: InspectionDoc, cfg: ConfigAcces, u: UtilisateurFictif, table: string, perm: Perm, rowId?: number, col?: string): Decision {
  const user = utilisateurPour(doc, cfg, u);
  const t = doc.table(table)?.id ?? table;
  const rec = rowId ? new Enreg(doc, t, rowId) : null;
  const env: Env = { user, rec, newRec: rec };
  const memeTable = (r: Ressource) => r.table !== '*' && norm(r.table) === norm(t);
  const ordre = [
    ...cfg.ressources.filter((r) => memeTable(r) && r.colonnes !== '*' && col && r.colonnes.some((c) => norm(c) === norm(col))),
    ...cfg.ressources.filter((r) => memeTable(r) && r.colonnes === '*'),
    ...cfg.ressources.filter((r) => r.table === '*'),
  ];
  for (const res of ordre) {
    for (const regle of res.regles) {
      const effet = regle.permissions[perm];
      if (!effet) continue;
      let vrai: boolean;
      try {
        vrai = !regle.condition.trim() || truthy(compiler(regle.condition)(env));
      } catch (e: any) {
        // A rule about rec cannot be decided without a row: Grist skips it there.
        if (!rec && /rec/.test(regle.condition)) continue;
        return { autorise: false, regle, ressource: res, erreur: e.message };
      }
      if (vrai) return { autorise: effet === 'autoriser', regle, ressource: res };
    }
  }
  return { autorise: u.acces !== 'viewers' || perm === 'R' };
}

/** Checks every condition compiles; returns the error messages by rule. */
export function erreursFormules(cfg: ConfigAcces): string[] {
  const out: string[] = [];
  for (const r of cfg.ressources) for (const g of r.regles) {
    if (!g.condition.trim()) continue;
    try { compiler(g.condition); } catch (e: any) { out.push(`${r.table} : « ${g.condition} » — ${e.message}`); }
  }
  return out;
}

/** Rows of a table that `u` can read. */
export const lignesLisibles = (doc: InspectionDoc, cfg: ConfigAcces, u: UtilisateurFictif, table: string) =>
  doc.lignes(table).filter((r) => decider(doc, cfg, u, table, 'R', r.id).autorise);
