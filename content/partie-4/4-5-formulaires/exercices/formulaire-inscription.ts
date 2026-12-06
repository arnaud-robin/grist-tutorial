// Chapter 4.5: the sign-up form. grist-static cannot publish a form
// (prototype P1): the configuration is checked (fields, required fields,
// title and description), then a submission is simulated, the way the
// published form would add the row: only the form's fields are filled, the
// document gives the rest (Payé unticked, today's date).
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Formulaire, Colonne } from '@fg/grist/inspection';
import { ok, ko, norm, egal, aujourdhui } from '@fg/exercices/tolerant';
import {
  adherents, sports, colPaye, colPrenom, colRefSport, formulairesDe, textesFormulaire, nouvellePage, renommerPage, vueNeuve,
  configurerFormulaire, vuesFiltreesPaiement, membresP4, dernierAdherent, chiffresSport,
} from '@etats/partie-4';

/** The members' columns a sign-up needs, by role. */
function colonnes(doc: InspectionDoc) {
  const a = adherents(doc);
  const nom = a?.colonnes.find((c) => norm(c.label || c.id) === 'nom');
  const email = a?.colonnes.find((c) => /mail|courriel/.test(norm(c.label || c.id)));
  const date = a?.colonnes.find((c) => /^Date/.test(c.typeBase));
  return { nom, prenom: colPrenom(doc), email, sport: colRefSport(doc), paye: colPaye(doc), date };
}
const libelle = (c?: Colonne) => (c ? c.label || c.id : '?');
const dans = (f: Formulaire, c?: Colonne) => !!c && f.champs.some((x) => x.colonne === c.id);
const obligatoire = (f: Formulaire, c?: Colonne) => !!c && f.champs.some((x) => x.colonne === c.id && x.obligatoire);

/** The form to check: on the members, the most complete one. */
function formulaire(doc: InspectionDoc): Formulaire | undefined {
  const c = colonnes(doc);
  const score = (f: Formulaire) => [c.nom, c.prenom, c.email, c.sport].filter((x) => dans(f, x)).length;
  return formulairesDe(doc, adherents(doc)).sort((a, b) => score(b) - score(a))[0];
}
const manquants = (doc: InspectionDoc, f: Formulaire) => { const c = colonnes(doc); return [c.nom, c.prenom, c.email, c.sport].filter((x) => !dans(f, x)); };
const tresorerie = (doc: InspectionDoc, f: Formulaire) => { const c = colonnes(doc); return [c.paye, c.date].filter((x) => dans(f, x)); };
const facultatifs = (doc: InspectionDoc, f: Formulaire) => { const c = colonnes(doc); return [c.nom, c.prenom, c.sport].filter((x) => !obligatoire(f, x)); };

/** What the other judokas owe (to isolate the new member's tariff). */
function autresDus(doc: InspectionDoc, sauf: number) {
  const a = adherents(doc)!, s = sports(doc)!, ref = colRefSport(doc)!;
  const judo = doc.lignes(s.id).find((r) => norm(r[s.colonnes[0].id]) === 'judo');
  const tarif = s.colonnes.find((c) => /tarif/.test(norm(c.label || c.id))) ?? s.colonnes[1];
  return membresP4(doc).filter((m) => m.id !== sauf && !m.paye && doc.valeur(a.id, m.id, ref.id) === judo?.id).length * (Number(judo?.[tarif.id]) || 0);
}

/** A person fills in the form: only its fields are sent. */
function soumission(doc: InspectionDoc): any[] {
  const f = formulaire(doc)!, c = colonnes(doc), a = adherents(doc)!, s = sports(doc)!;
  const valeurs: [Colonne | undefined, any][] = [
    [c.nom, 'Lambert'], [c.prenom, 'Zoé'], [c.email, 'zoe.lambert@exemple.fr'],
    [c.sport, doc.lignes(s.id).find((r) => norm(r[s.colonnes[0].id]) === 'judo')?.id ?? 1],
  ];
  const champs: Record<string, any> = {};
  for (const [col, v] of valeurs) if (col && dans(f, col)) champs[col.id] = v;
  return ['AddRecord', a.id, null, champs];
}

export default {
  id: 'formulaire-inscription',
  type: 'pas-a-pas',
  depart: 'p4-inscriptions',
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
        const m = manquants(doc, f);
        return m.length ? ko('defaut', { manque: m.map(libelle).join(', ') }) : ok();
      },
    },
    {
      id: 'sans-tresorerie',
      lien: 'choisir-les-champs',
      verifier: ({ doc }) => {
        const f = formulaire(doc);
        if (!f) return ko('pas-de-formulaire');
        const t = tresorerie(doc, f);
        return t.length ? ko('defaut', { champs: t.map(libelle).join(', ') }) : ok();
      },
    },
    {
      id: 'obligatoires',
      lien: 'choisir-les-champs',
      verifier: ({ doc }) => {
        const f = formulaire(doc);
        if (!f) return ko('pas-de-formulaire');
        const m = facultatifs(doc, f);
        return m.length ? ko('defaut', { manque: m.map(libelle).join(', ') }) : ok();
      },
    },
    {
      id: 'titre',
      lien: 'titre-et-description',
      verifier: ({ doc }) => {
        const f = formulaire(doc);
        if (!f) return ko('pas-de-formulaire');
        const t = textesFormulaire(f);
        if (!t.titre) return ko();
        return t.autres.length ? ok() : ko('description');
      },
    },
    {
      id: 'soumission',
      lien: 'les-valeurs-par-defaut',
      mutation: ({ doc }) => [[soumission(doc)]],
      verifier: ({ doc }) => {
        const z = dernierAdherent(doc), c = colonnes(doc), a = adherents(doc)!;
        if (!z || z.prenom !== 'Zoé') return ko('pas-de-formulaire');
        if (!vuesFiltreesPaiement(doc, false).some((v) => doc.lignesVisibles(v).some((r) => r.id === z.id))) return ko('defaut');
        const d = c.date ? doc.valeur(a.id, z.id, c.date.id) : null;
        if (typeof d !== 'number' || Math.abs(d - aujourdhui()) > 86400 * 1.01) return ko('date');
        // Reste à payer: the judo tariff (she has not paid yet).
        const reste = a.colonnes.find((x) => /reste/.test(norm(x.label || x.id)));
        if (reste && !egal(doc.valeur(a.id, z.id, reste.id), chiffresSport(doc, 'Judo').du - autresDus(doc, z.id))) return ko('reste');
        return ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'formulaire-sports',
      detecter: ({ doc }) => !formulaire(doc) && doc.formulaires().length > 0,
      simuler: (doc) => nouvellePage(doc, sports(doc)!.id, 'form'),
      depuisDepart: true,
    },
    {
      id: 'paye-dans-formulaire',
      detecter: ({ doc }) => { const f = formulaire(doc); return !!f && dans(f, colonnes(doc).paye); },
      simuler: (doc) => nouvellePage(doc, adherents(doc)!.id, 'form'),
      depuisDepart: true,
    },
    {
      id: 'sport-facultatif',
      detecter: ({ doc }) => { const f = formulaire(doc); return !!f && dans(f, colonnes(doc).sport) && !obligatoire(f, colonnes(doc).sport); },
      simuler: (doc) => {
        const s = colonnes(doc).sport!;
        return [['ModifyColumn', adherents(doc)!.id, s.id, { widgetOptions: JSON.stringify({ ...s.options, formRequired: false }) }]];
      },
    },
    {
      id: 'titre-par-defaut',
      detecter: ({ doc }) => { const f = formulaire(doc); return !!f && !textesFormulaire(f).titre; },
      simuler: (doc) => {
        const f = formulaire(doc)!;
        const c = colonnes(doc);
        return configurerFormulaire(doc, f.vue, { titre: '**Titre du formulaire**', description: 'Votre description se place ici.', champs: [c.nom!.id, c.prenom!.id, c.email!.id, c.sport!.id], obligatoires: [] });
      },
    },
  ],
  solution: [
    { id: 'nouvelle-page', cible: 'bouton-nouveau', actions: (doc) => nouvellePage(doc, adherents(doc)!.id, 'form') },
    { id: 'renommer', cible: 'liste-pages', actions: (doc) => [renommerPage(vueNeuve(doc, adherents(doc)!.id).page, 'Inscription')] },
    {
      id: 'champs',
      cible: 'champ-formulaire:Payé',
      actions: (doc) => {
        const c = colonnes(doc);
        return configurerFormulaire(doc, formulaire(doc)!.vue, {
          titre: 'Inscription au Relais Sportif',
          description: "Remplissez ce formulaire pour vous inscrire. Le trésorier vous contactera pour le paiement.",
          champs: [c.nom!.id, c.prenom!.id, c.email!.id, c.sport!.id],
          obligatoires: [c.nom!.id, c.prenom!.id, c.sport!.id],
        });
      },
    },
  ],
  tests: {
    // "Typed by hand": no default values in the document (the dates were typed, Reste à payer frozen).
    enDur: (doc) => {
      const a = adherents(doc)!, d = colonnes(doc).date;
      return [
        ...(d ? [['ModifyColumn', a.id, d.id, { formula: '' }]] : []),
        ...a.colonnes.filter((c) => c.estFormule).map((c) => ['ModifyColumn', a.id, c.id, { isFormula: false, formula: '' }]),
      ];
    },
  },
} satisfies ExerciceCode;
