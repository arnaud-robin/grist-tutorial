// Read-only view of the live document, for the checks: tables, columns,
// values, pages and widgets, filters, sorts, links, summaries, conditional
// formatting, charts, forms, and the interface (page, cursor, panels).
// Everything comes from Grist's metadata tables (prototype P4), so a check
// sees the result, whatever way the learner got there.
import type { PanneauGrist } from './panneau';

export type Valeur = any;
export type Ligne = { id: number; [col: string]: Valeur };

export interface Colonne {
  ref: number;
  id: string;
  label: string;
  /** Grist type: Text, Numeric, Int, Bool, Date, DateTime:…, Choice, ChoiceList, Ref:Table, RefList:Table, Attachments, Any. */
  type: string;
  /** Base type without the target table: Ref, RefList, DateTime… */
  typeBase: string;
  /** Target table of a Ref or RefList. */
  cible?: string;
  /** Column shown for a Ref (its "show column"). */
  colonneAffichee?: string;
  estFormule: boolean;
  formule: string;
  /** A data column with a formula is a trigger formula (formule d'initialisation). */
  formuleInit: boolean;
  /** recalcWhen: 0 on new rows only (default), 2 on every change, 1 on listed columns. */
  recalcQuand: number;
  options: any;
  choix: string[];
  regles: number;
  /** Part of a summary table's group-by. */
  regroupement: boolean;
}

export interface Table {
  ref: number;
  id: string;
  /** A summary table: the table it summarizes. */
  recapDe?: string;
  colonnes: Colonne[];
}

export type TypeVue = 'table' | 'fiche' | 'fiches' | 'graphique' | 'formulaire' | 'personnalisee' | 'autre';

export interface Filtre { colonne: string; spec: any; epingle: boolean; /** Row of _grist_Filters. */ ref?: number }

export interface Vue {
  ref: number;
  page: number;
  pageNom: string;
  titre: string;
  type: TypeVue;
  table: string;
  /** Visible fields, left to right (column ids). */
  champs: string[];
  champsRefs: number[];
  /** Saved filters. */
  filtres: Filtre[];
  /** Saved sort: column ids, '-' prefix for descending. */
  tri: string[];
  /** "Sélectionnée par": the widget this one follows, and through which columns. */
  liaison?: { source: number; colonneSource?: string; colonneCible?: string };
  graphique?: { type: string; options: any };
  /** Conditional formatting rules on the fields of this widget. */
  reglesChamps: number;
  options: any;
}

export interface Page { ref: number; nom: string; vues: Vue[] }

/**
 * A conditional style rule: on a column (shared by its widgets), on one
 * widget's field, or on whole rows (stored on the table's raw section).
 */
export interface RegleStyle {
  portee: 'colonne' | 'champ' | 'ligne';
  table: string;
  /** Column styled (colonne, champ). */
  colonne?: string;
  /** Widget of the field (champ) or section holding row rules (ligne). */
  vue?: number;
  formule: string;
  /** Style applied: fillColor, textColor, fontBold… */
  style: Record<string, any>;
  /** Rows for which the rule is true right now. */
  vraiPour: number[];
  /** The hidden column holding the rule's formula. */
  helper: number;
}

export interface Formulaire {
  vue: Vue;
  champs: { colonne: string; obligatoire: boolean }[];
  titre: string;
  description: string;
  textes: string[];
}

const deburr = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
/** Names compare without case, accents, spaces, dashes and underscores. */
export const norm = (s: any) => deburr(String(s ?? '')).toLowerCase().replace(/[\s_\-'’.]+/g, '');

export const estErreur = (v: any) => Array.isArray(v) && v[0] === 'E';
export const nomErreur = (v: any) => (estErreur(v) ? String(v[1]) : '');
/** RefList and ChoiceList values: ['L', a, b] in Grist. */
export const liste = (v: any): any[] => (Array.isArray(v) && v[0] === 'L' ? v.slice(1) : []);

const parseJSON = (s: any, def: any) => { try { return s ? JSON.parse(s) : def; } catch { return def; } };

export class InspectionDoc {
  constructor(private p: PanneauGrist) {}

  private get dd() { return this.p.docData; }
  private meta(t: string): any[] { return this.dd.getTable(t)?.getRecords() ?? []; }

  /** The document's settings (locale, currency…) and time zone. */
  reglages(): { settings: any; timezone: string } {
    const r = this.meta('_grist_DocInfo')[0] ?? {};
    return { settings: parseJSON(r.documentSettings, {}), timezone: r.timezone ?? '' };
  }

  // ---------- Structure ----------

  tables(avecRecap = false): Table[] {
    const tabs = this.meta('_grist_Tables');
    const cols = this.meta('_grist_Tables_column');
    const byRef = new Map(tabs.map((t: any) => [t.id, t.tableId]));
    return tabs
      .filter((t: any) => !t.tableId.startsWith('GristHidden') && (avecRecap || !t.summarySourceTable))
      .map((t: any) => ({
        ref: t.id,
        id: t.tableId,
        recapDe: t.summarySourceTable ? byRef.get(t.summarySourceTable) : undefined,
        colonnes: cols
          .filter((c: any) => c.parentId === t.id && c.colId !== 'manualSort' && !c.colId.startsWith('gristHelper_'))
          .sort((a: any, b: any) => a.parentPos - b.parentPos)
          .map((c: any) => this.colonneDe(c, cols)),
      }));
  }

  private colonneDe(c: any, cols: any[]): Colonne {
    const [typeBase, cible] = String(c.type).includes(':') && /^Ref/.test(c.type) ? c.type.split(':') : [String(c.type).split(':')[0], undefined];
    const options = parseJSON(c.widgetOptions, {});
    const vis = c.visibleCol ? cols.find((x: any) => x.id === c.visibleCol)?.colId : undefined;
    return {
      ref: c.id,
      id: c.colId,
      label: c.label,
      type: c.type,
      typeBase,
      cible,
      colonneAffichee: vis,
      estFormule: !!c.isFormula,
      formule: c.formula || '',
      formuleInit: !c.isFormula && !!(c.formula || '').trim(),
      recalcQuand: c.recalcWhen || 0,
      options,
      choix: Array.isArray(options.choices) ? options.choices : [],
      regles: liste(c.rules).length,
      regroupement: !!c.summarySourceCol,
    };
  }

  table(id: string): Table | undefined {
    const all = this.tables(true);
    return all.find((t) => t.id === id) || all.find((t) => norm(t.id) === norm(id));
  }

  colonne(table: string, col: string): Colonne | undefined {
    const t = this.table(table);
    if (!t) return undefined;
    return t.colonnes.find((c) => c.id === col) || t.colonnes.find((c) => norm(c.id) === norm(col) || norm(c.label) === norm(col));
  }

  // ---------- Data ----------

  /** All records of a table, in row order, ignoring filters. */
  lignes(table: string): Ligne[] {
    const t = this.dd.getTable(this.table(table)?.id ?? table);
    if (!t) return [];
    const colIds: string[] = t.getColIds();
    const ids = [...t.getRowIds()];
    if (colIds.includes('manualSort')) ids.sort((a: number, b: number) => t.getValue(a, 'manualSort') - t.getValue(b, 'manualSort'));
    return ids.map((id: number) => {
      const r: Ligne = { id };
      for (const c of colIds) if (c !== 'id' && c !== 'manualSort' && !c.startsWith('gristHelper_')) r[c] = t.getValue(id, c);
      return r;
    });
  }

  valeur(table: string, rowId: number, col: string): Valeur {
    const t = this.table(table);
    const c = this.colonne(table, col);
    if (!t || !c) return undefined;
    return this.dd.getTable(t.id).getValue(rowId, c.id);
  }

  /** What Grist displays in a cell: a Ref shows its target's display column. */
  affiche(table: string, rowId: number, col: string): any {
    const c = this.colonne(table, col);
    const v = this.valeur(table, rowId, col);
    if (!c) return undefined;
    if (c.typeBase === 'Ref' && c.cible) {
      if (!v) return '';
      const show = c.colonneAffichee || this.table(c.cible)?.colonnes[0]?.id;
      return show ? this.valeur(c.cible, v, show) : v;
    }
    if (c.typeBase === 'RefList' && c.cible) {
      const show = c.colonneAffichee || this.table(c.cible)?.colonnes[0]?.id;
      return liste(v).map((id) => (show ? this.valeur(c.cible!, id, show) : id));
    }
    return v;
  }

  // ---------- Pages and widgets ----------

  pages(): Page[] {
    const views = this.meta('_grist_Views');
    const order = this.meta('_grist_Pages').sort((a: any, b: any) => a.pagePos - b.pagePos).map((p: any) => p.viewRef);
    const vues = this.vues();
    return views
      .slice()
      .sort((a: any, b: any) => order.indexOf(a.id) - order.indexOf(b.id))
      .map((v: any) => ({ ref: v.id, nom: v.name, vues: vues.filter((s) => s.page === v.id) }));
  }

  /** Widgets placed on pages (not the raw data and record card widgets). */
  vues(): Vue[] {
    const secs = this.meta('_grist_Views_section').filter((s: any) => s.parentId && s.parentKey);
    const views = new Map(this.meta('_grist_Views').map((v: any) => [v.id, v.name]));
    const tabs = new Map(this.meta('_grist_Tables').map((t: any) => [t.id, t.tableId]));
    const cols = this.meta('_grist_Tables_column');
    const colId = (ref: number) => cols.find((c: any) => c.id === ref)?.colId;
    const fields = this.meta('_grist_Views_section_field');
    const filters = this.meta('_grist_Filters');
    return secs.map((s: any) => {
      const f = fields.filter((x: any) => x.parentId === s.id).sort((a: any, b: any) => a.parentPos - b.parentPos);
      const tri = parseJSON(s.sortColRefs, []).map((r: any) => {
        const ref = typeof r === 'number' ? r : parseInt(String(r), 10);
        return (ref < 0 || String(r).startsWith('-') ? '-' : '') + (colId(Math.abs(ref)) ?? '?');
      });
      return {
        ref: s.id,
        page: s.parentId,
        pageNom: views.get(s.parentId) ?? '',
        titre: s.title || '',
        type: TYPES[s.parentKey] ?? 'autre',
        table: tabs.get(s.tableRef) ?? '',
        champs: f.map((x: any) => colId(x.colRef)).filter(Boolean),
        champsRefs: f.map((x: any) => x.id),
        filtres: filters.filter((x: any) => x.viewSectionRef === s.id && x.filter).map((x: any) => ({
          colonne: colId(x.colRef) ?? '?', spec: parseJSON(x.filter, {}), epingle: !!x.pinned, ref: x.id,
        })),
        tri,
        liaison: s.linkSrcSectionRef ? {
          source: s.linkSrcSectionRef,
          colonneSource: s.linkSrcColRef ? colId(s.linkSrcColRef) : undefined,
          colonneCible: s.linkTargetColRef ? colId(s.linkTargetColRef) : undefined,
        } : undefined,
        graphique: s.parentKey === 'chart' ? { type: s.chartType, options: parseJSON(s.options, {}) } : undefined,
        reglesChamps: f.reduce((n: number, x: any) => n + liste(x.rules).length, 0),
        options: parseJSON(s.options, {}),
      } as Vue;
    });
  }

  vue(ref: number): Vue | undefined { return this.vues().find((v) => v.ref === ref); }

  /**
   * Rows a widget shows for its saved filters (and, for a linked widget, for
   * a given selected row of its source). Used to play scenarios without
   * clicking through pages.
   */
  lignesVisibles(vue: Vue, selectionSource?: number): Ligne[] {
    let rows = this.lignes(vue.table);
    for (const f of vue.filtres) rows = rows.filter((r) => passeFiltre(r[f.colonne], f.spec));
    if (vue.liaison && selectionSource !== undefined) {
      const src = this.vue(vue.liaison.source);
      const { colonneSource, colonneCible } = vue.liaison;
      const cle = colonneSource && src ? this.valeur(src.table, selectionSource, colonneSource) : selectionSource;
      if (colonneCible) rows = rows.filter((r) => r[colonneCible] === cle || liste(r[colonneCible]).includes(cle));
      else rows = rows.filter((r) => r.id === cle);
    }
    return rows;
  }

  formulaires(): Formulaire[] {
    const fields = this.meta('_grist_Views_section_field');
    const cols = this.meta('_grist_Tables_column');
    const secs = this.meta('_grist_Views_section');
    return this.vues().filter((v) => v.type === 'formulaire').map((v) => {
      const layout = parseJSON(secs.find((s: any) => s.id === v.ref)?.layoutSpec, null);
      const textes: string[] = [];
      const enLayout = new Set<number>();
      const walk = (b: any) => {
        if (!b) return;
        if (b.type === 'Paragraph' && b.text) textes.push(String(b.text));
        if (b.type === 'Field' && typeof b.leaf === 'number') enLayout.add(b.leaf);
        (b.children || []).forEach(walk);
      };
      walk(layout);
      const f = fields.filter((x: any) => x.parentId === v.ref && (!layout || enLayout.has(x.id)))
        .sort((a: any, b: any) => a.parentPos - b.parentPos);
      const titre = (textes.find((t) => /^#{1,3}\s/.test(t)) ?? '').replace(/^#+\s*/, '');
      return {
        vue: v,
        champs: f.map((x: any) => {
          const col = cols.find((c: any) => c.id === x.colRef);
          // « Champ obligatoire » is stored on the column, unless the field has its own settings.
          const propres = parseJSON(x.widgetOptions, {});
          const opts = Object.keys(propres).length ? propres : parseJSON(col?.widgetOptions, {});
          return { colonne: col?.colId ?? '?', obligatoire: !!opts.formRequired };
        }),
        titre,
        description: textes.filter((t) => !/^#{1,3}\s/.test(t)).join('\n'),
        textes,
      };
    });
  }

  /** Every conditional style rule of the document, with the rows it applies to. */
  reglesStyle(): RegleStyle[] {
    const cols = this.meta('_grist_Tables_column');
    const tabs = new Map(this.meta('_grist_Tables').map((t: any) => [t.id, t.tableId]));
    const out: RegleStyle[] = [];
    const ajouter = (portee: RegleStyle['portee'], rules: any, options: any, extra: Partial<RegleStyle>) => {
      const styles = parseJSON(options, {}).rulesOptions ?? [];
      liste(rules).forEach((ref: number, i: number) => {
        const h = cols.find((c: any) => c.id === ref);
        if (!h) return;
        const table = tabs.get(h.parentId) ?? '';
        const td = this.dd.getTable(table);
        const vraiPour = td ? [...td.getRowIds()].filter((id: number) => { const v = td.getValue(id, h.colId); return !!v && !estErreur(v); }) : [];
        out.push({ portee, table, formule: h.formula || '', style: styles[i] ?? {}, vraiPour, helper: h.id, ...extra });
      });
    };
    for (const c of cols) if (liste(c.rules).length) ajouter('colonne', c.rules, c.widgetOptions, { colonne: c.colId });
    for (const f of this.meta('_grist_Views_section_field')) {
      if (!liste(f.rules).length) continue;
      ajouter('champ', f.rules, f.widgetOptions, { colonne: cols.find((c: any) => c.id === f.colRef)?.colId, vue: f.parentId });
    }
    for (const sec of this.meta('_grist_Views_section')) if (liste(sec.rules).length) ajouter('ligne', sec.rules, sec.options, { vue: sec.id });
    return out;
  }

  // ---------- Interface ----------

  /** Name of the page shown, or 'data' / 'acl' / 'code' / 'settings' for the tools. */
  pageActive(): string {
    const v = this.p.gd.activeViewId.get();
    if (typeof v === 'number') return this.dd.getTable('_grist_Views').getValue(v, 'name');
    return String(v);
  }

  curseur(): { table: string; rowId: number | 'new'; colonne: string; vue: number } {
    const gd = this.p.gd;
    const s = gd.viewModel.activeSection();
    const c = gd.cursorPosition.get() || {};
    const f = s.viewFields().peek().map((x: any) => x.colId());
    return { table: s.tableId(), rowId: c.rowId, colonne: f[c.fieldIndex ?? 0], vue: s.getRowId() };
  }

  /** Filters applied in the widget but not saved ("filtre pour vous"). */
  filtresNonEnregistres(): { vue: number; colonnes: string[] }[] {
    const out: { vue: number; colonnes: string[] }[] = [];
    for (const s of this.p.gd.viewModel.viewSections().all()) {
      const af = s.activeFilters;
      const list = (typeof af === 'function' ? af() : af?.get?.()) || [];
      const fsc = s.filterSpecChanged;
      const nonSaved = typeof fsc === 'function' ? fsc() : fsc?.get?.();
      if (nonSaved) out.push({ vue: s.getRowId(), colonnes: list.map((f: any) => f.fieldOrColumn.colId()) });
    }
    return out;
  }

  panneauDroitOuvert(): boolean {
    const el = this.p.win.document.querySelector('.test-right-panel') as HTMLElement | null;
    return !!el && el.getBoundingClientRect().width > 100;
  }

  ongletPanneauDroit(): string {
    return String(this.p.gd.rightPanelTool?.get?.() ?? '');
  }

  ficheOuverte(): boolean {
    return !!this.p.win.document.querySelector('.test-record-card-popup-overlay');
  }
}

const TYPES: Record<string, TypeVue> = {
  record: 'table', single: 'fiche', detail: 'fiches', chart: 'graphique', form: 'formulaire', custom: 'personnalisee',
};

/** Applies a Grist filter spec ({included}, {excluded}, {min, max}) to a value. */
export function passeFiltre(v: any, spec: any): boolean {
  if (!spec) return true;
  const vals = Array.isArray(v) && v[0] === 'L' ? v.slice(1) : [v];
  const eq = (a: any, b: any) => a === b || (a == null && b === '') || (a === '' && b == null);
  if (spec.included) return vals.some((x) => spec.included.some((i: any) => eq(i, x)));
  if (spec.excluded) return !vals.some((x) => spec.excluded.some((i: any) => eq(i, x)));
  if ('min' in spec || 'max' in spec) {
    if (typeof v !== 'number') return false;
    return (spec.min == null || v >= spec.min) && (spec.max == null || v <= spec.max);
  }
  return true;
}
