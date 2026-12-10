// Generated screenshots (PRD §8). Each chapter's captures.ts describes its
// screenshots: the starting state, actions, clicks on named elements
// (selecteurs.ts), the highlights to draw and the area to keep. The
// generator (scripts/captures/run.cjs) replays them with Playwright, so a
// grist-static upgrade only needs `npm run captures`.
import type { InspectionDoc } from '../grist/inspection';
import type { Action } from '../grist/panneau';
import { trouver } from '../grist/selecteurs';
import { Reperes } from '../grist/reperes';
import { resoudreActions } from '../exercices/etat';
import { Demo } from '../exercices/demo';
import { exercice } from '../exercices/registre';
import type { Atelier } from './atelier';
import { ecrireAccesDoc } from '../exercices/acces-doc';

export interface CaptureDef {
  /** Starting state (default: an empty document)... */
  etat?: string;
  /** ...or the starting state of an exercise. */
  exercice?: string;
  /** Changes made before the clicks. */
  actions?: Action[] | ((doc: InspectionDoc) => Action[]);
  /** Named elements clicked in order, with a real mouse. */
  clics?: string[];
  /** Keys pressed after the clicks (Playwright names, or "texte:…" to type a text), e.g. to open the formula editor. */
  touches?: string[];
  /** Highlights drawn on the screenshot. */
  reperes?: { cible: string; texte?: string; cote?: 'gauche' | 'droite' }[];
  /** Named element whose area is kept, with a margin (default: the whole of Grist). */
  cadre?: string;
  marge?: number;
  /** Maximum height kept from the top of the area, in CSS pixels. */
  hauteurMax?: number;
  /** A file given to Grist when a click opens the file chooser (an import). */
  fichier?: { nom: string; contenu: string };
  /** An animation: the exercise's solution, replayed by « Montrez-moi ». */
  animation?: 'solution';
}

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** In-page helpers called by the generator. */
export function outilsCaptures(atelier: Atelier, CAPTURES: Record<string, CaptureDef>) {
  const p = atelier.panneau;
  const decalage = () => p.iframe!.getBoundingClientRect();
  const rect = (nom: string) => {
    const e = trouver(p.win.document, nom);
    if (!e) return null;
    const r = e.getBoundingClientRect(), o = decalage();
    return { x: o.left + r.left, y: o.top + r.top, width: r.width, height: r.height };
  };
  let reperes: Reperes | null = null;
  return {
    liste: () => Object.keys(CAPTURES),
    def: (id: string) => { const d = CAPTURES[id]; return d && { clics: d.clics ?? [], touches: d.touches ?? [], animation: d.animation ?? null, fichier: d.fichier ?? null }; },
    /** Loads the starting state and applies the actions. */
    async preparer(id: string) {
      const d = CAPTURES[id];
      if (!d) throw new Error(`Capture inconnue : ${id}`);
      if (d.exercice) await atelier.ouvrirExercice(d.exercice);
      else await atelier.bacASable(d.etat, 'Capture', true);
      const { InspectionDoc } = await import('../grist/inspection');
      const a = typeof d.actions === 'function' ? d.actions(new InspectionDoc(p)) : resoudreActions(d.actions ?? [], new InspectionDoc(p));
      if (a.length) await p.envoyer(a);
      await attendre(800);
    },
    rect,
    /** Draws the highlights and returns the area to capture, in page coordinates. */
    async finir(id: string) {
      const d = CAPTURES[id];
      reperes?.effacer();
      reperes = new Reperes(p);
      // One highlight at a time in Reperes: the first one gets the dimmed
      // background, the others are drawn as extra frames.
      for (const [i, r] of (d.reperes ?? []).entries()) {
        if (i === 0) reperes.montrer(r.cible, r.texte, { cote: r.cote });
        else new Reperes(p).montrer(r.cible, r.texte, { voile: false, cote: r.cote });
      }
      await attendre(500);
      const o = decalage();
      if (!d.cadre) return { x: o.left, y: o.top, width: o.width, height: o.height };
      const r = rect(d.cadre);
      if (!r) throw new Error(`Cadre introuvable : ${d.cadre}`);
      if (d.hauteurMax) r.height = Math.min(r.height, d.hauteurMax);
      // The bubbles must be in the picture.
      let [x0, y0, x1, y1] = [r.x, r.y, r.x + r.width, r.y + r.height];
      for (const b of p.win.document.querySelectorAll('.fg-bulle')) {
        const br = b.getBoundingClientRect();
        x0 = Math.min(x0, o.left + br.left); y0 = Math.min(y0, o.top + br.top);
        x1 = Math.max(x1, o.left + br.right); y1 = Math.max(y1, o.top + br.bottom);
      }
      const m = d.marge ?? 24;
      const x = Math.max(o.left, x0 - m), y = Math.max(o.top, y0 - m);
      return { x, y, width: Math.min(o.right, x1 + m) - x, height: Math.min(o.bottom, y1 + m) - y };
    },
    /** Replays an exercise's solution, for a recorded animation. */
    async animer(id: string) {
      const d = CAPTURES[id];
      const exo = exercice(d.exercice!)!;
      const demo = new Demo(p, exo, () => {});
      demo.vitesse = 1.3;
      await demo.jouer(false, atelier.session!.acces, (a) => ecrireAccesDoc(p, a));
      await attendre(1200);
    },
    /** PNG (base64) to WebP (base64), through a canvas. */
    async webp(png: string, qualite = 0.88): Promise<string> {
      const img = new Image();
      img.src = 'data:image/png;base64,' + png;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d')!.drawImage(img, 0, 0);
      return c.toDataURL('image/webp', qualite).split(',')[1];
    },
  };
}
