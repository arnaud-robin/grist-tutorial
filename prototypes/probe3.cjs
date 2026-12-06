// P2: what happens to the document after an access rule is saved?
const { chromium } = require('playwright');
const { serve, ROOT } = require('../tests/server.cjs');
const SHOT = '/private/tmp/claude-501/s/365795242056/scratchpad/';
(async () => {
  const srv = await serve(ROOT, 8768);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 820 } });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().split('\n').slice(-2).join(' | ').slice(0, 300)); });
  await page.goto('http://localhost:8768/probe2.html?id=p3');
  let f; for (;;) { f = page.frames().find((x) => x !== page.mainFrame()); if (f) break; await page.waitForTimeout(50); }
  await f.waitForFunction(() => window.gristDocPageModel?.gristDoc?.get() && document.querySelector('.field_clip'), null, { timeout: 60000 });
  const r = await f.evaluate(async () => {
    const dd = window.gristDocPageModel.gristDoc.get().docData;
    try {
      await dd.sendActions([
        ['AddRecord', '_grist_ACLResources', -1, { tableId: 'Data', colIds: '*' }],
        ['AddRecord', '_grist_ACLRules', null, { resource: -1, aclFormula: 'user.Email != "a@b.fr"', permissionsText: '-R', memo: '', rulePos: 1 }],
      ]);
      return 'ok';
    } catch (e) { return 'err ' + String(e).slice(-300); }
  });
  console.log('send:', r);
  await page.waitForTimeout(6000);
  const st = await f.evaluate(() => {
    const gd = window.gristDocPageModel?.gristDoc?.get();
    if (!gd) return { gd: null, body: document.body.innerText.slice(0, 300) };
    const dd = gd.docData;
    return { rules: dd.getTable('_grist_ACLRules').getRecords().map((x) => [x.resource, x.aclFormula, x.permissionsText]), res: dd.getTable('_grist_ACLResources').getRecords().map((x) => [x.tableId, x.colIds]), rows: dd.getTable('Data')?.getRowIds().length };
  }).catch((e) => 'eval err ' + e);
  console.log('after 6s:', JSON.stringify(st));
  await page.screenshot({ path: SHOT + 'acl-after.png' });
  console.log(errs.slice(0, 6).join('\n'));
  await browser.close(); srv.close();
})();
