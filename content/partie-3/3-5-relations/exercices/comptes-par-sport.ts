// 3.5, à vous: for each sport, the number of members, the amount collected and the places left.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { exerciceCalcul, trouver, reussi, colonneNeuve, type Calcul } from '../../calcul';
import {
  P3_RELATIONS, sports, adherents, colRefSport, colExacte, nomSport, memeNombre, nombre, membresDuSport, ligneSport, estListe,
  formuleVisible, donneesVisibles, prenomDe,
} from '@etats/partie-3';

const DEPART = ['Nom', 'Prix_seance', 'Seances', 'Tarif', 'Horaire', 'Places'];
const colPaye = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Paye', 'Montant payé');
const nb = (doc: InspectionDoc, r: Ligne) => membresDuSport(doc, r.id).length;
const encaisse = (doc: InspectionDoc, r: Ligne) => membresDuSport(doc, r.id).reduce((s, m) => s + (nombre(m[colPaye(doc)!.id]) ?? 0), 0);
const places = (doc: InspectionDoc, r: Ligne) => nombre(r[colExacte(doc, sports(doc), 'Places')!.id])!;

const calcul = (id: string, lien: string, f: (doc: InspectionDoc, r: Ligne) => number): Calcul => ({
  id, table: sports, accepte: (doc, r, v) => memeNombre(v, f(doc, r)), nomLigne: nomSport, depart: DEPART, lien,
});
const NB = calcul('nb-adherents', 'compter-et-additionner-len-et-sum', nb);
const ENCAISSE = calcul('encaisse', 'compter-et-additionner-len-et-sum', encaisse);
const RESTANTES = calcul('places-restantes', 'compter-et-additionner-len-et-sum', (doc, r) => places(doc, r) - nb(doc, r));
const CALCULS = [NB, ENCAISSE, RESTANTES];

const neuve = (doc: InspectionDoc, ok: (r: Ligne, v: any) => boolean) =>
  colonneNeuve(doc, sports(doc), DEPART, (c) => c.estFormule && doc.lignes(sports(doc)!.id).every((r) => ok(r, r[c.id])));
const aucunReussi = (doc: InspectionDoc) => !CALCULS.some((k) => reussi(doc, k));

export default exerciceCalcul({
  id: 'comptes-par-sport',
  type: 'a-vous',
  depart: P3_RELATIONS,
  calculs: CALCULS,
  suit: {
    id: 'suit-inscriptions',
    lien: 'le-chemin-inverse-lookuprecords',
    // Inès joins swimming (45 € paid), Hugo pays 90 €, Paul moves from tennis to judo.
    actions: (doc) => {
      const a = adherents(doc)!, ref = colRefSport(doc)!, p = colPaye(doc)!;
      const prenom = colExacte(doc, a, 'Prenom', 'Prénom')!, nom = colExacte(doc, a, 'Nom')!;
      const qui = (x: string) => doc.lignes(a.id).find((r) => prenomDe(doc, r) === x)!.id;
      return [[
        ['AddRecord', a.id, null, { [nom.id]: 'Garcia', [prenom.id]: 'Inès', [ref.id]: ligneSport(doc, 'Natation')!.id, [p.id]: 45 }],
        ['UpdateRecord', a.id, qui('Hugo'), { [p.id]: 90 }],
        ['UpdateRecord', a.id, qui('Paul'), { [ref.id]: ligneSport(doc, 'Judo')!.id }],
      ]];
    },
  },
  erreurs: [
    {
      id: 'oubli-len',
      detecter: ({ doc }) => !!neuve(doc, (_, v) => estListe(v)),
      simuler: () => formuleVisible('Sports', 'Inscrits', 'Adherents.lookupRecords(Sport=$id)'),
      depuisDepart: true,
    },
    {
      id: 'sans-filtre',
      detecter: ({ doc }) => aucunReussi(doc) && !!neuve(doc, (_, v) => memeNombre(v, doc.lignes(adherents(doc)!.id).length)),
      simuler: () => formuleVisible('Sports', 'Inscrits', 'len(Adherents.lookupRecords())'),
      depuisDepart: true,
    },
    {
      id: 'filtre-nom',
      detecter: ({ doc }) => aucunReussi(doc) && !!sports(doc)?.colonnes.some((c) => c.estFormule && /lookup\w*\([^)]*=\s*\$Nom\b/i.test(c.formule)),
      simuler: () => formuleVisible('Sports', 'Inscrits', 'len(Adherents.lookupRecords(Sport=$Nom))'),
      depuisDepart: true,
    },
    {
      id: 'valeurs-tapees',
      detecter: ({ doc }) => CALCULS.some((k) => { const f = trouver(doc, k); return !!f && f.bons === f.total && !f.c.estFormule; }),
      simuler: (doc) => donneesVisibles(doc, 'Sports', 'Inscrits', 'Int', doc.lignes('Sports').map((r) => nb(doc, r))),
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'ajout-colonne', cible: 'ajout-colonne' },
    {
      id: 'nb-adherents',
      actions: (doc) => formuleVisible(sports(doc)!.id, 'Nb_adherents', `len(${adherents(doc)!.id}.lookupRecords(${colRefSport(doc)!.id}=$id))`, "Nombre d'adhérents", 'Int'),
      fait: (doc) => reussi(doc, NB),
    },
    {
      id: 'encaisse',
      actions: (doc) => formuleVisible(sports(doc)!.id, 'Encaisse', `SUM(${adherents(doc)!.id}.lookupRecords(${colRefSport(doc)!.id}=$id).${colPaye(doc)!.id})`, 'Montant encaissé', 'Numeric'),
      fait: (doc) => reussi(doc, ENCAISSE),
    },
    {
      id: 'places-restantes',
      actions: (doc) => formuleVisible(sports(doc)!.id, 'Places_restantes', `$${colExacte(doc, sports(doc), 'Places')!.id} - $Nb_adherents`, 'Places restantes', 'Int'),
      fait: (doc) => reussi(doc, RESTANTES),
    },
  ],
}) satisfies ExerciceCode;
