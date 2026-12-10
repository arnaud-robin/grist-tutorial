import type { Essayez } from '@fg/site/essayez';
import { seancesT, personnalisees, accesAuMoins } from '@etats/partie-5-vues';

export default {
  'galerie-widgets': {
    repere: 'bouton-nouveau',
    repereTexte: 'Ajouter › Ajouter une vue à la page',
    // « Inspecter la table », on the classes, with access to read them.
    verifier: (doc) => personnalisees(doc, seancesT(doc)).some((p) => p.widget === '@gristlabs/widget-inspect#onRecords' && accesAuMoins(p.acces, 'read table')),
  },
} satisfies Record<string, Essayez>;
