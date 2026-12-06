// End-of-chapter quizzes (PRD §5): 3 to 5 questions, single or multiple
// choice, with an explanation for every answer, right or wrong.
import type { Question } from './contenu';
import { el, annoncer } from './dom';
import { maj, progression, SEUIL_QUIZ } from './progression';

export function rendreQuiz(root: HTMLElement, id: string, questions: Question[], opts: { seuil?: number; onFini?: (score: number, total: number) => void; titre?: string } = {}) {
  const seuil = opts.seuil ?? SEUIL_QUIZ;
  root.innerHTML = '';
  const meilleur = progression().quiz[id];
  const form = el('form', { class: 'fg-quiz', novalidate: true });
  root.append(
    el('h2', { id: 'quiz', tabindex: '-1' }, opts.titre ?? 'Quiz'),
    el('p', { class: 'fg-note' }, `${questions.length} questions. Il faut ${Math.round(seuil * 100)} % de bonnes réponses pour valider.${meilleur ? ` Votre meilleur score : ${meilleur.meilleur}/${meilleur.total}.` : ''}`),
    form,
  );
  questions.forEach((q, i) => {
    const nom = `q-${id}-${i}`;
    form.append(el('fieldset', { class: 'fr-fieldset fg-question', 'data-q': String(i) },
      el('legend', { class: 'fr-fieldset__legend', html: `<span class="fg-num">${i + 1}.</span> ${q.question}${q.multiple ? ' <span class="fr-hint-text">Plusieurs réponses possibles</span>' : ''}` }),
      ...q.options.map((o, k) => el('div', { class: 'fr-fieldset__element' }, el('div', { class: q.multiple ? 'fr-checkbox-group' : 'fr-radio-group' },
        el('input', { type: q.multiple ? 'checkbox' : 'radio', id: `${nom}-${k}`, name: nom, value: String(k) }),
        el('label', { class: 'fr-label', for: `${nom}-${k}`, html: o.texte }),
        el('p', { class: 'fg-explication', hidden: true }),
      ))),
    ));
  });
  const resultat = el('div', { class: 'fg-quiz-resultat', 'aria-live': 'polite' });
  const valider = el('button', { type: 'submit', class: 'fr-btn' }, 'Valider mes réponses');
  const refaire = el('button', { type: 'button', class: 'fr-btn fr-btn--secondary', hidden: true, onclick: () => rendreQuiz(root, id, questions, opts) }, 'Recommencer le quiz');
  form.append(el('div', { class: 'fg-actions' }, valider, refaire), resultat);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let score = 0;
    questions.forEach((q, i) => {
      const fs = form.querySelector(`[data-q="${i}"]`)!;
      const coches = new Set([...fs.querySelectorAll<HTMLInputElement>('input:checked')].map((x) => Number(x.value)));
      const juste = q.options.every((o, k) => o.correct === coches.has(k));
      if (juste) score++;
      fs.classList.add(juste ? 'juste' : 'faux');
      q.options.forEach((o, k) => {
        const p = fs.querySelectorAll<HTMLElement>('.fg-explication')[k];
        p.hidden = false;
        const coche = coches.has(k);
        p.className = `fg-explication ${o.correct ? 'bonne' : coche ? 'mauvaise' : ''}`;
        p.innerHTML = `<strong>${o.correct ? 'Bonne réponse' : coche ? 'Mauvaise réponse' : 'Pas la bonne réponse'}.</strong> ${o.explication}`;
      });
      fs.querySelectorAll('input').forEach((x) => { x.disabled = true; });
    });
    const total = questions.length;
    const ok = score / total >= seuil;
    maj((p) => {
      const prev = p.quiz[id];
      p.quiz[id] = { dernier: score, total, meilleur: Math.max(score, prev?.meilleur ?? 0), date: new Date().toISOString() };
    });
    resultat.innerHTML = '';
    resultat.append(el('div', { class: `fr-alert ${ok ? 'fr-alert--success' : 'fr-alert--info'}` },
      el('h3', { class: 'fr-alert__title' }, `${score} / ${total}`),
      el('p', {}, ok ? 'Quiz validé. Les explications sont affichées sous chaque réponse.' : 'Pas encore validé : relisez les explications sous chaque réponse, puis recommencez.')));
    valider.hidden = true;
    refaire.hidden = false;
    annoncer(`Score : ${score} sur ${total}. ${ok ? 'Quiz validé.' : 'Quiz pas encore validé.'}`);
    opts.onFini?.(score, total);
  });
}
