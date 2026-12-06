import type { Essayez } from '@fg/site/essayez';
import { norm } from '@etats/partie-3';

export default {
  'nature-colonne': {
    repere: 'page:Sports',
    repereTexte: 'La page Sports',
    verifier: (doc) => {
      if (!doc.panneauDroitOuvert()) return false;
      const c = doc.curseur();
      const col = doc.colonne(c.table, c.colonne);
      return !!col && col.estFormule && norm(c.table) === 'sports';
    },
  },
} satisfies Record<string, Essayez>;
