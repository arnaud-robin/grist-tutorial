import type { Essayez } from '@fg/site/essayez';
import { egal } from '@fg/exercices/tolerant';
import { adherents, colPrenom } from '@etats/partie-4';

export default {
  'voir-en-fiche': {
    repere: 'cellule:Prénom@1',
    repereTexte: 'Cliquez ici, puis barre d’espace',
    verifier: (doc) => doc.ficheOuverte(),
  },
  'modifier-dans-la-fiche': {
    etat: 'p4-fiche',
    repere: 'vue:ADHERENTS Fiche',
    repereTexte: 'La fiche de l’adhérent sélectionné',
    verifier: (doc) => {
      const a = adherents(doc), p = colPrenom(doc);
      const email = a?.colonnes.find((c) => /mail/i.test(c.label || c.id));
      const paul = a && p ? doc.lignes(a.id).find((r) => egal(r[p.id], 'Paul')) : undefined;
      return !!paul && !!email && egal(paul[email.id], 'paul.durand@mairie.fr');
    },
  },
} satisfies Record<string, Essayez>;
