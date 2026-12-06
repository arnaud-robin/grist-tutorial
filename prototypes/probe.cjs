// J0 prototypes: probes what grist-static 0.1.6 can do, in Chromium.
const { chromium } = require('playwright');
const { serve, ROOT } = require('../tests/server.cjs');
(async () => {
  const srv = await serve(ROOT, 8766);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 820 } });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  const t0 = Date.now();
  await page.goto('http://localhost:8766/probe.html');
  const frame = await (async () => { for (;;) { const f = page.frames().find((f) => f !== page.mainFrame()); if (f) return f; await page.waitForTimeout(50); } })();
  await frame.waitForFunction(() => window.gristDocPageModel?.gristDoc?.get() && document.querySelector('.field_clip'), null, { timeout: 60000 });
  console.log('load ms', Date.now() - t0);
  const out = await frame.evaluate(async () => {
    const R = {};
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const gd = window.gristDocPageModel.gristDoc.get();
    const dd = gd.docData;
    const tables = () => dd.getTable('_grist_Tables').getRecords().map((r) => r.tableId);
    R.tables = tables();
    const T = R.tables[0];
    // setup: add a formula column
    await dd.sendActions([['AddColumn', T, 'Upper', { isFormula: true, formula: '$Nom.upper()', type: 'Any' }]]);
    const u = gd._undoStack; u._stack.length = 0; u._pointer = 0;
    // user action
    await dd.sendActions([['UpdateRecord', T, 1, { Nom: 'Mariette' }]]);
    R.stackAfterUser = [u._stack.length, u._pointer];
    // ---- P3: mutation then undo ----
    const before = { stack: u._stack.length, ptr: u._pointer };
    await dd.sendActions([['UpdateRecord', T, 2, { Nom: 'Paulo' }], ['AddRecord', T, null, { Nom: 'Zoe' }]]);
    R.mutated = dd.getTable(T).getRowIds().map((id) => dd.getTable(T).getValue(id, 'Upper'));
    await u.sendUndoAction();
    R.afterUndo = dd.getTable(T).getRowIds().map((id) => dd.getTable(T).getValue(id, 'Upper'));
    u._stack.length = before.stack; u._pointer = before.ptr;
    R.stackRestored = [u._stack.length, u._pointer];
    // undo of user action still works?
    await u.sendUndoAction();
    R.afterUserUndo = dd.getTable(T).getValue(1, 'Nom');
    await u.sendRedoAction();
    // ---- bridge (in-browser API) ----
    try {
      const b = window.__staticTestBridge;
      R.bridgeType = typeof b?.applyUserActions;
      const res = await b.applyUserActions([['AddRecord', T, null, { Nom: 'ViaBridge' }]]);
      await wait(300);
      R.bridgeResult = JSON.stringify(res)?.slice(0, 200);
      R.bridgeRows = dd.getTable(T).getRowIds().length;
      R.stackAfterBridge = [u._stack.length, u._pointer];
    } catch (e) { R.bridgeErr = String(e); }
    // ---- P1: form section ----
    try {
      const tref = dd.getTable('_grist_Tables').getRecords().find((r) => r.tableId === T).id;
      const res = await dd.sendAction(['CreateViewSection', tref, 0, 'form', null, null]);
      R.formRes = JSON.stringify(res);
      await wait(1500);
      R.formDom = !!document.querySelector('.test-forms-editor, .test-forms-preview, [class*=test-forms]');
      R.formClasses = [...new Set([...document.querySelectorAll('[class*=test-forms]')].map((e) => [...e.classList].find((c) => c.startsWith('test-forms'))))].slice(0, 15);
      const secs = dd.getTable('_grist_Views_section').getRecords().filter((s) => s.parentKey === 'form');
      R.formSections = secs.map((s) => ({ id: s.id, layoutSpec: (s.layoutSpec || '').slice(0, 80), options: s.options }));
    } catch (e) { R.formErr = String(e); }
    // ---- P2: ACL ----
    try {
      await dd.sendActions([
        ['AddRecord', '_grist_ACLResources', -1, { tableId: T, colIds: '*' }],
        ['AddRecord', '_grist_ACLRules', null, { resource: -1, aclFormula: 'user.Email != "a@b.fr"', permissionsText: '-R', memo: '' }],
      ]);
      R.aclRules = dd.getTable('_grist_ACLRules').getRecords().map((r) => [r.resource, r.aclFormula, r.permissionsText, !!r.aclFormulaParsed]);
      R.aclRes = dd.getTable('_grist_ACLResources').getRecords();
      R.rowsVisibleAfterAcl = dd.getTable(T).getRowIds().length;
      R.user = JSON.stringify(window.gristDocPageModel.appModel.currentUser)?.slice(0, 200);
      R.accessRulesLink = !!document.querySelector('.test-tools-access-rules');
    } catch (e) { R.aclErr = String(e); }
    // ---- P4: metadata ----
    R.metaTables = tables().filter((t) => t.startsWith('_grist')).join(',');
    R.sectionCols = Object.keys(dd.getTable('_grist_Views_section').getRecords()[0]).join(',');
    R.fieldCols = Object.keys(dd.getTable('_grist_Views_section_field').getRecords()[0]).join(',');
    R.colCols = Object.keys(dd.getTable('_grist_Tables_column').getRecords()[0]).join(',');
    R.filterCols = dd.getTable('_grist_Filters') ? 'yes' : 'no';
    // ---- snapshot ----
    window.dispatchEvent(new Event('pagehide'));
    R.snapLen = (sessionStorage.getItem('grist-static-snap-probe1') || '').length;
    return R;
  });
  console.log(JSON.stringify(out, null, 1));
  await page.screenshot({ path: '/private/tmp/claude-501/s/365795242056/scratchpad/probe.png' });
  // reload the snapshot into a new instance
  await page.goto('http://localhost:8766/probe.html');
  const f2 = await (async () => { for (;;) { const f = page.frames().find((f) => f !== page.mainFrame()); if (f) return f; await page.waitForTimeout(50); } })();
  await f2.waitForFunction(() => window.gristDocPageModel?.gristDoc?.get() && document.querySelector('.field_clip'), null, { timeout: 60000 });
  console.log('reloaded rows', await f2.evaluate(() => { const dd = window.gristDocPageModel.gristDoc.get().docData; const T = dd.getTable('_grist_Tables').getRecords()[0].tableId; return dd.getTable(T).getRowIds().map((id) => dd.getTable(T).getValue(id, 'Nom')); }));
  await browser.close(); srv.close();
})();
