// Generates the course's screenshots and animations (PRD §8) from the
// descriptions in content/**/captures.ts, with the pinned grist-static.
//   npm run build && npm run captures [-- --id=type-reference] [-- --headed]
// Screenshots: captures/<id>.webp (and .png, the fallback).
// Animations: captures/<id>.webm, the exercise's « Montrez-moi » recorded.
// Then run `npm run build` again to copy them into the site.
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const { serve, ROOT } = require('../../tests/server.cjs');

const PORT = Number(process.env.FG_PORT_CAPTURES) || 8792;
const OUT = path.join(__dirname, '..', '..', 'captures');
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const VIEWPORT = { width: 1280, height: 800 };

async function ouvrir(ctx, base, def) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.warn('    erreur JavaScript :', e.message));
  await page.goto(base + '#/atelier');
  await page.waitForFunction(() => window.__fgCaptures && window.__fg.atelier.panneau.pret, null, { timeout: 90000 });
  return page;
}

async function cliquer(page, nom) {
  const r = await page.waitForFunction((n) => window.__fgCaptures.rect(n), nom, { timeout: 10000 }).then((h) => h.jsonValue())
    .catch(() => { throw new Error(`élément introuvable : ${nom}`); });
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  await page.waitForTimeout(600);
}

(async () => {
  if (!fs.existsSync(path.join(ROOT, 'app.js'))) { console.error('Lancez d’abord npm run build'); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(ROOT, PORT);
  const base = `http://localhost:${PORT}/`;
  const browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
  const opts = { locale: 'fr-FR', viewport: VIEWPORT, deviceScaleFactor: 2, reducedMotion: 'reduce' };
  let echecs = 0;

  const ctx0 = await browser.newContext(opts);
  const p0 = await ouvrir(ctx0, base);
  const ids = arg('id') ? [arg('id')] : await p0.evaluate(() => window.__fgCaptures.liste());
  const defs = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await p0.evaluate((i) => window.__fgCaptures.def(i), id)])));
  await ctx0.close();

  for (const id of ids) {
    const def = defs[id];
    if (!def) { console.log(`✗ ${id} : inconnue`); echecs++; continue; }
    const t0 = Date.now();
    let ctx;
    try {
      if (def.animation) {
        // Video is recorded for the whole page life: load, then record in a
        // second page of a recording context once Grist is cached.
        const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'fg-video-'));
        ctx = await browser.newContext({ ...opts, deviceScaleFactor: 1, reducedMotion: 'no-preference', recordVideo: { dir, size: VIEWPORT } });
        const page = await ouvrir(ctx, base);
        await page.evaluate((i) => window.__fgCaptures.preparer(i), id);
        await page.evaluate((i) => window.__fgCaptures.animer(i), id);
        const video = page.video();
        await page.close();
        fs.copyFileSync(await video.path(), path.join(OUT, `${id}.webm`));
        fs.rmSync(dir, { recursive: true, force: true });
      } else {
        ctx = await browser.newContext(opts);
        const page = await ouvrir(ctx, base);
        await page.evaluate((i) => window.__fgCaptures.preparer(i), id);
        // An import: the file chooser opened by a click receives the capture's file.
        if (def.fichier) page.on('filechooser', (fc) => fc.setFiles({ name: def.fichier.nom, mimeType: 'text/csv', buffer: Buffer.from(def.fichier.contenu, 'utf8') }));
        for (const c of def.clics) await cliquer(page, c);
        // Keys pressed after the clicks ("texte:…" types a text), e.g. to open the formula editor.
        for (const k of def.touches ?? []) {
          if (k.startsWith('texte:')) await page.keyboard.type(k.slice(6), { delay: 20 });
          else await page.keyboard.press(k);
          await page.waitForTimeout(700);
        }
        await page.mouse.move(0, 0);
        const clip = await page.evaluate((i) => window.__fgCaptures.finir(i), id);
        const png = await page.screenshot({ clip, animations: 'disabled' });
        fs.writeFileSync(path.join(OUT, `${id}.png`), png);
        const webp = await page.evaluate((b) => window.__fgCaptures.webp(b), png.toString('base64'));
        fs.writeFileSync(path.join(OUT, `${id}.webp`), Buffer.from(webp, 'base64'));
      }
      console.log(`✓ ${id} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    } catch (e) {
      echecs++;
      console.log(`✗ ${id} : ${e.message.split('\n')[0]}`);
    } finally {
      await ctx?.close();
    }
  }
  await browser.close();
  srv.close();
  if (echecs) process.exit(1);
  console.log(`\nCaptures écrites dans ${path.relative(process.cwd(), OUT) || OUT}/ : relancez npm run build pour les publier.`);
})();
