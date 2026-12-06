// Chapter 4.6: update three members' e-mail addresses by importing a file
// with « Mettre à jour les enregistrements existants », merged on Nom and
// Prénom: the addresses change, nobody is added, nothing else is lost.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko, egal } from '@fg/exercices/tolerant';
import { adherents, colPrenom, colPaye, membresP4 } from '@etats/partie-4';
import { NOUVEAUX_EMAILS, NOUVEAUX, lignesDe, doublons, tableImportee, colEmail, colNom, sportDe } from '../import';

/** Members expected: the club's 8, plus the 3 imported in the previous exercise. */
const ATTENDUS = 11;
const aJour = (doc: InspectionDoc) => {
  const a = adherents(doc), e = colEmail(doc);
  return NOUVEAUX_EMAILS.filter(([n, p, mail]) => !!a && !!e && lignesDe(doc, n, p).some((r) => egal(doc.valeur(a.id, r.id, e.id), mail)));
};

export default {
  id: 'importer-maj-emails',
  type: 'a-vous',
  depart: { id: 'depart-importer-maj-emails', base: { apres: 'importer-nouveaux-adherents' }, page: 'Adherents' },
  criteres: [
    {
      id: 'emails-a-jour',
      lien: 'mettre-a-jour-une-table-par-import',
      verifier: ({ doc }) => {
        const n = aJour(doc).length;
        if (n === NOUVEAUX_EMAILS.length) return ok();
        const t = tableImportee(doc, ['Marie']);
        if (t) return ko('nouvelle-table', { table: t.id });
        return n ? ko('partiel', { n }) : ko();
      },
    },
    {
      id: 'pas-de-doublon',
      lien: 'mettre-a-jour-une-table-par-import',
      verifier: ({ doc }) => {
        const d = doublons(doc);
        if (d.length) return ko('defaut', { prenoms: d.join(', ') });
        const n = membresP4(doc).length;
        return n === ATTENDUS ? ok() : ko('nombre', { n });
      },
    },
    {
      id: 'rien-perdu',
      lien: 'mettre-a-jour-une-table-par-import',
      // Marie keeps her sport and her payment, Inès her sport, the others their address.
      verifier: ({ doc }) => {
        const a = adherents(doc), p = colPaye(doc), e = colEmail(doc);
        if (!a || !e) return ko();
        const marie = lignesDe(doc, 'Martin', 'Marie')[0], ines = lignesDe(doc, 'Garcia', 'Inès')[0];
        if (!marie || !egal(sportDe(doc, marie.id), 'Judo') || (p && marie[p.id] !== true)) return ko('defaut', { prenom: 'Marie' });
        if (!ines || !egal(sportDe(doc, ines.id), NOUVEAUX[0][3])) return ko('defaut', { prenom: 'Inès' });
        const lea = lignesDe(doc, 'Bernard', 'Léa')[0];
        if (!lea || !egal(lea[e.id], 'lea.bernard@exemple.fr')) return ko('autres');
        return ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'nouvelle-table',
      detecter: ({ doc }) => !aJour(doc).length && !!tableImportee(doc, ['Marie']),
      simuler: () => [
        ['AddTable', 'Maj_emails', [{ id: 'Nom', type: 'Text', isFormula: false }, { id: 'Prenom', type: 'Text', isFormula: false }, { id: 'E_mail', type: 'Text', isFormula: false }]],
        ['BulkAddRecord', 'Maj_emails', NOUVEAUX_EMAILS.map(() => null), { Nom: NOUVEAUX_EMAILS.map((x) => x[0]), Prenom: NOUVEAUX_EMAILS.map((x) => x[1]), E_mail: NOUVEAUX_EMAILS.map((x) => x[2]) }],
      ],
      depuisDepart: true,
    },
    {
      // Imported without « Mettre à jour… » (or merged on E-mail, which changes): new rows.
      id: 'ajoutes-au-lieu-de-maj',
      detecter: ({ doc }) => doublons(doc).length > 0 && NOUVEAUX_EMAILS.some(([n, p]) => lignesDe(doc, n, p).length > 1),
      simuler: (doc) => {
        const a = adherents(doc)!, n = colNom(doc)!, p = colPrenom(doc)!, e = colEmail(doc)!;
        return [['BulkAddRecord', a.id, NOUVEAUX_EMAILS.map(() => null), { [n.id]: NOUVEAUX_EMAILS.map((x) => x[0]), [p.id]: NOUVEAUX_EMAILS.map((x) => x[1]), [e.id]: NOUVEAUX_EMAILS.map((x) => x[2]) }]];
      },
      depuisDepart: true,
    },
  ],
  solution: [
    { id: 'importer', cible: 'bouton-nouveau' },
    {
      id: 'fusionner',
      actions: (doc) => {
        const a = adherents(doc)!, e = colEmail(doc)!;
        const ids = NOUVEAUX_EMAILS.map(([n, p]) => lignesDe(doc, n, p)[0].id);
        return [['BulkUpdateRecord', a.id, ids, { [e.id]: NOUVEAUX_EMAILS.map((x) => x[2]) }]];
      },
      fait: (doc) => aJour(doc).length === NOUVEAUX_EMAILS.length,
    },
  ],
} satisfies ExerciceCode;
