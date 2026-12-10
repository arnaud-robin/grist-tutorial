// Builds out/site: the course (one JS bundle with the content), the DSFR,
// the generated screenshots, and a copy of grist-static (Grist and its
// Python engine, served from the same site, no CDN).
//   node scripts/build.mjs [--clean] [--watch]
import { build, context } from 'esbuild';
import { cpSync, mkdirSync, rmSync, copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ecrire } from './contenu.mjs';
import { patcherGrist } from './patch-grist.mjs';

const out = 'out/site';
const clean = process.argv.includes('--clean');
const fresh = clean || !existsSync(`${out}/grist/latest.js`);
if (clean) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

function contenu() {
  const r = ecrire();
  for (const a of r.avertissements) console.warn('  avertissement :', a);
  if (r.erreurs.length) {
    for (const e of r.erreurs) console.error('  erreur :', e);
    throw new Error(`${r.erreurs.length} erreur(s) dans le contenu`);
  }
  const n = r.contenu.parties.flatMap((p) => p.items).filter((i) => i.statut === 'publie').length;
  console.log(`Contenu : ${n} chapitre(s) rédigé(s), ${Object.keys(r.contenu.exercices).length} exercice(s)`);
}
contenu();

// Text and code are linked by identifiers only: check both sides match.
await build({
  entryPoints: ['scripts/verifier-registre.ts'], bundle: true, platform: 'node', format: 'cjs',
  outfile: 'out/verifier-registre.cjs', loader: { '.json': 'json' }, logLevel: 'error',
});
execFileSync(process.execPath, ['out/verifier-registre.cjs'], { stdio: 'inherit' });

const opts = {
  entryPoints: ['src/site/main.ts'],
  bundle: true,
  minify: !process.argv.includes("--watch"),
  sourcemap: true,
  format: 'iife',
  target: 'es2020',
  outfile: `${out}/app.js`,
  loader: { '.json': 'json' },
  define: { __VERSION__: JSON.stringify(JSON.parse(readFileSync('package.json', 'utf8')).version), __GRIST_STATIC__: JSON.stringify(JSON.parse(readFileSync('node_modules/grist-static/package.json', 'utf8')).version) },
};
await build(opts);

copyFileSync('src/site/index.html', `${out}/index.html`);
copyFileSync('src/site/style.css', `${out}/style.css`);
copyFileSync('src/site/sw.js', `${out}/sw.js`);
const D = 'node_modules/@gouvfr/dsfr/dist';
mkdirSync(`${out}/dsfr/utility/icons`, { recursive: true });
for (const f of ['dsfr.min.css', 'dsfr.module.min.js', 'dsfr.nomodule.min.js', 'dsfr.print.min.css']) copyFileSync(`${D}/${f}`, `${out}/dsfr/${f}`);
copyFileSync(`${D}/utility/icons/icons.min.css`, `${out}/dsfr/utility/icons/icons.min.css`);
for (const d of ['fonts', 'icons', 'favicon', 'artwork']) cpSync(`${D}/${d}`, `${out}/dsfr/${d}`, { recursive: true });
if (existsSync('captures')) cpSync('captures', `${out}/captures`, { recursive: true });
if (fresh) {
  // Source maps are 90 MB and only useful to debug Grist itself.
  cpSync('node_modules/grist-static/dist', `${out}/grist`, { recursive: true, filter: (p) => !p.endsWith('.map') });
}
// Grist's real access rules page, made to work in the browser (scripts/patch-grist.mjs).
writeFileSync(`${out}/grist/main.bundle.js`, patcherGrist(readFileSync('node_modules/grist-static/dist/main.bundle.js', 'utf8')));
// The custom widgets gallery of the French State's instance (chapter 5.4).
copyFileSync('src/grist/widget-list.json', `${out}/grist/widget-list.json`);
// Grist's iframe follows the course's light or dark theme, not the system's.
writeFileSync(`${out}/grist/latest.js`, readFileSync('src/grist/theme-iframe.js', 'utf8') + '\n' + readFileSync('node_modules/grist-static/dist/latest.js', 'utf8'));
// The service worker caches what was loaded once (offline reading).
writeFileSync(`${out}/version.json`, JSON.stringify({ build: Date.now() }));
console.log(`Site construit dans ${out}${fresh ? ' (avec une copie de grist-static)' : ''}`);

if (process.argv.includes('--watch')) {
  const { watch } = await import('node:fs');
  const ctx = await context(opts);
  let t;
  const relancer = () => { clearTimeout(t); t = setTimeout(async () => { try { contenu(); await ctx.rebuild(); copyFileSync('src/site/style.css', `${out}/style.css`); copyFileSync('src/site/index.html', `${out}/index.html`); console.log('reconstruit'); } catch (e) { console.error(e.message); } }, 150); };
  watch('content', { recursive: true }, relancer);
  watch('src', { recursive: true }, (_, f) => { if (!String(f).includes('generated')) relancer(); });
  console.log('Surveillance de content/ et src/…');
}
