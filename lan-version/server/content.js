// Loads every JSON file in /data. Edit the JSON, then press "Reload content" on the teacher screen.
const fs = require('fs');
const path = require('path');
const { DATA } = require('./config');

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { throw new Error(`Could not read ${path.relative(DATA, file)}: ${e.message}`); }
}

function load() {
  const rounds = fs.readdirSync(path.join(DATA, 'rounds')).filter(f => f.endsWith('.json')).sort()
    .map(f => readJson(path.join(DATA, 'rounds', f)));
  const c = {
    config: readJson(path.join(DATA, 'config.json')),
    maps: { 1: readJson(path.join(DATA, 'maps', 'britain.json')), 2: readJson(path.join(DATA, 'maps', 'southern_africa.json')) },
    buildings: readJson(path.join(DATA, 'buildings.json')),
    advisors: readJson(path.join(DATA, 'advisors.json')),
    overlays: readJson(path.join(DATA, 'overlays.json')),
    events: readJson(path.join(DATA, 'events.json')),
    audio: readJson(path.join(DATA, 'audio.json')),
    rounds,
  };
  rounds.forEach((r, i) => { if (r.round !== i + 1) console.warn(`[content] rounds/${i + 1}: round number is ${r.round}`); });
  return c;
}

// What browsers may see: no quiz answers and no hidden auction values.
function publicView(c) {
  const clone = JSON.parse(JSON.stringify(c));
  clone.rounds.forEach(r => {
    delete r.insight;
    if (r.auction) delete r.auction.prizeValue;
  });
  return clone;
}

module.exports = { load, publicView };
