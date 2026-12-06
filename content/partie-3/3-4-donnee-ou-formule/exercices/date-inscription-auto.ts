// 3.4, pas à pas: the registration date filled in automatically with today's date (trigger formula).
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Colonne } from '@fg/grist/inspection';
import { ok, ko } from '@fg/exercices/tolerant';
import { P3_INSCRIPTIONS, INSCRIPTIONS, adherents, jour, aujourdhui, montrer, nomCol, toutEnDur } from '@etats/partie-3';
import { colInscription, changes, nouveauMembre, derniere, changerEmail, membre, DATES_INSCRIPTION } from '../initialisation';

const AVANT = DATES_INSCRIPTION(INSCRIPTIONS);
const TODAY = /\b(TODAY|NOW)\s*\(\s*\)/;
const estAujourdhui = (v: any) => { const j = jour(v); return j !== undefined && Math.abs(j - aujourdhui()) <= 86400; };
/** The date column with a trigger formula giving today's date. */
const colAuto = (doc: InspectionDoc): Colonne | undefined => adherents(doc)?.colonnes.find((c) => c.formuleInit && TODAY.test(c.formule));
const colFormuleToday = (doc: InspectionDoc) => adherents(doc)?.colonnes.find((c) => c.estFormule && TODAY.test(c.formule));

export default {
  id: 'date-inscription-auto',
  type: 'pas-a-pas',
  depart: P3_INSCRIPTIONS,
  criteres: [
    {
      id: 'init',
      lien: 'la-formule-d-initialisation',
      verifier: ({ doc }) => {
        if (colAuto(doc)) return ok();
        const f = colFormuleToday(doc);
        return f ? ko('formule', { colonne: nomCol(f) }) : ko();
      },
    },
    {
      id: 'dates-gardees',
      lien: 'la-formule-d-initialisation',
      verifier: ({ doc }) => {
        const c = colInscription(doc) ?? colAuto(doc);
        if (!c) return ko('absente');
        const ch = changes(doc, c, AVANT, (v, a) => jour(v) === a);
        return ch.length ? ko('defaut', { n: ch.length, ligne: ch[0].prenom, valeur: montrer(ch[0].v) }) : ok();
      },
    },
    {
      id: 'nouvelle-ligne',
      lien: 'la-formule-d-initialisation',
      mutation: ({ doc }) => [[nouveauMembre(doc)]],
      verifier: ({ doc }) => {
        const r = derniere(doc);
        const c = adherents(doc)!.colonnes.find((x) => x.typeBase.startsWith('Date') && estAujourdhui(r[x.id]));
        if (!c) return ko('defaut', { valeur: montrer(colInscription(doc) ? r[colInscription(doc)!.id] : null) });
        return c.estFormule ? ko('formule', { colonne: nomCol(c) }) : ok();
      },
    },
    {
      id: 'modif-garde-date',
      lien: 'nouvelles-lignes-ou-chaque-modification',
      mutation: ({ doc }) => [[changerEmail(doc)]],
      verifier: ({ doc }) => {
        const c = colInscription(doc) ?? colAuto(doc);
        const r = membre(doc, 'Marie');
        if (!c || !r) return ko('absente');
        return jour(r[c.id]) === AVANT[0] ? ok() : ko('defaut', { valeur: montrer(r[c.id]) });
      },
    },
  ],
  erreurs: [
    {
      id: 'colonne-formule',
      detecter: ({ doc }) => !!colFormuleToday(doc),
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, colInscription(doc)!.id, { isFormula: true, formula: 'TODAY()' }]],
      depuisDepart: true,
    },
    {
      id: 'sans-parentheses',
      detecter: ({ doc }) => !colAuto(doc) && !!adherents(doc)?.colonnes.some((c) => c.formuleInit && /\b(TODAY|NOW)\b(?!\s*\()/.test(c.formule)),
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, colInscription(doc)!.id, { formula: 'TODAY' }]],
      depuisDepart: true,
    },
    {
      id: 'reappliquer',
      detecter: ({ doc }) => { const c = colAuto(doc); return !!c && c.recalcQuand !== 0; },
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, colInscription(doc)!.id, { recalcWhen: 2 }]],
    },
  ],
  solution: [
    { id: 'choisir-colonne', cible: "colonne:Date d'inscription" },
    { id: 'ouvrir-panneau', cible: 'ouvrir-panneau-creation' },
    {
      id: 'formule-init',
      cible: 'panneau-creation',
      actions: (doc) => [['ModifyColumn', adherents(doc)!.id, colInscription(doc)!.id, { formula: 'TODAY()', recalcWhen: 0 }]],
      fait: (doc) => !!colAuto(doc),
    },
  ],
  tests: { enDur: toutEnDur },
} satisfies ExerciceCode;
