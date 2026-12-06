// Chapter 4.6: the files to import (also offered as downloads in the
// chapter) and the checks shared by the two import exercises. grist-static
// imports CSV and Excel files in the panel like Grist does (probed:
// destination table, column mapping, « Mettre à jour les enregistrements
// existants » with merge fields).
import type { InspectionDoc, Table } from '@fg/grist/inspection';
import { norm, egal } from '@fg/exercices/tolerant';
import { adherents, sports, colPrenom, colRefSport, membresP4 } from '@etats/partie-4';

/** New members of the September forum: Nom, Prénom, Courriel, Sport. */
export const NOUVEAUX = [
  ['Garcia', 'Inès', 'ines.garcia@exemple.fr', 'Natation'],
  ['Roux', 'Tom', 'tom.roux@exemple.fr', 'Judo'],
  ['Lefèvre', 'Sarah', 'sarah.lefevre@exemple.fr', 'Yoga'],
] as const;

/** New e-mail addresses: Nom, Prénom, E-mail. */
export const NOUVEAUX_EMAILS = [
  ['Martin', 'Marie', 'marie.martin@laposte.net'],
  ['Durand', 'Paul', 'paul.durand@orange.fr'],
  ['Garcia', 'Inès', 'ines.garcia@free.fr'],
] as const;

/** The members' e-mail column. */
export const colEmail = (doc: InspectionDoc) => adherents(doc)?.colonnes.find((c) => /mail|courriel/.test(norm(c.label || c.id)));
export const colNom = (doc: InspectionDoc) => adherents(doc)?.colonnes.find((c) => norm(c.label || c.id) === 'nom');

/** The members' rows for a first name and a last name. */
export function lignesDe(doc: InspectionDoc, nom: string, prenom: string) {
  const a = adherents(doc), n = colNom(doc), p = colPrenom(doc);
  if (!a || !n || !p) return [];
  return doc.lignes(a.id).filter((r) => egal(r[n.id], nom) && egal(r[p.id], prenom));
}

/** First names that appear more than once among the members. */
export function doublons(doc: InspectionDoc): string[] {
  const m = membresP4(doc).map((x) => x.prenom.trim().toLowerCase()).filter(Boolean);
  return [...new Set(m.filter((x, i) => m.indexOf(x) !== i))];
}

/** A table, other than the members, holding the imported first names (imported as a new table). */
export const tableImportee = (doc: InspectionDoc, prenoms: string[]): Table | undefined => {
  const a = adherents(doc), s = sports(doc);
  return doc.tables().find((t) => t.id !== a?.id && t.id !== s?.id && t.colonnes.some((c) => doc.lignes(t.id).some((r) => prenoms.some((p) => egal(r[c.id], p)))));
};

/** The display value of a member's sport. */
export const sportDe = (doc: InspectionDoc, rowId: number) => {
  const a = adherents(doc), r = colRefSport(doc);
  return a && r ? String(doc.affiche(a.id, rowId, r.id) ?? '') : '';
};
