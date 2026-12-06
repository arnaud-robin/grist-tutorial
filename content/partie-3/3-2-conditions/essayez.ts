import type { Essayez } from '@fg/site/essayez';
import { adherents, duSport, nombre, memeBooleen } from '@etats/partie-3';

export default {
  comparaison: {
    repere: 'ajout-colonne',
    repereTexte: 'Ajoutez une colonne ici',
    verifier: (doc) => {
      const a = adherents(doc);
      if (!a) return false;
      const rows = doc.lignes(a.id);
      return a.colonnes.some((c) => c.estFormule && rows.every((r) => memeBooleen(r[c.id], (nombre(duSport(doc, r, 'Tarif')) ?? 0) > 100)));
    },
  },
} satisfies Record<string, Essayez>;
