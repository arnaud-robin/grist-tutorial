// Chapter 5.4 (Aller plus loin): custom widgets (« vues personnalisées »)
// from the gallery of the French State's Grist instance. The club's
// document gets its places (with coordinates, for the map) and its classes
// (with dates, for the calendar). Starting state and tolerant finders.
import type { EtatDepart } from '@fg/exercices/types';
import type { InspectionDoc, Table, Colonne, Vue } from '@fg/grist/inspection';
import type { Action } from '@fg/grist/panneau';
import { tableContenant, colonneContenant, egal } from '@fg/exercices/tolerant';
import { adherents, SPORTS } from '@etats/relais-sportif';

/** The club's places: name, address, latitude, longitude (in Tours, where the club is). */
export const LIEUX = [
  ['Gymnase des Tilleuls', '12 rue des Tilleuls', 47.3941, 0.6848],
  ['Piscine du Lac', '3 allée du Lac', 47.3889, 0.6928],
  ['Courts du Parc', '1 avenue du Parc', 47.3986, 0.699],
  ['Salle Arc-en-ciel', '27 rue de la Paix', 47.3902, 0.6781],
] as const;

/** The weekly classes: sport, place, day (1 = Monday), start and end (hours). */
const COURS = [
  ['Judo', 'Gymnase des Tilleuls', 2, 18, 19.5],
  ['Tennis', 'Courts du Parc', 3, 17, 18.5],
  ['Yoga', 'Salle Arc-en-ciel', 4, 19, 20],
  ['Natation', 'Piscine du Lac', 6, 10, 11],
] as const;

/**
 * The classes of this week and the next: the calendar opens on today, so
 * the classes are dated from the week the learner opens the exercise.
 */
function seances() {
  const lundi = new Date();
  lundi.setHours(0, 0, 0, 0);
  lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7));
  const a = (semaine: number, jour: number, heure: number) => {
    const d = new Date(lundi);
    d.setDate(d.getDate() + semaine * 7 + jour - 1);
    d.setHours(Math.floor(heure), Math.round((heure % 1) * 60));
    return d.getTime() / 1000;
  };
  // Sports comes from the base state: its rows are 1..n, in the order of SPORTS.
  const idSport = (nom: string) => SPORTS.findIndex((x) => x[0] === nom) + 1;
  return [0, 1].flatMap((s) => COURS.map(([sport, lieu, jour, debut, fin]) => [`Cours de ${sport.toLowerCase()}`, idSport(sport), lieu, a(s, jour, debut), a(s, jour, fin)]));
}

/** The club of part 5, with its places and its classes. */
export const P5_VUES: EtatDepart = {
  id: 'p5-vues',
  base: 'p5-club',
  tables: [
    {
      id: 'Lieux',
      cols: [{ id: 'Nom' }, { id: 'Adresse' }, { id: 'Latitude', type: 'Numeric' }, { id: 'Longitude', type: 'Numeric' }],
      lignes: LIEUX.map((l) => [...l]),
    },
    {
      id: 'Seances',
      cols: [
        { id: 'Intitule', label: 'Intitulé' }, { id: 'Sport', ref: 'Sports', affiche: 'Nom' }, { id: 'Lieu', ref: 'Lieux' },
        { id: 'Debut', label: 'Début', type: 'DateTime:Europe/Paris' }, { id: 'Fin', type: 'DateTime:Europe/Paris' },
      ],
      lignes: seances(),
    },
  ],
  // A French document: widgets get its locale and time zone (weeks start on
  // Monday, times are Paris times). Dates are shown the French way.
  actions: (doc) => {
    const t = (id: string) => doc.table(id)!;
    const ref = (table: string, col: string) => t(table).colonnes.find((c) => c.id === col)!.ref;
    return [
      ['UpdateRecord', '_grist_DocInfo', 1, { timezone: 'Europe/Paris', documentSettings: JSON.stringify({ ...doc.reglages().settings, locale: 'fr-FR', currency: 'EUR' }) }],
      ...['Debut', 'Fin'].map((c): Action => ['UpdateRecord', '_grist_Tables_column', ref('Seances', c), { widgetOptions: JSON.stringify({ dateFormat: 'DD/MM/YYYY', timeFormat: 'HH:mm', isCustomDateFormat: true, isCustomTimeFormat: true }) }]),
    ];
  },
  page: 'Seances',
};

/** Sandbox of chapter 5.4. */
export const BAC_5_4: EtatDepart = { id: 'bac-5-4', base: 'p5-vues', page: 'Seances' };

// ---------- Tolerant finders ----------

/** The classes table: the one holding the judo and tennis classes. */
export const seancesT = (doc: InspectionDoc): Table | undefined => tableContenant(doc, ['Cours de judo', 'Cours de tennis']);
/** The places table: the one holding the gym and the swimming pool. */
export const lieux = (doc: InspectionDoc): Table | undefined => tableContenant(doc, [LIEUX[0][0], LIEUX[1][0]]);
/** The date and time columns of a table, in order. */
const colonnesDate = (t: Table | undefined) => t?.colonnes.filter((c) => ['Date', 'DateTime'].includes(c.typeBase)) ?? [];
/** The start of the classes: the earliest date column. */
export const colDebut = (doc: InspectionDoc): Colonne | undefined => {
  const t = seancesT(doc);
  const cols = colonnesDate(t);
  if (!t || cols.length < 2) return cols[0];
  const r = doc.lignes(t.id)[0];
  return [...cols].sort((a, b) => Number(r?.[a.id] ?? 0) - Number(r?.[b.id] ?? 0))[0];
};
/** The end of the classes: the other date column. */
export const colFin = (doc: InspectionDoc): Colonne | undefined => {
  const d = colDebut(doc);
  return colonnesDate(seancesT(doc)).find((c) => c.id !== d?.id);
};
/** The title of the classes: the column holding "Cours de judo". */
export const colIntitule = (doc: InspectionDoc): Colonne | undefined => {
  const t = seancesT(doc);
  return t && colonneContenant(doc, t.id, ['Cours de judo']);
};
/** The latitude (about 47) and longitude (about 0.7) columns of the places. */
const colonneVers = (doc: InspectionDoc, valeur: number) => {
  const t = lieux(doc);
  return t?.colonnes.find((c) => ['Numeric', 'Int'].includes(c.typeBase) && doc.lignes(t.id).every((r) => Math.abs(Number(r[c.id]) - valeur) < 0.5));
};
export const colLatitude = (doc: InspectionDoc) => colonneVers(doc, 47.39);
export const colLongitude = (doc: InspectionDoc) => colonneVers(doc, 0.69);
/** The name column of the places. */
export const colNomLieu = (doc: InspectionDoc): Colonne | undefined => {
  const t = lieux(doc);
  return t && colonneContenant(doc, t.id, [LIEUX[0][0]]);
};

// ---------- Custom widgets ----------

/** The custom widget of the gallery a widget shows (from its options), with its access and column mapping. */
export type Personnalisee = {
  vue: Vue;
  /** Gallery id, e.g. "@gristlabs/widget-calendar" (or the URL of a custom URL). */
  widget: string;
  nom: string;
  url: string;
  acces: 'none' | 'read table' | 'full' | string;
  /** Widget column → column id of the table (Grist stores column refs). */
  colonnes: Record<string, string | undefined>;
};

export function personnalisee(doc: InspectionDoc, v: Vue): Personnalisee | undefined {
  if (v.type !== 'personnalisee') return undefined;
  let def: any = {};
  try { def = JSON.parse(v.options?.customView ?? '{}'); } catch {}
  const t = doc.table(v.table);
  const colonnes: Record<string, string | undefined> = {};
  for (const [k, ref] of Object.entries(def.columnsMapping ?? {})) {
    colonnes[k] = t?.colonnes.find((c) => c.ref === (Array.isArray(ref) ? ref[0] : ref))?.id;
  }
  const url = String(def.url || def.widgetDef?.url || '');
  return { vue: v, widget: String(def.widgetId || url), nom: String(def.widgetDef?.name || url || 'URL personnalisée'), url, acces: def.access ?? 'none', colonnes };
}

/** The custom widgets of a table. */
export const personnalisees = (doc: InspectionDoc, t: Table | undefined): Personnalisee[] =>
  t ? doc.vues().filter((v) => v.table === t.id).map((v) => personnalisee(doc, v)).filter((p): p is Personnalisee => !!p) : [];
/** Every custom widget of the document. */
export const toutesPersonnalisees = (doc: InspectionDoc): Personnalisee[] =>
  doc.vues().map((v) => personnalisee(doc, v)).filter((p): p is Personnalisee => !!p);

/** Gallery widgets, by their id in the French State's list (src/grist/widget-list.json). */
export const WIDGETS = {
  calendrier: { widgetId: '@gristlabs/widget-calendar', url: 'https://gristgouv.github.io/gristlabs-widgets/calendar/index.html', nom: 'Calendrier', acces: 'full' },
  carte: { widgetId: '@gristlabs/widget-map#map', url: 'https://gristgouv.github.io/gristlabs-widgets/map/index.html', nom: 'Carte', acces: 'read table' },
  bouton: { widgetId: '@gristlabs/widget-actionbutton', url: 'https://gristgouv.github.io/gristlabs-widgets/actionbutton/index.html', nom: "Bouton d'action", acces: 'full' },
} as const;
export type CleWidget = keyof typeof WIDGETS;
export const estWidget = (p: Personnalisee, w: CleWidget) => p.widget === WIDGETS[w].widgetId || p.url.startsWith(WIDGETS[w].url.replace(/index\.html$/, ''));

/** Is the access granted at least `voulu`? */
export const accesAuMoins = (acces: string, voulu: 'read table' | 'full') => (voulu === 'full' ? acces === 'full' : ['read table', 'full'].includes(acces));

// ---------- Building widgets (solutions and simulated mistakes) ----------

/** Adds a custom widget from the gallery to a page, as the gallery does (access not granted yet). */
export function ajouterPersonnalisee(doc: InspectionDoc, table: string, page: number): Action[] {
  return [['CreateViewSection', doc.table(table)!.ref, page, 'custom', null, null]];
}
/** Sets a custom widget's gallery widget, access and column mapping (column ids → refs). */
export function reglerPersonnalisee(doc: InspectionDoc, v: Vue, w: CleWidget, acces: string, colonnes: Record<string, string | undefined>): Action {
  const t = doc.table(v.table)!;
  const def = WIDGETS[w];
  const mapping = Object.fromEntries(Object.entries(colonnes).filter(([, c]) => c).map(([k, c]) => [k, t.colonnes.find((x) => x.id === c)!.ref]));
  const customView = {
    mode: 'url', url: null, widgetId: def.widgetId, pluginId: '', sectionId: '', renderAfterReady: true, access: acces,
    widgetDef: { name: def.nom, url: def.url, widgetId: def.widgetId, accessLevel: def.acces, renderAfterReady: true, published: true },
    widgetOptions: null, columnsMapping: Object.keys(mapping).length ? mapping : null,
  };
  return ['UpdateRecord', '_grist_Views_section', v.ref, { options: JSON.stringify({ ...(v.options ?? {}), customView: JSON.stringify(customView) }) }];
}

// ---------- The action button ----------

/** Grist's encoded values: ['L', …] lists, ['O', {…}] dicts. */
export function decoder(v: any): any {
  if (Array.isArray(v) && v[0] === 'L') return v.slice(1).map(decoder);
  if (Array.isArray(v) && v[0] === 'O' && v[1] && typeof v[1] === 'object') return Object.fromEntries(Object.entries(v[1]).map(([k, x]) => [k, decoder(x)]));
  if (Array.isArray(v)) return v.map(decoder);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, decoder(x)]));
  return v;
}

/** The button(s) of a cell: a dict with button, description, actions (or a list of them). */
export function boutons(v: any): { button?: any; description?: any; actions?: any }[] {
  const d = decoder(v);
  const l = Array.isArray(d) ? d : [d];
  return l.filter((b) => b && typeof b === 'object' && !Array.isArray(b));
}
export const boutonComplet = (b: { button?: any; description?: any; actions?: any }) => !!b.button && !!b.description && Array.isArray(b.actions) && b.actions.length > 0;

/** The members' formula columns that hold buttons, on the rows. */
export function colonnesBouton(doc: InspectionDoc): Colonne[] {
  const a = adherents(doc);
  if (!a) return [];
  return a.colonnes.filter((c) => c.estFormule && doc.lignes(a.id).some((r) => boutons(r[c.id]).length > 0));
}

/** Does an action of the button set the payment of row `id` of the members to "Payé"? */
export function marquePaye(doc: InspectionDoc, actions: any[], id: number, colReglement: string): boolean {
  const a = adherents(doc)!;
  return actions.some((x) => Array.isArray(x) && x[0] === 'UpdateRecord' && egal(x[1], a.id) && Number(x[2]) === id
    && x[3] && typeof x[3] === 'object' && egal(x[3][colReglement], 'Payé'));
}

/** The solution's button formula. */
export const FORMULE_BOUTON = '{\n  "button": "Marquer payé",\n  "description": "Règlement reçu",\n  "actions": [\n    ["UpdateRecord", "Adherents", $id, {"Reglement": "Payé"}]\n  ],\n}';
