// erzeugt Testpartien: Stockfish mit Absicht schwach, dazu Uhrzeiten
const { Chess } = require('chess.js'); const { Engine } = require('../src/core/engine'); const A = require('../src/core/analyze'); const fs = require('fs');
(async () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const e = new Engine(__dirname + '/../engine/linux/stockfish'), games = [];
  const starts = ['e2e4 e7e5 g1f3 b8c6 f1c4', 'd2d4 d7d5 c2c4 e7e6', 'e2e4 c7c5 g1f3 d7d6', 'e2e4 e7e6 d2d4 d7d5', 'e2e4 c7c6 d2d4 d7d5'];
  for (let g = 0; g < 14; g++) {
    const c = new Chess(), tc = [[600, 0], [180, 2], [60, 0]][g % 3], clk = { w: tc[0], b: tc[0] }; let body = '', n = 0, flag = null;
    const book = starts[g % 5].split(' ');
    while (!c.isGameOver() && n < 130) {
      let u = book[n];
      if (!u) { const l = await e.search({ fen: c.fen(), multipv: 12, depth: 6 }); const r = rnd(); const tol = r < .08 ? 45 : r < .3 ? 12 : 4; const ok = l.filter(x => A.win(l[0]) - A.win(x) <= tol); u = ok[Math.floor(rnd() * ok.length)].pv[0]; }
      const t = c.turn(), no = c.moveNumber(), m = A.play(c, u);
      clk[t] = clk[t] - +(0.3 + rnd() * tc[0] / 32).toFixed(1) + tc[1]; if (clk[t] <= 0) { c.undo(); flag = t; break; }
      const s = clk[t]; body += `${no}${t === 'w' ? '.' : '...'} ${m.san} {[%clk ${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}]} `; n++;
    }
    const res = flag ? (flag === 'w' ? '0-1' : '1-0') : c.isCheckmate() ? (c.turn() === 'w' ? '0-1' : '1-0') : '1/2-1/2', how = flag ? 'timeout' : c.isCheckmate() ? 'checkmated' : 'agreed';
    const meW = g % 2 === 0, me = { username: 'TestMoon', rating: 1180 + g * 7 }, op = { username: ['KnightOwl', 'pawnstorm99', 'rookie_mike', 'SicilianSam'][g % 4], rating: 1150 + g * 13 };
    const w = meW ? me : op, b = meW ? op : me, r = x => (res === '1/2-1/2' ? 'agreed' : (res === '1-0') === (x === 'w') ? 'win' : how);
    const end = Math.floor(Date.now() / 1000) - g * 9000 - 3600;
    games.push({ url: 'https://www.chess.com/game/live/' + (1000 + g), pgn: `[Event "Live Chess"]\n[Site "Chess.com"]\n[White "${w.username}"]\n[Black "${b.username}"]\n[Result "${res}"]\n[WhiteElo "${w.rating}"]\n[BlackElo "${b.rating}"]\n[TimeControl "${tc[0]}${tc[1] ? '+' + tc[1] : ''}"]\n[ECO "C50"]\n[ECOUrl "https://www.chess.com/openings/Italian-Game-Giuoco-Piano-3...Bc5"]\n\n${body}${res}\n`,
      time_control: tc[0] + (tc[1] ? '+' + tc[1] : ''), end_time: end, rated: true, time_class: ['rapid', 'blitz', 'bullet'][g % 3], rules: 'chess', accuracies: g % 2 ? { white: 71.2, black: 68.4 } : undefined,
      white: { ...w, result: r('w'), '@id': '' }, black: { ...b, result: r('b'), '@id': '' } });
    console.log(g, n, res, how);
  }
  fs.writeFileSync(__dirname + '/games.json', JSON.stringify(games)); e.quit(); process.exit();
})();
