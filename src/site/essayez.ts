// "Essayez" blocks (PRD §5): a small manipulation in the live Grist every
// two or three paragraphs, checked without a grade. Each chapter's
// essayez.ts gives, per block id, a check on the live document.
import type { InspectionDoc } from '../grist/inspection';
import type { PanneauGrist } from '../grist/panneau';

export interface Essayez {
  verifier(doc: InspectionDoc, p: PanneauGrist): boolean;
  /** Named element shown by "Montrer où". */
  repere?: string;
  repereTexte?: string;
  /** Starting state needed (default: the chapter's sandbox). */
  etat?: string;
}
