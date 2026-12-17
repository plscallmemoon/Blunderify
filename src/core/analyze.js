const { Chess } = require('chess.js');
const T = require('./tactics');
const OP = require('../data/openings.json');
// Stellung ohne Zugzähler, damit man sie wiederfindet
const key = (fen) => fen.split(' ').slice(0, 4).join(' ');

// wie tief gerechnet wird und wie lange maximal pro Stellung
const PRESETS = {
  fast: { depth: 13, movetime: 900 },
  deep: { depth: 17, movetime: 4000 },
  ultra: { depth: 21, movetime: 15000 }
};
// rechnet Bauerneinheiten in Gewinnchance um, gleiche Formel wie bei Lichess
const win = (s) => (s.mate != null ? (s.mate > 0 ? 100 : 0) : 100 / (1 + Math.exp(-0.00368208 * s.cp)));
// Zug als kurzer Text wie e2e4
const uci = (m) => m.from + m.to + (m.promotion || '');
// spielt so einen kurzen Zug auf dem Brett
const play = (c, u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });

// Eröffnung, Mittelspiel oder Endspiel, hängt davon ab wie viele Figuren noch da sind
function phaseOf(fen, ply) {
  const b = T.board(fen),
    s = T.pieceSum(b);
  return s <= 24 ? 'end' : ply < 22 && s >= 46 ? 'open' : 'mid';
}

// liest die PGN und holt die Uhrzeiten raus
function parse(pgn) {
  const c = new Chess();
  c.loadPgn(pgn);
  const h = c.getHeaders(),
    hist = c.history({ verbose: true });
  const clk = [...pgn.matchAll(/\[%clk (\d+):(\d+):([\d.]+)\]/g)].map(
    (m) => +m[1] * 3600 + +m[2] * 60 + +m[3]
  );
  const tc = h.TimeControl || '',
    [base, inc] = tc.includes('/') ? [0, 0] : tc.split('+').map(Number);
  const moves = hist.map((m, i) => {
    const r = {
      san: m.san,
      uci: uci(m),
      from: m.from,
      to: m.to,
      piece: m.piece,
      captured: m.captured || null,
      color: m.color,
      before: m.before,
      after: m.after
    };
    if (clk.length === hist.length && base) {
      r.clock = clk[i];
      r.spent = Math.max(0, +((i > 1 ? clk[i - 2] : base) - clk[i] + (inc || 0)).toFixed(1));
    }
    return r;
  });
  return { headers: h, moves, base: base || 0, inc: inc || 0 };
}

// Ergebnis bei Matt oder Patt, dort braucht es keine Engine
function terminal(fen) {
  const c = new Chess(fen);
  if (c.isCheckmate()) return [{ depth: 99, mate: 0, pv: [], over: 'mate' }];
  if (c.isStalemate() || c.isInsufficientMaterial())
    return [{ depth: 99, cp: 0, wdl: [0, 1000, 0], pv: [], over: 'draw' }];
  return null;
}
// Gewinnchance der Seite am Zug, mate 0 heißt sie ist matt
const winAt = (l) => (l.mate === 0 ? 0 : win(l));

// spielt eine Variante durch und gibt jeden Schritt zurück
function run(fen, pv, max = 8) {
  const c = new Chess(fen),
    steps = [];
  for (const u of pv.slice(0, max)) {
    try {
      const m = play(c, u);
      steps.push({ ...m, before: m.before, after: m.after });
    } catch {
      break;
    }
  }
  return { steps, end: c.fen(), mate: c.isCheckmate() };
}
// Variante in normaler Schachschreibweise
function sanLine(fen, pv, max = 12) {
  return run(fen, pv, max).steps.map((m) => m.san);
}

// Was macht der beste Zug Gutes
function benefit(fen, line) {
  const r = run(fen, line.pv, 12),
    m = r.steps[0];
  if (!m) return null;
  const A = T.board(m.before),
    B = T.board(m.after),
    me = m.color;
  if (line.mate > 0) return { type: 'mate', n: line.mate };
  if (m.promotion) return { type: 'promo' };
  const t = T.tactic(A, B, m.from, m.to);
  if (m.captured && T.capGain(A, T.ix(m.from), T.ix(m.to)) >= 1)
    return { type: 'wins', t: m.captured, sq: m.to };
  if (t) return t;
  const hb = T.hanging(A, me),
    ha = T.hanging(B, me);
  if (hb.length) {
    const h = hb[0],
      moved = m.from === h.sq;
    if (m.captured && T.attacks(A, T.ix(m.to)).includes(T.ix(h.sq)))
      return { type: 'removes', t: m.captured, sq: m.to };
    const still = ha.some((x) => x.sq === (moved ? m.to : h.sq));
    if (!still) return { type: moved ? 'saves' : 'guards', t: h.t, sq: moved ? m.from : h.sq };
  }
  const hit = T.hanging(B, T.opp(me), 2).find((h) => !T.hanging(A, T.opp(me), 2).some((x) => x.sq === h.sq));
  if (hit) return { type: 'attacks', t: hit.t, sq: hit.sq };
  if (m.san.includes('O-O')) return { type: 'castle' };
  if (m.san.includes('+')) return { type: 'check' };
  if (m.captured) return { type: 'trade', t: m.captured, sq: m.to };
  if ((m.piece === 'n' || m.piece === 'b') && m.from[1] === (me === 'w' ? '1' : '8'))
    return { type: 'develop', t: m.piece };
  if (m.piece === 'p' && /[cdef][45]/.test(m.to)) return { type: 'center' };
  if (m.piece === 'r') {
    const f = m.to.charCodeAt(0) - 97;
    if (
      ![...Array(8).keys()].some((y) => {
        const p = B[y * 8 + f];
        return p && p.t === 'p' && p.c === me;
      })
    )
      return { type: 'file' };
  }
  if (m.piece === 'k' && T.pieceSum(B) <= 24) return { type: 'kingActive' };
  if (m.piece === 'p' && T.pieceSum(B) <= 24) return { type: 'pawnPush' };
  return { type: 'improve', t: m.piece };
}

// Warum war der Zug schlecht. best = Zeile vorher, reply = beste Zeile danach (Sicht Gegner)
function diagnose(mv, best, reply, ply, prevLoss) {
  const me = mv.color,
    en = T.opp(me),
    A = T.board(mv.before),
    B = T.board(mv.after);
  const ref = run(mv.after, reply.pv, 7),
    r0 = ref.steps[0];
  if (reply.mate > 0 && reply.mate <= 12 && !(best.mate < 0)) {
    const full = run(mv.after, reply.pv, 30),
      last = full.steps[full.steps.length - 1];
    const back =
      full.mate &&
      last &&
      'rq'.includes(last.piece) &&
      last.to[1] === (me === 'w' ? '1' : '8') &&
      T.sq(T.king(T.board(last.after), me))[1] === last.to[1];
    return { type: back ? 'backRank' : 'allowedMate', theme: 'mateDef', n: reply.mate };
  }
  if (best.mate > 0 && !(reply.mate <= 0 && reply.mate != null))
    return { type: 'missedMate', theme: 'mateOff', n: best.mate };
  // wurde etwas Gutes übersehen
  const missed = () => {
    const b0 = run(mv.before, best.pv, 7),
      m = b0.steps[0];
    if (!m) return null;
    if (m.captured) {
      const g = T.capGain(A, T.ix(m.from), T.ix(m.to));
      if (g >= 1) return { type: 'missedCapture', theme: 'tacticOff', t: m.captured, sq: m.to, g };
    }
    const k = T.tactic(A, T.board(m.after), m.from, m.to);
    const gain =
      T.material(T.board(b0.end), me) -
      T.material(T.board(b0.end), en) -
      (T.material(A, me) - T.material(A, en));
    if (k && gain >= 1)
      return {
        type: 'missed_' + k.type,
        theme: 'tacticOff',
        ...k,
        type: 'missed_' + k.type,
        by: k.by,
        targets: k.targets
      };
    return null;
  };
  // wurde dem Gegner etwas geschenkt
  const allowed = () => {
    if (!r0) return null;
    const bal = (b) => T.material(b, me) - T.material(b, en);
    const swing = bal(T.board(ref.end)) - bal(B);
    if (r0.captured) {
      const g = T.capGain(B, T.ix(r0.from), T.ix(r0.to));
      const recap = mv.captured && r0.to === mv.to ? T.VAL[mv.captured] : 0;
      if (g - recap >= 1 && swing + recap <= -1) {
        if (r0.to === mv.to)
          return {
            type: 'badSquare',
            theme: 'hanging',
            t: r0.captured,
            sq: r0.to,
            by: r0.piece,
            g: g - recap
          };
        const was = T.winOn(A, T.ix(r0.to), en) >= 1;
        return {
          type: was ? 'ignoredThreat' : 'leftHanging',
          theme: 'hanging',
          t: r0.captured,
          sq: r0.to,
          by: r0.piece,
          g
        };
      }
    }
    const pr = ref.steps.find((s, i) => s.promotion && i % 2 === 0);
    if (pr) return { type: 'allowedPromo', theme: 'endgame', sq: pr.to };
    const k = T.tactic(B, T.board(r0.after), r0.from, r0.to);
    if (k && swing <= -1) return { ...k, type: 'allowed_' + k.type, theme: 'tacticDef' };
    return null;
  };
  const hit = prevLoss >= 10 ? missed() || allowed() : allowed() || missed();
  if (hit) return hit;
  const ph = phaseOf(mv.before, ply);
  if (ph !== 'end') {
    const k = T.king(B, me),
      kx = k & 7,
      ky = k >> 3,
      fx = T.ix(mv.from) & 7,
      fy = T.ix(mv.from) >> 3;
    if (mv.piece === 'p' && Math.abs(fx - kx) <= 1 && Math.abs(fy - ky) <= 2 && (kx <= 2 || kx >= 5))
      return { type: 'shield', theme: 'king' };
    if (mv.piece === 'k' && !mv.san.includes('O')) return { type: 'kingWalk', theme: 'king' };
  }
  if (ph === 'end') return { type: 'endgame', theme: 'endgame', t: mv.piece };
  if (ph === 'open') {
    const back = mv.piece === 'q' ? 'earlyQueen' : 'openingSlip';
    return { type: back, theme: 'opening', t: mv.piece };
  }
  return { type: 'positional', theme: 'positional', t: mv.piece };
}

// entscheidet ob ein Zug brillant, gut, ungenau oder ein Patzer war
function classify(mv, i, moves, pos) {
  const L = pos[i],
    best = L[0],
    after = pos[i + 1][0];
  const wb = winAt(best),
    wa = 100 - winAt(after),
    isBest = best.pv[0] === mv.uci;
  const loss = isBest || after.over === 'mate' ? 0 : Math.max(0, wb - wa);
  const only = new Chess(mv.before).moves().length === 1;
  const prevLoss = i ? (moves[i - 1].loss ?? 0) : 0;
  let cls;
  const gap = L[1] ? wb - win(L[1]) : 0;
  if (mv.book) cls = 'book';
  else if (only) cls = 'forced';
  else if (loss >= 10 && prevLoss >= 10 && wa >= 40) cls = 'miss';
  else if (best.mate > 0 && best.mate <= 4 && !isBest && !(after.mate < 0) && after.over !== 'mate')
    cls = loss >= 20 ? 'blunder' : 'miss';
  else if (loss >= 20) cls = 'blunder';
  else if (loss >= 10) cls = 'mistake';
  else if (loss >= 5) cls = 'inaccuracy';
  else {
    const B = T.board(mv.after);
    const sac = T.hanging(B, mv.color, 2).filter((h) => h.t !== 'p')[0];
    const net = sac ? sac.g - (mv.captured ? T.VAL[mv.captured] : 0) : 0;
    const second = isBest ? (L[1] ? win(L[1]) : 0) : wb;
    if (net >= 2 && loss < 2 && wa >= 50 && second < 92 && after.over !== 'mate') cls = 'brilliant';
    else if (isBest && gap >= 12 && wa >= 35 && !(mv.captured && i && moves[i - 1].to === mv.to))
      cls = 'great';
    else cls = isBest ? 'best' : loss < 2 ? 'excellent' : 'good';
  }
  return {
    cls,
    loss: +loss.toFixed(1),
    wb: +wb.toFixed(1),
    wa: +wa.toFixed(1),
    gap: +gap.toFixed(1),
    isBest
  };
}

// Genauigkeit von einem einzelnen Zug
const moveAcc = (loss) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669));
// Partie Genauigkeit nach dem offenen Lichess Verfahren
function gameAcc(moves, color) {
  const w = [50, ...moves.map((m) => (m.color === 'w' ? m.wa : 100 - m.wa))];
  const size = Math.max(2, Math.min(8, Math.floor(moves.length / 10)));
  const it = [];
  moves.forEach((m, i) => {
    if (m.color !== color) return;
    const s = w.slice(Math.max(0, i + 1 - size), i + 2),
      av = s.reduce((a, b) => a + b, 0) / s.length;
    const sd = Math.sqrt(s.reduce((a, b) => a + (b - av) ** 2, 0) / s.length);
    it.push([moveAcc(m.loss), Math.max(0.5, Math.min(12, sd))]);
  });
  if (!it.length) return null;
  const weighted = it.reduce((a, [x, g]) => a + x * g, 0) / it.reduce((a, [, g]) => a + g, 0);
  const harm = it.length / it.reduce((a, [x]) => a + 1 / Math.max(1, x), 0);
  return +((weighted + harm) / 2).toFixed(1);
}

// diese Klassen zählen als Fehler
const BAD = ['inaccuracy', 'mistake', 'blunder', 'miss'];
// baut aus den Engine Zahlen den kompletten Bericht
function build(g, pos) {
  const { moves, base, inc } = g;
  let book = true,
    opening = null;
  moves.forEach((m, i) => {
    const mvs = OP.moves[key(m.before)];
    if (book && !(mvs && mvs.split(' ').includes(m.uci))) book = false;
    m.book = book;
    const n = OP.names[key(m.after)];
    if (n) opening = { eco: n[0], name: n[1], ply: i + 1 };
  });
  moves.forEach((m, i) => {
    Object.assign(m, classify(m, i, moves, pos));
    m.phase = phaseOf(m.before, i);
    m.good = pos[i][0].pv.length ? benefit(m.before, pos[i][0]) : null;
    if (BAD.includes(m.cls)) {
      m.why = diagnose(m, pos[i][0], pos[i + 1][0], i, i ? moves[i - 1].loss : 0);
      m.reply = sanLine(m.after, pos[i + 1][0].pv, 6);
    }
    if (m.clock != null) {
      m.low = m.clock < Math.max(10, base * 0.1);
      m.rushed = BAD.includes(m.cls) && m.loss >= 10 && m.spent < Math.max(1.5, base / 200) && !m.low;
    }
  });
  // Auswertung für eine Farbe
  const side = (c) => {
    const my = moves.filter((m) => m.color === c),
      avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
    const counts = {};
    my.forEach((m) => (counts[m.cls] = (counts[m.cls] || 0) + 1));
    const ph = {};
    for (const p of ['open', 'mid', 'end']) {
      const a = my.filter((m) => m.phase === p && m.cls !== 'forced').map((m) => moveAcc(m.loss));
      ph[p] = a.length ? +avg(a).toFixed(1) : null;
    }
    const w = my.map((m) => m.wb);
    return {
      acc: gameAcc(moves, c),
      counts,
      phases: ph,
      maxWin: Math.max(0, ...w),
      minWin: Math.min(100, ...w),
      best: my.length ? Math.round((100 * my.filter((m) => m.isBest).length) / my.length) : 0
    };
  };
  const positions = pos.map((ls, i) => {
    const fen = i < moves.length ? moves[i].before : moves[moves.length - 1].after;
    return { fen, lines: ls.map((l) => ({ ...l, pv: l.pv.slice(0, 16), san: sanLine(fen, l.pv, 12) })) };
  });
  return { v: 1, headers: g.headers, base, inc, opening, moves, positions, w: side('w'), b: side('b') };
}

// analysiert eine ganze Partie in zwei Durchgängen
async function analyze(pgn, pool, preset, { onProgress, cancelled, onQuick } = {}) {
  const g = parse(pgn);
  if (!g.moves.length) throw new Error('EMPTY');
  const fens = [g.moves[0].before, ...g.moves.map((m) => m.after)],
    ps = PRESETS[preset] || PRESETS.deep;
  // ein Durchgang über alle Stellungen
  const pass = (p, from, span, prio) => {
    let d = 0;
    return Promise.all(
      fens.map(async (fen) => {
        const r = terminal(fen) || (await pool.search({ fen, multipv: 5, ...p, cancelled }, prio));
        d++;
        onProgress && onProgress(from + (span * d) / fens.length);
        return r;
      })
    );
  };
  // erst ein schneller Durchgang, damit sofort etwas zu sehen ist
  const quick = await pass({ depth: 9 }, 0, 0.1, 1);
  if (onQuick) onQuick(build(structuredClone(g), quick));
  const deep = await pass(ps, 0.1, 0.9, 0);
  const res = build(g, deep);
  res.preset = preset;
  return res;
}
module.exports = {
  analyze,
  parse,
  build,
  win,
  winAt,
  terminal,
  diagnose,
  benefit,
  sanLine,
  phaseOf,
  moveAcc,
  BAD,
  OP,
  key,
  play,
  uci,
  run
};
