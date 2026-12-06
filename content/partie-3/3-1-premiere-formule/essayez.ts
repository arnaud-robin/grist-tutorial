import type { Essayez } from '@fg/site/essayez';
import { sports, colExacte, memeNombre, nombre } from '@etats/partie-3';

export default {
  'places-ouvertes': {
    repere: 'ajout-colonne',
    repereTexte: 'Ajoutez une colonne ici',
    verifier: (doc) => {
      const s = sports(doc), places = colExacte(doc, s, 'Places');
      if (!s || !places) return false;
      const rows = doc.lignes(s.id);
      return s.colonnes.some((c) => c.estFormule && rows.every((r) => memeNombre(r[c.id], nombre(r[places.id])! - 2)));
    },
  },
} satisfies Record<string, Essayez>;
