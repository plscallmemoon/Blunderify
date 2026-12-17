const { spawn } = require('child_process');

// Ein Stockfish Prozess, immer nur eine Suche gleichzeitig
class Engine {
  constructor(path, { hash = 64, threads = 1 } = {}) {
    this.path = path;
    this.hash = hash;
    this.threads = threads;
    this.buf = '';
    this.cur = null;
    this.dead = false;
  }
  // startet Stockfish und stellt ihn ein
  start() {
    return (this.ready ??= new Promise((res, rej) => {
      const p = (this.p = spawn(this.path, [], { windowsHide: true }));
      const fail = (e) => {
        this.dead = true;
        rej(e);
        if (this.cur) {
          const c = this.cur;
          this.cur = null;
          c.rej(e);
        }
      };
      p.on('error', fail);
      p.on('exit', (code) => fail(new Error('ENGINE_EXIT ' + code)));
      p.stdin.on('error', () => {});
      p.stdout.on('data', (d) => {
        this.buf += d;
        const ls = this.buf.split(/\r?\n/);
        this.buf = ls.pop();
        for (const l of ls) {
          if (l === 'uciok') {
            this.send('setoption name Threads value ' + this.threads);
            this.send('setoption name Hash value ' + this.hash);
            this.send('setoption name UCI_ShowWDL value true');
            this.send('isready');
          } else if (l === 'readyok') res();
          else this.line(l);
        }
      });
      this.send('uci');
    }));
  }
  // schickt einen Befehl an Stockfish
  send(s) {
    if (!this.dead) this.p.stdin.write(s + '\n');
  }
  // liest eine Zeile von Stockfish und holt Bewertung und Variante raus
  line(l) {
    const c = this.cur;
    if (!c) return;
    if (l.startsWith('info ') && l.includes(' pv ') && !/(upper|lower)bound/.test(l)) {
      const t = l.split(' '),
        g = (k) => {
          const i = t.indexOf(k);
          return i < 0 ? null : +t[i + 1];
        };
      const i = g('multipv') || 1,
        si = t.indexOf('score'),
        w = t.indexOf('wdl');
      c.lines[i - 1] = {
        depth: g('depth'),
        [t[si + 1] === 'mate' ? 'mate' : 'cp']: +t[si + 2],
        wdl: w > 0 ? [+t[w + 1], +t[w + 2], +t[w + 3]] : null,
        pv: t.slice(t.indexOf('pv') + 1)
      };
      if (c.onInfo) c.onInfo(c.lines.filter(Boolean));
    } else if (l.startsWith('bestmove')) {
      this.cur = null;
      c.res(c.lines.filter(Boolean));
    }
  }
  // rechnet eine Stellung und gibt die besten Züge zurück
  async search({ fen, multipv = 1, depth, movetime, onInfo }) {
    await this.start();
    return new Promise((res, rej) => {
      if (this.dead) return rej(new Error('ENGINE_EXIT'));
      this.cur = { res, rej, lines: [], onInfo };
      this.send('setoption name MultiPV value ' + multipv);
      this.send('position fen ' + fen);
      this.send('go' + (depth ? ' depth ' + depth : '') + (movetime ? ' movetime ' + movetime : ''));
    });
  }
  // hält die Suche an, das bisher Beste kommt trotzdem zurück
  stop() {
    if (this.cur) this.send('stop');
  }
  quit() {
    if (this.p && !this.dead) {
      this.send('quit');
      setTimeout(() => this.p.kill(), 500).unref();
    }
  }
}

// Mehrere Prozesse teilen sich die Stellungen einer Partie
class Pool {
  constructor(path, size) {
    this.path = path;
    this.setSize(size);
    this.idle = [];
    this.all = [];
    this.q = [];
    this.n = 0;
  }
  setSize(s) {
    this.size = Math.max(1, s);
  }
  // stellt eine Stellung in die Warteschlange, hohe Priorität kommt zuerst
  search(job, prio = 0) {
    return new Promise((res, rej) => {
      const it = { job, prio, res, rej };
      const i = this.q.findIndex((x) => x.prio < prio);
      i < 0 ? this.q.push(it) : this.q.splice(i, 0, it);
      this.pump();
    });
  }
  // verteilt wartende Stellungen auf freie Engines
  pump() {
    while (this.q.length) {
      if (this.q[0].job.cancelled && this.q[0].job.cancelled()) {
        this.q.shift().rej(new Error('CANCELLED'));
        continue;
      }
      let e = this.idle.pop();
      if (!e) {
        if (this.n >= this.size) return;
        e = new Engine(this.path);
        this.n++;
        this.all.push(e);
      }
      const it = this.q.shift();
      e.search(it.job)
        .then(
          (r) => {
            this.idle.push(e);
            it.res(r);
          },
          (err) => {
            this.n--;
            it.rej(err);
          }
        )
        .finally(() => this.pump());
    }
  }
  quit() {
    this.all.forEach((e) => e.quit());
  }
}
module.exports = { Engine, Pool };
