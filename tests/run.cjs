// The site's tests (PRD §6 and §11), in Chromium with a French locale:
//   1. each exercise: the solution, replayed from the start, meets every criterion;
//   2. the start state does not meet every criterion;
//   3. each frequent error, simulated, triggers its own message;
//   4. a variant of the solution with other names is accepted (tolerance);
//   5. a solution "typed by hand" (values instead of formulas) is refused by the mutations;
// plus: the named selectors still find Grist's elements, the access rules
// simulator, the exam scenarios, every page renders, internal links, and an
// automatic accessibility check (axe-core).
// Usage: npm run build && npm test [-- --exercice=relier-sport] [-- --headed] [-- --sans-a11y]
//        [-- --lot=2/5] (one CI lot of exercises) [-- --sans-exercices] (everything else)
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const { serve, ROOT } = require('./server.cjs');

const PORT = Number(process.env.FG_PORT_TESTS) || 8790;
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const ECHECS = path.join(__dirname, 'echecs');
let echecs = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const ko = (m) => { echecs++; console.log(`  ✗ ${m}`); };

async function attendreFg(page) {
  await page.waitForFunction(() => window.__fg && window.__fg.atelier, null, { timeout: 30000 });
}

/** Runs one exercise's 5 tests in the page. */
async function testerExercice(page, id) {
  return page.evaluate(async (id) => {
    const fg = window.__fg;
    const a = fg.atelier;
    const p = a.panneau;
    const exo = fg.exercice(id);
    const out = [];
    const doc = () => new fg.InspectionDoc(p);
    const resultat = (s) => s.criteres.map((c) => `${c.ok ? '✓' : '✗'} ${c.id}${c.ok ? '' : c.message ? ` (${c.message})` : ''}`).join(' ; ');
    const verifierTout = async () => { a.session.evaluer(); await a.session.verifier(true); return a.session; };
    const charger = async () => { await a.ouvrirExercice(id); };
    // 2. start state
    await charger();
    let s = await verifierTout();
    out.push({ test: "l'état de départ ne remplit pas tous les critères", ok: !s.criteres.every((c) => c.ok), detail: resultat(s) });
    const scen = async () => (await fg.jouerScenarios(p, exo, s.ctx));
    const resScen = (r) => r.map((x) => `${x.ok ? '✓' : '✗'} ${x.id}${x.ok ? '' : ` (${x.message})`}`).join(' ; ');
    if (exo.scenarios?.length) {
      const r = await scen();
      out.push({ test: "l'état de départ échoue aux scénarios obligatoires", ok: r.filter((x) => x.obligatoire).every((x) => !x.ok), detail: resScen(r) });
    }
    // 1. solution
    await fg.jouerSolution(p, exo.solution, s.acces).then((acc) => s.setAcces(acc));
    s = await verifierTout();
    out.push({ test: 'la solution remplit tous les critères', ok: s.criteres.every((c) => c.ok) && s.reussi, detail: resultat(s) });
    if (exo.scenarios?.length) {
      const avant = JSON.stringify(p.historique());
      const r = await scen();
      out.push({ test: 'la solution réussit tous les scénarios', ok: r.every((x) => x.ok), detail: resScen(r) });
      out.push({ test: 'les scénarios remettent le document en état', ok: JSON.stringify(p.historique()) === avant && (await verifierTout()).criteres.every((c) => c.ok), detail: `${avant} → ${JSON.stringify(p.historique())}` });
    }
    const histOk = p.historique().taille > 0;
    out.push({ test: "les mutations laissent l'historique de l'apprenant intact", ok: histOk, detail: JSON.stringify(p.historique()) });
    const solutionSnap = p.instantane();
    const accesSolution = structuredClone(s.acces);
    // 3. frequent errors
    for (const e of exo.erreurs ?? []) {
      if (e.depuisDepart) await charger();
      else { await p.charger({ snapshot: solutionSnap }); a.session.setAcces(structuredClone(accesSolution)); }
      const acts = e.simuler(doc());
      if (acts.length) await p.envoyer(acts);
      s = await verifierTout();
      out.push({ test: `l'erreur fréquente « ${e.id} » est détectée`, ok: s.erreur?.id === e.id && !!s.erreur.message, detail: `détectée : ${s.erreur?.id ?? 'aucune'} ; ${resultat(s)}` });
    }
    // 4. tolerance
    if (!exo.texte.criteres || !Object.keys(exo.texte.criteres).length) return out;
    await p.charger({ snapshot: solutionSnap });
    a.session.setAcces(structuredClone(accesSolution));
    const variante = exo.tests?.variante ?? window.__fgActions.varianteNoms;
    await p.envoyer(variante(doc()));
    s = await verifierTout();
    out.push({ test: "une variante avec d'autres noms est acceptée", ok: s.criteres.every((c) => c.ok), detail: resultat(s) });
    // 5. typed by hand
    if (exo.criteres.some((c) => c.mutation)) {
      await p.charger({ snapshot: solutionSnap });
      a.session.setAcces(structuredClone(accesSolution));
      const enDur = exo.tests?.enDur ?? window.__fgActions.formulesEnDur;
      await p.envoyer(enDur(doc()));
      s = await verifierTout();
      const avecMut = s.criteres.filter((c) => c.avecMutation);
      out.push({ test: 'une solution tapée à la main est refusée par les mutations', ok: avecMut.some((c) => c.ok === false), detail: resultat(s) });
    }
    return out;
  }, id);
}

(async () => {
  if (!fs.existsSync(path.join(ROOT, 'app.js'))) { console.error('Lancez d’abord npm run build'); process.exit(1); }
  fs.rmSync(ECHECS, { recursive: true, force: true });
  fs.mkdirSync(ECHECS, { recursive: true });
  const srv = await serve(ROOT, PORT);
  const browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
  const ctx = await browser.newContext({ locale: 'fr-FR', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const erreursPage = [];
  if (process.env.FG_CONSOLE) page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console.log('   console:', m.text().slice(0, 1500)); });
  page.on('pageerror', (e) => erreursPage.push(`${e.message} (${page.url().split('/').pop()}) ${(e.stack || '').split('\n').slice(1, 3).join(' ').trim()}`));
  const base = `http://localhost:${PORT}/`;
  await page.goto(base + '#/atelier?etat=bac-2-5');
  await attendreFg(page);
  await page.waitForFunction(() => window.__fg.atelier.panneau.pret, null, { timeout: 60000 });

  // ---------- Exercises ----------
  // --lot=k/n: only every n-th exercise, from the k-th (CI runs the lots in parallel), and nothing else.
  // --sans-exercices: everything but the exercises (the CI's last lot).
  const [lotK, lotN] = (arg('lot') ?? '1/1').split('/').map(Number);
  const tous = arg('exercice') ? [arg('exercice')] : await page.evaluate(() => [...window.__fg.CODES.keys()].filter((id) => !['chrono', 'reperage', 'modelisation'].includes(window.__fg.CODES.get(id).type)));
  const ids = process.argv.includes('--sans-exercices') ? [] : tous.filter((_, i) => i % lotN === lotK - 1);
  if (arg('lot')) console.log(`Lot ${lotK}/${lotN} : ${ids.length} exercice(s) sur ${tous.length}`);
  for (const id of ids) {
    console.log(`[exercice] ${id}`);
    const t0 = Date.now();
    try {
      const res = await testerExercice(page, id);
      for (const r of res) (r.ok ? ok : ko)(`${r.test}${r.ok ? '' : `\n      ${r.detail}`}`);
    } catch (e) {
      ko(`exception : ${e.message.split('\n')[0]}`);
      await page.screenshot({ path: path.join(ECHECS, `${id}.png`) });
    }
    console.log(`    (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
  if (arg('exercice') || arg('lot')) return fin();

  // ---------- Exercises without Grist checks: Repérage, Modélisation, Défi chrono ----------
  // Repérage and Modélisation unfold inline, in their chapter; the chrono plays in the panel.
  const autres = await page.evaluate(() => Object.values(window.__fg.CONTENU.exercices).filter((e) => ['reperage', 'modelisation', 'chrono'].includes(e.type)).map((e) => ({ id: e.id, type: e.type, chapitre: e.chapitre, donnees: e.donnees })));
  for (const e of autres) {
    console.log(`[${e.type}] ${e.id}`);
    try {
      let box;
      if (e.type === 'chrono') {
        await page.goto(`${base}#/atelier?exercice=${e.id}`);
        await page.waitForFunction(() => window.__fg?.atelier?.exerciceOuvert, null, { timeout: 30000 });
        box = page.locator('#fg-atelier .fg-autre');
      } else {
        await page.goto(`${base}#/chapitre/${e.chapitre}`);
        box = page.locator(`#fg-vue [data-exercice="${e.id}"]`);
        await box.locator('button', { hasText: /Commencer|Reprendre|Refaire/ }).click();
        await box.locator('.fg-exo-integre').waitFor();
      }
      const verifier = () => box.locator('.fg-actions button', { hasText: 'Vérifier' }).click();
      const reussi = () => box.locator('.fg-reussite').count().then((n) => n > 0);
      if (e.type === 'reperage' && e.donnees.mode === 'choix') {
        // A wrong answer first, then the right ones.
        await box.locator(`#fg-choix-0-${(e.donnees.tableaux[0].reponse + 1) % e.donnees.choix.length}`).check({ force: true });
        await verifier();
        (!(await reussi()) ? ok : ko)('une mauvaise réponse est refusée');
        for (const [i, t] of e.donnees.tableaux.entries()) await box.locator(`#fg-choix-${i}-${t.reponse}`).check({ force: true });
        await verifier();
        ((await reussi()) ? ok : ko)('les bonnes réponses réussissent');
        await box.locator('button', { hasText: 'Continuer la lecture' }).click();
        ((await box.locator('.fg-carte-exo .fr-badge--success').count()) ? ok : ko)('« Continuer la lecture » referme l’exercice, marqué réussi');
      } else if (e.type === 'reperage') {
        await verifier();
        (!(await reussi()) ? ok : ko)('sans rien cliquer, ce n’est pas réussi');
        for (const pb of e.donnees.problemes) { const [r, c] = pb.cellules[0]; await box.locator(`.fg-cellule[data-cle="${r}:${c}"]`).click(); }
        await verifier();
        ((await reussi()) ? ok : ko)('chaque problème trouvé, c’est réussi');
      } else if (e.type === 'modelisation') {
        const ranger = async (col, n) => { await box.locator('.fg-puce', { hasText: col }).first().click(); await box.locator('.fg-modele-table').nth(n - 1).locator('.fg-deposer').click(); };
        const g = e.donnees.attendu.groupes;
        const nTables = () => box.locator('.fg-modele-table').count();
        // Everything in one table: refused, with a message about mixing subjects.
        for (const c of e.donnees.colonnes) await ranger(c, 1);
        await verifier();
        const msg = await box.locator('.fg-modele-retour').textContent();
        (!(await reussi()) && /mélange/.test(msg) ? ok : ko)(`tout dans une table est refusé${/mélange/.test(msg) ? '' : ` : ${msg}`}`);
        for (const t of await box.locator('.fg-modele-table li .fg-retirer').all().then((l) => l.reverse())) await t.click();
        while ((await nTables()) < g.length) await box.locator('button', { hasText: 'Ajouter une table' }).click();
        for (const [i, grp] of g.entries()) for (const c of grp) await ranger(c, i + 1);
        for (const [a, b] of e.donnees.attendu.liens ?? []) {
          const ia = g.findIndex((x) => x.includes(a)), ib = g.findIndex((x) => x.includes(b));
          const sel = box.locator('.fg-modele-table').nth(ia).locator('select.fg-relier');
          const label = await box.locator('.fg-modele-table').nth(ib).locator('.fg-modele-nom').inputValue();
          await sel.selectOption({ label });
        }
        await verifier();
        ((await reussi()) ? ok : ko)(`la bonne structure réussit${(await reussi()) ? '' : ` : ${await box.locator('.fg-modele-retour').textContent()}`}`);
      } else if (e.type === 'chrono') {
        await box.locator('button', { hasText: 'Commencer' }).click();
        await page.waitForFunction(() => {
          const m = document.querySelector('#fg-atelier .fg-chrono-mission');
          const v = document.querySelector('#fg-atelier .fg-chrono-grist .fg-voile');
          return m && m.textContent.trim().length > 3 && v && !v.classList.contains('visible');
        }, null, { timeout: 60000 });
        ok(`la première mission s’affiche : « ${(await box.locator('.fg-chrono-mission').textContent()).trim().slice(0, 60)} »`);
      }
    } catch (err) {
      ko(`exception : ${err.message.split('\n')[0]}`);
      await page.screenshot({ path: path.join(ECHECS, `${e.id}.png`) });
    }
  }

  // ---------- Layout: Grist only when the chapter needs it ----------
  console.log('[mise en page] le panneau Grist n’apparaît que si le chapitre s’en sert');
  const disposition = await page.evaluate(() => window.__fg.CONTENU.parties.flatMap((p) => p.items).filter((i) => i.statut === 'publie' && i.kind === 'chapitre')
    .map((i) => ({ id: i.id, grist: !!i.bacASable || i.essayez.length > 0, exoGrist: i.exercices.find((x) => !['reperage', 'modelisation'].includes(window.__fg.CONTENU.exercices[x]?.type)) })));
  for (const d of disposition) {
    await page.evaluate(() => window.__fg.atelier.fermerExercice());
    await page.goto(`${base}#/chapitre/${d.id}`);
    await page.waitForTimeout(200);
    const avec = await page.evaluate(() => document.getElementById('fg-main').classList.contains('fg-avec-atelier'));
    (avec === d.grist ? ok : ko)(`${d.id} : ${d.grist ? 'Grist affiché dès la lecture' : 'pas de Grist à la lecture'}${avec === d.grist ? '' : ` (obtenu : ${avec})`}`);
    if (!d.grist && d.exoGrist) {
      await page.locator(`#fg-vue [data-exercice="${d.exoGrist}"] button`, { hasText: /Commencer|Reprendre|Refaire/ }).click();
      await page.waitForFunction(() => document.getElementById('fg-main').classList.contains('fg-avec-atelier') && window.__fg.atelier.exerciceOuvert, null, { timeout: 30000 });
      await page.evaluate(() => window.__fg.atelier.quitter());
      const encore = await page.evaluate(() => document.getElementById('fg-main').classList.contains('fg-avec-atelier'));
      (!encore ? ok : ko)(`${d.id} : Grist apparaît avec l’exercice « ${d.exoGrist} » et repart avec lui`);
    }
  }

  // ---------- Keyboard shortcuts follow the reader's system ----------
  console.log('[raccourcis] sur Mac, Ctrl devient ⌘');
  {
    const ctxMac = await browser.newContext({ locale: 'fr-FR', viewport: { width: 1440, height: 900 } });
    await ctxMac.addInitScript(() => Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' }));
    const mac = await ctxMac.newPage();
    await mac.goto(`${base}#/chapitre/2-6-clavier`);
    await mac.waitForSelector('.fg-cours-texte');
    await mac.waitForTimeout(300);
    const t = await mac.evaluate(() => document.querySelector('.fg-cours-texte').innerText);
    (t.includes('⌘ + ↓') && !/\bCtrl\b|\bSuppr\b/.test(t) ? ok : ko)('2.6 affiche ⌘ et ⌫ sur Mac, sans Ctrl ni Suppr');
    await mac.goto(`${base}#/aide-memoire`);
    await mac.waitForTimeout(300);
    ((await mac.evaluate(() => document.querySelector('.fg-aide-memoire').innerText.includes('Ctrl + ↓'))) ? ok : ko)('l’aide-mémoire garde sa colonne Windows');
    await ctxMac.close();
  }

  // ---------- Selectors ----------
  console.log('[sélecteurs] chaque nom trouve son élément dans Grist');
  await page.goto(base + '#/atelier?etat=bac-2-5');
  await page.waitForFunction(() => window.__fg.atelier.panneau.pret, null, { timeout: 60000 });
  const sel = await page.evaluate(async () => {
    const fg = window.__fg, p = fg.atelier.panneau;
    await fg.atelier.bacASable('bac-2-5', 'Test', true);
    const res = {};
    for (let i = 0; i < 50 && !p.win.document.querySelector('.gridview_row .record .field'); i++) await new Promise((r) => setTimeout(r, 100));
    const essai = (n) => { try { res[n] = !!fg.trouver(p.win.document, n); } catch (e) { res[n] = String(e); } };
    for (const n of ['ouvrir-panneau-creation', 'bouton-nouveau', 'liste-pages', 'page:Sports', 'donnees-source', 'regles-acces', 'historique', 'annuler', 'refaire', 'recherche', 'colonne:Sport', 'menu-colonne:Sport', 'ajout-colonne', 'cellule:Sport@0', 'filtre-ajout', 'tri-filtre', 'menu-vue', 'vue:ADHERENTS']) essai(n);
    p.win.document.querySelector('.test-right-opener').click();
    await new Promise((r) => setTimeout(r, 600));
    for (const n of ['panneau-creation', 'onglet-colonne', 'onglet-vue']) essai(n);
    p.win.document.querySelector('.test-right-tab-field')?.click();
    await new Promise((r) => setTimeout(r, 400));
    essai('type-colonne');
    return res;
  });
  // Menus open on real mouse events.
  const frame = page.frames().find((f) => f !== page.mainFrame());
  await frame.click('.test-dp-add-new');
  await page.waitForTimeout(400);
  Object.assign(sel, await page.evaluate(() => {
    const fg = window.__fg, d = fg.atelier.panneau.win.document, res = {};
    for (const n of ['nouvelle-table', 'nouvelle-page', 'ajouter-vue', 'importer']) { try { res[n] = !!fg.trouver(d, n); } catch (e) { res[n] = String(e); } }
    return res;
  }));
  await page.keyboard.press('Escape');
  for (const [n, v] of Object.entries(sel)) (v === true ? ok : ko)(`${n}${v === true ? '' : ` : ${v}`}`);

  // ---------- Access rules evaluator ----------
  console.log('[accès] évaluateur de règles');
  const acces = await page.evaluate(() => window.__fgTestsAcces?.());
  for (const r of acces ?? []) (r.ok ? ok : ko)(r.test + (r.ok ? '' : ` : ${r.detail}`));

  // ---------- Pages ----------
  console.log('[pages] chaque page s’affiche, liens internes');
  const routes = await page.evaluate(() => {
    const c = window.__fg.CONTENU;
    return ['#/', '#/glossaire', '#/aide-memoire', '#/recherche?q=référence', '#/progression', '#/examen', '#/attestation', ...Object.keys(c.pages).map((p) => `#/page/${p}`),
      ...c.parties.map((p) => `#/partie/${p.id}`), ...c.parties.flatMap((p) => p.items.filter((i) => i.kind !== 'examen').map((i) => `#/chapitre/${i.id}`))];
  });
  const vus = new Set();
  for (const r of routes) {
    await page.goto(base + r);
    await page.waitForTimeout(250);
    const h1 = await page.textContent('#fg-vue h1').catch(() => null);
    const err = await page.$('#fg-vue .fr-alert--error');
    if (!h1 || err) ko(`${r} : ${err ? await err.textContent() : 'pas de titre'}`);
    else vus.add(r);
    const liens = await page.$$eval('#fg-vue a[href^="#/"]', (as) => as.map((a) => a.getAttribute('href')));
    for (const l of liens) {
      const [route] = l.slice(2).split('#');
      const okRoute = /^(|partie\/\d+|chapitre\/[\w-]+|examen|attestation|glossaire|aide-memoire|recherche(\?.*)?|progression|page\/[\w-]+)$/.test(route);
      if (!okRoute) ko(`${r} : lien cassé ${l}`);
    }
  }
  ok(`${vus.size} pages sur ${routes.length}`);

  // ---------- Accessibility ----------
  if (!process.argv.includes('--sans-a11y')) {
    console.log('[accessibilité] axe-core (WCAG 2.1 A et AA), hors panneau Grist');
    const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
    const chapitres = await page.evaluate(() => window.__fg.CONTENU.parties.flatMap((p) => p.items).filter((i) => i.statut === 'publie' && i.kind !== 'examen').map((i) => `#/chapitre/${i.id}`));
    for (const r of ['#/', '#/glossaire', '#/aide-memoire', '#/progression', '#/recherche?q=formule', '#/examen', ...chapitres]) {
      await page.goto(base + r);
      await page.waitForTimeout(600);
      await page.addScriptTag({ content: axe });
      const v = await page.evaluate(async () => {
        const res = await window.axe.run({ exclude: [['#fg-atelier']] }, { runOnly: ['wcag2a', 'wcag2aa'] });
        return res.violations.map((x) => `${x.id} (${x.nodes.length}) : ${x.help}`);
      });
      if (v.length) ko(`${r} : ${v.join(' | ')}`); else ok(`${r} : aucune violation`);
    }
  }
  fin();

  async function fin() {
    for (const e of erreursPage) ko(`erreur JavaScript : ${e}`);
    await browser.close();
    srv.close();
    if (echecs) { console.log(`\n${echecs} échec(s). Captures dans tests/echecs/`); process.exit(1); }
    console.log('\nTous les tests passent');
  }
})();
