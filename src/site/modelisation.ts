// "Modélisation" exercises (PRD §5): compose a structure outside Grist, by
// dragging columns into tables (or, at the keyboard and on touch screens,
// pressing a label then the table's "Déposer ici"), and linking tables. The check reads properties, not names:
// nothing repeated, columns that belong together are together, the links
// that must exist exist. Table names are free.
import type { ExerciceTexte } from '../exercices/types';
import { el, annoncer } from './dom';

interface Donnees {
  colonnes: string[];
  tables?: string[];
  attendu: {
    /** Columns that must share a table; two groups never share one. */
    groupes: string[][];
    /** [a, b]: the table holding a refers to the table holding b. */
    liens?: [string, string][];
  };
  correction?: { nom: string; colonnes: string[]; liens?: string[] }[];
}
interface TableM { id: number; nom: string; colonnes: string[]; liens: number[] }

export function lancerModelisation(root: HTMLElement, t: ExerciceTexte, fin: (ok: boolean) => void, indice: () => void): () => void {
  const d = t.donnees as Donnees;
  let seq = 0;
  let tables: TableM[] = (d.tables ?? ['Table 1', 'Table 2']).map((nom) => ({ id: ++seq, nom, colonnes: [], liens: [] }));
  let fini = false;
  let nIndices = 0;
  const retour = el('div', { class: 'fg-modele-retour', 'aria-live': 'polite' });
  const indices = el('div', { class: 'fg-indices' });
  const zone = el('div', { class: 'fg-modele' });
  root.innerHTML = '';
  root.append(zone);

  /** The label picked by a click or a key press, waiting for its table. */
  let choisie: string | null = null;
  const deposer = (col: string, tid: number) => {
    const tb = tables.find((x) => x.id === tid);
    if (tb && !tb.colonnes.includes(col)) tb.colonnes.push(col);
    choisie = null;
    // Keep the keyboard on the next label still to place, if any.
    const suivante = d.colonnes.find((c) => !tables.some((x) => x.colonnes.includes(c)));
    rendre(suivante ? `puce:${suivante}` : `table:${tid}`);
  };

  function rendre(focus?: string) {
    zone.innerHTML = '';
    const pool = el('ul', { class: 'fg-modele-pool', 'aria-label': 'Informations à ranger' });
    for (const c of d.colonnes) {
      const n = tables.filter((tb) => tb.colonnes.includes(c)).length;
      const choisir = () => {
        choisie = choisie === c ? null : c;
        rendre(`puce:${c}`);
        if (choisie) annoncer(`« ${c} » choisie : choisissez maintenant la table où la déposer.`);
      };
      // A div, not a <button>: Firefox does not start a drag from a button.
      const chip = el('div', {
        role: 'button', tabindex: '0', class: `fg-puce fr-icon-drag-move-2-line${n ? ' rangee' : ''}`, draggable: 'true', 'aria-pressed': String(choisie === c), 'data-focus': `puce:${c}`,
        title: 'Glissez-moi dans une table',
        ondragstart: (e: DragEvent) => { e.dataTransfer?.setData('text/plain', c); zone.classList.add('fg-glisse'); },
        ondragend: () => zone.classList.remove('fg-glisse'),
        onclick: choisir,
        onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(); } },
      }, c, n ? el('span', { class: 'fr-sr-only' }, ' (déjà rangée)') : null);
      pool.append(el('li', {}, chip));
    }
    const cartes = el('div', { class: 'fg-modele-tables' });
    for (const tb of tables) {
      const autres = tables.filter((x) => x.id !== tb.id && !tb.liens.includes(x.id));
      const carte = el('div', {
        class: 'fg-modele-table', ondragover: (e: DragEvent) => { e.preventDefault(); carte.classList.add('survol'); },
        ondragleave: () => carte.classList.remove('survol'),
        ondrop: (e: DragEvent) => { e.preventDefault(); zone.classList.remove('fg-glisse'); const c = e.dataTransfer?.getData('text/plain'); if (c) deposer(c, tb.id); },
      },
        el('input', { class: 'fr-input fg-modele-nom', value: tb.nom, 'aria-label': 'Nom de la table', 'data-focus': `table:${tb.id}`, onchange: (e: Event) => { tb.nom = (e.target as HTMLInputElement).value; rendre(); } }),
        el('ul', { class: 'fg-modele-colonnes' }, ...tb.colonnes.map((c) => el('li', {}, c, el('button', { type: 'button', class: 'fg-retirer', 'aria-label': `Retirer ${c} de ${tb.nom}`, onclick: () => { tb.colonnes = tb.colonnes.filter((x) => x !== c); rendre(); } }, '×'))),
          ...tb.liens.map((l) => { const cible = tables.find((x) => x.id === l)?.nom ?? '?'; return el('li', { class: 'fg-lien' }, el('span', {}, el('span', { class: 'fg-lien-fleche', 'aria-hidden': 'true' }, '→ '), `renvoie à « ${cible} »`), el('button', { type: 'button', class: 'fg-retirer', 'aria-label': `Retirer le lien vers ${cible}`, onclick: () => { tb.liens = tb.liens.filter((x) => x !== l); rendre(); } }, '×')); })),
        choisie
          ? el('button', { type: 'button', class: 'fr-btn fr-btn--sm fg-deposer', onclick: () => deposer(choisie!, tb.id) }, `Déposer « ${choisie} » ici`)
          : tb.colonnes.length ? null : el('p', { class: 'fg-note fg-depot-vide' }, 'Glissez des informations ici'),
        autres.length ? el('div', { class: 'fg-modele-relier' },
          el('label', { class: 'fr-label', for: `fg-relier-${tb.id}` }, `Chaque ligne de « ${tb.nom} » renvoie à une ligne de :`),
          el('select', { class: 'fr-select fg-relier', id: `fg-relier-${tb.id}`, onchange: (e: Event) => { const v = Number((e.target as HTMLSelectElement).value); if (v && !tb.liens.includes(v)) tb.liens.push(v); rendre(`table:${tb.id}`); } },
            el('option', { value: '' }, '(aucune table)'), ...autres.map((x) => el('option', { value: String(x.id) }, x.nom)))) : null,
        el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fg-supprimer-table', onclick: () => { tables = tables.filter((x) => x !== tb); tables.forEach((x) => { x.liens = x.liens.filter((l) => l !== tb.id); }); rendre(); } }, 'Supprimer la table'),
      );
      cartes.append(carte);
    }
    zone.append(
      el('h3', { class: 'fr-h6' }, 'Informations à ranger'),
      el('p', { class: 'fr-text--sm fg-modele-aide' }, el('strong', {}, 'Glissez chaque étiquette dans une table.'), ' Au clavier ou sur un écran tactile : touchez l’étiquette, puis « Déposer ici ».'),
      pool,
      el('div', { class: 'fg-modele-entete' }, el('h3', { class: 'fr-h6' }, 'Vos tables'),
        el('button', { type: 'button', class: 'fr-btn fr-btn--secondary fr-btn--sm fr-icon-add-line fr-btn--icon-left', onclick: () => { tables.push({ id: ++seq, nom: `Table ${seq}`, colonnes: [], liens: [] }); rendre(); } }, 'Ajouter une table')),
      cartes,
      el('div', { class: 'fg-actions' },
        el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-icon-check-line fr-btn--icon-left', onclick: verifier }, 'Vérifier'),
        el('button', { type: 'button', class: 'fr-btn fr-btn--secondary fr-btn--sm fr-icon-lightbulb-line fr-btn--icon-left', disabled: nIndices >= 3, onclick: () => { nIndices++; indice(); rendreIndices(); rendre(); } }, 'Indice'),
        d.correction ? el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary fr-btn--sm', onclick: corriger }, 'Voir une correction') : null),
      retour, indices,
    );
    if (focus) zone.querySelector<HTMLElement>(`[data-focus="${CSS.escape(focus)}"]`)?.focus();
  }

  function rendreIndices() {
    indices.innerHTML = '';
    for (let i = 0; i < nIndices; i++) indices.append(el('div', { class: 'fg-indice', html: `<p class="fg-indice-titre">Indice ${i + 1}</p>${t.indices[i]}` }));
  }

  function corriger() {
    if (!d.correction) return;
    seq = 0;
    tables = d.correction.map((c) => ({ id: ++seq, nom: c.nom, colonnes: [...c.colonnes], liens: [] }));
    d.correction.forEach((c, i) => { tables[i].liens = (c.liens ?? []).map((n) => tables.find((x) => x.nom === n)!.id); });
    rendre();
    retour.textContent = 'Voici une correction possible. Ce n’est pas la seule : comparez-la à la vôtre.';
    if (!fini) { fini = true; fin(false); }
  }

  function verifier() {
    const problemes: string[] = [];
    const ou = (c: string) => tables.filter((tb) => tb.colonnes.includes(c));
    for (const c of d.colonnes) {
      const n = ou(c).length;
      if (n === 0) problemes.push(`« ${c} » n'est rangée dans aucune table.`);
      if (n > 1) problemes.push(`« ${c} » est répétée dans ${n} tables : une information ne doit être saisie qu'à un seul endroit.`);
    }
    const tableDe = (c: string) => ou(c)[0];
    d.attendu.groupes.forEach((g, i) => {
      const ts = new Set(g.map((c) => tableDe(c)?.id).filter(Boolean));
      if (ts.size > 1) problemes.push(`${g.map((c) => `« ${c} »`).join(', ')} décrivent la même chose : elles vont dans la même table.`);
      d.attendu.groupes.forEach((h, j) => {
        if (j <= i) return;
        const a = tableDe(g[0]), b = tableDe(h[0]);
        if (a && b && a === b) problemes.push(`La table « ${a.nom} » mélange deux sujets (par exemple « ${g[0]} » et « ${h[0]} ») : une table = un sujet.`);
      });
    });
    for (const [a, b] of d.attendu.liens ?? []) {
      const ta = tableDe(a), tb = tableDe(b);
      if (!ta || !tb || ta === tb) continue;
      if (!ta.liens.includes(tb.id)) {
        problemes.push(tb.liens.includes(ta.id)
          ? `Le lien entre « ${ta.nom} » et « ${tb.nom} » est dans le mauvais sens : c'est chaque ligne de « ${ta.nom} » qui renvoie à une ligne de « ${tb.nom} ».`
          : `Il manque un lien de « ${ta.nom} » vers « ${tb.nom} ».`);
      }
    }
    retour.innerHTML = '';
    if (problemes.length) {
      retour.append(el('p', { class: 'fr-text--bold' }, `Pas encore : ${problemes.length} point(s) à revoir.`), el('ul', {}, ...problemes.slice(0, 5).map((p) => el('li', {}, p))));
      annoncer(`${problemes.length} point(s) à revoir`);
    } else {
      retour.append(el('div', { class: 'fr-alert fr-alert--success fg-reussite', html: `<h3 class="fr-alert__title">Bravo, votre structure tient la route !</h3>${t.reussite}` }));
      annoncer('Exercice réussi');
      if (!fini) { fini = true; fin(true); }
    }
  }

  rendre();
  return () => {};
}
