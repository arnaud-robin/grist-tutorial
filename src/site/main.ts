// The site: a single page with hash routes, so the live Grist panel stays
// loaded while the learner moves between chapters.
//   #/                     home and progress dashboard
//   #/partie/<n>           a part
//   #/chapitre/<id>[#sec]  a chapter or TP
//   #/examen  #/attestation  #/glossaire  #/aide-memoire  #/recherche?q=
//   #/progression  #/page/<id>  #/atelier?etat=<id>|exercice=<id> (captures, tests)
import './theme';
import '../generated/registre';
import { ESSAYEZ, CAPTURES } from '../generated/registre';
import { outilsCaptures } from './captures';
import { jouerScenarios } from '../exercices/scenarios';
import { CODES, ETATS, exercice } from '../exercices/registre';
import { chargerEtat, departDe, jouerSolution, resoudreActions } from '../exercices/etat';
import { InspectionDoc } from '../grist/inspection';
import { SELECTEURS, trouver } from '../grist/selecteurs';
import { Atelier, libelleType } from './atelier';
import { CONTENU, item, items, partie, publies, lienItem, numero, voisins, Item } from './contenu';
import { el, html, raw, esc, $, $$, annoncer, duree, telecharger, dateFr } from './dom';
import * as P from './progression';
import { rendreQuiz } from './quiz';
import { chercher, surligner } from './recherche';
import { genererPdf, nouvelIdentifiant } from './attestation';
import { pageExamen } from './examen';
import * as actions from '../exercices/actions';
import { testsAcces } from './tests-navigateur';
import { estIntegre, lancerIntegre } from './exercice-integre';
import { adapterTexte, surveillerRaccourcis } from './raccourcis';

declare const __VERSION__: string;
declare const __GRIST_STATIC__: string;

const vue = document.getElementById('fg-vue')!;
const main = document.getElementById('fg-main')!;
const atelierEl = document.getElementById('fg-atelier')!;
export const atelier = new Atelier(atelierEl);
const mobile = matchMedia('(max-width: 1023px)');
let nettoyer: (() => void)[] = [];

// ---------- Layout ----------

function avecAtelier(oui: boolean) {
  main.classList.toggle('fg-avec-atelier', oui && !mobile.matches);
}

/**
 * The panel is sticky at the top of the window; above it, the header may
 * still be on screen. Its height follows what is left, so the bottom of
 * Grist is never hidden.
 */
function hauteurAtelier() {
  let prevu = false;
  const maj = () => {
    prevu = false;
    const haut = Math.max(0, main.getBoundingClientRect().top);
    // Near the bottom of the page the footer comes up: stop at it.
    const pied = document.querySelector('.fr-footer')?.getBoundingClientRect().top ?? Infinity;
    const h = Math.min(window.innerHeight, pied) - haut;
    document.documentElement.style.setProperty('--fg-hauteur', `${Math.max(320, h)}px`);
  };
  const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(maj); } };
  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
  new ResizeObserver(demander).observe(document.body);
  maj();
}

function separateur() {
  const sep = document.getElementById('fg-separateur')!;
  const min = 380, max = () => window.innerWidth - 420;
  const lu = Number(localStorage.getItem('formation-grist-atelier') || 0);
  const appliquer = (w: number) => {
    w = Math.max(min, Math.min(max(), w));
    document.documentElement.style.setProperty('--fg-atelier', `${w}px`);
    sep.setAttribute('aria-valuenow', String(Math.round(w)));
    localStorage.setItem('formation-grist-atelier', String(Math.round(w)));
  };
  appliquer(lu || Math.round(window.innerWidth * 0.55));
  sep.addEventListener('pointerdown', (e) => {
    sep.setPointerCapture(e.pointerId);
    document.body.classList.add('fg-redimension');
    const move = (ev: PointerEvent) => appliquer(window.innerWidth - ev.clientX);
    const up = () => { sep.removeEventListener('pointermove', move); document.body.classList.remove('fg-redimension'); };
    sep.addEventListener('pointermove', move);
    sep.addEventListener('pointerup', up, { once: true });
  });
  sep.addEventListener('keydown', (e) => {
    const w = atelierEl.getBoundingClientRect().width;
    if (e.key === 'ArrowLeft') { appliquer(w + 40); e.preventDefault(); }
    if (e.key === 'ArrowRight') { appliquer(w - 40); e.preventDefault(); }
  });
}

// ---------- Router ----------

async function router() {
  nettoyer.forEach((f) => f());
  nettoyer = [];
  integresOuverts.clear();
  const hash = location.hash || '#/';
  const [chemin, ancre] = hash.slice(1).split('#');
  const [route, query] = chemin.split('?');
  const params = new URLSearchParams(query || '');
  const parts = route.split('/').filter(Boolean);
  document.body.classList.remove('fg-plein-ecran');
  majNav(parts[0] ?? '');
  try {
    switch (parts[0]) {
      case undefined: case '': accueil(); break;
      case 'partie': pagePartie(Number(parts[1])); break;
      case 'chapitre': await pageChapitre(parts[1], ancre); break;
      case 'examen': pageExamen(vue, atelier, avecAtelier); break;
      case 'attestation': pageAttestation(); break;
      case 'glossaire': pageGlossaire(ancre); break;
      case 'aide-memoire': pageAideMemoire(); break;
      case 'recherche': pageRecherche(params.get('q') ?? ''); break;
      case 'progression': pageProgression(); break;
      case 'page': pageStatique(parts[1]); break;
      case 'atelier': await pageAtelier(params); break;
      default: introuvable();
    }
  } catch (e: any) {
    console.error(e);
    vue.innerHTML = html`<div class="fr-container fr-my-6w"><div class="fr-alert fr-alert--error"><h2 class="fr-alert__title">Une erreur est survenue</h2><p>${e.message}</p></div></div>`.s;
  }
  if (!ancre) { window.scrollTo(0, 0); vue.scrollTo?.(0, 0); }
}

function majNav(route: string) {
  for (const a of $$<HTMLAnchorElement>('.fr-nav__link')) {
    const r = a.getAttribute('href')!.slice(2).split('/')[0];
    if (r === route || (route === 'chapitre' && r === '' )) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
}

function titre(t: string) { document.title = `${t} · ${CONTENU.titre}`; }

function introuvable() {
  avecAtelier(false);
  titre('Page introuvable');
  vue.innerHTML = html`<div class="fr-container fr-my-6w"><h1>Page introuvable</h1><p><a class="fr-link" href="#/">Revenir à l'accueil</a></p></div>`.s;
}

// ---------- Home ----------

function badge(p: typeof CONTENU.parties[number]) {
  return P.partieValidee(p) ? html`<p class="fr-badge fr-badge--success fr-badge--sm">Partie validée</p>` : '';
}

function accueil() {
  avecAtelier(false);
  titre('Accueil');
  const prog = P.progression();
  const commence = Object.keys(prog.chapitres).length + Object.keys(prog.exercices).length > 0;
  const suivant = P.prochain();
  vue.innerHTML = html`
  <div class="fg-hero"><div class="fr-container fr-py-6w">
    <h1>Apprendre Grist, en pratiquant dans un vrai Grist</h1>
    <p class="fr-text--lead">Un cours gratuit et autonome pour les agents publics : de « pourquoi une base de données » jusqu'à un outil complet, avec des exercices vérifiés automatiquement à chaque étape.</p>
    <ul class="fg-promesses">
      <li><span class="fr-icon-book-2-line" aria-hidden="true"></span> Des chapitres courts, à suivre par sessions de 15 à 30 minutes</li>
      <li><span class="fr-icon-cursor-line" aria-hidden="true"></span> Grist s'ouvre à côté du cours : on essaie tout de suite</li>
      <li><span class="fr-icon-checkbox-circle-line" aria-hidden="true"></span> Chaque exercice est vérifié, avec de l'aide quand on bloque</li>
      <li><span class="fr-icon-lock-line" aria-hidden="true"></span> Sans compte : rien ne quitte votre navigateur</li>
    </ul>
    ${suivant ? html`<a class="fr-btn fr-btn--lg fr-icon-arrow-right-line fr-btn--icon-right" href="${lienItem(suivant)}">${commence ? `Reprendre : ${numero(suivant)} ${suivant.titre}` : 'Commencer le cours'}</a>` : ''}
    ${P.apercu() ? html`<p class="fr-badge fr-badge--warning fr-mt-2w">Mode aperçu formateur : toutes les parties sont ouvertes</p>` : ''}
  </div></div>
  <div class="fr-container fr-my-6w">
    <h2>Le programme</h2>
    <div class="fr-grid-row fr-grid-row--gutters">
    ${CONTENU.parties.map((p) => {
      const pc = P.pourcentage(p);
      const pub = publies(p).length;
      return html`<div class="fr-col-12 fr-col-md-6 fr-col-lg-4"><div class="fr-card fr-enlarge-link fg-carte-partie">
        <div class="fr-card__body"><div class="fr-card__content">
          <h3 class="fr-card__title"><a href="#/partie/${p.id}">Partie ${p.id} · ${p.titre}</a></h3>
          <p class="fr-card__desc">${p.resume}</p>
          <div class="fr-card__start">${badge(p)}</div>
          <div class="fr-card__end">
            ${pub ? html`<div class="fg-jauge" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100" aria-label="Avancement de la partie ${p.id}"><span style="width:${pc}%"></span></div><p class="fr-card__detail">${pc} % fait · ${p.items.length} étapes${pub < p.items.length ? ` dont ${p.items.length - pub} en cours d'écriture` : ''}</p>`
              : html`<p class="fr-card__detail">En cours d'écriture</p>`}
          </div>
        </div></div></div></div>`;
    })}
    </div>
    <div class="fr-callout fr-mt-4w"><p class="fr-callout__title">Votre progression reste sur cet ordinateur</p>
      <p class="fr-callout__text">Elle est enregistrée dans votre navigateur, sans compte. Pour changer d'ordinateur, exportez-la dans un fichier depuis la page <a href="#/progression">Ma progression</a>.</p></div>
  </div>`.s;
}

function pagePartie(n: number) {
  const p = partie(n);
  if (!p) return introuvable();
  avecAtelier(false);
  titre(`Partie ${p.id} · ${p.titre}`);
  vue.innerHTML = html`<div class="fr-container fr-my-4w">
    ${fil([['Accueil', '#/'], [`Partie ${p.id}`, '']])}
    <h1>Partie ${p.id} · ${p.titre}</h1>${badge(p)}
    <p class="fr-text--lead">${p.resume}</p>
    <ol class="fg-liste-items">${p.items.map((i) => {
      const fait = P.itemFait(i.id);
      const bloque = i.kind === 'examen' && !P.examenDebloque();
      return html`<li class="fg-item ${fait ? 'fait' : ''}">
        <span class="fg-item-num">${numero(i)}</span>
        <div><h2 class="fr-h5">${i.statut === 'prevu' ? html`<span>${i.titre}</span>` : html`<a href="${lienItem(i)}">${i.titre}</a>`}</h2>
        <p class="fr-text--sm">${i.statut === 'prevu' ? "En cours d'écriture" : `${duree(i.duree ?? 20)}${(i.objectifs ?? []).length ? ` · ${i.objectifs!.join(' · ')}` : ''}`}</p></div>
        <span>${fait ? html`<p class="fr-badge fr-badge--success fr-badge--sm">Terminé</p>` : bloque ? html`<p class="fr-badge fr-badge--sm">Verrouillé</p>` : ''}</span>
      </li>`;
    })}</ol></div>`.s;
}

function fil(liens: [string, string][]) {
  return html`<nav role="navigation" class="fr-breadcrumb" aria-label="vous êtes ici :"><button class="fr-breadcrumb__button" aria-expanded="false" aria-controls="fil">Voir le fil d'Ariane</button>
    <div class="fr-collapse" id="fil"><ol class="fr-breadcrumb__list">${liens.map(([t, h], i) => html`<li>${i === liens.length - 1 ? html`<a class="fr-breadcrumb__link" aria-current="page">${t}</a>` : html`<a class="fr-breadcrumb__link" href="${h}">${t}</a>`}</li>`)}</ol></div></nav>`;
}

// ---------- Chapter ----------

/**
 * Grist is shown when the chapter opens only if the reader manipulates it
 * while reading (a sandbox or an « Essayez » block) or in a TP. Elsewhere it
 * appears with a Grist exercise and goes away with it.
 */
const gristDesLaLecture = (c: Item) => !!c.bacASable || c.essayez.length > 0 || c.kind === 'tp';

async function pageChapitre(id: string, ancre?: string) {
  const c = item(id);
  if (!c) return introuvable();
  if (c.kind === 'examen') { location.hash = '#/examen'; return; }
  // An exercise of another chapter does not follow the learner here.
  if (atelier.exerciceOuvert && !c.exercices.includes(atelier.exerciceOuvert)) atelier.laisserExercice();
  titre(`${numero(c)} ${c.titre}`);
  const p = partie(c.partie)!;
  const { avant, apres } = voisins(id);
  if (c.statut === 'prevu') {
    avecAtelier(false);
    vue.innerHTML = html`<div class="fr-container fr-my-4w">${fil([['Accueil', '#/'], [`Partie ${p.id}`, `#/partie/${p.id}`], [c.titre, '']])}
      <h1>${numero(c)} ${c.titre}</h1>
      <div class="fr-alert fr-alert--info"><h2 class="fr-alert__title">Chapitre en cours d'écriture</h2><p>Voici ce qu'il couvrira.</p></div>
      <dl class="fg-prevu"><dt>Notions</dt><dd>${c.notions ?? ''}</dd><dt>Exercices prévus</dt><dd>${c.exercicesPrevus ?? ''}</dd></dl>
      ${navChapitres(avant, apres)}</div>`.s;
    return;
  }
  const exoOuvertIci = !!atelier.exerciceOuvert && c.exercices.includes(atelier.exerciceOuvert);
  avecAtelier(gristDesLaLecture(c) || exoOuvertIci);
  const prog = P.progression();
  vue.innerHTML = html`<article class="fg-chapitre">
    ${fil([['Accueil', '#/'], [`Partie ${p.id}`, `#/partie/${p.id}`], [c.titre, '']])}
    <header class="fg-chapitre-tete">
      <p class="fg-surtitre">Partie ${p.id} · ${p.titre}</p>
      <h1>${c.kind === 'tp' ? '' : `${numero(c)} `}${c.titre}</h1>
      <ul class="fg-meta">
        <li><span class="fr-icon-time-line" aria-hidden="true"></span> ${duree(c.duree ?? 20)}</li>
        ${(c.prerequis ?? []).length ? html`<li><span class="fr-icon-arrow-go-back-line" aria-hidden="true"></span> Avant : ${c.prerequis!.map((x, i) => html`${i ? ', ' : ''}<a href="#/chapitre/${x}">${numero(item(x)!)} ${item(x)?.titre}</a>`)}</li>` : ''}
        ${prog.chapitres[id]?.lu ? html`<li><p class="fr-badge fr-badge--success fr-badge--sm">Lu</p></li>` : ''}
      </ul>
      ${(c.objectifs ?? []).length ? html`<div class="fg-objectifs"><p class="fr-text--bold">Dans ce chapitre, vous allez :</p><ul>${c.objectifs!.map((o) => html`<li>${o}</li>`)}</ul></div>` : ''}
    </header>
    <div class="fg-cours-texte">${raw(c.html ?? '')}</div>
    ${c.faq?.length ? html`<section class="fg-faq"><h2 id="faq">Questions fréquentes</h2><div class="fr-accordions-group">${c.faq.map((f, i) => html`<section class="fr-accordion"><h3 class="fr-accordion__title"><button class="fr-accordion__btn" aria-expanded="false" aria-controls="faq-${i}">${f.question}</button></h3><div class="fr-collapse" id="faq-${i}">${raw(f.reponse)}</div></section>`)}</div></section>` : ''}
    <div id="fin-chapitre"></div>
    ${navChapitres(avant, apres)}
  </article>`.s;
  hydrater(c);
  // The chapter is read once its end has been seen.
  const fin = $('#fin-chapitre', vue)!;
  const io = new IntersectionObserver((e) => {
    if (e.some((x) => x.isIntersecting) && !P.progression().chapitres[id]?.lu) P.maj((pr) => { pr.chapitres[id] = { lu: new Date().toISOString() }; });
  });
  io.observe(fin);
  nettoyer.push(() => io.disconnect());
  if (ancre) setTimeout(() => { const a = document.getElementById(ancre); a?.scrollIntoView(); (a as HTMLElement)?.focus?.({ preventScroll: true }); }, 30);
  if (!mobile.matches) {
    atelier.onQuitter = () => {
      if (gristDesLaLecture(c)) atelier.bacASable(c.bacASable, c.titre, true);
      else avecAtelier(false);
    };
    atelier.onContinuer = (exoId) => {
      const carte = vue.querySelector<HTMLElement>(`[data-exercice="${exoId}"]`);
      if (!carte) return;
      carte.scrollIntoView({ block: 'start', behavior: 'smooth' });
      carte.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
    };
    if (!exoOuvertIci && gristDesLaLecture(c)) {
      // A TP opens its exercise directly; a chapter shows its sandbox.
      const exoTp = c.kind === 'tp' ? c.exercices[0] : undefined;
      if (exoTp) await atelier.ouvrirExercice(exoTp, { reprendre: P.progression().travail?.exercice === exoTp });
      else await atelier.bacASable(c.bacASable, c.titre);
    }
  }
}

function navChapitres(avant?: Item, apres?: Item) {
  return html`<nav class="fr-pagination fg-nav-chapitres" aria-label="Chapitre précédent et suivant"><ul class="fr-pagination__list">
    ${avant ? html`<li><a class="fr-pagination__link fr-pagination__link--prev fr-pagination__link--lg-label" href="${lienItem(avant)}">${numero(avant)} ${avant.titre}</a></li>` : ''}
    ${apres ? html`<li><a class="fr-pagination__link fr-pagination__link--next fr-pagination__link--lg-label" href="${lienItem(apres)}">${numero(apres)} ${apres.titre}</a></li>` : ''}
  </ul></nav>`;
}

/** Turns the placeholders of the compiled chapter into live blocks. */
export function hydrater(c: Item) {
  // Exercises
  for (const b of $$('[data-exercice]', vue)) rendreCarteExercice(b, b.dataset.exercice!);
  // Quiz
  for (const b of $$('[data-quiz]', vue)) if (c.quiz) rendreQuiz(b, c.id, c.quiz, { titre: 'Quiz du chapitre', onFini: () => majCartes() });
  // Captures
  for (const f of $$('[data-capture]', vue)) rendreCapture(f);
  // Live highlights
  for (const b of $$<HTMLButtonElement>('.fg-repere-btn', vue)) {
    b.addEventListener('click', () => {
      const ok = atelier.montrerRepere(b.dataset.cible!, b.dataset.texte || undefined);
      if (!ok) annoncer("Cet élément n'est pas visible dans Grist pour l'instant.");
    });
    if (mobile.matches) b.hidden = true;
  }
  // Essayez
  const blocs = $$('[data-essayez]', vue);
  for (const b of blocs) {
    const id = b.dataset.essayez!;
    const def = ESSAYEZ[id];
    const etat = $('.fg-essayez-etat', b)!;
    if (mobile.matches) { etat.textContent = 'Utilisez un ordinateur pour essayer.'; continue; }
    const fait = P.progression().essayez[id];
    etat.innerHTML = fait ? '<span class="fr-icon-checkbox-circle-fill fg-ok" aria-hidden="true"></span> Déjà fait. Vous pouvez recommencer.' : '<span class="fg-note">À faire dans Grist, à droite.</span>';
    const outils = el('div', { class: 'fg-essayez-outils' });
    if (def?.repere) outils.append(el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-eye-line fr-btn--icon-left', onclick: () => atelier.montrerRepere(def.repere!, def.repereTexte && adapterTexte(def.repereTexte)) }, 'Montrer où'));
    if (def?.etat) outils.append(el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-refresh-line fr-btn--icon-left', onclick: () => atelier.bacASable(def.etat, c.titre, true) }, 'Préparer Grist pour cet essai'));
    b.append(outils);
  }
  if (blocs.length && !mobile.matches) {
    // Checked after every action; only a change from "not done" to "done" counts.
    const avant = new Map<string, boolean>();
    const tester = () => {
      if (!atelier.panneau.pret) return;
      const doc = new InspectionDoc(atelier.panneau);
      for (const b of blocs) {
        const id = b.dataset.essayez!;
        const def = ESSAYEZ[id];
        if (!def) continue;
        let ok = false;
        try { ok = def.verifier(doc, atelier.panneau); } catch {}
        const prev = avant.get(id);
        avant.set(id, ok);
        if (ok && prev === false) {
          $('.fg-essayez-etat', b)!.innerHTML = '<span class="fr-icon-checkbox-circle-fill fg-ok" aria-hidden="true"></span> <strong>C’est fait, bravo !</strong>';
          b.classList.add('reussi');
          annoncer('Essai réussi');
          P.maj((p) => { p.essayez[id] = new Date().toISOString(); });
        }
      }
    };
    const stop = atelier.panneau.onActivite(tester);
    nettoyer.push(() => { stop(); });
  }
  const stopFin = (() => { const f = atelier.onFin; atelier.onFin = (id) => { f(id); majCartes(); }; return () => { atelier.onFin = f; }; })();
  nettoyer.push(stopFin);
  atelier.onChangement = () => majCartes();
  nettoyer.push(() => { atelier.onChangement = () => {}; });
}

/** Exercises played inline, in the course: their id, while open. */
const integresOuverts = new Set<string>();

function majCartes() {
  for (const b of $$('[data-exercice]', vue)) if (!integresOuverts.has(b.dataset.exercice!)) rendreCarteExercice(b, b.dataset.exercice!);
}

function rendreCarteExercice(b: HTMLElement, id: string) {
  const t = CONTENU.exercices[id];
  if (!t) return;
  const e = P.progression().exercices[id];
  const integre = estIntegre(t.type);
  const ouvert = !integre && atelier.exerciceOuvert === id;
  const statut = e?.statut === 'reussi' ? html`<p class="fr-badge fr-badge--success fr-badge--sm">Réussi</p>` : e?.statut === 'vu' ? html`<p class="fr-badge fr-badge--info fr-badge--sm">Vu (corrigé)</p>` : e ? html`<p class="fr-badge fr-badge--new fr-badge--sm">Commencé</p>` : '';
  const reprendre = P.progression().travail?.exercice === id;
  const ou = integre ? 'ici, dans le cours' : 'dans Grist, à droite';
  b.innerHTML = html`<div class="fg-carte-exo ${ouvert ? 'fg-carte-exo--ouverte' : ''} ${e?.statut === 'reussi' ? 'fg-carte-exo--reussie' : ''}">
    <div><p class="fr-badge fr-badge--sm fr-badge--purple-glycine">${libelleType(t.type)}</p> ${statut}</div>
    <h3 class="fr-h5" tabindex="-1">Exercice : ${t.titre}</h3>
    <p class="fr-text--sm fg-note">${ouvert ? 'En cours dans le panneau de droite : la consigne et les critères sont au-dessus de Grist.' : `${duree(t.duree)} · ${ou}`}</p>
    <div class="fg-carte-exo-actions"></div></div>`.s;
  const actions = $('.fg-carte-exo-actions', b)!;
  if (integre) {
    // Repérage and Modélisation need no Grist: they unfold here, on any screen.
    actions.append(el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-icon-play-line fr-btn--icon-left', onclick: () => ouvrirIntegre(b, id) },
      e?.statut === 'reussi' ? 'Refaire' : e ? 'Reprendre' : "Commencer l'exercice"));
    return;
  }
  if (mobile.matches) { actions.append(el('p', { class: 'fr-text--sm' }, 'Utilisez un ordinateur pour faire cet exercice.')); return; }
  if (ouvert) {
    actions.append(
      el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-btn--secondary fr-icon-arrow-right-line fr-btn--icon-left', onclick: () => document.getElementById('fg-atelier')?.focus() }, 'Aller au panneau'),
      ' ',
      el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-btn--tertiary-no-outline fr-icon-close-line fr-btn--icon-left', onclick: () => atelier.quitter() }, "Fermer l'exercice"));
    return;
  }
  actions.append(el('button', { type: 'button', class: 'fr-btn fr-btn--sm fr-icon-play-line fr-btn--icon-left', onclick: async () => {
    avecAtelier(true);
    await atelier.ouvrirExercice(id, { reprendre });
    document.getElementById('fg-atelier')?.focus();
  } }, reprendre ? 'Reprendre où vous en étiez' : e?.statut === 'reussi' ? 'Refaire' : "Commencer l'exercice"));
}

function ouvrirIntegre(b: HTMLElement, id: string) {
  integresOuverts.add(id);
  const fermer = () => {
    integresOuverts.delete(id);
    rendreCarteExercice(b, id);
    $('h3', b)?.focus({ preventScroll: true });
    b.scrollIntoView({ block: 'nearest' });
  };
  lancerIntegre(b, id, { libelle: libelleType(CONTENU.exercices[id].type), onFin: () => {}, onFermer: fermer });
  b.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function rendreCapture(f: HTMLElement) {
  const id = f.dataset.capture!;
  const alt = f.dataset.alt ?? '';
  const dispo = (CONTENU as any).captures?.[id] as string[] | undefined;
  const legende = f.querySelector('figcaption');
  let media: HTMLElement;
  if (f.dataset.type === 'animation' && dispo?.includes('webm')) {
    media = el('video', { src: `captures/${id}.webm`, muted: true, loop: true, playsinline: true, controls: true, 'aria-label': alt, class: 'fr-responsive-vid' });
  } else if (dispo?.length) {
    const pic = el('picture');
    if (dispo.includes('webp')) pic.append(el('source', { srcset: `captures/${id}.webp`, type: 'image/webp' }));
    const [w, h] = (CONTENU as any).taillesCaptures?.[id] ?? [];
    pic.append(el('img', { src: `captures/${id}.${dispo.includes('png') ? 'png' : dispo[0]}`, alt, loading: 'lazy', ...(w ? { width: String(w), height: String(h) } : {}) }));
    media = pic;
  } else {
    media = el('div', { class: 'fg-capture-absente', role: 'img', 'aria-label': alt }, el('span', { class: 'fr-icon-image-line', 'aria-hidden': 'true' }), ` ${alt}`);
  }
  f.insertBefore(media, legende);
}

// ---------- Other pages ----------

function pageGlossaire(ancre?: string) {
  avecAtelier(false);
  titre('Glossaire');
  const g = [...CONTENU.glossaire].sort((a, b) => a.terme.localeCompare(b.terme, 'fr'));
  vue.innerHTML = html`<div class="fr-container fr-my-4w"><h1>Glossaire</h1>
    <p>Les mots du cours, expliqués simplement. Dans les chapitres, ils sont soulignés en pointillés : cliquez dessus pour voir leur définition.</p>
    <dl class="fg-glossaire">${g.map((x) => html`<dt id="${x.cle}" tabindex="-1">${x.terme}</dt><dd>${raw(x.definition)}${x.chapitre ? html` <a href="#/chapitre/${x.chapitre}">Voir le chapitre ${numero(item(x.chapitre)!)}</a>` : ''}</dd>`)}</dl></div>`.s;
  if (ancre) document.getElementById(ancre)?.focus();
}

function pageAideMemoire() {
  avecAtelier(false);
  titre('Aide-mémoire');
  const retenir = items().filter((i) => i.aRetenir?.length);
  vue.innerHTML = html`<div class="fr-container fr-my-4w fg-aide-memoire">
    <div class="fg-imprimer"><h1>Aide-mémoire</h1><button type="button" class="fr-btn fr-btn--secondary fr-icon-printer-line fr-btn--icon-left" onclick="window.print()">Imprimer</button></div>
    ${raw(CONTENU.aideMemoire)}
    <h2>À retenir, chapitre par chapitre</h2>
    ${retenir.map((i) => html`<section class="fg-retenir-chap"><h3><a href="#/chapitre/${i.id}">${numero(i)} ${i.titre}</a></h3>${raw(i.aRetenir.join(''))}</section>`)}
  </div>`.s;
}

function pageRecherche(q: string) {
  avecAtelier(false);
  titre('Recherche');
  const res = chercher(q);
  vue.innerHTML = html`<div class="fr-container fr-my-4w"><h1>Recherche</h1>
    <form class="fr-search-bar fr-mb-4w" role="search" id="fg-form-recherche"><label class="fr-label" for="fg-q">Rechercher dans le cours</label>
      <input class="fr-input" type="search" id="fg-q" name="q" value="${q}" placeholder="Par exemple : référence, lookupRecords, filtre"><button class="fr-btn" type="submit">Rechercher</button></form>
    ${q ? html`<p role="status">${res.length ? `${res.length} résultat(s) pour « ${q} »` : `Aucun résultat pour « ${q} ».`}</p>` : ''}
    <ol class="fg-resultats">${res.map((r) => html`<li><a href="${r.href}"><strong>${raw(surligner(r.titre, q))}</strong></a><span class="fg-note"> · ${r.sousTitre}</span><p class="fr-text--sm">${raw(surligner(r.extrait, q))}</p></li>`)}</ol></div>`.s;
  $('#fg-form-recherche', vue)!.addEventListener('submit', (e) => { e.preventDefault(); location.hash = `#/recherche?q=${encodeURIComponent(($('#fg-q', vue) as HTMLInputElement).value)}`; });
  if (!q) ($('#fg-q', vue) as HTMLInputElement).focus();
}

function pageProgression() {
  avecAtelier(false);
  titre('Ma progression');
  const prog = P.progression();
  const lignes = Object.entries(prog.exercices).map(([id, e]) => ({ id, ...e, t: CONTENU.exercices[id] })).filter((x) => x.t);
  vue.innerHTML = html`<div class="fr-container fr-my-4w"><h1>Ma progression</h1>
    <p>Votre progression est enregistrée dans ce navigateur uniquement. Rien n'est envoyé.</p>
    <div class="fr-btns-group fr-btns-group--inline-md">
      <button type="button" class="fr-btn fr-icon-download-line fr-btn--icon-left" id="fg-exporter">Exporter dans un fichier</button>
      <label class="fr-btn fr-btn--secondary fr-icon-upload-line fr-btn--icon-left" for="fg-importer">Importer un fichier</label>
      <input type="file" id="fg-importer" accept="application/json,.json" class="fr-sr-only">
      <button type="button" class="fr-btn fr-btn--tertiary fr-icon-delete-line fr-btn--icon-left" id="fg-reinit">Réinitialiser</button>
    </div>
    <div id="fg-import-retour" role="status"></div>
    <h2>Les parties</h2>
    <div class="fr-table"><table><caption class="fr-sr-only">Avancement par partie</caption><thead><tr><th scope="col">Partie</th><th scope="col">Avancement</th><th scope="col">Validée</th></tr></thead><tbody>
    ${CONTENU.parties.map((p) => html`<tr><td>${p.id} · ${p.titre}</td><td>${P.pourcentage(p)} %</td><td>${P.partieValidee(p) ? 'Oui' : 'Non'}</td></tr>`)}</tbody></table></div>
    <h2>Les exercices</h2>
    ${lignes.length ? html`<div class="fr-table"><table><caption class="fr-sr-only">Exercices commencés</caption><thead><tr><th scope="col">Exercice</th><th scope="col">Statut</th><th scope="col">Indices consultés</th><th scope="col">Vérifications en échec</th></tr></thead><tbody>
    ${lignes.map((x) => html`<tr><td><a href="#/chapitre/${x.t.chapitre}">${x.t.titre}</a></td><td>${{ reussi: 'Réussi', vu: 'Vu (corrigé)', commence: 'Commencé' }[x.statut]}</td><td>${x.indices}</td><td>${x.echecs}</td></tr>`)}</tbody></table></div>` : html`<p>Aucun exercice commencé.</p>`}
    <h2>Mode aperçu formateur</h2>
    <p>Pour relire le cours, le mode aperçu ouvre toutes les parties, examen compris. Il ne délivre pas d'attestation.</p>
    <div class="fr-toggle"><input type="checkbox" class="fr-toggle__input" id="fg-apercu" ${P.apercu() ? 'checked' : ''}><label class="fr-toggle__label" for="fg-apercu">Mode aperçu</label></div>
  </div>`.s;
  $('#fg-exporter', vue)!.addEventListener('click', () => telecharger(`progression-formation-grist-${new Date().toISOString().slice(0, 10)}.json`, P.exporter()));
  $('#fg-importer', vue)!.addEventListener('change', async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    const r = $('#fg-import-retour', vue)!;
    try { P.importer(await f.text()); r.innerHTML = '<div class="fr-alert fr-alert--success fr-alert--sm"><p>Progression importée.</p></div>'; setTimeout(pageProgression, 1200); }
    catch (err: any) { r.innerHTML = html`<div class="fr-alert fr-alert--error fr-alert--sm"><p>${err.message}</p></div>`.s; }
  });
  $('#fg-reinit', vue)!.addEventListener('click', () => {
    if (confirm('Effacer toute votre progression ? Pensez à l’exporter avant si vous voulez la garder.')) { P.reinitialiser(); pageProgression(); annoncer('Progression réinitialisée'); }
  });
  $('#fg-apercu', vue)!.addEventListener('change', (e) => { localStorage.setItem('formation-grist-apercu', (e.target as HTMLInputElement).checked ? '1' : '0'); });
}

function pageStatique(id: string) {
  const p = CONTENU.pages[id];
  if (!p) return introuvable();
  avecAtelier(false);
  titre(p.titre);
  vue.innerHTML = html`<div class="fr-container fr-my-4w fg-page"><h1>${p.titre}</h1>${raw(p.html.replace('{version}', __VERSION__).replace('{grist}', __GRIST_STATIC__))}</div>`.s;
}

function pageAttestation() {
  avecAtelier(false);
  titre('Attestation de suivi');
  const prog = P.progression();
  const meilleur = P.meilleurExamen();
  if (!meilleur || P.apercu()) {
    vue.innerHTML = html`<div class="fr-container fr-my-4w"><h1>Attestation de suivi</h1>
      <div class="fr-alert fr-alert--info"><p>${P.apercu() ? "Le mode aperçu ne délivre pas d'attestation." : "L'attestation se débloque quand vous avez réussi l'examen final."}</p></div>
      <p><a class="fr-link" href="#/examen">Aller à l'examen final</a></p></div>`.s;
    return;
  }
  const a = prog.attestation;
  vue.innerHTML = html`<div class="fr-container fr-my-4w"><h1>Attestation de suivi</h1>
    <p>Bravo pour votre réussite à l'examen final (score : ${meilleur.score} / 100, le ${dateFr(meilleur.date)}) !</p>
    <div class="fr-notice fr-notice--info"><div class="fr-container"><p>L'attestation est générée dans votre navigateur. Elle indique qu'elle est délivrée sans vérification d'identité ni des résultats.</p></div></div>
    <form id="fg-attestation" class="fr-mt-4w">
      <div class="fr-input-group"><label class="fr-label" for="fg-prenom">Prénom</label><input class="fr-input" id="fg-prenom" required autocomplete="given-name" value="${a?.prenom ?? ''}"></div>
      <div class="fr-input-group"><label class="fr-label" for="fg-nom">Nom</label><input class="fr-input" id="fg-nom" required autocomplete="family-name" value="${a?.nom ?? ''}"></div>
      <button class="fr-btn fr-icon-download-line fr-btn--icon-left" type="submit">Télécharger l'attestation (PDF)</button>
    </form></div>`.s;
  $('#fg-attestation', vue)!.addEventListener('submit', (e) => {
    e.preventDefault();
    const prenom = ($('#fg-prenom', vue) as HTMLInputElement).value.trim();
    const nom = ($('#fg-nom', vue) as HTMLInputElement).value.trim();
    if (!prenom || !nom) return;
    const att: P.Attestation = {
      id: prog.attestation?.id ?? nouvelIdentifiant(),
      prenom, nom,
      date: meilleur.date,
      parties: CONTENU.parties.filter(P.partieValidee).map((p) => p.id).concat(6),
      scoreExamen: meilleur.score,
      verification: { statut: 'non-verifiee', proconnectSub: null, documentFinal: null, empreinte: null, lienVerification: null },
    };
    P.maj((p) => { p.attestation = att; });
    telecharger(`attestation-formation-grist-${nom.toLowerCase().replace(/\W+/g, '-')}.pdf`, genererPdf(att));
  });
}

/** Grist alone, full screen: used by the capture generator and the tests. */
async function pageAtelier(params: URLSearchParams) {
  document.body.classList.add('fg-plein-ecran');
  avecAtelier(true);
  vue.innerHTML = '';
  if (params.get('exercice')) await atelier.ouvrirExercice(params.get('exercice')!);
  else await atelier.bacASable(params.get('etat') ?? undefined, 'Atelier', true);
}

// ---------- Global behaviours ----------

function comportements() {
  // Glossary tooltips
  const bulle = el('div', { class: 'fg-bulle-terme', role: 'tooltip', hidden: true });
  document.body.append(bulle);
  let courant: HTMLElement | null = null;
  const fermer = () => { bulle.hidden = true; courant?.setAttribute('aria-expanded', 'false'); courant = null; };
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('.fg-terme');
    if (t) {
      if (courant === t) return fermer();
      const g = CONTENU.glossaire.find((x) => x.cle === t.dataset.terme);
      if (!g) return;
      courant = t;
      t.setAttribute('aria-expanded', 'true');
      bulle.id = `def-${g.cle}`;
      bulle.innerHTML = html`<strong>${g.terme}</strong> : ${raw(g.definition)} <a href="#/glossaire#${g.cle}">Glossaire</a>`.s;
      bulle.hidden = false;
      const r = t.getBoundingClientRect();
      bulle.style.left = `${Math.max(8, Math.min(r.left + window.scrollX, window.innerWidth - 340))}px`;
      bulle.style.top = `${r.bottom + window.scrollY + 6}px`;
      return;
    }
    if (!(e.target as HTMLElement).closest('.fg-bulle-terme')) fermer();
    const c = (e.target as HTMLElement).closest<HTMLElement>('.fg-copier');
    if (c) navigator.clipboard?.writeText(c.dataset.copier ?? '').then(() => { c.textContent = 'Copié'; annoncer('Formule copiée'); setTimeout(() => { c.textContent = 'Copier'; }, 1500); });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
  // Header search
  document.getElementById('fg-recherche-entete')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = (document.getElementById('fg-recherche-entete-q') as HTMLInputElement).value;
    location.hash = `#/recherche?q=${encodeURIComponent(q)}`;
  });
  mobile.addEventListener('change', () => router());
}

async function demarrer() {
  await P.charger();
  separateur();
  hauteurAtelier();
  comportements();
  surveillerRaccourcis(document.body);
  window.addEventListener('hashchange', router);
  await router();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

// For the tests and the capture generator.
(window as any).__fg = {
  atelier, CONTENU, CODES, ETATS, ESSAYEZ, SELECTEURS, P,
  exercice, chargerEtat, departDe, jouerSolution, resoudreActions, InspectionDoc, trouver, jouerScenarios,
};
(window as any).__fgActions = actions;
(window as any).__fgCaptures = outilsCaptures(atelier, CAPTURES);
(window as any).__fgTestsAcces = () => testsAcces(atelier.panneau);

demarrer();
