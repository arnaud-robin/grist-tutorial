import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko } from '@fg/exercices/tolerant';
import { exercicePageFiltree, colNom, estPageImpayes } from '../page-filtree';
import { adherents, vuesDe, montreExactement, renommerPage } from '@etats/partie-4';

/** The Impayés page of the previous exercise still shows the unpaid members. */
const impayesIntacte = (doc: InspectionDoc) =>
  vuesDe(doc, adherents(doc)).some((v) => estPageImpayes(v.pageNom) && v.filtres.length && montreExactement(doc, v, (m) => !m.paye));

export default exercicePageFiltree({
  id: 'page-payes',
  type: 'a-vous',
  depart: { id: 'depart-page-payes', base: { apres: 'page-impayes' }, page: 'Impayés' },
  payes: true,
  nomPage: 'Payés',
  tri: { colonne: colNom, sens: 'asc' },
  mutation: { paie: 'Paul', nePaiePlus: 'Marie' },
  criteres: [
    { id: 'impayes-intacte', lien: 'une-page-pour-les-impayes', verifier: ({ doc }) => (impayesIntacte(doc) ? ok() : ko()) },
  ],
  erreurs: [
    {
      // The Impayés page was changed into the Payés page instead of adding a page.
      id: 'impayes-transformee',
      detecter: ({ doc }) => !impayesIntacte(doc) && vuesDe(doc, adherents(doc)).some((v) => v.filtres.length && montreExactement(doc, v, (m) => m.paye)),
      simuler: (doc) => {
        const v = vuesDe(doc, adherents(doc)).find((x) => estPageImpayes(x.pageNom))!;
        return [renommerPage(v.page, 'Payés'), ...v.filtres.map((f) => ['UpdateRecord', '_grist_Filters', f.ref, { filter: JSON.stringify({ included: [true] }) }])];
      },
      depuisDepart: true,
    },
  ],
}) satisfies ExerciceCode;
