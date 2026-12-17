const { Pool } = require('../src/core/engine'), A = require('../src/core/analyze'), TR = require('../src/core/train'), { client } = require('../src/core/chesscom'), T = require('../src/core/tactics');
const games = require('./games.json');
(async () => {
  const pool = new Pool(__dirname + '/../engine/linux/stockfish', 2);
  const now = new Date(), ym = now.getUTCFullYear() + '/' + String(now.getUTCMonth() + 1).padStart(2, '0');
  const cc = client(async () => ({ ok: true, status: 200, json: async () => ({ games: [...games, { ...games[0], rules: 'chess960' }] }) }), { read() {}, write() {} });
  const { games: gs, skipped } = await cc.month('testmoon', ym); console.log(gs.length, skipped, gs[0].opening, gs[0].color, gs[0].res, gs[0].how);
  const S = []; const types = {};
  for (const g of gs.slice(0, 7)) {
    const t = Date.now(), r = await A.analyze(g.pgn, pool, 'fast'); const s = TR.summarize(g, r); S.push(s);
    console.log(r.moves.length, 'ply', ((Date.now() - t) / 1000).toFixed(1) + 's', r.opening?.name, 'W', r.w.acc, 'B', r.b.acc, JSON.stringify(r.w.counts));
    for (const m of r.moves) if (m.why) { (types[m.why.type] ??= []).push(`${m.before} ${m.san} loss${m.loss} reply ${m.reply.slice(0, 3)} best ${r.positions[r.moves.indexOf(m)].lines[0].san.slice(0, 3)} ${JSON.stringify(m.why)}`); if (m.cls === 'brilliant') console.log('!!', m.before, m.san); }
    for (const m of r.moves) if (m.cls === 'brilliant' || m.cls === 'great') console.log(m.cls, m.before, m.san, m.gap);
  }
  for (const k in types) console.log(k, types[k].length, '\n   ', types[k].slice(0, 2).join('\n    '));
  const p = TR.patterns(S); console.log(p.themes.map(t => [t.theme, t.n, t.cost].join(' ')), p.phases, p.time, p.openings.length);
  for (const t of TR.THEMES) { const l = TR.lessons(S, t); console.log(t, l.length, l.filter(x => x.src).length, await TR.botMove(pool, l[0].fen, t, 1200, 2)); }
  console.log(TR.puzzles(S).length);
  for (const t in TR.BANK) for (const [f, g] of TR.BANK[t]) { const l = await pool.search({ fen: f, depth: 18 }); console.log(t, g, f, A.win(l[0]).toFixed(0)); }
  pool.quit();
})();
