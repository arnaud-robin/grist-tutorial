// Chapter 5.4: the club's places on a map (« Carte »), next to their table,
// with read access only and the name, latitude and longitude mapped.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko } from '@fg/exercices/tolerant';
import { vueNeuve } from '@etats/partie-4';
import {
  lieux, colNomLieu, colLatitude, colLongitude, personnalisees, toutesPersonnalisees, estWidget, accesAuMoins,
  ajouterPersonnalisee, reglerPersonnalisee, type Personnalisee,
} from '@etats/partie-5-vues';

const cartes = (doc: InspectionDoc) => personnalisees(doc, lieux(doc)).filter((p) => estWidget(p, 'carte'));
const colonnesOk = (doc: InspectionDoc, p: Personnalisee) =>
  p.colonnes.Name === colNomLieu(doc)?.id && p.colonnes.Latitude === colLatitude(doc)?.id && p.colonnes.Longitude === colLongitude(doc)?.id;
const inverses = (doc: InspectionDoc, p: Personnalisee) => !!colLatitude(doc) && p.colonnes.Longitude === colLatitude(doc)?.id;
const carte = (doc: InspectionDoc): Personnalisee | undefined =>
  [...cartes(doc)].sort((a, b) => Number(colonnesOk(doc, b)) - Number(colonnesOk(doc, a)))[0];
/** The pages showing the places' table. */
const pagesTable = (doc: InspectionDoc) => doc.vues().filter((v) => v.table === lieux(doc)?.id && v.type === 'table').map((v) => v.page);
const colonnesSolution = (doc: InspectionDoc) => ({ Name: colNomLieu(doc)?.id, Longitude: colLongitude(doc)?.id, Latitude: colLatitude(doc)?.id });

export default {
  id: 'carte-lieux',
  type: 'a-vous',
  depart: 'p5-vues',
  criteres: [
    {
      id: 'carte',
      lien: 'les-vues-personnalisees',
      verifier: ({ doc }) => {
        if (cartes(doc).length) return ok();
        const autre = personnalisees(doc, lieux(doc)).find((p) => p.widget);
        if (autre) return ko('autre-widget', { widget: autre.nom });
        const ailleurs = toutesPersonnalisees(doc).find((p) => estWidget(p, 'carte'));
        return ailleurs ? ko('autre-table', { table: ailleurs.vue.table }) : ko();
      },
    },
    {
      id: 'meme-page',
      lien: 'les-vues-personnalisees',
      verifier: ({ doc }) => {
        const c = cartes(doc);
        if (!c.length) return ko('absente');
        return c.some((p) => pagesTable(doc).includes(p.vue.page)) ? ok() : ko('defaut', { page: c[0].vue.pageNom });
      },
    },
    {
      id: 'acces',
      lien: 'l-acces-aux-donnees',
      verifier: ({ doc }) => {
        const c = carte(doc);
        if (!c) return ko('absente');
        if (c.acces === 'full') return ko('trop');
        return accesAuMoins(c.acces, 'read table') ? ok() : ko();
      },
    },
    {
      id: 'colonnes',
      lien: 'choisir-les-colonnes',
      verifier: ({ doc }) => {
        const c = carte(doc);
        if (!c) return ko('absente');
        if (colonnesOk(doc, c)) return ok();
        if (inverses(doc, c)) return ko('inverses');
        if (c.colonnes.Name !== colNomLieu(doc)?.id) return ko('nom');
        return ko();
      },
    },
  ],
  erreurs: [
    {
      id: 'lat-long-inverses',
      detecter: ({ doc }) => cartes(doc).some((p) => inverses(doc, p)),
      simuler: (doc) => [reglerPersonnalisee(doc, carte(doc)!.vue, 'carte', 'read table', { Name: colNomLieu(doc)?.id, Longitude: colLatitude(doc)?.id, Latitude: colLongitude(doc)?.id })],
    },
    {
      id: 'acces-complet',
      detecter: ({ doc }) => cartes(doc).length > 0 && cartes(doc).every((p) => p.acces === 'full'),
      simuler: (doc) => [reglerPersonnalisee(doc, carte(doc)!.vue, 'carte', 'full', colonnesSolution(doc))],
    },
  ],
  solution: [
    {
      id: 'ajouter',
      cible: 'bouton-nouveau',
      actions: (doc) => ajouterPersonnalisee(doc, lieux(doc)!.id, pagesTable(doc)[0]),
      fait: (doc) => personnalisees(doc, lieux(doc)).length > 0,
    },
    {
      id: 'choisir-carte',
      actions: (doc) => [reglerPersonnalisee(doc, vueNeuve(doc, lieux(doc)!.id), 'carte', 'none', {})],
      fait: (doc) => cartes(doc).length > 0,
    },
    {
      id: 'accepter',
      cible: 'panneau-creation',
      actions: (doc) => [reglerPersonnalisee(doc, carte(doc)!.vue, 'carte', 'read table', {})],
      fait: (doc) => !!carte(doc) && accesAuMoins(carte(doc)!.acces, 'read table'),
    },
    {
      id: 'colonnes',
      cible: 'panneau-creation',
      actions: (doc) => [reglerPersonnalisee(doc, carte(doc)!.vue, 'carte', 'read table', colonnesSolution(doc))],
      fait: (doc) => !!carte(doc) && colonnesOk(doc, carte(doc)!),
    },
  ],
} satisfies ExerciceCode;
