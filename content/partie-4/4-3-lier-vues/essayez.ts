import type { Essayez } from '@fg/site/essayez';
import { egal } from '@fg/exercices/tolerant';
import { sports } from '@etats/partie-4';

export default {
  'choisir-un-sport': {
    etat: 'p4-sports-lies',
    repere: 'cellule:Nom@3',
    repereTexte: 'Cliquez sur Yoga',
    verifier: (doc) => {
      const s = sports(doc), c = doc.curseur();
      return !!s && c.table === s.id && typeof c.rowId === 'number' && egal(doc.valeur(s.id, c.rowId, s.colonnes[0].id), 'Yoga');
    },
  },
} satisfies Record<string, Essayez>;
