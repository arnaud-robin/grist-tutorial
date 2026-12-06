// 3.3, à vous: the age of each member, right whatever the day; empty when the birth date is missing.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { exerciceCalcul, trouver, reussi, colonneNeuve, type Calcul } from '../../calcul';
import {
  P3_DATES, adherents, prenomDe, nombre, agesPossibles, ajouter, dateGrist, ilYa, formuleVisible, donneesVisibles, aujourdhui, ageEntre,
} from '@etats/partie-3';
import { DEPART_33, colNaissance, naissance, estVide } from '../dates';

const bonAge = (doc: InspectionDoc, r: Ligne, v: any) => {
  const n = naissance(doc, r);
  if (n === undefined) return estVide(v);
  const x = nombre(v);
  return x !== undefined && Number.isInteger(x) && agesPossibles(n).includes(x);
};
const AGE: Calcul = { id: 'age', table: adherents, accepte: bonAge, nomLigne: prenomDe, depart: DEPART_33, lien: 'les-dates' };
const neuve = (doc: InspectionDoc, ok: (r: Ligne, v: any) => boolean) =>
  colonneNeuve(doc, adherents(doc), DEPART_33, (c) => c.estFormule && doc.lignes(adherents(doc)!.id).every((r) => ok(r, r[c.id])));
const erreur = (v: any) => Array.isArray(v) && v[0] === 'E';

export default exerciceCalcul({
  id: 'age-adherent',
  type: 'a-vous',
  depart: P3_DATES,
  calculs: [AGE],
  suit: {
    id: 'suit-naissance',
    lien: 'les-dates',
    // Every birth date a year earlier (everyone a year older), and Nathan's date given.
    actions: (doc) => {
      const a = adherents(doc)!, c = colNaissance(doc)!, rows = doc.lignes(a.id);
      return [[['BulkUpdateRecord', a.id, rows.map((r) => r.id), {
        [c.id]: rows.map((r) => { const n = naissance(doc, r); return n === undefined ? dateGrist(ilYa(20, 90)) : ajouter(n, { ans: -1 }); }),
      }]]];
    },
  },
  erreurs: [
    {
      id: 'today-sans-parentheses',
      detecter: ({ doc }) => !reussi(doc, AGE) && !!adherents(doc)?.colonnes.some((c) => c.estFormule && /TODAY(?!\s*\()/.test(c.formule)),
      simuler: () => formuleVisible('Adherents', 'Age', 'DATEDIF($Naissance, TODAY, "Y") if $Naissance else None'),
      depuisDepart: true,
    },
    {
      id: 'date-vide',
      // Right for everyone, except an error where the birth date is empty.
      detecter: ({ doc }) => !reussi(doc, AGE) && !!neuve(doc, (r, v) => (naissance(doc, r) === undefined ? erreur(v) : bonAge(doc, r, v))),
      simuler: () => formuleVisible('Adherents', 'Age', 'DATEDIF($Naissance, TODAY(), "Y")'),
      depuisDepart: true,
    },
    {
      id: 'decimales',
      // About the age, with decimals (days / 365).
      detecter: ({ doc }) => !reussi(doc, AGE) && !!neuve(doc, (r, v) => {
        const n = naissance(doc, r), x = nombre(v);
        if (n === undefined) return estVide(v) || erreur(v);
        return x !== undefined && x - ageEntre(n, aujourdhui()) > -0.1 && x - ageEntre(n, aujourdhui()) < 1.1;
      }) && !!neuve(doc, (r, v) => naissance(doc, r) === undefined || !Number.isInteger(nombre(v))),
      simuler: () => formuleVisible('Adherents', 'Age', '(TODAY() - $Naissance).days / 365 if $Naissance else None'),
      depuisDepart: true,
    },
    {
      id: 'valeurs-tapees',
      detecter: ({ doc }) => { const f = trouver(doc, AGE); return !!f && f.bons === f.total && !f.c.estFormule; },
      simuler: (doc) => donneesVisibles(doc, 'Adherents', 'Age', 'Numeric', doc.lignes('Adherents').map((r) => { const n = naissance(doc, r); return n === undefined ? null : ageEntre(n, aujourdhui()); })),
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'ajout-colonne', cible: 'ajout-colonne' },
    {
      id: 'formule',
      actions: (doc) => { const n = colNaissance(doc)!.id; return formuleVisible(adherents(doc)!.id, 'Age', `DATEDIF($${n}, TODAY(), "Y") if $${n} else None`, 'Âge'); },
      fait: (doc) => reussi(doc, AGE),
    },
  ],
}) satisfies ExerciceCode;
