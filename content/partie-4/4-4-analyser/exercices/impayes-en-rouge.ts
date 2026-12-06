// Chapter 4.4: the unpaid members in red, with a conditional style rule
// (on rows, a column or a field). Checked on the rows the rule is true for,
// then by a mutation: Paul pays, a new member has not paid.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko } from '@fg/exercices/tolerant';
import {
  adherents, colPaye, colReste, reglesAdherents, regleSuitPaiement, estRouge, couleursStyle, membresP4, cocherPaye, nouvelAdherent, dernierAdherent,
} from '@etats/partie-4';

const regle = (doc: InspectionDoc) => regleSuitPaiement(doc, false);
const rougeFixe = (doc: InspectionDoc) => !!adherents(doc)?.colonnes.some((c) => couleursStyle(c.options).some(estRouge));

export default {
  id: 'impayes-en-rouge',
  type: 'a-vous',
  depart: 'p4-club',
  criteres: [
    {
      id: 'regle',
      lien: 'la-mise-en-forme-conditionnelle',
      verifier: ({ doc }) => (reglesAdherents(doc).some((r) => r.formule.trim()) ? ok() : ko()),
    },
    {
      id: 'bons-adherents',
      lien: 'la-mise-en-forme-conditionnelle',
      verifier: ({ doc }) => {
        const rs = reglesAdherents(doc).filter((r) => r.formule.trim());
        if (!rs.length) return ko('pas-de-regle');
        if (regle(doc)) return ok();
        if (regleSuitPaiement(doc, true)) return ko('inverse');
        const m = membresP4(doc);
        const n = Math.max(...rs.map((r) => r.vraiPour.length));
        return ko('defaut', { n, total: m.filter((x) => !x.paye).length });
      },
    },
    {
      id: 'rouge',
      lien: 'la-mise-en-forme-conditionnelle',
      verifier: ({ doc }) => {
        const r = regle(doc);
        if (!r) return ko('pas-de-regle');
        const c = couleursStyle(r.style);
        if (c.some(estRouge)) return ok();
        return c.length ? ko('defaut', { couleur: c.join(', ') }) : ko('aucune');
      },
    },
    {
      id: 'suit-paiements',
      lien: 'la-mise-en-forme-conditionnelle',
      mutation: ({ doc }) => [[...cocherPaye(doc, 'Paul', true), nouvelAdherent(doc, { nom: 'Lambert', prenom: 'Zoé', sport: 'Judo', paye: false })]],
      verifier: ({ doc }) => {
        const rs = reglesAdherents(doc).filter((r) => couleursStyle(r.style).some(estRouge));
        if (!rs.length) return ko('pas-de-regle');
        const zoe = dernierAdherent(doc), paul = membresP4(doc).find((m) => m.prenom === 'Paul');
        if (!rs.some((r) => r.vraiPour.includes(zoe.id))) return ko('nouvelle');
        if (paul && rs.some((r) => r.vraiPour.includes(paul.id))) return ko('defaut');
        return ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'rouge-sans-condition',
      detecter: ({ doc }) => !regle(doc) && rougeFixe(doc),
      simuler: (doc) => {
        const c = colReste(doc)!;
        return [['ModifyColumn', adherents(doc)!.id, c.id, { widgetOptions: JSON.stringify({ ...c.options, textColor: '#E00A17' }) }]];
      },
      depuisDepart: true,
    },
    {
      id: 'regle-inverse',
      detecter: ({ doc }) => !regle(doc) && !!regleSuitPaiement(doc, true),
      simuler: (doc) => [['UpdateRecord', '_grist_Tables_column', regle(doc)!.helper, { formula: `$${colPaye(doc)!.id}` }]],
    },
    {
      id: 'pas-rouge',
      detecter: ({ doc }) => { const r = regle(doc); return !!r && !couleursStyle(r.style).some(estRouge); },
      simuler: (doc) => [['UpdateRecord', '_grist_Views_section', regle(doc)!.vue, { options: JSON.stringify({ rulesOptions: [{ fillColor: '#98FD90' }] }) }]],
    },
  ],
  solution: [
    { id: 'ouvrir-panneau', cible: 'ouvrir-panneau-creation' },
    { id: 'style-ligne', cible: 'style-conditionnel', actions: (doc) => [['AddEmptyRule', adherents(doc)!.id, null, null]] },
    {
      id: 'condition',
      cible: 'regle-style',
      actions: (doc) => {
        const r = reglesAdherents(doc).find((x) => x.portee === 'ligne' && !x.formule)!;
        return [
          ['UpdateRecord', '_grist_Tables_column', r.helper, { formula: `not $${colPaye(doc)!.id}` }],
          ['UpdateRecord', '_grist_Views_section', r.vue, { options: JSON.stringify({ rulesOptions: [{ textColor: '#E00A17', fontBold: true }] }) }],
        ];
      },
      fait: (doc) => { const r = regle(doc); return !!r && couleursStyle(r.style).some(estRouge); },
    },
  ],
  tests: {
    // "Typed by hand": the rule lists today's unpaid members by row number.
    enDur: (doc) => {
      const r = regle(doc)!;
      const ids = membresP4(doc).filter((m) => !m.paye).map((m) => m.id);
      return [['UpdateRecord', '_grist_Tables_column', r.helper, { formula: `$id in [${ids.join(', ')}]` }]];
    },
  },
} satisfies ExerciceCode;
