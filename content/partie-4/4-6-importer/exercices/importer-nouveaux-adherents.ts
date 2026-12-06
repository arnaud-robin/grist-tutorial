// Chapter 4.6: import the new members (a CSV file) into the members table:
// the « Courriel » column must be matched with E-mail, the sports become
// references, and nobody is imported twice.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko, egal } from '@fg/exercices/tolerant';
import { adherents, sports, colPrenom, colRefSport } from '@etats/partie-4';
import { NOUVEAUX, lignesDe, doublons, tableImportee, colEmail, colNom, sportDe } from '../import';

const presents = (doc: InspectionDoc) => NOUVEAUX.filter(([n, p]) => lignesDe(doc, n, p).length > 0);
const nouvellesLignes = (doc: InspectionDoc) => NOUVEAUX.flatMap(([n, p]) => lignesDe(doc, n, p));

/** The import, as Grist does it (also the shape of the test simulations). */
function importer(doc: InspectionDoc, o: { email?: boolean; sport?: boolean } = {}): any[] {
  const a = adherents(doc)!, s = sports(doc)!, n = colNom(doc)!, p = colPrenom(doc)!, e = colEmail(doc)!, r = colRefSport(doc)!;
  const sportId = (nom: string) => doc.lignes(s.id).find((x) => egal(x[s.colonnes[0].id], nom))?.id ?? 0;
  const cols: Record<string, any[]> = { [n.id]: NOUVEAUX.map((x) => x[0]), [p.id]: NOUVEAUX.map((x) => x[1]) };
  if (o.email !== false) cols[e.id] = NOUVEAUX.map((x) => x[2]);
  if (o.sport !== false) cols[r.id] = NOUVEAUX.map((x) => sportId(x[3]));
  return ['BulkAddRecord', a.id, NOUVEAUX.map(() => null), cols];
}

export default {
  id: 'importer-nouveaux-adherents',
  type: 'a-vous',
  depart: 'p4-club',
  criteres: [
    {
      id: 'lignes',
      lien: 'importer-un-fichier',
      verifier: ({ doc }) => {
        const n = presents(doc).length;
        if (n === NOUVEAUX.length) return ok();
        const t = tableImportee(doc, NOUVEAUX.map((x) => x[1]));
        if (t) return ko('nouvelle-table', { table: t.id });
        return n ? ko('partiel', { n }) : ko();
      },
    },
    {
      id: 'pas-de-doublon',
      lien: 'importer-un-fichier',
      verifier: ({ doc }) => {
        if (!presents(doc).length) return ko('absents');
        const d = doublons(doc);
        return d.length ? ko('defaut', { prenoms: d.join(', ') }) : ok();
      },
    },
    {
      id: 'emails',
      lien: 'la-correspondance-des-colonnes',
      verifier: ({ doc }) => {
        if (!presents(doc).length) return ko('absents');
        const e = colEmail(doc), a = adherents(doc)!;
        const sans = NOUVEAUX.filter(([n, p, mail]) => !lignesDe(doc, n, p).some((r) => e && egal(doc.valeur(a.id, r.id, e.id), mail)));
        return sans.length ? ko('defaut', { prenoms: sans.map((x) => x[1]).join(', ') }) : ok();
      },
    },
    {
      id: 'sports',
      lien: 'la-correspondance-des-colonnes',
      verifier: ({ doc }) => {
        if (!presents(doc).length) return ko('absents');
        const faux = NOUVEAUX.filter(([n, p, , sp]) => !lignesDe(doc, n, p).some((r) => egal(sportDe(doc, r.id), sp)));
        return faux.length ? ko('defaut', { prenoms: faux.map((x) => x[1]).join(', ') }) : ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'nouvelle-table',
      detecter: ({ doc }) => !presents(doc).length && !!tableImportee(doc, NOUVEAUX.map((x) => x[1])),
      simuler: () => [
        ['AddTable', 'Nouveaux_adherents', [{ id: 'Nom', type: 'Text', isFormula: false }, { id: 'Prenom', type: 'Text', isFormula: false }, { id: 'Courriel', type: 'Text', isFormula: false }, { id: 'Sport', type: 'Text', isFormula: false }]],
        ['BulkAddRecord', 'Nouveaux_adherents', NOUVEAUX.map(() => null), { Nom: NOUVEAUX.map((x) => x[0]), Prenom: NOUVEAUX.map((x) => x[1]), Courriel: NOUVEAUX.map((x) => x[2]), Sport: NOUVEAUX.map((x) => x[3]) }],
      ],
      depuisDepart: true,
    },
    {
      id: 'importe-deux-fois',
      detecter: ({ doc }) => NOUVEAUX.some(([n, p]) => lignesDe(doc, n, p).length > 1),
      simuler: (doc) => [importer(doc)],
    },
    {
      id: 'courriel-oublie',
      detecter: ({ doc }) => { const e = colEmail(doc); return !!e && nouvellesLignes(doc).length > 0 && nouvellesLignes(doc).every((r) => !r[e.id]); },
      simuler: (doc) => [importer(doc, { email: false })],
      depuisDepart: true,
    },
    {
      id: 'sport-vide',
      detecter: ({ doc }) => { const r = colRefSport(doc); return !!r && nouvellesLignes(doc).length > 0 && nouvellesLignes(doc).every((x) => !x[r.id]); },
      simuler: (doc) => [importer(doc, { sport: false })],
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'importer', cible: 'bouton-nouveau' },
    { id: 'destination', actions: (doc) => [importer(doc)], fait: (doc) => presents(doc).length === NOUVEAUX.length },
  ],
} satisfies ExerciceCode;
