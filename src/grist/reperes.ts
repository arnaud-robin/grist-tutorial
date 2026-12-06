// Live highlights in Grist (PRD §8): a frame around a named element, a
// bubble with a sentence, and for "Montrez-moi" a pointer that moves and
// clicks. Drawn inside Grist's own document so they follow its layout.
import type { PanneauGrist } from './panneau';
import { trouver } from './selecteurs';

const POINTEUR = `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 2l16 10-7 1.5L9.5 21z" fill="#161616" stroke="#fff" stroke-width="1.5"/></svg>`;

export class Reperes {
  private els: HTMLElement[] = [];
  private suivi: number | null = null;
  private pointeur: HTMLElement | null = null;

  constructor(private p: PanneauGrist) {}

  private get doc(): Document { return this.p.win.document; }

  /** Highlights `cible` with an optional bubble. Returns false if the element is not on screen. */
  montrer(cible: string, texte?: string, opts: { voile?: boolean; cote?: 'gauche' | 'droite' } = {}): boolean {
    this.effacer();
    if (!this.p.win) return false;
    const el = trouver(this.doc, cible);
    if (!el) return false;
    (el as HTMLElement).scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    const cadre = this.doc.createElement('div');
    cadre.className = 'fg-repere' + (opts.voile === false ? ' sans-voile' : '');
    this.doc.body.appendChild(cadre);
    this.els.push(cadre);
    let bulle: HTMLElement | null = null;
    if (texte) {
      bulle = this.doc.createElement('div');
      bulle.className = 'fg-bulle';
      bulle.setAttribute('role', 'status');
      bulle.textContent = texte;
      this.doc.body.appendChild(bulle);
      this.els.push(bulle);
    }
    const placer = () => {
      const cur = trouver(this.doc, cible) ?? el;
      const r = cur.getBoundingClientRect();
      Object.assign(cadre.style, { left: `${r.left - 4}px`, top: `${r.top - 4}px`, width: `${r.width + 8}px`, height: `${r.height + 8}px` });
      if (bulle) {
        const W = this.doc.documentElement.clientWidth, H = this.doc.documentElement.clientHeight;
        const bw = Math.min(280, bulle.offsetWidth || 280), bh = bulle.offsetHeight || 40;
        let x = r.left, y = r.bottom + 10;
        if (opts.cote === 'gauche') { x = r.left - bw - 16; y = r.top + r.height / 2 - bh / 2; }
        else if (opts.cote === 'droite') { x = r.right + 16; y = r.top + r.height / 2 - bh / 2; }
        else if (y + bh > H - 8) y = r.top - bh - 10;
        if (y < 8) { y = Math.min(H - bh - 8, r.top); x = r.right + 12 > W - bw ? r.left - bw - 12 : r.right + 12; }
        x = Math.max(8, Math.min(x, W - bw - 8));
        Object.assign(bulle.style, { left: `${x}px`, top: `${y}px` });
      }
    };
    placer();
    this.suivi = this.p.win.setInterval(placer, 250);
    return true;
  }

  effacer() {
    if (this.suivi !== null) this.p.win?.clearInterval(this.suivi);
    this.suivi = null;
    this.els.forEach((e) => e.remove());
    this.els = [];
  }

  /** Moves the "Montrez-moi" pointer to an element and shows a click. */
  async pointer(cible: string, clic = true): Promise<boolean> {
    if (!this.p.win) return false;
    const el = trouver(this.doc, cible);
    if (!el) return false;
    if (!this.pointeur || !this.pointeur.isConnected) {
      this.pointeur = this.doc.createElement('div');
      this.pointeur.className = 'fg-pointeur';
      this.pointeur.innerHTML = POINTEUR;
      Object.assign(this.pointeur.style, { left: '50%', top: '50%' });
      this.doc.body.appendChild(this.pointeur);
    }
    const r = el.getBoundingClientRect();
    Object.assign(this.pointeur.style, { left: `${r.left + Math.min(r.width / 2, 40)}px`, top: `${r.top + r.height / 2}px` });
    await new Promise((res) => setTimeout(res, 650));
    if (clic) {
      this.pointeur.classList.remove('clic');
      void this.pointeur.offsetWidth;
      this.pointeur.classList.add('clic');
    }
    return true;
  }

  retirerPointeur() {
    this.pointeur?.remove();
    this.pointeur = null;
  }
}
