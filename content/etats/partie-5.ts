// Part 5 (Partager et sécuriser): Le Relais Sportif opens its document to
// its teachers. Starting state, fictional users of the access rules
// simulator, tolerant finders and the checks shared by chapter 5.2 and TP 5.
// Every check evaluates the rules on fictional users (src/exercices/acces.ts),
// never reads the formula text: any formulation that gives the right access
// is accepted.
import type { EtatDepart } from '@fg/exercices/types';
import type { InspectionDoc, Table, Colonne } from '@fg/grist/inspection';
import type { Action } from '@fg/grist/panneau';
import type { ConfigAcces, UtilisateurFictif, Perm, Ressource, Regle } from '@fg/exercices/acces';
import { decider, lignesLisibles, utilisateurPour } from '@fg/exercices/acces';
import { tableContenant, colonneContenant, egal, texte } from '@fg/exercices/tolerant';
import { SPORTS, ADHERENTS, sports, adherents, colRefSport, colPrenom } from '@etats/relais-sportif';

// ---------- The people of the club ----------

export const PRESIDENTE: UtilisateurFictif = { email: 'claire.dumont@exemple.fr', nom: 'Claire Dumont, présidente', acces: 'owners' };
export const TRESORIER: UtilisateurFictif = { email: 'marc.lefevre@exemple.fr', nom: 'Marc Lefèvre, trésorier', acces: 'editors' };
export type Prof = { nom: string; email: string; sport: string };
/** The teachers. Karim and Sophie are in the Profs table at the start; Julien and Lina arrive during chapter 5.2. */
export const KARIM: Prof = { nom: 'Karim Haddad', email: 'karim.haddad@exemple.fr', sport: 'Judo' };
export const SOPHIE: Prof = { nom: 'Sophie Lemoine', email: 'sophie.lemoine@exemple.fr', sport: 'Tennis' };
export const JULIEN: Prof = { nom: 'Julien Faure', email: 'julien.faure@exemple.fr', sport: 'Natation' };
export const LINA: Prof = { nom: 'Lina Roux', email: 'lina.roux@exemple.fr', sport: 'Yoga' };
/** Added by the mutations only: a second judo teacher. */
export const INES: Prof = { nom: 'Inès Garnier', email: 'ines.garnier@exemple.fr', sport: 'Judo' };
const TOUS_LES_PROFS = [KARIM, SOPHIE, JULIEN, LINA, INES];

export const utilisateur = (p: Prof): UtilisateurFictif => ({ email: p.email, nom: `${p.nom}, prof de ${p.sport.toLowerCase()}`, acces: 'editors' });
/** The fictional users of the simulator (« Voir en tant que »): the president, the treasurer and some teachers. */
export const utilisateursClub = (profs: Prof[]): UtilisateurFictif[] => [PRESIDENTE, TRESORIER, ...profs.map(utilisateur)];
const sportDuProf = (email: string) => TOUS_LES_PROFS.find((p) => p.email === email)?.sport ?? '';

/** Who has paid: some members. */
const REGLEMENT: Record<string, string> = { Marie: 'Payé', Paul: 'Payé', Léa: 'En attente', Hugo: 'Payé', Emma: 'En attente', Lucas: 'Payé', Chloé: 'Payé', Nathan: 'En attente' };

/** The club's document at the start of part 5: sports, members (with their payment) and two teachers. */
export const P5_CLUB: EtatDepart = {
  id: 'p5-club',
  tables: [
    {
      id: 'Sports',
      cols: [{ id: 'Nom' }, { id: 'Tarif', type: 'Numeric' }, { id: 'Horaire' }, { id: 'Places', type: 'Int' }],
      lignes: SPORTS.map((s) => [...s]),
    },
    {
      id: 'Adherents',
      cols: [
        { id: 'Nom' }, { id: 'Prenom', label: 'Prénom' }, { id: 'Email', label: 'E-mail' }, { id: 'Sport', ref: 'Sports' },
        { id: 'Reglement', label: 'Règlement', type: 'Choice', choix: ['Payé', 'En attente'] },
      ],
      lignes: ADHERENTS.map((a) => [...a, REGLEMENT[a[1]]]),
    },
    {
      id: 'Profs',
      cols: [{ id: 'Nom' }, { id: 'Email', label: 'E-mail' }, { id: 'Sport', ref: 'Sports' }],
      lignes: [KARIM, SOPHIE].map((p) => [p.nom, p.email, p.sport]),
    },
  ],
  page: 'Adherents',
};

/** Sandbox of chapters 5.2 and 5.3. */
export const BAC_5: EtatDepart = { id: 'bac-5', base: 'p5-club', page: 'Adherents' };

// ---------- Tolerant finders ----------

/** The teachers table: the one holding Karim's and Sophie's e-mails. */
export const profs = (doc: InspectionDoc): Table | undefined => tableContenant(doc, [KARIM.email, SOPHIE.email]);
/** The payment column of the members: the one holding "Payé" and "En attente". */
export const colReglement = (doc: InspectionDoc): Colonne | undefined => {
  const a = adherents(doc);
  return a && colonneContenant(doc, a.id, ['Payé', 'En attente']);
};
/** The amount paid (chapter 5.2): a numeric data column of the members. */
export const colMontant = (doc: InspectionDoc): Colonne | undefined => {
  const a = adherents(doc);
  return a?.colonnes.find((c) => ['Numeric', 'Int'].includes(c.typeBase) && !c.estFormule);
};
/** A column of the members that is neither the reference nor a payment column (to check a teacher still works). */
export const colAutre = (doc: InspectionDoc): Colonne | undefined => {
  const a = adherents(doc), r = colReglement(doc), s = colRefSport(doc), m = colMontant(doc);
  return a?.colonnes.find((c) => ![r?.id, s?.id, m?.id].includes(c.id) && !c.estFormule);
};
/** Is a teacher in the Profs table, with their sport? */
export function dansProfs(doc: InspectionDoc, p: Prof): 'ok' | 'absent' | 'sport' {
  const t = profs(doc);
  if (!t) return 'absent';
  const ligne = doc.lignes(t.id).find((r) => t.colonnes.some((c) => texte(doc.affiche(t.id, r.id, c.id)) === texte(p.email)));
  if (!ligne) return 'absent';
  return t.colonnes.some((c) => egal(doc.affiche(t.id, ligne.id, c.id), p.sport)) ? 'ok' : 'sport';
}
/** Adds a teacher to the Profs table (solutions). */
export function ajouterProf(doc: InspectionDoc, p: Prof): Action[] {
  const t = profs(doc)!, s = sports(doc)!;
  const colEmail = t.colonnes.find((c) => doc.lignes(t.id).some((r) => egal(r[c.id], KARIM.email)))!;
  const colNom = t.colonnes.find((c) => doc.lignes(t.id).some((r) => egal(r[c.id], KARIM.nom)));
  const colSport = t.colonnes.find((c) => c.typeBase === 'Ref') ?? t.colonnes.find((c) => doc.lignes(t.id).some((r) => egal(r[c.id], KARIM.sport)));
  const idSport = doc.lignes(s.id).find((r) => egal(r[s.colonnes[0].id], p.sport))?.id ?? 0;
  const champs: Record<string, any> = { [colEmail.id]: p.email };
  if (colNom) champs[colNom.id] = p.nom;
  if (colSport) champs[colSport.id] = colSport.typeBase === 'Ref' ? idSport : p.sport;
  return [['AddRecord', t.id, null, champs]];
}
/** The sport name of a member row. */
export const sportDe = (doc: InspectionDoc, rowId: number) => {
  const a = adherents(doc), c = colRefSport(doc);
  return a && c ? String(doc.affiche(a.id, rowId, c.id) ?? '') : '';
};
const prenomDe = (doc: InspectionDoc, rowId: number) => {
  const a = adherents(doc)!, p = colPrenom(doc);
  return p ? String(doc.valeur(a.id, rowId, p.id) ?? '') : String(rowId);
};

// ---------- Evaluating the rules on the fictional users ----------

export type Verdict = { ok: true } | { ok: false; cle: string; vars?: Record<string, string | number> };
const OK: Verdict = { ok: true };
const KO = (cle: string, vars?: Record<string, string | number>): Verdict => ({ ok: false, cle, vars });
export const prenomCourtDe = (u: UtilisateurFictif) => u.nom.split(',')[0];

/** The rules cannot be evaluated (a formula error, an unknown attribute): the message, or ''. */
export function erreurRegles(doc: InspectionDoc, cfg: ConfigAcces): string {
  if (!adherents(doc)) return '';
  for (const u of utilisateursClub(TOUS_LES_PROFS)) {
    for (const t of doc.tables()) {
      try {
        utilisateurPour(doc, cfg, u);
        const r = doc.lignes(t.id)[0];
        for (const p of ['R', 'U', 'C', 'D'] as Perm[]) {
          const d = decider(doc, cfg, u, t.id, p, p === 'C' ? undefined : r?.id);
          if (d.erreur) return d.erreur;
          for (const c of t.colonnes) { const e = decider(doc, cfg, u, t.id, p, r?.id, c.id).erreur; if (e) return e; }
        }
      } catch (e: any) { return e.message; }
    }
  }
  return '';
}

/** The member rows a user can read. */
export const lus = (doc: InspectionDoc, cfg: ConfigAcces, u: UtilisateurFictif) => lignesLisibles(doc, cfg, u, adherents(doc)!.id).map((r) => r.id);

/** Each teacher reads exactly the members of their sport. */
export function profsVoientLeurSport(doc: InspectionDoc, cfg: ConfigAcces, liste: Prof[]): Verdict {
  const a = adherents(doc);
  if (!a || !colRefSport(doc)) return KO('structure');
  const err = erreurRegles(doc, cfg);
  if (err) return KO('formule', { erreur: err });
  for (const p of liste) {
    const u = utilisateur(p);
    const vus = lus(doc, cfg, u);
    const autre = vus.find((id) => !egal(sportDe(doc, id), p.sport));
    const manque = doc.lignes(a.id).find((r) => egal(sportDe(doc, r.id), p.sport) && !vus.includes(r.id));
    if ((autre || manque) && dansProfs(doc, p) !== 'ok') return KO('pas-dans-profs', { prof: prenomCourtDe(u), sport: p.sport });
    if (autre) return KO('voit-autre', { prof: prenomCourtDe(u), sport: p.sport, adherent: prenomDe(doc, autre), autre: sportDe(doc, autre) || 'sans sport' });
    if (manque) return KO('ne-voit-pas', { prof: prenomCourtDe(u), sport: p.sport, adherent: prenomDe(doc, manque.id) });
  }
  return OK;
}

/** The president and the treasurer read every member. */
export function bureauVoitTout(doc: InspectionDoc, cfg: ConfigAcces): Verdict {
  const a = adherents(doc);
  if (!a) return KO('structure');
  const err = erreurRegles(doc, cfg);
  if (err) return KO('formule', { erreur: err });
  const total = doc.lignes(a.id).length;
  for (const u of [PRESIDENTE, TRESORIER]) {
    const n = lus(doc, cfg, u).length;
    if (n < total) return KO('defaut', { qui: prenomCourtDe(u), n, total });
  }
  return OK;
}

/**
 * Mutation of the teachers' rule: a second judo teacher joins the Profs
 * table, and Marie moves from judo to tennis. Proves the rule follows the
 * data (a user attribute, the member's sport), not a list of e-mails or rows.
 */
export function mutationNouveauProf(doc: InspectionDoc): Action[][] {
  const pr = profs(doc), s = sports(doc), a = adherents(doc), ref = colRefSport(doc);
  if (!pr || !s || !a || !ref) return [];
  const tennis = doc.lignes(s.id).find((r) => egal(r[s.colonnes[0].id], 'Tennis'))?.id ?? 0;
  const marie = doc.lignes(a.id).find((r) => prenomDe(doc, r.id) === 'Marie');
  return [[...ajouterProf(doc, INES), ...(marie ? [['UpdateRecord', a.id, marie.id, { [ref.id]: tennis }]] : [])]];
}
/** After the mutation: the new teacher sees the judokas only, and Marie follows her new sport. */
export function verifierNouveauProf(doc: InspectionDoc, cfg: ConfigAcces, liste: Prof[]): Verdict {
  if (!profs(doc)) return KO('structure');
  if (!profsVoientLeurSport(doc, cfg, [INES]).ok) return KO('nouvelle', { prof: INES.nom });
  if (!profsVoientLeurSport(doc, cfg, liste).ok) return KO('marie');
  return OK;
}

/** Can `u` change a column on every row given (at least one row)? */
function peutModifierColonne(doc: InspectionDoc, cfg: ConfigAcces, u: UtilisateurFictif, col: string, rows = lus(doc, cfg, u)) {
  const a = adherents(doc)!;
  return rows.length > 0 && rows.every((id) => decider(doc, cfg, u, a.id, 'U', id, col).autorise);
}
/** Can `u` read a column (on the rows they can read)? */
export function litColonne(doc: InspectionDoc, cfg: ConfigAcces, u: UtilisateurFictif, col: string) {
  const a = adherents(doc)!;
  const rows = lus(doc, cfg, u);
  return rows.length > 0 && rows.every((id) => decider(doc, cfg, u, a.id, 'R', id, col).autorise);
}
/** The treasurer can change a column on every member row. */
export const tresorierModifie = (doc: InspectionDoc, cfg: ConfigAcces, col: Colonne | undefined) =>
  !!col && peutModifierColonne(doc, cfg, TRESORIER, col.id, doc.lignes(adherents(doc)!.id).map((x) => x.id));
/** The first teacher who can still change a column on some row, if any. */
export const profQuiModifie = (doc: InspectionDoc, cfg: ConfigAcces, col: Colonne | undefined, liste: Prof[]) => {
  const a = adherents(doc);
  if (!col || !a) return undefined;
  return liste.map(utilisateur).find((u) => doc.lignes(a.id).some((r) => decider(doc, cfg, u, a.id, 'U', r.id, col.id).autorise));
};
/** The first teacher who can no longer change the other columns of their members, if any. */
export const profBloque = (doc: InspectionDoc, cfg: ConfigAcces, liste: Prof[]) => {
  const c = colAutre(doc);
  return c ? liste.map(utilisateur).find((u) => !peutModifierColonne(doc, cfg, u, c.id)) : undefined;
};

/** Every user reads a whole table; only the president changes, adds or deletes its rows. */
export function tableProtegee(doc: InspectionDoc, cfg: ConfigAcces, t: Table | undefined, liste: Prof[]): Verdict {
  if (!t) return KO('structure');
  const err = erreurRegles(doc, cfg);
  if (err) return KO('formule', { erreur: err });
  const rows = doc.lignes(t.id);
  for (const u of utilisateursClub(liste)) {
    if (lignesLisibles(doc, cfg, u, t.id).length < rows.length) return KO('cachee', { qui: prenomCourtDe(u), table: t.id });
  }
  for (const u of [TRESORIER, ...liste.map(utilisateur)]) {
    const peut = (p: Perm) => (p === 'C' ? decider(doc, cfg, u, t.id, 'C').autorise : rows.some((r) => decider(doc, cfg, u, t.id, p, r.id).autorise));
    const p = (['U', 'C', 'D'] as const).find(peut);
    if (p) return KO('modifiable', { qui: prenomCourtDe(u), table: t.id, action: { U: 'modifier', C: 'ajouter', D: 'supprimer' }[p] });
  }
  if (!rows.every((r) => decider(doc, cfg, PRESIDENTE, t.id, 'U', r.id).autorise)) return KO('presidente', { table: t.id });
  return OK;
}

/** A teacher can still change the members they see (the rules did not lock the whole table). */
export function profsTravaillent(doc: InspectionDoc, cfg: ConfigAcces, liste: Prof[]): Verdict {
  if (!adherents(doc)) return KO('structure');
  const u = profBloque(doc, cfg, liste);
  return u ? KO('defaut', { prof: prenomCourtDe(u) }) : OK;
}

// ---------- Frequent mistakes ----------

/** An attribute used in the conditions (user.X) that is neither Grist's nor defined. */
const STANDARD = ['Email', 'Name', 'Access', 'UserID', 'IsLoggedIn', 'LinkKey', 'SessionID', 'UserRef', 'ShareRef'];
export const attributManquant = (c: ConfigAcces) =>
  c.ressources.flatMap((r) => r.regles).flatMap((g) => [...g.condition.matchAll(/\buser\.(\w+)/g)].map((m) => m[1]))
    .find((n) => !STANDARD.includes(n) && !c.attributs.some((a) => a.nom === n));
/** Every attribute finds no teacher: it compares the e-mail with the wrong column. */
export const attributQuiNeTrouveRien = (doc: InspectionDoc, c: ConfigAcces) => {
  if (!c.attributs.length) return false;
  return c.attributs.every((a) => {
    const t = doc.table(a.table), col = t && doc.colonne(t.id, a.colonne);
    return !t || !col || !doc.lignes(t.id).some((r) => [KARIM, SOPHIE].some((p) => texte(doc.affiche(t.id, r.id, col.id)) === p.email));
  });
};
/** Some rule of the default rules says something. */
export const regleParDefaut = (c: ConfigAcces) => c.ressources.some((r) => r.table === '*' && r.regles.some((g) => Object.keys(g.permissions).length));

// ---------- Building rules (solutions and simulated mistakes) ----------

export const regle = (condition: string, permissions: Regle['permissions']): Regle => ({ condition, permissions });
/** The resource of a table (whole table, or some columns), created if needed. */
export function ressource(c: ConfigAcces, table: string, colonnes: string[] | '*' = '*'): Ressource {
  const meme = (r: Ressource) => r.table === table && (colonnes === '*' ? r.colonnes === '*' : r.colonnes !== '*' && r.colonnes.join() === colonnes.join());
  let r = c.ressources.find(meme);
  if (!r) { r = { table, colonnes, regles: [] }; c.ressources.push(r); }
  return r;
}

/** The solution's attribute and conditions. */
export const ATTRIBUT_PROF = { nom: 'Prof', table: 'Profs', colonne: 'Email' };
export const CONDITION_PROF = 'user.Prof.id and rec.Sport != user.Prof.Sport';
export const CONDITION_TRESORIER = `user.Email != "${TRESORIER.email}"`;
export const CONDITION_PAS_PRESIDENTE = 'user.Access != OWNER';
/** Permissions refused to everyone but the president, on a reference table. */
export const LECTURE_SEULE: Regle['permissions'] = { U: 'refuser', C: 'refuser', D: 'refuser' };
