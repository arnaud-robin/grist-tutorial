// 3.4, à vous: new members get the status « Nouveau » by default, and it stays editable.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko } from '@fg/exercices/tolerant';
import { STATUTS, adherents, montrer, nomCol, norm, toutEnDur } from '@etats/partie-3';
import { colStatut, changes, nouveauMembre, derniere, changerEmail, membre } from '../initialisation';

const auto = (doc: InspectionDoc) => { const c = colStatut(doc); return c && c.formuleInit && /["']\s*nouveau\s*["']/i.test(c.formule) ? c : undefined; };

export default {
  id: 'statut-nouveau',
  type: 'a-vous',
  depart: { id: 'p3-statut', base: { apres: 'date-inscription-auto' }, page: 'Adherents' },
  criteres: [
    {
      id: 'init',
      lien: 'une-valeur-par-defaut',
      verifier: ({ doc }) => {
        const c = colStatut(doc);
        if (!c) return ko('absente');
        if (c.estFormule) return ko('formule', { colonne: nomCol(c) });
        return auto(doc) ? ok() : ko('defaut', { colonne: nomCol(c) });
      },
    },
    {
      id: 'anciens-gardes',
      lien: 'une-valeur-par-defaut',
      verifier: ({ doc }) => {
        const c = colStatut(doc);
        if (!c) return ko('absente');
        const ch = changes(doc, c, STATUTS, (v, a) => norm(v) === norm(a));
        return ch.length ? ko('defaut', { n: ch.length, ligne: ch[0].prenom, valeur: montrer(ch[0].v) }) : ok();
      },
    },
    {
      id: 'nouvelle-ligne',
      lien: 'une-valeur-par-defaut',
      mutation: ({ doc }) => [[nouveauMembre(doc)]],
      verifier: ({ doc }) => {
        const c = colStatut(doc);
        if (!c) return ko('absente');
        const v = derniere(doc)[c.id];
        return norm(v) === 'nouveau' ? ok() : ko('defaut', { valeur: montrer(v) });
      },
    },
    {
      id: 'reste-modifiable',
      lien: 'nouvelles-lignes-ou-chaque-modification',
      mutation: ({ doc }) => [[changerEmail(doc)]],
      verifier: ({ doc }) => {
        const c = colStatut(doc), r = membre(doc, 'Marie');
        if (!c || !r) return ko('absente');
        return norm(r[c.id]) === norm(STATUTS[0]) ? ok() : ko('defaut', { valeur: montrer(r[c.id]) });
      },
    },
  ],
  erreurs: [
    {
      id: 'statut-formule',
      detecter: ({ doc }) => !!colStatut(doc)?.estFormule,
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, colStatut(doc)!.id, { isFormula: true, formula: '"Nouveau"' }]],
    },
    {
      id: 'guillemets',
      detecter: ({ doc }) => { const c = colStatut(doc); return !!c && c.formuleInit && /^\s*nouveau\s*$/i.test(c.formule); },
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, colStatut(doc)!.id, { formula: 'Nouveau' }]],
    },
    {
      id: 'reappliquer',
      detecter: ({ doc }) => { const c = auto(doc); return !!c && c.recalcQuand !== 0; },
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, colStatut(doc)!.id, { recalcWhen: 2 }]],
    },
  ],
  solution: [
    { id: 'choisir-colonne', cible: 'colonne:Statut' },
    { id: 'ouvrir-panneau', cible: 'ouvrir-panneau-creation' },
    {
      id: 'formule-init',
      cible: 'panneau-creation',
      actions: (doc) => [['ModifyColumn', adherents(doc)!.id, colStatut(doc)!.id, { formula: '"Nouveau"', recalcWhen: 0 }]],
      fait: (doc) => !!auto(doc),
    },
  ],
  tests: { enDur: toutEnDur },
} satisfies ExerciceCode;
