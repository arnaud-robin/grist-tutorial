// Chapter 4.5: an anonymous feedback form on the Avis table. The table has
// an « Adhérent » column (for feedback given in person): it must not be in
// the form. A submission is simulated: it must arrive dated, with no member.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Formulaire, Colonne } from '@fg/grist/inspection';
import { ok, ko, aujourdhui } from '@fg/exercices/tolerant';
import { avis, colAvis, adherents, formulairesDe, textesFormulaire, nouvellePage, renommerPage, vueNeuve, configurerFormulaire } from '@etats/partie-4';

const libelle = (c?: Colonne) => (c ? c.label || c.id : '?');
const dans = (f: Formulaire, c?: Colonne) => !!c && f.champs.some((x) => x.colonne === c.id);
const formulaire = (doc: InspectionDoc) => {
  const voulus = [colAvis(doc, 'sport'), colAvis(doc, 'note'), colAvis(doc, 'commentaire')];
  return formulairesDe(doc, avis(doc)).sort((a, b) => voulus.filter((c) => dans(b, c)).length - voulus.filter((c) => dans(a, c)).length)[0];
};

export default {
  id: 'formulaire-avis-anonyme',
  type: 'a-vous',
  depart: 'p4-avis',
  criteres: [
    {
      id: 'formulaire',
      lien: 'creer-un-formulaire',
      verifier: ({ doc }) => {
        if (formulaire(doc)) return ok();
        const autre = doc.formulaires()[0];
        return autre ? ko('autre-table', { table: autre.vue.table }) : ko();
      },
    },
    {
      id: 'champs',
      lien: 'choisir-les-champs',
      verifier: ({ doc }) => {
        const f = formulaire(doc);
        if (!f) return ko('pas-de-formulaire');
        const m = [colAvis(doc, 'sport'), colAvis(doc, 'note'), colAvis(doc, 'commentaire')].filter((c) => !dans(f, c));
        return m.length ? ko('defaut', { manque: m.map(libelle).join(', ') }) : ok();
      },
    },
    {
      id: 'anonyme',
      lien: 'choisir-les-champs',
      verifier: ({ doc }) => {
        const f = formulaire(doc);
        if (!f) return ko('pas-de-formulaire');
        return dans(f, colAvis(doc, 'adherent')) ? ko() : ok();
      },
    },
    {
      id: 'note-obligatoire',
      lien: 'choisir-les-champs',
      verifier: ({ doc }) => {
        const f = formulaire(doc), n = colAvis(doc, 'note');
        if (!f) return ko('pas-de-formulaire');
        return f.champs.some((x) => x.colonne === n?.id && x.obligatoire) ? ok() : ko();
      },
    },
    {
      id: 'titre',
      lien: 'titre-et-description',
      verifier: ({ doc }) => {
        const f = formulaire(doc);
        if (!f) return ko('pas-de-formulaire');
        return textesFormulaire(f).titre ? ok() : ko();
      },
    },
    {
      id: 'soumission',
      lien: 'les-valeurs-par-defaut',
      // Someone answers: sport, note and comment only (what an anonymous form can send).
      mutation: ({ doc }) => {
        const t = avis(doc)!, f = formulaire(doc)!;
        const champs: Record<string, any> = {};
        const s = colAvis(doc, 'sport'), n = colAvis(doc, 'note'), c = colAvis(doc, 'commentaire');
        if (dans(f, s)) champs[s!.id] = 4;
        if (dans(f, n)) champs[n!.id] = 5;
        if (dans(f, c)) champs[c!.id] = 'Très bon cours, merci !';
        return [[['AddRecord', t.id, null, champs]]];
      },
      verifier: ({ doc }) => {
        const t = avis(doc);
        if (!t || !formulaire(doc)) return ko('pas-de-formulaire');
        const r = doc.lignes(t.id).reduce((x, y) => (y.id > x.id ? y : x));
        const d = colAvis(doc, 'date'), a = colAvis(doc, 'adherent');
        if (a && r[a.id]) return ko('adherent');
        if (d && (typeof r[d.id] !== 'number' || Math.abs(r[d.id] - aujourdhui()) > 86400 * 1.01)) return ko('date');
        return ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'formulaire-adherents',
      detecter: ({ doc }) => !formulaire(doc) && formulairesDe(doc, adherents(doc)).length > 0,
      simuler: (doc) => nouvellePage(doc, adherents(doc)!.id, 'form'),
      depuisDepart: true,
    },
    {
      id: 'adherent-dans-formulaire',
      detecter: ({ doc }) => { const f = formulaire(doc); return !!f && dans(f, colAvis(doc, 'adherent')); },
      simuler: (doc) => nouvellePage(doc, avis(doc)!.id, 'form'),
      depuisDepart: true,
    },
    {
      id: 'note-facultative',
      detecter: ({ doc }) => { const f = formulaire(doc), n = colAvis(doc, 'note'); return !!f && dans(f, n) && !f.champs.some((x) => x.colonne === n?.id && x.obligatoire); },
      simuler: (doc) => {
        const n = colAvis(doc, 'note')!;
        return [['ModifyColumn', avis(doc)!.id, n.id, { widgetOptions: JSON.stringify({ ...n.options, formRequired: false }) }]];
      },
    },
  ],
  solution: [
    { id: 'nouvelle-page', cible: 'bouton-nouveau', actions: (doc) => nouvellePage(doc, avis(doc)!.id, 'form') },
    { id: 'renommer', cible: 'liste-pages', actions: (doc) => [renommerPage(vueNeuve(doc, avis(doc)!.id).page, 'Donner son avis')] },
    {
      id: 'champs',
      cible: 'champ-formulaire:Adhérent',
      actions: (doc) => configurerFormulaire(doc, formulaire(doc)!.vue, {
        titre: 'Votre avis sur le Relais Sportif',
        description: 'Ce formulaire est anonyme : nous ne demandons pas votre nom.',
        champs: [colAvis(doc, 'sport')!.id, colAvis(doc, 'note')!.id, colAvis(doc, 'commentaire')!.id],
        obligatoires: [colAvis(doc, 'note')!.id],
      }),
    },
  ],
  tests: {
    // "Typed by hand": no default date in the table, the dates of the past answers were typed.
    enDur: (doc) => [['ModifyColumn', avis(doc)!.id, colAvis(doc, 'date')!.id, { formula: '' }]],
  },
} satisfies ExerciceCode;
