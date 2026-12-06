// "Repérage" exercises (PRD §5): find what is wrong in a document. Two
// modes: click the faulty cells of a fake spreadsheet ("cellules"), or say
// which rule each small table breaks ("choix").
import type { ExerciceTexte } from '../exercices/types';
import { el, annoncer } from './dom';

interface Probleme { cellules: [number, number][]; explication: string }
interface DonneesCellules { mode: 'cellules'; fichier: string; colonnes: string[]; lignes: any[][]; problemes: Probleme[] }
interface DonneesChoix { mode: 'choix'; question: string; choix: string[]; tableaux: { titre: string; colonnes: string[]; lignes: any[][]; reponse: number; explication: string }[] }

export function lancerReperage(root: HTMLElement, t: ExerciceTexte, fin: (ok: boolean) => void, indice: () => void): () => void {
  const d = t.donnees as DonneesCellules | DonneesChoix;
  root.innerHTML = '';
  const zone = el('div', { class: 'fg-reperage' });
  const retour = el('div', { class: 'fg-reperage-retour', 'aria-live': 'polite' });
  const indices = el('div', { class: 'fg-indices' });
  let nIndices = 0;
  const boutonIndice = el('button', { type: 'button', class: 'fr-btn fr-btn--secondary fr-btn--sm fr-icon-lightbulb-line fr-btn--icon-left', onclick: () => {
    if (nIndices >= 3) return;
    indices.append(el('div', { class: 'fg-indice', html: `<p class="fg-indice-titre">Indice ${nIndices + 1}</p>${t.indices[nIndices]}` }));
    nIndices++; indice();
    if (nIndices >= 3) boutonIndice.disabled = true;
  } }, 'Indice');

  let verifier: () => boolean;
  if (d.mode === 'cellules') {
    const choisies = new Set<string>();
    const cle = (r: number, c: number) => `${r}:${c}`;
    const table = el('table', { class: 'fg-tableur' },
      el('caption', {}, d.fichier),
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, ''), ...d.colonnes.map((c) => el('th', { scope: 'col' }, c)))),
      el('tbody', {}, ...d.lignes.map((l, r) => el('tr', {}, el('th', { scope: 'row' }, String(r + 2)), ...l.map((v, c) => el('td', {},
        el('button', {
          type: 'button', class: 'fg-cellule', 'aria-pressed': 'false', 'data-cle': cle(r, c),
          'aria-label': `${d.colonnes[c]}, ligne ${r + 2} : ${v ?? 'vide'}`,
          onclick: (e: Event) => {
            const b = e.currentTarget as HTMLElement;
            const k = cle(r, c);
            if (choisies.has(k)) choisies.delete(k); else choisies.add(k);
            b.setAttribute('aria-pressed', String(choisies.has(k)));
          },
        }, v == null ? '' : String(v))))))));
    zone.append(el('p', { class: 'fr-text--sm' }, 'Cliquez sur les cellules qui posent problème (cliquez à nouveau pour annuler).'), el('div', { class: 'fg-tableur-scroll' }, table));
    verifier = () => {
      const trouves = d.problemes.map((p) => p.cellules.some(([r, c]) => choisies.has(cle(r, c))));
      const bonnes = new Set(d.problemes.flatMap((p) => p.cellules.map(([r, c]) => cle(r, c))));
      const fausses = [...choisies].filter((k) => !bonnes.has(k));
      for (const b of zone.querySelectorAll<HTMLElement>('.fg-cellule')) {
        b.classList.toggle('fausse', fausses.includes(b.dataset.cle!));
      }
      retour.innerHTML = '';
      const n = trouves.filter(Boolean).length;
      retour.append(el('p', { class: 'fr-text--bold' }, `${n} problème(s) trouvé(s) sur ${d.problemes.length}${fausses.length ? `, et ${fausses.length} cellule(s) sans problème sélectionnée(s) (en rouge)` : ''}.`));
      const ul = el('ul');
      d.problemes.forEach((p, i) => { if (trouves[i]) ul.append(el('li', { html: `✓ ${p.explication}` })); });
      retour.append(ul);
      return n === d.problemes.length && !fausses.length;
    };
  } else {
    const reponses: (number | null)[] = d.tableaux.map(() => null);
    zone.append(el('p', {}, d.question));
    d.tableaux.forEach((tb, i) => {
      const nom = `fg-choix-${i}`;
      zone.append(el('fieldset', { class: 'fr-fieldset fg-choix-tableau' },
        el('legend', { class: 'fr-fieldset__legend' }, tb.titre),
        el('div', { class: 'fg-tableur-scroll' }, el('table', { class: 'fg-tableur' },
          el('thead', {}, el('tr', {}, ...tb.colonnes.map((c) => el('th', { scope: 'col' }, c)))),
          el('tbody', {}, ...tb.lignes.map((l) => el('tr', {}, ...l.map((v) => el('td', {}, v == null ? '' : String(v)))))))),
        ...d.choix.map((c, k) => el('div', { class: 'fr-fieldset__element' }, el('div', { class: 'fr-radio-group' },
          el('input', { type: 'radio', id: `${nom}-${k}`, name: nom, onchange: () => { reponses[i] = k; } }),
          el('label', { class: 'fr-label', for: `${nom}-${k}` }, c)))),
        el('p', { class: 'fg-choix-retour', 'aria-live': 'polite' }),
      ));
    });
    verifier = () => {
      let bons = 0;
      zone.querySelectorAll<HTMLElement>('.fg-choix-retour').forEach((p, i) => {
        const ok = reponses[i] === d.tableaux[i].reponse;
        if (ok) bons++;
        p.className = `fg-choix-retour ${ok ? 'fr-valid-text' : reponses[i] == null ? '' : 'fr-error-text'}`;
        p.textContent = reponses[i] == null ? '' : ok ? `Exact. ${d.tableaux[i].explication}` : 'Pas tout à fait : regardez à nouveau ce tableau.';
      });
      retour.textContent = `${bons} bonne(s) réponse(s) sur ${d.tableaux.length}.`;
      return bons === d.tableaux.length;
    };
  }
  let fini = false;
  root.append(zone, el('div', { class: 'fg-actions' },
    el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-icon-check-line fr-btn--icon-left', onclick: () => {
      const ok = verifier();
      annoncer(retour.textContent || '');
      if (ok && !fini) {
        fini = true;
        retour.append(el('div', { class: 'fr-alert fr-alert--success fg-reussite', html: `<h3 class="fr-alert__title">Bravo, exercice réussi !</h3>${t.reussite}` }));
        fin(true);
      }
    } }, 'Vérifier'), boutonIndice), retour, indices);
  return () => {};
}
