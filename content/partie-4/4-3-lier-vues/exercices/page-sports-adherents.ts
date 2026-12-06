// Chapter 4.3: a master-detail page, the sports and the members of the
// sport selected. Checked on the link, then by playing the selection: for
// each sport, the members widget shows exactly that sport's members.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Vue } from '@fg/grist/inspection';
import { ok, ko } from '@fg/exercices/tolerant';
import { adherents, sports, vuesDe, refsVersSports, nouvellePage, ajouterVue, lier, vueNeuve, renommerPage } from '@etats/partie-4';

const vuesSports = (doc: InspectionDoc) => vuesDe(doc, sports(doc)).filter((v) => v.type !== 'graphique');
const vuesAdh = (doc: InspectionDoc) => vuesDe(doc, adherents(doc)).filter((v) => v.type !== 'graphique');
/** Pages showing both a sports widget and a members widget. */
const pagesCommunes = (doc: InspectionDoc) => [...new Set(vuesSports(doc).map((v) => v.page))].filter((p) => vuesAdh(doc).some((v) => v.page === p));
/** A members widget following a sports widget through the reference to the sport. */
const vueLiee = (doc: InspectionDoc): Vue | undefined => {
  const refs = refsVersSports(doc).map((c) => c.id);
  return vuesAdh(doc).find((v) => v.liaison && vuesSports(doc).some((s) => s.ref === v.liaison!.source) && refs.includes(v.liaison.colonneCible ?? ''));
};
/** The other way round: the sports widget follows the members widget. */
const sensInverse = (doc: InspectionDoc) => vuesSports(doc).some((v) => v.liaison && vuesAdh(doc).some((a) => a.ref === v.liaison!.source));

export default {
  id: 'page-sports-adherents',
  type: 'a-vous',
  depart: 'p4-club',
  criteres: [
    {
      id: 'deux-vues',
      lien: 'une-page-maitre-detail',
      verifier: ({ doc }) => (pagesCommunes(doc).length ? ok() : ko()),
    },
    {
      id: 'liee',
      lien: 'selectionne-par',
      verifier: ({ doc }) => {
        if (vueLiee(doc)) return ok();
        if (sensInverse(doc)) return ko('inverse');
        return pagesCommunes(doc).length ? ko() : ko('pas-de-page');
      },
    },
    {
      id: 'bons-adherents',
      lien: 'selectionne-par',
      // For each sport selected, the members widget shows exactly its members.
      verifier: ({ doc }) => {
        const v = vueLiee(doc);
        if (!v) return ko('pas-liee');
        const a = adherents(doc)!, s = sports(doc)!, col = v.liaison!.colonneCible!;
        for (const sp of doc.lignes(s.id)) {
          const vus = new Set(doc.lignesVisibles(v, sp.id).map((r) => r.id));
          const attendus = doc.lignes(a.id).filter((r) => r[col] === sp.id).map((r) => r.id);
          if (vus.size !== attendus.length || attendus.some((id) => !vus.has(id))) return ko('defaut', { sport: String(sp[s.colonnes[0].id]) });
        }
        return ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'sens-inverse',
      detecter: ({ doc }) => !vueLiee(doc) && sensInverse(doc),
      simuler: (doc) => {
        const v = vueLiee(doc)!;
        const src = doc.vue(v.liaison!.source)!;
        return [
          ['UpdateRecord', '_grist_Views_section', v.ref, { linkSrcSectionRef: 0, linkSrcColRef: 0, linkTargetColRef: 0 }],
          ['UpdateRecord', '_grist_Views_section', src.ref, { linkSrcSectionRef: v.ref, linkSrcColRef: refsVersSports(doc)[0].ref, linkTargetColRef: 0 }],
        ];
      },
    },
    {
      id: 'deux-pages',
      detecter: ({ doc }) => !pagesCommunes(doc).length && vuesAdh(doc).length > 1 && vuesSports(doc).length > 1,
      simuler: (doc) => [...nouvellePage(doc, sports(doc)!.id), ...nouvellePage(doc, adherents(doc)!.id)],
      depuisDepart: true,
    },
    {
      id: 'pas-liee',
      detecter: ({ doc }) => !vueLiee(doc) && !sensInverse(doc) && pagesCommunes(doc).length > 0,
      simuler: (doc) => [['UpdateRecord', '_grist_Views_section', vueLiee(doc)!.ref, { linkSrcSectionRef: 0, linkSrcColRef: 0, linkTargetColRef: 0 }]],
    },
  ],
  solution: [
    { id: 'page-sports', cible: 'bouton-nouveau', actions: (doc) => nouvellePage(doc, sports(doc)!.id) },
    {
      id: 'vue-adherents',
      cible: 'bouton-nouveau',
      actions: (doc) => {
        const s = vueNeuve(doc, sports(doc)!.id);
        return [renommerPage(s.page, 'Sports et adhérents'), ...ajouterVue(doc, adherents(doc)!.id, s.page)];
      },
    },
    {
      id: 'lier',
      cible: 'selection-par',
      actions: (doc) => {
        const a = vueNeuve(doc, adherents(doc)!.id);
        const s = vuesSports(doc).find((v) => v.page === a.page)!;
        return [lier(a, s, refsVersSports(doc)[0].ref)];
      },
      fait: (doc) => !!vueLiee(doc),
    },
  ],
} satisfies ExerciceCode;
