// 3.1, pas à pas: the Tarif of each sport is computed (price of a session × sessions a year).
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { exerciceCalcul, trouver, reussi, colonneNeuve, type Calcul } from '../../calcul';
import {
  P3_TARIF, sports, colExacte, nomSport, memeNombre, nombre, colEnErreur, formuleVisible, donneesVisibles, ligneSport,
} from '@etats/partie-3';

const DEPART = ['Nom', 'Prix_seance', 'Seances', 'Horaire', 'Places'];
const colPrix = (doc: InspectionDoc) => colExacte(doc, sports(doc), 'Prix_seance', "Prix d'une séance");
const colSeances = (doc: InspectionDoc) => colExacte(doc, sports(doc), 'Seances', 'Séances par an');
const prix = (doc: InspectionDoc, r: Ligne) => nombre(r[colPrix(doc)!.id]);
const seances = (doc: InspectionDoc, r: Ligne) => nombre(r[colSeances(doc)!.id]);

const TARIF: Calcul = {
  id: 'tarif',
  table: sports,
  accepte: (doc, r, v) => memeNombre(v, prix(doc, r)! * seances(doc, r)!),
  nomLigne: nomSport,
  depart: DEPART,
  lien: 'ecrire-une-formule',
};

export default exerciceCalcul({
  id: 'colonne-tarif',
  type: 'pas-a-pas',
  depart: P3_TARIF,
  calculs: [TARIF],
  suit: {
    id: 'suit-prix',
    lien: 'une-seule-formule-pour-toute-la-colonne',
    // The judo session goes up to 4.50 €, yoga gets 28 sessions.
    actions: (doc) => {
      const s = sports(doc)!;
      return [[
        ['UpdateRecord', s.id, ligneSport(doc, 'Judo')!.id, { [colPrix(doc)!.id]: 4.5 }],
        ['UpdateRecord', s.id, ligneSport(doc, 'Yoga')!.id, { [colSeances(doc)!.id]: 28 }],
      ]];
    },
  },
  erreurs: [
    {
      id: 'sans-egal',
      // The formula typed without "=": it is stored as text.
      detecter: ({ doc }) => {
        const s = sports(doc);
        return !!s && doc.lignes(s.id).some((r) => s.colonnes.some((c) => typeof r[c.id] === 'string' && /\$\w/.test(r[c.id])));
      },
      simuler: (doc) => {
        const s = sports(doc)!;
        return [['AddVisibleColumn', s.id, 'Tarif', { isFormula: false, type: 'Text' }], ['UpdateRecord', s.id, doc.lignes(s.id)[0].id, { Tarif: '$Prix_seance * $Seances' }]];
      },
      depuisDepart: true,
    },
    {
      id: 'sans-dollar',
      detecter: ({ doc }) => !reussi(doc, TARIF) && !!colEnErreur(doc, sports(doc), 'NameError'),
      simuler: (doc) => formuleVisible(sports(doc)!.id, 'Tarif', 'Prix_seance * Seances'),
      depuisDepart: true,
    },
    {
      id: 'addition',
      detecter: ({ doc }) => !reussi(doc, TARIF) && !!colonneNeuve(doc, sports(doc), DEPART, (c) => c.estFormule
        && doc.lignes(sports(doc)!.id).every((r) => memeNombre(r[c.id], prix(doc, r)! + seances(doc, r)!))),
      simuler: (doc) => formuleVisible(sports(doc)!.id, 'Tarif', '$Prix_seance + $Seances'),
      depuisDepart: true,
    },
    {
      id: 'valeurs-tapees',
      detecter: ({ doc }) => { const f = trouver(doc, TARIF); return !!f && f.bons === f.total && !f.c.estFormule; },
      simuler: (doc) => donneesVisibles(doc, sports(doc)!.id, 'Tarif', 'Numeric', [120, 150, 90, 100]),
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'ajout-colonne', cible: 'ajout-colonne' },
    {
      id: 'formule',
      actions: (doc) => formuleVisible(sports(doc)!.id, 'Tarif', `$${colPrix(doc)!.id} * $${colSeances(doc)!.id}`, undefined, 'Numeric'),
      fait: (doc) => !!reussi(doc, TARIF),
    },
  ],
}) satisfies ExerciceCode;
