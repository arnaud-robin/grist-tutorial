// Chapter 5.2, a row rule with a user attribute: each teacher sees only the
// members of their sport; the president and the treasurer see everyone.
// Lina, the new yoga teacher, is added to the Profs table first. Checked on
// the fictional users, then with a mutation: another teacher joins the
// Profs table and a member changes sport.
import type { ExerciceCode } from '@fg/exercices/types';
import type { ConfigAcces } from '@fg/exercices/acces';
import { ok, ko } from '@fg/exercices/tolerant';
import { adherents } from '@etats/relais-sportif';
import {
  KARIM, SOPHIE, JULIEN, LINA, utilisateur, utilisateursClub, dansProfs, ajouterProf, erreurRegles, profsVoientLeurSport, bureauVoitTout,
  lus, mutationNouveauProf, verifierNouveauProf, attributManquant, attributQuiNeTrouveRien, ressource, regle, ATTRIBUT_PROF, CONDITION_PROF,
} from '@etats/partie-5';

const LISTE = [KARIM, SOPHIE, JULIEN, LINA];
const regleProf = (c: ConfigAcces) => ressource(c, 'Adherents').regles.find((g) => g.condition.includes('rec')) ?? ressource(c, 'Adherents').regles[0];
const verdict = (v: { ok: boolean; cle?: string; vars?: any }) => (v.ok ? ok() : ko(v.cle, v.vars));

export default {
  id: 'acces-profs-leur-sport',
  type: 'a-vous',
  depart: { id: 'p5-apres-table-profs', base: { apres: 'acces-table-profs' } },
  acces: { utilisateurs: utilisateursClub(LISTE) },
  criteres: [
    {
      id: 'lina-ajoutee',
      lien: 'les-attributs-utilisateur',
      verifier: ({ doc }) => {
        const r = dansProfs(doc, LINA);
        return r === 'ok' ? ok() : ko(r === 'sport' ? 'sport' : 'defaut');
      },
    },
    {
      id: 'profs-leur-sport',
      lien: 'une-regle-pour-certaines-lignes',
      verifier: ({ doc, acces }) => verdict(profsVoientLeurSport(doc, acces, LISTE)),
    },
    {
      id: 'bureau-voit-tout',
      lien: 'une-regle-pour-certaines-lignes',
      verifier: ({ doc, acces }) => verdict(bureauVoitTout(doc, acces)),
    },
    {
      id: 'suit-les-donnees',
      lien: 'les-attributs-utilisateur',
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
      id: 'attribut-mauvaise-colonne',
      detecter: ({ doc, acces }) => attributQuiNeTrouveRien(doc, acces),
      simuler: () => [],
      simulerAcces: (c) => { c.attributs[0].colonne = 'Nom'; return c; },
    },
    {
      id: 'formule',
      detecter: ({ doc, acces }) => !!erreurRegles(doc, acces),
      simuler: () => [],
      simulerAcces: (c) => { regleProf(c).condition = 'user.Prof.id and rec.Sport != user.Prof.Sports'; return c; },
    },
    {
      id: 'profs-ne-voient-rien',
      detecter: ({ doc, acces }) => !!adherents(doc) && LISTE.every((p) => lus(doc, acces, utilisateur(p)).length === 0),
      simuler: () => [],
      simulerAcces: (c) => { regleProf(c).condition = 'user.Prof.id'; return c; },
    },
    {
      id: 'bureau-bloque',
      detecter: ({ doc, acces }) => !!adherents(doc) && profsVoientLeurSport(doc, acces, LISTE).ok && !bureauVoitTout(doc, acces).ok,
      simuler: () => [],
      simulerAcces: (c) => { regleProf(c).condition = 'rec.Sport != user.Prof.Sport'; return c; },
    },
  ],
  solution: [
    { id: 'page-profs', cible: 'page:Profs' },
    {
      id: 'ajouter-lina',
      actions: (doc) => ajouterProf(doc, LINA),
      fait: (doc) => dansProfs(doc, LINA) === 'ok',
    },
    {
      id: 'attribut',
      acces: (c) => { c.attributs.push({ ...ATTRIBUT_PROF }); return c; },
    },
    {
      id: 'ajouter-adherents',
      acces: (c) => { ressource(c, 'Adherents').regles.push(regle('', {})); return c; },
    },
    {
      id: 'condition',
      acces: (c) => { ressource(c, 'Adherents').regles[0].condition = CONDITION_PROF; return c; },
    },
    {
      id: 'permissions',
      acces: (c) => { ressource(c, 'Adherents').regles[0].permissions = { R: 'refuser', U: 'refuser', D: 'refuser' }; return c; },
    },
  ],
  tests: {
    // Other names for the columns the rules do not use.
    variante: (doc) => [
      ['RenameColumn', adherents(doc)!.id, 'Nom', 'Nom_de_famille'],
      ['RenameColumn', adherents(doc)!.id, 'Prenom', 'Prenom_adherent'],
      ['RenameColumn', 'Profs', 'Nom', 'Nom_complet'],
    ],
    // "Typed by hand": the teachers' e-mails and the members' rows written in the rule.
    enDur: () => [],
    enDurAcces: (c) => {
      c.attributs = [];
      ressource(c, 'Adherents').regles = [
        regle(`user.Email == "${KARIM.email}" and rec.id not in [1, 3, 5, 7]`, { R: 'refuser' }),
        regle(`user.Email == "${SOPHIE.email}" and rec.id not in [2, 8]`, { R: 'refuser' }),
        regle(`user.Email == "${JULIEN.email}" and rec.id != 4`, { R: 'refuser' }),
        regle(`user.Email == "${LINA.email}" and rec.id != 6`, { R: 'refuser' }),
      ];
      return c;
    },
  },
} satisfies ExerciceCode;
