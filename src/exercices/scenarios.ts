// Exam scenarios (PRD §9): the checker plays the life of the town hall on
// the learner's document (a request arrives, an agent handles it, a comment
// is added…), checks each consequence, then puts the document back.
import type { PanneauGrist } from '../grist/panneau';
import type { Exercice } from './registre';
import type { Contexte } from './types';
import { messageEchec } from './moteur';

export interface ResultatScenario { id: string; libelle: string; obligatoire: boolean; ok: boolean; message?: string; chapitre?: string }

export async function jouerScenarios(p: PanneauGrist, exo: Exercice, ctx: Contexte): Promise<ResultatScenario[]> {
  const out: ResultatScenario[] = [];
  const memoire: Record<string, any> = {};
  await p.bacASable(async (b) => {
    let casse = false;
    for (const s of exo.scenarios ?? []) {
      const t = exo.texte.scenarios?.[s.id];
      const base = { id: s.id, libelle: t?.libelle ?? s.id, obligatoire: s.obligatoire, chapitre: t?.chapitre };
      if (casse) { out.push({ ...base, ok: false, message: messageEchec(t?.echec, { ok: false, cle: 'precedent' }) ?? "Le scénario précédent n'a pas pu être joué." }); continue; }
      try {
        const groupes = await s.jouer(ctx, memoire);
        for (const g of groupes) {
          const res = s.horsHistorique ? await b.appliquerHorsHistorique(g) : await b.appliquer(g);
          memoire[`${s.id}:res`] = res;
        }
        const r = s.verifier(ctx, memoire);
        out.push({ ...base, ok: r.ok, message: messageEchec(t?.echec, r) });
      } catch (e: any) {
        console.warn(`Scénario ${s.id}`, e);
        const r = { ok: false, cle: e?.cle ?? 'defaut', vars: e?.vars };
        out.push({ ...base, ok: false, message: messageEchec(t?.echec, r) });
        if (!e?.cle) casse = s.obligatoire;
      }
    }
  });
  return out;
}

/** Thrown by a scenario's `jouer` when the document lacks what it needs. */
export class Manque extends Error {
  constructor(public cle: string, public vars?: Record<string, any>) { super(cle); }
}
