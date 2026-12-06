import type { Essayez } from '@fg/site/essayez';
import { norm } from '@fg/exercices/tolerant';

export default {
  'interface-page-sports': {
    repere: 'page:Sports',
    repereTexte: 'Cliquez sur la page Sports',
    verifier: (doc) => norm(doc.pageActive()) === 'sports',
  },
  'interface-fiche': {
    repere: 'page:Adherents',
    repereTexte: 'La page Adherents, puis une cellule et la touche Espace',
    verifier: (doc) => doc.ficheOuverte(),
  },
  'interface-panneau': {
    repere: 'ouvrir-panneau-creation',
    repereTexte: 'Cette icône ouvre le panneau de création',
    verifier: (doc) => doc.panneauDroitOuvert(),
  },
  'interface-donnees-source': {
    repere: 'donnees-source',
    repereTexte: 'Les données source',
    verifier: (doc) => doc.pageActive() === 'data',
  },
} satisfies Record<string, Essayez>;
