// Finders shared by the exercises of chapter 3.2 (payments of the members).
import type { InspectionDoc, Ligne } from '@fg/grist/inspection';
import { adherents, colExacte, duSport, nombre } from '@etats/partie-3';

export const DEPART_32 = ['Nom', 'Prenom', 'Email', 'Sport', 'Tarif', 'Regle', 'Etudiant', 'Certificat'];
export const colRegle = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Regle', 'Réglé');
export const colEtudiant = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Etudiant', 'Étudiant');
export const colCertificat = (doc: InspectionDoc) => colExacte(doc, adherents(doc), 'Certificat', 'Certificat médical');
export const regle = (doc: InspectionDoc, r: Ligne) => r[colRegle(doc)!.id] === true;
export const etudiant = (doc: InspectionDoc, r: Ligne) => r[colEtudiant(doc)!.id] === true;
export const aCertificat = (doc: InspectionDoc, r: Ligne) => { const v = r[colCertificat(doc)!.id]; return v !== null && v !== undefined && v !== ''; };
export const tarif = (doc: InspectionDoc, r: Ligne) => nombre(duSport(doc, r, 'Tarif'));
/** The column ids, for the solutions ($Regle, $Etudiant…). */
export const ids = (doc: InspectionDoc) => ({ regle: colRegle(doc)!.id, etudiant: colEtudiant(doc)!.id, certificat: colCertificat(doc)!.id });
