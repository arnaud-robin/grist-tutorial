// 3.2, à vous: five short formulas, "here is the result, write the formula".
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { exerciceCalcul, trouver, reussi, colonneNeuve, type Calcul } from '../../calcul';
import {
  P3_REGLEMENTS, adherents, prenomDe, memeNombre, memeTexte, memeBooleen, colEnErreur, formuleVisible, colExacte, dateGrist,
} from '@etats/partie-3';
import { DEPART_32, colRegle, colEtudiant, colCertificat, regle, etudiant, aCertificat, tarif, ids } from '../reglements';

const calcul = (id: string, accepte: (doc: InspectionDoc, r: Ligne, v: any) => boolean): Calcul => ({
  id, table: adherents, accepte, nomLigne: prenomDe, depart: DEPART_32, lien: 'cinq-formules-courtes',
});

const STATUT = calcul('statut', (doc, r, v) => memeTexte(v, regle(doc, r) ? 'Payé' : 'À payer'));
const REDUIT = calcul('tarif-reduit', (doc, r, v) => memeNombre(v, etudiant(doc, r) ? tarif(doc, r)! / 2 : tarif(doc, r)));
const CERTIFICAT = calcul('certificat', (doc, r, v) => memeTexte(v, aCertificat(doc, r) ? 'Fourni' : 'Manquant'));
const COMPLET = calcul('complet', (doc, r, v) => memeBooleen(v, regle(doc, r) && aCertificat(doc, r)));
const RELANCE = calcul('relance', (doc, r, v) => memeBooleen(v, !regle(doc, r) || !aCertificat(doc, r)));
const CALCULS = [STATUT, REDUIT, CERTIFICAT, COMPLET, RELANCE];

const formule = (doc: InspectionDoc, re: RegExp) => adherents(doc)?.colonnes.find((c) => c.estFormule && re.test(c.formule));
const neuve = (doc: InspectionDoc, ok: (doc: InspectionDoc, r: Ligne, v: any) => boolean) =>
  colonneNeuve(doc, adherents(doc), DEPART_32, (c) => c.estFormule && doc.lignes(adherents(doc)!.id).every((r) => ok(doc, r, r[c.id])));

export default exerciceCalcul({
  id: 'serie-conditions',
  type: 'a-vous',
  depart: P3_REGLEMENTS,
  calculs: CALCULS,
  suit: {
    id: 'suit-cases',
    lien: 'cinq-formules-courtes',
    // Every box the other way, and the certificates swapped (given ↔ missing).
    actions: (doc) => {
      const a = adherents(doc)!, rows = doc.lignes(a.id);
      const rg = colRegle(doc)!.id, et = colEtudiant(doc)!.id, ce = colCertificat(doc)!.id;
      return [[['BulkUpdateRecord', a.id, rows.map((r) => r.id), {
        [rg]: rows.map((r) => r[rg] !== true),
        [et]: rows.map((r) => r[et] !== true),
        [ce]: rows.map((r) => (aCertificat(doc, r) ? null : dateGrist('2026-10-01'))),
      }]]];
    },
  },
  erreurs: [
    {
      id: 'un-seul-egal',
      detecter: ({ doc }) => !!colEnErreur(doc, adherents(doc), 'SyntaxError') && !!formule(doc, /(^|[^=!<>])=($|[^=])/),
      simuler: () => formuleVisible('Adherents', 'Certif', '"Manquant" if $Certificat = None else "Fourni"'),
    },
    {
      id: 'syntaxe',
      detecter: ({ doc }) => !!colEnErreur(doc, adherents(doc), 'SyntaxError'),
      simuler: () => formuleVisible('Adherents', 'Etat', 'Payé if $Regle else À payer'),
    },
    {
      id: 'statut-inverse',
      detecter: ({ doc }) => !reussi(doc, STATUT) && !!neuve(doc, (d, r, v) => memeTexte(v, regle(d, r) ? 'À payer' : 'Payé')),
      simuler: () => formuleVisible('Adherents', 'Etat', '"À payer" if $Regle else "Payé"'),
      depuisDepart: true,
    },
    {
      id: 'ou-au-lieu-de-et',
      detecter: ({ doc }) => !reussi(doc, COMPLET) && !!neuve(doc, (d, r, v) => memeBooleen(v, regle(d, r) || aCertificat(d, r))),
      simuler: () => formuleVisible('Adherents', 'Complet', 'True if $Regle or $Certificat else False'),
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'ajout-colonne', cible: 'ajout-colonne' },
    {
      id: 'statut',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'Statut', `"Payé" if $${ids(doc).regle} else "À payer"`),
      fait: (doc) => !!reussi(doc, STATUT),
    },
    {
      id: 'tarif-reduit',
      actions: (doc) => {
        const t = colExacte(doc, adherents(doc), 'Tarif')!.id;
        return formuleVisible(adherents(doc)!.id, 'Tarif_reduit', `$${t} / 2 if $${ids(doc).etudiant} else $${t}`, 'Tarif réduit', 'Numeric');
      },
      fait: (doc) => !!reussi(doc, REDUIT),
    },
    {
      id: 'certificat',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'Certificat_fourni', `"Manquant" if $${ids(doc).certificat} is None else "Fourni"`, 'Certificat fourni'),
      fait: (doc) => !!reussi(doc, CERTIFICAT),
    },
    {
      id: 'complet',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'Dossier_complet', `$${ids(doc).regle} and $${ids(doc).certificat} is not None`, 'Dossier complet', 'Bool'),
      fait: (doc) => !!reussi(doc, COMPLET),
    },
    {
      id: 'relance',
      actions: (doc) => formuleVisible(adherents(doc)!.id, 'A_relancer', `not $${ids(doc).regle} or $${ids(doc).certificat} is None`, 'À relancer', 'Bool'),
      fait: (doc) => !!reussi(doc, RELANCE),
    },
  ],
}) satisfies ExerciceCode;
