import type { Essayez } from '@fg/site/essayez';
import { adherents } from '@etats/relais-sportif';

export default {
  'aller-en-bas': {
    repere: 'cellule:Nom@0',
    repereTexte: 'Cliquez ici, puis Ctrl + ↓',
    verifier: (doc) => {
      const a = adherents(doc);
      if (!a) return false;
      const c = doc.curseur();
      const ids = doc.lignes(a.id).map((r) => r.id);
      // Ctrl + ↓ lands on the empty "new" row, under the last record.
      return c.table === a.id && (c.rowId === 'new' || c.rowId === ids[ids.length - 1]);
    },
  },
} satisfies Record<string, Essayez>;
