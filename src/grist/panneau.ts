// The live Grist panel: grist-static (Grist and its Python engine, in the
// browser, no server) in an iframe. It is created once and kept while the
// learner navigates; loading another starting state boots a new document in
// the same place.
//
// Documents are loaded either from a CSV (first build of a starting state) or
// from a snapshot: the whole SQLite file in base64. grist-static saves such a
// snapshot in sessionStorage on `pagehide` when `testRefreshPersistence` is
// on, and reads it back at boot (see prototypes/DECISIONS.md).
//
// Grist internals used here (pinned grist-static version, covered by tests):
// gristDocPageModel.gristDoc, docData, _undoStack, cursorPosition.

declare const bootstrapGrist: (opts: any) => void;

export const DOC_ID = 'formation-grist';
const SNAP_KEY = 'grist-static-snap-' + DOC_ID;

export type Action = any[];
export type Source = { csv: string; snapshot?: undefined } | { snapshot: string; csv?: undefined };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function until<T>(fn: () => T | undefined | null | false, timeout = 60000, what = 'Grist'): Promise<T> {
  const t0 = Date.now();
  for (;;) {
    let v: any;
    try { v = fn(); } catch { v = undefined; }
    if (v) return v;
    if (Date.now() - t0 > timeout) throw new Error(`${what} : délai dépassé`);
    await wait(40);
  }
}

export class PanneauGrist {
  readonly host: HTMLElement;
  win: any = null;
  iframe: HTMLIFrameElement | null = null;
  private listeners = new Set<() => void>();
  private departs = new Set<() => void>();
  private generation = 0;
  /** Number of loads since the page opened (a load replaces the document). */
  get chargement() { return this.generation; }

  constructor(host: HTMLElement) {
    this.host = host;
  }

  get gd(): any { return this.win?.gristDocPageModel?.gristDoc?.get(); }
  get docData(): any { return this.gd?.docData; }

  private versionDocument = 0;
  private suivis = new WeakSet<object>();
  /**
   * Changes whenever the document's content may have changed: an action
   * (the learner's, an undo, one from outside), a table loaded, a reopened
   * document. Moving the cursor or opening a page does not change it.
   */
  get version(): string {
    const dd = this.docData;
    if (dd && !this.suivis.has(dd)) {
      this.suivis.add(dd);
      this.versionDocument++;
      const recevoir = dd.receiveAction.bind(dd);
      dd.receiveAction = (a: any) => { this.versionDocument++; return recevoir(a); };
      const charger = dd.fetchTable.bind(dd);
      dd.fetchTable = async (...args: any[]) => { try { return await charger(...args); } finally { this.versionDocument++; } };
    }
    return `${this.generation}.${this.versionDocument}`;
  }
  get pret(): boolean { return !!this.gd; }

  /** Boots a new document in the panel. */
  async charger(source: Source): Promise<void> {
    const gen = ++this.generation;
    this.win = null;
    this.host.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'grist-host';
    this.host.appendChild(el);
    // Grist reopens a document where its cursor last was, and our document
    // always has the same id: forget it.
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('grist-last-position')) localStorage.removeItem(k);
      if (source.snapshot) sessionStorage.setItem(SNAP_KEY, source.snapshot);
      else sessionStorage.removeItem(SNAP_KEY);
    } catch {}
    const opts: any = { name: 'Formation Grist', element: el, testRefreshPersistence: true, fakeDocId: DOC_ID };
    if (source.csv !== undefined) opts.initialContent = source.csv;
    bootstrapGrist(opts);
    const iframe = await until(() => el.querySelector('iframe') as HTMLIFrameElement | null);
    iframe.title = 'Grist en direct';
    const win: any = await until(() => {
      if (gen !== this.generation) throw new Error('remplacé');
      const w: any = iframe.contentWindow;
      return w?.gristDocPageModel?.gristDoc?.get() && w.document.querySelector('.field_clip, .test-viewsection-blank, .test-forms-editor') ? w : null;
    });
    try { sessionStorage.removeItem(SNAP_KEY); } catch {}
    if (gen !== this.generation) throw new Error('remplacé');
    this.iframe = iframe;
    this.win = win;
    await this.chargerTables();
    this.installerStyles();
    const fire = async () => {
      if (gen !== this.generation) return;
      await this.chargerTables();
      this.listeners.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
    };
    win.document.addEventListener('keyup', fire, true);
    win.document.addEventListener('mouseup', fire, true);
    win.document.addEventListener('change', fire, true);
    this.docData.sendActionsDoneEmitter?.addListener?.(() => setTimeout(fire, 30));
    // The cursor, panels and pages also change without actions.
    const poll = setInterval(() => (gen === this.generation ? fire() : clearInterval(poll)), 600);
    // When the tab closes, the browser unloads this frame before the course's
    // page: its own events are the last moment the document can be read.
    // instantane() dispatches an untrusted pagehide: ignore it.
    const depart = (e: Event) => {
      if (!e.isTrusted || gen !== this.generation) return;
      this.departs.forEach((f) => { try { f(); } catch (err) { console.error(err); } });
    };
    win.addEventListener('pagehide', depart);
    this.intercepterVoirEnTantQue(win);
    this.personnes = this._personnes;
    win.document.addEventListener('visibilitychange', (e: Event) => { if (win.document.visibilityState === 'hidden') depart(e); });
  }

  /**
   * The people « Voir en tant que » offers, besides those of a user
   * attribute table (Profs): the club of the exercise. Grist's own rules
   * engine then shows the document as them (scripts/patch-grist.mjs).
   */
  set personnes(liste: { email: string; nom: string; acces: string }[] | null) {
    this._personnes = liste;
    if (this.win) this.win.__fgPersonnes = liste?.map((u) => ({ id: 0, email: u.email, name: u.nom, access: u.acces })) ?? undefined;
  }
  private _personnes: { email: string; nom: string; acces: string }[] | null = null;

  /** The e-mail the document is viewed as, or null (the learner's own view). */
  get vueEnTantQue(): string | null { return this.win?.__fgVoirComme ?? null; }
  /** Called when the person viewed as changes. */
  onVueEnTantQue: ((email: string | null) => void) | null = null;

  /** Reopens the document as `email` would see it (null: as the learner). */
  async voirEnTantQue(email: string | null) {
    const w = this.win;
    if (!w || (w.__fgVoirComme ?? null) === email) return;
    w.__fgVoirComme = email ?? undefined;
    // As in Grist, viewing as someone starts from the first page: the rules
    // page is the owner's.
    if (email && this.gd?.activeViewId?.get() === 'acl') {
      const premiere = this.docData.getTable('_grist_Pages').getRecords().sort((a: any, b: any) => a.pagePos - b.pagePos)[0];
      if (premiere) await this.gd.openDocPage(premiere.viewRef);
    }
    const avant = this.gd;
    await w.__staticTestBridge.run({ method: 'post', path: `/api/docs/${DOC_ID}/force-reload` });
    await until(() => this.gd && this.gd !== avant && this.docData, 15000, 'la réouverture du document').catch(() => null);
    await this.chargerTables();
    this.onVueEnTantQue?.(email);
  }

  /**
   * Grist's « Voir en tant que » menus (rules page, yellow banner) change
   * the URL, which a page in a frame cannot do: the panel reopens the
   * document itself.
   */
  private intercepterVoirEnTantQue(win: any) {
    const cible = (t: EventTarget | null): { email: string | null } | null => {
      const e = t instanceof win.Element ? (t as Element) : null;
      const item = e?.closest('.test-acl-user-item');
      if (item) {
        const m = /[\w.+-]+@[\w-]+(\.[\w-]+)+/.exec(item.textContent ?? '');
        return m ? { email: m[0] } : null;
      }
      return e?.closest('.test-revert') ? { email: null } : null;
    };
    const stop = (e: Event) => {
      if (e instanceof win.KeyboardEvent && !['Enter', ' '].includes((e as KeyboardEvent).key)) return;
      const c = cible(e.target);
      if (!c) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.type !== 'click' && e.type !== 'keydown') return;
      // Close Grist's menu, then reopen as that person.
      win.document.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      this.voirEnTantQue(c.email).catch((err) => console.error(err));
    };
    for (const t of ['mousedown', 'pointerdown', 'click', 'keydown']) win.document.addEventListener(t, stop, true);
  }

  /** Called when the tab is hidden or closed, while Grist can still be read. */
  onDepart(cb: () => void): () => void {
    this.departs.add(cb);
    return () => this.departs.delete(cb);
  }

  /** Called after every learner action (and regularly). */
  onActivite(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  async envoyer(actions: Action[]): Promise<any> {
    if (!actions.length) return;
    const res = await this.docData.sendActions(actions);
    await this.chargerTables();
    return res;
  }

  /**
   * Actions on the access rules (_grist_ACLRules, _grist_ACLResources).
   * Grist then reopens the document, as when the learner saves the rules
   * page (scripts/patch-grist.mjs keeps its content): wait for it.
   */
  async envoyerRegles(actions: Action[]): Promise<void> {
    if (!actions.length) return;
    const avant = this.gd;
    await this.docData.sendActions(actions);
    await until(() => this.gd && this.gd !== avant && this.docData, 15000, 'la réouverture du document').catch(() => null);
    await this.chargerTables();
  }

  /**
   * Grist only loads a table's rows in the browser once a page shows it.
   * The checks read every table: load them all.
   */
  async chargerTables() {
    const dd = this.docData;
    if (!dd) return;
    for (const t of dd.getTable('_grist_Tables').getRecords()) {
      const td = dd.getTable(t.tableId);
      // A table hidden by the access rules (« Voir en tant que ») cannot load.
      if (td && !td.isLoaded) await dd.fetchTable(t.tableId).catch((e: any) => { if (!this.vueEnTantQue) throw e; });
    }
  }

  /**
   * Actions sent through grist-static's in-browser API, like a request from
   * outside (a form submission). They are not in the learner's undo history.
   */
  async envoyerHorsHistorique(actions: Action[]): Promise<any> {
    const res = await this.win.__staticTestBridge.applyUserActions(actions);
    await wait(120);
    await this.chargerTables();
    return res;
  }

  /** The learner cannot undo what happened before this call. */
  viderHistorique() {
    const u = this.gd?._undoStack;
    if (u) { u._stack.length = 0; u._pointer = 0; }
  }

  historique(): { taille: number; position: number } {
    const u = this.gd?._undoStack;
    return { taille: u?._stack.length ?? 0, position: u?._pointer ?? 0 };
  }

  /**
   * Applies actions, runs `lire` on the changed document, then undoes them
   * and restores the undo history exactly (prototype P3).
   */
  async essayerPuisAnnuler<T>(etapes: Action[][], lire: () => Promise<T> | T): Promise<T> {
    return this.bacASable(async (b) => {
      for (const a of etapes) await b.appliquer(a);
      return lire();
    });
  }

  /**
   * Runs `fn`, which may change the document, then puts everything back:
   * actions are undone, rows added from outside (a simulated form
   * submission) are removed, and the learner's undo history is restored.
   */
  async bacASable<T>(fn: (b: { appliquer(a: Action[]): Promise<any>; appliquerHorsHistorique(a: Action[]): Promise<any> }) => Promise<T>): Promise<T> {
    const u = this.gd._undoStack;
    const avant = { stack: u._stack.slice(), pointer: u._pointer };
    let envoyees = 0;
    const ajoutsExternes: [string, number][] = [];
    try {
      return await fn({
        appliquer: async (a) => {
          if (!a.length) return;
          const p = u._pointer;
          const res = await this.docData.sendActions(a);
          // Only undo what the undo stack recorded, never a learner's action.
          if (u._pointer > p) envoyees++;
          await this.chargerTables();
          return res;
        },
        appliquerHorsHistorique: async (a) => {
          const res = await this.envoyerHorsHistorique(a);
          a.forEach((act, i) => {
            if (act[0] === 'AddRecord' && typeof res?.retValues?.[i] === 'number') ajoutsExternes.push([act[1], res.retValues[i]]);
          });
          return res;
        },
      });
    } finally {
      for (let i = 0; i < envoyees; i++) await u.sendUndoAction();
      if (ajoutsExternes.length) await this.envoyerHorsHistorique(ajoutsExternes.map(([t, id]) => ['RemoveRecord', t, id]));
      u._stack.length = 0;
      u._stack.push(...avant.stack);
      u._pointer = avant.pointer;
    }
  }

  /** The whole document, as a base64 SQLite file. */
  instantane(): string {
    try { sessionStorage.removeItem(SNAP_KEY); } catch {}
    this.win.dispatchEvent(new this.win.Event('pagehide'));
    const s = sessionStorage.getItem(SNAP_KEY);
    sessionStorage.removeItem(SNAP_KEY);
    if (!s) throw new Error("Impossible d'enregistrer le document");
    return s;
  }

  focus() {
    try { this.iframe?.focus(); this.win?.focus(); this.win?.gristClipboardGrabFocus?.(); } catch {}
  }

  /** Styles added inside Grist: highlights, and hiding what grist-static cannot do. */
  private installerStyles() {
    const d = this.win.document;
    const st = d.createElement('style');
    st.textContent = `
      .fg-repere { position: fixed; z-index: 10000; pointer-events: none; border: 3px solid #000091; border-radius: 6px;
        box-shadow: 0 0 0 4000px rgba(0,0,30,.18); transition: all .25s ease; }
      .fg-repere.sans-voile { box-shadow: 0 0 0 3px rgba(255,255,255,.8); }
      .fg-bulle { position: fixed; z-index: 10001; max-width: 280px; background: #000091; color: #fff; padding: 8px 12px;
        border-radius: 6px; font: 15px/1.4 Marianne, system-ui, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,.25); pointer-events: none; }
      .fg-pointeur { position: fixed; z-index: 10002; width: 22px; height: 22px; pointer-events: none; transition: left .6s ease, top .6s ease; }
      .fg-pointeur.clic::after { content: ''; position: absolute; left: -9px; top: -9px; width: 40px; height: 40px; border-radius: 50%;
        border: 3px solid #e1000f; animation: fg-clic .5s ease-out; }
      @keyframes fg-clic { from { transform: scale(.2); opacity: 1 } to { transform: scale(1); opacity: 0 } }
      .fg-annot { position: fixed; z-index: 10000; pointer-events: none; }
      /* grist-static cannot share, publish or sign in. */
      .test-tb-share, .test-user-sign-in, .test-user-sign-up, .test-dm-org { display: none !important; }
    `;
    d.head.appendChild(st);
    // Publishing a form needs a server: hide that error, keep the others.
    const obs = new this.win.MutationObserver(() => {
      for (const n of d.querySelectorAll('.test-notifier-toast-wrapper')) {
        if (/HomeDbManager|Cannot determine user/.test(n.textContent || '')) (n as HTMLElement).style.display = 'none';
      }
    });
    obs.observe(d.body, { childList: true, subtree: true });
  }
}
