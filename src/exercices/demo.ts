// "Montrez-moi" (PRD §7): replays the solution in the live Grist, step by
// step: the pointer moves to the element, a caption explains, then the
// step's actions are applied. Speed and pause are adjustable. It plays from
// the starting state, or continues from the learner's document when every
// step knows whether it is already done.
import type { PanneauGrist } from '../grist/panneau';
import { InspectionDoc } from '../grist/inspection';
import { Reperes } from '../grist/reperes';
import type { Exercice } from './registre';
import type { ConfigAcces } from './acces';
import { resoudreActions, envoyerEnMontrant } from './etat';

export interface EtatDemo { index: number; total: number; legende: string; enPause: boolean; fini: boolean }

export class Demo {
  vitesse = 1;
  enPause = false;
  private arret = false;
  private reprise: (() => void) | null = null;
  private reperes: Reperes;
  index = 0;

  constructor(private p: PanneauGrist, private exo: Exercice, private onEtat: (e: EtatDemo) => void) {
    this.reperes = new Reperes(p);
  }

  static peutContinuer(exo: Exercice) { return exo.solution.length > 0 && exo.solution.every((e) => !!e.fait); }

  pause() { this.enPause = true; }
  reprendre() { this.enPause = false; this.reprise?.(); this.reprise = null; }
  arreter() { this.arret = true; this.reprendre(); this.reperes.effacer(); this.reperes.retirerPointeur(); }

  private async attendre(ms: number) {
    const fin = Date.now() + ms / this.vitesse;
    while (Date.now() < fin) {
      if (this.arret) return;
      if (this.enPause) await new Promise<void>((r) => { this.reprise = r; });
      await new Promise((r) => setTimeout(r, 50));
    }
  }

  async jouer(depuisDocument: boolean, acces: ConfigAcces, setAcces: (a: ConfigAcces) => void | Promise<void>) {
    const doc = new InspectionDoc(this.p);
    const etapes = this.exo.solution;
    for (this.index = 0; this.index < etapes.length; this.index++) {
      if (this.arret) break;
      const e = etapes[this.index];
      if (depuisDocument && e.fait?.(doc)) continue;
      const legende = this.exo.texte.etapes?.[e.id] ?? '';
      this.onEtat({ index: this.index, total: etapes.length, legende, enPause: this.enPause, fini: false });
      if (e.cible) {
        const vu = this.reperes.montrer(e.cible, legende, { voile: false });
        if (vu) await this.reperes.pointer(e.cible);
      }
      await this.attendre(2200);
      if (this.arret) break;
      const a = resoudreActions(e.actions, doc);
      if (a.length) await envoyerEnMontrant(this.p, a);
      if (e.acces) { acces = e.acces(structuredClone(acces)); await setAcces(acces); }
      await this.attendre(900);
    }
    this.reperes.effacer();
    this.reperes.retirerPointeur();
    this.onEtat({ index: etapes.length, total: etapes.length, legende: '', enPause: false, fini: true });
  }
}
