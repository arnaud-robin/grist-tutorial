// The single directory of Grist interface elements (PRD §8). Screenshots,
// live highlights, hints, "Montrez-moi" and interface checks all name
// elements by these stable names; only this file knows Grist's real
// selectors. A grist-static upgrade only needs this file updated:
// `npm test` checks that every name still finds its element.
//
// A name may take a parameter after a colon: "colonne:Sport", "page:Adhérents".

import { norm } from './inspection';

type Trouveur = (doc: Document, param?: string) => Element | null;

const q = (sel: string): Trouveur => (doc) => doc.querySelector(sel);
const parTexte = (sel: string, texte?: string, doc?: Document) =>
  [...(doc as Document).querySelectorAll(sel)].find((e) => norm(e.textContent) === norm(texte)) ?? null;

export const SELECTEURS: Record<string, { trouver: Trouveur; description: string; exemple?: string }> = {
  'panneau-creation': { trouver: q('.test-right-panel'), description: 'Le panneau de création, à droite' },
  'ouvrir-panneau-creation': { trouver: q('.test-right-opener'), description: "Le bouton qui ouvre ou ferme le panneau de création" },
  'onglet-colonne': { trouver: q('.test-right-tab-field'), description: "L'onglet Colonne du panneau de création" },
  'onglet-vue': { trouver: q('.test-right-tab-pagewidget'), description: "L'onglet Vue du panneau de création" },
  'type-colonne': { trouver: q('.test-fbuilder-type-select'), description: 'Le choix du type de colonne' },
  'formule-colonne': { trouver: q('.test-field-formula, .formula_field_sidepane'), description: 'La formule de la colonne, dans le panneau' },
  'bouton-nouveau': { trouver: q('.test-dp-add-new'), description: 'Le bouton « Nouveau », en haut à gauche' },
  'nouvelle-table': { trouver: q('.test-dp-empty-table'), description: 'Le menu « Ajouter une table vide »' },
  'nouvelle-page': { trouver: q('.test-dp-add-new-page'), description: 'Le menu « Ajouter une page »' },
  'ajouter-vue': { trouver: q('.test-dp-add-widget-to-page'), description: 'Le menu « Ajouter une vue à la page »' },
  'importer': { trouver: q('.test-dp-import-option'), description: "Le menu d'import" },
  'liste-pages': { trouver: q('.test-treeview-container'), description: 'La liste des pages, à gauche' },
  'page': {
    trouver: (d, nom) => parTexte('.test-docpage-label', nom, d)?.closest('.test-treeview-itemHeader') ?? null,
    description: 'Une page dans la liste de gauche', exemple: 'page:Adhérents',
  },
  'donnees-source': { trouver: q('.test-tools-raw'), description: 'Le lien « Données source »' },
  'regles-acces': { trouver: q('.test-tools-access-rules'), description: 'Le lien « Règles d’accès »' },
  'historique': { trouver: q('.test-tools-log'), description: "Le lien « Historique » du document" },
  'annuler': { trouver: q('.test-undo'), description: 'Le bouton Annuler' },
  'refaire': { trouver: q('.test-redo'), description: 'Le bouton Rétablir' },
  'recherche': { trouver: q('.test-tb-search-icon'), description: 'La loupe de recherche' },
  'colonne': {
    trouver: (d, nom) => {
      const h = [...d.querySelectorAll('.column_name')].find((e) => {
        const t = e.querySelector('.test-column-title-text, .kf_elabel_text') ?? e;
        return norm(t.textContent) === norm(nom);
      });
      return h ?? null;
    },
    description: "L'en-tête d'une colonne de la vue active", exemple: 'colonne:Sport',
  },
  'menu-colonne': {
    trouver: (d, nom) => SELECTEURS.colonne.trouver(d, nom)?.querySelector('.test-column-menu-trigger') ?? null,
    description: "Le petit menu d'une colonne (apparaît au survol)", exemple: 'menu-colonne:Sport',
  },
  'ajout-colonne': { trouver: q('.mod-add-column'), description: 'Le « + » à droite des en-têtes, pour ajouter une colonne' },
  'cellule': {
    trouver: (d, param) => {
      const [col, ligne] = String(param).split('@');
      const h = SELECTEURS.colonne.trouver(d, col);
      if (!h) return null;
      const scroll = h.closest('.gridview_data_scroll') ?? d;
      const idx = [...(h.parentElement?.querySelectorAll('.column_name:not(.mod-add-column)') ?? [])].indexOf(h);
      const r = scroll.querySelectorAll('.gridview_row .record')[Number(ligne ?? 0)];
      return r?.querySelectorAll('.field')[idx] ?? null;
    },
    description: "Une cellule : colonne@numéro de ligne (à partir de 0)", exemple: 'cellule:Sport@0',
  },
  'filtre-ajout': { trouver: q('.test-add-filter-btn'), description: 'Le bouton « + » pour ajouter un filtre' },
  'tri-filtre': { trouver: q('.test-section-menu-sortAndFilter'), description: 'Le bouton Trier et filtrer de la vue' },
  'menu-vue': { trouver: q('.test-section-menu-viewLayout'), description: 'Le menu « … » de la vue' },
  'vue': {
    trouver: (d, titre) => parTexte('.test-viewsection-title', titre, d)?.closest('.view_leaf') ?? d.querySelector('.view_leaf.active_section'),
    description: 'Une vue de la page, par son titre', exemple: 'vue:ADHERENTS',
  },
  'fiche': { trouver: q('.test-record-card-popup-wrapper'), description: "La fiche ouverte d'un enregistrement" },
  'source-donnees-vue': { trouver: q('.test-config-data'), description: "L'onglet Données de la vue, dans le panneau" },
  'selection-par': { trouver: q('.test-right-select-by'), description: 'Le choix « Sélectionnée par »' },
};

/** Finds a named element in Grist's document. Throws for an unknown name. */
export function trouver(doc: Document, nom: string): Element | null {
  const i = nom.indexOf(':');
  const cle = i < 0 ? nom : nom.slice(0, i);
  const param = i < 0 ? undefined : nom.slice(i + 1);
  const s = SELECTEURS[cle];
  if (!s) throw new Error(`Sélecteur inconnu : ${cle}`);
  return s.trouver(doc, param);
}

export const nomsSelecteurs = () => Object.keys(SELECTEURS);
