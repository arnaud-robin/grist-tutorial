import type { Essayez } from '@fg/site/essayez';
import { adherents, nombre, aujourdhui } from '@etats/partie-3';
import { colNom, inscription } from './dates';

export default {
  majuscules: {
    repere: 'ajout-colonne',
    repereTexte: 'Ajoutez une colonne ici',
    verifier: (doc) => {
      const a = adherents(doc), n = colNom(doc);
      if (!a || !n) return false;
      const rows = doc.lignes(a.id);
      return a.colonnes.some((c) => c.estFormule && rows.every((r) => r[c.id] === String(r[n.id]).toUpperCase()));
    },
  },
  anciennete: {
    repere: 'ajout-colonne',
    repereTexte: 'Ajoutez une colonne ici',
    verifier: (doc) => {
      const a = adherents(doc);
      if (!a) return false;
      const rows = doc.lignes(a.id);
      return a.colonnes.some((c) => c.estFormule && rows.every((r) => {
        const i = inscription(doc, r), x = nombre(r[c.id]);
        return i !== undefined && x !== undefined && Math.abs(x - (aujourdhui() - i) / 86400) <= 1;
      }));
    },
  },
} satisfies Record<string, Essayez>;
