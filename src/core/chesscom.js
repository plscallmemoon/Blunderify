const crypto = require('crypto');
const BASE = process.env.BLUNDERIFY_API || 'https://api.chess.com/pub';
// kurze feste Nummer für eine Partie
const id = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);

// alles was mit chess.com redet
function client(fetchFn, cache) {
  // eine Anfrage an die öffentliche API mit klaren Fehlern
  async function get(path) {
    let r;
    try {
      r = await fetchFn(BASE + path, {
        headers: { 'User-Agent': 'Blunderify/1.0 (Desktop App by plscallmemoon)', Accept: 'application/json' }
      });
    } catch {
      throw new Error('OFFLINE');
    }
    if (r.status === 404 || r.status === 410) throw new Error('NOT_FOUND');
    if (r.status === 429) throw new Error('RATE');
    if (!r.ok) throw new Error('API_' + r.status);
    return r.json();
  }
  // macht aus der API Antwort nur das was wir brauchen
  const slim = (g, me) => {
    const pgn = g.pgn || '',
      hd = (k) => (pgn.match(new RegExp(`\\[${k} "([^"]*)"\\]`)) || [])[1];
    const color = g.white.username.toLowerCase() === me ? 'w' : 'b',
      m = color === 'w' ? g.white : g.black,
      o = color === 'w' ? g.black : g.white;
    const res = m.result === 'win' ? 'win' : o.result === 'win' ? 'loss' : 'draw';
    const eco = hd('ECOUrl') || g.eco || '';
    return {
      id: id(g.url || pgn),
      url: g.url,
      pgn,
      end: g.end_time,
      tc: g.time_control,
      cls: g.time_class,
      rated: g.rated,
      color,
      res,
      how: m.result === 'win' ? o.result : m.result,
      me: { name: m.username, rating: m.rating },
      opp: { name: o.username, rating: o.rating },
      acc: g.accuracies ? g.accuracies[color === 'w' ? 'white' : 'black'] : null,
      eco: hd('ECO') || '',
      opening: decodeURIComponent(eco.split('/openings/')[1] || '')
        .replace(/-\d+\..*$/, '')
        .replace(/\.\.\..*$/, '')
        .replace(/-/g, ' '),
      plies: (pgn.match(/\d+\.+ /g) || []).length
    };
  };
  return {
    // Profil und Wertungen
    async player(name) {
      const u = encodeURIComponent(name.trim().toLowerCase());
      const p = await get('/player/' + u);
      let s = {};
      try {
        s = await get(`/player/${u}/stats`);
      } catch {}
      const r = (k) => (s['chess_' + k] && s['chess_' + k].last ? s['chess_' + k].last.rating : null);
      return {
        id: p.username.toLowerCase(),
        name: (p.url || '').split('/').pop() || p.username,
        avatar: p.avatar || null,
        title: p.title || null,
        ratings: { bullet: r('bullet'), blitz: r('blitz'), rapid: r('rapid'), daily: r('daily') }
      };
    },
    // Monate mit Partien, neueste zuerst
    async archives(user) {
      const a = (await get(`/player/${encodeURIComponent(user)}/games/archives`)).archives || [];
      return a.map((u) => u.split('/').slice(-2).join('/')).reverse();
    },
    // Partien eines Monats, alte Monate kommen aus dem Speicher
    async month(user, ym) {
      if (!/^\d{4}\/\d{2}$/.test(ym)) throw new Error('BAD');
      const now = new Date(),
        cur = now.getUTCFullYear() + '/' + String(now.getUTCMonth() + 1).padStart(2, '0');
      const k = `month_${id(user)}_${ym.replace('/', '-')}`,
        c = ym < cur ? cache.read(k) : null;
      if (c) return c;
      const j = await get(`/player/${encodeURIComponent(user)}/games/${ym}`);
      const all = (j.games || []).filter((g) => g.pgn && g.white && g.black);
      // Sonder Schach (960, Bughouse usw.) hat andere Regeln, das bleibt draußen
      const out = {
        games: all
          .filter((g) => g.rules === 'chess')
          .map((g) => slim(g, user.toLowerCase()))
          .reverse(),
        skipped: all.filter((g) => g.rules !== 'chess').length
      };
      const closed = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5), 2)); // zwei Tage Puffer nach Monatsende
      if (now > closed) cache.write(k, out);
      return out;
    }
  };
}
module.exports = { client, id };
