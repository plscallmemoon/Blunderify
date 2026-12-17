import { Chess } from './chess.js';
import P from './pieces.js';
const NS = 'http://www.w3.org/2000/svg';
export const pieceSvg = (k) => `<svg viewBox="0 0 40 40" aria-hidden="true">${P[k]}</svg>`;

// Eigenes Brett, ziehen, klicken, Pfeile, animierte Züge
export class Board {
  constructor(el, { onMove, canMove } = {}) {
    this.el = el;
    this.onMove = onMove;
    this.canMove = canMove || (() => true);
    this.flip = false;
    this.pcs = [];
    this.sel = null;
    this.fen = null;
    el.classList.add('board');
    el.innerHTML =
      '<div class="sqs"></div><div class="marks"></div><div class="pcs"></div><svg class="arrows" viewBox="0 0 8 8"></svg><div class="badges"></div><div class="promo" hidden></div>';
    [this.sqs, this.marks, this.pc, this.arr, this.bad, this.pro] = el.children;
    for (let i = 0; i < 64; i++) {
      const d = document.createElement('i');
      d.className = ((i >> 3) + i) % 2 ? 'd' : 'l';
      this.sqs.append(d);
    }
    this.coords();
    el.addEventListener('pointerdown', (e) => this.down(e));
  }
  // Buchstaben und Zahlen am Rand
  coords() {
    [...this.sqs.children].forEach((d, i) => {
      const x = i & 7,
        y = i >> 3,
        s = this.name(x, y);
      d.dataset.f = y === 7 ? s[0] : '';
      d.dataset.r = x === 0 ? s[1] : '';
    });
  }
  // Feldname an dieser Stelle
  name(x, y) {
    return this.flip ? 'hgfedcba'[x] + (y + 1) : 'abcdefgh'[x] + (8 - y);
  }
  // Stelle von einem Feld
  xy(s) {
    const x = s.charCodeAt(0) - 97,
      y = 8 - +s[1];
    return this.flip ? [7 - x, 7 - y] : [x, y];
  }
  place(p, s) {
    const [x, y] = this.xy(s);
    p.el.style.transform = `translate(${x * 100}%,${y * 100}%)`;
    p.sq = s;
  }
  // Brett umdrehen
  setFlip(f) {
    this.flip = f;
    this.coords();
    this.pcs.forEach((p) => this.place(p, p.sq));
    this.draw(this.last || {});
  }
  // neue Stellung zeigen
  set(fen, opts = {}) {
    const c = new Chess(fen),
      want = [];
    this.chess = c;
    this.fen = fen;
    this.unsel();
    this.pro.hidden = true;
    c.board()
      .flat()
      .forEach((q) => q && want.push({ k: q.color + q.type, sq: q.square }));
    // gleiche Figuren wiederverwenden, damit Züge gleiten
    const free = this.pcs.slice(),
      next = [];
    const rest = want.filter((w) => {
      const i = free.findIndex((p) => p.k === w.k && p.sq === w.sq);
      if (i < 0) return true;
      next.push(free.splice(i, 1)[0]);
      return false;
    });
    for (const w of rest) {
      let i = opts.move
        ? free.findIndex(
            (p) => p.k === w.k && p.sq === opts.move.slice(0, 2) && w.sq === opts.move.slice(2, 4)
          )
        : -1;
      if (i < 0) i = free.findIndex((p) => p.k === w.k);
      let p;
      if (i >= 0) p = free.splice(i, 1)[0];
      else {
        p = { k: w.k, el: document.createElement('div') };
        p.el.className = 'pc';
        p.el.innerHTML = pieceSvg(w.k);
        this.pc.append(p.el);
      }
      this.place(p, w.sq);
      next.push(p);
    }
    free.forEach((p) => p.el.remove());
    this.pcs = next;
    this.draw(opts);
  }
  // last, letzter Zug, badge, [Feld, Klasse, Zeichen], arrows, [uci, Farbe], hint, Felder
  draw(o) {
    this.last = o;
    this.marks.innerHTML = '';
    this.arr.innerHTML = '';
    this.bad.innerHTML = '';
    const mark = (s, c) => {
      const m = document.createElement('b'),
        [x, y] = this.xy(s);
      m.className = c;
      m.style.transform = `translate(${x * 100}%,${y * 100}%)`;
      this.marks.append(m);
    };
    if (o.last) {
      mark(o.last.slice(0, 2), 'lm ' + (o.badge ? 'k-' + o.badge[1] : ''));
      mark(o.last.slice(2, 4), 'lm ' + (o.badge ? 'k-' + o.badge[1] : ''));
    }
    (o.hint || []).forEach((s) => mark(s, 'hint'));
    if (this.chess && this.chess.isCheck()) {
      const k = this.pcs.find((p) => p.k === this.chess.turn() + 'k');
      if (k) mark(k.sq, 'chk');
    }
    for (const [u, col, w = 0.17] of o.arrows || []) {
      const [a, b] = this.xy(u.slice(0, 2)),
        [c, d] = this.xy(u.slice(2, 4)),
        L = Math.hypot(c - a, d - b) || 1,
        ux = (c - a) / L,
        uy = (d - b) / L;
      const sx = a + 0.5 + ux * 0.3,
        sy = b + 0.5 + uy * 0.3,
        ex = c + 0.5 - ux * 0.08,
        ey = d + 0.5 - uy * 0.08,
        hx = ex - ux * 0.38,
        hy = ey - uy * 0.38,
        n = w / 2,
        m = 0.27;
      const p = document.createElementNS(NS, 'polygon');
      p.setAttribute(
        'points',
        [
          [sx - uy * n, sy + ux * n],
          [hx - uy * n, hy + ux * n],
          [hx - uy * m, hy + ux * m],
          [ex, ey],
          [hx + uy * m, hy - ux * m],
          [hx + uy * n, hy - ux * n],
          [sx + uy * n, sy - ux * n]
        ]
          .map((q) => q.map((v) => v.toFixed(3)).join())
          .join(' ')
      );
      p.setAttribute('class', 'ar ' + col);
      this.arr.append(p);
    }
    if (o.badge) {
      const [x, y] = this.xy(o.badge[0]),
        e = document.createElement('div');
      e.className = 'bdg px k-' + o.badge[1];
      e.textContent = o.badge[2];
      e.style.left = Math.min(93.5, (x + 0.72) * 12.5) + '%';
      e.style.top = Math.max(0.5, (y - 0.2) * 12.5) + '%';
      this.bad.append(e);
    }
  }
  // Auswahl aufheben
  unsel() {
    this.sel = null;
    this.el.querySelectorAll('.dot,.sel').forEach((x) => x.remove());
  }
  // Figur auswählen und mögliche Felder zeigen
  pick(s) {
    this.unsel();
    this.sel = s;
    const add = (q, c) => {
      const m = document.createElement('b'),
        [x, y] = this.xy(q);
      m.className = c;
      m.style.transform = `translate(${x * 100}%,${y * 100}%)`;
      this.marks.append(m);
    };
    add(s, 'sel');
    this.tg = this.chess.moves({ square: s, verbose: true });
    new Set(this.tg.map((m) => m.to)).forEach((q) => add(q, 'dot' + (this.chess.get(q) ? ' cap' : '')));
  }
  // Feld unter der Maus
  at(e) {
    const r = this.el.getBoundingClientRect(),
      x = Math.floor(((e.clientX - r.left) / r.width) * 8),
      y = Math.floor(((e.clientY - r.top) / r.height) * 8);
    return x < 0 || y < 0 || x > 7 || y > 7 ? null : this.name(x, y);
  }
  // Klicken oder Ziehen
  down(e) {
    if (e.button || !this.chess || !this.pro.hidden || e.target.closest('.promo')) return;
    const s = this.at(e),
      q = s && this.chess.get(s);
    if (this.sel && this.tg.some((m) => m.to === s)) {
      this.try(this.sel, s);
      return;
    }
    if (!q || q.color !== this.chess.turn() || !this.canMove()) {
      this.unsel();
      return;
    }
    const was = this.sel === s;
    this.pick(s);
    const p = this.pcs.find((x) => x.sq === s),
      r = this.el.getBoundingClientRect(),
      z = r.width / 8;
    let moved = false;
    this.el.setPointerCapture(e.pointerId);
    const mv = (v) => {
      if (!moved && Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) < 5) return;
      moved = true;
      p.el.classList.add('drag');
      p.el.style.transform = `translate(${v.clientX - r.left - z / 2}px,${v.clientY - r.top - z / 2}px)`;
    };
    const up = (v) => {
      this.el.removeEventListener('pointermove', mv);
      this.el.removeEventListener('pointerup', up);
      this.el.removeEventListener('pointercancel', up);
      if (!moved) {
        if (was) this.unsel();
        return;
      }
      const to = this.at(v);
      const ok = to && this.tg && this.tg.some((m) => m.to === to);
      this.place(p, s);
      if (ok) this.try(s, to);
      requestAnimationFrame(() => p.el.classList.remove('drag'));
      if (!ok) this.unsel();
    };
    this.el.addEventListener('pointermove', mv);
    this.el.addEventListener('pointerup', up);
    this.el.addEventListener('pointercancel', up);
  }
  // Zug ausführen, bei Umwandlung erst die Figur fragen
  try(a, b) {
    const ms = this.tg.filter((m) => m.to === b);
    this.unsel();
    if (ms.length < 2) {
      this.onMove(a + b, ms[0]);
      return;
    }
    const col = ms[0].color,
      [x, y] = this.xy(b);
    this.pro.innerHTML = '';
    this.pro.hidden = false;
    this.pro.style.left = x * 12.5 + '%';
    this.pro.style[y ? 'bottom' : 'top'] = 0;
    this.pro.style[y ? 'top' : 'bottom'] = 'auto';
    'qrbn'.split('').forEach((t) => {
      const bt = document.createElement('button');
      bt.innerHTML = pieceSvg(col + t);
      bt.onclick = (v) => {
        v.stopPropagation();
        this.pro.hidden = true;
        this.onMove(
          a + b + t,
          ms.find((m) => m.promotion === t)
        );
      };
      this.pro.append(bt);
    });
  }
}
