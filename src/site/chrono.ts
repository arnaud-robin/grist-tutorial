// "Défi chrono" exercises: the Grist Speedrun's missions, played in the
// panel (src/speedrun/ is copied from grist-speedrun). Without a timer the
// first time; with the timer and the speedrun's target time afterwards.
import { mount, type Session } from '../speedrun/grist';
import { LEVELS, isMac, type Step } from '../speedrun/levels';
import { el } from './dom';

const KEY_FR: Record<string, string> = { Enter: 'Entrée', Escape: 'Échap', Delete: 'Suppr', Space: 'Espace', Home: 'Début', End: 'Fin' };
const KEY_SYM: Record<string, string> = { ArrowDown: '↓', ArrowUp: '↑', ArrowLeft: '←', ArrowRight: '→', Backspace: '⌫' };
function touche(k: string) {
  if (k === 'Mod') return isMac ? '⌘' : 'Ctrl';
  if (k === 'Alt') return isMac ? '⌥' : 'Alt';
  if (k === 'Shift') return isMac ? '⇧' : 'Maj';
  return KEY_FR[k] ?? KEY_SYM[k] ?? (k.length === 1 ? k.toUpperCase() : k);
}
export function etapesClavier(steps: Step[]) {
  const box = el('span', { class: 'fg-touches' });
  steps.forEach((s, i) => {
    if (i) box.append(el('span', { class: 'fg-puis', 'aria-label': 'puis' }, '›'));
    if (s.startsWith('type:')) box.append('tapez ', el('code', {}, s.slice(5)));
    else if (s.startsWith('menu:')) box.append('choisissez ', el('q', {}, s.slice(5).split('|')[1] ?? s.slice(5)));
    else {
      let parts = s.split(/\+(?=.)/);
      if (isMac) parts = parts.flatMap((p) => (p === 'Home' ? ['fn', 'ArrowLeft'] : p === 'End' ? ['fn', 'ArrowRight'] : [p]));
      box.append(el('span', { class: 'fg-combo' }, ...parts.map((p) => el('kbd', {}, touche(p)))));
    }
  });
  return box;
}

/** grist-static's save, share and sign-in buttons mean nothing in the course. */
function masquerHorsSujet(win: any) {
  try {
    const st = win.document.createElement('style');
    st.textContent = '.test-tb-share, .test-tb-share-action, .test-user-sign-in, .test-user-sign-up, .test-dm-org, .test-tb-saved-status, .test-unsaved-tag { display: none !important; }';
    win.document.head.appendChild(st);
  } catch {}
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

export function lancerChrono(root: HTMLElement, texte: { id: string; niveaux?: string[] }, fin: (ok: boolean) => void): () => void {
  const niveaux = LEVELS.filter((l) => (texte.niveaux ?? []).includes(l.id));
  const missions = niveaux.flatMap((l) => l.missions.map((m) => ({ m, niveau: l })));
  const cle = `formation-grist-chrono-${texte.id}`;
  let dejaFait = (() => { try { return localStorage.getItem(cle) === '1'; } catch { return false; } })();
  let session: Session | null = null;
  let arrete = false;
  root.innerHTML = '';

  const barre = el('div', { class: 'fg-chrono-barre' });
  const mission = el('p', { class: 'fg-chrono-mission', 'aria-live': 'polite' });
  const indice = el('div', { class: 'fg-chrono-indice' });
  const timer = el('span', { class: 'fg-chrono-timer', 'aria-hidden': 'true' });
  const stage = el('div', { class: 'fg-chrono-stage' });
  const voile = el('div', { class: 'fg-voile visible' }, 'Chargement de Grist…');
  root.append(barre, el('div', { class: 'fg-chrono-tete' }, mission, timer), indice, el('div', { class: 'fg-chrono-grist' }, stage, voile));

  const debut = () => {
    barre.innerHTML = '';
    barre.append(
      el('p', {}, `${missions.length} missions, au clavier : ${niveaux.map((l) => `${l.emoji} ${l.title}`).join(', ')}.`),
      el('p', { class: 'fr-text--sm' }, dejaFait ? 'Cette fois, le chronomètre tourne : chaque clic dans Grist coûte 5 secondes.' : "Première fois : pas de chronomètre. Prenez le temps de trouver chaque raccourci, l'indice s'affiche au bout de 8 secondes."),
      el('button', { type: 'button', class: 'fr-btn fr-btn--sm', onclick: () => jouer() }, 'Commencer'),
    );
    voile.textContent = 'Prêt ?';
  };

  const jouer = async () => {
    barre.innerHTML = '';
    const progres = el('div', { class: 'fg-chrono-progres', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(missions.length) });
    const passer = el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary fr-btn--sm' }, 'Passer');
    barre.append(progres, passer);
    let total = 0, clics = 0, passees = 0;
    for (let i = 0; i < missions.length && !arrete; i++) {
      const { m, niveau } = missions[i];
      progres.setAttribute('aria-valuenow', String(i));
      progres.innerHTML = missions.map((_, k) => `<span class="${k < i ? 'fait' : k === i ? 'cours' : ''}"></span>`).join('');
      mission.textContent = `${i + 1}/${missions.length} · ${niveau.emoji} ${m.text}`;
      indice.innerHTML = '';
      voile.textContent = 'Chargement de Grist…';
      voile.classList.add('visible');
      session?.destroy();
      try { session = await mount(stage, m.setup(), 'Grisville – inventaire'); } catch { voile.textContent = "Grist n'a pas pu se charger."; return; }
      masquerHorsSujet(session.win);
      if (arrete) return;
      voile.classList.remove('visible');
      const s = session;
      const montrerIndice = () => { indice.replaceChildren(el('span', {}, 'Indice : '), etapesClavier(m.steps()), m.note ? el('span', { class: 'fg-note' }, ` ${m.note}`) : ''); };
      indice.append(el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm', onclick: () => { montrerIndice(); s.focus(); } }, 'Indice'));
      const tIndice = setTimeout(montrerIndice, 8000);
      const t0 = performance.now();
      const ecoule = () => (performance.now() - t0) / 1000 + s.clicks() * 5;
      const res = await new Promise<'ok' | 'passe' | 'stop'>((resolve) => {
        let fini = false;
        const finir = (r: 'ok' | 'passe' | 'stop') => { if (!fini) { fini = true; clearInterval(poll); cancelAnimationFrame(raf); resolve(r); } };
        const tester = () => { if (arrete) return finir('stop'); try { if (m.check(s.g)) finir('ok'); } catch {} };
        const poll = setInterval(tester, 150);
        s.onActivity(() => setTimeout(tester, 30));
        passer.onclick = () => finir('passe');
        let raf = 0;
        const tick = () => { if (dejaFait) timer.textContent = fmt(total + ecoule()); if (!fini) raf = requestAnimationFrame(tick); };
        tick();
      });
      clearTimeout(tIndice);
      if (res === 'stop') return;
      total += ecoule() + (res === 'passe' ? 10 : 0);
      clics += s.clicks();
      if (res === 'passe') passees++;
      voile.textContent = res === 'ok' ? '✓' : '⏭';
      voile.classList.add('visible');
      await new Promise((r) => setTimeout(r, 450));
    }
    session?.destroy();
    session = null;
    if (arrete) return;
    try { localStorage.setItem(cle, '1'); } catch {}
    const objectif = niveaux.reduce((n, l) => n + l.par, 0);
    const ok = passees === 0;
    barre.innerHTML = '';
    mission.textContent = ok ? 'Défi terminé, sans passer de mission !' : `Défi terminé, avec ${passees} mission(s) passée(s).`;
    voile.textContent = ok ? '🏁' : '⏭';
    indice.replaceChildren(
      el('p', {}, dejaFait ? `Temps : ${fmt(total)} (objectif ${objectif} s). ${clics ? `${clics} clic(s) : +${clics * 5} s.` : 'Aucun clic.'}` : 'La prochaine fois, le chronomètre tournera.'),
      el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-btn--secondary', onclick: () => jouer() }, 'Rejouer'),
    );
    dejaFait = true;
    fin(ok);
  };
  debut();
  return () => { arrete = true; session?.destroy(); };
}
