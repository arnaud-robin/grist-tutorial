// Shared by "page-impayes" and "page-payes": a page showing only the unpaid
// (or only the paid) members, through a saved and pinned filter, with a
// saved sort. Checked on what the widget shows, whatever the filter (Payé
// unticked, or Reste à payer above 0), then by mutations: Paul pays, a new
// member signs up.
import type { ExerciceCode, EtatDepart, Critere, ErreurFrequente, Etape } from '@fg/exercices/types';
import type { InspectionDoc, Vue, Colonne } from '@fg/grist/inspection';
import { ok, ko, norm } from '@fg/exercices/tolerant';
import {
  adherents, colPaye, colReste, colPrenom, vuesDe, montreExactement, sensTri, nouvellePage, renommerPage,
  filtreEpingle, trier, vueNeuve, nouvelAdherent, cocherPaye, dernierAdherent, membresP4,
} from '@etats/partie-4';

export const estPageImpayes = (nom: string) => /impay|nonpay|apayer|relanc|retard/.test(norm(nom));
export const estPagePayes = (nom: string) => !estPageImpayes(nom) && /pay|ajour|regl|solde/.test(norm(nom));

interface Options {
  id: string;
  type: 'pas-a-pas' | 'a-vous';
  depart: string | EtatDepart;
  /** true: the page of the paid members. */
  payes: boolean;
  nomPage: string;
  /** The sort asked for. */
  tri: { colonne: (doc: InspectionDoc) => Colonne | undefined; sens: 'asc' | 'desc' };
  /** The mutation: who pays, who stops being paid (unticked). */
  mutation: { paie: string; nePaiePlus?: string };
  /** Extra criteria and errors (page-payes: the Impayés page is still there). */
  criteres?: Critere[];
  erreurs?: ErreurFrequente[];
}

export function exercicePageFiltree(o: Options): ExerciceCode {
  const estLaPage = o.payes ? estPagePayes : estPageImpayes;
  /** Members widgets on the page of this exercise. */
  const vuesPage = (doc: InspectionDoc) => vuesDe(doc, adherents(doc)).filter((v) => v.type !== 'graphique' && estLaPage(v.pageNom));
  const bonnes = (doc: InspectionDoc, v: Vue) => v.filtres.length > 0 && montreExactement(doc, v, (m) => m.paye === o.payes);
  const filtree = (doc: InspectionDoc) => vuesPage(doc).find((v) => bonnes(doc, v));
  /** A members widget on a new page (not the Adherents page), named or not. */
  const nouvelles = (doc: InspectionDoc) => {
    const a = adherents(doc);
    const premiere = vuesDe(doc, a).filter((v) => v.type === 'table').sort((x, y) => x.ref - y.ref)[0];
    return vuesDe(doc, a).filter((v) => v.type === 'table' && v.page !== premiere?.page);
  };
  const triCol = o.tri.colonne;

  return {
    id: o.id,
    type: o.type,
    depart: o.depart,
    criteres: [
      {
        id: 'page',
        lien: 'une-page-pour-les-impayes',
        verifier: ({ doc }) => {
          if (vuesPage(doc).length) return ok();
          const n = nouvelles(doc).filter((v) => !estPageImpayes(v.pageNom) && !estPagePayes(v.pageNom));
          return n.length ? ko('nom', { page: n[0].pageNom }) : ko();
        },
      },
      {
        id: 'filtre',
        lien: 'filtrer-pour-soi-ou-pour-tous',
        verifier: ({ doc }) => {
          const vs = vuesPage(doc);
          if (!vs.length) return ko('pas-de-page');
          if (filtree(doc)) return ok();
          const nonEnr = doc.filtresNonEnregistres().filter((f) => vs.some((v) => v.ref === f.vue));
          if (nonEnr.length) return ko('non-enregistre');
          if (vs.some((v) => v.filtres.length && montreExactement(doc, v, (m) => m.paye !== o.payes))) return ko('inverse');
          if (vs.some((v) => v.filtres.length)) {
            const n = Math.max(...vs.map((v) => doc.lignesVisibles(v).length));
            return ko('partiel', { n });
          }
          return ko();
        },
      },
      {
        id: 'epingle',
        lien: 'filtrer-pour-soi-ou-pour-tous',
        verifier: ({ doc }) => {
          const v = filtree(doc);
          if (!v) return ko('pas-de-filtre');
          return v.filtres.some((f) => f.epingle) ? ok() : ko();
        },
      },
      {
        id: 'tri',
        lien: 'trier-et-enregistrer',
        verifier: ({ doc }) => {
          const v = filtree(doc) ?? vuesPage(doc)[0];
          if (!v) return ko('pas-de-page');
          const sens = sensTri(v, triCol(doc));
          if (sens === o.tri.sens) return ok();
          if (sens) return ko('sens');
          return v.tri.length ? ko('autre-colonne') : ko();
        },
      },
      {
        id: 'suit-paiements',
        lien: 'filtrer-pour-soi-ou-pour-tous',
        // Paul pays (or someone stops being paid), and a new member signs up.
        mutation: ({ doc }) => [[
          ...cocherPaye(doc, o.mutation.paie, true),
          ...(o.mutation.nePaiePlus ? cocherPaye(doc, o.mutation.nePaiePlus, false) : []),
          nouvelAdherent(doc, { nom: 'Lambert', prenom: 'Zoé', sport: 'Judo', paye: o.payes }),
        ]],
        verifier: ({ doc }) => {
          const v = filtree(doc);
          if (!v) return ko('pas-de-filtre');
          const ids = new Set(doc.lignesVisibles(v).map((r) => r.id));
          const zoe = dernierAdherent(doc);
          if (!ids.has(zoe.id)) return ko('nouvelle');
          const paul = membresP4(doc).find((m) => m.prenom === o.mutation.paie);
          if (paul && ids.has(paul.id) !== o.payes) return ko('defaut', { prenom: o.mutation.paie });
          return ok();
        },
      },
      ...(o.criteres ?? []),
    ],
    erreurs: [
      ...(o.erreurs ?? []),
      {
        id: 'filtre-inverse',
        detecter: ({ doc }) => !filtree(doc) && vuesPage(doc).some((v) => v.filtres.length && montreExactement(doc, v, (m) => m.paye !== o.payes)),
        simuler: (doc) => {
          const v = filtree(doc)!;
          return v.filtres.map((f) => ['UpdateRecord', '_grist_Filters', f.ref, { filter: JSON.stringify({ excluded: [o.payes] }) }]);
        },
      },
      {
        id: 'filtre-non-epingle',
        detecter: ({ doc }) => { const v = filtree(doc); return !!v && !v.filtres.some((f) => f.epingle); },
        simuler: (doc) => filtree(doc)!.filtres.map((f) => ['UpdateRecord', '_grist_Filters', f.ref, { pinned: false }]),
      },
      {
        id: 'tri-inverse',
        detecter: ({ doc }) => { const v = filtree(doc); return !!v && !!sensTri(v, triCol(doc)) && sensTri(v, triCol(doc)) !== o.tri.sens; },
        simuler: (doc) => {
          const c = triCol(doc)!;
          return [trier(filtree(doc)!, [o.tri.sens === 'asc' ? -c.ref : c.ref])];
        },
      },
    ],
    solution: [
      { id: 'nouvelle-page', cible: 'bouton-nouveau', actions: (doc) => nouvellePage(doc, adherents(doc)!.id), fait: (doc) => nouvelles(doc).length > 0 || vuesPage(doc).length > 0 },
      {
        id: 'renommer',
        cible: 'liste-pages',
        actions: (doc) => [renommerPage((vuesPage(doc)[0] ?? vueNeuve(doc, adherents(doc)!.id)).page, o.nomPage)],
        fait: (doc) => vuesPage(doc).length > 0,
      },
      {
        id: 'filtrer',
        cible: `colonne:${o.payes ? 'Payé' : 'Payé'}`,
        actions: (doc) => [filtreEpingle(vuesPage(doc)[0], colPaye(doc)!.ref, { excluded: [!o.payes] })],
        fait: (doc) => !!filtree(doc),
      },
      {
        id: 'trier',
        cible: o.tri.sens === 'desc' ? 'colonne:Reste à payer' : 'colonne:Nom',
        actions: (doc) => { const c = triCol(doc)!; return [trier(filtree(doc)!, [o.tri.sens === 'desc' ? -c.ref : c.ref])]; },
        fait: (doc) => { const v = filtree(doc); return !!v && sensTri(v, triCol(doc)) === o.tri.sens; },
      },
      { id: 'enregistrer', cible: 'enregistrer-vue' },
    ] satisfies Etape[],
    tests: {
      // "Typed by hand": the page filters the first names of today's unpaid (or paid) members.
      enDur: (doc) => {
        const v = filtree(doc)!, p = colPrenom(doc)!;
        const noms = membresP4(doc).filter((m) => m.paye === o.payes).map((m) => m.prenom);
        return [
          ...v.filtres.map((f) => ['RemoveRecord', '_grist_Filters', f.ref]),
          filtreEpingle(v, p.ref, { included: noms }),
        ];
      },
    },
  };
}

export { colReste, colPrenom };
/** The members' last-name column (the sort of the Payés page). */
export const colNom = (doc: InspectionDoc) => adherents(doc)?.colonnes.find((c) => norm(c.label || c.id) === 'nom') ?? adherents(doc)?.colonnes[0];
