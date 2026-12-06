// Chapter 4.4: a dashboard page, a summary table of the members by sport
// (number of members, amount still due) and a chart. A mutation signs up a
// new unpaid judoka: the summary must follow.
import type { ExerciceCode } from '@fg/exercices/types';

import { ok, ko, norm } from '@fg/exercices/tolerant';
import {
  recapsAffichees, colInscrits as colI, colDu as colD, recapPrincipal, graphiquesParSport,
  adherents, colRefSport, recapsParSport, nouvellePage, ajouterVue,
  renommerPage, vueNeuve, nouvelAdherent, colPaye,
} from '@etats/partie-4';

const colInscrits = colI, colDu = colD, recap = recapPrincipal, graphiques = graphiquesParSport;
const estNomTableauDeBord = (nom: string) => /bord|tableau|bilan|synth|stat|recap|chiffr/.test(norm(nom));

export default {
  id: 'tableau-de-bord-club',
  type: 'a-vous',
  depart: 'p4-club',
  criteres: [
    {
      id: 'recap',
      lien: 'les-tables-recapitulatives',
      verifier: ({ doc }) => {
        if (recapsAffichees(doc).length) return ok();
        const a = adherents(doc);
        const autre = doc.tables(true).find((t) => t.recapDe === a?.id);
        if (!autre) return ko();
        const g = autre.colonnes.filter((c) => c.regroupement);
        return g.length ? ko('mauvais-groupe', { colonne: g.map((c) => c.label || c.id).join(', ') }) : ko('sans-groupe');
      },
    },
    {
      id: 'inscrits',
      lien: 'les-tables-recapitulatives',
      verifier: ({ doc }) => { const t = recap(doc); return !t ? ko('pas-de-recap') : colInscrits(doc, t) ? ok() : ko(); },
    },
    {
      id: 'montant-du',
      lien: 'les-tables-recapitulatives',
      verifier: ({ doc }) => { const t = recap(doc); return !t ? ko('pas-de-recap') : colDu(doc, t) ? ok() : ko(); },
    },
    {
      id: 'graphique',
      lien: 'un-graphique',
      verifier: ({ doc }) => {
        if (graphiques(doc).length) return ok();
        const g = doc.vues().find((v) => v.type === 'graphique');
        return g ? ko('source', { table: g.table }) : ko();
      },
    },
    {
      id: 'page',
      lien: 'un-graphique',
      verifier: ({ doc }) => {
        const g = graphiques(doc);
        if (!recapsAffichees(doc).length || !g.length) return ko('pas-encore');
        const ids = recapsAffichees(doc).map((t) => t.id);
        const pages = doc.vues().filter((v) => ids.includes(v.table) && v.type !== 'graphique').map((v) => v.page);
        const commune = g.find((v) => pages.includes(v.page));
        if (!commune) return ko();
        return estNomTableauDeBord(commune.pageNom) ? ok() : ko('nom', { page: commune.pageNom });
      },
    },
    {
      id: 'suit-inscriptions',
      lien: 'les-tables-recapitulatives',
      // A new unpaid judoka: the judo row of the summary must count her and add her tariff.
      mutation: ({ doc }) => [[nouvelAdherent(doc, { nom: 'Lambert', prenom: 'Zoé', sport: 'Judo', paye: false })]],
      verifier: ({ doc }) => {
        const t = recap(doc);
        if (!t) return ko('pas-de-recap');
        if (!colInscrits(doc, t)) return ko('defaut', { quoi: "le nombre d'inscrits" });
        if (!colDu(doc, t)) return ko('defaut', { quoi: 'le montant dû' });
        return ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'groupe-paye',
      detecter: ({ doc }) => !recapsParSport(doc).length && doc.tables(true).some((t) => t.recapDe === adherents(doc)?.id && t.colonnes.some((c) => c.regroupement)),
      simuler: (doc) => nouvellePage(doc, adherents(doc)!.id, 'record', [colPaye(doc)!.ref]),
      depuisDepart: true,
    },
    {
      id: 'sans-groupe',
      detecter: ({ doc }) => !recapsParSport(doc).length && doc.tables(true).some((t) => t.recapDe === adherents(doc)?.id && !t.colonnes.some((c) => c.regroupement)),
      simuler: (doc) => nouvellePage(doc, adherents(doc)!.id, 'record', []),
      depuisDepart: true,
    },
    {
      id: 'graphique-adherents',
      detecter: ({ doc }) => !graphiques(doc).length && doc.vues().some((v) => v.type === 'graphique' && v.table === adherents(doc)?.id),
      simuler: (doc) => {
        const g = graphiques(doc)[0];
        return [['RemoveViewSection', g.ref], ...ajouterVue(doc, adherents(doc)!.id, g.page, 'chart')];
      },
    },
  ],
  solution: [
    { id: 'page-recap', cible: 'bouton-nouveau', actions: (doc) => nouvellePage(doc, adherents(doc)!.id, 'record', [colRefSport(doc)!.ref]) },
    {
      id: 'renommer',
      cible: 'liste-pages',
      actions: (doc) => [renommerPage(vueNeuve(doc, recapsParSport(doc)[0].id).page, 'Tableau de bord')],
    },
    {
      id: 'graphique',
      cible: 'bouton-nouveau',
      actions: (doc) => ajouterVue(doc, adherents(doc)!.id, vueNeuve(doc, recapsParSport(doc)[0].id).page, 'chart', [colRefSport(doc)!.ref]),
    },
  ],
} satisfies ExerciceCode;
