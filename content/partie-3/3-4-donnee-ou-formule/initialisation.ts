// Shared by the exercises of chapter 3.4: a value given automatically to a
// new row (formule d'initialisation), checked by adding a row and by
// changing an existing one.
import type { InspectionDoc, Colonne, Ligne } from '@fg/grist/inspection';
import type { Action } from '@fg/grist/panneau';
import { adherents, colExacte, colPrenom, PRENOMS, dateGrist } from '@etats/partie-3';

export const colInscription = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Inscription', "Date d'inscription");
export const colStatut = (doc: InspectionDoc) =>
  colExacte(doc, adherents(doc), 'Statut') ?? adherents(doc)?.colonnes.find((c) => c.typeBase === 'Choice' && c.choix.includes('Actif'));

/** A starting member's row, by first name. */
export function membre(doc: InspectionDoc, prenom: string): Ligne | undefined {
  const a = adherents(doc), p = colPrenom(doc);
  return a && p ? doc.lignes(a.id).find((r) => r[p.id] === prenom) : undefined;
}
/** The starting members whose value in `c` is no longer `avant[i]`. */
export function changes(doc: InspectionDoc, c: Colonne, avant: any[], egal: (v: any, a: any) => boolean): { prenom: string; v: any }[] {
  return PRENOMS.map((p, i) => ({ p, i, r: membre(doc, p) })).filter((x) => x.r && !egal(x.r[c.id], avant[x.i])).map((x) => ({ prenom: x.p, v: x.r![c.id] }));
}
/** A new member, typed like a secretary would: only a name and a first name. */
export function nouveauMembre(doc: InspectionDoc): Action {
  const a = adherents(doc)!, p = colPrenom(doc)!, n = colExacte(doc, a, 'Nom')!;
  return ['AddRecord', a.id, null, { [n.id]: 'Leroy', [p.id]: 'Zoé' }];
}
/** The row added last. */
export const derniere = (doc: InspectionDoc) => { const rows = doc.lignes(adherents(doc)!.id); return rows.reduce((m, r) => (r.id > m.id ? r : m), rows[0]); };
/** Marie changes her e-mail address: an ordinary change of an existing row. */
export function changerEmail(doc: InspectionDoc): Action {
  const a = adherents(doc)!, e = colExacte(doc, a, 'Email', 'E-mail')!;
  return ['UpdateRecord', a.id, membre(doc, 'Marie')!.id, { [e.id]: 'marie.martin@nouvelle-adresse.fr' }];
}
export const DATES_INSCRIPTION = (dates: string[]) => dates.map(dateGrist);
