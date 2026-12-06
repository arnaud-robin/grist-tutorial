// Exercises that need no Grist (Repérage, Modélisation) are played inline,
// in the course, where the exercise card stands: the right-hand panel is
// kept for Grist. Once done, the learner folds the exercise back into its
// card and goes on reading.
import { exercice } from '../exercices/registre';
import { el, annoncer } from './dom';
import { maj, progression } from './progression';
import { lancerReperage } from './reperage';
import { lancerModelisation } from './modelisation';

export const TYPES_INTEGRES = ['reperage', 'modelisation'];
export const estIntegre = (type: string) => TYPES_INTEGRES.includes(type);

/** Marks an exercise passed or seen (never downgrades a pass). */
export function terminerExercice(id: string, statut: 'reussi' | 'vu') {
  maj((p) => {
    const e = p.exercices[id];
    if (e && e.statut !== 'reussi') { e.statut = statut; e.date = new Date().toISOString(); }
    if (p.travail?.exercice === id && statut === 'reussi') delete p.travail;
  });
}

export function lancerIntegre(box: HTMLElement, id: string, opts: { libelle: string; onFin(): void; onFermer(): void }) {
  const exo = exercice(id);
  maj((p) => { p.exercices[id] ??= { statut: 'commence', indices: 0, echecs: 0, date: new Date().toISOString() }; });
  box.innerHTML = '';
  const zone = el('div', { class: 'fg-autre-integre' });
  const fermer = el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-close-line fr-btn--icon-left', onclick: () => opts.onFermer() }, 'Fermer');
  const suite = el('div', { class: 'fg-integre-suite', hidden: true },
    el('button', { type: 'button', class: 'fr-btn fr-icon-arrow-down-line fr-btn--icon-right', onclick: () => opts.onFermer() }, 'Continuer la lecture'));
  const titre = el('h3', { class: 'fr-h5', tabindex: '-1' }, `Exercice : ${exo.texte.titre}`);
  box.append(el('section', { class: 'fg-exo-integre', 'aria-label': `Exercice : ${exo.texte.titre}` },
    el('div', { class: 'fg-exo-integre-tete' },
      el('div', {}, el('p', { class: 'fr-badge fr-badge--sm fr-badge--purple-glycine' }, opts.libelle), titre),
      fermer),
    el('div', { class: 'fg-consigne fr-text--sm', html: exo.texte.consigne }),
    zone,
    suite,
  ));
  const fin = (ok: boolean) => {
    terminerExercice(id, ok ? 'reussi' : 'vu');
    suite.hidden = false;
    annoncer(ok ? 'Exercice réussi' : 'Exercice terminé');
    opts.onFin();
  };
  const indice = () => maj((p) => { const e = p.exercices[id]; if (e) e.indices++; });
  if (exo.type === 'reperage') lancerReperage(zone, exo.texte, fin, indice);
  else lancerModelisation(zone, exo.texte, fin, indice);
  titre.focus({ preventScroll: true });
  if (progression().exercices[id]?.statut === 'reussi') suite.hidden = false;
}
