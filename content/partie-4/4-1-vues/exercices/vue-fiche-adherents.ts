// Chapter 4.1: add a Card widget (« Fiche ») of the members next to their
// table, following the selected row.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Vue } from '@fg/grist/inspection';
import { ok, ko } from '@fg/exercices/tolerant';
import { adherents, vuesDe, ajouterVue, nouvellePage, lier, vueNeuve } from '@etats/partie-4';

const fiches = (doc: InspectionDoc) => vuesDe(doc, adherents(doc)).filter((v) => v.type === 'fiche');
/** The members' table widgets of a page. */
const tablesSurPage = (doc: InspectionDoc, page: number) => vuesDe(doc, adherents(doc)).filter((v) => v.type === 'table' && v.page === page);
const surLaPageDeLaTable = (doc: InspectionDoc, v: Vue) => tablesSurPage(doc, v.page).length > 0;
const suitLaTable = (doc: InspectionDoc, v: Vue) => !!v.liaison && tablesSurPage(doc, v.page).some((t) => t.ref === v.liaison!.source) && !v.liaison.colonneCible;

export default {
  id: 'vue-fiche-adherents',
  type: 'pas-a-pas',
  depart: 'p4-club',
  criteres: [
    {
      id: 'fiche',
      lien: 'ajouter-une-vue-a-une-page',
      verifier: ({ doc }) => {
        if (fiches(doc).length) return ok();
        if (vuesDe(doc, adherents(doc)).some((v) => v.type === 'fiches')) return ko('liste');
        const autre = doc.vues().find((v) => v.type === 'fiche');
        return autre ? ko('autre-table', { table: autre.table }) : ko();
      },
    },
    {
      id: 'meme-page',
      lien: 'ajouter-une-vue-a-une-page',
      verifier: ({ doc }) => {
        const f = fiches(doc);
        if (!f.length) return ko('absente');
        return f.some((v) => surLaPageDeLaTable(doc, v)) ? ok() : ko('defaut', { page: f[0].pageNom });
      },
    },
    {
      id: 'suit-selection',
      lien: 'ajouter-une-vue-a-une-page',
      verifier: ({ doc }) => {
        const f = fiches(doc).filter((v) => surLaPageDeLaTable(doc, v));
        if (!f.length) return ko('absente');
        return f.some((v) => suitLaTable(doc, v)) ? ok() : ko();
      },
    },
  ],
  erreurs: [
    {
      id: 'liste-de-fiches',
      detecter: ({ doc }) => !fiches(doc).length && vuesDe(doc, adherents(doc)).some((v) => v.type === 'fiches'),
      simuler: (doc) => ajouterVue(doc, adherents(doc)!.id, vuesDe(doc, adherents(doc))[0].page, 'detail'),
      depuisDepart: true,
    },
    {
      id: 'nouvelle-page',
      detecter: ({ doc }) => fiches(doc).length > 0 && !fiches(doc).some((v) => surLaPageDeLaTable(doc, v)),
      simuler: (doc) => nouvellePage(doc, adherents(doc)!.id, 'single'),
      depuisDepart: true,
    },
    {
      id: 'pas-liee',
      detecter: ({ doc }) => {
        const f = fiches(doc).filter((v) => surLaPageDeLaTable(doc, v));
        return f.length > 0 && !f.some((v) => v.liaison);
      },
      simuler: (doc) => [['UpdateRecord', '_grist_Views_section', fiches(doc)[0].ref, { linkSrcSectionRef: 0 }]],
    },
  ],
  solution: [
    { id: 'ajouter', cible: 'bouton-nouveau' },
    {
      id: 'choisir-fiche',
      cible: 'bouton-nouveau',
      actions: (doc) => ajouterVue(doc, adherents(doc)!.id, vuesDe(doc, adherents(doc)).find((v) => v.type === 'table')!.page, 'single'),
      fait: (doc) => fiches(doc).some((v) => surLaPageDeLaTable(doc, v)),
    },
    {
      id: 'selectionnee-par',
      actions: (doc) => {
        const f = vueNeuve(doc, adherents(doc)!.id);
        return [lier(f, tablesSurPage(doc, f.page)[0])];
      },
      fait: (doc) => fiches(doc).some((v) => suitLaTable(doc, v)),
    },
  ],
} satisfies ExerciceCode;
