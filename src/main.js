const { app, BrowserWindow, ipcMain, shell, net, screen } = require('electron');
const fs = require('fs'),
  path = require('path'),
  os = require('os');
const store = require('./core/store'),
  { client, id } = require('./core/chesscom'),
  { Engine, Pool } = require('./core/engine');
const A = require('./core/analyze'),
  TR = require('./core/train');

if (process.env.BLUNDERIFY_DATA) app.setPath('userData', process.env.BLUNDERIFY_DATA);
if (!app.requestSingleInstanceLock()) app.quit();
// in der fertigen EXE liegt die Engine woanders als im Projekt
const root = app.isPackaged ? process.resourcesPath : path.join(__dirname, '..');
const bin =
  process.platform === 'win32'
    ? path.join(root, 'engine', app.isPackaged ? '' : 'win', 'stockfish.exe')
    : path.join(root, 'engine', 'linux', 'stockfish');

let win,
  db,
  cc,
  pool,
  live,
  liveRun = 0;
// so viele Engines wie der PC verträgt, jede braucht auch Arbeitsspeicher
const cores = os.cpus().length,
  ram = os.totalmem() / 2 ** 30;
const autoPool = Math.max(1, Math.min(8, cores > 4 ? cores - 2 : cores - 1, Math.floor(ram / 1.5)));
const defaults = {
  user: null,
  lang: null,
  preset: 'deep',
  sound: true,
  power: 'auto',
  arrows: true,
  done: {},
  log: [],
  bounds: null
};
let cfg;
// speichert die Einstellungen
const save = () => db.write('settings', cfg);
// schickt ein Ereignis ans Fenster, zum Beispiel den Fortschritt
const send = (d) => {
  if (win && !win.isDestroyed()) win.webContents.send('ev', d);
};
// wie viele Stockfish Prozesse gleichzeitig laufen, im leisen Modus nur die Hälfte
const poolSize = () => (cfg.power === 'low' ? Math.max(1, Math.floor(autoPool / 2)) : autoPool);
// eigene Engine nur fürs freie Ausprobieren auf dem Brett
const getLive = () =>
  live && !live.dead
    ? live
    : (live = new Engine(bin, { hash: 128, threads: Math.max(1, Math.min(4, Math.floor(cores / 3))) }));
// holt alle Kurzfassungen der analysierten Partien vom aktuellen User
const sums = () =>
  db
    .keys('sum_' + id(cfg.user.id) + '_')
    .map((k) => db.read(k))
    .filter(Boolean);
const jobs = new Map();

const calls = {
  // alles was das Fenster beim Start braucht
  init: () => ({ cfg, locale: app.getLocale(), cores, version: app.getVersion() }),
  // Einstellungen ändern, nur diese Felder sind erlaubt
  set: (o) => {
    for (const k of ['lang', 'preset', 'sound', 'power', 'arrows']) if (k in o) cfg[k] = o[k];
    pool.setSize(poolSize());
    save();
    return cfg;
  },
  // schaut ob es den User auf chess.com gibt und merkt ihn sich
  login: async (name) => {
    const u = await cc.player(name);
    cfg.user = u;
    save();
    return u;
  },
  // vergisst den User, die Analysen bleiben gespeichert
  logout: () => {
    cfg.user = null;
    save();
  },
  // Liste der Monate mit Partien
  archives: () => cc.archives(cfg.user.id),
  // alle Partien von einem Monat
  month: (ym) => cc.month(cfg.user.id, ym),
  // welche Partien sind schon fertig analysiert
  analysed: () =>
    Object.fromEntries(
      sums().map((s) => [
        s.id,
        { acc: s.acc, bad: (s.counts.blunder || 0) + (s.counts.mistake || 0) + (s.counts.miss || 0) }
      ])
    ),
  // fertige Analyse laden
  analysis: (gid) => db.read('an_' + gid),
  // gespeicherte Partie laden, wird für die Beispiele gebraucht
  stored: (gid) => db.read('game_' + gid),
  // startet die Analyse oder gibt die fertige zurück
  analyze: async (game, preset) => {
    const old = db.read('an_' + game.id);
    if (old && old.preset === preset) return old;
    if (jobs.has(game.id)) return jobs.get(game.id).p;
    const job = { stop: false };
    job.p = A.analyze(game.pgn, pool, preset, {
      onProgress: (p) => send({ t: 'progress', id: game.id, p }),
      onQuick: (r) => send({ t: 'quick', id: game.id, r }),
      cancelled: () => job.stop
    })
      .then((r) => {
        db.write('an_' + game.id, r);
        const { pgn, ...g } = game;
        db.write('game_' + game.id, { ...g, pgn });
        db.write('sum_' + id(cfg.user.id) + '_' + game.id, TR.summarize(game, r));
        return r;
      })
      .finally(() => jobs.delete(game.id));
    jobs.set(game.id, job);
    return job.p;
  },
  // bricht laufende Analysen ab
  cancel: (gid) => {
    for (const [k, j] of jobs) if (!gid || k === gid) j.stop = true;
  },
  // macht aus eingefügtem PGN Text eine Partie wie von chess.com
  importPgn: (pgn, color) => {
    const g = A.parse(pgn),
      h = g.headers;
    if (!g.moves.length) throw new Error('EMPTY');
    const r = h.Result || '*',
      res =
        r === '1/2-1/2'
          ? 'draw'
          : r === '1-0'
            ? color === 'w'
              ? 'win'
              : 'loss'
            : r === '0-1'
              ? color === 'b'
                ? 'win'
                : 'loss'
              : 'draw';
    const side = (c) => ({
      name: (h[c === 'w' ? 'White' : 'Black'] || '?').replace(/^\?$/, c === color ? cfg.user.name : '?'),
      rating: +h[c === 'w' ? 'WhiteElo' : 'BlackElo'] || null
    });
    return {
      id: id(pgn + color),
      url: null,
      pgn,
      end: Math.floor(Date.now() / 1000),
      tc: h.TimeControl || '',
      cls: 'pgn',
      color,
      res,
      how: '',
      me: side(color),
      opp: side(color === 'w' ? 'b' : 'w'),
      acc: null,
      eco: h.ECO || '',
      opening: h.Opening || ''
    };
  },
  // laufende Analyse einer frei gespielten Stellung
  live: async (fen, n = 5, movetime = 6000) => {
    const run = ++liveRun,
      over = A.terminal(fen);
    if (live) live.stop();
    const dress = (ls) => ls.map((l) => ({ ...l, pv: l.pv.slice(0, 14), san: A.sanLine(fen, l.pv, 12) }));
    if (over) return dress(over);
    while (live && live.cur && !live.dead) {
      await new Promise((r) => setTimeout(r, 5));
      if (run !== liveRun) return null;
    }
    let last = 0;
    const r = await getLive().search({
      fen,
      multipv: n,
      movetime,
      onInfo: (ls) => {
        const now = Date.now();
        if (run === liveRun && now - last > 160 && ls.length && ls[0].depth > 6) {
          last = now;
          send({ t: 'live', fen, lines: dress(ls) });
        }
      }
    });
    return run === liveRun ? dress(r) : null;
  },
  // hält die Live Engine an
  stopLive: () => {
    liveRun++;
    if (live) live.stop();
  },
  // was droht der Gegner, wenn man jetzt nichts macht
  threat: async (fen) => {
    const { Chess } = require('chess.js');
    const f = fen.split(' ');
    if (new Chess(fen).isCheck()) return null;
    f[1] = f[1] === 'w' ? 'b' : 'w';
    f[3] = '-';
    const nf = f.join(' ');
    try {
      if (!new Chess(nf).moves().length) return null;
    } catch {
      return null;
    }
    const r = await pool.search({ fen: nf, multipv: 1, depth: 13 }, 9);
    return r[0] ? { uci: r[0].pv[0], san: A.sanLine(nf, r[0].pv, 6), good: A.benefit(nf, r[0]) } : null;
  },
  // wertet alle Partien zusammen aus
  patterns: () => {
    const s = sums();
    return s.length ? TR.patterns(s) : null;
  },
  // eigene Fehler als Aufgaben
  puzzles: (o) => TR.puzzles(sums(), o).map((p) => ({ ...p, done: cfg.done[p.key] || 0 })),
  // merkt sich ob eine Aufgabe gelöst wurde
  solved: (k, ok) => {
    cfg.done[k] = ok ? Math.max(0, cfg.done[k] || 0) + 1 : 0;
    save();
  },
  // Startstellungen für die Übungspartien
  lessons: (theme) => TR.lessons(sums(), theme),
  // Zug vom Übungsgegner
  bot: (fen, theme, rating, n) => TR.botMove(pool, fen, theme, rating, n),
  // bewertet einen Zug im Training
  judge: (fen, u, d) => TR.judge(pool, fen, u, d),
  // schnelle Bewertung von einer Stellung
  evalFen: async (fen) => {
    const l = (A.terminal(fen) || (await pool.search({ fen, multipv: 1, depth: 14 }, 6)))[0];
    return { w: A.winAt(l), over: l.over || null };
  },
  // speichert das Ergebnis von einer Übungspartie
  logGame: (e) => {
    cfg.log.push({ ...e, at: Date.now() });
    cfg.log = cfg.log.slice(-300);
    save();
    return cfg.log;
  },
  // öffnet nur Links von chess.com im Browser
  open: (u) => {
    if (/^https:\/\/(www\.)?chess\.com\//.test(u)) shell.openExternal(u);
  },
  // ab hier die Fenster Buttons
  min: () => win.minimize(),
  max: () => (win.isMaximized() ? win.unmaximize() : win.maximize()),
  full: () => {
    win.setFullScreen(!win.isFullScreen());
    return win.isFullScreen();
  },
  close: () => win.close()
};
// einziger Eingang vom Fenster zum Programm, unbekannte Namen werden abgelehnt
ipcMain.handle('call', async (e, n, a) => {
  if (!win || e.sender !== win.webContents || !Object.hasOwn(calls, n)) return { err: 'DENIED' };
  try {
    return { ok: await calls[n](...a) };
  } catch (x) {
    if (x.message !== 'CANCELLED') console.error(n, x);
    return { err: x.message || 'ERROR' };
  }
});

// Blunderify läuft nur einmal, der zweite Start holt das Fenster nach vorne
app.on('second-instance', () => {
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});
// hier geht alles los, Speicher, API, Engine und Fenster
app.whenReady().then(() => {
  // Daten aus der ersten Version übernehmen, damals hieß die App noch anders
  const neu = path.join(app.getPath('userData'), 'daten');
  const alt = path.join(app.getPath('appData'), 'chessify', 'chessify');
  if (!fs.existsSync(neu) && fs.existsSync(alt)) {
    try {
      fs.cpSync(alt, neu, { recursive: true });
    } catch {}
  }
  db = store(neu);
  cfg = { ...defaults, ...db.read('settings', {}) };
  cc = client((u, o) => net.fetch(u, o), db);
  pool = new Pool(bin, poolSize());
  const wa = screen.getPrimaryDisplay().workAreaSize;
  const b = cfg.bounds || { width: Math.min(1380, wa.width - 40), height: Math.min(880, wa.height - 40) };
  win = new BrowserWindow({
    ...b,
    minWidth: 1060,
    minHeight: 680,
    frame: false,
    transparent: false,
    roundedCorners: true,
    backgroundColor: '#0c1713',
    show: false,
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    title: 'Blunderify',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  });
  win.setMenu(null);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && i.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      e.preventDefault();
    }
  });
  win.on('enter-full-screen', () => send({ t: 'full', on: true }));
  win.on('leave-full-screen', () => send({ t: 'full', on: false }));
  win.once('ready-to-show', () => win.show());
  win.on('close', () => {
    if (!win.isFullScreen() && !win.isMaximized() && !win.isMinimized()) {
      cfg.bounds = win.getBounds();
    }
    save();
  });
  win.loadFile(path.join(__dirname, 'ui', 'index.html'));
});
// beim Schließen auch die Engines beenden
app.on('window-all-closed', () => {
  pool && pool.quit();
  live && live.quit();
  app.quit();
});
