const { chromium } = require('playwright');
const { serve, ROOT } = require('../tests/server.cjs');
const SHOT = '/private/tmp/claude-501/s/365795242056/scratchpad/';
async function open(page, url) {
  await page.goto(url);
  const f = await (async () => { for (;;) { const f = page.frames().find((f) => f !== page.mainFrame()); if (f) return f; await page.waitForTimeout(50); } })();
  await f.waitForFunction(() => window.gristDocPageModel?.gristDoc?.get() && document.querySelector('.field_clip'), null, { timeout: 60000 });
  return f;
}
(async () => {
  const srv = await serve(ROOT, 8767);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 820 } });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text().slice(0, 200)); });
  let f = await open(page, 'http://localhost:8767/probe2.html');
  const R = await f.evaluate(async () => {
    const R = {}; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const gd = window.gristDocPageModel.gristDoc.get(); const dd = gd.docData;
    const T = dd.getTable('_grist_Tables').getRecords()[0].tableId;
    // Form view
    const tref = dd.getTable('_grist_Tables').getRecords().find((r) => r.tableId === T).id;
    R.tref = tref; R.tablesNow = dd.getTable('_grist_Tables').getRecords();
    try { R.form = await dd.sendAction(['CreateViewSection', tref, 0, 'form', null, null]); } catch (e) { R.formErr = String(e).slice(-200); }
    R.rows = dd.getTable(T).getRowIds().length;
    try { await dd.sendActions([['AddRecord', T, null, {Nom: 'Health'}]]); R.healthy = dd.getTable(T).getRowIds().length; } catch (e) { R.healthErr = String(e).slice(-150); }
    return R;
  });
  console.log(JSON.stringify(R, null, 1));
  // Go to the form page
  await f.evaluate(async (v) => { await window.gristDocPageModel.gristDoc.get().openDocPage(v); }, R.form.viewRef);
  await page.waitForTimeout(2500);
  console.log('form classes', await f.evaluate(() => [...new Set([...document.querySelectorAll('[class*=test-forms], [class*=test-form]')].map((e) => [...e.classList].find((c) => c.startsWith('test-form'))))].slice(0, 30)));
  await page.screenshot({ path: SHOT + 'form.png' });
  // submit through the in-browser API, like the published form would
  const sub = await f.evaluate(async () => {
    const dd = window.gristDocPageModel.gristDoc.get().docData;
    const id = window.gristConfig.assignmentId;
    const n0 = dd.getTable('Data').getRowIds().length;
    let r1, r2;
    try { r1 = await window.__staticTestBridge.applyUserActions([['AddRecord', 'Data', null, { Nom: 'ViaForm' }]]); } catch (e) { r1 = String(e).slice(-200); }
    await new Promise((r) => setTimeout(r, 500));
    return { n0, n1: dd.getTable('Data').getRowIds().length, r1: JSON.stringify(r1).slice(0, 100), formSec: dd.getTable('_grist_Views_section').getRecords().filter((s) => s.parentKey === 'form').map((s) => ({ opts: s.options, layout: s.layoutSpec.slice(0, 200) })), fields: dd.getTable('_grist_Views_section_field').getRecords().filter((x) => x.parentId === 4).map((x) => [x.colRef, x.widgetOptions]) };
  });
  console.log('submit', JSON.stringify(sub));
  // Snapshot: modify, pagehide, reload without csv
  await f.evaluate(async () => { const dd = window.gristDocPageModel.gristDoc.get().docData; await dd.sendActions([['UpdateRecord', 'Data', 1, { Nom: 'Mariette' }]]); window.dispatchEvent(new Event('pagehide')); });
  const snap = await page.evaluate(() => sessionStorage.getItem('grist-static-snap-probe2')?.length);
  console.log('snap len', snap);
  f = await open(page, 'http://localhost:8767/probe2.html?nocsv=1');
  console.log('after reload', await f.evaluate(() => { const dd = window.gristDocPageModel.gristDoc.get().docData; return dd.getTable('_grist_Tables').getRecords().map((t) => [t.tableId, dd.getTable(t.tableId).getRowIds().map((id) => dd.getTable(t.tableId).getValue(id, 'Nom'))]); }));
  await browser.close(); srv.close();
})();
