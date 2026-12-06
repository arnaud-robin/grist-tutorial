// "Modélisation" exercises (PRD §5): compose a structure outside Grist, by
// dragging columns into tables (or with the "Ranger dans" list, at the
// keyboard), and linking tables. The check reads properties, not names:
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

  const deposer = (col: string, tid: number) => {
    const tb = tables.find((x) => x.id === tid);
    if (tb && !tb.colonnes.includes(col)) tb.colonnes.push(col);
    rendre();
  };

  function rendre() {
    zone.innerHTML = '';
    const pool = el('div', { class: 'fg-modele-pool', role: 'list', 'aria-label': 'Informations à ranger' });
    for (const c of d.colonnes) {
      const n = tables.filter((tb) => tb.colonnes.includes(c)).length;
      const chip = el('div', { class: `fg-puce${n ? ' rangee' : ''}`, role: 'listitem', draggable: 'true', ondragstart: (e: DragEvent) => e.dataTransfer?.setData('text/plain', c) },
        el('span', {}, c),
        el('select', { class: 'fg-ranger', 'aria-label': `Ranger « ${c} » dans`, onchange: (e: Event) => { const v = Number((e.target as HTMLSelectElement).value); if (v) deposer(c, v); } },
          el('option', { value: '' }, 'Ranger dans…'), ...tables.map((tb) => el('option', { value: String(tb.id) }, tb.nom))));
      pool.append(chip);
    }
    const cartes = el('div', { class: 'fg-modele-tables' });
    for (const tb of tables) {
      const carte = el('div', {
        class: 'fg-modele-table', ondragover: (e: DragEvent) => { e.preventDefault(); carte.classList.add('survol'); },
        ondragleave: () => carte.classList.remove('survol'),
        ondrop: (e: DragEvent) => { e.preventDefault(); const c = e.dataTransfer?.getData('text/plain'); if (c) deposer(c, tb.id); },
      },
        el('input', { class: 'fr-input fg-modele-nom', value: tb.nom, 'aria-label': 'Nom de la table', onchange: (e: Event) => { tb.nom = (e.target as HTMLInputElement).value; rendre(); } }),
        el('ul', {}, ...tb.colonnes.map((c) => el('li', {}, c, el('button', { type: 'button', class: 'fg-retirer', 'aria-label': `Retirer ${c} de ${tb.nom}`, onclick: () => { tb.colonnes = tb.colonnes.filter((x) => x !== c); rendre(); } }, '×'))),
          ...tb.liens.map((l) => el('li', { class: 'fg-lien' }, `→ ${tables.find((x) => x.id === l)?.nom ?? '?'}`, el('button', { type: 'button', class: 'fg-retirer', 'aria-label': 'Retirer ce lien', onclick: () => { tb.liens = tb.liens.filter((x) => x !== l); rendre(); } }, '×')))),
        tb.colonnes.length ? null : el('p', { class: 'fg-note' }, 'Glissez des informations ici'),
        el('div', { class: 'fg-modele-actions' },
          el('select', { class: 'fr-select fg-relier', 'aria-label': `Relier ${tb.nom} à une autre table`, onchange: (e: Event) => { const v = Number((e.target as HTMLSelectElement).value); if (v && !tb.liens.includes(v)) tb.liens.push(v); rendre(); } },
            el('option', { value: '' }, 'Relier à…'), ...tables.filter((x) => x.id !== tb.id).map((x) => el('option', { value: String(x.id) }, x.nom))),
          el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm', onclick: () => { tables = tables.filter((x) => x !== tb); tables.forEach((x) => { x.liens = x.liens.filter((l) => l !== tb.id); }); rendre(); } }, 'Supprimer la table')),
      );
      cartes.append(carte);
    }
    zone.append(
      el('h3', { class: 'fr-h6' }, 'Informations à ranger'), pool,
      el('div', { class: 'fg-modele-entete' }, el('h3', { class: 'fr-h6' }, 'Vos tables'),
        el('button', { type: 'button', class: 'fr-btn fr-btn--secondary fr-btn--sm fr-icon-add-line fr-btn--icon-left', onclick: () => { tables.push({ id: ++seq, nom: `Table ${seq}`, colonnes: [], liens: [] }); rendre(); } }, 'Ajouter une table')),
      cartes,
      el('div', { class: 'fg-actions' },
        el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-icon-check-line fr-btn--icon-left', onclick: verifier }, 'Vérifier'),
        el('button', { type: 'button', class: 'fr-btn fr-btn--secondary fr-btn--sm fr-icon-lightbulb-line fr-btn--icon-left', disabled: nIndices >= 3, onclick: () => { nIndices++; indice(); rendreIndices(); rendre(); } }, 'Indice'),
        d.correction ? el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary fr-btn--sm', onclick: corriger }, 'Voir une correction') : null),
      retour, indices,
    );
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
