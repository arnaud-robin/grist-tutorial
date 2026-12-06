// 3.2, à vous: what each member still has to pay (0 once "Réglé" is ticked).
import type { ExerciceCode } from '@fg/exercices/types';
import { exerciceCalcul, trouver, reussi, colonneNeuve, type Calcul } from '../../calcul';
import { P3_REGLEMENTS, adherents, prenomDe, memeNombre, colEnErreur, formuleVisible, donneesVisibles, colExacte } from '@etats/partie-3';
import { DEPART_32, colRegle, regle, tarif, ids } from '../reglements';

const RESTE: Calcul = {
  id: 'reste',
  table: adherents,
  accepte: (doc, r, v) => memeNombre(v, regle(doc, r) ? 0 : tarif(doc, r)),
  nomLigne: prenomDe,
  depart: DEPART_32,
  lien: 'si-sinon-if-et-else',
};

export default exerciceCalcul({
  id: 'reste-a-payer',
  type: 'a-vous',
  depart: P3_REGLEMENTS,
  calculs: [RESTE],
  suit: {
    id: 'suit-reglement',
    lien: 'si-sinon-if-et-else',
    // Every "Réglé" box is ticked or unticked the other way.
    actions: (doc) => {
      const a = adherents(doc)!, c = colRegle(doc)!, rows = doc.lignes(a.id);
      return [[['BulkUpdateRecord', a.id, rows.map((r) => r.id), { [c.id]: rows.map((r) => r[c.id] !== true) }]]];
    },
  },
  erreurs: [
    {
      id: 'sans-else',
      detecter: ({ doc }) => !reussi(doc, RESTE) && !!colEnErreur(doc, adherents(doc), 'SyntaxError'),
      simuler: () => formuleVisible('Adherents', 'Reste', '0 if $Regle'),
      depuisDepart: true,
    },
    {
      id: 'inverse',
      detecter: ({ doc }) => !!colonneNeuve(doc, adherents(doc), DEPART_32, (c) => c.estFormule
        && doc.lignes(adherents(doc)!.id).every((r) => memeNombre(r[c.id], regle(doc, r) ? tarif(doc, r) : 0))),
      simuler: () => formuleVisible('Adherents', 'Reste', '$Tarif if $Regle else 0'),
      depuisDepart: true,
    },
    {
      id: 'valeurs-tapees',
      detecter: ({ doc }) => { const f = trouver(doc, RESTE); return !!f && f.bons === f.total && !f.c.estFormule; },
      simuler: (doc) => donneesVisibles(doc, 'Adherents', 'Reste', 'Numeric', doc.lignes('Adherents').map((r) => (regle(doc, r) ? 0 : tarif(doc, r)))),
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'ajout-colonne', cible: 'ajout-colonne' },
    {
      id: 'formule',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'Reste', `0 if $${ids(doc).regle} else $${colExacte(doc, adherents(doc), 'Tarif')!.id}`, 'Reste à payer', 'Numeric'),
      fait: (doc) => !!reussi(doc, RESTE),
    },
  ],
}) satisfies ExerciceCode;
