// TP 3, à vous: the club's accounts. Tariffs (half price for students),
// what is left to pay, places left in each sport and a « Complet » alert.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { exerciceCalcul, critereSuit, trouver, reussi, colonneNeuve, type Calcul } from '../../calcul';
import {
  P3_TP, adherents, sports, colRefSport, colExacte, prenomDe, nomSport, duSport, nombre, memeNombre, membresDuSport, ligneSport,
  norm, formuleVisible, donneesVisibles,
} from '@etats/partie-3';

const DEPART_A = ['Nom', 'Prenom', 'Email', 'Sport', 'Etudiant', 'Paye'];
const DEPART_S = ['Nom', 'Prix_seance', 'Seances', 'Tarif', 'Horaire', 'Places'];
const colEtudiant = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Etudiant', 'Étudiant')!;
const colPaye = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Paye', 'Montant payé')!;
const colPlaces = (doc: InspectionDoc) => colExacte(doc, sports(doc), 'Places')!;

const tarif = (doc: InspectionDoc, r: Ligne) => { const t = nombre(duSport(doc, r, 'Tarif'))!; return r[colEtudiant(doc).id] === true ? t / 2 : t; };
const reste = (doc: InspectionDoc, r: Ligne) => tarif(doc, r) - (nombre(r[colPaye(doc).id]) ?? 0);
const restantes = (doc: InspectionDoc, r: Ligne) => nombre(r[colPlaces(doc).id])! - membresDuSport(doc, r.id).length;
const erreur = (v: any) => Array.isArray(v) && v[0] === 'E';
/** « Complet » (or True) for a full sport. */
export const estComplet = (v: any) => v === true || (typeof v === 'string' && norm(v).includes('complet') && !/pas|non|in/.test(norm(v).replace('complet', '')));
const alerteJuste = (full: boolean, v: any) => !erreur(v) && (full ? estComplet(v) : !estComplet(v));

const TARIF: Calcul = { id: 'tarif', table: adherents, accepte: (doc, r, v) => memeNombre(v, tarif(doc, r)), nomLigne: prenomDe, depart: DEPART_A, lien: 'l-enonce' };
const RESTE: Calcul = { id: 'reste', table: adherents, accepte: (doc, r, v) => memeNombre(v, reste(doc, r)), nomLigne: prenomDe, depart: DEPART_A, lien: 'l-enonce' };
const PLACES: Calcul = { id: 'places', table: sports, accepte: (doc, r, v) => memeNombre(v, restantes(doc, r)), nomLigne: nomSport, depart: DEPART_S, lien: 'l-enonce' };
const COMPLET: Calcul = { id: 'complet', table: sports, accepte: (doc, r, v) => alerteJuste(restantes(doc, r) <= 0, v), nomLigne: nomSport, depart: DEPART_S, lien: 'l-enonce' };
const CALCULS = [TARIF, RESTE, PLACES, COMPLET];

const neuve = (doc: InspectionDoc, t: 'a' | 's', ok: (r: Ligne, v: any) => boolean) => {
  const table = t === 'a' ? adherents(doc) : sports(doc);
  return colonneNeuve(doc, table, t === 'a' ? DEPART_A : DEPART_S, (c) => c.estFormule && doc.lignes(table!.id).every((r) => ok(r, r[c.id])));
};
const qui = (doc: InspectionDoc, p: string) => doc.lignes(adherents(doc)!.id).find((r) => prenomDe(doc, r) === p)!.id;

export default exerciceCalcul({
  id: 'comptes-du-club',
  type: 'a-vous',
  depart: P3_TP,
  calculs: CALCULS,
  autres: [
    critereSuit({
      id: 'suit-tarifs',
      lien: 'l-enonce',
      calculs: [TARIF, RESTE],
      // The judo session costs 4.50 €, Marie becomes a student, Paul pays his 150 €.
      actions: (doc) => {
        const s = sports(doc)!, a = adherents(doc)!;
        return [[
          ['UpdateRecord', s.id, ligneSport(doc, 'Judo')!.id, { [colExacte(doc, s, 'Prix_seance')!.id]: 4.5 }],
          ['UpdateRecord', a.id, qui(doc, 'Marie'), { [colEtudiant(doc).id]: true }],
          ['UpdateRecord', a.id, qui(doc, 'Paul'), { [colPaye(doc).id]: 150 }],
        ]];
      },
    }),
    critereSuit({
      id: 'suit-inscriptions',
      lien: 'l-enonce',
      calculs: CALCULS,
      // Inès joins tennis (its last place), Lucas leaves yoga for swimming.
      actions: (doc) => {
        const a = adherents(doc)!, ref = colRefSport(doc)!;
        return [[
          ['AddRecord', a.id, null, {
            [colExacte(doc, a, 'Nom')!.id]: 'Garcia', [colExacte(doc, a, 'Prenom', 'Prénom')!.id]: 'Inès',
            [ref.id]: ligneSport(doc, 'Tennis')!.id, [colPaye(doc).id]: 0,
          }],
          ['UpdateRecord', a.id, qui(doc, 'Lucas'), { [ref.id]: ligneSport(doc, 'Natation')!.id }],
        ]];
      },
    }),
  ],
  erreurs: [
    {
      id: 'reduction-oubliee',
      detecter: ({ doc }) => !reussi(doc, TARIF) && !!neuve(doc, 'a', (r, v) => memeNombre(v, nombre(duSport(doc, r, 'Tarif')))),
      simuler: () => formuleVisible('Adherents', 'Tarif', '$Sport.Tarif'),
      depuisDepart: true,
    },
    {
      id: 'reste-inverse',
      detecter: ({ doc }) => !reussi(doc, RESTE) && !!neuve(doc, 'a', (r, v) => memeNombre(v, -reste(doc, r))),
      simuler: () => formuleVisible('Adherents', 'Reste', '$Paye - ($Sport.Tarif / 2 if $Etudiant else $Sport.Tarif)'),
      depuisDepart: true,
    },
    {
      id: 'places-sans-filtre',
      detecter: ({ doc }) => !reussi(doc, PLACES) && !!neuve(doc, 's', (r, v) => memeNombre(v, nombre(r[colPlaces(doc).id])! - doc.lignes(adherents(doc)!.id).length)),
      simuler: () => formuleVisible('Sports', 'Restantes', '$Places - len(Adherents.lookupRecords())'),
      depuisDepart: true,
    },
    {
      id: 'complet-inverse',
      detecter: ({ doc }) => !reussi(doc, COMPLET) && !!neuve(doc, 's', (r, v) => alerteJuste(restantes(doc, r) > 0, v)),
      simuler: () => formuleVisible('Sports', 'Alerte', '"Complet" if $Places - len(Adherents.lookupRecords(Sport=$id)) > 0 else ""'),
      depuisDepart: true,
    },
    {
      id: 'valeurs-tapees',
      detecter: ({ doc }) => CALCULS.some((k) => { const f = trouver(doc, k); return !!f && f.bons === f.total && !f.c.estFormule; }),
      simuler: (doc) => donneesVisibles(doc, 'Adherents', 'Tarif', 'Numeric', doc.lignes('Adherents').map((r) => tarif(doc, r))),
      depuisDepart: true,
    },
  ],
  solution: [
    {
      id: 'tarif',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'Tarif', `$${colRefSport(doc)!.id}.Tarif / 2 if $${colEtudiant(doc).id} else $${colRefSport(doc)!.id}.Tarif`, undefined, 'Numeric'),
      fait: (doc) => reussi(doc, TARIF),
    },
    {
      id: 'reste',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'Reste', `$Tarif - $${colPaye(doc).id}`, 'Reste à payer', 'Numeric'),
      fait: (doc) => reussi(doc, RESTE),
    },
    {
      id: 'places',
      actions: (doc) => formuleVisible(sports(doc)!.id, 'Places_restantes', `$${colPlaces(doc).id} - len(${adherents(doc)!.id}.lookupRecords(${colRefSport(doc)!.id}=$id))`, 'Places restantes', 'Int'),
      fait: (doc) => reussi(doc, PLACES),
    },
    {
      id: 'complet',
      actions: (doc) => formuleVisible(sports(doc)!.id, 'Alerte', '"Complet" if $Places_restantes <= 0 else ""', undefined, 'Text'),
      fait: (doc) => reussi(doc, COMPLET),
    },
  ],
}) satisfies ExerciceCode;
