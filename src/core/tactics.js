// Brett Geometrie, Schlagabtausch und Motiv Erkennung. Feld 0 = a8, 63 = h1
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
// Feldnummer zu Name
const sq = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 3));
// Feldname zu Nummer
const ix = (s) => (8 - +s[1]) * 8 + s.charCodeAt(0) - 97;
// andere Farbe
const opp = (c) => (c === 'w' ? 'b' : 'w');
// Richtungen für Springer, Diagonalen und Geraden
const N = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1]
];
const D = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1]
  ],
  O = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

// macht aus der FEN ein Feld mit 64 Plätzen
function board(fen) {
  const b = Array(64).fill(null);
  let i = 0;
  for (const ch of fen.split(' ')[0]) {
    if (ch === '/') continue;
    if (ch >= '1' && ch <= '8') {
      i += +ch;
      continue;
    }
    const t = ch.toLowerCase();
    b[i++] = { t, c: ch === t ? 'b' : 'w' };
  }
  return b;
}
// ein Schritt in eine Richtung oder nichts wenn das Brett zu Ende ist
const step = (i, [dx, dy]) => {
  const x = (i & 7) + dx,
    y = (i >> 3) + dy;
  return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : y * 8 + x;
};
const dirs = (t) => (t === 'b' ? D : t === 'r' ? O : t === 'q' ? [...D, ...O] : []);

// alle Felder, die die Figur auf i angreift
function attacks(b, i) {
  const p = b[i],
    r = [];
  if (!p) return r;
  if (p.t === 'p') {
    const dy = p.c === 'w' ? -1 : 1;
    for (const dx of [-1, 1]) {
      const s = step(i, [dx, dy]);
      if (s >= 0) r.push(s);
    }
    return r;
  }
  if (p.t === 'n' || p.t === 'k') {
    for (const d of p.t === 'n' ? N : [...D, ...O]) {
      const s = step(i, d);
      if (s >= 0) r.push(s);
    }
    return r;
  }
  for (const d of dirs(p.t)) {
    let s = i;
    while ((s = step(s, d)) >= 0) {
      r.push(s);
      if (b[s]) break;
    }
  }
  return r;
}
// wer greift dieses Feld an
function attackers(b, t, c) {
  const r = [];
  for (let i = 0; i < 64; i++) if (b[i] && b[i].c === c && attacks(b, i).includes(t)) r.push(i);
  return r;
}

// Material, das Farbe c durch Schlagen auf t netto gewinnt
function winOn(b, t, c) {
  if (!b[t]) return 0;
  const a = attackers(b, t, c).sort((x, y) => VAL[b[x].t] - VAL[b[y].t]);
  if (!a.length) return 0;
  const f = a[0],
    nb = b.slice();
  nb[t] = nb[f];
  nb[f] = null;
  if (b[f].t === 'k' && attackers(nb, t, opp(c)).length) return 0;
  return Math.max(0, VAL[b[t].t] - winOn(nb, t, opp(c)));
}
// lohnt sich dieses Schlagen
function capGain(b, f, t) {
  const c = b[f].c,
    nb = b.slice();
  const g = b[t] ? VAL[b[t].t] : 0;
  nb[t] = nb[f];
  nb[f] = null;
  return g - winOn(nb, t, opp(c));
}
// hängende Figuren von Farbe c
function hanging(b, c, min = 1) {
  const r = [];
  for (let i = 0; i < 64; i++)
    if (b[i] && b[i].c === c && b[i].t !== 'k') {
      const g = winOn(b, i, opp(c));
      if (g >= min) r.push({ sq: sq(i), t: b[i].t, g });
    }
  return r.sort((x, y) => y.g - x.g);
}
// Figurenwert von einer Farbe
const material = (b, c) => b.reduce((s, p) => s + (p && p.c === c && p.t !== 'k' ? VAL[p.t] : 0), 0);
// Figurenwert ohne Bauern, sagt ob es schon Endspiel ist
const pieceSum = (b) => b.reduce((s, p) => s + (p && p.t !== 'k' && p.t !== 'p' ? VAL[p.t] : 0), 0);
// wo steht der König
const king = (b, c) => b.findIndex((p) => p && p.c === c && p.t === 'k');

// welches taktische Motiv entsteht durch den Zug from -> to
function tactic(before, after, from, to) {
  const f = ix(from),
    t = ix(to),
    p = after[t];
  if (!p) return null;
  const me = p.c,
    en = opp(me),
    safe = winOn(after, t, en) <= 0;
  // lohnt sich ein Angriff auf diese Figur
  const worth = (i) => {
    const q = after[i];
    return (
      q && q.c === en && (q.t === 'k' || VAL[q.t] > VAL[p.t] || (q.t !== 'p' && winOn(after, i, me) > 0))
    );
  };
  if (safe) {
    const hit = attacks(after, t).filter(worth);
    if (hit.length >= 2)
      return {
        type: 'fork',
        by: p.t,
        at: to,
        targets: hit
          .sort((a, b) => VAL[after[b].t] - VAL[after[a].t])
          .slice(0, 3)
          .map((i) => ({ t: after[i].t, sq: sq(i) }))
      };
    for (const d of dirs(p.t)) {
      let s = t,
        a = -1;
      while ((s = step(s, d)) >= 0) {
        if (!after[s]) continue;
        if (after[s].c !== en) break;
        if (a < 0) {
          a = s;
          continue;
        }
        const A = after[a],
          B = after[s];
        const x = {
          by: p.t,
          at: to,
          targets: [
            { t: A.t, sq: sq(a) },
            { t: B.t, sq: sq(s) }
          ]
        };
        if (
          A.t !== 'p' &&
          VAL[A.t] > VAL[B.t] &&
          VAL[A.t] > VAL[p.t] &&
          VAL[B.t] >= 3 &&
          winOn(after, s, me) >= 0
        )
          return { type: 'skewer', ...x };
        if (A.t !== 'p' && VAL[B.t] > VAL[A.t] && VAL[B.t] > VAL[p.t] && before[a] && VAL[B.t] >= 9)
          return { type: 'pin', ...x };
        break;
      }
    }
  }
  for (let i = 0; i < 64; i++) {
    const q = after[i];
    if (!q || q.c !== me || i === t || !dirs(q.t).length) continue;
    const old = attacks(before, i);
    const hit = attacks(after, i).filter(
      (s) =>
        !old.includes(s) &&
        after[s] &&
        after[s].c === en &&
        (after[s].t === 'k' || VAL[after[s].t] > VAL[q.t] || winOn(after, s, me) > 1)
    );
    if (hit.length)
      return {
        type: 'discovery',
        by: q.t,
        at: sq(i),
        targets: hit.slice(0, 2).map((s) => ({ t: after[s].t, sq: sq(s) }))
      };
  }
  return null;
}
module.exports = {
  VAL,
  sq,
  ix,
  opp,
  board,
  attacks,
  attackers,
  winOn,
  capGain,
  hanging,
  material,
  pieceSum,
  king,
  tactic,
  step
};
