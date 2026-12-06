// All exercises and starting states, filled by the generated module
// (src/generated/contenu.ts, written by the build from content/).
import type { EtatDepart, ExerciceCode, ExerciceTexte } from './types';

export const CODES = new Map<string, ExerciceCode>();
export const TEXTES = new Map<string, ExerciceTexte>();
export const ETATS = new Map<string, EtatDepart>();

export function enregistrerExercice(code: ExerciceCode) {
  if (CODES.has(code.id)) throw new Error(`Exercice en double : ${code.id}`);
  CODES.set(code.id, code);
  if (code.depart && typeof code.depart !== 'string') enregistrerEtat(code.depart);
}
export function enregistrerEtat(e: EtatDepart) {
  if (ETATS.has(e.id) && ETATS.get(e.id) !== e) throw new Error(`État en double : ${e.id}`);
  ETATS.set(e.id, e);
}

export type Exercice = ExerciceCode & { texte: ExerciceTexte };
export function exercice(id: string): Exercice {
  const code = CODES.get(id);
  const texte = TEXTES.get(id);
  if (!texte) throw new Error(`Exercice inconnu : ${id}`);
  return { ...(code ?? { id, type: texte.type, criteres: [], solution: [] }), texte };
}
