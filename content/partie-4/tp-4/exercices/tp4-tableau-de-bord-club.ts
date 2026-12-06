// TP 4: the club's dashboard, without step by step. Everything is checked
// on the result, whatever the names: a page of the unpaid members, a
// master-detail page, a summary by sport with a chart, the unpaid in red,
// a sign-up form. Two mutations play the life of the club: Paul pays and
// Zoé signs up; a person sends the form.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Formulaire, Colonne } from '@fg/grist/inspection';
import { ok, ko, norm, aujourdhui } from '@fg/exercices/tolerant';
import {
  adherents, sports, colPaye, colReste, colPrenom, colRefSport, vuesFiltreesPaiement, sensTri, recapsAffichees, recapPrincipal, colInscrits, colDu,
  graphiquesParSport, vueAdherentsLiee, regleSuitPaiement, reglesAdherents, estRouge, couleursStyle, formulairesDe, textesFormulaire,
  nouvellePage, ajouterVue, renommerPage, filtreEpingle, trier, lier, vueNeuve, configurerFormulaire, nouvelAdherent, cocherPaye,
  dernierAdherent, membresP4, refsVersSports, vuesDe,
} from '@etats/partie-4';

function colonnes(doc: InspectionDoc) {
  const a = adherents(doc);
  return {
    nom: a?.colonnes.find((c) => norm(c.label || c.id) === 'nom'),
    prenom: colPrenom(doc),
    email: a?.colonnes.find((c) => /mail|courriel/.test(norm(c.label || c.id))),
    sport: colRefSport(doc),
    paye: colPaye(doc),
    date: a?.colonnes.find((c) => /^Date/.test(c.typeBase)),
  };
}
const dans = (f: Formulaire, c?: Colonne) => !!c && f.champs.some((x) => x.colonne === c.id);
const libelle = (c?: Colonne) => (c ? c.label || c.id : '?');
const formulaire = (doc: InspectionDoc) => {
  const c = colonnes(doc);
  const score = (f: Formulaire) => [c.nom, c.prenom, c.email, c.sport].filter((x) => dans(f, x)).length;
  return formulairesDe(doc, adherents(doc)).sort((a, b) => score(b) - score(a))[0];
};
const impayes = (doc: InspectionDoc) => vuesFiltreesPaiement(doc, false);
const regleRouge = (doc: InspectionDoc) => { const r = regleSuitPaiement(doc, false); return r && couleursStyle(r.style).some(estRouge) ? r : undefined; };

export default {
  id: 'tp4-tableau-de-bord-club',
  type: 'a-vous',
  depart: 'p4-tp',
  criteres: [
    {
      id: 'impayes',
      lien: '1-la-page-impayes',
      verifier: ({ doc }) => {
        if (impayes(doc).length) return ok();
        const vs = vuesDe(doc, adherents(doc));
        if (doc.filtresNonEnregistres().some((f) => vs.some((v) => v.ref === f.vue))) return ko('non-enregistre');
        return vuesFiltreesPaiement(doc, true).length ? ko('inverse') : ko();
      },
    },
    {
      id: 'impayes-tri',
      lien: '1-la-page-impayes',
      verifier: ({ doc }) => {
        const v = impayes(doc);
        if (!v.length) return ko('pas-de-page');
        return v.some((x) => sensTri(x, colReste(doc)) === 'desc') ? ok() : ko();
      },
    },
    {
      id: 'maitre-detail',
      lien: '2-la-page-sports',
      verifier: ({ doc }) => (vueAdherentsLiee(doc) ? ok() : ko()),
    },
    {
      id: 'recap',
      lien: '3-le-tableau-de-bord',
      verifier: ({ doc }) => {
        const t = recapPrincipal(doc);
        if (!t) return ko();
        if (!colInscrits(doc, t)) return ko('inscrits');
        return colDu(doc, t) ? ok() : ko('du');
      },
    },
    {
      id: 'graphique',
      lien: '3-le-tableau-de-bord',
      verifier: ({ doc }) => (graphiquesParSport(doc).length ? ok() : ko()),
    },
    {
      id: 'rouge',
      lien: '4-les-impayes-en-rouge',
      verifier: ({ doc }) => {
        if (regleRouge(doc)) return ok();
        if (regleSuitPaiement(doc, false)) return ko('couleur');
        return reglesAdherents(doc).length ? ko('condition') : ko();
      },
    },
    {
      id: 'formulaire',
      lien: '5-le-formulaire-d-inscription',
      verifier: ({ doc }) => {
        const f = formulaire(doc), c = colonnes(doc);
        if (!f) return ko();
        const manque = [c.nom, c.prenom, c.email, c.sport].filter((x) => !dans(f, x));
        if (manque.length) return ko('champs', { manque: manque.map(libelle).join(', ') });
        if (dans(f, c.paye)) return ko('paye');
        if (!f.champs.some((x) => x.colonne === c.sport?.id && x.obligatoire)) return ko('sport');
        return textesFormulaire(f).titre ? ok() : ko('titre');
      },
    },
    {
      id: 'vie-du-club',
      lien: '1-la-page-impayes',
      // Paul pays, Zoé signs up without paying.
      mutation: ({ doc }) => [[...cocherPaye(doc, 'Paul', true), nouvelAdherent(doc, { nom: 'Lambert', prenom: 'Zoé', sport: 'Judo', paye: false })]],
      verifier: ({ doc }) => {
        if (!impayes(doc).length) return ko('impayes');
        const t = recapPrincipal(doc);
        if (!t || !colInscrits(doc, t) || !colDu(doc, t)) return ko('recap');
        const zoe = dernierAdherent(doc);
        if (!regleRouge(doc)?.vraiPour.includes(zoe.id)) return ko('rouge');
        return ok();
      },
    },
    {
      id: 'inscription',
      lien: '5-le-formulaire-d-inscription',
      // A person sends the form: only its fields are filled.
      mutation: ({ doc }) => {
        const f = formulaire(doc)!, c = colonnes(doc), a = adherents(doc)!, s = sports(doc)!;
        const judo = doc.lignes(s.id).find((r) => norm(r[s.colonnes[0].id]) === 'judo')?.id ?? 1;
        const champs: Record<string, any> = {};
        for (const [col, v] of [[c.nom, 'Lambert'], [c.prenom, 'Zoé'], [c.email, 'zoe.lambert@exemple.fr'], [c.sport, judo]] as [Colonne | undefined, any][]) {
          if (col && dans(f, col)) champs[col.id] = v;
        }
        return [[['AddRecord', a.id, null, champs]]];
      },
      verifier: ({ doc }) => {
        const z = dernierAdherent(doc), c = colonnes(doc), a = adherents(doc)!;
        if (!formulaire(doc) || z?.prenom !== 'Zoé') return ko('pas-de-formulaire');
        if (!impayes(doc).some((v) => doc.lignesVisibles(v).some((r) => r.id === z.id))) return ko('defaut');
        const d = c.date ? doc.valeur(a.id, z.id, c.date.id) : null;
        return typeof d === 'number' && Math.abs(d - aujourdhui()) <= 86400 * 1.01 ? ok() : ko('date');
      },
    },
  ],
  erreurs: [
    {
      id: 'filtre-inverse',
      detecter: ({ doc }) => !impayes(doc).length && vuesFiltreesPaiement(doc, true).length > 0,
      simuler: (doc) => impayes(doc)[0].filtres.map((f) => ['UpdateRecord', '_grist_Filters', f.ref, { filter: JSON.stringify({ included: [true] }) }]),
    },
    {
      id: 'graphique-adherents',
      detecter: ({ doc }) => !graphiquesParSport(doc).length && doc.vues().some((v) => v.type === 'graphique' && v.table === adherents(doc)?.id),
      simuler: (doc) => {
        const g = graphiquesParSport(doc)[0];
        return [['RemoveViewSection', g.ref], ...ajouterVue(doc, adherents(doc)!.id, g.page, 'chart')];
      },
    },
    {
      id: 'paye-dans-formulaire',
      detecter: ({ doc }) => { const f = formulaire(doc); return !!f && dans(f, colonnes(doc).paye); },
      simuler: (doc) => {
        const f = formulaire(doc)!;
        return [['RemoveViewSection', f.vue.ref], ...nouvellePage(doc, adherents(doc)!.id, 'form')];
      },
    },
  ],
  solution: [
    { id: 'page-impayes', actions: (doc) => nouvellePage(doc, adherents(doc)!.id) },
    {
      id: 'filtre-impayes',
      actions: (doc) => {
        const v = vueNeuve(doc, adherents(doc)!.id);
        return [renommerPage(v.page, 'Impayés'), filtreEpingle(v, colPaye(doc)!.ref, { excluded: [true] }), trier(v, [-colReste(doc)!.ref])];
      },
    },
    { id: 'page-sports', actions: (doc) => nouvellePage(doc, sports(doc)!.id) },
    {
      id: 'adherents-du-sport',
      actions: (doc) => { const s = vueNeuve(doc, sports(doc)!.id); return [renommerPage(s.page, 'Sports et adhérents'), ...ajouterVue(doc, adherents(doc)!.id, s.page)]; },
    },
    {
      id: 'lier',
      actions: (doc) => {
        const a = vueNeuve(doc, adherents(doc)!.id);
        const s = vuesDe(doc, sports(doc)).find((v) => v.page === a.page)!;
        return [lier(a, s, refsVersSports(doc)[0].ref)];
      },
    },
    { id: 'recap', actions: (doc) => nouvellePage(doc, adherents(doc)!.id, 'record', [colRefSport(doc)!.ref]) },
    {
      id: 'graphique',
      actions: (doc) => {
        const p = vueNeuve(doc, recapsAffichees(doc)[0].id).page;
        return [renommerPage(p, 'Tableau de bord'), ...ajouterVue(doc, adherents(doc)!.id, p, 'chart', [colRefSport(doc)!.ref])];
      },
    },
    { id: 'style-ligne', actions: (doc) => [['AddEmptyRule', adherents(doc)!.id, null, null]] },
    {
      id: 'rouge',
      actions: (doc) => {
        const r = reglesAdherents(doc).find((x) => x.portee === 'ligne' && !x.formule)!;
        return [
          ['UpdateRecord', '_grist_Tables_column', r.helper, { formula: `not $${colPaye(doc)!.id}` }],
          ['UpdateRecord', '_grist_Views_section', r.vue, { options: JSON.stringify({ rulesOptions: [{ fillColor: '#FECBCC' }] }) }],
        ];
      },
    },
    { id: 'formulaire', actions: (doc) => nouvellePage(doc, adherents(doc)!.id, 'form') },
    {
      id: 'champs-formulaire',
      actions: (doc) => {
        const c = colonnes(doc), f = formulaire(doc)!;
        return [
          renommerPage(f.vue.page, 'Inscription'),
          ...configurerFormulaire(doc, f.vue, {
            titre: 'Inscription au Relais Sportif', description: 'Bienvenue ! Remplissez ce formulaire pour vous inscrire.',
            champs: [c.nom!.id, c.prenom!.id, c.email!.id, c.sport!.id], obligatoires: [c.nom!.id, c.prenom!.id, c.sport!.id],
          }),
        ];
      },
    },
  ],
  tests: {
    // "Typed by hand": frozen figures (Reste à payer typed), no default date, the unpaid listed by name.
    enDur: (doc) => {
      const a = adherents(doc)!, d = colonnes(doc).date;
      return [
        ...(d ? [['ModifyColumn', a.id, d.id, { formula: '' }]] : []),
        ...a.colonnes.filter((c) => c.estFormule).map((c) => ['ModifyColumn', a.id, c.id, { isFormula: false, formula: '' }]),
        ['UpdateRecord', '_grist_Tables_column', regleRouge(doc)!.helper, { formula: `$id in [${membresP4(doc).filter((m) => !m.paye).map((m) => m.id).join(', ')}]` }],
      ];
    },
  },
} satisfies ExerciceCode;
