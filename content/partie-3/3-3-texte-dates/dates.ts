// Finders shared by the exercises of chapter 3.3 (names and dates of the members).
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { adherents, colExacte, jour } from '@etats/partie-3';

export const DEPART_33 = ['Nom', 'Prenom', 'Email', 'Sport', 'Naissance', 'Inscription'];
export const colNom = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Nom');
export const colPrenom3 = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Prenom', 'Prénom');
export const colNaissance = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Naissance', 'Date de naissance');
export const colInscription = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Inscription', "Date d'inscription");
export const naissance = (doc: InspectionDoc, r: Ligne) => jour(r[colNaissance(doc)!.id]);
export const inscription = (doc: InspectionDoc, r: Ligne) => jour(r[colInscription(doc)!.id]);
export const estVide = (v: any) => v === null || v === undefined || v === '';
/** The row of a member by first name. */
export const ligneDe = (doc: InspectionDoc, prenom: string) => {
  const a = adherents(doc), p = colPrenom3(doc);
  return a && p ? doc.lignes(a.id).find((r) => r[p.id] === prenom) : undefined;
};
