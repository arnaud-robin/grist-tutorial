import type { Essayez } from '@fg/site/essayez';
import { adherents } from '@etats/partie-4';

export default {
  'filtre-pour-soi-essai': {
    repere: 'menu-colonne:Sport',
    repereTexte: 'Le menu de la colonne Sport',
    verifier: (doc) => {
      const ids = doc.vues().filter((v) => v.table === adherents(doc)?.id).map((v) => v.ref);
      return doc.filtresNonEnregistres().some((f) => ids.includes(f.vue));
    },
  },
} satisfies Record<string, Essayez>;
