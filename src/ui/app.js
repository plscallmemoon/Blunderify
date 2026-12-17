import { Chess } from './chess.js';
import { Board, pieceSvg } from './board.js';
import { LANGS, setLang, lang, t } from './i18n.js';
const api = window.api,
  $ = (s) => document.querySelector(s),
  app = $('#app');
// Zeichen für jede Zugklasse
const SYM = {
  brilliant: '!!',
  great: '!',
  best: '◆',
  excellent: '✓',
  good: '✓',
  book: '≡',
  forced: '□',
  inaccuracy: '?!',
  mistake: '?',
  miss: 'z',
  blunder: '??'
};
const CLS = Object.keys(SYM),
  BAD = ['inaccuracy', 'mistake', 'blunder', 'miss'];
let cfg,
  user,
  view = 'games',
  tok = 0;

// kleine Hilfe um HTML Elemente zu bauen
function h(tag, p = {}, ...c) {
  const [n, ...cl] = tag.split('.'),
    e = document.createElement(n || 'div');
  if (cl.length) e.className = cl.join(' ');
  for (const k in p) {
    const v = p[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...c.flat(3).filter((x) => x != null && x !== false));
  return e;
}
// Figuren als Zeichen, versteht man in jeder Sprache
const FIG = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const fig = (s) => (s || '').replace(/[KQRBN]/g, (c) => FIG[c.toLowerCase()] + '︎');
const pcs = (p, s) => FIG[p] + '︎' + (s || '');
const pct = (v) => Math.round(v);
// Pixel Abzeichen für die Zugklasse
const px = (c) => h('div.px.k-' + c, { title: t('c_' + c) }, SYM[c]);
// Bewertung als Text, immer aus Sicht von Weiß
const evs = (l, turn) => {
  if (l.over === 'mate') return '#';
  const s = turn === 'w' ? 1 : -1;
  if (l.mate != null) return (l.mate * s < 0 ? '−' : '') + 'M' + Math.abs(l.mate);
  const v = Math.round((l.cp * s) / 10) / 10;
  return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1);
};
// Gewinnchance der Seite am Zug
const winP = (l) => (l.mate != null ? (l.mate > 0 ? 100 : 0) : 100 / (1 + Math.exp(-0.00368208 * l.cp)));
const date = (s) =>
  new Date(s * 1000).toLocaleString(lang(), {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
const clock = (s) =>
  (s >= 3600
    ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0')
    : Math.floor(s / 60)) +
  ':' +
  String(Math.floor(s % 60)).padStart(2, '0');
// macht aus Fehlercodes verständliche Sätze
const errText = (e) => {
  const m = String(e.message || e);
  return ['NOT_FOUND', 'OFFLINE', 'RATE'].includes(m)
    ? t('e_' + m)
    : /ENGINE|ENOENT|EACCES|spawn/.test(m)
      ? t('e_ENGINE')
      : t('e_X', { x: m.slice(0, 60) });
};

// Holzgeräusch beim Ziehen, wird direkt erzeugt und braucht keine Datei
let ac;
function tock(cap) {
  if (!cfg.sound) return;
  ac ??= new AudioContext();
  const n = ac.currentTime,
    o = ac.createOscillator(),
    g = ac.createGain(),
    f = ac.createBiquadFilter();
  o.type = 'triangle';
  o.frequency.setValueAtTime(cap ? 210 : 290, n);
  o.frequency.exponentialRampToValueAtTime(cap ? 90 : 140, n + 0.06);
  f.type = 'lowpass';
  f.frequency.value = 1400;
  g.gain.setValueAtTime(cap ? 0.16 : 0.1, n);
  g.gain.exponentialRampToValueAtTime(0.001, n + 0.09);
  o.connect(f).connect(g).connect(ac.destination);
  o.start();
  o.stop(n + 0.1);
}
const ICON = {
  first: 'M4 3v10M12 3L7 8l5 5',
  prev: 'M10 3L5 8l5 5',
  next: 'M6 3l5 5-5 5',
  last: 'M12 3v10M4 3l5 5-5 5',
  flip: 'M4 6l3-3 3 3M7 3v7M12 10l-3 3-3-3',
  gear: 'M8 5.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5M8 1.500v2M8 12.500v2M1.500 8h2M12.500 8h2M3.400 3.400l1.400 1.400M11.200 11.200l1.400 1.400M3.400 12.600l1.400-1.400M11.200 4.800l1.400-1.400'
};
const ib = (k, f, tt) =>
  h('button.ib', {
    onclick: f,
    title: t(tt || k),
    'aria-label': t(tt || k),
    html: `<svg viewBox="0 0 16 16"><path d="${ICON[k]}"/></svg>`
  });
// Umschalter mit mehreren Möglichkeiten
const seg = (items, cur, f) =>
  h(
    'div.seg',
    {},
    items.map(([k, l]) => h('button' + (k === cur ? '.on' : ''), { onclick: () => f(k) }, l))
  );
const bar = (p) => h('div.pr', {}, h('i', { style: `width:${p}%` }));

/* Ereignisse aus dem Hauptprozess */
const prog = new Map(),
  subs = {};
api.on((d) => {
  if (d.t === 'progress') prog.set(d.id, d.p);
  if (d.t === 'full') document.body.classList.toggle('full', d.on);
  if (subs[d.t]) subs[d.t](d);
});

/* ------- Rahmen ------- */
// Titelleiste mit Navigation und User
function frame() {
  $('#nav').replaceChildren(
    ...(user
      ? ['games', 'patterns', 'training'].map((k) =>
          h('button' + (view === k ? '.on' : ''), { onclick: () => go(k) }, t(k))
        )
      : [])
  );
  $('#right').replaceChildren(
    ...(user
      ? [
          h(
            'button.chip',
            { onclick: settings },
            user.avatar
              ? h('img', { src: user.avatar, alt: '' })
              : h('span.av', {}, user.name[0].toUpperCase()),
            user.name
          )
        ]
      : []),
    ib('gear', settings, 'settings')
  );
}
// wechselt die Ansicht, tok sorgt dafür dass alte Antworten ignoriert werden
function go(v, ...a) {
  tok++;
  view = v;
  subs.live = subs.quick = subs.progress = null;
  keys = null;
  api.call('stopLive');
  frame();
  app.replaceChildren();
  VIEWS[v](...a);
}
let keys = null;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#layer').firstChild) return $('#layer').replaceChildren();
  if (keys && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !$('#layer').firstChild) keys(e);
});
// Fenster im Fenster
const dialog = (...c) => {
  const l = $('#layer');
  l.replaceChildren(h('div.dlg', {}, ...c));
  l.onpointerdown = (e) => {
    if (e.target === l) l.replaceChildren();
  };
};

// Einstellungen
function settings() {
  const set = async (o) => {
    Object.assign(cfg, o);
    await api.call('set', o);
    if (o.lang) {
      setLang(o.lang);
      go(['cockpit', 'play', 'puzzle'].includes(view) ? 'games' : view);
    }
    if ($('#layer').firstChild) settings();
  };
  dialog(
    h('h2', {}, t('settings')),
    h(
      'div.set',
      {},
      h('span', {}, t('language')),
      h(
        'select',
        { onchange: (e) => set({ lang: e.target.value }) },
        Object.entries(LANGS).map(([k, l]) => h('option', { value: k, selected: k === lang() }, l))
      ),
      h('span', {}, t('depthSet')),
      seg(
        ['fast', 'deep', 'ultra'].map((k) => [k, t(k)]),
        cfg.preset,
        (k) => set({ preset: k })
      ),
      h('small', {}, t('depthInfo')),
      h('span', {}, t('power')),
      seg(
        [
          ['auto', t('pAuto')],
          ['low', t('pLow')]
        ],
        cfg.power,
        (k) => set({ power: k })
      ),
      h('span', {}, t('sound')),
      seg(
        [
          [true, t('on')],
          [false, t('off')]
        ],
        cfg.sound,
        (k) => set({ sound: k })
      )
    ),
    h('small.mut', {}, t('credits')),
    h(
      'div.row',
      {},
      user &&
        h(
          'button.btn',
          {
            onclick: async () => {
              await api.call('cancel');
              await api.call('logout');
              user = null;
              G = null;
              $('#layer').replaceChildren();
              go('login');
            }
          },
          t('switchUser')
        ),
      h('div.grow'),
      h('button.btn.main', { onclick: () => $('#layer').replaceChildren() }, 'OK')
    )
  );
}

/* ------- Login ------- */
// Startseite mit Namenseingabe
function login() {
  const inp = h('input', {
      placeholder: t('username'),
      'aria-label': t('username'),
      spellcheck: false,
      autocomplete: 'off',
      maxLength: 40
    }),
    er = h('div.err', { role: 'alert' }),
    b = h('button.btn.main', { type: 'submit' }, t('loadGames'));
  app.append(
    h(
      'div.login',
      {},
      h('img.kn', { src: '../../assets/logo.png', alt: '' }),
      h(
        'div',
        {},
        h('h1', {}, t('loginHead')),
        h('p', {}, t('loginSub')),
        h(
          'form',
          {
            onsubmit: async (e) => {
              e.preventDefault();
              if (!inp.value.trim()) return inp.focus();
              b.disabled = true;
              b.textContent = t('loading');
              er.textContent = '';
              try {
                user = await api.call('login', inp.value);
                G = null;
                go('games');
              } catch (x) {
                er.textContent = errText(x);
                b.disabled = false;
                b.textContent = t('loadGames');
                inp.select();
              }
            }
          },
          inp,
          b
        ),
        er
      )
    )
  );
  inp.focus();
}

/* ------- Spieleliste ------- */
let G = null,
  batch = null;
// Liste der Partien mit Filtern
async function games() {
  const my = tok;
  G ??= { archives: null, ym: null, games: [], skipped: 0, cls: 'all', res: 'all', extra: [] };
  const wrap = h('div', { style: 'display:contents' });
  app.append(wrap);
  let err = null,
    busy = false,
    done = {};
  // Monat laden
  const load = async (ym) => {
    busy = true;
    err = null;
    G.ym = ym;
    draw();
    try {
      const r = await api.call('month', ym);
      if (my !== tok || G.ym !== ym) return;
      G.games = r.games;
      G.skipped = r.skipped;
    } catch (e) {
      err = e;
      G.games = [];
    }
    busy = false;
    draw();
  };
  // Monate laden
  const boot = async () => {
    busy = true;
    err = null;
    draw();
    try {
      G.archives = await api.call('archives');
    } catch (e) {
      err = e;
      busy = false;
      return draw();
    }
    if (my !== tok) return;
    busy = false;
    if (G.archives.length) load(G.archives[0]);
    else draw();
  };
  const shown = () =>
    [...G.extra, ...G.games].filter(
      (g) => (G.cls === 'all' || g.cls === G.cls) && (G.res === 'all' || g.res === G.res)
    );
  // mehrere Partien nacheinander analysieren
  const runBatch = async (n) => {
    const todo = shown()
      .filter((g) => !done[g.id])
      .slice(0, n);
    batch = { stop: false, i: 0, n: todo.length };
    for (const g of todo) {
      if (batch.stop) break;
      batch.i++;
      batch.id = g.id;
      if (my === tok) draw();
      try {
        await api.call('analyze', g, cfg.preset);
      } catch (e) {
        if (e.message !== 'CANCELLED') {
          err = e;
          break;
        }
      }
      if (my === tok) done = await api.call('analysed');
    }
    batch = null;
    if (my === tok) {
      done = await api.call('analysed');
      draw();
    } else if (view === 'games') go('games');
  };
  subs.progress = (d) => {
    const b = document.getElementById('pg_' + d.id);
    if (b) b.style.width = d.p * 100 + '%';
  };
  // eine Zeile in der Liste
  const row = (g) => {
    const d = done[g.id],
      run = batch && batch.id === g.id;
    return h(
      'div.gr',
      {
        tabIndex: 0,
        role: 'button',
        onclick: () => go('cockpit', g),
        onkeydown: (e) => e.key === 'Enter' && go('cockpit', g)
      },
      h('div.px.rs.' + g.res, { title: t(g.res) }, { win: '+', loss: '−', draw: '=' }[g.res]),
      h(
        'div.ell',
        {},
        h('i.side.' + g.color),
        h('b', {}, g.opp.name),
        ' ',
        h('span.mut', {}, g.opp.rating || '')
      ),
      h('div.ell.mut', { title: g.opening }, g.opening),
      h('div', {}, t(g.cls)),
      h('div', {}, Math.ceil(g.plies / 2) || ''),
      h(
        'div',
        {},
        run
          ? h('div.pr', {}, h('i', { id: 'pg_' + g.id, style: `width:${(prog.get(g.id) || 0) * 100}%` }))
          : d
            ? h('span', {}, h('b', {}, d.acc + ' %'), h('span.mut', {}, `  ${d.bad}× ?`))
            : g.acc
              ? h('span.mut', {}, `chess.com ${g.acc} %`)
              : ''
      ),
      h('div.mut', {}, date(g.end)),
      h('button.btn.sm', { tabIndex: -1 }, d ? t('open') : t('analyse'))
    );
  };
  const draw = () => {
    if (my !== tok) return;
    const l = shown(),
      r = user.ratings || {},
      top = wrap.querySelector('.list')?.scrollTop;
    wrap.replaceChildren(
      h(
        'div.gh',
        {},
        h(
          'div.grow',
          {},
          h('h1', {}, user.name),
          h(
            'div.rat',
            {},
            ['bullet', 'blitz', 'rapid', 'daily']
              .filter((k) => r[k])
              .map((k) => h('span', {}, t(k), ' ', h('b', {}, r[k])))
          )
        ),
        batch
          ? h(
              'div.row',
              {},
              h('span.mut', {}, t('batchRun', { a: batch.i, b: batch.n })),
              h(
                'button.btn.warn',
                {
                  onclick: () => {
                    batch.stop = true;
                    api.call('cancel');
                  }
                },
                t('stop')
              )
            )
          : h(
              'button.btn.main',
              { disabled: !l.some((g) => !done[g.id]), onclick: () => runBatch(10) },
              t('batch', { n: Math.min(10, l.filter((g) => !done[g.id]).length) })
            )
      ),
      h(
        'div.tools',
        {},
        G.archives?.length
          ? h(
              'select',
              { 'aria-label': t('date'), onchange: (e) => load(e.target.value) },
              G.archives.map((a) =>
                h(
                  'option',
                  { value: a, selected: a === G.ym },
                  new Date(a.replace('/', '-') + '-02').toLocaleDateString(lang(), {
                    month: 'long',
                    year: 'numeric'
                  })
                )
              )
            )
          : null,
        seg(
          ['all', 'bullet', 'blitz', 'rapid', 'daily'].map((k) => [k, t(k)]),
          G.cls,
          (k) => {
            G.cls = k;
            draw();
          }
        ),
        seg(
          ['all', 'win', 'draw', 'loss'].map((k) => [k, t(k)]),
          G.res,
          (k) => {
            G.res = k;
            draw();
          }
        ),
        h('div.grow'),
        G.skipped ? h('span.mut', {}, t('skipped', { n: G.skipped })) : null,
        h('button.btn', { onclick: pgnDlg }, t('addPgn')),
        h('button.btn', { onclick: boot }, t('refresh'))
      ),
      h(
        'div.list',
        {},
        err || busy || !l.length
          ? h(
              'div.empty',
              {},
              h(
                'div',
                {},
                busy
                  ? t('loading')
                  : err
                    ? errText(err)
                    : G.archives?.length === 0
                      ? t('noArch')
                      : t('noGames')
              )
            )
          : [
              h(
                'div.gr.hd',
                {},
                h('span'),
                h('span', {}, t('opponent')),
                h('span', {}, t('opening')),
                h('span', {}, t('mode')),
                h('span', {}, t('movesN')),
                h('span', {}, t('accuracy')),
                h('span', {}, t('date')),
                h('span')
              ),
              l.map(row)
            ]
      )
    );
    if (top) wrap.querySelector('.list').scrollTop = top;
  };
  done = await api.call('analysed');
  if (my !== tok) return;
  G.archives ? draw() : boot();
}
// PGN von Hand einfügen
function pgnDlg() {
  let c = 'w';
  const ta = h('textarea', { placeholder: '1. e4 e5 2. Nf3 …' }),
    er = h('div.err'),
    sg = h('div');
  const d = () =>
    sg.replaceChildren(
      seg(
        [
          ['w', t('white')],
          ['b', t('black')]
        ],
        c,
        (k) => {
          c = k;
          d();
        }
      )
    );
  d();
  dialog(
    h('h2', {}, t('addPgn')),
    ta,
    h('div.row', {}, h('span', {}, t('iPlayed')), sg),
    er,
    h(
      'div.row',
      {},
      h('div.grow'),
      h('button.btn', { onclick: () => $('#layer').replaceChildren() }, t('cancel')),
      h(
        'button.btn.main',
        {
          onclick: async () => {
            try {
              const g = await api.call('importPgn', ta.value, c);
              g.plies = 0;
              G.extra.unshift(g);
              $('#layer').replaceChildren();
              go('cockpit', g);
            } catch {
              er.textContent = t('e_PGN');
            }
          }
        },
        t('analyse')
      )
    )
  );
  ta.focus();
}

/* ------- Erklärtexte ------- */
// füllt die Platzhalter in den Erklärungen
const vars = (w, me) => ({
  n: w.n,
  o: w.t ? pcs(w.t, w.sq) : '',
  b: w.by ? pcs(w.by, w.at || '') : '',
  s: w.sq || '',
  x: (w.targets || []).map((x) => pcs(x.t, x.sq)).join(' + ')
});
const whyText = (w) => t('w_' + w.type, vars(w)),
  goodText = (g) => (g ? t('g_' + g.type, vars(g)) : '');
// Balken mit Gewinnchance vorher und nachher
const chance = (a, b) =>
  h(
    'div.wch',
    {},
    h('span', {}, t('winChance')),
    h(
      'div.m',
      {},
      h('i', { style: `width:${Math.max(a, b)}%;--c:${b < a ? '#e08a7f' : '#1fb36b'}` }),
      h('i', { style: `width:${Math.min(a, b)}%` })
    ),
    h('b', {}, `${pct(a)} → ${pct(b)} %`)
  );

/* ------- Cockpit ------- */
// der Analyse Bildschirm mit Brett, Erklärung, Alternativen und Partieband
async function cockpit(game, start) {
  const my = tok;
  let an = null,
    ply = 0,
    v = null,
    mode = 'alt',
    tab = 'moves',
    liveL = null,
    thr = null,
    quick = false,
    er = null,
    flip = game.color === 'b';
  const back = h('button.btn', { onclick: () => go('games') }, t('back'));
  const bEl = h('div'),
    ev = h('div.ev', {}, h('span'), h('i')),
    pT = h('div.pl'),
    pB = h('div.pl'),
    ctl = h('div.ctl'),
    note = h('div.note', { 'aria-live': 'polite' }),
    lines = h('div.pan.col', { style: 'flex:1;gap:0' }),
    right = h('div.pan.col', { style: 'gap:10px' }),
    cv = h('canvas'),
    cap = h('div.cap'),
    pb = h('div.pbar');
  app.append(
    h(
      'div.cock',
      {},
      h('div.bw', {}, pT, h('div.bb', {}, ev, bEl), pB, ctl),
      h('div.col', {}, note, lines),
      right,
      h('div.tape', {}, pb, cv, cap)
    )
  );
  const board = new Board(bEl, { canMove: () => !!an, onMove: (u) => user_(u) });
  board.flip = flip;
  board.coords();
  board.set(new Chess().fen());

  const cur = () => (v ? v.fens[v.i] : an.positions[ply].fen),
    turn = (f) => f.split(' ')[1];
  // User zieht selbst, daraus wird eine eigene Variante
  const user_ = (u) => {
    const c = new Chess(cur()),
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    if (!v && an.moves[ply] && an.moves[ply].uci === u) return jump(ply + 1);
    if (!v) v = { base: ply, fens: [an.positions[ply].fen], mv: [], i: 0 };
    v.fens.length = v.i + 1;
    v.mv.length = v.i;
    v.fens.push(c.fen());
    v.mv.push({ u, san: m.san });
    v.i++;
    tock(m.captured);
    changed();
  };
  // springt mitten in eine Variante der Engine
  const line = (fen, pv, k, base) => {
    const c = new Chess(fen);
    v = { base, fens: [fen], mv: [], i: k + 1 };
    for (const u of pv) {
      try {
        const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
        v.fens.push(c.fen());
        v.mv.push({ u, san: m.san });
      } catch {
        break;
      }
    }
    tock();
    changed();
  };
  // springt zu einem Zug der Partie
  const jump = (p) => {
    if (!an) return;
    v = null;
    const o = ply;
    ply = Math.max(0, Math.min(an.moves.length, p));
    if (o !== ply) tock(ply && an.moves[ply - 1].captured);
    changed();
  };
  const step = (d) => {
    if (v) {
      if (d < 0 && v.i === 0) {
        v = null;
        return changed();
      }
      v.i = Math.max(0, Math.min(v.mv.length, v.i + d));
      tock();
      changed();
    } else jump(ply + d);
  };
  // springt zum nächsten eigenen Fehler
  const nextErr = () => {
    for (let i = ply; i < an.moves.length; i++)
      if (an.moves[i].color === game.color && ['mistake', 'blunder', 'miss'].includes(an.moves[i].cls))
        return jump(i + 1);
  };
  // lässt die aktuelle Stellung tiefer rechnen
  const live = async () => {
    const f = cur();
    liveL = null;
    subs.live = (d) => {
      if (d.fen === cur() && my === tok) {
        liveL = d.lines;
        drawLines();
        evbar();
      }
    };
    try {
      const r = await api.call('live', f, 5, 8000);
      if (r && f === cur() && my === tok) {
        liveL = r;
        drawLines();
        evbar();
      }
    } catch (e) {
      er = e;
      drawNote();
    }
  };
  const changed = () => {
    liveL = null;
    thr = null;
    if (v) live();
    else {
      subs.live = null;
      api.call('stopLive');
    }
    draw();
  };
  keys = (e) => {
    const k = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      Home: () => jump(0),
      End: () => an && jump(an.moves.length),
      f: doFlip,
      n: () => an && nextErr()
    }[e.key];
    if (k) {
      e.preventDefault();
      k();
    }
  };
  const doFlip = () => {
    flip = !flip;
    board.setFlip(flip);
    draw();
  };

  const m = () => (ply ? an.moves[ply - 1] : null);
  // Brett mit Pfeilen, rot ist die Strafe und grün der bessere Zug
  function drawBoard(hover) {
    const o = { arrows: [] };
    if (v) {
      const x = v.mv[v.i - 1];
      if (x) o.last = x.u;
      o.move = x && x.u;
    } else if (m()) {
      const q = m();
      o.last = o.move = q.uci;
      o.badge = [q.to, q.cls, SYM[q.cls]];
      if (BAD.includes(q.cls)) {
        const r = an.positions[ply].lines[0].pv[0];
        if (r && q.loss >= 5) o.arrows.push([r, 'bad', 0.12]);
        o.arrows.push([an.positions[ply - 1].lines[0].pv[0], 'go']);
      }
    }
    if (thr && thr.uci) o.arrows = [[thr.uci, 'bad']];
    if (hover) o.arrows = [[hover, 'pv']];
    hover ? board.draw({ ...board.last, ...o }) : board.set(cur(), o);
  }
  // Bewertungsbalken neben dem Brett
  function evbar() {
    const f = cur(),
      l = (v ? liveL : liveL || an.positions[ply].lines)?.[0];
    if (!l) return;
    const w = l.over === 'mate' ? (turn(f) === 'w' ? 0 : 100) : turn(f) === 'w' ? winP(l) : 100 - winP(l);
    ev.classList.toggle('f', flip);
    ev.lastChild.style.height = w + '%';
    const s = ev.firstChild;
    s.textContent = evs(l, turn(f)).replace(/[−+]/, '');
    const bottom = w >= 50 !== flip;
    s.style.cssText = `${bottom ? 'bottom' : 'top'}:3px;color:${w >= 50 ? '#15201b' : '#e9eae4'}`;
  }
  // Namen, Wertung und Uhr
  function players() {
    const p = (el, c) => {
      const x = c === game.color ? game.me : game.opp;
      let ck = null,
        low;
      if (an)
        for (let i = ply - 1; i >= 0; i--)
          if (an.moves[i].color === c && an.moves[i].clock != null) {
            ck = an.moves[i].clock;
            low = an.moves[i].low;
            break;
          }
      if (ck == null && an?.base) ck = an.base;
      el.replaceChildren(
        h('i.side.' + c, { style: 'margin:0' }),
        h('b', {}, x.name),
        h('span.mut', {}, x.rating || ''),
        an && h('span.mut', {}, an[c].acc + ' %'),
        ck != null ? h('span.ck' + (low ? '.low' : ''), {}, clock(ck)) : ''
      );
    };
    p(pT, flip ? 'w' : 'b');
    p(pB, flip ? 'b' : 'w');
  }
  // helles Blatt mit der Erklärung
  function drawNote() {
    if (er) return note.replaceChildren(h('div.hd', {}, h('h2', {}, errText(er))), h('div.acts', {}, back));
    if (!an) return note.replaceChildren(h('h2', { id: 'cp' }, t('analysing', { p: 0 })));
    if (v)
      return note.replaceChildren(
        h('div.hd', {}, h('h2', {}, t('tryHead'))),
        h(
          'p',
          {},
          v.mv.map((x, i) => [h(i === v.i - 1 ? 'b' : 'span', {}, fig(x.san)), ' '])
        ),
        h('p.sub', {}, t('tryText')),
        h('div.acts', {}, h('button.btn.main', { onclick: () => jump(ply) }, t('backGame')))
      );
    const q = m();
    if (!q)
      return note.replaceChildren(h('div.hd', {}, h('h2', {}, t('startHead'))), h('p', {}, t('startText')));
    const bad = BAD.includes(q.cls),
      bl = an.positions[ply - 1].lines[0],
      out = [
        h(
          'div.hd',
          {},
          px(q.cls),
          h(
            'h2',
            {},
            t('c_' + q.cls),
            h('small', {}, `${Math.ceil(ply / 2)}${q.color === 'w' ? '.' : '…'} ${fig(q.san)}`)
          )
        )
      ];
    if (bad) {
      out.push(h('p', {}, whyText(q.why)));
      if (q.reply?.length && q.why.theme !== 'mateOff')
        out.push(h('p.sub', {}, t('reply', { l: q.reply.slice(0, 4).map(fig).join(' ') })));
    } else {
      out.push(h('p', {}, t('t_' + q.cls)));
      if (q.isBest && q.cls !== 'book' && q.cls !== 'forced') out.push(h('p', {}, goodText(q.good)));
    }
    if (!q.isBest && !['book', 'forced', 'excellent'].includes(q.cls))
      out.push(h('p', {}, h('span.gd', {}, t('better', { m: fig(bl.san[0]) })), ' ', goodText(q.good)));
    const f = [];
    if (q.low) f.push(t('f_low'));
    if (q.rushed) f.push(t('f_rushed', { s: q.spent }));
    if (q.gap >= 15 && bad && q.cls !== 'inaccuracy') f.push(t('f_sharp'));
    if (f.length) out.push(h('p.sub', {}, f.join(' ')));
    out.push(chance(q.wb, q.wa));
    if (q.spent != null)
      out.push(h('p.sub', {}, `${t('think')}: ${q.spent} s, ${clock(q.clock)} ${t('left')}`));
    note.replaceChildren(...out);
    note.scrollTop = 0;
  }
  // die fünf besten Züge
  function drawLines() {
    if (!an) return lines.replaceChildren();
    const alt = !v && mode === 'alt' && ply > 0 && !liveL,
      f = alt ? an.positions[ply - 1].fen : cur(),
      ls = v ? liveL : liveL || an.positions[alt ? ply - 1 : ply].lines,
      q = m(),
      tn = turn(f);
    const inTop = alt && ls.some((l) => l.pv[0] === q.uci);
    lines.replaceChildren(
      h(
        'div.lh',
        {},
        v
          ? h('h3', {}, t('cont'))
          : seg(
              [
                ['alt', t('alt')],
                ['cont', t('cont')]
              ],
              alt ? 'alt' : 'cont',
              (k) => {
                mode = k;
                liveL = null;
                subs.live = null;
                api.call('stopLive');
                drawLines();
              }
            ),
        h('div.grow'),
        ls?.[0] && ls[0].depth < 99 ? h('span.mut', {}, t('depth', { n: ls[0].depth })) : '',
        !v &&
          h(
            'button.btn.sm',
            {
              onclick: () => {
                mode = 'cont';
                live();
              }
            },
            t('deeper')
          )
      ),
      h(
        'div.lines',
        {},
        !ls
          ? h('span.mut', {}, t('loading'))
          : ls
              .filter((l) => l.pv.length)
              .map((l) => {
                const real = alt && l.pv[0] === q.uci ? an.positions[ply].lines[0] : l,
                  rt = real === l ? tn : tn === 'w' ? 'b' : 'w';
                return h(
                  'div.ln',
                  { onmouseenter: () => !alt && drawBoard(l.pv[0]), onmouseleave: () => !alt && drawBoard() },
                  h(
                    'div.v' + ((rt === 'w') === winP(real) >= 50 ? '' : '.n'),
                    { title: l.wdl ? `W ${l.wdl[0] / 10} % D ${l.wdl[1] / 10} % L ${l.wdl[2] / 10} %` : '' },
                    evs(real, rt)
                  ),
                  h(
                    'div.ms',
                    {},
                    l.san.map((s, i) => [
                      h('button', { onclick: () => line(f, l.pv, i, alt ? ply - 1 : ply) }, fig(s)),
                      i === 0 && alt && l.pv[0] === q.uci ? h('span.tag', {}, t('played')) : ''
                    ])
                  )
                );
              }),
        alt && !inTop ? h('p.mut', { style: 'padding:8px' }, t('notTop', { m: fig(q.san) })) : ''
      )
    );
  }
  // Zugliste oder Bericht
  function drawRight() {
    if (!an) return right.replaceChildren();
    const head = h(
      'div.row',
      {},
      seg(
        [
          ['moves', t('moves')],
          ['report', t('report')]
        ],
        tab,
        (k) => {
          tab = k;
          drawRight();
        }
      )
    );
    if (tab === 'moves') {
      const g = h('div.mv');
      an.moves.forEach((x, i) => {
        if (i % 2 === 0) g.append(h('span', {}, i / 2 + 1 + '.'));
        g.append(
          h(
            'button' + (i === ply - 1 ? '.on' : ''),
            { onclick: () => jump(i + 1) },
            px(x.cls),
            fig(x.san),
            x.spent != null ? h('small', {}, x.spent >= 10 ? Math.round(x.spent) : x.spent) : ''
          )
        );
      });
      right.replaceChildren(head, g, h('button.btn', { onclick: nextErr }, t('nextErr')));
      const on = g.querySelector('.on');
      if (on) g.scrollTop = on.offsetTop - g.offsetTop - g.clientHeight / 2;
    } else {
      const a = an[game.color],
        b = an[game.color === 'w' ? 'b' : 'w'],
        r = (l, x, y, c = '') => h('tr' + c, {}, h('td', {}, l), h('td', {}, x ?? ''), h('td', {}, y ?? '')),
        pp = (x) => (x == null ? '' : x + ' %');
      right.replaceChildren(
        head,
        h(
          'div.rep',
          {},
          an.opening &&
            h(
              'p',
              { style: 'margin-bottom:10px' },
              h('b', {}, an.opening.name),
              ' ',
              h('span.mut', {}, an.opening.eco)
            ),
          h(
            'table',
            {},
            h('tr', {}, h('th', {}, ''), h('th', {}, t('you')), h('th', {}, t('opponent'))),
            r(t('accuracy'), a.acc, b.acc, '.big'),
            ...['open', 'mid', 'end'].map((k) => r(t(k + '_'), pp(a.phases[k]), pp(b.phases[k]))),
            r(t('bestRate'), pp(a.best), pp(b.best)),
            ...CLS.map((k, i) => r([px(k), t('c_' + k)], a.counts[k] || 0, b.counts[k] || 0, i ? '' : '.gap'))
          )
        ),
        h('button.btn.main', { onclick: () => go('puzzle', { id: game.id }) }, t('replay')),
        an.preset !== 'ultra' &&
          h('button.btn', { onclick: () => run(an.preset === 'fast' ? 'deep' : 'ultra') }, t('reAnalyse'))
      );
    }
  }
  // Partieband, jede Spalte ein Halbzug aus Blöcken, Höhe Gewinnchance, Breite Bedenkzeit
  let cols = [];
  function tape(hover) {
    if (!an) return;
    const B = 6,
      r = devicePixelRatio || 1,
      W = cv.clientWidth,
      H = 96;
    cv.width = W * r;
    cv.height = H * r;
    const x = cv.getContext('2d');
    x.scale(r, r);
    const n = an.moves.length,
      tot = Math.floor(W / B),
      tm = an.moves.map((q) => (q.spent != null ? Math.sqrt(q.spent + 0.5) : 1)),
      S = tm.reduce((a, b) => a + b, 0),
      free = Math.max(0, tot - n),
      R = H / B;
    const css = getComputedStyle(document.documentElement),
      col = (k) => css.getPropertyValue('--' + k);
    let acc = 0;
    cols = [];
    let pos = 0;
    an.moves.forEach((q, i) => {
      acc += tm[i];
      const e = Math.round(i + 1 + (free * acc) / S),
        w = game.color === q.color ? q.wa : 100 - q.wa,
        top = Math.max(1, Math.round((w / 100) * R)),
        on = i === ply - 1,
        hv = i === hover;
      cols.push([pos * B, e * B]);
      for (let c = pos; c < e; c++)
        for (let y = 0; y < R; y++) {
          const fill = y < top;
          x.fillStyle = fill
            ? y === top - 1
              ? col(q.cls)
              : on
                ? '#35e08d'
                : hv
                  ? '#fff'
                  : (c + y) % 2
                    ? '#d6dad1'
                    : '#c6cbc1'
            : on
              ? '#2f5a48'
              : (c + y) % 2
                ? '#1a3027'
                : '#172b23';
          x.fillRect(c * B, H - (y + 1) * B, B - 1, B - 1);
        }
      if (q.color === game.color && ['mistake', 'blunder', 'miss'].includes(q.cls)) {
        x.fillStyle = col(q.cls);
        for (let c = pos; c < e; c++)
          for (let y = top; y < R; y += 2) x.fillRect(c * B, H - (y + 1) * B, B - 1, B - 1);
      }
      pos = e;
    });
  }
  const colAt = (e) => {
    const x = e.offsetX;
    return cols.findIndex((c) => x >= c[0] && x < c[1]);
  };
  let hv = -1;
  cv.onpointerdown = (e) => {
    const i = colAt(e);
    if (i >= 0) jump(i + 1);
  };
  cv.onpointermove = (e) => {
    const i = colAt(e);
    if (i === hv) return;
    hv = i;
    if (e.buttons && i >= 0) jump(i + 1);
    else tape(i);
    if (i >= 0) {
      const q = an.moves[i];
      cv.title = `${Math.floor(i / 2) + 1}${q.color === 'w' ? '.' : '…'} ${fig(q.san)} ${t('c_' + q.cls)}`;
    }
  };
  cv.onpointerleave = () => {
    hv = -1;
    tape();
  };
  const ro = new ResizeObserver(() => tape());
  ro.observe(cv);
  // alles neu zeichnen
  function draw() {
    if (my !== tok) return;
    drawNote();
    players();
    drawLines();
    drawRight();
    ctl.replaceChildren(
      back,
      ib('first', () => jump(0)),
      ib('prev', () => step(-1)),
      ib('next', () => step(1)),
      ib('last', () => an && jump(an.moves.length)),
      ib('flip', doFlip),
      h('div.grow'),
      an &&
        h(
          'button.btn' + (thr ? '.on' : ''),
          {
            onclick: async (e) => {
              if (thr) {
                thr = null;
                drawBoard();
                return draw();
              }
              const f = cur();
              thr = (await api.call('threat', f)) || {};
              if (f !== cur() || my !== tok) return;
              draw();
              if (
                !thr.uci ||
                !['mate', 'promo', 'wins', 'fork', 'skewer', 'pin', 'discovery', 'attacks'].includes(
                  thr.good?.type
                )
              ) {
                ctl.lastChild.title = '';
                if (!thr.uci) ctl.children[7].textContent = t('noThreat');
              }
            }
          },
          t('threat')
        )
    );
    if (an) {
      drawBoard();
      evbar();
      tape();
    }
    cap.replaceChildren(
      h('span', {}, t(an?.moves[0]?.spent != null ? 'tape' : 'tapeEq')),
      h('span', {}, quick ? t('quickNote') : '')
    );
  }
  subs.progress = (d) => {
    if (d.id !== game.id) return;
    pb.replaceChildren(d.p < 1 ? bar(d.p * 100) : '');
    const c = $('#cp');
    if (c) c.textContent = t('analysing', { p: Math.round(d.p * 100) });
  };
  subs.quick = (d) => {
    if (d.id !== game.id || (an && !quick)) return;
    an = d.r;
    quick = true;
    if (start != null) ply = start;
    draw();
  };
  const run = async (preset) => {
    er = null;
    try {
      const r = await api.call('analyze', game, preset);
      if (my !== tok) return;
      const was = an;
      an = r;
      quick = false;
      if (!was && start != null) ply = start;
      pb.replaceChildren();
      draw();
    } catch (e) {
      if (e.message !== 'CANCELLED') {
        er = e;
        draw();
      }
    }
  };
  draw();
  const old = await api.call('analysis', game.id);
  if (my !== tok) return;
  if (old) {
    an = old;
    if (start != null) ply = start;
    draw();
  } else run(cfg.preset);
}
// öffnet eine gespeicherte Partie an einer bestimmten Stelle
const openAt = async (id, ply) => {
  const g = await api.call('stored', id);
  if (g) go('cockpit', g, ply + 1);
};

/* ------- Schwächen ------- */
const THC = ['var(--blunder)', 'var(--mistake)', 'var(--inaccuracy)'];
// Seite mit den Schwächen
async function patterns() {
  const my = tok,
    p = await api.call('patterns');
  if (my !== tok) return;
  if (!p || !p.themes.length)
    return app.append(
      h(
        'div.empty',
        {},
        h(
          'div',
          {},
          h('h1', {}, t('pEmptyH')),
          h('p', {}, t('pEmpty')),
          h('button.btn.main', { onclick: () => go('games') }, t('toGames'))
        )
      )
    );
  const mx = p.themes[0].cost,
    T = p.themes[0];
  const ph = (l, v) => v != null && h('div.ph', {}, h('span', {}, l), bar(v), h('b', {}, v + ' %'));
  const lo = p.time.low,
    ok = p.time.ok,
    rate = (x) => (x.n ? +((x.bad / x.n) * 100).toFixed(1) : null),
    worst = Math.max(rate(lo) || 0, rate(ok) || 0, 1);
  const hm = Math.min(...p.trend.map((x) => x.acc)) - 8;
  app.append(
    h(
      'div.scroll',
      {},
      h(
        'div.pat',
        {},
        h(
          'div.top',
          {},
          h(
            'div',
            {},
            h('h1', {}, t('pHead', { t: t('h_' + T.theme) })),
            h('p', {}, t('a_' + T.theme)),
            h('p.mut', {}, t('pBase', { g: p.games, m: p.moves }) + '. ', p.games < 10 ? t('fewGames') : '')
          ),
          h('button.btn.main', { onclick: () => go('training', T.theme) }, t('train'))
        ),
        h(
          'div.pg',
          {},
          h(
            'div',
            {},
            p.themes.map((x, i) =>
              h(
                'div.th',
                {},
                h(
                  'div.r1',
                  {},
                  h('h3.grow', {}, t('h_' + x.theme)),
                  h('button.btn.sm', { onclick: () => go('training', x.theme) }, t('train'))
                ),
                h('div.bar', {
                  style: `width:max(12px,${(x.cost / mx) * 100}%);--c:${THC[i] || 'var(--good)'}`
                }),
                h('div.mut', {}, t('costs', { n: x.n, p: x.perGame })),
                h(
                  'div.ex',
                  {},
                  h('span.mut', {}, t('examples')),
                  x.ex
                    .slice(0, 4)
                    .map((e) =>
                      h(
                        'button.btn.sm',
                        { onclick: () => openAt(e.id, e.ply) },
                        `${Math.floor(e.ply / 2) + 1}. −${pct(e.loss)} %`
                      )
                    )
                )
              )
            )
          ),
          h(
            'div',
            {},
            h(
              'div.blk',
              {},
              h('h3', {}, t('phases')),
              ph(t('open_'), p.phases.open),
              ph(t('mid_'), p.phases.mid),
              ph(t('end_'), p.phases.end)
            ),
            h(
              'div.blk',
              {},
              h('h3', {}, t('trend')),
              h(
                'div.tr',
                {},
                p.trend.map((x) =>
                  h('button', {
                    title: `${x.opp} ${x.acc} %`,
                    style: `height:${Math.max(8, ((x.acc - hm) / (100 - hm)) * 80)}px;background:repeating-linear-gradient(0deg,var(--${{ win: 'em', loss: 'blunder', draw: 'forced' }[x.res]}) 0 6px,transparent 6px 8px)`,
                    'aria-label': `${x.opp} ${x.acc} %`,
                    onclick: () => openAt(x.id, -1)
                  })
                )
              )
            ),
            ok.n + lo.n
              ? h(
                  'div.blk',
                  {},
                  h('h3', {}, t('timeHead')),
                  [
                    ['timeOk', ok],
                    ['timeLow', lo]
                  ].map(([k, x]) =>
                    x.n
                      ? h(
                          'div.ph',
                          {},
                          h('span', {}, t(k)),
                          bar((rate(x) / worst) * 100),
                          h('b', {}, rate(x) + ' %')
                        )
                      : ''
                  ),
                  p.time.rushed ? h('p.mut', {}, t('rushedN', { n: p.time.rushed })) : ''
                )
              : '',
            h(
              'div.blk',
              {},
              h('h3', {}, t('yourOpen')),
              h(
                'table',
                {},
                h(
                  'tr',
                  {},
                  h('th', {}, t('opening')),
                  h('th', {}, t('games')),
                  h('th', {}, t('score')),
                  h('th', {}, t('accuracy'))
                ),
                p.openings.map((o) =>
                  h(
                    'tr',
                    {},
                    h('td', {}, h('i.side.' + o.color), o.name),
                    h('td', {}, o.n),
                    h('td', {}, Math.round((o.pts / o.n) * 100) + ' %'),
                    h('td', {}, o.acc + ' %')
                  )
                )
              )
            )
          )
        )
      )
    )
  );
}

/* ------- Training ------- */
// kleines Brett als Vorschau
const mini = (fen, flip) => {
  const b = new Chess(fen).board(),
    r = h('div.mini');
  for (let i = 0; i < 64; i++) {
    const j = flip ? 63 - i : i,
      q = b[j >> 3][j & 7];
    r.append(h('i.' + (((i >> 3) + i) % 2 ? 'd' : 'l'), { html: q ? pieceSvg(q.color + q.type) : '' }));
  }
  return r;
};
let level = 0;
// Auswahl der Übungen
async function training(theme) {
  const my = tok,
    [p, all] = [await api.call('patterns'), await api.call('puzzles', {})];
  if (my !== tok) return;
  const order = p ? p.themes.map((x) => x.theme) : [],
    rest = [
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
    ].filter((x) => !order.includes(x)),
    ths = [...order, ...rest];
  theme ??= ths[0];
  const [pz, ls] = [await api.call('puzzles', { theme }), await api.call('lessons', theme)];
  if (my !== tok) return;
  const ok = pz.filter((x) => x.done).length,
    lg = cfg.log.filter((x) => x.theme === theme);
  app.append(
    h(
      'div.tra',
      {},
      h(
        'div.tl',
        {},
        ths.map((k) => {
          const x = p && p.themes.find((q) => q.theme === k);
          return h(
            'button' + (k === theme ? '.on' : ''),
            { onclick: () => go('training', k) },
            t('h_' + k),
            h('small', {}, x ? x.n : '')
          );
        })
      ),
      h(
        'div.tm',
        {},
        h('h1', {}, t('h_' + theme)),
        h('p.adv', {}, t('a_' + theme)),
        theme !== 'conversion' &&
          h(
            'div.pzb',
            {},
            h('div.grow', {}, h('h2', {}, t('puzzles')), h('p.mut', {}, pz.length ? t('pzSub') : t('noPz'))),
            pz.length ? h('span', {}, t('solvedN', { a: ok, b: pz.length })) : '',
            h('button.btn.main', { disabled: !pz.length, onclick: () => go('puzzle', { theme }) }, t('start'))
          ),
        h(
          'div.row',
          { style: 'flex-wrap:wrap' },
          h('div.grow', {}, h('h2', {}, t('matches')), h('p.mut', {}, t('mSub'))),
          lg.length ? h('span.mut', {}, t('wonN', { a: lg.filter((x) => x.ok).length, b: lg.length })) : '',
          seg(
            [
              [-250, t('easier')],
              [0, t('same')],
              [250, t('harder')]
            ],
            level,
            (k) => {
              level = k;
              go('training', theme);
            }
          )
        ),
        h(
          'div.mgs',
          {},
          ls.map((l, i) =>
            h(
              'button.mg',
              { onclick: () => go('play', ls, i) },
              mini(l.fen, l.color === 'b'),
              h('b', {}, l.goal === 'win' ? t('goalWin') : t('goalHold', { n: l.moves })),
              h('span.mut', {}, l.src ? t('fromGame', { o: l.src.opp }) : t('fromBank'))
            )
          )
        )
      )
    )
  );
}
// Grundgerüst für Aufgaben und Übungspartien
const twoCol = () => {
  const bEl = h('div'),
    note = h('div.note', { style: 'max-height:none', 'aria-live': 'polite' }),
    ctl = h('div.ctl'),
    side = h('div.pan.col', { style: 'flex:1;gap:8px' }),
    head = h('div.pl');
  app.append(
    h(
      'div.cock.two',
      {},
      h('div.bw', {}, head, h('div.bb', {}, h('div', { style: 'width:18px' }), bEl), ctl),
      h('div.col', {}, note, side)
    )
  );
  return { bEl, note, ctl, side, head };
};

// eigene Fehler nochmal spielen
async function puzzle(o) {
  const my = tok;
  let list = await api.call('puzzles', o);
  if (my !== tok) return;
  list.sort((a, b) => a.done - b.done);
  let i = 0,
    st,
    e,
    busy = false;
  const out = () => (o.id ? openAt(o.id, -1) : go('training', o.theme));
  const U = twoCol();
  const board = new Board(U.bEl, { canMove: () => !busy && st !== 'ok', onMove: (u) => guess(u) });
  const show = () => {
    e = list[i];
    if (!e) {
      U.note.replaceChildren(
        h('h2', {}, list.length ? t('allDone') : t('noPz')),
        h('div.acts', {}, h('button.btn.main', { onclick: out }, t('back')))
      );
      U.ctl.replaceChildren();
      return;
    }
    st = 'ask';
    board.flip = e.color === 'b';
    board.coords();
    board.pcs.forEach((p) => board.place(p, p.sq));
    board.set(e.fen, { last: null, arrows: [[e.uci, 'bad', 0.1]] });
    U.head.replaceChildren(
      h('b', {}, `${i + 1} / ${list.length}`),
      h('span.mut', {}, t('fromGame', { o: e.opp }))
    );
    U.ctl.replaceChildren(
      h('button.btn', { onclick: out }, t('back')),
      h('div.grow'),
      h(
        'button.btn',
        { onclick: () => board.draw({ ...board.last, hint: [e.best[0].uci.slice(0, 2)] }) },
        t('hint')
      ),
      h(
        'button.btn',
        {
          onclick: () => {
            api.call('solved', e.key, false);
            solved(null, false);
          }
        },
        t('solution')
      )
    );
    say(
      h('div.hd', {}, px(e.cls), h('h2', {}, t('pzHead', { m: fig(e.san) }))),
      h('p', {}, t('pzAsk', { p: pct(e.loss) }))
    );
  };
  const say = (...c) => U.note.replaceChildren(...c);
  const lines = () => {
    U.side.hidden = false;
    U.side.replaceChildren(
      h('h3', {}, t('alt')),
      h(
        'div.lines',
        {},
        e.best.map((b) =>
          h(
            'div.ln',
            {
              onmouseenter: () => board.draw({ arrows: [[b.uci, 'pv']] }),
              onmouseleave: () => board.draw({})
            },
            h('div.v', {}, pct(b.w) + ' %'),
            h(
              'div.ms',
              {},
              h('button', {}, fig(b.san)),
              b.uci === e.uci ? h('span.tag', {}, t('played')) : ''
            )
          )
        )
      )
    );
  };
  const nextB = () =>
    h(
      'button.btn.main',
      {
        onclick: () => {
          i++;
          U.side.hidden = true;
          show();
        }
      },
      t('nextPz')
    );
  const solved = async (u, good) => {
    st = 'ok';
    const j = await api.call('judge', e.fen, u || e.best[0].uci, 14);
    if (my !== tok) return;
    const b = u || e.best[0].uci;
    board.set(u ? j.after : e.fen, {
      move: u,
      last: u,
      badge: u ? [u.slice(2, 4), 'best', '◆'] : null,
      arrows: u ? [] : [[b, 'go']]
    });
    say(
      h('div.hd', {}, px('best'), h('h2', {}, good ? t('right') : t('solution'))),
      h(
        'p',
        {},
        h('span.gd', {}, fig(e.best.find((x) => x.uci === b)?.san || j.san)),
        ' ',
        b === e.best[0].uci ? goodText(j.good) : ''
      ),
      h('p.sub', {}, t('w_' + e.type) && e.type ? t('h_' + e.theme) : ''),
      h('div.acts', {}, nextB())
    );
    lines();
  };
  // prüft den Versuch vom User
  const guess = async (u) => {
    const c = new Chess(e.fen),
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    tock(m.captured);
    board.set(c.fen(), { move: u, last: u });
    busy = true;
    const b = e.best.find((x) => x.uci === u);
    let r = b && u !== e.uci && e.best[0].w - b.w <= 3 ? { ok: 1 } : null;
    if (!r) {
      say(h('h2', {}, t('checking')));
      try {
        r = await api.call('judge', e.fen, u, 15);
      } catch (x) {
        busy = false;
        say(h('p', {}, errText(x)));
        return;
      }
      if (my !== tok) return;
      if ((r.loss <= 3 && u !== e.uci) || r.over === 'mate') r.ok = 1;
    }
    busy = false;
    if (r.ok) {
      api.call('solved', e.key, true);
      return solved(u, true);
    }
    board.set(c.fen(), {
      last: u,
      badge: [u.slice(2, 4), 'mistake', '?'],
      arrows: r.replyUci ? [[r.replyUci, 'bad']] : []
    });
    say(
      h('div.hd', {}, px('mistake'), h('h2', {}, t('wrong'))),
      h('p', {}, t('wrongLoss', { m: fig(r.san), p: pct(r.loss) }), ' ', r.why ? whyText(r.why) : ''),
      h(
        'div.acts',
        {},
        h(
          'button.btn.main',
          {
            onclick: () => {
              st = 'ask';
              board.set(e.fen, {});
              say(
                h('div.hd', {}, px(e.cls), h('h2', {}, t('pzHead', { m: fig(e.san) }))),
                h('p', {}, t('pzAsk', { p: pct(e.loss) }))
              );
            }
          },
          t('retry')
        )
      )
    );
    st = 'ok';
  };
  U.side.hidden = true;
  show();
}

/* ------- Übungspartie gegen einen Gegner, der auf die Schwäche zielt ------- */
async function play(ls, idx) {
  const my = tok,
    L = ls[idx],
    elo = Math.max(
      300,
      Math.min(2600, (user.ratings?.rapid || user.ratings?.blitz || user.ratings?.bullet || 1000) + level)
    ),
    U = twoCol();
  let fen = L.fen,
    n = 0,
    busy = true,
    over = false,
    errs = [],
    hist = [],
    last = null,
    w0 = null,
    w = null;
  const c0 = () => new Chess(fen);
  const board = new Board(U.bEl, { canMove: () => !busy && !over, onMove: (u) => mine(u) });
  board.flip = L.color === 'b';
  board.coords();
  const goal = L.goal === 'win' ? t('goalWin') : t('goalHold', { n: L.moves }),
    say = (...c) => U.note.replaceChildren(...c);
  U.ctl.replaceChildren(h('button.btn', { onclick: () => go('training', L.theme) }, t('giveUp')));
  const head = () =>
    U.head.replaceChildren(
      h('b', {}, goal),
      h('span.mut', {}, `${t('level')} ${elo}`),
      h('span.ck', {}, t('moveXofY', { a: Math.min(n, L.moves), b: L.moves }))
    );
  const log = () =>
    U.side.replaceChildren(
      h('h3', {}, t('moves')),
      h(
        'div.lines',
        { style: 'display:block;line-height:2' },
        hist.map((x) => [
          h(
            'span',
            {
              style: x.cls
                ? `color:var(--${x.cls});font-weight:700`
                : x.me
                  ? 'font-weight:600'
                  : 'color:var(--mut)'
            },
            fig(x.san)
          ),
          '  '
        ])
      )
    );
  const end = async (ok) => {
    if (over) return;
    over = true;
    tok === my &&
      (cfg.log = await api.call('logGame', {
        theme: L.theme,
        ok,
        errs: errs.length,
        same: errs.filter((x) => x === L.theme).length
      }));
    say(
      h('div.hd', {}, px(ok ? 'best' : 'mistake'), h('h2', {}, ok ? t('okWin') : t('fail'))),
      h(
        'p',
        {},
        t('sum', {
          e: errs.length,
          t: errs.filter((x) => x === L.theme).length,
          h: t('h_' + L.theme),
          w: pct(w ?? 50)
        })
      ),
      h(
        'div.acts',
        {},
        h('button.btn.main', { onclick: () => go('play', ls, (idx + 1) % ls.length) }, t('nextM')),
        h('button.btn', { onclick: () => go('play', ls, idx) }, t('retry')),
        h('button.btn', { onclick: () => go('training', L.theme) }, t('back'))
      )
    );
  };
  // schaut ob die Partie vorbei ist
  const state = () => {
    const c = c0();
    if (c.isCheckmate()) {
      w = c.turn() === L.color ? 0 : 100;
      end(c.turn() !== L.color);
      return true;
    }
    if (c.isDraw() || hist.filter((x) => x.k === fen.split(' ').slice(0, 4).join(' ')).length >= 3) {
      w = 50;
      end(L.goal === 'hold');
      return true;
    }
    return false;
  };
  const push = (m, me, cls) => {
    hist.push({ san: m.san, me, cls, k: m.after.split(' ').slice(0, 4).join(' ') });
    log();
  };
  // Gegner zieht
  const bot = async (pre) => {
    busy = true;
    let u;
    const f = fen;
    try {
      u = await api.call('bot', fen, L.theme, elo, n);
    } catch (x) {
      return say(h('p', {}, errText(x)));
    }
    if (my !== tok || f !== fen || over) return;
    await new Promise((r) => setTimeout(r, 350));
    if (my !== tok) return;
    const c = c0(),
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    fen = c.fen();
    last = u;
    tock(m.captured);
    board.set(fen, { move: u, last: u });
    push(m, false);
    if (state()) return;
    busy = false;
    if (n >= L.moves && L.goal === 'hold') return end(w >= w0 - 20);
    if (n >= L.moves) return end(false);
    if (!pre) say(h('h2', {}, t('yourTurn')), h('p', {}, goal));
  };
  // eigener Zug mit sofortiger Rückmeldung
  const mine = async (u) => {
    const prev = fen,
      c = c0(),
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    fen = c.fen();
    busy = true;
    n++;
    head();
    tock(m.captured);
    board.set(fen, { move: u, last: u });
    let j;
    try {
      j = await api.call('judge', prev, u, 13);
    } catch (x) {
      return say(h('p', {}, errText(x)));
    }
    if (my !== tok) return;
    w = j.wa;
    const bad = j.loss >= 10,
      cls =
        j.loss >= 20 ? 'blunder' : bad ? 'mistake' : j.loss >= 5 ? 'inaccuracy' : j.isBest ? 'best' : 'good';
    push(m, true, cls);
    if (bad) {
      errs.push(j.why?.theme);
      const same = j.why?.theme === L.theme;
      board.draw({
        last: u,
        badge: [u.slice(2, 4), cls, SYM[cls]],
        arrows: j.replyUci ? [[j.replyUci, 'bad']] : []
      });
      const cont = () => {
        if (state()) return;
        say(h('h2', {}, t('botTurn')));
        bot();
      };
      return say(
        h(
          'div.hd',
          {},
          px(cls),
          h('h2', {}, same ? t('again', { t: t('h_' + L.theme) }) : t('c_' + cls), h('small', {}, fig(m.san)))
        ),
        h('p', {}, j.why ? whyText(j.why) : ''),
        chance(j.wb, j.wa),
        h(
          'div.acts',
          {},
          h(
            'button.btn.main',
            {
              onclick: () => {
                fen = prev;
                n--;
                hist.pop();
                w = j.wb;
                head();
                log();
                board.set(fen, { last });
                busy = false;
                say(h('h2', {}, t('yourTurn')), h('p', {}, t('a_' + L.theme)));
              }
            },
            t('takeback')
          ),
          h('button.btn', { onclick: cont }, t('keep'))
        )
      );
    }
    say(
      h('div.hd', {}, px(cls), h('h2', {}, t('c_' + cls))),
      h(
        'p',
        {},
        j.isBest
          ? t('bestMove', { m: fig(m.san) })
          : j.loss < 5
            ? t('goodMove', { m: fig(m.san) })
            : j.why
              ? whyText(j.why)
              : ''
      ),
      h('p.sub', {}, t('winChance'), ` ${pct(j.wa)} %`)
    );
    if (!state()) bot(true);
  };
  board.set(fen, {});
  head();
  log();
  say(
    h('h2', {}, goal),
    h('p', {}, t('mSub')),
    h('p', {}, t('a_' + L.theme)),
    L.src ? h('p.sub', {}, t('fromGame', { o: L.src.opp })) : ''
  );
  try {
    const e = await api.call('evalFen', fen),
      tn = fen.split(' ')[1];
    w0 = w = tn === L.color ? e.w : 100 - e.w;
  } catch (x) {
    return say(h('p', {}, errText(x)));
  }
  if (my !== tok) return;
  if (fen.split(' ')[1] !== L.color) bot(true);
  else busy = false;
}

const VIEWS = { login, games, cockpit, patterns, training, puzzle, play };
$('#wmin').onclick = () => api.call('min');
$('#wfull').onclick = () => api.call('full');
$('#wx').onclick = () => api.call('close');
(async () => {
  const i = await api.call('init');
  cfg = i.cfg;
  user = cfg.user;
  const l = cfg.lang || i.locale.slice(0, 2);
  setLang(LANGS[l] ? l : 'en');
  go(user ? 'games' : 'login');
})();
