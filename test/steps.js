module.exports = async ({ a, p, shot }) => {
  await a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setContentSize(1380, 880));
  await p.waitForSelector('.login'); await p.evaluate(() => window.api.call('set', { preset: 'fast', lang: 'de' })); await p.reload(); await p.waitForSelector('.login');
  await shot('login'); await p.fill('.login input', 'gibtsnicht'); await p.click('.login .btn'); await p.waitForFunction(() => document.querySelector('.err').textContent); console.log(await p.textContent('.err'));
  await p.fill('.login input', 'TestMoon'); await p.click('.login .btn'); await p.waitForSelector('.gr:not(.hd)'); await shot('games');
  await p.click('.gr:not(.hd)'); await p.waitForSelector('.mv button', { timeout: 60000 }); await shot('quick');
  await p.waitForFunction(() => !document.querySelector('.pbar .pr'), null, { timeout: 120000 }); await p.click('.pan .btn >> text=Nächster Fehler'); await p.waitForTimeout(300); await shot('cockpit');
  await p.click('.ln .ms button:nth-of-type(3)'); await p.waitForTimeout(2500); await shot('variante'); await p.click('text=Zurück zur Partie'); await p.click('text=Bericht'); await p.click('text=Drohung'); await p.waitForTimeout(1200); await shot('bericht');
  await p.click('.ctl .btn >> nth=0'); await p.waitForSelector('.gh .btn.main'); await p.click('.gh .btn.main'); await p.waitForTimeout(3000); await shot('batch');
  await p.waitForFunction(() => !document.querySelector('.gh .warn'), null, { timeout: 400000 }); await shot('gamesdone');
  await p.click('#nav button:nth-child(2)'); await p.waitForSelector('.pat'); await shot('patterns'); await p.click('#nav button:nth-child(3)'); await p.waitForSelector('.mg'); await shot('training');
};
