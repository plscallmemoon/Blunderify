const { _electron } = require('playwright'), http = require('http'), fs = require('fs');
const games = require('./games.json'), now = new Date(), ym = now.getUTCFullYear() + '/' + String(now.getUTCMonth() + 1).padStart(2, '0');
const O = process.env.OUT || '/tmp/ui'; fs.rmSync(O, { recursive: true, force: true }); fs.mkdirSync(O, { recursive: true });
const srv = http.createServer((q, r) => { const u = q.url; const J = (o, s = 200) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
  if (!/testmoon/.test(u)) return J({ code: 0, message: 'not found' }, 404);
  if (u.endsWith('/stats')) return J({ chess_rapid: { last: { rating: 1204 } }, chess_blitz: { last: { rating: 1151 } }, chess_bullet: { last: { rating: 1098 } } });
  if (u.endsWith('/archives')) return J({ archives: ['https://api.chess.com/pub/player/testmoon/games/2026/11', 'https://api.chess.com/pub/player/testmoon/games/' + ym] });
  if (/games\/\d/.test(u)) return J({ games: u.endsWith(ym) ? games.slice().reverse() : [] });
  J({ username: 'testmoon', url: 'https://www.chess.com/member/TestMoon' }); }).listen(8123);
(async () => {
  const D = '/tmp/cdata'; if (!process.env.KEEP) fs.rmSync(D, { recursive: true, force: true });
  const a = await _electron.launch({ args: ['--no-sandbox', '--lang=de', '.'], env: { ...process.env, BLUNDERIFY_API: 'http://127.0.0.1:8123/pub', BLUNDERIFY_DATA: D } });
  const p = await a.firstWindow(); p.on('console', m => /error|warn/.test(m.type()) && console.log('CONSOLE', m.text())); p.on('pageerror', e => console.log('PAGEERR', e.stack)); a.process().stderr.on('data', d => /Error|error/.test(d) && !/dbus|gpu|vaapi|GLib|viz/i.test(d) && console.log('ERR', String(d).slice(0, 400)));
  let k = 0; const shot = async n => { await p.waitForTimeout(350); await p.screenshot({ path: `${O}/${String(++k).padStart(2, '0')}_${n}.png` }); };
  await require(process.env.STEPS || './steps.js')({ a, p, shot }); await a.close(); srv.close();
})().catch(e => { console.log('FAIL', e); process.exit(1); });
