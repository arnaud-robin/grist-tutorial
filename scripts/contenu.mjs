// Compiles content/ (Markdown chapters with directives, YAML quizzes,
// exercises, glossary) into src/generated/contenu.json, and writes
// src/generated/registre.ts, which imports the code of every exercise.
//
// Directives available to authors (see CONTRIBUER.md):
//   :::retenir | :::attention | :::pourquoi | :::plus-loin  [Titre]   … :::
//   :::essayez <id>                                                    … :::
//   ::exercice{<id>}    ::quiz    ::capture{<id> alt="…"}    ::animation{<id> alt="…"}
//   ::repere{cible="colonne:Sport" texte="…"}
//   ```schema  (YAML)          ```formule  (formule, ---, explications)
//   [[terme]]  [[texte affiché|terme]]   glossary tooltip
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, relative, basename } from 'node:path';
import { createRequire } from 'node:module';
import { marked } from 'marked';
import * as yaml from 'js-yaml';

const ROOT = new URL('..', import.meta.url).pathname;
const C = join(ROOT, 'content');
const erreurs = [];
const avertissements = [];
const err = (m) => erreurs.push(m);
const warn = (m) => avertissements.push(m);

marked.setOptions({ gfm: true, breaks: false });
// Markdown tables get the DSFR table markup (borders, header, horizontal scroll on narrow screens).
marked.use({ hooks: { postprocess: (h) => h
  .replace(/<table>/g, '<div class="fr-table fr-table--bordered fr-table--multiline fr-table--no-caption"><div class="fr-table__wrapper"><div class="fr-table__container"><div class="fr-table__content"><table>')
  .replace(/<\/table>/g, '</table></div></div></div></div>') } });

const lireYaml = (f) => (existsSync(f) ? yaml.load(readFileSync(f, 'utf8')) : undefined);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const normTerme = (s) => slug(s).replace(/-/g, '');

function frontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return [{}, src];
  return [yaml.load(m[1]) || {}, src.slice(m[0].length)];
}

function attrs(s = '') {
  const out = {};
  let rest = s.replace(/(\w+)="([^"]*)"/g, (_, k, v) => { out[k] = v; return ''; }).trim();
  if (rest) out.id = rest.split(/\s+/)[0];
  return out;
}

// ---------- Glossary ----------
// content/glossaire.yaml, plus any content/glossaire/*.yaml (one per part, so writers do not clash).
const glossaireBrut = [lireYaml(join(C, 'glossaire.yaml')) || [], ...(existsSync(join(C, 'glossaire')) ? readdirSync(join(C, 'glossaire')).filter((f) => f.endsWith('.yaml')).sort().map((f) => lireYaml(join(C, 'glossaire', f)) || []) : [])].flat();
const glossaire = glossaireBrut.map((g) => ({ ...g, cle: normTerme(g.terme), definitionHtml: marked.parseInline(g.definition) }));
const glossIndex = new Map();
for (const g of glossaire) {
  if (glossIndex.has(g.cle)) err(`glossaire : terme en double : « ${g.terme} »`);
  glossIndex.set(g.cle, g);
  for (const v of g.variantes || []) glossIndex.set(normTerme(v), g);
}

function glossairiser(md, ctx) {
  return md.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => {
    const terme = b ?? a;
    const g = glossIndex.get(normTerme(terme));
    if (!g) { err(`${ctx} : terme absent du glossaire : « ${terme} »`); return a; }
    return `<button type="button" class="fg-terme" data-terme="${esc(g.cle)}" aria-describedby="def-${esc(g.cle)}">${esc(a)}</button>`;
  });
}

// ---------- Blocks ----------
const ENCADRES = {
  retenir: { titre: 'À retenir', classe: 'fr-callout fg-retenir', icone: 'fr-icon-bookmark-line' },
  attention: { titre: 'Attention', classe: 'fr-alert fr-alert--warning fg-encadre', icone: '' },
  pourquoi: { titre: 'Pourquoi ?', classe: 'fr-callout fr-callout--blue-cumulus fg-pourquoi', icone: 'fr-icon-question-line' },
  'plus-loin': { titre: 'Pour aller plus loin', classe: 'fr-callout fr-callout--green-emeraude fg-plusloin', icone: 'fr-icon-lightbulb-line' },
};

function rendreSchema(src, ctx) {
  let d;
  try { d = yaml.load(src); } catch (e) { err(`${ctx} : schéma invalide : ${e.message}`); return ''; }
  const tables = d.tables || [];
  const cartes = tables.map((t) => {
    const cols = (t.colonnes || []).map((c) => {
      const [nom, type] = String(c).split(/\s*:\s*/);
      const ref = /^(→|->)\s*/.test(type || '') ? type.replace(/^(→|->)\s*/, '') : null;
      const liste = /^(⇉|=>)\s*/.test(type || '') ? type.replace(/^(⇉|=>)\s*/, '') : null;
      return `<li${ref || liste ? ' class="fg-schema-lien"' : ''}><span>${esc(nom)}</span>${type ? `<span class="fg-schema-type">${ref ? `<span aria-hidden="true">→</span> ${esc(ref)}` : liste ? `<span aria-hidden="true">⇉</span> liste de ${esc(liste)}` : esc(type)}</span>` : ''}</li>`;
    }).join('');
    return `<div class="fg-schema-table"${t.note ? ` title="${esc(t.note)}"` : ''}><div class="fg-schema-nom">${esc(t.nom)}</div><ul>${cols}</ul>${t.note ? `<p class="fg-schema-note">${esc(t.note)}</p>` : ''}</div>`;
  }).join('');
  const desc = tables.map((t) => `Table ${t.nom} : ${(t.colonnes || []).map((c) => String(c).replace(/→|->/, 'référence vers').replace(/⇉|=>/, 'liste de références vers')).join(', ')}`).join('. ');
  return `<figure class="fg-schema" role="group" aria-label="${esc(d.titre || 'Schéma de tables')}"><div class="fg-schema-tables">${cartes}</div><figcaption>${esc(d.titre || '')}<span class="fr-sr-only"> — ${esc(desc)}</span></figcaption></figure>`;
}

const MOTS = /\b(if|else|elif|return|and|or|not|in|for|None|True|False|def|lambda)\b/g;
function colorer(code) {
  return esc(code)
    .replace(/(&quot;[^&]*?&quot;|'[^']*')/g, '<span class="fg-f-str">$1</span>')
    .replace(/(\$[A-Za-z_][\w]*)/g, '<span class="fg-f-col">$1</span>')
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="fg-f-num">$1</span>')
    .replace(MOTS, '<span class="fg-f-mot">$1</span>');
}
function rendreFormule(src) {
  const [code, expl = ''] = src.split(/\n---\n/);
  const lignes = expl.split('\n').filter((l) => l.trim()).map((l) => {
    const m = l.match(/^`([^`]+)`\s*:\s*(.*)$/);
    return m ? `<li><code>${colorer(m[1])}</code> ${marked.parseInline(m[2])}</li>` : `<li>${marked.parseInline(l)}</li>`;
  }).join('');
  return `<div class="fg-formule"><div class="fg-formule-code"><pre><code>${colorer(code.trim())}</code></pre><button type="button" class="fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-clipboard-line fr-btn--icon-left fg-copier" data-copier="${esc(code.trim())}">Copier</button></div>${lignes ? `<ul class="fg-formule-expl">${lignes}</ul>` : ''}</div>`;
}

// ---------- Markdown with directives ----------
function compilerMd(md, ctx, chap) {
  md = glossairiser(md, ctx);
  const lignes = md.split('\n');
  const out = [];
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i];
    let m;
    if ((m = l.match(/^```(schema|formule)\s*$/))) {
      const buf = [];
      for (i++; i < lignes.length && !/^```\s*$/.test(lignes[i]); i++) buf.push(lignes[i]);
      out.push('', m[1] === 'schema' ? rendreSchema(buf.join('\n'), ctx) : rendreFormule(buf.join('\n')), '');
      continue;
    }
    if ((m = l.match(/^:::(retenir|attention|pourquoi|plus-loin|essayez)\b\s*(.*)$/))) {
      const buf = [];
      let depth = 1;
      for (i++; i < lignes.length; i++) {
        if (/^:::\w/.test(lignes[i])) depth++;
        else if (/^:::\s*$/.test(lignes[i]) && --depth === 0) break;
        buf.push(lignes[i]);
      }
      const inner = compilerMd(buf.join('\n'), ctx, chap);
      if (m[1] === 'essayez') {
        const id = m[2].trim();
        if (!id) err(`${ctx} : bloc essayez sans identifiant`);
        chap?.essayez.push(id);
        out.push('', `<div class="fg-essayez" data-essayez="${esc(id)}"><div class="fg-essayez-tete"><span class="fr-icon-cursor-line" aria-hidden="true"></span> Essayez</div><div class="fg-essayez-texte">${inner}</div><div class="fg-essayez-etat" aria-live="polite"></div></div>`, '');
      } else {
        const e = ENCADRES[m[1]];
        const titre = m[2].trim() || e.titre;
        if (m[1] === 'retenir' && chap) chap.aRetenir.push(inner);
        if (m[1] === 'attention') out.push('', `<div class="${e.classe}"><h3 class="fr-alert__title">${esc(titre)}</h3>${inner}</div>`, '');
        else out.push('', `<div class="${e.classe} ${e.icone}"><p class="fr-callout__title">${esc(titre)}</p><div class="fr-callout__text">${inner}</div></div>`, '');
      }
      continue;
    }
    if ((m = l.match(/^::(exercice|quiz|capture|animation|repere)(?:\{(.*)\})?\s*$/))) {
      const a = attrs(m[2]);
      if (m[1] === 'exercice') { chap?.exercices.push(a.id); out.push('', `<div class="fg-bloc-exercice" data-exercice="${esc(a.id)}"></div>`, ''); }
      else if (m[1] === 'quiz') out.push('', `<div class="fg-bloc-quiz" data-quiz="${esc(chap?.id)}"></div>`, '');
      else if (m[1] === 'capture' || m[1] === 'animation') {
        if (!a.alt) err(`${ctx} : ${m[1]} « ${a.id} » sans texte alternatif (alt="…")`);
        chap?.captures.push(a.id);
        out.push('', `<figure class="fr-content-media fg-capture" data-capture="${esc(a.id)}" data-type="${m[1]}" data-alt="${esc(a.alt)}"><figcaption class="fr-content-media__caption">${esc(a.legende || '')}</figcaption></figure>`, '');
      } else if (m[1] === 'repere') {
        out.push('', `<p><button type="button" class="fr-btn fr-btn--secondary fr-btn--sm fr-icon-eye-line fr-btn--icon-left fg-repere-btn" data-cible="${esc(a.cible)}" data-texte="${esc(a.texte || '')}">${esc(a.bouton || 'Montrer dans Grist')}</button></p>`, '');
      }
      continue;
    }
    out.push(l);
  }
  return marked.parse(out.join('\n'));
}

/** HTML text to plain text: entities decoded, &amp; last so "&amp;lt;" stays "&lt;". */
const decoder = (t) => t
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

/** h2 get ids; returns the sections for the table of contents and the search. */
function sectionner(html, chapId) {
  const sections = [];
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, t) => {
    const titre = decoder(t.replace(/<[^>]+>/g, ''));
    const id = slug(titre);
    sections.push({ id, titre });
    return `<h2 id="${id}" tabindex="-1">${t}</h2>`;
  });
  // Search: one entry per section, plain text.
  const parts = html.split(/<h2 /);
  const recherche = parts.map((p, i) => {
    const s = i === 0 ? { id: '', titre: '' } : sections[i - 1];
    const brut = p.replace(/^[^>]*>/, (x) => (i === 0 ? x : '')).replace(/<[^>]+>/g, ' ');
    const txt = decoder(brut).replace(/\s+/g, ' ').trim();
    return { chapitre: chapId, section: s.id, titre: s.titre, texte: txt };
  }).filter((r) => r.texte.length > 20);
  return { html, sections, recherche };
}

// ---------- Quiz, exercises ----------
function compilerQuiz(q, ctx) {
  if (!q) return undefined;
  const questions = (Array.isArray(q) ? q : q.questions || []).map((x, i) => {
    const qctx = `${ctx} question ${i + 1}`;
    const options = (x.options || []).map((o) => {
      if (!o.explication) err(`${qctx} : option « ${o.texte} » sans explication`);
      return { texte: marked.parseInline(String(o.texte)), correct: !!o.correct, explication: marked.parseInline(String(o.explication || '')) };
    });
    const nCorrect = options.filter((o) => o.correct).length;
    if (!nCorrect) err(`${qctx} : aucune bonne réponse`);
    if (!x.multiple && nCorrect > 1) err(`${qctx} : plusieurs bonnes réponses sans « multiple: true »`);
    if (options.length < 2) err(`${qctx} : moins de 2 options`);
    return { question: marked.parseInline(String(x.question)), multiple: !!x.multiple, options };
  });
  if (questions.length < 3 && !ctx.includes('examen')) warn(`${ctx} : moins de 3 questions`);
  return questions;
}

const md = (s, ctx) => (s == null ? '' : compilerMd(String(s), ctx));
function compilerExercice(f, chapId) {
  const x = lireYaml(f);
  const ctx = relative(ROOT, f);
  const id = basename(f, '.yaml');
  if (x.id && x.id !== id) err(`${ctx} : l'id « ${x.id} » diffère du nom du fichier`);
  for (const k of ['titre', 'type', 'consigne', 'criteres', 'indices', 'reussite']) if (x[k] == null && !(x.type === 'chrono' && ['criteres'].includes(k))) err(`${ctx} : champ « ${k} » manquant`);
  if (x.indices && x.indices.length !== 3) err(`${ctx} : il faut exactement 3 indices`);
  const criteres = {};
  for (const [k, v] of Object.entries(x.criteres || {})) criteres[k] = typeof v === 'string' ? { libelle: v } : { ...v, indice: v.indice ? md(v.indice, ctx) : undefined };
  if (x.type === 'examen') for (const [k, v] of Object.entries(criteres)) if (!v.indice) err(`${ctx} : l'étape « ${k} » de l'examen n'a pas d'indice`);
  return {
    id, titre: x.titre, type: x.type, chapitre: chapId, duree: x.duree ?? 10,
    consigne: md(x.consigne, ctx),
    criteres,
    erreurs: x.erreurs || {},
    indices: (x.indices || []).map((h) => md(h, ctx)),
    repere: x.repere,
    etapes: x.etapes || {},
    reussite: md(x.reussite, ctx),
    liens: x.liens || [],
    scenarios: x.scenarios,
    donnees: x.donnees,
    niveaux: x.niveaux,
    fichierTs: existsSync(f.replace(/\.yaml$/, '.ts')) ? relative(ROOT, f.replace(/\.yaml$/, '.ts')) : null,
  };
}

// ---------- Programme ----------
export function compiler() {
  const prog = lireYaml(join(C, 'programme.yaml'));
  const exercices = {};
  const recherche = [];
  const essayezTs = [];
  const capturesTs = [];
  // Captures taken in a real Grist server (scripts/captures/serveur.cjs): their ids only.
  const capturesServeur = [];
  const etatsTs = [];
  const parties = prog.parties.map((p) => {
    const dirPartie = join(C, `partie-${p.id}`);
    const items = p.items.map((it) => {
      const dir = join(dirPartie, it.id);
      const base = { ...it, partie: p.id, kind: it.kind || 'chapitre', statut: 'prevu', exercices: [], essayez: [], captures: [], aRetenir: [] };
      if (!existsSync(join(dir, 'index.md'))) return base;
      const [fm, body] = frontMatter(readFileSync(join(dir, 'index.md'), 'utf8'));
      const chap = { ...base, ...fm, id: it.id, statut: fm.statut || 'publie' };
      const ctx = relative(ROOT, join(dir, 'index.md'));
      const { html, sections, recherche: rech } = sectionner(compilerMd(body, ctx, chap), it.id);
      chap.html = html;
      chap.sections = sections;
      recherche.push(...rech.map((r) => ({ ...r, chapitreTitre: chap.kind === 'tp' ? `TP ${p.id} · ${chap.titre}` : chap.kind === 'examen' ? chap.titre : `${it.id.split('-').slice(0, 2).join('.')} ${chap.titre}` })));
      chap.aRetenir = chap.aRetenir;
      chap.quiz = compilerQuiz(lireYaml(join(dir, 'quiz.yaml')), relative(ROOT, join(dir, 'quiz.yaml')));
      if (chap.quiz && !body.includes('::quiz') && chap.kind !== 'examen') err(`${ctx} : quiz.yaml existe mais le chapitre n'a pas de bloc ::quiz`);
      const faq = lireYaml(join(dir, 'faq.yaml'));
      chap.faq = (faq || []).map((f) => ({ question: f.question, reponse: md(f.reponse, ctx) }));
      const exDir = join(dir, 'exercices');
      if (existsSync(exDir)) {
        for (const f of readdirSync(exDir).filter((f) => f.endsWith('.yaml')).sort()) {
          const e = compilerExercice(join(exDir, f), it.id);
          if (exercices[e.id]) err(`Exercice en double : ${e.id}`);
          exercices[e.id] = e;
        }
      }
      if (existsSync(join(dir, 'essayez.ts'))) essayezTs.push(relative(ROOT, join(dir, 'essayez.ts')));
      if (existsSync(join(dir, 'captures.ts'))) capturesTs.push(relative(ROOT, join(dir, 'captures.ts')));
      const serveur = join(dir, 'captures-serveur.cjs');
      if (existsSync(serveur)) capturesServeur.push(...Object.keys(createRequire(import.meta.url)(serveur)));
      for (const ex of chap.exercices) if (!existsSync(join(exDir, `${ex}.yaml`))) err(`${ctx} : exercice « ${ex} » introuvable dans ${relative(ROOT, exDir)}`);
      for (const ca of chap.captures) {
        const has = ['webp', 'png', 'webm', 'gif'].some((x) => existsSync(join(ROOT, 'captures', `${ca}.${x}`)));
        if (!has) warn(`${ctx} : capture « ${ca} » pas encore générée (npm run captures)`);
      }
      return chap;
    });
    return { ...p, items };
  });
  if (existsSync(join(C, 'etats'))) for (const f of readdirSync(join(C, 'etats')).filter((f) => f.endsWith('.ts'))) etatsTs.push(relative(ROOT, join(C, 'etats', f)));

  // Internal links: #/chapitre/<id>[/<section>]
  const ids = new Map(parties.flatMap((p) => p.items.map((i) => [i.id, i])));
  const verifierLiens = (html, ctx) => {
    for (const m of String(html || '').matchAll(/href="#\/chapitre\/([\w-]+)(?:#([\w-]+))?"/g)) {
      const c = ids.get(m[1]);
      if (!c) err(`${ctx} : lien vers un chapitre inconnu : ${m[1]}`);
      else if (m[2] && c.sections && !c.sections.some((s) => s.id === m[2])) err(`${ctx} : lien vers une section inconnue : ${m[1]}#${m[2]}`);
    }
  };
  for (const p of parties) for (const c of p.items) {
    verifierLiens(c.html, c.id);
    for (const pr of c.prerequis || []) if (!ids.has(String(pr))) err(`${c.id} : prérequis inconnu ${pr}`);
  }
  for (const e of Object.values(exercices)) {
    verifierLiens(e.consigne + e.indices.join('') + e.reussite, `exercice ${e.id}`);
    for (const l of e.liens) verifierLiens(`href="${l.href}"`, `exercice ${e.id}`);
    for (const [k, sc] of Object.entries(e.scenarios || {})) if (sc.chapitre && !ids.has(sc.chapitre)) err(`exercice ${e.id} : scénario « ${k} », chapitre inconnu ${sc.chapitre}`);
    for (const [k, c] of Object.entries(e.criteres)) verifierLiens(c.indice, `exercice ${e.id}, critère ${k}`);
  }

  const pages = {};
  if (existsSync(join(C, 'pages'))) for (const f of readdirSync(join(C, 'pages')).filter((f) => f.endsWith('.md'))) {
    const [fm, body] = frontMatter(readFileSync(join(C, 'pages', f), 'utf8'));
    pages[basename(f, '.md')] = { ...fm, html: sectionner(compilerMd(body, `pages/${f}`), basename(f, '.md')).html };
  }
  const aideMemoire = existsSync(join(C, 'aide-memoire.md')) ? compilerMd(readFileSync(join(C, 'aide-memoire.md'), 'utf8'), 'aide-memoire.md') : '';

  const captures = {};
  if (existsSync(join(ROOT, 'captures'))) for (const f of readdirSync(join(ROOT, 'captures'))) {
    const m = f.match(/^(.+)\.(webp|png|webm|gif)$/);
    if (m) (captures[m[1]] ??= []).push(m[2]);
  }
  // Screenshots are taken at 2× density: shown at half their pixel size, with their own ratio.
  const taillesCaptures = {};
  for (const id of Object.keys(captures)) if (captures[id].includes('png')) {
    const h = readFileSync(join(ROOT, 'captures', `${id}.png`)).subarray(16, 24);
    taillesCaptures[id] = [Math.round(h.readUInt32BE(0) / 2), Math.round(h.readUInt32BE(4) / 2)];
  }
  return {
    contenu: { titre: prog.titre, parties, exercices, captures, taillesCaptures, glossaire: glossaire.map(({ cle, terme, definitionHtml, chapitre }) => ({ cle, terme, definition: definitionHtml, chapitre })), aideMemoire, pages, recherche },
    exercicesTs: Object.values(exercices).filter((e) => e.fichierTs).map((e) => e.fichierTs),
    essayezTs,
    capturesTs,
    capturesServeur,
    etatsTs,
    erreurs,
    avertissements,
  };
}

export function ecrire() {
  const r = compiler();
  const gen = join(ROOT, 'src', 'generated');
  mkdirSync(gen, { recursive: true });
  writeFileSync(join(gen, 'contenu.json'), JSON.stringify(r.contenu));
  const imp = (f) => '../../' + f.replace(/\.ts$/, '');
  const lines = [
    '// Généré par scripts/contenu.mjs : ne pas modifier.',
    "import { enregistrerExercice, enregistrerEtat } from '../exercices/registre';",
    "import type { ExerciceCode, EtatDepart } from '../exercices/types';",
    "import type { Essayez } from '../site/essayez';",
    "import type { CaptureDef } from '../site/captures';",
    ...r.etatsTs.map((f, i) => `import * as etats${i} from '${imp(f)}';`),
    ...r.exercicesTs.map((f, i) => `import ex${i} from '${imp(f)}';`),
    ...r.essayezTs.map((f, i) => `import es${i} from '${imp(f)}';`),
    ...r.capturesTs.map((f, i) => `import ca${i} from '${imp(f)}';`),
    '',
    `for (const m of [${r.etatsTs.map((_, i) => `etats${i}`).join(', ')}] as Record<string, unknown>[]) for (const v of Object.values(m)) if (v && typeof v === 'object' && 'id' in v && ('tables' in v || 'base' in v || 'actions' in v)) enregistrerEtat(v as EtatDepart);`,
    `for (const e of [${r.exercicesTs.map((_, i) => `ex${i}`).join(', ')}] as ExerciceCode[]) enregistrerExercice(e);`,
    `export const ESSAYEZ: Record<string, Essayez> = Object.assign({}, ${r.essayezTs.map((_, i) => `es${i}`).join(', ') || '{}'});`,
    `export const CAPTURES: Record<string, CaptureDef> = Object.assign({}, ${r.capturesTs.map((_, i) => `ca${i}`).join(', ') || '{}'});`,
    `export const CAPTURES_SERVEUR: string[] = ${JSON.stringify(r.capturesServeur)};`,
    `export const CAPTURES_CHAPITRES: Record<string, string[]> = ${JSON.stringify(Object.fromEntries(r.contenu.parties.flatMap((p) => p.items).filter((i) => i.captures?.length).map((i) => [i.id, i.captures])))};`,
    '',
  ];
  writeFileSync(join(gen, 'registre.ts'), lines.join('\n'));
  return r;
}
