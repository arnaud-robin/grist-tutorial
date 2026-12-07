import type { Essayez } from '@fg/site/essayez';
import { adherents } from '@etats/relais-sportif';
import { colonneParNom } from '@etats/partie-1-2';

export default {
  'tables-creer': {
    repere: 'bouton-nouveau',
    repereTexte: 'Ajouter › Ajouter une table vide',
    verifier: (doc) => doc.tables().length >= 2,
  },
  'tables-masquer': {
    etat: 'relais-sport-texte',
    repere: 'colonne:E-mail',
    repereTexte: 'Le menu de cette colonne propose « Masquer la colonne »',
    verifier: (doc) => {
      const a = adherents(doc);
      const email = colonneParNom(a, ['email', 'mail', 'courriel']);
      if (!a || !email) return false;
      const vues = doc.vues().filter((v) => v.table === a.id && v.type === 'table');
      return vues.length > 0 && vues.some((v) => !v.champs.includes(email.id));
    },
  },
} satisfies Record<string, Essayez>;
