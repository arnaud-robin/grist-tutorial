// 3.3, à vous: « Bonjour Marie MARTIN », first name and name in capitals.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { exerciceCalcul, trouver, reussi, colonneNeuve, type Calcul } from '../../calcul';
import { P3_DATES, adherents, prenomDe, norm, formuleVisible, donneesVisibles } from '@etats/partie-3';
import { DEPART_33, colNom, colPrenom3, ligneDe } from '../dates';

const attendu = (doc: InspectionDoc, r: Ligne) => `Bonjour ${r[colPrenom3(doc)!.id]} ${String(r[colNom(doc)!.id]).toUpperCase()}`;
const propre = (v: string) => v.replace(/[!,.;:]/g, ' ').replace(/\s+/g, ' ').trim();
const nomEnMajuscules = (doc: InspectionDoc, r: Ligne, v: string) => v.includes(String(r[colNom(doc)!.id]).toUpperCase());

const BONJOUR: Calcul = {
  id: 'bonjour',
  table: adherents,
  accepte: (doc, r, v) => typeof v === 'string' && propre(v).toLowerCase() === attendu(doc, r).toLowerCase() && nomEnMajuscules(doc, r, v),
  nomLigne: prenomDe,
  depart: DEPART_33,
  lien: 'assembler-du-texte',
};
const neuve = (doc: InspectionDoc, ok: (r: Ligne, v: any) => boolean) =>
  colonneNeuve(doc, adherents(doc), DEPART_33, (c) => c.estFormule && doc.lignes(adherents(doc)!.id).every((r) => ok(r, r[c.id])));

export default exerciceCalcul({
  id: 'bonjour-adherent',
  type: 'a-vous',
  depart: P3_DATES,
  calculs: [BONJOUR],
  suit: {
    id: 'suit-nom',
    lien: 'assembler-du-texte',
    // Hugo Petit becomes Zoé Leroy.
    actions: (doc) => {
      const a = adherents(doc)!, h = ligneDe(doc, 'Hugo')!;
      return [[['UpdateRecord', a.id, h.id, { [colPrenom3(doc)!.id]: 'Zoé', [colNom(doc)!.id]: 'Leroy' }]]];
    },
  },
  erreurs: [
    {
      id: 'upper-sans-parentheses',
      detecter: ({ doc }) => !reussi(doc, BONJOUR) && !!adherents(doc)?.colonnes.some((c) => c.estFormule && /\.upper\b(?!\s*\()/.test(c.formule)),
      simuler: () => formuleVisible('Adherents', 'Message', '"Bonjour " + $Prenom + " " + $Nom.upper'),
      depuisDepart: true,
    },
    {
      id: 'majuscules',
      detecter: ({ doc }) => !reussi(doc, BONJOUR) && !!neuve(doc, (r, v) => typeof v === 'string' && propre(v).toLowerCase() === attendu(doc, r).toLowerCase()),
      simuler: () => formuleVisible('Adherents', 'Message', '"Bonjour " + $Prenom + " " + $Nom'),
      depuisDepart: true,
    },
    {
      id: 'espaces',
      detecter: ({ doc }) => !reussi(doc, BONJOUR) && !!neuve(doc, (r, v) => typeof v === 'string' && norm(v) === norm(attendu(doc, r))),
      simuler: () => formuleVisible('Adherents', 'Message', '"Bonjour" + $Prenom + $Nom.upper()'),
      depuisDepart: true,
    },
    {
      id: 'valeurs-tapees',
      detecter: ({ doc }) => { const f = trouver(doc, BONJOUR); return !!f && f.bons === f.total && !f.c.estFormule; },
      simuler: (doc) => donneesVisibles(doc, 'Adherents', 'Message', 'Text', doc.lignes('Adherents').map((r) => attendu(doc, r))),
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'ajout-colonne', cible: 'ajout-colonne' },
    {
      id: 'formule',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'Message', `"Bonjour " + $${colPrenom3(doc)!.id} + " " + $${colNom(doc)!.id}.upper()`, undefined, 'Text'),
      fait: (doc) => reussi(doc, BONJOUR),
    },
  ],
}) satisfies ExerciceCode;
