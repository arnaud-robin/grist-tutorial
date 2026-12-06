// All exercises and starting states, filled by the generated module
// (src/generated/contenu.ts, written by the build from content/).
import type { EtatDepart, ExerciceCode, ExerciceTexte } from './types';
import type { InspectionDoc } from '../grist/inspection';
import type { Action } from '../grist/panneau';
import type { ConfigAcces } from './acces';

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

/**
 * The access rules of the open exercise's session (set by SessionExercice).
 * The tests simulate access mistakes (`simulerAcces`, `enDurAcces`,
 * `varianteAcces`) through it: they only call `simuler(doc)`, `enDur(doc)`
 * and `variante(doc)`.
 */
let accesSession: { de: object; lire(): ConfigAcces; ecrire(c: ConfigAcces): void } | null = null;
export function brancherAccesSession(b: NonNullable<typeof accesSession>) { accesSession = b; }
export function debrancherAccesSession(de: object) { if (accesSession?.de === de) accesSession = null; }

type ChangeAcces = (c: ConfigAcces, doc: InspectionDoc) => ConfigAcces;
const avecAcces = (f: ((doc: InspectionDoc) => Action[]) | undefined, g: ChangeAcces) => (doc: InspectionDoc) => {
  if (accesSession) accesSession.ecrire(g(structuredClone(accesSession.lire()), doc));
  return f ? f(doc) : [];
};

export type Exercice = ExerciceCode & { texte: ExerciceTexte };
export function exercice(id: string): Exercice {
  const code = CODES.get(id);
  const texte = TEXTES.get(id);
  if (!texte) throw new Error(`Exercice inconnu : ${id}`);
  const base = code ?? { id, type: texte.type, criteres: [], solution: [] };
  if (!code?.acces) return { ...base, texte };
  // Access exercises: the simulated mistakes may change the simulator's rules.
  const t = code.tests;
  return {
    ...base,
    texte,
    erreurs: code.erreurs?.map((e) => (e.simulerAcces ? { ...e, simuler: avecAcces(e.simuler, e.simulerAcces) } : e)),
    tests: t && {
      ...t,
      enDur: t.enDurAcces ? avecAcces(t.enDur, t.enDurAcces) : t.enDur,
      variante: t.varianteAcces ? avecAcces(t.variante, t.varianteAcces) : t.variante,
    },
  };
}
