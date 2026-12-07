import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko, texte, typeFr, egal } from '@fg/exercices/tolerant';
import { ESSAIS_DEPART, ESSAIS, SPORT_ESSAI, essais, colSportEssai, valeursCellule } from '@etats/partie-1-2';

const nom = (c: { id: string; label: string }) => c.label || c.id;

/** The trial sessions with their first name and the sport cell. */
function lignes(doc: InspectionDoc) {
  const e = essais(doc)!, c = colSportEssai(doc)!;
  const p = e.colonnes.find((x) => doc.lignes(e.id).some((r) => egal(r[x.id], 'Inès')))!;
  return doc.lignes(e.id).map((r) => ({ r, prenom: String(r[p.id]), v: r[c.id] }));
}
/** Distinct choices once case and spaces are ignored. */
const distincts = (choix: string[]) => new Set(choix.map(texte));

export default {
  id: 'essais-choix',
  type: 'refonte',
  depart: ESSAIS_DEPART,
  criteres: [
    {
      id: 'type-choix',
      lien: 'choix-unique-et-choix-multiple',
      verifier: ({ doc }) => {
        const c = colSportEssai(doc);
        if (!c) return ko('absente');
        if (c.typeBase === 'Choice') return ok();
        return ko(c.typeBase === 'ChoiceList' ? 'multiple' : 'defaut', { colonne: nom(c), type: typeFr(c.type) });
      },
    },
    {
      id: 'deux-choix',
      lien: 'choix-unique-et-choix-multiple',
      verifier: ({ doc }) => {
        const c = colSportEssai(doc);
        if (!c || !c.typeBase.startsWith('Choice')) return ko('pas-choix');
        const d = distincts(c.choix);
        const propres = c.choix.length === 2 && d.size === 2 && d.has('judo') && d.has('tennis');
        return propres ? ok() : ko('defaut', { n: c.choix.length, liste: c.choix.map((x) => `« ${x} »`).join(', ') || 'aucun' });
      },
    },
    {
      id: 'valeurs-propres',
      lien: 'choix-unique-et-choix-multiple',
      verifier: ({ doc }) => {
        const c = colSportEssai(doc);
        if (!c || !c.typeBase.startsWith('Choice')) return ko('pas-choix');
        const l = lignes(doc);
        const perdue = l.find((x) => x.prenom in SPORT_ESSAI && valeursCellule(x.v).map(texte).join() !== texte(SPORT_ESSAI[x.prenom]));
        if (perdue) return ko('perdue', { prenom: perdue.prenom, sport: SPORT_ESSAI[perdue.prenom] });
        const hors = l.filter((x) => valeursCellule(x.v).some((v) => !c.choix.includes(v)));
        return hors.length ? ko('defaut', { n: hors.length, prenom: hors[0].prenom, valeur: String(valeursCellule(hors[0].v)[0]) }) : ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'encore-texte',
      detecter: ({ doc }) => colSportEssai(doc)?.typeBase === 'Text',
      simuler: () => [],
      depuisDepart: true,
    },
    {
      id: 'choix-multiple',
      detecter: ({ doc }) => colSportEssai(doc)?.typeBase === 'ChoiceList',
      simuler: (doc) => {
        const e = essais(doc)!, c = colSportEssai(doc)!, l = lignes(doc);
        return [['ModifyColumn', e.id, c.id, { type: 'ChoiceList' }], ['BulkUpdateRecord', e.id, l.map((x) => x.r.id), { [c.id]: l.map((x) => ['L', x.v]) }]];
      },
    },
    {
      id: 'choix-en-double',
      detecter: ({ doc }) => { const c = colSportEssai(doc); return c?.typeBase === 'Choice' && distincts(c.choix).size < c.choix.length; },
      simuler: (doc) => {
        const e = essais(doc)!, c = colSportEssai(doc)!, l = lignes(doc);
        const origine = (p: string) => ESSAIS.find((x) => x[0] === p)![2];
        return [
          ['ModifyColumn', e.id, c.id, { widgetOptions: JSON.stringify({ choices: ['Judo', 'judo', 'JUDO', 'Tennis', 'tennis', 'TENNIS'] }) }],
          ['BulkUpdateRecord', e.id, l.map((x) => x.r.id), { [c.id]: l.map((x) => origine(x.prenom)) }],
        ];
      },
    },
    {
      id: 'valeurs-hors-liste',
      detecter: ({ doc }) => {
        const c = colSportEssai(doc);
        return c?.typeBase === 'Choice' && distincts(c.choix).size === c.choix.length && lignes(doc).some((x) => !c.choix.includes(x.v));
      },
      simuler: (doc) => {
        const karim = lignes(doc).find((x) => x.prenom === 'Karim')!;
        return [['UpdateRecord', essais(doc)!.id, karim.r.id, { [colSportEssai(doc)!.id]: 'judo' }]];
      },
    },
  ],
  solution: [
    { id: 'choisir-colonne', cible: 'colonne:Sport souhaité' },
    {
      id: 'convertir',
      cible: 'type-colonne',
      actions: (doc) => [['ModifyColumn', essais(doc)!.id, colSportEssai(doc)!.id, { type: 'Choice', widgetOptions: JSON.stringify({ choices: ['Judo', 'Tennis'] }) }]],
      fait: (doc) => colSportEssai(doc)?.typeBase === 'Choice',
    },
    {
      id: 'nettoyer',
      actions: (doc) => {
        const l = lignes(doc);
        return [['BulkUpdateRecord', essais(doc)!.id, l.map((x) => x.r.id), { [colSportEssai(doc)!.id]: l.map((x) => SPORT_ESSAI[x.prenom]) }]];
      },
      fait: (doc) => lignes(doc).every((x) => x.v === SPORT_ESSAI[x.prenom]),
    },
  ],
} satisfies ExerciceCode;
