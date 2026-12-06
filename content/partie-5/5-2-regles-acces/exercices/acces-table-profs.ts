// Chapter 5.2, a table rule: the president registers a new teacher, then
// makes the Profs table read-only for everyone else. Checked by evaluating
// the rules on the fictional users.
import type { ExerciceCode } from '@fg/exercices/types';
import type { ConfigAcces } from '@fg/exercices/acces';
import { decider, lignesLisibles } from '@fg/exercices/acces';
import { ok, ko } from '@fg/exercices/tolerant';
import {
  P5_CLUB, KARIM, SOPHIE, JULIEN, PRESIDENTE, TRESORIER, utilisateur, utilisateursClub, profs, dansProfs, ajouterProf,
  erreurRegles, profBloque, prenomCourtDe, regleParDefaut, ressource, regle, CONDITION_PAS_PRESIDENTE, LECTURE_SEULE,
} from '@etats/partie-5';

const LISTE = [KARIM, SOPHIE, JULIEN];
const EDITEURS = [TRESORIER, ...LISTE.map(utilisateur)];
const ACTIONS = { U: 'modifier', C: 'ajouter', D: 'supprimer' } as const;
const regleProfs = (c: ConfigAcces) => ressource(c, 'Profs').regles[0];

export default {
  id: 'acces-table-profs',
  type: 'pas-a-pas',
  depart: P5_CLUB,
  acces: { utilisateurs: utilisateursClub(LISTE) },
  criteres: [
    {
      id: 'julien-ajoute',
      lien: 'une-regle-pour-une-table',
      verifier: ({ doc }) => {
        const r = dansProfs(doc, JULIEN);
        return r === 'ok' ? ok() : ko(r === 'sport' ? 'sport' : 'defaut');
      },
    },
    {
      id: 'editeurs-bloques',
      lien: 'une-regle-pour-une-table',
      verifier: ({ doc, acces }) => {
        const t = profs(doc);
        if (!t) return ko('structure');
        const err = erreurRegles(doc, acces);
        if (err) return ko('formule', { erreur: err });
        const rows = doc.lignes(t.id);
        for (const u of EDITEURS) {
          const p = (['U', 'C', 'D'] as const).find((x) => (x === 'C' ? decider(doc, acces, u, t.id, 'C').autorise : rows.some((r) => decider(doc, acces, u, t.id, x, r.id).autorise)));
          if (p) return ko('defaut', { qui: prenomCourtDe(u), action: ACTIONS[p] });
        }
        return ok();
      },
    },
    {
      id: 'tous-lisent',
      lien: 'une-regle-pour-une-table',
      verifier: ({ doc, acces }) => {
        const t = profs(doc);
        if (!t) return ko('structure');
        const total = doc.lignes(t.id).length;
        const u = utilisateursClub(LISTE).find((x) => lignesLisibles(doc, acces, x, t.id).length < total);
        return u ? ko('defaut', { qui: prenomCourtDe(u) }) : ok();
      },
    },
    {
      id: 'presidente-modifie',
      lien: 'une-regle-pour-une-table',
      verifier: ({ doc, acces }) => {
        const t = profs(doc);
        if (!t) return ko('structure');
        return doc.lignes(t.id).every((r) => decider(doc, acces, PRESIDENTE, t.id, 'U', r.id).autorise) ? ok() : ko();
      },
    },
    {
      id: 'adherents-libres',
      lien: 'une-regle-pour-une-table',
      verifier: ({ doc, acces }) => {
        const u = profBloque(doc, acces, LISTE);
        return u ? ko('defaut', { qui: prenomCourtDe(u) }) : ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'formule',
      detecter: ({ doc, acces }) => !!erreurRegles(doc, acces),
      simuler: () => [],
      simulerAcces: (c) => { regleProfs(c).condition = 'user.Acces != OWNER'; return c; },
    },
    {
      id: 'regle-par-defaut',
      detecter: ({ doc, acces }) => regleParDefaut(acces) && !!profBloque(doc, acces, LISTE),
      simuler: () => [],
      simulerAcces: (c) => {
        const g = regleProfs(c);
        c.ressources = c.ressources.filter((r) => r.table !== 'Profs');
        ressource(c, '*').regles.push(g);
        return c;
      },
    },
    {
      id: 'lecture-refusee',
      detecter: ({ doc, acces }) => {
        const t = profs(doc);
        return !!t && EDITEURS.some((u) => lignesLisibles(doc, acces, u, t.id).length === 0);
      },
      simuler: () => [],
      simulerAcces: (c) => { regleProfs(c).permissions.R = 'refuser'; return c; },
    },
    {
      id: 'presidente-aussi',
      detecter: ({ doc, acces }) => {
        const t = profs(doc);
        return !!t && doc.lignes(t.id).some((r) => !decider(doc, acces, PRESIDENTE, t.id, 'U', r.id).autorise);
      },
      simuler: () => [],
      simulerAcces: (c) => { regleProfs(c).condition = ''; return c; },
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
      id: 'ajouter-regles',
      acces: (c) => { ressource(c, 'Profs').regles.push(regle('', {})); return c; },
    },
    {
      id: 'condition',
      acces: (c) => { regleProfs(c).condition = CONDITION_PAS_PRESIDENTE; return c; },
    },
    {
      id: 'permissions',
      acces: (c) => { regleProfs(c).permissions = { ...LECTURE_SEULE }; return c; },
    },
  ],
  tests: {
    // Other column names (the rules name no column).
    variante: (doc) => [['RenameColumn', 'Profs', 'Nom', 'Nom_complet'], ['RenameColumn', 'Sports', 'Horaire', 'Creneau']],
  },
} satisfies ExerciceCode;
