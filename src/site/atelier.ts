// The right-hand panel (PRD §5, "Mise en page"): the live Grist, kept
// loaded while the learner reads; during an exercise, the instructions and
// the list of criteria above it, ticking themselves live, and the help:
// hints in 3 levels, "Montrez-moi", "Passer en l'état corrigé".
import { PanneauGrist } from '../grist/panneau';
import { InspectionDoc } from '../grist/inspection';
import { Reperes } from '../grist/reperes';
import { chargerEtat, departDe, etatDef } from '../exercices/etat';
import { exercice, Exercice, CODES } from '../exercices/registre';
import { SessionExercice } from '../exercices/moteur';
import { Demo } from '../exercices/demo';
import { jouerScenarios, ResultatScenario } from '../exercices/scenarios';
import type { ConfigAcces } from '../exercices/acces';
import { el, esc, html, raw, $, annoncer } from './dom';
import { maj, progression, enregistrerMaintenant } from './progression';
import { CONTENU, item } from './contenu';
import { ecrireAccesDoc, lireAccesDoc, accesVideDoc } from '../exercices/acces-doc';
import { lancerChrono } from './chrono';
import { lancerReperage } from './reperage';
import { lancerModelisation } from './modelisation';
import { terminerExercice } from './exercice-integre';

const LIBELLES_TYPES: Record<string, string> = {
  'pas-a-pas': 'Pas à pas', 'a-vous': 'À vous', debogage: 'Débogage', refonte: 'Refonte', reperage: 'Repérage',
  modelisation: 'Modélisation', chrono: 'Défi chrono', examen: 'Examen',
};
export const libelleType = (t: string) => LIBELLES_TYPES[t] ?? t;

type Mode = 'vide' | 'bac' | 'exercice' | 'autre';

export class Atelier {
  readonly root: HTMLElement;
  readonly panneau: PanneauGrist;
  readonly reperes: Reperes;
  private tete: HTMLElement;
  private corps: HTMLElement;
  private gristBox: HTMLElement;
  private autreBox: HTMLElement;
  private voile: HTMLElement;
  mode: Mode = 'vide';
  /** Id of the state loaded in the panel (sandbox), or of the exercise. */
  charge = '';
  session: SessionExercice | null = null;
  exo: Exercice | null = null;
  private demo: Demo | null = null;
  private indicesVus = 0;
  /** Exam: the steps whose hint was shown (each one counted once). */
  private indicesExamen: string[] = [];
  private verifieUneFois = false;
  private aideProposee = false;
  private minuteurAide: any = null;
  private sauvegarde: any = null;
  /** What the last save contained, so that an unchanged document is not saved again. */
  private dernierSauve = '';
  private resultatsScenarios: ResultatScenario[] | null = null;
  private chargementEnCours: Promise<void> = Promise.resolve();
  private arretAutre: (() => void) | null = null;
  /** Called when an exercise is passed or seen (to refresh the course). */
  onFin: (id: string) => void = () => {};
  /** Called when an exercise opens or closes (to refresh the cards in the course). */
  onChangement: () => void = () => {};
  /** Called by « Continuer le cours » after a passed exercise: back to the text, after the exercise. */
  onContinuer: (id: string) => void = () => {};
  examen: { onResultat(r: ResultatScenario[], session: SessionExercice): void; indice(): void } | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    root.innerHTML = '';
    this.tete = el('div', { class: 'fg-atelier-tete' });
    this.gristBox = el('div', { class: 'fg-grist' });
    this.autreBox = el('div', { class: 'fg-autre', hidden: true });
    this.voile = el('div', { class: 'fg-voile', role: 'status', 'aria-live': 'polite' });
    this.corps = el('div', { class: 'fg-atelier-corps' }, this.gristBox, this.autreBox, this.voile);
    root.append(this.tete, this.corps);
    this.panneau = new PanneauGrist(this.gristBox);
    this.reperes = new Reperes(this.panneau);
    this.panneau.onActivite(() => this.planifierSauvegarde());
    // Closing or leaving the tab must not lose the last edits. Grist drops
    // its document as soon as the page starts unloading: save on the first
    // signal (beforeunload, then Grist's own frame), then write at once.
    const partir = () => { this.sauverTravail(); enregistrerMaintenant(); };
    addEventListener('beforeunload', partir);
    this.panneau.onVueEnTantQue = () => this.rendreEtat();
    this.panneau.onDepart(partir);
    addEventListener('pagehide', enregistrerMaintenant);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enregistrerMaintenant(); });
  }

  private voiler(texte: string | null) {
    this.voile.textContent = texte ?? '';
    this.voile.classList.toggle('visible', !!texte);
  }

  /** Runs one load at a time. */
  private async exclusif(f: () => Promise<void>) {
    const prev = this.chargementEnCours;
    let fin!: () => void;
    this.chargementEnCours = new Promise((r) => { fin = r; });
    try { await prev; await f(); } finally { fin(); }
  }

  // ---------- Sandbox ----------

  /** Shows a chapter's sandbox document, unless an exercise is open. */
  async bacASable(etatId: string | undefined, titre: string, force = false) {
    if (!force && this.mode === 'exercice') return;
    const id = etatId ?? 'vide';
    if (!force && this.mode === 'bac' && this.charge === id && this.panneau.pret) { this.rendreTeteBac(titre); return; }
    await this.exclusif(async () => {
      this.fermerSession();
      this.mode = 'bac';
      this.charge = id;
      this.rendreTeteBac(titre);
      this.montrer('grist');
      this.voiler('Chargement de Grist…');
      try {
        if (etatId) await chargerEtat(this.panneau, etatId);
        else await chargerEtat(this.panneau, { id: 'vide', tables: [{ id: 'Table1', cols: [{ id: 'A' }, { id: 'B' }, { id: 'C' }], lignes: [] }] });
      } catch (e: any) { this.voiler(`Grist n'a pas pu se charger : ${e.message}`); throw e; }
      this.voiler(null);
    });
  }

  private rendreTeteBac(titre: string) {
    this.tete.innerHTML = '';
    this.tete.append(el('div', { class: 'fg-bac' },
      el('p', { class: 'fg-bac-titre' }, el('span', { class: 'fr-icon-test-tube-line', 'aria-hidden': 'true' }), ' Grist en direct'),
      el('p', { class: 'fg-bac-texte' }, `Document d'essai du chapitre « ${titre} ». Vos manipulations ne sont pas notées.`),
      el('button', { class: 'fr-btn fr-btn--tertiary fr-btn--sm fr-icon-refresh-line fr-btn--icon-left', type: 'button', onclick: () => this.bacASable(this.charge === 'vide' ? undefined : this.charge, titre, true) }, 'Remettre à zéro'),
    ));
  }

  private montrer(quoi: 'grist' | 'autre') {
    this.gristBox.hidden = quoi !== 'grist';
    this.autreBox.hidden = quoi !== 'autre';
  }

  // ---------- Exercises ----------

  async ouvrirExercice(id: string, opts: { reprendre?: boolean; continuer?: boolean } = {}) {
    const exo = exercice(id);
    await this.exclusif(async () => {
      this.fermerSession();
      this.exo = exo;
      this.mode = 'exercice';
      this.charge = id;
      this.indicesVus = progression().exercices[id]?.indices ?? 0;
      this.indicesExamen = exo.type === 'examen' ? [...(progression().examen.indicesVus ?? [])] : [];
      this.verifieUneFois = false;
      this.aideProposee = false;
      this.resultatsScenarios = null;
      maj((p) => { p.exercices[id] ??= { statut: 'commence', indices: 0, echecs: 0, date: new Date().toISOString() }; });

      if (['chrono', 'reperage', 'modelisation'].includes(exo.type)) {
        this.rendreTeteSimple(exo);
        this.montrer('autre');
        const fin = (ok: boolean) => this.terminer(ok ? 'reussi' : 'vu');
        this.charge = '';
        if (exo.type === 'chrono') this.arretAutre = lancerChrono(this.autreBox, exo.texte as any, fin);
        else if (exo.type === 'reperage') this.arretAutre = lancerReperage(this.autreBox, exo.texte, fin, () => this.compterIndice());
        else this.arretAutre = lancerModelisation(this.autreBox, exo.texte, fin, () => this.compterIndice());
        setTimeout(() => this.onChangement());
        return;
      }

      this.montrer('grist');
      this.voiler("Préparation de l'exercice…");
      let acces: ConfigAcces | undefined;
      const travail = progression().travail;
      try {
        if (opts.reprendre && travail?.exercice === id) {
          await this.panneau.charger({ snapshot: travail.snapshot });
          this.panneau.viderHistorique();
          acces = travail.acces;
        } else if (opts.continuer) {
          // The learner's own document, from the previous exercise.
          this.panneau.viderHistorique();
          acces = this.session?.acces;
        } else {
          acces = (await chargerEtat(this.panneau, departDe(id))).acces;
        }
      } catch (e: any) { this.voiler(`L'exercice n'a pas pu se charger : ${e.message}`); throw e; }
      // Closed (or replaced) while loading: nothing more to do.
      if (this.exo !== exo || this.mode !== 'exercice') { this.voiler(null); return; }
      if (exo.acces) {
        // The rules live in the document, edited in Grist's own page.
        if (exo.acces.depart && accesVideDoc(lireAccesDoc(this.panneau.docData))) {
          await ecrireAccesDoc(this.panneau, exo.acces.depart);
          this.panneau.viderHistorique();
        }
        acces = undefined;
      }
      this.session = new SessionExercice(exo, this.panneau, acces);
      this.session.onChange(() => this.rendreEtat());
      this.rendreTete();
      // « Voir en tant que » offers the people of the club.
      this.panneau.personnes = exo.acces?.utilisateurs ?? null;
      this.voiler(null);
      this.session.ecouter();
      this.minuteurAide = setInterval(() => this.proposerAide(), 10000);
      this.panneau.focus();
      annoncer(`Exercice ouvert : ${exo.texte.titre}`);
    });
    this.onChangement();
  }

  /** The state the next exercise starts from is this one's solution: the learner may continue with their own document. */
  peutContinuerVers(id: string): boolean {
    const d = CODES.get(id)?.depart;
    if (!d || !this.session?.reussi) return false;
    const def = etatDef(d);
    return typeof def.base === 'object' && def.base.apres === this.session.exo.id && !def.tables?.length && !def.actions;
  }

  fermerExercice() {
    const etait = this.mode === 'exercice';
    this.fermerSession();
    this.mode = 'vide';
    this.charge = '';
    this.exo = null;
    this.tete.innerHTML = '';
    if (etait) this.onChangement();
  }

  /** The exercise currently open in the panel, if any. */
  get exerciceOuvert(): string | null { return this.mode === 'exercice' ? this.exo?.id ?? null : null; }

  private fermerSession() {
    clearTimeout(this.sauvegarde);
    this.sauvegarde = null;
    this.dernierSauve = '';
    this.demo?.arreter();
    this.demo = null;
    this.session?.fermer();
    this.reperes.effacer();
    clearInterval(this.minuteurAide);
    this.arretAutre?.();
    this.arretAutre = null;
    this.panneau.personnes = null;
    if (this.panneau.vueEnTantQue) this.panneau.voirEnTantQue(null).catch((e) => console.warn(e));
    this.montrer('grist');
    this.autreBox.innerHTML = '';
  }

  /** The document's state, cheaply: changes when the learner edits it. */
  private signature() {
    const h = this.panneau.historique();
    return `${h.taille}|${h.position}|${JSON.stringify(this.session?.acces ?? null)}`;
  }

  // Called after every action, and every 600 ms by the panel's polling: a
  // save is only planned when the document changed, and a planned one is not
  // pushed back, or it would never happen.
  private planifierSauvegarde() {
    if (this.mode !== 'exercice' || !this.session || this.demo || this.sauvegarde) return;
    if (this.signature() === this.dernierSauve) return;
    this.sauvegarde = setTimeout(() => this.sauverTravail(), 2000);
  }

  /** Keeps the learner's document, for « Reprendre ». */
  private sauverTravail() {
    clearTimeout(this.sauvegarde);
    this.sauvegarde = null;
    if (this.mode !== 'exercice' || !this.session || this.demo || this.session.reussi) return;
    // Saved access rules reopen the document, which empties the undo history.
    const regles = !!this.session.exo.acces && !accesVideDoc(lireAccesDoc(this.panneau.docData));
    if (this.panneau.historique().taille === 0 && !regles) return;
    const sig = this.signature();
    if (sig === this.dernierSauve) return;
    try {
      const snapshot = this.panneau.instantane();
      maj((p) => { p.travail = { exercice: this.session!.exo.id, snapshot, acces: this.session!.acces, date: new Date().toISOString() }; });
      this.dernierSauve = sig;
    } catch (e) { console.warn(e); }
  }

  /** The learner went to another chapter: close the exercise, keeping their work to resume it. */
  laisserExercice() {
    if (this.mode !== 'exercice') return;
    this.sauverTravail();
    this.fermerExercice();
  }

  private compterIndice() {
    if (!this.exo) return;
    const id = this.exo.id;
    maj((p) => { const e = p.exercices[id]; if (e) e.indices++; if (this.exo?.type === 'examen') p.examen.indices++; });
  }

  private terminer(statut: 'reussi' | 'vu') {
    if (!this.exo) return;
    const id = this.exo.id;
    terminerExercice(id, statut);
    this.onFin(id);
  }

  // ---------- Rendering ----------

  private rendreTeteSimple(exo: Exercice) {
    this.tete.innerHTML = '';
    this.tete.append(el('div', { class: 'fg-exo-titre' },
      el('p', { class: 'fr-badge fr-badge--sm fr-badge--purple-glycine' }, libelleType(exo.type)),
      el('h2', {}, exo.texte.titre),
      el('button', { class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-close-line fr-btn--icon-left', type: 'button', onclick: () => this.quitter() }, 'Fermer'),
    ), el('div', { class: 'fg-consigne fr-text--sm', html: exo.texte.consigne }));
  }

  quitter = () => { this.sauverTravail(); this.fermerExercice(); this.onQuitter(); };
  /** Done: close the exercise and go back to the course, just after it. */
  continuer = () => { const id = this.exo?.id; this.quitter(); if (id) this.onContinuer(id); };
  onQuitter: () => void = () => {};

  private rendreTete() {
    const exo = this.exo!;
    const examen = exo.type === 'examen';
    this.tete.innerHTML = '';
    const ouvert = !progression().exercices[exo.id] || progression().exercices[exo.id].statut === 'commence';
    this.tete.append(...[
      el('div', { class: 'fg-exo-titre' },
        el('p', { class: 'fr-badge fr-badge--sm fr-badge--purple-glycine' }, libelleType(exo.type)),
        el('h2', {}, exo.texte.titre),
        examen ? null : el('button', { class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-close-line fr-btn--icon-left', type: 'button', onclick: () => this.quitter() }, 'Fermer'),
      ),
      el('details', { class: 'fg-consigne', open: ouvert || examen }, el('summary', {}, 'Consigne'), el('div', { class: 'fr-text--sm', html: exo.texte.consigne })),
      exo.acces ? el('p', { class: 'fr-text--sm fg-note fg-regles-lien' },
        'Les règles se règlent dans Grist : ',
        el('button', { type: 'button', class: 'fr-link fr-icon-eye-line fr-link--icon-left', onclick: () => this.ouvrirRegles() }, 'Outils › Permissions avancées'),
        '. Pensez à enregistrer.') : null,
      el('div', { class: 'fg-etat' }),
      el('div', { class: 'fg-aide' }),
      el('div', { class: 'fg-actions' }),
    ].filter((x) => !!x) as HTMLElement[]);
    this.rendreEtat();
    this.rendreAide();
  }

  /** Grist's access rules page, as the learner. */
  private async ouvrirRegles() {
    try {
      await this.panneau.voirEnTantQue(null);
      await this.panneau.gd?.openDocPage('acl');
    } catch (e) { console.warn(e); }
    this.panneau.focus();
  }

  private rendreEtat() {
    const s = this.session;
    const box = $('.fg-etat', this.tete);
    if (!s || !box || !this.exo) return;
    const exo = this.exo;
    const examen = exo.type === 'examen';
    const montrerEchecs = this.verifieUneFois;
    const liste = s.criteres.map((c) => {
      const etat = c.ok === true ? 'ok' : c.ok === false && montrerEchecs ? 'ko' : 'attente';
      const icone = etat === 'ok' ? 'fr-icon-checkbox-circle-fill' : etat === 'ko' ? 'fr-icon-close-circle-fill' : 'fr-icon-circle-line';
      const lien = c.lien ? (c.lien.startsWith('#') ? c.lien : `#/chapitre/${exo.texte.chapitre}#${c.lien}`) : '';
      return html`<li class="fg-critere fg-critere--${etat}">
        <span class="${icone}" aria-hidden="true"></span>
        <span><span class="fr-sr-only">${etat === 'ok' ? 'Rempli : ' : etat === 'ko' ? 'Pas encore : ' : 'À faire : '}</span>${c.libelle}${c.avecMutation && c.ok === null ? html` <span class="fg-note">(vérifié au clic sur « Vérifier »)</span>` : ''}
        ${etat === 'ko' && c.message ? html`<span class="fg-diagnostic">${raw(esc(c.message))}${lien && !examen ? html` <a href="${lien}">Revoir le cours</a>` : ''}</span>` : ''}</span>
      </li>`;
    });
    const erreur = s.erreur && (montrerEchecs || this.panneau.historique().taille > 0) && !s.reussi
      ? html`<div class="fr-alert fr-alert--warning fr-alert--sm fg-erreur"><p>${s.erreur.message}</p></div>` : '';
    const reussite = s.reussi && !examen ? html`<div class="fr-alert fr-alert--success fg-reussite" role="status">
        <h3 class="fr-alert__title">Bravo, exercice réussi !</h3>${raw(exo.texte.reussite)}
        <p class="fg-suite"></p></div>` : '';
    const vue = this.panneau.vueEnTantQue;
    const enTantQue = vue ? html`<div class="fr-notice fr-notice--info fg-en-tant-que"><p>Vous voyez le document en tant que <strong>${exo.acces?.utilisateurs.find((u) => u.email === vue)?.nom ?? vue}</strong>. La vérification reprendra quand vous reviendrez à votre vue (« Voir en tant que vous-même », dans le bandeau jaune).</p></div>` : '';
    box.innerHTML = html`${enTantQue}<ul class="fg-criteres" aria-label="Critères de réussite">${liste}</ul>${erreur}${reussite}${this.rendreScenarios()}`.s;
    if (s.reussi && !examen) {
      const statutAvant = progression().exercices[exo.id]?.statut;
      if (statutAvant !== 'reussi') { this.terminer('reussi'); annoncer('Exercice réussi'); }
      this.rendreSuite($('.fg-suite', box)!);
    }
    this.rendreActions();
  }

  private rendreScenarios() {
    const r = this.resultatsScenarios;
    if (!r) return '';
    return html`<div class="fg-scenarios"><h3 class="fr-h6">La vie de la mairie, jouée sur votre document</h3><ol>${r.map((x) => html`
      <li class="fg-critere fg-critere--${x.ok ? 'ok' : 'ko'}"><span class="${x.ok ? 'fr-icon-checkbox-circle-fill' : 'fr-icon-close-circle-fill'}" aria-hidden="true"></span>
      <span>${x.libelle}${x.obligatoire ? '' : ' (facultatif)'}${!x.ok && x.message ? html`<span class="fg-diagnostic">${x.message}${x.chapitre ? html` <a href="#/chapitre/${x.chapitre}">Chapitre à revoir</a>` : ''}</span>` : ''}</span></li>`)}</ol></div>`;
  }

  private rendreSuite(box: HTMLElement) {
    const exo = this.exo!;
    const chap = item(exo.texte.chapitre);
    const k = chap?.exercices.indexOf(exo.id) ?? -1;
    const suivantId = chap && k >= 0 ? chap.exercices[k + 1] : undefined;
    box.innerHTML = '';
    // The course goes on after the exercise: that is the main way out.
    // A TP has no text after its exercise: its page is the statement.
    if (chap && chap.kind !== 'tp') box.append(el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-icon-arrow-down-line fr-btn--icon-right', onclick: () => this.continuer() }, 'Continuer le cours'));
    if (suivantId && CONTENU.exercices[suivantId] && !['reperage', 'modelisation'].includes(CONTENU.exercices[suivantId].type)) {
      const continuer = this.peutContinuerVers(suivantId);
      box.append(' ', el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-btn--secondary fr-icon-arrow-right-line fr-btn--icon-right', onclick: () => this.ouvrirExercice(suivantId, { continuer }) }, 'Exercice suivant'));
      if (continuer) box.append(el('span', { class: 'fg-note' }, ' Vous continuez avec votre propre document.'));
    }
  }

  private rendreActions() {
    const box = $('.fg-actions', this.tete);
    const s = this.session;
    if (!box || !s || !this.exo) return;
    const examen = this.exo.type === 'examen';
    const occupe = s.verificationEnCours || !!this.demo;
    box.innerHTML = '';
    const b = (texte: string, cls: string, f: () => void, dis = false) => el('button', { type: 'button', class: `fr-btn fr-btn--sm ${cls}`, onclick: f, disabled: dis || occupe }, texte);
    box.append(
      b(s.verificationEnCours ? 'Vérification…' : examen ? 'Vérifier mon document' : 'Vérifier', 'fr-icon-check-line fr-btn--icon-left', () => this.verifier()),
      b(examen ? 'Indice' : `Indice${this.indicesVus ? ` (${Math.min(this.indicesVus, 3)}/3)` : ''}`, 'fr-btn--secondary fr-icon-lightbulb-line fr-btn--icon-left', () => this.indiceSuivant(), !examen && this.indicesVus >= 3),
    );
    if (!examen) {
      box.append(
        b('Montrez-moi', 'fr-btn--tertiary fr-icon-play-circle-line fr-btn--icon-left', () => this.montrezMoi(), !this.exo.solution.length),
        b("Passer en l'état corrigé", 'fr-btn--tertiary fr-icon-arrow-right-line fr-btn--icon-left', () => this.etatCorrige(), !this.exo.solution.length),
        b('Recommencer', 'fr-btn--tertiary-no-outline fr-icon-refresh-line fr-btn--icon-left', () => this.recommencer()),
      );
    }
    if (this.demo) box.append(this.controlesDemo());
  }

  // ---------- Help ----------

  async verifier() {
    const s = this.session;
    if (!s) return;
    this.voiler('Vérification…');
    // After the first check, the results matter more than the instructions.
    const consigne = $('.fg-consigne', this.tete) as HTMLDetailsElement | null;
    if (consigne && !this.verifieUneFois) consigne.open = false;
    this.verifieUneFois = true;
    try {
      const ok = await s.verifier();
      maj((p) => { const e = p.exercices[s.exo.id]; if (e && !ok) e.echecs++; });
      if (this.exo?.type === 'examen' && this.exo.scenarios?.length) {
        this.resultatsScenarios = await jouerScenarios(this.panneau, this.exo, s.ctx);
        this.examen?.onResultat(this.resultatsScenarios, s);
      }
      annoncer(ok ? 'Tous les critères sont remplis.' : `${s.criteres.filter((c) => !c.ok).length} critère(s) ne sont pas encore remplis.`);
    } finally {
      this.voiler(null);
      this.rendreEtat();
    }
  }

  private proposerAide() {
    const s = this.session;
    if (!s || s.reussi || this.indicesVus > 0 || this.aideProposee) return;
    if (Date.now() - s.derniereProgression > 3 * 60_000 || s.echecs >= 2) {
      this.aideProposee = true;
      this.rendreAide();
      annoncer("Besoin d'un coup de pouce ? Un indice est disponible.");
    }
  }

  private indiceSuivant() {
    if (!this.exo) return;
    const examen = this.exo.type === 'examen';
    if (examen) {
      // Exam: level 1 hints only, one per step, the first step not done
      // yet; each one is counted once.
      const t = this.exo.texte;
      const etape = this.session?.criteres.find((c) => !c.ok && t.criteres[c.id]?.indice && !this.indicesExamen.includes(c.id))
        ?? this.session?.criteres.find((c) => t.criteres[c.id]?.indice && !this.indicesExamen.includes(c.id));
      if (!etape) { annoncer('Vous avez vu tous les indices.'); return; }
      this.indicesExamen.push(etape.id);
      this.indicesVus = this.indicesExamen.length;
      this.compterIndice();
      maj((p) => { p.examen.indicesVus = [...this.indicesExamen]; });
      this.examen?.indice();
    } else {
      if (this.indicesVus >= 3) return;
      this.indicesVus++;
      this.compterIndice();
    }
    this.rendreAide();
    this.rendreActions();
    ($('.fg-aide', this.tete)?.lastElementChild as HTMLElement | null)?.scrollIntoView({ block: 'nearest' });
    if (this.indicesVus === 2 && this.exo.texte.repere) this.reperes.montrer(this.exo.texte.repere, undefined, { voile: false });
  }

  private rendreAide() {
    const box = $('.fg-aide', this.tete);
    if (!box || !this.exo) return;
    const t = this.exo.texte;
    box.innerHTML = '';
    if (this.aideProposee && !this.indicesVus) {
      box.append(el('div', { class: 'fr-notice fr-notice--info fg-proposition' }, el('div', { class: 'fr-container' }, el('p', {}, "Besoin d'un coup de pouce ? ",
        el('button', { type: 'button', class: 'fr-link', onclick: () => this.indiceSuivant() }, 'Voir un indice')))));
    }
    if (this.exo.type === 'examen') {
      for (const id of this.indicesExamen) {
        const c = t.criteres[id];
        if (c?.indice) box.append(el('div', { class: 'fg-indice' }, el('p', { class: 'fg-indice-titre' }, `Indice · ${c.libelle}`), el('div', { html: c.indice })));
      }
      return;
    }
    const n = this.indicesVus;
    const titres = ['Une piste', "Où aller", 'La solution détaillée'];
    for (let i = 0; i < n; i++) {
      const extra = i === 1 && t.repere ? el('button', { type: 'button', class: 'fr-link fr-icon-eye-line fr-link--icon-left', onclick: () => this.reperes.montrer(t.repere!, undefined, { voile: false }) }, 'Montrer dans Grist') : null;
      const etapes = i === 2 && this.exo.solution.length ? el('ol', { class: 'fg-etapes' }, ...this.exo.solution.map((e) => el('li', {}, t.etapes?.[e.id] ?? e.id))) : null;
      box.append(el('div', { class: 'fg-indice' }, el('p', { class: 'fg-indice-titre' }, `Indice ${i + 1} · ${titres[i]}`), el('div', { html: t.indices[i] }), extra, etapes));
    }
  }

  async recommencer() {
    if (!this.exo) return;
    if (this.panneau.historique().taille > 0 && !confirm("Recommencer l'exercice ? Vos modifications seront perdues.")) return;
    maj((p) => { if (p.travail?.exercice === this.exo!.id) delete p.travail; });
    await this.ouvrirExercice(this.exo.id);
  }

  async etatCorrige() {
    const exo = this.exo;
    if (!exo || !confirm("Charger la correction ? L'exercice sera marqué « vu », et non « réussi ». Vous pourrez toujours continuer.")) return;
    await this.exclusif(async () => {
      this.voiler('Chargement de la correction…');
      try {
        const { acces } = await chargerEtat(this.panneau, { id: `corrige:${exo.id}`, base: { apres: exo.id } });
        this.session?.setAcces(acces);
      } finally { this.voiler(null); }
    });
    if (progression().exercices[exo.id]?.statut !== 'reussi') this.terminer('vu');
    this.session?.evaluer();
    annoncer("La correction est chargée. L'exercice est marqué « vu ».");
  }

  // ---------- Montrez-moi ----------

  private async montrezMoi() {
    const exo = this.exo;
    const s = this.session;
    if (!exo || !s) return;
    let depuisDocument = false;
    if (Demo.peutContinuer(exo) && this.panneau.historique().taille > 0) {
      depuisDocument = confirm('Continuer la démonstration depuis votre document ?\n\nOK : continuer depuis votre document.\nAnnuler : rejouer depuis le début.');
    }
    if (!depuisDocument) {
      this.voiler('Préparation de la démonstration…');
      const { acces } = await chargerEtat(this.panneau, departDe(exo.id));
      s.setAcces(acces);
      this.voiler(null);
    }
    const legende = el('p', { class: 'fg-demo-legende', 'aria-live': 'polite' });
    this.demo = new Demo(this.panneau, exo, (e) => {
      legende.textContent = e.fini ? 'Démonstration terminée. À vous de jouer !' : `Étape ${e.index + 1}/${e.total} · ${e.legende}`;
      if (e.fini) { this.demo = null; this.rendreActions(); $('.fg-actions', this.tete)?.append(legende); }
    });
    this.rendreActions();
    $('.fg-actions', this.tete)?.append(legende);
    // The demonstration shows the rules where the learner sets them: Grist's page.
    await this.demo?.jouer(depuisDocument, s.acces, async (a) => {
      await ecrireAccesDoc(this.panneau, a);
      await this.ouvrirRegles();
    });
  }

  private controlesDemo() {
    const d = this.demo!;
    const pause = el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-btn--secondary', onclick: () => { if (d.enPause) d.reprendre(); else d.pause(); pause.textContent = d.enPause ? 'Reprendre' : 'Pause'; } }, 'Pause');
    const vitesse = el('select', { class: 'fr-select fg-vitesse', 'aria-label': 'Vitesse de la démonstration', onchange: (e: Event) => { d.vitesse = Number((e.target as HTMLSelectElement).value); } },
      ...[['0.5', 'Lente'], ['1', 'Normale'], ['2', 'Rapide']].map(([v, l]) => el('option', { value: v, selected: v === String(d.vitesse) }, l)));
    const stop = el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-btn--tertiary', onclick: () => d.arreter() }, 'Arrêter');
    return el('div', { class: 'fg-demo' }, el('span', { class: 'fg-demo-titre' }, 'Démonstration'), pause, vitesse, stop);
  }

  // ---------- Live highlights from the course ----------

  montrerRepere(cible: string, texte?: string) {
    if (!this.panneau.pret) return false;
    const ok = this.reperes.montrer(cible, texte);
    if (ok) setTimeout(() => this.reperes.effacer(), 6000);
    return ok;
  }

  get contenuGlossaire() { return CONTENU.glossaire; }
}
