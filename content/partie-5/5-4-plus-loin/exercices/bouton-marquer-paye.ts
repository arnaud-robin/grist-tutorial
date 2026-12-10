// Chapter 5.4: a « Marquer payé » button. A formula column describes the
// button of each member (a dict: button, description, actions); the gallery's
// « Bouton d'action » widget shows the button of the selected member, with
// full access to apply its actions. The mutation adds a new member: her
// button must mark *her* as paid (the formula uses $id, not a row number).
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Vue } from '@fg/grist/inspection';
import { ok, ko, egal } from '@fg/exercices/tolerant';
import { vueNeuve, lier } from '@etats/partie-4';
import { adherents, colPrenom } from '@etats/relais-sportif';
import { colReglement } from '@etats/partie-5';
import {
  personnalisees, toutesPersonnalisees, estWidget, ajouterPersonnalisee, reglerPersonnalisee, boutons, boutonComplet,
  colonnesBouton, marquePaye, FORMULE_BOUTON, type Personnalisee,
} from '@etats/partie-5-vues';

const ZOE = 'Zoé';
const widgetsBouton = (doc: InspectionDoc) => personnalisees(doc, adherents(doc)).filter((p) => estWidget(p, 'bouton'));
/** The members' table widgets of a page. */
const tablesSurPage = (doc: InspectionDoc, page: number) => doc.vues().filter((v) => v.table === adherents(doc)?.id && v.type === 'table' && v.page === page);
const suitLaTable = (doc: InspectionDoc, v: Vue) => !!v.liaison && tablesSurPage(doc, v.page).some((t) => t.ref === v.liaison!.source) && !v.liaison.colonneCible;
const colonneMappee = (doc: InspectionDoc, p: Personnalisee) => colonnesBouton(doc).some((c) => c.id === p.colonnes.ActionButton);
const scoreBouton = (doc: InspectionDoc, p: Personnalisee) => (p.acces === 'full' ? 4 : 0) + (colonneMappee(doc, p) ? 2 : 0) + (suitLaTable(doc, p.vue) ? 1 : 0);
/** The button widget closest to done. */
const widgetBouton = (doc: InspectionDoc) => [...widgetsBouton(doc)].sort((a, b) => scoreBouton(doc, b) - scoreBouton(doc, a))[0];
/** A members' column whose values are buttons typed as text (not a formula). */
const boutonsEnTexte = (doc: InspectionDoc) => {
  const a = adherents(doc);
  return a?.colonnes.find((c) => !c.estFormule && doc.lignes(a.id).some((r) => typeof r[c.id] === 'string' && /["']button["']/.test(r[c.id])));
};
/** Rows whose button changes another row (a row number instead of $id). */
const ligneEnDur = (doc: InspectionDoc) => {
  const a = adherents(doc);
  const col = colonnesBouton(doc)[0];
  if (!a || !col) return undefined;
  return doc.lignes(a.id).find((r) => boutons(r[col.id]).some((b) => Array.isArray(b.actions)
    && b.actions.some((x: any) => Array.isArray(x) && x[0] === 'UpdateRecord' && Number(x[2]) !== r.id)));
};
const ligneZoe = (doc: InspectionDoc) => {
  const a = adherents(doc), p = colPrenom(doc);
  return a && p ? doc.lignes(a.id).find((r) => egal(r[p.id], ZOE)) : undefined;
};
const pageAdherents = (doc: InspectionDoc) => doc.vues().find((v) => v.table === adherents(doc)?.id && v.type === 'table')!.page;
const reglerBouton = (doc: InspectionDoc, v: Vue, acces: string, colonne?: string) => reglerPersonnalisee(doc, v, 'bouton', acces, { ActionButton: colonne });

export default {
  id: 'bouton-marquer-paye',
  type: 'a-vous',
  depart: { id: 'p5-vues-adherents', base: 'p5-vues', page: 'Adherents' },
  criteres: [
    {
      id: 'colonne-bouton',
      lien: 'un-bouton-d-action',
      verifier: ({ doc }) => {
        const a = adherents(doc);
        if (!a) return ko();
        const col = colonnesBouton(doc).find((c) => doc.lignes(a.id).every((r) => boutons(r[c.id]).some(boutonComplet)));
        if (col) return ok();
        const incomplet = colonnesBouton(doc)[0];
        if (incomplet) return ko('incomplet', { colonne: incomplet.label });
        if (boutonsEnTexte(doc)) return ko('texte', { colonne: boutonsEnTexte(doc)!.label });
        return ko();
      },
    },
    {
      id: 'marque-paye',
      lien: 'un-bouton-d-action',
      // A new member who has not paid: her button must mark her as paid.
      mutation: ({ doc }) => {
        const a = adherents(doc), p = colPrenom(doc), r = colReglement(doc);
        if (!a || !p || !r) return [];
        return [[['AddRecord', a.id, null, { [p.id]: ZOE, [r.id]: 'En attente' }]]];
      },
      verifier: ({ doc }) => {
        const z = ligneZoe(doc), r = colReglement(doc), col = colonnesBouton(doc)[0];
        if (!z || !r) return ko('mutation');
        if (!col) return ko('pas-de-bouton');
        const actions = boutons(z[col.id]).flatMap((b) => (Array.isArray(b.actions) ? b.actions : []));
        if (marquePaye(doc, actions, z.id, r.id)) return ok();
        const maj = actions.find((x: any) => Array.isArray(x) && x[0] === 'UpdateRecord');
        if (!maj) return ko();
        if (!egal(maj[1], adherents(doc)!.id)) return ko('table', { table: String(maj[1]), attendu: adherents(doc)!.id });
        if (Number(maj[2]) !== z.id) return ko('autre-ligne', { ligne: String(maj[2]) });
        if (!maj[3] || typeof maj[3] !== 'object' || !(r.id in maj[3])) return ko('colonne', { colonne: r.id });
        return ko('valeur');
      },
    },
    {
      id: 'widget',
      lien: 'un-bouton-d-action',
      verifier: ({ doc }) => {
        if (widgetsBouton(doc).length) return ok();
        const autre = personnalisees(doc, adherents(doc)).find((p) => p.widget);
        if (autre) return ko('autre-widget', { widget: autre.nom });
        const ailleurs = toutesPersonnalisees(doc).find((p) => estWidget(p, 'bouton'));
        return ailleurs ? ko('autre-table', { table: ailleurs.vue.table }) : ko();
      },
    },
    {
      id: 'reglage',
      lien: 'l-acces-aux-donnees',
      verifier: ({ doc }) => {
        const w = widgetBouton(doc);
        if (!w) return ko('absent');
        if (w.acces !== 'full') return ko('acces');
        return colonneMappee(doc, w) ? ok() : ko('colonne');
      },
    },
    {
      id: 'suit-selection',
      lien: 'un-bouton-d-action',
      verifier: ({ doc }) => {
        const w = widgetBouton(doc);
        if (!w) return ko('absent');
        if (!tablesSurPage(doc, w.vue.page).length) return ko('autre-page', { page: w.vue.pageNom });
        return suitLaTable(doc, w.vue) ? ok() : ko();
      },
    },
  ],
  erreurs: [
    {
      id: 'pas-une-formule',
      detecter: ({ doc }) => !colonnesBouton(doc).length && !!boutonsEnTexte(doc),
      simuler: (doc) => [['AddColumn', adherents(doc)!.id, 'Action', { type: 'Text', isFormula: false }],
        ['BulkUpdateRecord', adherents(doc)!.id, doc.lignes(adherents(doc)!.id).map((r) => r.id), { Action: doc.lignes(adherents(doc)!.id).map(() => FORMULE_BOUTON) }]],
      depuisDepart: true,
    },
    {
      id: 'ligne-en-dur',
      detecter: ({ doc }) => !!ligneEnDur(doc),
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, colonnesBouton(doc)[0].id, { formula: FORMULE_BOUTON.replace('$id', '1') }]],
    },
    {
      id: 'acces-lecture',
      detecter: ({ doc }) => widgetsBouton(doc).length > 0 && widgetsBouton(doc).every((p) => p.acces === 'read table'),
      simuler: (doc) => [reglerBouton(doc, widgetBouton(doc).vue, 'read table', colonnesBouton(doc)[0].id)],
    },
  ],
  solution: [
    {
      id: 'colonne',
      cible: 'ajout-colonne',
      actions: (doc) => [['AddColumn', adherents(doc)!.id, 'Action', { type: 'Any', isFormula: true, formula: FORMULE_BOUTON }]],
      fait: (doc) => colonnesBouton(doc).length > 0,
    },
    {
      id: 'ajouter',
      cible: 'bouton-nouveau',
      actions: (doc) => ajouterPersonnalisee(doc, adherents(doc)!.id, pageAdherents(doc)),
      fait: (doc) => personnalisees(doc, adherents(doc)).length > 0,
    },
    {
      id: 'choisir-bouton',
      actions: (doc) => [reglerBouton(doc, vueNeuve(doc, adherents(doc)!.id), 'none')],
      fait: (doc) => widgetsBouton(doc).length > 0,
    },
    {
      id: 'reglages',
      cible: 'panneau-creation',
      actions: (doc) => [reglerBouton(doc, widgetBouton(doc).vue, 'full', colonnesBouton(doc)[0].id)],
      fait: (doc) => !!widgetBouton(doc) && widgetBouton(doc).acces === 'full' && colonneMappee(doc, widgetBouton(doc)),
    },
    {
      id: 'selectionne-par',
      cible: 'selection-par',
      actions: (doc) => {
        const w = widgetBouton(doc).vue;
        return [lier(w, tablesSurPage(doc, w.page)[0])];
      },
      fait: (doc) => !!widgetBouton(doc) && suitLaTable(doc, widgetBouton(doc).vue),
    },
  ],
  tests: {
    // The formula names the table and the payment column in quotes: renaming
    // them would break the button. The variant renames the button's column.
    variante: (doc) => [['RenameColumn', adherents(doc)!.id, colonnesBouton(doc)[0].id, 'Bouton_paiement']],
  },
} satisfies ExerciceCode;
