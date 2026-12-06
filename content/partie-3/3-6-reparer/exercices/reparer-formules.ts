// 3.6, débogage: three broken formulas (#TypeError, #AttributeError, #NameError) to repair.
import type { ExerciceCode, Critere } from '@fg/exercices/types';
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { ko } from '@fg/exercices/tolerant';
import { critereCalcul, critereSuit, trouver, type Calcul } from '../../calcul';
import {
  P3_REPARER, adherents, colExacte, prenomDe, duSport, norm, texte, memeTexte, colEnErreur, nomCol, ligneSport, sports,
} from '@etats/partie-3';

const DEPART = ['Nom', 'Prenom', 'Email', 'Sport'];
const colNom = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Nom')!;
const colPrenom = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Prenom', 'Prénom')!;

const calcul = (id: string, accepte: Calcul['accepte']): Calcul => ({ id, table: adherents, accepte, nomLigne: prenomDe, depart: DEPART, lien: 'trois-erreurs-a-connaitre' });
const FICHE = calcul('fiche', (doc, r, v) => typeof v === 'string' && !v.includes('$') && norm(v).includes(norm(r[colPrenom(doc).id]))
  && norm(v).includes(norm(duSport(doc, r, 'Nom'))) && v.includes(String(duSport(doc, r, 'Tarif'))));
const HORAIRE = calcul('horaire', (doc, r, v) => memeTexte(v, String(duSport(doc, r, 'Horaire'))));
const NOM_COMPLET = calcul('nom-complet', (doc, r, v) => typeof v === 'string' && texte(v) === texte(`${r[colPrenom(doc).id]} ${r[colNom(doc).id]}`));
const CALCULS = [FICHE, HORAIRE, NOM_COMPLET];

/** The criterion of a computation, saying which error the broken column still shows. */
function critereReparation(k: Calcul, erreur: string): Critere {
  const base = critereCalcul(k);
  return {
    ...base,
    verifier: (ctx) => {
      const r = base.verifier(ctx);
      if (r.ok || r.cle !== 'defaut') return r;
      const c = colEnErreur(ctx.doc, adherents(ctx.doc), erreur);
      return c ? ko('erreur', { colonne: nomCol(c) }) : r;
    },
  };
}
const enErreur = (doc: InspectionDoc, e: string) => colEnErreur(doc, adherents(doc), e)!.id;

export default {
  id: 'reparer-formules',
  type: 'debogage',
  depart: P3_REPARER,
  criteres: [
    critereReparation(FICHE, 'TypeError'),
    critereReparation(HORAIRE, 'AttributeError'),
    critereReparation(NOM_COMPLET, 'NameError'),
    critereSuit({
      id: 'suit-donnees',
      lien: 'lire-une-erreur',
      calculs: CALCULS,
      // The judo moves to Thursday 6 pm and costs 135 €, Léa becomes Léna, Marie Martin becomes Martin-Durand.
      actions: (doc) => {
        const s = sports(doc)!, a = adherents(doc)!;
        const judo = ligneSport(doc, 'Judo')!.id;
        const qui = (p: string) => doc.lignes(a.id).find((r: Ligne) => prenomDe(doc, r) === p)!.id;
        return [[
          ['UpdateRecord', s.id, judo, { [colExacte(doc, s, 'Horaire')!.id]: 'Jeudi 18h', [colExacte(doc, s, 'Prix_seance')!.id]: 4.5 }],
          ['UpdateRecord', a.id, qui('Léa'), { [colPrenom(doc).id]: 'Léna' }],
          ['UpdateRecord', a.id, qui('Marie'), { [colNom(doc).id]: 'Martin-Durand' }],
        ]];
      },
    }),
  ],
  erreurs: [
    {
      id: 'syntaxe',
      detecter: ({ doc }) => !!colEnErreur(doc, adherents(doc), 'SyntaxError'),
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, trouver(doc, FICHE)!.c.id, { formula: '$Prenom + " : " + $Sport.Nom + ", " + str($Sport.Tarif + " €"' }]],
    },
    {
      id: 'guillemets-autour',
      detecter: ({ doc }) => { const a = adherents(doc); return !!a && doc.lignes(a.id).some((r) => a.colonnes.some((c) => c.estFormule && typeof r[c.id] === 'string' && r[c.id].includes('$'))); },
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, trouver(doc, FICHE)!.c.id, { formula: '$Prenom + " : " + $Sport.Nom + ", " + "$Sport.Tarif" + " €"' }]],
    },
    {
      id: 'en-dur',
      detecter: ({ doc }) => CALCULS.some((k) => { const f = trouver(doc, k); return !!f && f.bons === f.total && !f.c.estFormule; }),
      simuler: (doc) => [['ModifyColumn', adherents(doc)!.id, trouver(doc, HORAIRE)!.c.id, { isFormula: false }]],
    },
  ],
  solution: [
    { id: 'lire-erreur', cible: 'colonne:Fiche' },
    {
      id: 'type-error',
      actions: (doc) => [['ModifyColumn', adherents(doc)!.id, enErreur(doc, 'TypeError'), { formula: '$Prenom + " : " + $Sport.Nom + ", " + str($Sport.Tarif) + " €"' }]],
      fait: (doc) => !colEnErreur(doc, adherents(doc), 'TypeError'),
    },
    {
      id: 'attribute-error',
      actions: (doc) => [['ModifyColumn', adherents(doc)!.id, enErreur(doc, 'AttributeError'), { formula: '$Sport.Horaire' }]],
      fait: (doc) => !colEnErreur(doc, adherents(doc), 'AttributeError'),
    },
    {
      id: 'name-error',
      actions: (doc) => [['ModifyColumn', adherents(doc)!.id, enErreur(doc, 'NameError'), { formula: '$Prenom + " " + $Nom.upper()' }]],
      fait: (doc) => !colEnErreur(doc, adherents(doc), 'NameError'),
    },
  ],
} satisfies ExerciceCode;
