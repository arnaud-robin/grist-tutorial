// The final exam (PRD §9): the town hall's requests, built from a story
// with no steps given. The document is checked by scenarios; a final quiz
// covers what the scenarios cannot test. Passed when the mandatory
// scenarios 1 to 4 pass and the quiz reaches 70 %. Can be retaken freely.
import type { Atelier } from './atelier';
import type { ResultatScenario } from '../exercices/scenarios';
import type { SessionExercice } from '../exercices/moteur';
import { CONTENU, items, numero } from './contenu';
import { html, raw, $, annoncer, dateFr } from './dom';
import * as P from './progression';
import { rendreQuiz } from './quiz';

export const EXAMEN_ID = 'examen-mairie';
const QUIZ_ID = 'examen';

/** Score out of 100: building steps 30, scenarios 1–4 40, scenario 5 10, quiz 20, minus 2 per hint. */
export function calculerScore(etapes: { ok: boolean }[], scenarios: ResultatScenario[], quiz: { score: number; total: number }, indices: number) {
  const pEtapes = etapes.length ? (30 * etapes.filter((e) => e.ok).length) / etapes.length : 0;
  const obl = scenarios.filter((s) => s.obligatoire);
  const pObl = obl.length ? (40 * obl.filter((s) => s.ok).length) / obl.length : 0;
  const fac = scenarios.filter((s) => !s.obligatoire);
  const pFac = fac.length ? (10 * fac.filter((s) => s.ok).length) / fac.length : 10;
  const pQuiz = quiz.total ? (20 * quiz.score) / quiz.total : 0;
  return Math.max(0, Math.round(pEtapes + pObl + pFac + pQuiz - 2 * indices));
}

export function pageExamen(vue: HTMLElement, atelier: Atelier, avecAtelier: (b: boolean) => void) {
  const it = items().find((i) => i.kind === 'examen');
  document.title = `Examen final · ${CONTENU.titre}`;
  if (!it || it.statut === 'prevu') {
    avecAtelier(false);
    vue.innerHTML = html`<div class="fr-container fr-my-4w"><h1>Examen final</h1><div class="fr-alert fr-alert--info"><p>L'examen est en cours d'écriture.</p></div></div>`.s;
    return;
  }
  if (!P.examenDebloque()) {
    avecAtelier(false);
    const manque = CONTENU.parties.filter((p) => p.id <= 5 && !P.partieValidee(p));
    vue.innerHTML = html`<div class="fr-container fr-my-4w"><h1>Examen final : la mairie</h1>
      <div class="fr-alert fr-alert--info"><h2 class="fr-alert__title">L'examen se débloque quand les parties 1 à 5 sont validées</h2>
      <p>Une partie est validée quand tous ses quiz sont réussis à 80 % ou plus et que son TP est réussi.</p></div>
      <p>Il vous reste à valider :</p><ul>${manque.map((p) => html`<li><a href="#/partie/${p.id}">Partie ${p.id} · ${p.titre}</a> (${P.pourcentage(p)} % fait)</li>`)}</ul></div>`.s;
    return;
  }
  avecAtelier(true);
  const prog = P.progression();
  const reprendre = prog.travail?.exercice === EXAMEN_ID;
  vue.innerHTML = html`<article class="fg-chapitre">
    <header class="fg-chapitre-tete"><p class="fg-surtitre">Partie 6</p><h1>Examen final : la mairie</h1>
    <ul class="fg-meta"><li><span class="fr-icon-time-line" aria-hidden="true"></span> environ 2 h, en plusieurs fois si vous voulez</li></ul></header>
    <div class="fr-callout"><p class="fr-callout__title">Les règles de l'examen</p><div class="fr-callout__text"><ul>
      <li>Aucune étape n'est donnée : à vous de construire l'outil. Toutes les structures raisonnables sont acceptées.</li>
      <li>Seuls les indices de niveau 1 sont disponibles, et chacun compte dans le score. « Montrez-moi » et la correction sont désactivés.</li>
      <li>« Vérifier mon document » joue la vie de la mairie sur une copie de votre document : une demande arrive, elle est traitée, on la commente…</li>
      <li>Pour réussir : les scénarios 1 à 4 réussis et le quiz final à 70 % ou plus. Vous pouvez repasser l'examen autant de fois que vous voulez.</li>
    </ul></div></div>
    <div class="fg-cours-texte">${raw(it.html ?? '')}</div>
    <p><button type="button" class="fr-btn fr-icon-play-line fr-btn--icon-left" id="fg-ouvrir-examen">${reprendre ? 'Reprendre mon document' : 'Ouvrir le document de l’examen'}</button></p>
    <section id="fg-resultat-examen" aria-live="polite"></section>
    <section id="fg-quiz-final"></section>
    <section id="fg-historique-examen"></section>
  </article>`.s;

  let derniers: { scenarios: ResultatScenario[]; etapes: { id: string; libelle: string; ok: boolean }[] } | null = null;
  const quizFait = () => P.progression().quiz[QUIZ_ID];

  const enregistrer = () => {
    const q = quizFait();
    if (!derniers || !q) return;
    const quiz = { score: q.dernier, total: q.total };
    const indices = P.progression().exercices[EXAMEN_ID]?.indices ?? 0;
    const reussi = derniers.scenarios.filter((s) => s.obligatoire).every((s) => s.ok) && q.dernier / q.total >= P.SEUIL_QUIZ_FINAL;
    const score = calculerScore(derniers.etapes, derniers.scenarios, quiz, indices);
    P.maj((p) => {
      p.examen.tentatives.push({ date: new Date().toISOString(), etapes: derniers!.etapes, scenarios: derniers!.scenarios.map((s) => ({ id: s.id, ok: s.ok, obligatoire: s.obligatoire })), quiz, indices, reussi, score });
      if (reussi) { const e = p.exercices[EXAMEN_ID]; if (e) e.statut = 'reussi'; }
    });
    rendreResultat(reussi, score);
  };

  const rendreResultat = (reussi: boolean, score: number) => {
    const box = $('#fg-resultat-examen', vue)!;
    const d = derniers!;
    box.innerHTML = html`<h2>Votre résultat</h2>
      <div class="fr-alert ${reussi ? 'fr-alert--success' : 'fr-alert--info'}"><h3 class="fr-alert__title">${reussi ? `Examen réussi : ${score} / 100` : `Pas encore réussi : ${score} / 100`}</h3>
      <p>${reussi ? html`Bravo ! Vous pouvez télécharger <a href="#/attestation">votre attestation de suivi</a>.` : 'Voici ce qui n’a pas marché, et le chapitre à revoir. Corrigez votre document, puis vérifiez à nouveau.'}</p></div>
      <div class="fr-table"><table><caption>Score par étape</caption><thead><tr><th scope="col">Étape</th><th scope="col">Résultat</th></tr></thead><tbody>
      ${d.etapes.map((e) => html`<tr><td>${e.libelle}</td><td>${e.ok ? 'Réussie' : 'À reprendre'}</td></tr>`)}
      ${d.scenarios.map((s) => html`<tr><td>Scénario : ${s.libelle}${s.obligatoire ? '' : ' (facultatif)'}</td><td>${s.ok ? 'Réussi' : html`Raté. ${s.message ?? ''} ${s.chapitre ? html`<a href="#/chapitre/${s.chapitre}">Revoir ${numero(items().find((i) => i.id === s.chapitre)!)}</a>` : ''}`}</td></tr>`)}
      <tr><td>Quiz final</td><td>${quizFait() ? `${quizFait()!.dernier} / ${quizFait()!.total}` : 'Pas encore fait'}</td></tr>
      <tr><td>Indices utilisés</td><td>${P.progression().exercices[EXAMEN_ID]?.indices ?? 0} (−2 points chacun)</td></tr>
      </tbody></table></div>`.s;
    rendreHistorique();
  };

  const rendreHistorique = () => {
    const t = P.progression().examen.tentatives;
    $('#fg-historique-examen', vue)!.innerHTML = t.length ? html`<h2>Vos tentatives</h2><ul>${t.slice().reverse().map((x) => html`<li>${dateFr(x.date)} : ${x.score} / 100, ${x.reussi ? 'réussi' : 'pas encore réussi'}</li>`)}</ul>`.s : '';
  };
  rendreHistorique();

  atelier.examen = {
    onResultat: (scenarios: ResultatScenario[], session: SessionExercice) => {
      derniers = { scenarios, etapes: session.criteres.map((c) => ({ id: c.id, libelle: c.libelle, ok: !!c.ok })) };
      if (quizFait()) enregistrer();
      else {
        $('#fg-resultat-examen', vue)!.innerHTML = html`<div class="fr-alert fr-alert--info"><p>Votre document a été vérifié (${scenarios.filter((s) => s.ok).length} scénario(s) sur ${scenarios.length} réussi(s)). Faites maintenant le quiz final, plus bas, pour obtenir votre score.</p></div>`.s;
        annoncer('Document vérifié. Faites maintenant le quiz final.');
      }
    },
    indice: () => {},
  };

  $('#fg-ouvrir-examen', vue)!.addEventListener('click', () => atelier.ouvrirExercice(EXAMEN_ID, { reprendre }));
  if (it.quiz) rendreQuiz($('#fg-quiz-final', vue)!, QUIZ_ID, it.quiz, { seuil: P.SEUIL_QUIZ_FINAL, titre: 'Quiz final', onFini: () => enregistrer() });
  if (atelier.exo?.id !== EXAMEN_ID) atelier.ouvrirExercice(EXAMEN_ID, { reprendre });
}
