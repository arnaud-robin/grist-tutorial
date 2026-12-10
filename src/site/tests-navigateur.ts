// Checks of the access rules evaluator, run by tests/run.cjs on the live
// document of chapter 2.4 (members linked to their sport).
import type { PanneauGrist } from '../grist/panneau';
import { InspectionDoc } from '../grist/inspection';
import { ConfigAcces, UtilisateurFictif, lignesLisibles, decider, compiler } from '../exercices/acces';
import { actionsAccesDoc, lireAccesDoc, lirePermissions } from '../exercices/acces-doc';

export function testsAcces(p: PanneauGrist) {
  const doc = new InspectionDoc(p);
  const out: { test: string; ok: boolean; detail?: string }[] = [];
  const t = (test: string, f: () => boolean | string) => {
    try { const r = f(); out.push({ test, ok: r === true, detail: r === true ? undefined : String(r) }); }
    catch (e: any) { out.push({ test, ok: false, detail: e.message }); }
  };
  const prof: UtilisateurFictif = { email: 'judo@relais.fr', nom: 'Prof de judo', acces: 'editors' };
  const tresorier: UtilisateurFictif = { email: 'tresorier@relais.fr', nom: 'Trésorier', acces: 'editors' };
  // Profs: a table of profs with their sport, as chapter 5.2 does it, simulated with a user attribute on Sports.Nom.
  const cfg: ConfigAcces = {
    attributs: [],
    ressources: [
      { table: 'Adherents', colonnes: '*', regles: [
        { condition: 'user.Email == "tresorier@relais.fr"', permissions: { R: 'autoriser', U: 'autoriser' } },
        { condition: 'rec.Sport.Nom != "Judo"', permissions: { R: 'refuser' } },
      ] },
      { table: 'Adherents', colonnes: ['Email'], regles: [{ condition: 'user.Email != "tresorier@relais.fr"', permissions: { U: 'refuser' } }] },
    ],
  };
  t('une règle de ligne masque les autres sports', () => {
    const n = lignesLisibles(doc, cfg, prof, 'Adherents').length;
    return n === 4 || `${n} lignes visibles au lieu de 4`;
  });
  t('la première règle qui s’applique gagne', () => lignesLisibles(doc, cfg, tresorier, 'Adherents').length === 8);
  t('une règle de colonne passe avant la règle de table', () => {
    const r = doc.lignes('Adherents')[0];
    return !decider(doc, cfg, prof, 'Adherents', 'U', r.id, 'Email').autorise && decider(doc, cfg, prof, 'Adherents', 'U', r.id, 'Nom').autorise;
  });
  t('les lecteurs ne modifient rien par défaut', () => !decider(doc, { attributs: [], ressources: [] }, { ...prof, acces: 'viewers' }, 'Sports', 'U', 1).autorise);
  t('attribut utilisateur, in, not, and, or, .lower()', () => {
    const f = compiler('user.Email.lower() in ["a@b.fr", "c@d.fr"] and not (rec.x == 2 or False)');
    return f({ user: { Email: 'A@B.fr' }, rec: { x: 3 }, newRec: null } as any) === true;
  });
  t('une formule invalide est signalée', () => { try { compiler('user.Email =='); return 'acceptée'; } catch { return true; } });
  // As in Grist: an attribute that finds no row is still true; its id is 0.
  const parSport: ConfigAcces = { attributs: [{ nom: 'S', table: 'Sports', colonne: 'Nom', cle: 'Name' }], ressources: [] };
  const inconnu: UtilisateurFictif = { email: 'x@relais.fr', nom: 'Personne', acces: 'editors' };
  t('un attribut sans ligne est vrai, son id vaut 0', () => {
    const r = (c: string) => decider(doc, { ...parSport, ressources: [{ table: 'Sports', colonnes: '*', regles: [{ condition: c, permissions: { R: 'refuser' } }] }] }, inconnu, 'Sports', 'R', 1).autorise;
    return (!r('user.S') && r('user.S.id')) || `user.S : ${r('user.S')}, user.S.id : ${r('user.S.id')}`;
  });
  t('les permissions de Grist se lisent', () => {
    const p = lirePermissions('+R-CUD');
    return (p.R === 'autoriser' && p.U === 'refuser' && p.C === 'refuser' && p.D === 'refuser' && !Object.keys(lirePermissions('-S')).length) || JSON.stringify(p);
  });
  t('les règles écrites dans le document se relisent à l’identique', () => {
    const tables: Record<string, any[]> = { _grist_ACLResources: [], _grist_ACLRules: [] };
    const ids: Record<string, number> = { _grist_ACLResources: 0, _grist_ACLRules: 0 };
    const reel = new Map<number, number>();
    for (const [, table, id, champs] of actionsAccesDoc(null, { ...cfg, attributs: parSport.attributs }) as any[]) {
      const n = ++ids[table];
      if (table === '_grist_ACLResources') reel.set(id, n);
      tables[table].push({ id: n, ...champs, ...(champs.resource ? { resource: reel.get(champs.resource) } : {}) });
    }
    const faux = { getTable: (t: string) => ({ getRecords: () => tables[t] ?? [] }) };
    const lu = lireAccesDoc(faux);
    const attendu = { attributs: parSport.attributs, ressources: cfg.ressources };
    return JSON.stringify(lu) === JSON.stringify(attendu) || JSON.stringify(lu);
  });
  return out;
}
