// Lists Grist's test-* classes in a few UI states, to build src/grist/selecteurs.ts.
const { chromium } = require('playwright');
const { serve, ROOT } = require('../tests/server.cjs');
(async () => {
  const srv = await serve(ROOT, 8769);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ locale: 'fr-FR', viewport: { width: 1300, height: 820 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8769/probe2.html?id=dom');
  let f; for (;;) { f = page.frames().find((x) => x !== page.mainFrame()); if (f) break; await page.waitForTimeout(50); }
  await f.waitForFunction(() => window.gristDocPageModel?.gristDoc?.get() && document.querySelector('.field_clip'), null, { timeout: 60000 });
  const classes = () => f.evaluate(() => [...new Set([...document.querySelectorAll('[class*=test-]')].flatMap((e) => [...e.classList].filter((c) => c.startsWith('test-'))))].sort());
  const base = new Set(await classes());
  console.log('BASE', [...base].join(' '));
  const diff = async (label) => { const now = await classes(); console.log('\n' + label, now.filter((c) => !base.has(c)).join(' ')); now.forEach((c) => base.add(c)); };
  // right panel (creator panel)
  await f.click('.test-right-opener');
  await page.waitForTimeout(800);
  await diff('RIGHT PANEL');
  console.log('rp', await f.evaluate(() => { const gd = window.gristDocPageModel.gristDoc.get(); return [typeof gd.rightPanelTool, String(gd.rightPanelTool?.get?.()), window.gristDocPageModel.appModel.rightPanelOpen ? 'rpo' : '', JSON.stringify(Object.keys(window.gristDocPageModel))]; }));
  console.log('state keys', await f.evaluate(() => { const gd = window.gristDocPageModel.gristDoc.get(); return Object.keys(gd).filter((k) => /panel|Panel|tool|Tool/.test(k)).join(','); }));
  console.log('appModel keys', await f.evaluate(() => { const a = window.gristDocPageModel.appModel; return Object.keys(a).join(','); }));
  console.log('pageModel keys', await f.evaluate(() => Object.keys(window.gristDocPageModel).join(',')));
  // add new menu
  await f.click('.test-dp-add-new').catch((e) => console.log('no add new', e.message));
  await page.waitForTimeout(500);
  await diff('ADD NEW MENU');
  await page.keyboard.press('Escape');
  // column header menu
  await f.hover('.column_name >> nth=1'); await page.waitForTimeout(200);
  await diff('HOVER COL');
  await page.keyboard.press('Space'); await page.waitForTimeout(600);
  await diff('RECORD CARD');
  await page.keyboard.press('Escape');
  await f.click('.test-tools-raw').catch(() => {}); await page.waitForTimeout(800);
  await diff('RAW DATA');
  console.log('url/page', await f.evaluate(() => { const gd = window.gristDocPageModel.gristDoc.get(); return String(gd.activeViewId.get()); }));
  await browser.close(); srv.close();
})();
