const { Chess } = require('chess.js');
const T = require('./tactics');
const A = require('./analyze');

// alle Schwächen die erkannt werden
const THEMES = [
  'hanging',
  'tacticDef',
  'tacticOff',
  'mateOff',
  'mateDef',
  'king',
  'opening',
  'endgame',
  'positional',
  'time',
  'conversion'
];

// Kurzfassung einer Partie aus Sicht des Users, daraus entstehen Muster und Übungen
function summarize(game, an) {
  const c = game.color,
    S = an[c],
    my = an.moves.map((m, i) => ({ m, i })).filter((x) => x.m.color === c);
  const errs = my
    .filter((x) => (x.m.why && x.m.loss >= 5) || x.m.cls === 'miss')
    .map(({ m, i }) => ({
      ply: i,
      cls: m.cls,
      loss: m.loss,
      theme: m.why.theme,
      type: m.why.type,
      phase: m.phase,
      low: !!m.low,
      rushed: !!m.rushed,
      fen: m.before,
      uci: m.uci,
      san: m.san,
      best: an.positions[i].lines.map((l) => ({ uci: l.pv[0], w: +A.win(l).toFixed(1), san: l.san[0] })),
      wb: m.wb,
      wa: m.wa,
      start: Math.max(0, i - 4),
      startFen: an.positions[Math.max(0, i - 4)].fen
    }));
  const peak = my.reduce((a, x) => (x.m.wb > a.w ? { w: x.m.wb, i: x.i } : a), { w: 0, i: 0 });
  const threw = peak.w >= 85 && game.res !== 'win';
  const eg = my.find((x) => x.m.phase === 'end');
  const open = my.find((x) => !x.m.book);
  const timed = my.filter((x) => x.m.clock != null && x.m.cls !== 'book' && x.m.cls !== 'forced');
  const bucket = (f) => {
    const a = timed.filter(f);
    return { n: a.length, bad: a.filter((x) => x.m.loss >= 10).length };
  };
  return {
    id: game.id,
    url: game.url,
    end: game.end,
    color: c,
    res: game.res,
    tc: game.tc,
    cls: game.cls,
    opp: game.opp,
    me: game.me,
    how: game.how,
    eco: an.opening ? an.opening.eco : game.eco,
    opening: (an.opening ? an.opening.name : game.opening || '').split(':')[0].split(',')[0],
    acc: S.acc,
    phases: S.phases,
    counts: S.counts,
    n: my.length,
    errs,
    threw,
    peak: threw ? { fen: an.positions[peak.i].fen, w: peak.w, ply: peak.i } : null,
    endStart: eg ? { fen: eg.m.before, w: eg.m.wb, ply: eg.i } : null,
    leftBook: open ? { fen: open.m.before, ply: open.i, w: open.m.wb } : null,
    time: timed.length
      ? {
          low: bucket((x) => x.m.low),
          ok: bucket((x) => !x.m.low),
          rushed: my.filter((x) => x.m.rushed).length
        }
      : null
  };
}

// zählt zusammen was den User wie viel Gewinnchance kostet
function patterns(sums) {
  const th = Object.fromEntries(
    THEMES.map((t) => [t, { theme: t, n: 0, cost: 0, games: new Set(), types: {}, ex: [] }])
  );
  // einen Fehler zum Thema dazurechnen
  const add = (t, loss, s, e) => {
    const x = th[t];
    x.n++;
    x.cost += loss;
    x.games.add(s.id);
    if (e) {
      x.types[e.type] = (x.types[e.type] || 0) + 1;
      x.ex.push({ id: s.id, ply: e.ply, loss });
    }
  };
  let moves = 0;
  for (const s of sums) {
    moves += s.n;
    for (const e of s.errs) {
      add(e.theme, e.loss, s, e);
      if ((e.low && e.loss >= 10) || e.rushed)
        add('time', e.loss, s, { ...e, type: e.low ? 'lowClock' : 'rushed' });
    }
    if (s.threw)
      add('conversion', s.peak.w - (s.res === 'draw' ? 50 : 0), s, { type: 'threw', ply: s.peak.ply });
  }
  const avg = (a) => {
    a = a.filter((x) => x != null);
    return a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null;
  };
  const themes = Object.values(th)
    .filter((x) => x.n)
    .map((x) => ({
      ...x,
      games: x.games.size,
      cost: Math.round(x.cost),
      perGame: +(x.cost / sums.length).toFixed(1),
      ex: x.ex.sort((a, b) => b.loss - a.loss).slice(0, 6)
    }))
    .sort((a, b) => b.cost - a.cost);
  const ops = {};
  for (const s of sums) {
    const k = s.color + '|' + s.opening;
    ops[k] ??= { name: s.opening, color: s.color, n: 0, pts: 0, acc: [], early: 0, ids: [] };
    const o = ops[k];
    o.n++;
    o.pts += s.res === 'win' ? 1 : s.res === 'draw' ? 0.5 : 0;
    o.acc.push(s.phases.open ?? s.acc);
    o.early += s.errs.filter((e) => e.phase === 'open' && e.loss >= 10).length;
    o.ids.push(s.id);
  }
  const time = { low: { n: 0, bad: 0 }, ok: { n: 0, bad: 0 }, rushed: 0 };
  sums.forEach((s) => {
    if (s.time) {
      for (const k of ['low', 'ok']) {
        time[k].n += s.time[k].n;
        time[k].bad += s.time[k].bad;
      }
      time.rushed += s.time.rushed;
    }
  });
  return {
    games: sums.length,
    moves,
    acc: avg(sums.map((s) => s.acc)),
    phases: {
      open: avg(sums.map((s) => s.phases.open)),
      mid: avg(sums.map((s) => s.phases.mid)),
      end: avg(sums.map((s) => s.phases.end))
    },
    colors: Object.fromEntries(
      ['w', 'b'].map((c) => {
        const a = sums.filter((s) => s.color === c);
        return [
          c,
          {
            n: a.length,
            acc: avg(a.map((s) => s.acc)),
            pts: a.reduce((x, s) => x + (s.res === 'win' ? 1 : s.res === 'draw' ? 0.5 : 0), 0)
          }
        ];
      })
    ),
    trend: sums
      .slice()
      .sort((a, b) => a.end - b.end)
      .slice(-40)
      .map((s) => ({ id: s.id, acc: s.acc, res: s.res, end: s.end, opp: s.opp.name })),
    themes,
    openings: Object.values(ops)
      .map((o) => ({ ...o, acc: avg(o.acc) }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 8),
    time
  };
}

// macht aus den eigenen Fehlern Aufgaben
function puzzles(sums, { theme, id } = {}) {
  const r = [];
  for (const s of sums) {
    if (id && s.id !== id) continue;
    for (const e of s.errs) {
      if (e.loss < 10 && e.cls !== 'miss') continue;
      if (theme && e.theme !== theme && !(theme === 'time' && (e.low || e.rushed))) continue;
      r.push({ ...e, id: s.id, color: s.color, opp: s.opp.name, end: s.end, key: s.id + '_' + e.ply });
    }
  }
  return r.sort((a, b) => b.end - a.end || a.ply - b.ply);
}

// Grundstellungen falls aus den eigenen Partien zu wenig kommt
const BANK = {
  endgame: [
    ['4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', 'win'],
    ['1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', 'win'],
    ['8/5pk1/6p1/7p/7P/5PP1/r4K2/1R6 w - - 0 1', 'hold'],
    ['8/pp3k2/2p5/3p4/3P4/2P2K2/PP6/8 w - - 0 1', 'hold']
  ],
  mateOff: [
    ['8/8/8/4k3/8/8/8/R3K3 w - - 0 1', 'win'],
    ['8/8/8/3qk3/8/8/4K3/8 b - - 0 1', 'win'],
    ['6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1', 'win']
  ],
  conversion: [
    ['r4rk1/ppp2ppp/8/8/8/2N5/PPP2PPP/R4RK1 w - - 0 1', 'win'],
    ['4k3/pppppppp/8/8/8/8/PPPPPPPP/R3K3 w Q - 0 1', 'win']
  ],
  king: [['r1bq1rk1/pppp1ppp/2n2n2/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQ1RK1 b - - 0 6', 'hold']],
  mateDef: [['r4rk1/pp1q1ppp/2p5/3p4/3P1Q2/2P1R3/PP3PPP/4R1K1 b - - 0 1', 'hold']],
  hanging: [['r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', 'hold']],
  tacticDef: [['r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6', 'hold']],
  tacticOff: [['r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 6 5', 'hold']],
  positional: [['r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2PBPN2/PP1N1PPP/R2QK2R w KQ - 3 8', 'hold']],
  opening: [['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'hold']]
};
// so viele Züge muss man im Training durchhalten
const NMOVES = {
  opening: 10,
  mateDef: 10,
  king: 12,
  hanging: 12,
  tacticDef: 12,
  tacticOff: 12,
  positional: 14,
  time: 12,
  endgame: 25
};

// Baut Übungspartien zu einer Schwäche. Startstellungen kommen zuerst aus echten Partien
function lessons(sums, theme) {
  const out = [],
    seen = new Set();
  const push = (fen, color, goal, src) => {
    const k = fen.split(' ').slice(0, 2).join(' ');
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ fen, color, goal, theme, moves: goal === 'win' ? 60 : NMOVES[theme] || 12, src: src || null });
  };
  const by = sums.slice().sort((a, b) => b.end - a.end);
  for (const s of by) {
    const src = { id: s.id, opp: s.opp.name, end: s.end };
    if (theme === 'conversion') {
      if (s.threw) push(s.peak.fen, s.color, 'win', { ...src, ply: s.peak.ply });
      continue;
    }
    if (theme === 'endgame' && s.endStart && s.errs.some((e) => e.theme === 'endgame')) {
      const w = s.endStart.w;
      if (w >= 25) push(s.endStart.fen, s.color, w >= 80 ? 'win' : 'hold', { ...src, ply: s.endStart.ply });
      continue;
    }
    if (theme === 'opening' && s.leftBook && s.errs.some((e) => e.phase === 'open')) {
      if (s.leftBook.w >= 30)
        push(s.leftBook.fen, s.color, 'hold', { ...src, ply: s.leftBook.ply, opening: s.opening });
      continue;
    }
    for (const e of s.errs)
      if ((e.theme === theme || (theme === 'time' && (e.low || e.rushed))) && e.loss >= 10 && e.wb >= 25)
        push(theme.endsWith('Off') ? e.fen : e.startFen, s.color, e.wb >= 88 ? 'win' : 'hold', {
          ...src,
          ply: e.ply
        });
  }
  const own = out.length;
  for (const [fen, goal] of BANK[theme] || BANK.positional) push(fen, fen.split(' ')[1], goal);
  return out.slice(0, Math.max(own, 3)).slice(0, 12);
}

// wie große Fehler der Gegner je nach Wertung machen darf
const TOL = (r) =>
  r < 500
    ? 26
    : r < 800
      ? 20
      : r < 1100
        ? 15
        : r < 1400
          ? 11
          : r < 1700
            ? 7.5
            : r < 2000
              ? 5
              : r < 2300
                ? 3
                : 1.2;

// Wie stark drückt dieser Gegnerzug genau auf die Schwäche
function pressure(theme, fen, u, lines) {
  const c = new Chess(fen);
  let m;
  try {
    m = A.play(c, u);
  } catch {
    return 0;
  }
  const before = T.board(fen),
    after = T.board(c.fen()),
    bot = m.color,
    me = T.opp(bot);
  const att = T.attacks(after, T.ix(m.to)).filter((i) => after[i] && after[i].c === me);
  const hits = att.reduce((s, i) => s + Math.min(9, T.VAL[after[i].t]) / 9, 0);
  const tac = T.tactic(before, after, m.from, m.to);
  const k = T.king(after, me),
    zone = [k, ...[-9, -8, -7, -1, 1, 7, 8, 9].map((d) => k + d)].filter((i) => i >= 0 && i < 64);
  const kz =
    zone.reduce((s, i) => s + T.attackers(after, i, bot).length, 0) -
    zone.reduce((s, i) => s + T.attackers(before, i, bot).length, 0);
  switch (theme) {
    case 'hanging':
      return hits * 4 + T.hanging(after, me).length * 4;
    case 'tacticDef':
      return (tac ? 9 : 0) + hits * 2;
    case 'mateDef':
    case 'king':
      return kz * 2 + (c.isCheck() ? 3 : 0);
    case 'tacticOff':
    case 'mateOff':
      return T.hanging(after, bot, 2).length * 5; // lässt dir echte Chancen
    case 'conversion':
    case 'endgame':
      return m.captured ? -2 : 1; // will nicht abtauschen
    default:
      return 0;
  }
}
// sucht unter den erlaubten Zügen den, der die Schwäche am meisten testet
async function botMove(pool, fen, theme, rating, n) {
  const lib = theme === 'opening' && A.OP.moves[A.key(fen)];
  if (lib) {
    const l = lib.split(' ');
    return l[Math.floor(Math.random() * l.length)];
  }
  const ls = await pool.search({ fen, multipv: 10, depth: rating >= 2000 ? 14 : 10 }, 5);
  const best = A.win(ls[0]),
    gift = (theme === 'tacticOff' || theme === 'mateOff') && n % 4 === 2;
  const tol = Math.max(TOL(rating), gift ? 22 : 0);
  let pick = null,
    top = -1e9;
  for (const l of ls) {
    const loss = best - A.win(l);
    if (loss > tol) continue;
    const s =
      pressure(theme, fen, l.pv[0]) - loss * (gift ? 0.1 : 0.5) + Math.random() * Math.min(4, tol * 0.4);
    if (s > top) {
      top = s;
      pick = l;
    }
  }
  return pick.pv[0];
}

// Bewertet einen Trainingszug und erkennt ob dasselbe Muster wieder da ist
async function judge(pool, fen, u, depth = 14) {
  const c = new Chess(fen),
    m = A.play(c, u),
    after = c.fen();
  const [b, a] = await Promise.all([
    pool.search({ fen, multipv: 5, depth }, 6),
    A.terminal(after) || pool.search({ fen: after, multipv: 1, depth }, 6)
  ]);
  const isBest = b[0].pv[0] === u,
    over = a[0].over === 'mate';
  const wb = A.winAt(b[0]),
    wa = over ? 100 : 100 - A.winAt(a[0]),
    loss = isBest || over ? 0 : Math.max(0, wb - wa);
  const mv = {
    san: m.san,
    uci: u,
    from: m.from,
    to: m.to,
    piece: m.piece,
    captured: m.captured || null,
    color: m.color,
    before: fen,
    after
  };
  const r = {
    loss: +loss.toFixed(1),
    wb,
    wa,
    isBest,
    san: m.san,
    after,
    over: a[0].over || null,
    best: b.map((l) => ({ uci: l.pv[0], w: A.win(l), san: A.sanLine(fen, l.pv, 8) })),
    good: A.benefit(fen, b[0])
  };
  if (loss >= 5) {
    r.why = A.diagnose(mv, b[0], a[0], 30, 0);
    r.reply = A.sanLine(after, a[0].pv, 6);
    r.replyUci = a[0].pv[0];
  }
  return r;
}
module.exports = { THEMES, summarize, patterns, puzzles, lessons, botMove, judge, BANK };
