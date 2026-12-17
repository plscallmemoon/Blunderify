const fs = require('fs'),
  path = require('path');
// Kleine JSON Ablage, schreibt erst in eine Zwischendatei damit nichts kaputt geht
module.exports = (dir) => {
  fs.mkdirSync(dir, { recursive: true });
  const f = (k) => path.join(dir, k.replace(/[^\w.-]/g, '_') + '.json');
  return {
    // lesen, bei Fehlern kommt der Standardwert
    read(k, d = null) {
      try {
        return JSON.parse(fs.readFileSync(f(k), 'utf8'));
      } catch {
        return d;
      }
    },
    // speichern
    write(k, v) {
      const p = f(k);
      fs.writeFileSync(p + '.tmp', JSON.stringify(v));
      fs.renameSync(p + '.tmp', p);
    },
    // löschen
    del(k) {
      try {
        fs.unlinkSync(f(k));
      } catch {}
    },
    // alle Einträge mit diesem Anfang
    keys(pre) {
      return fs
        .readdirSync(dir)
        .filter((n) => n.startsWith(pre) && n.endsWith('.json'))
        .map((n) => n.slice(0, -5));
    }
  };
};
