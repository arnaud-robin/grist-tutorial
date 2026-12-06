// Certificate of attendance (PRD §9): a PDF made in the browser after the
// exam is passed. Not verifiable in v1, and it says so. The use of the
// State's visual identity on it is still to be validated with the DINUM's
// communication team: it carries none for now.
import { jsPDF } from 'jspdf';
import { CONTENU } from './contenu';
import type { Attestation } from './progression';

export function nouvelIdentifiant() {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return 'FG-' + [...b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
}

export function genererPdf(a: Attestation): Blob {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210;
  const centre = (t: string, y: number, taille: number, style: 'normal' | 'bold' = 'normal') => {
    doc.setFont('helvetica', style); doc.setFontSize(taille); doc.text(t, W / 2, y, { align: 'center' });
  };
  doc.setDrawColor(0, 0, 145);
  doc.setLineWidth(0.8);
  doc.rect(12, 12, W - 24, 273);
  doc.setTextColor(0, 0, 145);
  centre('Attestation de suivi', 48, 28, 'bold');
  doc.setTextColor(22, 22, 22);
  centre(CONTENU.titre, 60, 15);
  centre('Cours en ligne : de zéro à un outil Grist complet', 68, 11);
  centre('Cette attestation est délivrée à', 96, 12);
  centre(`${a.prenom} ${a.nom}`, 110, 22, 'bold');
  centre(`qui a terminé le parcours et réussi l'examen final le ${new Date(a.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}.`, 122, 12);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
  doc.text('Parties validées', 30, 145);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
  let y = 153;
  for (const p of CONTENU.parties.filter((x) => a.parties.includes(x.id))) { doc.text(`•  Partie ${p.id} · ${p.titre}`, 34, y); y += 7; }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
  doc.text(`Score de l'examen final : ${a.scoreExamen} / 100`, 30, y + 6);
  doc.setFillColor(238, 238, 238);
  doc.rect(24, 236, W - 48, 22, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
  doc.text('Attestation de suivi, délivrée sans vérification d’identité ni des résultats.', W / 2, 245, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  doc.text('Le nom a été saisi par la personne elle-même ; les résultats sont ceux enregistrés dans son navigateur.', W / 2, 252, { align: 'center' });
  doc.setFontSize(9); doc.setTextColor(100, 100, 100);
  doc.text(`Identifiant : ${a.id} (sans valeur de preuve)`, W / 2, 272, { align: 'center' });
  return doc.output('blob');
}
