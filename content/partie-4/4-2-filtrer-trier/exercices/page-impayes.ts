import type { ExerciceCode } from '@fg/exercices/types';
import { exercicePageFiltree, colReste } from '../page-filtree';
import { adherents, vuesDe, filtreEpingle, colPaye } from '@etats/partie-4';
import { estPageImpayes } from '../page-filtree';

export default exercicePageFiltree({
  id: 'page-impayes',
  type: 'pas-a-pas',
  depart: 'p4-club',
  payes: false,
  nomPage: 'Impayés',
  tri: { colonne: colReste, sens: 'desc' },
  mutation: { paie: 'Paul' },
  erreurs: [
    {
      // The filter was put on the Adherents page itself: the full list is gone for everyone.
      id: 'page-adherents-filtree',
      detecter: ({ doc }) => !vuesDe(doc, adherents(doc)).some((v) => estPageImpayes(v.pageNom))
        && vuesDe(doc, adherents(doc)).some((v) => v.filtres.some((f) => f.colonne === colPaye(doc)?.id)),
      simuler: (doc) => [filtreEpingle(vuesDe(doc, adherents(doc))[0], colPaye(doc)!.ref, { excluded: [true] })],
      depuisDepart: true,
    },
  ],
}) satisfies ExerciceCode;
