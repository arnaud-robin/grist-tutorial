// "Essayez" blocks of chapter 5.3: undo a change, open the document history.
import type { Essayez } from '@fg/site/essayez';
import { egal, norm } from '@fg/exercices/tolerant';
import { sports } from '@etats/relais-sportif';

export default {
  'annuler-tarif': {
    repere: 'annuler',
    repereTexte: 'Annuler la dernière action',
    // Something was undone, and the judo is back at 120.
    verifier: (doc, p) => {
      const s = sports(doc);
      if (!s) return false;
      const tarif = s.colonnes.find((c) => norm(c.id) === 'tarif');
      const judo = doc.lignes(s.id).find((r) => egal(r[s.colonnes[0].id], 'Judo'));
      const h = p.historique();
      return !!tarif && !!judo && egal(judo[tarif.id], 120) && h.position < h.taille;
    },
  },
  'ouvrir-activite': {
    repere: 'historique',
    repereTexte: 'Historique du document',
    // The history panel is open on its Activité tab (it has the « Toutes les tables » box).
    verifier: (doc, p) => {
      const panneau = p.win.document.querySelector('.test-right-panel');
      return doc.panneauDroitOuvert() && !!panneau?.querySelector('.test-doc-history-tabs') && /Toutes les tables/.test(panneau.textContent ?? '');
    },
  },
} satisfies Record<string, Essayez>;
