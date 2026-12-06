import type { Essayez } from '@fg/site/essayez';
import { membresP4 } from '@etats/partie-4';

export default {
  'cocher-paye': {
    etat: 'p4-rouge',
    repere: 'cellule:Payé@2',
    repereTexte: 'Cochez la case de Paul',
    verifier: (doc) => membresP4(doc).some((m) => m.prenom === 'Paul' && m.paye),
  },
} satisfies Record<string, Essayez>;
