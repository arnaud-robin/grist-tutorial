// The exercise engine (PRD §6): runs an exercise's criteria against the
// live document. Criteria without mutation are checked after every action,
// so the list ticks itself live; criteria with a mutation run on "Vérifier",
// or on their own once every other criterion is met. Frequent errors are
// detected first and get their own message.
import type { PanneauGrist } from '../grist/panneau';
import { InspectionDoc } from '../grist/inspection';
import { type Exercice, brancherAccesSession, debrancherAccesSession } from './registre';
import type { Contexte, Resultat, Critere } from './types';
import { ConfigAcces, accesVide } from './acces';
import { lireAccesDoc } from './acces-doc';

export interface EtatCritere {
  id: string;
  libelle: string;
  /** null: not checked yet (a criterion with a mutation, before "Vérifier"). */
  ok: boolean | null;
  message?: string;
  lien?: string;
  avecMutation: boolean;
}

export function remplir(modele: string, vars?: Record<string, any>) {
  return modele.replace(/\{(\w+)\}/g, (_, k) => (vars && k in vars ? String(vars[k]) : `{${k}}`));
}

export function messageEchec(echec: Record<string, string> | string | undefined, r: Resultat): string | undefined {
  if (r.ok) return undefined;
  if (!echec) return undefined;
  if (typeof echec === 'string') return remplir(echec, r.vars);
  return remplir(echec[r.cle ?? 'defaut'] ?? echec.defaut ?? Object.values(echec)[0], r.vars);
}

export class SessionExercice {
  readonly doc: InspectionDoc;
  acces: ConfigAcces;
  criteres: EtatCritere[] = [];
  erreur: { id: string; message: string } | null = null;
  reussi = false;
  /** Checks run with "Vérifier" that did not pass. */
  echecs = 0;
  derniereProgression = Date.now();
  verificationEnCours = false;
  private listeners = new Set<() => void>();
  private stop: (() => void) | null = null;
  private dernierOk = -1;
  private timerAuto: any = null;
  private ferme = false;

  /** The document's rules last seen (JSON): the learner saves rules in Grist's page. */
  private accesDocVu = '';

  constructor(readonly exo: Exercice, readonly p: PanneauGrist, acces?: ConfigAcces) {
    this.doc = new InspectionDoc(p);
    this.acces = acces ?? structuredClone(exo.acces?.depart ?? accesVide());
    if (exo.acces) this.suivreAccesDoc();
    this.criteres = exo.criteres.map((c) => this.initial(c));
    if (exo.acces) brancherAccesSession({ de: this, lire: () => this.acces, ecrire: (a) => this.setAcces(a) });
  }

  private initial(c: Critere): EtatCritere {
    const t = this.exo.texte.criteres[c.id];
    return { id: c.id, libelle: t?.libelle ?? c.id, ok: null, avecMutation: !!c.mutation, lien: c.lien };
  }

  get ctx(): Contexte { return { doc: this.doc, acces: this.acces }; }

  onChange(cb: () => void) { this.listeners.add(cb); return () => this.listeners.delete(cb); }
  private emit() { this.listeners.forEach((f) => f()); }

  /** Starts listening to the learner's actions. */
  ecouter() {
    this.stop?.();
    // Grouped and out of the learner's keystroke: the checks can take a
    // tenth of a second on a large document.
    let prevu: any = null;
    this.stop = this.p.onActivite(() => {
      clearTimeout(prevu);
      prevu = setTimeout(() => this.evaluer(false), 150);
    });
    const stop = this.stop;
    this.stop = () => { clearTimeout(prevu); stop(); };
    this.evaluer();
  }

  fermer() {
    this.ferme = true;
    debrancherAccesSession(this);
    this.stop?.();
    clearTimeout(this.timerAuto);
    this.listeners.clear();
  }

  /**
   * Adopts the rules saved in the document when they changed. The tests'
   * simulated mistakes change `acces` in memory only (setAcces): they stand
   * until the document's rules change again.
   */
  private suivreAccesDoc() {
    if (!this.p.pret) return;
    const lu = lireAccesDoc(this.p.docData);
    const j = JSON.stringify(lu);
    if (j === this.accesDocVu) return;
    this.accesDocVu = j;
    this.acces = lu;
  }

  setAcces(a: ConfigAcces) {
    this.acces = a;
    this.evaluer();
  }

  private verifierUn(c: Critere): Resultat {
    try { return c.verifier(this.ctx); }
    catch (e) { console.warn(`Critère ${c.id}`, e); return { ok: false }; }
  }

  private appliquer(c: Critere, r: Resultat) {
    const etat = this.criteres.find((x) => x.id === c.id)!;
    etat.ok = r.ok;
    etat.message = messageEchec(this.exo.texte.criteres[c.id]?.echec, r);
  }

  private detecterErreur() {
    this.erreur = null;
    for (const e of this.exo.erreurs ?? []) {
      let vu = false;
      try { vu = e.detecter(this.ctx); } catch (err) { console.warn(`Erreur fréquente ${e.id}`, err); }
      if (vu) { this.erreur = { id: e.id, message: this.exo.texte.erreurs?.[e.id] ?? e.id }; return; }
    }
  }

  /** Changes with every learner action (undo history) and with the access rules. */
  private signature() {
    const h = this.p.historique();
    return `${this.p.chargement}:${h.taille}:${h.position}:${JSON.stringify(this.acces)}`;
  }
  private sigVerifiee = '';

  /**
   * What the continuous check reads: the document, the simulated access
   * rules, and the filters not saved (the only interface state a
   * criterion looks at).
   */
  private entrees() {
    return `${this.p.version}|${JSON.stringify(this.acces)}|${JSON.stringify(this.doc.filtresNonEnregistres())}`;
  }
  private entreesVues = '';

  /** Continuous check: criteria without mutation, and frequent errors. Skipped, when not forced, if nothing it reads changed. */
  evaluer(force = true) {
    if (this.ferme || this.verificationEnCours || !this.p.pret) return;
    // Viewed as another person, the document shows only what they see: wait.
    if (this.p.vueEnTantQue) return;
    if (this.exo.acces) this.suivreAccesDoc();
    const e = this.entrees();
    if (!force && e === this.entreesVues) return;
    this.entreesVues = e;
    let n = 0;
    for (const c of this.exo.criteres) {
      if (c.mutation) continue;
      const r = this.verifierUn(c);
      this.appliquer(c, r);
      if (r.ok) n++;
    }
    const sansMutation = this.exo.criteres.filter((c) => !c.mutation);
    const avecMutation = this.exo.criteres.filter((c) => c.mutation);
    // The document changed since the last full check: results with a mutation are unknown again.
    const aJour = this.sigVerifiee === this.signature();
    if (!aJour && !this.reussi) for (const c of avecMutation) {
      const e = this.criteres.find((x) => x.id === c.id)!;
      e.ok = null; e.message = undefined;
    }
    this.detecterErreur();
    if (n > this.dernierOk) this.derniereProgression = Date.now();
    this.dernierOk = n;
    const tousSansMutation = n === sansMutation.length;
    if (tousSansMutation && !avecMutation.length) this.marquerReussi();
    else if (tousSansMutation && avecMutation.length && !aJour && !this.reussi) {
      clearTimeout(this.timerAuto);
      this.timerAuto = setTimeout(() => this.verifier(true), 900);
    }
    this.emit();
  }

  /**
   * Full check: every criterion, mutations included. `auto` when it runs on
   * its own (a failure is then not counted against the learner).
   */
  async verifier(auto = false): Promise<boolean> {
    if (this.ferme) return this.reussi;
    if (this.p.vueEnTantQue) {
      if (auto) return this.reussi;
      // « Vérifier » brings the learner back to their own view.
      await this.p.voirEnTantQue(null);
    }
    // A check already running: an automatic one shares it, an explicit one
    // waits for it, then checks the document as it is now.
    if (this.enCours) {
      if (auto && this.sigEnCours === this.signature()) return this.enCours;
      await this.enCours.catch(() => {});
      if (this.ferme) return this.reussi;
    }
    // The document changed during the check (the learner kept working):
    // its result is stale, check again.
    for (let i = 0; ; i++) {
      this.sigEnCours = this.signature();
      this.enCours = this.verifierTout(auto);
      let ok: boolean;
      try { ok = await this.enCours; } finally { this.enCours = null; }
      if (this.ferme || i === 2 || this.sigEnCours === this.signature()) return ok;
    }
  }
  private enCours: Promise<boolean> | null = null;
  private sigEnCours = '';

  private async verifierTout(auto: boolean): Promise<boolean> {
    clearTimeout(this.timerAuto);
    if (this.exo.acces) this.suivreAccesDoc();
    this.verificationEnCours = true;
    this.emit();
    try {
      for (const c of this.exo.criteres) {
        if (!c.mutation) { this.appliquer(c, this.verifierUn(c)); continue; }
        let r: Resultat;
        try {
          r = await this.p.essayerPuisAnnuler(c.mutation(this.ctx), () => this.verifierUn(c));
        } catch (e) {
          console.warn(`Mutation ${c.id}`, e);
          r = { ok: false, cle: 'mutation' };
        }
        this.appliquer(c, r);
      }
      this.sigVerifiee = this.signature();
      this.detecterErreur();
      const tout = this.criteres.every((c) => c.ok);
      if (tout) this.marquerReussi();
      else if (!auto) this.echecs++;
      return tout;
    } finally {
      this.verificationEnCours = false;
      this.emit();
    }
  }

  private marquerReussi() {
    if (this.reussi) return;
    this.reussi = true;
    this.erreur = null;
    this.emit();
  }
}
