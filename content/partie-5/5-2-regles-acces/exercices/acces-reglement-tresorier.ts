// Chapter 5.2, a rule on columns: the treasurer adds a Montant column, then
// only he can change Règlement and Montant. The teachers still read them and
// still change the rest.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Colonne } from '@fg/grist/inspection';
import type { ConfigAcces } from '@fg/exercices/acces';
import { ok, ko } from '@fg/exercices/tolerant';
import { adherents } from '@etats/relais-sportif';
import {
  KARIM, SOPHIE, JULIEN, LINA, TRESORIER, utilisateur, utilisateursClub, colReglement, colMontant, erreurRegles, profsVoientLeurSport,
  litColonne, tresorierModifie, profQuiModifie, profBloque, prenomCourtDe, ressource, regle, CONDITION_TRESORIER,
} from '@etats/partie-5';

const LISTE = [KARIM, SOPHIE, JULIEN, LINA];
const COLONNES = ['Reglement', 'Montant'];
/** The rule of the payment columns (the first rule on some columns of the members). */
const regleColonnes = (c: ConfigAcces) => (c.ressources.find((r) => r.table === 'Adherents' && r.colonnes !== '*') ?? ressource(c, 'Adherents', COLONNES)).regles[0];
const nom = (c: Colonne) => c.label || c.id;
const colonnes = (doc: InspectionDoc) => [colReglement(doc), colMontant(doc)].filter((c): c is Colonne => !!c);
const profQuiModifieUne = (doc: InspectionDoc, acces: ConfigAcces) => {
  for (const c of colonnes(doc)) { const u = profQuiModifie(doc, acces, c, LISTE); if (u) return { u, c }; }
  return undefined;
};

export default {
  id: 'acces-reglement-tresorier',
  type: 'a-vous',
  depart: { id: 'p5-apres-profs', base: { apres: 'acces-profs-leur-sport' } },
  acces: { utilisateurs: utilisateursClub(LISTE) },
  criteres: [
    {
      id: 'montant',
      lien: 'une-regle-pour-des-colonnes',
      verifier: ({ doc }) => (colMontant(doc) ? ok() : ko()),
    },
    {
      id: 'tresorier-modifie',
      lien: 'une-regle-pour-des-colonnes',
      verifier: ({ doc, acces }) => {
        if (!colReglement(doc) || !colMontant(doc)) return ko('structure');
        const err = erreurRegles(doc, acces);
        if (err) return ko('formule', { erreur: err });
        const c = colonnes(doc).find((x) => !tresorierModifie(doc, acces, x));
        return c ? ko('defaut', { colonne: nom(c) }) : ok();
      },
    },
    {
      id: 'profs-bloques',
      lien: 'une-regle-pour-des-colonnes',
      verifier: ({ doc, acces }) => {
        if (!colReglement(doc) || !colMontant(doc)) return ko('structure');
        const x = profQuiModifieUne(doc, acces);
        return x ? ko('defaut', { prof: prenomCourtDe(x.u), colonne: nom(x.c) }) : ok();
      },
    },
    {
      id: 'profs-lisent',
      lien: 'une-regle-pour-des-colonnes',
      verifier: ({ doc, acces }) => {
        for (const c of colonnes(doc)) {
          const u = LISTE.map(utilisateur).find((x) => !litColonne(doc, acces, x, c.id));
          if (u) return ko('defaut', { prof: prenomCourtDe(u), colonne: nom(c) });
        }
        return ok();
      },
    },
    {
      id: 'reste-modifiable',
      lien: 'une-regle-pour-des-colonnes',
      verifier: ({ doc, acces }) => {
        if (!adherents(doc)) return ko('structure');
        const u = profBloque(doc, acces, LISTE);
        return u ? ko('defaut', { prof: prenomCourtDe(u) }) : ok();
      },
    },
    {
      id: 'profs-toujours-cloisonnes',
      lien: 'une-regle-pour-certaines-lignes',
      verifier: ({ doc, acces }) => (profsVoientLeurSport(doc, acces, LISTE).ok ? ok() : ko()),
    },
  ],
  erreurs: [
    {
      id: 'formule',
      detecter: ({ doc, acces }) => !!erreurRegles(doc, acces),
      simuler: () => [],
      simulerAcces: (c) => { regleColonnes(c).condition = `user.email != "${TRESORIER.email}"`; return c; },
    },
    {
      id: 'regle-sur-table',
      detecter: ({ doc, acces }) => !!profBloque(doc, acces, LISTE) && !profQuiModifieUne(doc, acces),
      simuler: () => [],
      simulerAcces: (c) => {
        const g = regleColonnes(c);
        c.ressources = c.ressources.filter((r) => r.colonnes === '*');
        ressource(c, 'Adherents').regles.unshift(g);
        return c;
      },
    },
    {
      id: 'montant-oublie',
      detecter: ({ doc, acces }) => {
        const r = colReglement(doc), m = colMontant(doc);
        return !!r && !!m && !profQuiModifie(doc, acces, r, LISTE) && !!profQuiModifie(doc, acces, m, LISTE);
      },
      simuler: () => [],
      simulerAcces: (c) => { c.ressources.find((r) => r.colonnes !== '*')!.colonnes = ['Reglement']; return c; },
    },
    {
      id: 'colonnes-cachees',
      detecter: ({ doc, acces }) => colonnes(doc).some((c) => LISTE.some((p) => !litColonne(doc, acces, utilisateur(p), c.id))),
      simuler: () => [],
      simulerAcces: (c) => { regleColonnes(c).permissions.R = 'refuser'; return c; },
    },
    {
      id: 'condition-inversee',
      detecter: ({ doc, acces }) => { const r = colReglement(doc); return !!r && !tresorierModifie(doc, acces, r) && !!profQuiModifie(doc, acces, r, LISTE); },
      simuler: () => [],
      simulerAcces: (c) => { regleColonnes(c).condition = `user.Email == "${TRESORIER.email}"`; return c; },
    },
    {
      id: 'tresorier-bloque',
      detecter: ({ doc, acces }) => { const r = colReglement(doc); return !!r && !tresorierModifie(doc, acces, r) && !profQuiModifie(doc, acces, r, LISTE); },
      simuler: () => [],
      simulerAcces: (c) => { regleColonnes(c).condition = ''; return c; },
    },
  ],
  solution: [
    { id: 'ajout-colonne', cible: 'ajout-colonne' },
    {
      id: 'montant',
      actions: (doc) => [['AddColumn', adherents(doc)!.id, 'Montant', { type: 'Numeric', isFormula: false }]],
      fait: (doc) => !!colMontant(doc),
    },
    {
      id: 'ajouter-colonnes',
      acces: (c) => { ressource(c, 'Adherents', COLONNES).regles.push(regle('', {})); return c; },
    },
    {
      id: 'condition',
      acces: (c) => { regleColonnes(c).condition = CONDITION_TRESORIER; return c; },
    },
    {
      id: 'permissions',
      acces: (c) => { regleColonnes(c).permissions = { U: 'refuser' }; return c; },
    },
  ],
  tests: {
    variante: (doc) => [
      ['RenameColumn', adherents(doc)!.id, 'Nom', 'Nom_de_famille'],
      ['RenameColumn', adherents(doc)!.id, 'Prenom', 'Prenom_adherent'],
    ],
  },
} satisfies ExerciceCode;
