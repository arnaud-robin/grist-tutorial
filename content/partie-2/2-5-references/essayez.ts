import type { Essayez } from '@fg/site/essayez';
import { egal, norm } from '@fg/exercices/tolerant';
import { sports, colRefSport } from '@etats/relais-sportif';

export default {
  'ref-panneau': {
    repere: 'ouvrir-panneau-creation',
    repereTexte: 'Ouvrez le panneau de création ici',
    verifier: (doc) => {
      const c = colRefSport(doc);
      return !!c && doc.panneauDroitOuvert() && norm(doc.curseur().colonne) === norm(c.id);
    },
  },
  'changer-tarif': {
    repere: 'page:Sports',
    repereTexte: 'La page Sports',
    verifier: (doc) => {
      const s = sports(doc);
      if (!s) return false;
      const judo = doc.lignes(s.id).find((r) => egal(r[s.colonnes[0].id], 'Judo'));
      const tarif = s.colonnes.find((c) => norm(c.id) === 'tarif');
      return !!judo && !!tarif && !egal(judo[tarif.id], 120);
    },
  },
} satisfies Record<string, Essayez>;
