const fs = require('fs');
module.exports = async ({ a, p }) => {
  const D = '/tmp/doc'; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D);
  const R = {}; const ann = async (n, m) => { await p.mouse.move(690, 3); await p.waitForTimeout(500); await p.screenshot({ path: `${D}/${n}.png` }); R[n] = []; for (const s of m) { const e = p.locator(s).first(), b = await e.boundingBox().catch(() => null); if (!b) console.log('fehlt', n, s); R[n].push(b); } };
  await a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setContentSize(1380, 880)); if (await p.locator('.login').isVisible().catch(() => false) || (await p.waitForTimeout(800), await p.locator('.login').isVisible())) { await p.fill('.login input', 'TestMoon'); await p.click('.login .btn'); } await p.waitForSelector('.gr:not(.hd)');
  await ann('liste', ['.tools select', '.tools .seg', '.tools .seg >> nth=1', '.gh .btn.main', '.gr:not(.hd) .btn', 'text=PGN einfügen', '#right .ib']);
  await p.click('.gr:not(.hd) >> nth=1'); await p.waitForSelector('.mv button'); for (let i = 0; i < 3; i++) await p.keyboard.press('n');
  await ann('cockpit', ['.board', '.ev', '.note', '.pan .lines', '.mv', '.tape canvas', '.ctl .btn >> nth=1', '.pan > .btn']);
  await p.click('text=Bericht'); await ann('bericht', ['.rep', 'text=Fehler nochmal spielen', 'text=Nochmal tiefer']);
  await p.click('#nav button:nth-child(2)'); await p.waitForSelector('.pat'); await ann('schwaechen', ['.pat h1', '.th .bar', '.th .ex', '.blk', '.tr', '.pat .top .btn']);
  await p.click('#nav button:nth-child(3)'); await p.waitForSelector('.mg'); await ann('training', ['.tl .on', '.pzb .btn', '.tm .seg', '.mg']);
  await p.click('.pzb .btn'); await p.waitForSelector('.note .px'); await ann('aufgabe', ['.note', '.board', 'text=Tipp', 'text=Lösung']);
  await p.click('.ctl .btn'); await p.waitForSelector('.mg'); await p.click('.mg'); await p.waitForTimeout(2500); await ann('partie', ['.pl b', '.pl .ck', '.note', '.pan', 'text=Beenden']);
  await p.click('#right .ib'); await ann('einstellungen', ['.dlg select', '.set .seg', '.set .seg >> nth=1', '.set .seg >> nth=2', 'text=Account wechseln']);
  await p.click('text=Account wechseln'); await p.waitForSelector('.login'); await ann('login', ['.login input', '.login .btn', '#wfull']);
  fs.writeFileSync(D + '/r.json', JSON.stringify(R));
};
