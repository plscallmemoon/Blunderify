import { Chess } from 'chess.js';
import fs from 'fs';
const names = {},
  moves = {};
const key = (f) => f.split(' ').slice(0, 4).join(' ');
for (const x of 'abcde') {
  for (const l of fs.readFileSync(`/tmp/dl/${x}.tsv`, 'utf8').split('\n').slice(1)) {
    if (!l.trim()) continue;
    const [eco, name, pgn] = l.split('\t');
    const c = new Chess();
    for (const s of pgn.split(' ').filter((t) => !/^\d+\./.test(t))) {
      const k = key(c.fen());
      const m = c.move(s);
      (moves[k] ??= new Set()).add(m.from + m.to + (m.promotion || ''));
    }
    names[key(c.fen())] = [eco, name];
  }
}
for (const k in moves) moves[k] = [...moves[k]].join(' ');
fs.writeFileSync('src/data/openings.json', JSON.stringify({ names, moves }));
console.log(Object.keys(names).length, Object.keys(moves).length);
