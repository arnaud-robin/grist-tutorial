// Part 4 « Présenter et collecter »: the club's document once parts 2 and 3
// are done (members linked to their sport, a « Payé » checkbox and a
// « Reste à payer » formula), plus the tolerant finders shared by the
// chapters 4.1 to 4.6 and TP 4. Views, filters, links, summaries, charts,
// conditional styles and forms are all read from Grist's metadata.
import type { EtatDepart } from '@fg/exercices/types';
import type { Action } from '@fg/grist/panneau';
import type { InspectionDoc, Table, Colonne, Vue } from '@fg/grist/inspection';
import { norm, egal, colonnesRefVers, tableContenant, colonneNommee } from '@fg/exercices/tolerant';
import { SPORTS, ADHERENTS, sports } from '@etats/relais-sportif';

/** Who has paid at the start of part 4 (Paul has not: the PRD's mutation ticks him). */
export const PAYE_DE: Record<string, boolean> = {
  Marie: true, Paul: false, Léa: false, Hugo: false, Emma: true, Lucas: true, Chloé: true, Nathan: false,
};
export const IMPAYES = Object.keys(PAYE_DE).filter((p) => !PAYE_DE[p]);
export const PAYES = Object.keys(PAYE_DE).filter((p) => PAYE_DE[p]);

/** Formula of « Reste à payer »: nothing once paid, else the sport's tariff. */
export const FORMULE_RESTE = '0 if $Paye else $Sport.Tarif';

/**
 * Columns added after a table exists are hidden in its page widgets (Grist's
 * AddColumn): show every column in every table widget, in the order given
 * (by column id, the others after), as a learner who built the document by
 * hand would see it. The columns themselves are put in that order too, so
 * that new widgets and forms follow it.
 */
export function afficherToutesLesColonnes(doc: InspectionDoc, ordres: Record<string, string[]> = {}): Action[] {
  const a: Action[] = [];
  const ordonnees = (t: Table) => {
    const o = ordres[t.id] ?? [];
    const rang = (c: Colonne) => (o.includes(c.id) ? o.indexOf(c.id) : o.length + t.colonnes.indexOf(c));
    return t.colonnes.slice().sort((x, y) => rang(x) - rang(y));
  };
  for (const t of doc.tables()) {
    if (!ordres[t.id]) continue;
    const cols = ordonnees(t);
    a.push(['BulkUpdateRecord', '_grist_Tables_column', cols.map((c) => c.ref), { parentPos: cols.map((_, i) => i + 1) }]);
  }
  for (const v of doc.vues()) {
    if (v.type !== 'table' && v.type !== 'fiche' && v.type !== 'fiches') continue;
    const t = doc.table(v.table);
    if (!t || t.recapDe) continue;
    const cols = ordonnees(t);
    const existants = cols.filter((c) => v.champs.includes(c.id));
    const manquent = cols.filter((c) => !v.champs.includes(c.id));
    if (existants.length) {
      a.push(['BulkUpdateRecord', '_grist_Views_section_field', existants.map((c) => v.champsRefs[v.champs.indexOf(c.id)]), {
        parentPos: existants.map((c) => cols.indexOf(c) + 1),
      }]);
    }
    if (manquent.length) {
      a.push(['BulkAddRecord', '_grist_Views_section_field', manquent.map(() => null), {
        parentId: manquent.map(() => v.ref),
        colRef: manquent.map((c) => c.ref),
        parentPos: manquent.map((c) => cols.indexOf(c) + 1),
      }]);
    }
  }
  return a;
}

/** Column order of the members table in part 4. */
export const ORDRE_ADHERENTS = ['Nom', 'Prenom', 'Email', 'Sport', 'Paye', 'Reste'];

/** The club with payments: Sports, and Adherents with Payé and Reste à payer. */
export const P4_CLUB: EtatDepart = {
  id: 'p4-club',
  tables: [
    {
      id: 'Sports',
      cols: [{ id: 'Nom' }, { id: 'Tarif', type: 'Numeric' }, { id: 'Horaire' }, { id: 'Places', type: 'Int' }],
      lignes: SPORTS.map((s) => [...s]),
    },
    {
      id: 'Adherents',
      cols: [
        { id: 'Nom' }, { id: 'Prenom', label: 'Prénom' }, { id: 'Email', label: 'E-mail' }, { id: 'Sport', ref: 'Sports' },
        { id: 'Paye', label: 'Payé', type: 'Bool' },
        { id: 'Reste', label: 'Reste à payer', type: 'Numeric', formule: FORMULE_RESTE },
      ],
      lignes: ADHERENTS.map((a) => [...a, PAYE_DE[a[1]], null]),
    },
  ],
  actions: (doc) => afficherToutesLesColonnes(doc, { Adherents: ORDRE_ADHERENTS }),
  page: 'Adherents',
};

// ---------- Finders ----------

export { sports };

/**
 * The members table: the one holding "Marie" and "Paul" that points to the
 * sports (an imported copy of some members is not the members table).
 */
export const adherents = (doc: InspectionDoc): Table | undefined => {
  const s = sports(doc);
  const sansRef = s ? doc.tables().filter((t) => !colonnesRefVers(doc, t.id, s.id).length).map((t) => t.id) : [];
  return tableContenant(doc, ['Marie', 'Paul'], sansRef) ?? tableContenant(doc, ['Marie', 'Paul']);
};
/** The reference column from members to sports. */
export function colRefSport(doc: InspectionDoc): Colonne | undefined {
  const a = adherents(doc), s = sports(doc);
  return a && s ? colonnesRefVers(doc, a.id, s.id)[0] : undefined;
}
/** The first-name column of the members table. */
export const colPrenom = (doc: InspectionDoc): Colonne | undefined => {
  const a = adherents(doc);
  return a && (colonneNommee(doc, a.id, 'Prenom') ?? a.colonnes.find((c) => doc.lignes(a.id).some((r) => egal(r[c.id], 'Marie'))));
};

/** The « Payé » checkbox of the members. */
export const colPaye = (doc: InspectionDoc): Colonne | undefined => {
  const a = adherents(doc);
  if (!a) return undefined;
  return a.colonnes.find((c) => c.typeBase === 'Bool' && /pay|regl/.test(norm(c.label || c.id)))
    ?? a.colonnes.find((c) => c.typeBase === 'Bool');
};

/** The « Reste à payer » column of the members. */
export const colReste = (doc: InspectionDoc): Colonne | undefined => {
  const a = adherents(doc);
  if (!a) return undefined;
  return a.colonnes.find((c) => /reste|du$|restant/.test(norm(c.label || c.id)) && c.typeBase !== 'Bool')
    ?? a.colonnes.find((c) => c.estFormule && /paye/i.test(c.formule) && /tarif/i.test(c.formule));
};

/** The members' rows: id, first name, paid or not (as the document says now). */
export function membresP4(doc: InspectionDoc): { id: number; prenom: string; paye: boolean }[] {
  const a = adherents(doc), p = colPrenom(doc), c = colPaye(doc);
  if (!a || !p) return [];
  return doc.lignes(a.id).map((r) => ({ id: r.id, prenom: String(r[p.id] ?? ''), paye: c ? r[c.id] === true : false }));
}

/** Widgets of a table (form widgets excluded unless asked). */
export const vuesDe = (doc: InspectionDoc, t?: Table, avecFormulaires = false): Vue[] =>
  (t ? doc.vues().filter((v) => v.table === t.id && (avecFormulaires || v.type !== 'formulaire')) : []);

/** Row ids a widget shows (saved filters only). */
export const idsVisibles = (doc: InspectionDoc, v: Vue, selection?: number) => doc.lignesVisibles(v, selection).map((r) => r.id);

/** Does this widget show exactly the members matching `voulu` (by row id)? */
export function montreExactement(doc: InspectionDoc, v: Vue, voulu: (m: { id: number; prenom: string; paye: boolean }) => boolean): boolean {
  const ids = new Set(idsVisibles(doc, v));
  const m = membresP4(doc);
  return m.length > 0 && m.every((x) => ids.has(x.id) === voulu(x));
}

/** Members widgets showing only the unpaid (or only the paid) members, through a saved filter. */
export const vuesFiltreesPaiement = (doc: InspectionDoc, payes: boolean): Vue[] =>
  vuesDe(doc, adherents(doc)).filter((v) => v.type !== 'graphique' && v.filtres.length > 0 && montreExactement(doc, v, (m) => m.paye === payes));

/** A saved sort on a column, ascending or descending (undefined: not sorted on it). */
export function sensTri(v: Vue, col?: Colonne): 'asc' | 'desc' | undefined {
  if (!col) return undefined;
  const t = v.tri.find((x) => x.replace(/^-/, '') === col.id);
  return t === undefined ? undefined : t.startsWith('-') ? 'desc' : 'asc';
}

/** The summary tables of the members grouped by their sport. */
export function recapsParSport(doc: InspectionDoc): Table[] {
  const a = adherents(doc), ref = colRefSport(doc);
  if (!a || !ref) return [];
  return doc.tables(true).filter((t) => t.recapDe === a.id && t.colonnes.some((c) => c.regroupement && (c.id === ref.id || (c.typeBase === 'Ref' && norm(c.cible) === norm(sports(doc)?.id)))));
}

/** In a summary by sport: the row of a sport (by name). */
export function ligneRecap(doc: InspectionDoc, t: Table, sport: string) {
  const g = t.colonnes.find((c) => c.regroupement);
  return g ? doc.lignes(t.id).find((r) => egal(doc.affiche(t.id, r.id, g.id), sport)) : undefined;
}

/** In a summary by sport: the column whose value for each sport is given by `attendu`. */
export function colRecapDonnant(doc: InspectionDoc, t: Table, attendu: (sport: string) => number): Colonne | undefined {
  const g = t.colonnes.find((c) => c.regroupement);
  if (!g) return undefined;
  const rows = doc.lignes(t.id);
  if (!rows.length) return undefined;
  return t.colonnes.find((c) => !c.regroupement && rows.every((r) => egal(r[c.id], attendu(String(doc.affiche(t.id, r.id, g.id))))));
}

/**
 * Number of members of a sport, and what they still owe (the tariff of each
 * unpaid member), computed from the live document without the learner's
 * formulas.
 */
export function chiffresSport(doc: InspectionDoc, sport: string): { inscrits: number; du: number } {
  const a = adherents(doc), s = sports(doc), ref = colRefSport(doc), paye = colPaye(doc);
  if (!a || !s || !ref) return { inscrits: 0, du: 0 };
  const tarif = s.colonnes.find((c) => /tarif|prix/.test(norm(c.label || c.id))) ?? s.colonnes[1];
  const rows = doc.lignes(a.id).filter((r) => egal(doc.affiche(a.id, r.id, ref.id), sport));
  const du = rows.reduce((t, r) => t + (paye && r[paye.id] === true ? 0 : Number(doc.valeur(s.id, r[ref.id], tarif.id)) || 0), 0);
  return { inscrits: rows.length, du };
}

/** The members' reference column to the sports, for the links (any Ref to Sports). */
export const refsVersSports = (doc: InspectionDoc): Colonne[] => {
  const a = adherents(doc), s = sports(doc);
  return a && s ? colonnesRefVers(doc, a.id, s.id) : [];
};

// ---------- Styles, forms ----------

/** Is a CSS colour a red (any shade: pale pink to dark red)? */
export function estRouge(c: any): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(c ?? '').trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => x / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max - min < 0.15 || max !== r) return false;
  const h = (60 * ((g - b) / (max - min)) + 360) % 360;
  return h <= 20 || h >= 335;
}
/** The colours a style rule applies (fill, text). */
export const couleursStyle = (s: Record<string, any>) => [s.fillColor, s.textColor].filter(Boolean);

/** Conditional style rules on the members (column, field or row rules). */
export function reglesAdherents(doc: InspectionDoc) {
  const a = adherents(doc);
  return a ? doc.reglesStyle().filter((r) => r.table === a.id) : [];
}

/** A rule true exactly for the unpaid members (or the paid ones). */
export function regleSuitPaiement(doc: InspectionDoc, payes: boolean) {
  const m = membresP4(doc);
  return reglesAdherents(doc).find((r) => {
    const vrai = new Set(r.vraiPour);
    return m.length > 0 && m.every((x) => vrai.has(x.id) === (x.paye === payes));
  });
}

/** Default texts of a new Grist form: the learner must change them. */
const TEXTES_DEFAUT = ['titre du formulaire', 'votre description se place ici.', 'titre', 'description'];
const sansMarkdown = (t: string) => t.replace(/^#+\s*/, '').replace(/[*_]/g, '').trim();
/** The form's own title and description (default texts left out). */
export function textesFormulaire(f: { textes: string[] }) {
  const propres = f.textes.map(sansMarkdown).filter((t) => t && !TEXTES_DEFAUT.includes(t.toLowerCase()));
  const titre = f.textes.find((t) => /^#{1,3}\s/.test(t) && !TEXTES_DEFAUT.includes(sansMarkdown(t).toLowerCase()));
  return { titre: titre ? sansMarkdown(titre) : '', autres: propres.filter((t) => !titre || t !== sansMarkdown(titre)) };
}

/** Form widgets on a table. */
export const formulairesDe = (doc: InspectionDoc, t?: Table) => (t ? doc.formulaires().filter((f) => f.vue.table === t.id) : []);

// ---------- Ready-made actions for solutions and tests ----------

/** The newest widget on a table. */
export const vueNeuve = (doc: InspectionDoc, table: string): Vue =>
  doc.vues().filter((v) => v.table === doc.table(table)?.id).sort((a, b) => b.ref - a.ref)[0];
/** A new page showing a table (type: record, single, detail, chart, form; groupby: a summary). */
export const nouvellePage = (doc: InspectionDoc, table: string, type = 'record', groupby: number[] | null = null): Action[] =>
  [['CreateViewSection', doc.table(table)!.ref, 0, type, groupby, null]];
/** A widget added to an existing page. */
export const ajouterVue = (doc: InspectionDoc, table: string, page: number, type = 'record', groupby: number[] | null = null): Action[] =>
  [['CreateViewSection', doc.table(table)!.ref, page, type, groupby, null]];
export const renommerPage = (page: number, nom: string): Action => ['UpdateRecord', '_grist_Views', page, { name: nom }];
export const filtreEpingle = (v: Vue, colRef: number, spec: any, pinned = true): Action =>
  ['AddRecord', '_grist_Filters', null, { viewSectionRef: v.ref, colRef, filter: JSON.stringify(spec), pinned }];
/** A saved sort: column refs, negative for descending. */
export const trier = (v: Vue, colRefs: number[]): Action => ['UpdateRecord', '_grist_Views_section', v.ref, { sortColRefs: JSON.stringify(colRefs) }];
/** « Sélectionné par »: `cible` follows the row selected in `source` (through a reference column of the target, or the same row). */
export const lier = (cible: Vue, source: Vue, colCible = 0): Action =>
  ['UpdateRecord', '_grist_Views_section', cible.ref, { linkSrcSectionRef: source.ref, linkSrcColRef: 0, linkTargetColRef: colCible }];

/** Configures a form widget like the form editor does: kept fields, required fields, title and description. */
export function configurerFormulaire(doc: InspectionDoc, v: Vue, o: { titre: string; description: string; champs: string[]; obligatoires: string[] }): Action[] {
  const t = doc.table(v.table)!;
  const garder = v.champs.map((c, i) => ({ c, f: v.champsRefs[i] })).filter((x) => o.champs.some((n) => doc.colonne(t.id, n)?.id === x.c));
  const enlever = v.champsRefs.filter((_, i) => !garder.some((g) => g.c === v.champs[i]));
  let n = 0;
  const id = () => `fg-${v.ref}-${++n}`;
  const layout = {
    id: id(), type: 'Layout', children: [
      { id: id(), type: 'Paragraph', text: `# ${o.titre}`, alignment: 'center' },
      { id: id(), type: 'Paragraph', text: o.description, alignment: 'center' },
      { id: id(), type: 'Section', children: garder.map((g) => ({ id: id(), type: 'Field', leaf: g.f })) },
      { id: id(), type: 'Submit' },
    ],
  };
  const a: Action[] = [['UpdateRecord', '_grist_Views_section', v.ref, { layoutSpec: JSON.stringify(layout) }]];
  if (enlever.length) a.push(['BulkRemoveRecord', '_grist_Views_section_field', enlever]);
  for (const nom of o.obligatoires) {
    const c = doc.colonne(t.id, nom);
    if (c) a.push(['ModifyColumn', t.id, c.id, { widgetOptions: JSON.stringify({ ...c.options, formRequired: true }) }]);
  }
  return a;
}

/** A new member, as typed (or sent by a form): unpaid unless said otherwise. */
export function nouvelAdherent(doc: InspectionDoc, o: { nom: string; prenom: string; sport: string; email?: string; paye?: boolean }): Action {
  const a = adherents(doc)!, s = sports(doc)!, ref = colRefSport(doc), p = colPrenom(doc), paye = colPaye(doc);
  const nom = a.colonnes.find((c) => norm(c.label || c.id) === 'nom') ?? a.colonnes[0];
  const email = a.colonnes.find((c) => /mail|courriel/.test(norm(c.label || c.id)));
  const sportId = doc.lignes(s.id).find((r) => egal(r[s.colonnes[0].id], o.sport))?.id ?? 0;
  const champs: Record<string, any> = { [nom.id]: o.nom };
  if (p) champs[p.id] = o.prenom;
  if (ref) champs[ref.id] = sportId;
  if (email && o.email) champs[email.id] = o.email;
  if (paye && o.paye !== undefined) champs[paye.id] = o.paye;
  return ['AddRecord', a.id, null, champs];
}

/** Ticks (or unticks) « Payé » for a member, by first name. */
export function cocherPaye(doc: InspectionDoc, prenom: string, paye = true): Action[] {
  const a = adherents(doc)!, c = colPaye(doc)!;
  const m = membresP4(doc).find((x) => egal(x.prenom, prenom));
  return m ? [['UpdateRecord', a.id, m.id, { [c.id]: paye }]] : [];
}

/** The member added last (by a mutation). */
export const dernierAdherent = (doc: InspectionDoc) => {
  const m = membresP4(doc);
  return m.reduce((x, y) => (y.id > x.id ? y : x), m[0]);
};

// ---------- More starting states ----------

/** The date each member signed up (before the form existed). */
export const INSCRIT_LE: Record<string, string> = {
  Marie: '2026-09-02', Paul: '2026-09-02', Léa: '2026-09-03', Hugo: '2026-09-05',
  Emma: '2026-09-07', Lucas: '2026-09-09', Chloé: '2026-09-12', Nathan: '2026-09-15',
};

/** Adds « Inscrit le », a date filled with today on new rows (formule d'initialisation, chapter 3.4). */
function ajouterInscritLe(doc: InspectionDoc): Action[] {
  const a = adherents(doc)!;
  const m = membresP4(doc);
  return [
    ['AddVisibleColumn', a.id, 'Inscrit_le', { type: 'Date', isFormula: false, formula: 'TODAY()' }],
    ['ModifyColumn', a.id, 'Inscrit_le', { label: 'Inscrit le', untieColIdFromLabel: true }],
    ['BulkUpdateRecord', a.id, m.map((x) => x.id), { Inscrit_le: m.map((x) => Date.parse(INSCRIT_LE[x.prenom] + 'T00:00:00Z') / 1000) }],
  ];
}

/** Chapter 4.5: the club with its Impayés page (4.2) and a sign-up date filled automatically. */
export const P4_INSCRIPTIONS: EtatDepart = {
  id: 'p4-inscriptions',
  base: { apres: 'page-impayes' },
  actions: ajouterInscritLe,
  page: 'Adherents',
};

/** TP 4: the club with a sign-up date, before any part 4 page. */
export const P4_TP: EtatDepart = { id: 'p4-tp', base: 'p4-club', actions: ajouterInscritLe, page: 'Adherents' };

/** Chapter 4.5: the members' feedback, with a table Avis. */
export const P4_AVIS: EtatDepart = {
  id: 'p4-avis',
  base: 'p4-club',
  tables: [{
    id: 'Avis',
    cols: [
      { id: 'Sport', ref: 'Sports', affiche: 'Nom' },
      { id: 'Note', type: 'Int' },
      { id: 'Commentaire' },
      { id: 'Adherent', label: 'Adhérent', ref: 'Adherents', affiche: 'Prenom' },
      { id: 'Recu_le', label: 'Reçu le', type: 'Date', formuleInit: 'TODAY()' },
    ],
    // Sport and Adhérent by row id (those tables already exist).
    lignes: [
      [1, 5, 'Super ambiance au cours de judo !', 1, '2026-10-02'],
      [2, 3, 'Le court est souvent mouillé le mercredi.', 0, '2026-10-05'],
      [3, 4, 'Bassin agréable, horaire parfait.', 4, '2026-10-09'],
    ],
  }],
  actions: (doc) => afficherToutesLesColonnes(doc, { Avis: ['Sport', 'Note', 'Commentaire', 'Adherent', 'Recu_le'] }),
  page: 'Avis',
};

/** Avis: the table, and its columns. */
export const avis = (doc: InspectionDoc): Table | undefined => {
  const a = adherents(doc), s = sports(doc);
  return doc.tables().find((t) => t.id !== a?.id && t.id !== s?.id && t.colonnes.some((c) => /note/.test(norm(c.label || c.id))))
    ?? doc.tables().find((t) => t.id !== a?.id && t.id !== s?.id && t.colonnes.some((c) => /comment/.test(norm(c.label || c.id))));
};
export const colAvis = (doc: InspectionDoc, quoi: 'sport' | 'note' | 'commentaire' | 'adherent' | 'date'): Colonne | undefined => {
  const t = avis(doc);
  if (!t) return undefined;
  const a = adherents(doc), s = sports(doc);
  if (quoi === 'sport') return t.colonnes.find((c) => c.typeBase === 'Ref' && norm(c.cible) === norm(s?.id));
  if (quoi === 'adherent') return t.colonnes.find((c) => c.typeBase === 'Ref' && norm(c.cible) === norm(a?.id));
  if (quoi === 'date') return t.colonnes.find((c) => /^Date/.test(c.typeBase));
  return t.colonnes.find((c) => norm(c.label || c.id).includes(quoi === 'note' ? 'note' : 'comment'));
};

// ---------- Dashboard (chapter 4.4 and TP 4) ----------

/** Summary tables by sport shown in a widget (not a chart). */
export const recapsAffichees = (doc: InspectionDoc) => recapsParSport(doc).filter((t) => doc.vues().some((v) => v.table === t.id && v.type !== 'graphique'));
/** In a summary by sport: the number of members, and the amount still due. */
export const colInscrits = (doc: InspectionDoc, t: Table) => colRecapDonnant(doc, t, (s) => chiffresSport(doc, s).inscrits);
export const colDu = (doc: InspectionDoc, t: Table) => colRecapDonnant(doc, t, (s) => chiffresSport(doc, s).du);
/** The summary to check: the shown one with the most right columns. */
export const recapPrincipal = (doc: InspectionDoc) => {
  const score = (t: Table) => +!!colDu(doc, t) + +!!colInscrits(doc, t);
  return recapsAffichees(doc).sort((a, b) => score(b) - score(a))[0];
};
/** Charts drawn from a summary by sport. */
export const graphiquesParSport = (doc: InspectionDoc): Vue[] => {
  const ids = recapsParSport(doc).map((t) => t.id);
  return doc.vues().filter((v) => v.type === 'graphique' && ids.includes(v.table) && v.champs.length >= 2);
};

/** Master-detail: a members widget following a sports widget through the reference to the sport. */
export const vueAdherentsLiee = (doc: InspectionDoc): Vue | undefined => {
  const refs = refsVersSports(doc).map((c) => c.id);
  const vs = vuesDe(doc, sports(doc)).filter((v) => v.type !== 'graphique');
  return vuesDe(doc, adherents(doc)).find((v) => v.liaison && vs.some((s) => s.ref === v.liaison!.source) && refs.includes(v.liaison.colonneCible ?? ''));
};

// ---------- Sandboxes and screenshots: an exercise's solution, ready ----------

export const P4_FICHE: EtatDepart = { id: 'p4-fiche', base: { apres: 'vue-fiche-adherents' }, page: 'Adherents' };
export const P4_IMPAYES: EtatDepart = { id: 'p4-impayes', base: { apres: 'page-impayes' }, page: 'Impayés' };
export const P4_SPORTS_LIES: EtatDepart = { id: 'p4-sports-lies', base: { apres: 'page-sports-adherents' }, page: 'Sports et adhérents' };
export const P4_TABLEAU: EtatDepart = { id: 'p4-tableau', base: { apres: 'tableau-de-bord-club' }, page: 'Tableau de bord' };
export const P4_ROUGE: EtatDepart = { id: 'p4-rouge', base: { apres: 'impayes-en-rouge' }, page: 'Adherents' };
export const P4_FORMULAIRE: EtatDepart = { id: 'p4-formulaire', base: { apres: 'formulaire-inscription' }, page: 'Inscription' };
