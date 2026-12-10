// Chapter 5.4: the club's classes on a calendar, a custom widget of the
// gallery (« Calendrier »), with full access and its columns mapped.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko } from '@fg/exercices/tolerant';
import { vueNeuve } from '@etats/partie-4';
import {
  seancesT, colDebut, colFin, colIntitule, personnalisees, toutesPersonnalisees, estWidget, ajouterPersonnalisee, reglerPersonnalisee,
  type Personnalisee,
} from '@etats/partie-5-vues';

const calendriers = (doc: InspectionDoc) => personnalisees(doc, seancesT(doc)).filter((p) => estWidget(p, 'calendrier'));
/** The calendar closest to done: full access and mapped columns first. */
const calendrier = (doc: InspectionDoc): Personnalisee | undefined =>
  [...calendriers(doc)].sort((a, b) => score(doc, b) - score(doc, a))[0];
const score = (doc: InspectionDoc, p: Personnalisee) => (p.acces === 'full' ? 2 : 0) + (colonnesOk(doc, p) ? 1 : 0);
const colonnesOk = (doc: InspectionDoc, p: Personnalisee) =>
  p.colonnes.startDate === colDebut(doc)?.id && p.colonnes.endDate === colFin(doc)?.id && p.colonnes.title === colIntitule(doc)?.id;
const inverses = (doc: InspectionDoc, p: Personnalisee) => !!colFin(doc) && p.colonnes.startDate === colFin(doc)?.id;
/** The page of the classes' table. */
const pageSeances = (doc: InspectionDoc) => doc.vues().find((v) => v.table === seancesT(doc)?.id && v.type === 'table')!.page;
const reglerCalendrier = (doc: InspectionDoc, acces: string, colonnes: Record<string, string | undefined> = {}) =>
  [reglerPersonnalisee(doc, vueNeuve(doc, seancesT(doc)!.id), 'calendrier', acces, colonnes)];
const colonnesSolution = (doc: InspectionDoc) => ({ startDate: colDebut(doc)?.id, endDate: colFin(doc)?.id, title: colIntitule(doc)?.id });

export default {
  id: 'vue-calendrier-seances',
  type: 'pas-a-pas',
  depart: 'p5-vues',
  criteres: [
    {
      id: 'calendrier',
      lien: 'les-vues-personnalisees',
      verifier: ({ doc }) => {
        if (calendriers(doc).length) return ok();
        const surSeances = personnalisees(doc, seancesT(doc));
        const autre = surSeances.find((p) => p.widget);
        if (autre) return ko('autre-widget', { widget: autre.nom });
        if (surSeances.length) return ko('sans-widget');
        const ailleurs = toutesPersonnalisees(doc).find((p) => estWidget(p, 'calendrier'));
        return ailleurs ? ko('autre-table', { table: ailleurs.vue.table }) : ko();
      },
    },
    {
      id: 'acces',
      lien: 'l-acces-aux-donnees',
      verifier: ({ doc }) => {
        const c = calendrier(doc);
        if (!c) return ko('absent');
        if (c.acces === 'full') return ok();
        return ko(c.acces === 'read table' ? 'lecture' : 'defaut');
      },
    },
    {
      id: 'colonnes',
      lien: 'choisir-les-colonnes',
      verifier: ({ doc }) => {
        const c = calendrier(doc);
        if (!c) return ko('absent');
        if (colonnesOk(doc, c)) return ok();
        if (inverses(doc, c)) return ko('inverses');
        if (c.colonnes.startDate !== colDebut(doc)?.id) return ko('debut');
        if (c.colonnes.endDate !== colFin(doc)?.id) return ko('fin');
        return ko('titre');
      },
    },
  ],
  erreurs: [
    {
      id: 'debut-fin-inverses',
      detecter: ({ doc }) => calendriers(doc).some((p) => inverses(doc, p)),
      simuler: (doc) => reglerCalendrier(doc, 'full', { startDate: colFin(doc)?.id, endDate: colDebut(doc)?.id, title: colIntitule(doc)?.id }),
    },
    {
      id: 'autre-widget',
      detecter: ({ doc }) => !calendriers(doc).length && personnalisees(doc, seancesT(doc)).some((p) => estWidget(p, 'carte')),
      // The map instead of the calendar, on the same widget.
      simuler: (doc) => [reglerPersonnalisee(doc, calendrier(doc)!.vue, 'carte', 'read table', {})],
    },
  ],
  solution: [
    { id: 'ajouter', cible: 'bouton-nouveau' },
    {
      id: 'choisir-vue',
      cible: 'bouton-nouveau',
      actions: (doc) => ajouterPersonnalisee(doc, seancesT(doc)!.id, pageSeances(doc)),
      fait: (doc) => personnalisees(doc, seancesT(doc)).length > 0,
    },
    {
      id: 'choisir-calendrier',
      actions: (doc) => reglerCalendrier(doc, 'none'),
      fait: (doc) => calendriers(doc).length > 0,
    },
    {
      id: 'accepter',
      cible: 'panneau-creation',
      actions: (doc) => reglerCalendrier(doc, 'full'),
      fait: (doc) => calendrier(doc)?.acces === 'full',
    },
    {
      id: 'colonnes',
      cible: 'panneau-creation',
      actions: (doc) => reglerCalendrier(doc, 'full', colonnesSolution(doc)),
      fait: (doc) => !!calendrier(doc) && colonnesOk(doc, calendrier(doc)!),
    },
  ],
} satisfies ExerciceCode;
