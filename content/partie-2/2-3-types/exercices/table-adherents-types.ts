import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko, dateGrist, typeFr } from '@fg/exercices/tolerant';
import { adherents, membres } from '@etats/relais-sportif';
import { ADHERENTS_TEXTE, NAISSANCES, ONT_REGLE, colNaissance, colRegle, montrerColonnes } from '@etats/partie-1-2';

const nom = (c: { id: string; label: string }) => c.label || c.id;

/** Members whose birth date is not the expected date (still text, or wrong). */
function datesFausses(doc: InspectionDoc) {
  const c = colNaissance(doc)!;
  return membres(doc).filter(({ r, prenom }) => NAISSANCES[prenom] && r[c.id] !== dateGrist(NAISSANCES[prenom][1]));
}

/** Members whose "paid" box is not as expected. */
function reglesFausses(doc: InspectionDoc) {
  const c = colRegle(doc)!;
  return membres(doc).filter(({ r, prenom }) => (r[c.id] === true) !== ONT_REGLE.includes(prenom));
}

export default {
  id: 'table-adherents-types',
  type: 'a-vous',
  depart: ADHERENTS_TEXTE,
  criteres: [
    {
      id: 'naissance-date',
      lien: 'convertir-une-colonne',
      verifier: ({ doc }) => {
        const c = colNaissance(doc);
        if (!c) return ko('absente');
        if (c.typeBase === 'Date') return ok();
        return ko(c.typeBase === 'DateTime' ? 'date-heure' : 'defaut', { colonne: nom(c), type: typeFr(c.type) });
      },
    },
    {
      id: 'naissance-valeurs',
      lien: 'convertir-une-colonne',
      verifier: ({ doc }) => {
        const c = colNaissance(doc);
        if (!c || c.typeBase !== 'Date') return ko('pas-date');
        const f = datesFausses(doc);
        return f.length ? ko('defaut', { n: f.length, prenom: f[0].prenom }) : ok();
      },
    },
    {
      id: 'regle-booleen',
      lien: 'booleen-la-case-a-cocher',
      verifier: ({ doc }) => {
        const c = colRegle(doc);
        if (!c) return ko('absente');
        return c.typeBase === 'Bool' ? ok() : ko('defaut', { colonne: nom(c), type: typeFr(c.type) });
      },
    },
    {
      id: 'regle-valeurs',
      lien: 'booleen-la-case-a-cocher',
      verifier: ({ doc }) => {
        const c = colRegle(doc);
        if (!c || c.typeBase !== 'Bool') return ko('pas-booleen');
        const f = reglesFausses(doc);
        return f.length ? ko('defaut', { n: f.length, prenom: f[0].prenom }) : ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'naissance-texte',
      detecter: ({ doc }) => colNaissance(doc)?.typeBase === 'Text',
      simuler: () => [],
      depuisDepart: true,
    },
    {
      id: 'date-heure',
      detecter: ({ doc }) => colNaissance(doc)?.typeBase === 'DateTime',
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, colNaissance(doc)!.id, { type: 'DateTime:Europe/Paris' }]],
    },
    {
      id: 'dates-perdues',
      detecter: ({ doc }) => { const c = colNaissance(doc); return c?.typeBase === 'Date' && doc.lignes(adherents(doc)!.id).some((r) => typeof r[c.id] === 'string'); },
      simuler: (doc) => [['UpdateRecord', adherents(doc)!.id, membres(doc)[0].r.id, { [colNaissance(doc)!.id]: '14 mars 2012' }]],
    },
    {
      id: 'regle-texte',
      detecter: ({ doc }) => { const c = colRegle(doc); return !!c && c.typeBase !== 'Bool'; },
      simuler: (doc) => {
        const a = adherents(doc)!, m = membres(doc);
        return [
          ['RemoveColumn', a.id, colRegle(doc)!.id],
          ['AddColumn', a.id, 'Regle', { isFormula: false, type: 'Text' }],
          ['BulkUpdateRecord', a.id, m.map((x) => x.r.id), { Regle: m.map((x) => (ONT_REGLE.includes(x.prenom) ? 'oui' : 'non')) }],
        ];
      },
    },
  ],
  solution: [
    { id: 'choisir-naissance', cible: 'colonne:Date de naissance' },
    {
      id: 'convertir-date',
      cible: 'type-colonne',
      actions: (doc) => {
        const a = adherents(doc)!, c = colNaissance(doc)!, m = membres(doc);
        return [
          ['ModifyColumn', a.id, c.id, { type: 'Date', widgetOptions: JSON.stringify({ dateFormat: 'DD/MM/YYYY', isCustomDateFormat: true }) }],
          ['BulkUpdateRecord', a.id, m.map((x) => x.r.id), { [c.id]: m.map((x) => dateGrist(NAISSANCES[x.prenom][1])) }],
        ];
      },
      fait: (doc) => colNaissance(doc)?.typeBase === 'Date',
    },
    {
      id: 'ajouter-regle',
      cible: 'ajout-colonne',
      actions: (doc) => [
        ['AddColumn', adherents(doc)!.id, 'Regle', { isFormula: false, type: 'Bool', widgetOptions: JSON.stringify({ widget: 'CheckBox' }) }],
        ['ModifyColumn', adherents(doc)!.id, 'Regle', { label: 'Réglé', untieColIdFromLabel: true }],
      ],
      fait: (doc) => colRegle(doc)?.typeBase === 'Bool',
    },
    {
      id: 'cocher',
      actions: (doc) => {
        const a = adherents(doc)!, c = colRegle(doc)!, m = membres(doc);
        return [['BulkUpdateRecord', a.id, m.map((x) => x.r.id), { [c.id]: m.map((x) => ONT_REGLE.includes(x.prenom)) }], ...montrerColonnes(doc, a.id)];
      },
      fait: (doc) => { const c = colRegle(doc); return c?.typeBase === 'Bool' && !reglesFausses(doc).length; },
    },
  ],
} satisfies ExerciceCode;
