// Screenshots of what grist-static cannot show (sharing, access rules),
// taken in a real Grist server started with Docker, at a pinned version.
// Each chapter describes them in captures-serveur.cjs, next to its
// captures.ts. The document is the course's own: a state (content/etats)
// is loaded in grist-static, exported as a .grist file and imported here.
// Needs the site built (npm run build).
//   npm run captures:serveur [-- --id=gerer-utilisateurs] [-- --headed]
//   GRIST_URL=http://localhost:8484 npm run captures:serveur   (a Grist already running)
// Writes captures/<id>.png and .webp, like npm run captures.
const path = require('node:path');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const { serve } = require('../../tests/server.cjs');

const IMAGE = 'gristlabs/grist:1.7.23';
const CONTENEUR = 'fg-captures-grist';
const PORT = Number(process.env.FG_PORT_GRIST) || 8484;
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'captures');
const SITE = path.join(ROOT, 'out', 'site');
const PORT_SITE = Number(process.env.FG_PORT_CAPTURES) || 8794;
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const VIEWPORT = { width: 1280, height: Number(process.env.FG_HAUTEUR) || 1000 };

/** The club's people (content/etats/partie-5.ts): Claire is signed in; Marc and Karim are invited (three rows: the list fits without scrolling). */
const PROPRIETAIRE = { email: 'claire.dumont@exemple.fr', nom: 'Claire Dumont' };
const INVITES = { 'marc.lefevre@exemple.fr': 'editors', 'karim.haddad@exemple.fr': 'editors' };

// Same look as the highlights of grist-static captures (src/grist/panneau.ts).
const STYLES = `
  .fg-repere { position: fixed; z-index: 10000; pointer-events: none; border: 3px solid #000091; border-radius: 6px;
    box-shadow: 0 0 0 4000px rgba(0,0,30,.18); }
  .fg-repere.sans-voile { box-shadow: 0 0 0 3px rgba(255,255,255,.8); }
  .fg-bulle { position: fixed; z-index: 10001; max-width: 280px; background: #000091; color: #fff; padding: 8px 12px;
    border-radius: 6px; font: 15px/1.4 Marianne, system-ui, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,.25); pointer-events: none; }
`;

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

function docker(...a) { return execFileSync('docker', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }

async function demarrerGrist() {
  if (process.env.GRIST_URL) return { url: process.env.GRIST_URL, arreter: () => {} };
  try { docker('rm', '-f', CONTENEUR); } catch { /* not running */ }
  const t0 = Date.now();
  docker('run', '-d', '--rm', '--name', CONTENEUR, '-p', `${PORT}:8484`,
    '-e', 'GRIST_IN_SERVICE=true', // no /boot setup page
    '-e', `GRIST_DEFAULT_EMAIL=${PROPRIETAIRE.email}`,
    '-e', 'GRIST_SINGLE_ORG=docs', '-e', 'GRIST_TELEMETRY_LEVEL=off', '-e', 'GRIST_DEFAULT_LOCALE=fr', IMAGE);
  const url = `http://localhost:${PORT}`;
  for (let i = 0; ; i++) {
    try { if ((await fetch(`${url}/status`)).ok) break; } catch { /* starting */ }
    if (i > 120) throw new Error('Grist ne démarre pas');
    await attendre(500);
  }
  console.log(`Grist ${IMAGE.split(':')[1]} prêt (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  return { url, arreter: () => { try { docker('rm', '-f', CONTENEUR); } catch { /* gone */ } } };
}

/** The course's states as .grist files, made by grist-static (one site server, one page). */
async function exporterEtats(browser, etats) {
  const srv = await serve(SITE, PORT_SITE);
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  try {
    await page.goto(`http://localhost:${PORT_SITE}/#/atelier`);
    await page.waitForFunction(() => window.__fg?.atelier.panneau.pret, null, { timeout: 90000 });
    const fichiers = {};
    for (const e of etats) {
      fichiers[e] = Buffer.from(await page.evaluate(async (id) => {
        await window.__fg.atelier.bacASable(id, 'Capture', true);
        return window.__fg.atelier.panneau.instantane();
      }, e), 'base64');
    }
    return fichiers;
  } finally {
    await ctx.close();
    srv.close();
  }
}

/** Signs in as Claire: the API then works with her session. */
async function connecter(ctx, url) {
  const page = await ctx.newPage();
  await page.goto(`${url}/login`);
  await page.waitForLoadState('networkidle');
  await page.close();
  const api = async (method, u, data) => {
    const r = await ctx.request.fetch(url + u, { method, data, headers: { 'Content-Type': 'application/json' } });
    if (!r.ok()) throw new Error(`${method} ${u} : ${await r.text()}`);
    return r.json().catch(() => null);
  };
  await api('POST', '/api/profile/user/name', { name: PROPRIETAIRE.nom });
  const [org] = await api('GET', '/api/orgs');
  const [ws] = await api('GET', `/api/orgs/${org.id}/workspaces`);
  return { api, ws: ws.id };
}

/** A fresh copy of a state, shared with Marc and Karim, then the capture's own actions (e.g. access rules). */
async function creerDocument(ctx, url, session, fichier, def) {
  const r = await ctx.request.post(`${url}/api/workspaces/${session.ws}/import`, {
    multipart: { upload: { name: 'Le Relais Sportif.grist', mimeType: 'application/octet-stream', buffer: fichier } },
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
  });
  if (!r.ok()) throw new Error(`import : ${await r.text()}`);
  const { id } = await r.json();
  await session.api('PATCH', `/api/docs/${id}/access`, { delta: { users: INVITES } });
  if (def.actions?.length) await session.api('POST', `/api/docs/${id}/apply`, def.actions);
  return id;
}

/** Highlights (frame, optional bubble), then the area to keep, in page coordinates. */
async function finir(page, def) {
  // Selectors are Playwright's (":has-text" allowed): boxes are measured here.
  const boite = async (sel) => {
    const b = await page.locator(sel).first().boundingBox({ timeout: 5000 }).catch(() => null);
    if (!b) throw new Error(`élément introuvable : ${sel}`);
    return { left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height, width: b.width, height: b.height };
  };
  const reperes = [];
  for (const r of def.reperes ?? []) reperes.push({ ...r, b: await boite(r.cible) });
  const cadre = def.cadre ? await boite(def.cadre) : null;
  return page.evaluate(({ def, reperes, cadre, styles }) => {
    const st = document.createElement('style');
    st.textContent = styles;
    document.head.appendChild(st);
    const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
    const zones = [];
    for (const r of reperes) {
      const b = r.b;
      const cadre = document.createElement('div');
      // No dimmed background: here the highlighted elements sit on open menus and dialogs.
      cadre.className = 'fg-repere sans-voile';
      Object.assign(cadre.style, { left: `${b.left - 4}px`, top: `${b.top - 4}px`, width: `${b.width + 8}px`, height: `${b.height + 8}px` });
      document.body.appendChild(cadre);
      zones.push(cadre.getBoundingClientRect());
      if (!r.texte) continue;
      const bulle = document.createElement('div');
      bulle.className = 'fg-bulle';
      bulle.textContent = r.texte;
      document.body.appendChild(bulle);
      const bw = bulle.offsetWidth, bh = bulle.offsetHeight;
      let x = b.left, y = b.bottom + 10;
      if (r.cote === 'gauche') { x = b.left - bw - 16; y = b.top + b.height / 2 - bh / 2; }
      else if (r.cote === 'droite') { x = b.right + 16; y = b.top + b.height / 2 - bh / 2; }
      else if (r.cote === 'haut') y = b.top - bh - 10;
      x = Math.max(8, Math.min(x, W - bw - 8));
      y = Math.max(8, Math.min(y, H - bh - 8));
      Object.assign(bulle.style, { left: `${x}px`, top: `${y}px` });
      zones.push(bulle.getBoundingClientRect());
    }
    if (!cadre) return { x: 0, y: 0, width: W, height: H };
    const c = cadre;
    let [x0, y0, x1, y1] = [c.left, c.top, c.right, def.hauteurMax ? Math.min(c.bottom, c.top + def.hauteurMax) : c.bottom];
    for (const z of zones) { x0 = Math.min(x0, z.left); y0 = Math.min(y0, z.top); x1 = Math.max(x1, z.right); y1 = Math.max(y1, z.bottom); }
    const m = def.marge ?? 24;
    const x = Math.max(0, x0 - m), y = Math.max(0, y0 - m);
    return { x, y, width: Math.min(W, x1 + m) - x, height: Math.min(H, y1 + m) - y };
  }, { def: { marge: def.marge, hauteurMax: def.hauteurMax }, reperes, cadre, styles: STYLES });
}

async function webp(page, png) {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.88).split(',')[1];
  }, png.toString('base64'));
}

(async () => {
  const defs = {};
  for (const dir of fs.readdirSync(path.join(ROOT, 'content')).filter((d) => d.startsWith('partie-'))) {
    for (const chap of fs.readdirSync(path.join(ROOT, 'content', dir))) {
      const f = path.join(ROOT, 'content', dir, chap, 'captures-serveur.cjs');
      if (fs.existsSync(f)) Object.assign(defs, require(f));
    }
  }
  const ids = arg('id') ? [arg('id')] : Object.keys(defs);
  if (!ids.length) return;
  if (!fs.existsSync(path.join(SITE, 'app.js'))) { console.error('Lancez d’abord npm run build'); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const t0 = Date.now();
  const browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
  // Docker starts while grist-static exports the states.
  const [grist, fichiers] = await Promise.all([
    demarrerGrist(),
    exporterEtats(browser, [...new Set(ids.map((id) => defs[id]?.etat).filter(Boolean))]),
  ]);
  let echecs = 0;
  try {
    const ctx = await browser.newContext({ locale: 'fr-FR', viewport: VIEWPORT, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    const session = await connecter(ctx, grist.url);
    for (const id of ids) {
      const def = defs[id];
      if (!def) { console.log(`✗ ${id} : inconnue`); echecs++; continue; }
      const t1 = Date.now();
      const page = await ctx.newPage();
      try {
        if (!fichiers[def.etat]) throw new Error('pas d’état de départ (etat)');
        const doc = await creerDocument(ctx, grist.url, session, fichiers[def.etat], def);
        await page.goto(`${grist.url}/o/docs/doc/${doc}${def.chemin ?? ''}`);
        await page.waitForSelector('.test-tb-share', { timeout: 60000 });
        await attendre(1500);
        // The first-visit tour, shown to a new user.
        const tour = page.locator('.test-onboarding-close');
        if (await tour.count()) await tour.first().click();
        await def.etapes(page);
        // Elements hidden for the picture (e.g. what lies under a bubble).
        if (def.masquer?.length) await page.addStyleTag({ content: `${def.masquer.join(', ')} { visibility: hidden !important; }` });
        await page.mouse.move(0, 0);
        await attendre(500);
        const clip = await finir(page, def);
        const png = await page.screenshot({ clip, animations: 'disabled' });
        fs.writeFileSync(path.join(OUT, `${id}.png`), png);
        fs.writeFileSync(path.join(OUT, `${id}.webp`), Buffer.from(await webp(page, png), 'base64'));
        console.log(`✓ ${id} (${((Date.now() - t1) / 1000).toFixed(1)} s)`);
      } catch (e) {
        echecs++;
        console.log(`✗ ${id} : ${e.message.split('\n')[0]}`);
        if (process.env.FG_DEBUG) await page.screenshot({ path: path.join(OUT, `${id}.echec.png`) }).catch(() => {});
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
    grist.arreter();
  }
  console.log(`Captures serveur : ${((Date.now() - t0) / 1000).toFixed(1)} s au total`);
  if (echecs) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
