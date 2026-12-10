// TP 5 « Ouvrir le club aux profs »: every access rule of the club, without
// step by step. Each need is checked on the fictional users, whatever the
// formulation; a mutation (a new teacher, a member changing sport) proves
// the rules follow the data.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import type { ConfigAcces } from '@fg/exercices/acces';
import { ok, ko } from '@fg/exercices/tolerant';
import { sports, adherents } from '@etats/relais-sportif';
import {
  P5_CLUB, KARIM, SOPHIE, JULIEN, PRESIDENTE, TRESORIER, utilisateur, utilisateursClub, profs, dansProfs, ajouterProf, colReglement,
  erreurRegles, profsVoientLeurSport, bureauVoitTout, tableProtegee, profsTravaillent, litColonne, tresorierModifie, profQuiModifie,
  profBloque, mutationNouveauProf, verifierNouveauProf, prenomCourtDe, ressource, regle, lus, attributManquant, regleParDefaut,
  ATTRIBUT_PROF, CONDITION_PROF, CONDITION_TRESORIER, CONDITION_PAS_PRESIDENTE, LECTURE_SEULE,
} from '@etats/partie-5';

const LISTE = [KARIM, SOPHIE, JULIEN];
const verdict = (v: { ok: boolean; cle?: string; vars?: any }) => (v.ok ? ok() : ko(v.cle, v.vars));
const nomCol = (doc: InspectionDoc) => { const c = colReglement(doc); return c ? c.label || c.id : 'Règlement'; };
const reglesReglement = (c: ConfigAcces) => ressource(c, 'Adherents', ['Reglement']).regles;

/** The first teacher who still reads the payment column, if any. */
const profQuiLitReglement = (doc: InspectionDoc, acces: ConfigAcces) => {
  const c = colReglement(doc);
  return c ? LISTE.map(utilisateur).find((u) => litColonne(doc, acces, u, c.id)) : undefined;
};

export default {
  id: 'tp5-ouvrir-club',
  type: 'a-vous',
  depart: P5_CLUB,
  acces: { utilisateurs: utilisateursClub(LISTE) },
  criteres: [
    {
      id: 'julien-ajoute',
      lien: 'ce-dont-le-club-a-besoin',
      verifier: ({ doc }) => {
        const r = dansProfs(doc, JULIEN);
        return r === 'ok' ? ok() : ko(r === 'sport' ? 'sport' : 'defaut');
      },
    },
    {
      id: 'tables-protegees',
      lien: 'ce-dont-le-club-a-besoin',
      verifier: ({ doc, acces }) => {
        for (const t of [sports(doc), profs(doc)]) {
          const v = tableProtegee(doc, acces, t, LISTE);
          if (!v.ok) return verdict(v);
        }
        return ok();
      },
    },
    {
      id: 'profs-leur-sport',
      lien: 'ce-dont-le-club-a-besoin',
      verifier: ({ doc, acces }) => verdict(profsVoientLeurSport(doc, acces, LISTE)),
    },
    {
      id: 'bureau-voit-tout',
      lien: 'ce-dont-le-club-a-besoin',
      verifier: ({ doc, acces }) => verdict(bureauVoitTout(doc, acces)),
    },
    {
      id: 'reglement-cache',
      lien: 'ce-dont-le-club-a-besoin',
      verifier: ({ doc, acces }) => {
        const c = colReglement(doc);
        if (!c) return ko('structure');
        const u = profQuiLitReglement(doc, acces);
        if (u) return ko('defaut', { prof: prenomCourtDe(u), colonne: nomCol(doc) });
        const b = [PRESIDENTE, TRESORIER].find((x) => !litColonne(doc, acces, x, c.id));
        return b ? ko('bureau', { qui: prenomCourtDe(b), colonne: nomCol(doc) }) : ok();
      },
    },
    {
      id: 'reglement-tresorier',
      lien: 'ce-dont-le-club-a-besoin',
      verifier: ({ doc, acces }) => {
        const c = colReglement(doc);
        if (!c) return ko('structure');
        if (!tresorierModifie(doc, acces, c)) return ko('defaut');
        const u = profQuiModifie(doc, acces, c, LISTE);
        return u ? ko('prof', { prof: prenomCourtDe(u), colonne: nomCol(doc) }) : ok();
      },
    },
    {
      id: 'profs-travaillent',
      lien: 'ce-dont-le-club-a-besoin',
      verifier: ({ doc, acces }) => verdict(profsTravaillent(doc, acces, LISTE)),
    },
    {
      id: 'suit-les-donnees',
      lien: 'ce-dont-le-club-a-besoin',
      mutation: ({ doc }) => mutationNouveauProf(doc),
      verifier: ({ doc, acces }) => verdict(verifierNouveauProf(doc, acces, LISTE)),
    },
  ],
  erreurs: [
    {
      id: 'pas-attribut',
      detecter: ({ acces }) => !!attributManquant(acces),
      simuler: () => [],
      simulerAcces: (c) => { c.attributs = []; return c; },
    },
    {
      id: 'formule',
      detecter: ({ doc, acces }) => !!erreurRegles(doc, acces),
      simuler: () => [],
      simulerAcces: (c) => { ressource(c, 'Sports').regles[0].condition = 'user.Access != PROPRIETAIRE'; return c; },
    },
    {
      id: 'regle-par-defaut',
      detecter: ({ doc, acces }) => regleParDefaut(acces) && !!profBloque(doc, acces, LISTE),
      simuler: () => [],
      simulerAcces: (c) => {
        const g = ressource(c, 'Sports').regles[0];
        c.ressources = c.ressources.filter((r) => r.table !== 'Sports' && r.table !== 'Profs');
        ressource(c, '*').regles.push(g);
        return c;
      },
    },
    {
      id: 'bureau-bloque',
      detecter: ({ doc, acces }) => !!adherents(doc) && profsVoientLeurSport(doc, acces, LISTE).ok && !bureauVoitTout(doc, acces).ok,
      simuler: () => [],
      simulerAcces: (c) => { ressource(c, 'Adherents').regles[0].condition = 'rec.Sport != user.Prof.Sport'; return c; },
    },
    {
      id: 'reglement-visible',
      detecter: ({ doc, acces }) => acces.ressources.some((r) => r.colonnes !== '*' && r.regles.length) && !!profQuiLitReglement(doc, acces)
        && lus(doc, acces, utilisateur(KARIM)).length > 0,
      simuler: () => [],
      simulerAcces: (c) => { reglesReglement(c).splice(0, 1); return c; },
    },
  ],
  solution: [
    { id: 'page-profs', cible: 'page:Profs' },
    {
      id: 'ajouter-julien',
      actions: (doc) => ajouterProf(doc, JULIEN),
      fait: (doc) => dansProfs(doc, JULIEN) === 'ok',
    },
    {
      id: 'attribut',
      acces: (c) => { c.attributs.push({ ...ATTRIBUT_PROF }); return c; },
    },
    {
      id: 'tables',
      acces: (c) => {
        for (const t of ['Sports', 'Profs']) ressource(c, t).regles.push(regle(CONDITION_PAS_PRESIDENTE, { ...LECTURE_SEULE }));
        return c;
      },
    },
    {
      id: 'lignes',
      acces: (c) => { ressource(c, 'Adherents').regles.push(regle(CONDITION_PROF, { R: 'refuser', U: 'refuser', D: 'refuser' })); return c; },
    },
    {
      id: 'colonne',
      acces: (c) => { reglesReglement(c).push(regle('user.Prof.id', { R: 'refuser', U: 'refuser' }), regle(CONDITION_TRESORIER, { U: 'refuser' })); return c; },
    },
  ],
  tests: {
    variante: (doc) => [
      ['RenameColumn', adherents(doc)!.id, 'Nom', 'Nom_de_famille'],
      ['RenameColumn', adherents(doc)!.id, 'Prenom', 'Prenom_adherent'],
      ['RenameColumn', sports(doc)!.id, 'Horaire', 'Creneau'],
    ],
    // "Typed by hand": the teachers' e-mails and the members' rows written in the rules.
    enDur: () => [],
    enDurAcces: (c) => {
      c.attributs = [];
      ressource(c, 'Adherents').regles = [
        regle(`user.Email == "${KARIM.email}" and rec.id not in [1, 3, 5, 7]`, { R: 'refuser', U: 'refuser', D: 'refuser' }),
        regle(`user.Email == "${SOPHIE.email}" and rec.id not in [2, 8]`, { R: 'refuser', U: 'refuser', D: 'refuser' }),
        regle(`user.Email == "${JULIEN.email}" and rec.id != 4`, { R: 'refuser', U: 'refuser', D: 'refuser' }),
      ];
      reglesReglement(c)[0].condition = `user.Email in ["${KARIM.email}", "${SOPHIE.email}", "${JULIEN.email}"]`;
      return c;
    },
  },
} satisfies ExerciceCode;
