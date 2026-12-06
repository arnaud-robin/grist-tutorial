import type { Essayez } from '@fg/site/essayez';
import { sports } from '@etats/relais-sportif';
import { colonneParNom } from '@etats/partie-1-2';

export default {
  'types-valeur-refusee': {
    repere: 'page:Sports',
    repereTexte: 'La page Sports',
    verifier: (doc) => {
      const s = sports(doc);
      const places = colonneParNom(s, ['places']);
      return !!s && !!places && doc.lignes(s.id).some((r) => typeof r[places.id] === 'string' && r[places.id] !== '');
    },
  },
} satisfies Record<string, Essayez>;
