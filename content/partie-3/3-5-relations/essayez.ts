import type { Essayez } from '@fg/site/essayez';
import { adherents, sports, duSport, colExacte, memeNombre, nombre, estListe } from '@etats/partie-3';

export default {
  'reste-du': {
    repere: 'page:Adherents',
    repereTexte: 'La page Adherents',
    verifier: (doc) => {
      const a = adherents(doc), p = colExacte(doc, a, 'Paye', 'Montant payé');
      if (!a || !p) return false;
      const rows = doc.lignes(a.id);
      return a.colonnes.some((c) => c.estFormule && rows.every((r) => memeNombre(r[c.id], nombre(duSport(doc, r, 'Tarif'))! - (nombre(r[p.id]) ?? 0))));
    },
  },
  lookup: {
    repere: 'page:Sports',
    repereTexte: 'La page Sports',
    verifier: (doc) => {
      const s = sports(doc);
      if (!s) return false;
      return s.colonnes.some((c) => c.estFormule && /lookupRecords/.test(c.formule) && doc.lignes(s.id).every((r) => estListe(r[c.id])));
    },
  },
} satisfies Record<string, Essayez>;
