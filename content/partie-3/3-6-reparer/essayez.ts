import type { Essayez } from '@fg/site/essayez';
import { adherents } from '@etats/partie-3';

export default {
  'lire-erreur': {
    repere: 'colonne:Fiche',
    repereTexte: 'La colonne Fiche',
    // The cursor is on a cell in error (the learner opened it to read the message).
    verifier: (doc) => {
      const a = adherents(doc), c = doc.curseur();
      if (!a || c.table !== a.id) return false;
      const r = doc.lignes(a.id).find((x) => x.id === c.rowId);
      const v = r?.[c.colonne];
      return Array.isArray(v) && v[0] === 'E';
    },
  },
} satisfies Record<string, Essayez>;
