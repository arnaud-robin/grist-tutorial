// 3.3, à vous: the end of each membership, one year after the registration date.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { exerciceCalcul, trouver, reussi, colonneNeuve, type Calcul } from '../../calcul';
import { P3_DATES, adherents, prenomDe, jour, ajouter, formuleVisible, donneesVisibles, colEnErreur } from '@etats/partie-3';
import { DEPART_33, colInscription, inscription } from '../dates';

const finAttendue = (doc: InspectionDoc, r: Ligne) => { const i = inscription(doc, r); return i === undefined ? undefined : ajouter(i, { ans: 1 }); };
const FIN: Calcul = {
  id: 'fin',
  table: adherents,
  accepte: (doc, r, v) => { const f = finAttendue(doc, r); return f === undefined ? v == null || v === '' : jour(v) === f; },
  nomLigne: prenomDe,
  depart: DEPART_33,
  lien: 'les-dates',
};
const neuve = (doc: InspectionDoc, ok: (r: Ligne, v: any) => boolean) =>
  colonneNeuve(doc, adherents(doc), DEPART_33, (c) => c.estFormule && doc.lignes(adherents(doc)!.id).every((r) => ok(r, r[c.id])));

export default exerciceCalcul({
  id: 'fin-abonnement',
  type: 'a-vous',
  depart: P3_DATES,
  calculs: [FIN],
  suit: {
    id: 'suit-inscription',
    lien: 'les-dates',
    // Every registration a month later.
    actions: (doc) => {
      const a = adherents(doc)!, c = colInscription(doc)!, rows = doc.lignes(a.id);
      return [[['BulkUpdateRecord', a.id, rows.map((r) => r.id), { [c.id]: rows.map((r) => ajouter(inscription(doc, r)!, { mois: 1 })) }]]];
    },
  },
  erreurs: [
    {
      id: 'plus-365',
      detecter: ({ doc }) => !reussi(doc, FIN) && !!colEnErreur(doc, adherents(doc), 'TypeError'),
      simuler: () => formuleVisible('Adherents', 'Fin', '$Inscription + 365'),
      depuisDepart: true,
    },
    {
      id: 'un-jour',
      detecter: ({ doc }) => !reussi(doc, FIN) && !!neuve(doc, (r, v) => { const i = inscription(doc, r); return i !== undefined && jour(v) === ajouter(i, { jours: 1 }); }),
      simuler: () => formuleVisible('Adherents', 'Fin', 'DATEADD($Inscription, 1)', undefined, 'Date'),
      depuisDepart: true,
    },
    {
      id: 'valeurs-tapees',
      detecter: ({ doc }) => { const f = trouver(doc, FIN); return !!f && f.bons === f.total && !f.c.estFormule; },
      simuler: (doc) => donneesVisibles(doc, 'Adherents', 'Fin', 'Date', doc.lignes('Adherents').map((r) => finAttendue(doc, r))),
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'ajout-colonne', cible: 'ajout-colonne' },
    {
      id: 'formule',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'Fin', `DATEADD($${colInscription(doc)!.id}, years=1)`, "Fin d'abonnement", 'Date'),
      fait: (doc) => reussi(doc, FIN),
    },
  ],
}) satisfies ExerciceCode;
