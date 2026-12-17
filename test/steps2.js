module.exports = async ({ a, p, shot }) => {
  const size = (w, h) => a.evaluate(({ BrowserWindow }, [w, h]) => BrowserWindow.getAllWindows()[0].setContentSize(w, h), [w, h]);
  await size(1380, 880); await p.waitForTimeout(1000); if (await p.locator('.login').isVisible()) { await p.fill('.login input', 'TestMoon'); await p.click('.login .btn'); } await p.waitForSelector('.gr:not(.hd)');
  const click = async u => { const b = await p.evaluate(u => { const e = document.querySelector('.board'), r = e.getBoundingClientRect(), f = e.querySelector('.sqs i').dataset.r === '1'; return [u.slice(0, 2), u.slice(2, 4)].map(s => { let x = s.charCodeAt(0) - 97, y = 8 - +s[1]; if (f) { x = 7 - x; y = 7 - y; } return [r.left + (x + .5) * r.width / 8, r.top + (y + .5) * r.height / 8]; }); }, u); await p.mouse.move(...b[0]); await p.mouse.down(); await p.mouse.move(...b[1], { steps: 5 }); await p.mouse.up(); if (u[4]) await p.click('.promo button'); };
  const call = (...x) => p.evaluate(x => window.api.call(...x), x);
  await p.click('#nav button:nth-child(3)'); await p.waitForSelector('.mg'); await shot('training');
  const th = await p.evaluate(async () => (await window.api.call('patterns')).themes[0].theme), pz = (await call('puzzles', { theme: th }));
  await p.click('.pzb .btn'); await p.waitForSelector('.note .px'); await p.click('text=Tipp'); await shot('puzzle');
  await click(pz[0].uci); await p.waitForFunction(() => /Noch nicht/.test(document.querySelector('.note').textContent), null, { timeout: 20000 }); await shot('falsch'); await p.click('text=Nochmal');
  await click(pz[0].best[0].uci); await p.waitForSelector('text=Nächste Stellung', { timeout: 20000 }); await shot('richtig'); await p.click('text=Nächste Stellung'); await p.waitForTimeout(200); await p.click('text=Lösung'); await p.waitForSelector('text=Nächste Stellung'); await shot('loesung');
  await p.click('.ctl .btn'); await p.waitForSelector('.mg'); console.log('solved', await p.textContent('.pzb span'));
  // Übungspartie durchspielen, einmal mit Fehler
  for (const [mode, pick] of [['gut', 0], ['schlecht', -1]]) {
    await p.waitForSelector('.mg'); const L = (await call('lessons', th))[0]; await p.click('.mg'); let fen = L.fen, n = 0; const { Chess } = require('chess.js');
    for (; n < 22; n++) {
      await p.waitForFunction(() => /Nächste Übung/.test(document.querySelector('.note').textContent) || document.querySelector('.note') && !document.querySelector('.note .acts') && window.__t !== document.querySelectorAll('.pan .lines span').length, null, { timeout: 30000 }).catch(() => console.log('timeout', mode, n));
      await p.waitForTimeout(900); if (/Nächste Übung/.test(await p.textContent('.note'))) break;
      const sans = await p.evaluate(() => [...document.querySelectorAll('.pan .lines span')].map(x => x.textContent)); const c = new Chess(L.fen); const M = { '♚': 'K', '♛': 'Q', '♜': 'R', '♝': 'B', '♞': 'N' }; sans.forEach(s => c.move(s.replace(/︎/g, '').replace(/[♚♛♜♝♞]/g, x => M[x])));
      if (c.turn() !== L.color) { await p.waitForTimeout(800); n--; continue; }
      const ls = await call('live', c.fen(), mode === 'schlecht' && n === 1 ? 40 : 1, 250); const u = (pick ? ls[ls.length - 1] : ls[0]).pv[0]; if (n === 2) await shot('spiel_' + mode);
      await p.evaluate(() => { window.__t = document.querySelectorAll('.pan .lines span').length + 1; }); await click(u);
      if (mode === 'schlecht' && n === 1) { await p.waitForSelector('text=Zug zurücknehmen', { timeout: 20000 }); await shot('warnung'); await p.click('text=Zug zurücknehmen'); await p.waitForTimeout(200); console.log('zurück ok', await p.evaluate(() => document.querySelectorAll('.pan .lines span').length)); break; }
    }
    await shot('ende_' + mode); console.log(mode, n, (await p.textContent('.note')).slice(0, 160)); await p.click('.ctl .btn');
  }
  await size(1060, 680); await p.click('#nav button:nth-child(1)'); await p.waitForSelector('.gr:not(.hd)'); await shot('klein_liste'); await p.click('.gr:not(.hd) >> nth=1'); await p.waitForSelector('.mv button'); await p.keyboard.press('n'); await p.waitForTimeout(200); await p.keyboard.press('n'); await shot('klein_cockpit'); await p.click('text=Drohung'); await p.waitForTimeout(800);
  await p.click('[title=Einstellungen]'); await shot('settings');
  for (const l of ['en', 'es', 'fr', 'zh', 'ja']) { await p.selectOption('.dlg select', l); await p.waitForTimeout(200); if (l === 'ja' || l === 'fr') { await p.keyboard.press('Escape'); await p.waitForSelector('.gr:not(.hd)'); await p.click('.gr:not(.hd) >> nth=1'); await p.waitForSelector('.mv button'); await p.keyboard.press('n'); await shot('lang_' + l); await p.click('#right .ib'); } }
  await p.selectOption('.dlg select', 'de'); await p.keyboard.press('Escape'); await size(1920, 1000); await p.click('.gr:not(.hd) >> nth=0'); await p.waitForSelector('.mv button'); await p.keyboard.press('End'); await shot('gross');
  await p.click('text=Zurück'); await p.click('text=PGN einfügen'); await p.fill('.dlg textarea', 'quatsch'); await p.click('.dlg .main'); await p.waitForTimeout(200); console.log(await p.textContent('.dlg .err')); await p.fill('.dlg textarea', '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#'); await p.click('.dlg .main'); await p.waitForFunction(() => document.querySelectorAll('.mv button').length === 7 && !document.querySelector('.pbar .pr'), null, { timeout: 60000 }); await p.keyboard.press('End'); await p.keyboard.press('ArrowLeft'); await shot('pgn');
};
