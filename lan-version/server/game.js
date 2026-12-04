// Authoritative game room. Learners send intentions; this file validates, applies rules and broadcasts.
const crypto = require('crypto');
const R = require('./rules');
const store = require('./store');

const now = () => Date.now();
const rnd = n => crypto.randomBytes(n).toString('hex');

class Game {
  constructor(content, env) {
    this.c = content; this.env = env;
    this.players = new Map(); this.conns = new Map(); // playerId -> ws
    this.room = this.freshRoom();
    const saved = store.load();
    if (saved && saved.room) { this.room = Object.assign(this.room, saved.room); (saved.players || []).forEach(p => this.players.set(p.id, Object.assign(p, { connected: false }))); console.log(`[game] restored ${this.players.size} players, round ${this.room.round}`); }
    this.pushTimer = null;
    setInterval(() => this.tick(), 500);
  }
  get cfg() { return this.c.config; }
  get rules() { return this.c.config.rules; }
  freshRoom() {
    return { pin: this.env.pin, phase: 'lobby', round: 0, act: 1, deadline: 0, auction: null, banner: null, gate: null, final: null,
      settings: { roundSeconds: this.cfg.room.roundSeconds, autoResolve: this.cfg.room.autoResolve, gateMin: this.cfg.gate.minScore } };
  }
  roundData(n = this.room.round) { return this.c.rounds[n - 1]; }
  reload(content) { this.c = content; this.push(); }

  // ---------- players ----------
  initHexes(act) {
    const out = {};
    this.c.maps[act].hexes.forEach(h => { out[h.id] = { pop: h.pop, cap: h.cap, buildings: [...h.buildings], built: [] }; });
    return out;
  }
  newPlayer(name) {
    const s = this.cfg.start;
    const p = { id: rnd(4), token: rnd(12), name, connected: true, cp: s.cp, ssp: s.ssp, hip: s.hip, coh: s.coh, streak: s.streak,
      advisors: [], overlays: [], built: [], hexes: this.initHexes(this.room.act || 1), crisis: false, skip: false, log: [], lastResult: null, gateResult: null };
    this.resetRoundFields(p);
    return p;
  }
  resetRoundFields(p) {
    p.actionsLeft = this.cfg.actionsPerRound; p.decided = null; p.talked = {}; p.gazetteRead = false; p.insightDone = false; p.insight = null; p.bid = null; p.ready = false; p.lastResult = null;
  }
  addLog(p, msg) { p.log.unshift(msg); p.log.length = Math.min(p.log.length, 12); }
  fx(p, cue, msg, kind = 'info') { const ws = this.conns.get(p.id); if (ws) this.send(ws, { t: 'FX', cue, msg, kind }); }
  adjust(p, d) {
    p.cp = Math.max(0, p.cp + (d.cp || 0)); p.ssp = R.clamp(p.ssp + (d.ssp || 0), 0, 100);
    p.hip = Math.max(0, p.hip + (d.hip || 0)); p.coh = R.clamp(p.coh + (d.coh || 0), 0, 100);
  }
  total(p) { return R.total(p, this.rules); }

  join(ws, m) {
    if (String(m.pin) !== String(this.room.pin)) return this.send(ws, { t: 'ERROR', msg: 'Wrong room PIN. Check the number on the teacher screen.' });
    let p = m.token && [...this.players.values()].find(x => x.token === m.token);
    const name = String(m.name || '').trim().slice(0, 24);
    if (!p && name) p = [...this.players.values()].find(x => !x.connected && x.name.toLowerCase() === name.toLowerCase());
    if (!p) {
      if (!name) return this.send(ws, { t: 'ERROR', msg: 'Please type a name or team name.' });
      let unique = name, i = 2; while ([...this.players.values()].some(x => x.name === unique)) unique = `${name} ${i++}`;
      p = this.newPlayer(unique); this.players.set(p.id, p);
    }
    const old = this.conns.get(p.id); if (old && old !== ws) { try { old.close(); } catch {} }
    p.connected = true; this.conns.set(p.id, ws); ws.playerId = p.id; ws.role = 'learner';
    this.send(ws, { t: 'WELCOME', token: p.token, role: 'learner', name: p.name });
    this.push(); this.save();
  }
  disconnect(ws) {
    if (ws.playerId && this.conns.get(ws.playerId) === ws) { this.conns.delete(ws.playerId); const p = this.players.get(ws.playerId); if (p) p.connected = false; this.push(); }
  }
  adminLogin(ws, pass) {
    if (pass !== this.env.adminPass) return this.send(ws, { t: 'ERROR', msg: 'Wrong teacher passcode.' });
    ws.role = 'admin'; this.send(ws, { t: 'WELCOME', role: 'admin' }); this.push();
  }

  // ---------- learner actions ----------
  handle(ws, m) {
    if (m.t === 'JOIN') return this.join(ws, m);
    if (m.t === 'ADMIN_LOGIN') return this.adminLogin(ws, m.pass);
    if (ws.role === 'admin' && m.t.startsWith('A_')) return this.admin(ws, m);
    const p = this.players.get(ws.playerId); if (!p) return;
    const play = this.room.phase === 'play' && !p.skip;
    const rd = this.roundData();
    switch (m.t) {
      case 'DECIDE': {
        if (!play || !rd.decision.options.some(o => o.id === m.option)) return;
        p.decided = m.option; p.ready = false; this.fx(p, 'click'); break; }
      case 'BUILD': return play && this.build(p, m);
      case 'MIGRATE': return play && this.migrate(p, m);
      case 'TALK': {
        if (!play) return; const ch = rd.characters.find(c => c.id === m.char); const choice = ch && ch.choices[m.choice];
        if (!choice || p.talked[ch.id] !== undefined) return;
        p.talked[ch.id] = m.choice; this.adjust(p, choice);
        this.addLog(p, `Spoke with ${ch.name}: ${choice.stance}.`); this.fx(p, choice.ssp >= 0 ? 'good' : 'bad', `${ch.name}: ${choice.stance}`); break; }
      case 'READ_GAZETTE': {
        if (this.room.phase !== 'play' || p.gazetteRead) return; p.gazetteRead = true; this.adjust(p, { hip: this.rules.gazetteHip });
        this.addLog(p, `Read the Gazette (+${this.rules.gazetteHip} HIP).`); break; }
      case 'INSIGHT_START': {
        if (!play || p.insightDone) return;
        if (!p.insight) { const order = rd.insight.options.map((_, i) => i).sort(() => Math.random() - 0.5); p.insight = { order, started: now() }; }
        this.send(ws, { t: 'INSIGHT_Q', q: rd.insight.q, options: p.insight.order.map(i => rd.insight.options[i]), remaining: Math.max(0, this.rules.insightSlowSec * 1000 - (now() - p.insight.started)) }); return; }
      case 'INSIGHT_ANSWER': {
        if (!play || p.insightDone || !p.insight) return;
        const secs = (now() - p.insight.started) / 1000; const correct = p.insight.order[m.idx] === rd.insight.correct;
        const hip = R.insightHip(correct, secs, this.rules); p.insightDone = true; this.adjust(p, { hip });
        this.addLog(p, `Insight check ${correct ? 'correct' : 'missed'} (+${hip} HIP).`);
        this.send(ws, { t: 'INSIGHT_R', correct, hip, explain: rd.insight.explain, seconds: Math.round(secs) }); this.fx(p, correct ? 'good' : 'bad'); break; }
      case 'BUY_OVERLAY': {
        const o = this.c.overlays.find(x => x.id === m.id); if (!o || p.overlays.includes(o.id) || p.hip < o.cost) return;
        p.hip -= o.cost; p.overlays.push(o.id); this.addLog(p, `Unlocked overlay: ${o.name}.`); this.fx(p, 'page', `Unlocked: ${o.name}`); break; }
      case 'BID': {
        const a = this.room.auction; if (!a || !a.active) return; const amt = Math.floor(Number(m.amount));
        if (!(amt >= 0) || amt > p.cp) return this.fx(p, 'bad', 'You cannot bid more Capital than you have.');
        a.bids[p.id] = { amt, at: now() }; p.bid = amt; this.fx(p, 'coin', `Bid of ${amt} CP placed.`); break; }
      case 'READY': {
        if (!play) return; p.ready = !p.ready; this.fx(p, 'click'); break; }
      default: return;
    }
    this.push(); this.save();
  }
  build(p, m) {
    const b = this.c.buildings[this.room.act].find(x => x.id === m.id); const h = p.hexes[m.hex]; const mh = this.c.maps[this.room.act].hexes.find(x => x.id === m.hex);
    if (!b || !h || !mh || p.actionsLeft <= 0 || !b.valid.includes(mh.terrain) || h.built.includes(b.id)) return;
    if (p.cp < b.cost) return this.fx(p, 'bad', `You need ${b.cost} CP to build that.`);
    p.cp -= b.cost; this.adjust(p, { ssp: b.ssp, coh: b.coh, hip: b.hip }); h.cap += b.cap; h.buildings.push(b.name); h.built.push(b.id); p.built.push(b.id); p.actionsLeft--;
    this.addLog(p, `Built ${b.name} in ${mh.name}.`); this.fx(p, 'build', `Built ${b.name}`); this.push(); this.save();
  }
  migrate(p, m) {
    const from = p.hexes[m.from], to = p.hexes[m.to]; if (!from || !to || m.from === m.to || from.pop <= 1 || p.actionsLeft <= 0) return;
    const g = this.rules.migration; from.pop--; to.pop++; p.actionsLeft--;
    if (to.pop > to.cap) { this.adjust(p, { ssp: g.crowdSsp, hip: g.okHip }); this.addLog(p, `Migration overcrowded a hex (${g.crowdSsp} SSP).`); this.fx(p, 'alarm', 'Overcrowding! Build housing to prevent disease.', 'warn'); }
    else { this.adjust(p, { cp: g.okCp, hip: g.okHip }); this.addLog(p, `Migrated workers (+${g.okCp} CP).`); this.fx(p, 'coin'); }
    this.push(); this.save();
  }

  // ---------- teacher actions ----------
  admin(ws, m) {
    const ph = this.room.phase;
    switch (m.t) {
      case 'A_NEXT': this.next(); break;
      case 'A_RESOLVE': if (ph === 'play') this.resolveRound(); break;
      case 'A_AUCTION': this.startAuction(); break;
      case 'A_EVENT': this.broadcastEvent(m.id); break;
      case 'A_SET': { const s = this.room.settings; if (m.roundSeconds !== undefined) s.roundSeconds = Math.max(0, +m.roundSeconds || 0); if (m.gateMin !== undefined) s.gateMin = Math.max(0, +m.gateMin || 0); if (m.autoResolve !== undefined) s.autoResolve = !!m.autoResolve;
        if (ph === 'play' && m.roundSeconds !== undefined) this.room.deadline = s.roundSeconds ? now() + s.roundSeconds * 1000 : 0; break; }
      case 'A_RELOAD': try { this.reload(require('./content').load()); this.send(ws, { t: 'FX', msg: 'Content reloaded from /data.', kind: 'info' }); } catch (e) { this.send(ws, { t: 'ERROR', msg: e.message }); } break;
      case 'A_RESET': this.resetGame(!!m.clearPlayers); break;
      case 'A_DISMISS_BANNER': this.room.banner = null; break;
      case 'A_KICK': { const x = this.players.get(m.id); if (x) { const c = this.conns.get(x.id); if (c) c.close(); this.players.delete(x.id); } break; }
    }
    this.push(); this.save();
  }
  startRound(n) {
    const rd = this.roundData(n); const prevAct = this.room.act;
    this.room.round = n; this.room.act = rd.act; this.room.phase = 'play'; this.room.auction = null;
    this.room.deadline = this.room.settings.roundSeconds ? now() + this.room.settings.roundSeconds * 1000 : 0;
    this.players.forEach(p => {
      if (rd.act !== prevAct || !Object.keys(p.hexes).length || (n === 6 && p.hexes.glasgow)) p.hexes = this.initHexes(rd.act);
      this.resetRoundFields(p);
      if (n === this.cfg.gate.crisisSkipRound && p.crisis) { p.skip = true; p.ready = true; this.addLog(p, 'Domestic unrest: this round is spent restoring order.'); } else p.skip = false;
    });
  }
  next() {
    const ph = this.room.phase, n = this.room.round, g = this.cfg.gate;
    if (ph === 'lobby') return this.startRound(1);
    if (ph === 'review') {
      if (n === g.afterRound) return this.runGate();
      if (n >= this.c.rounds.length) return this.finish();
      return this.startRound(n + 1);
    }
    if (ph === 'gate') return this.startRound(n + 1);
    if (ph === 'final') return this.resetGame(false);
  }
  resolveRound() {
    const rd = this.roundData(); const d = rd.decision;
    if (this.room.auction && this.room.auction.active) this.endAuction();
    this.players.forEach(p => {
      if (p.skip) { p.lastResult = { title: 'Rest round', notes: ['Domestic unrest: the mills were closed for repairs and reform.'], dCp: 0, dSsp: 0, passive: 0, streak: p.streak }; return; }
      const opt = d.options.find(o => o.id === p.decided) || Object.assign({ id: 'T', text: 'No decision made in time.', cp: d.timeout.cp, ssp: d.timeout.ssp, E: 0 }, {});
      const res = R.resolveDecision(p, opt, this.cfg, this.c.advisors);
      p.streak = res.streak; p.ssp = R.clamp(p.ssp + res.dSsp, 0, 100); p.cp = Math.max(0, p.cp + res.dCp);
      const passive = R.passiveIncome(p, this.c.buildings, this.cfg); p.cp += passive;
      let unlocked = null;
      if (opt.unlock && !p.advisors.includes(opt.unlock.advisor) && p.ssp >= (opt.unlock.minSsp || 0) && p.cp >= (opt.unlock.minCp || 0)) { p.advisors.push(opt.unlock.advisor); unlocked = this.c.advisors.find(a => a.id === opt.unlock.advisor); }
      p.lastResult = { title: opt.text, id: opt.id, dCp: res.dCp, dSsp: res.dSsp, passive, streak: res.streak, notes: res.notes, advisor: unlocked && unlocked.name };
      this.addLog(p, `Round ${rd.round}: ${res.dCp >= 0 ? '+' : ''}${res.dCp} CP, ${res.dSsp >= 0 ? '+' : ''}${res.dSsp} SSP${unlocked ? `, advisor ${unlocked.name}` : ''}.`);
      this.fx(p, res.dSsp < 0 ? 'bad' : 'good');
    });
    this.room.phase = 'review'; this.room.deadline = 0;
  }
  runGate() {
    const g = this.cfg.gate;
    this.players.forEach(p => {
      const t = this.total(p);
      if (p.ssp < g.minSsp) { p.crisis = true; this.adjust(p, { ssp: g.crisisSspBonus }); p.gateResult = { kind: 'crisis', total: t, text: `Strikes freeze overseas investment. Round ${g.crisisSkipRound} is spent restoring order (+${g.crisisSspBonus} SSP).` }; }
      else if (t >= this.room.settings.gateMin) { p.cp += g.bonusCp; p.gateResult = { kind: 'qualified', total: t, text: `Full imperial expansion! +${g.bonusCp} CP of British investment capital.` }; }
      else p.gateResult = { kind: 'small', total: t, text: 'You enter Southern Africa as a small digger or settler with no bonus capital. Use Insight and smart alliances to catch up.' };
    });
    this.room.phase = 'gate';
  }
  finish() {
    this.players.forEach(p => { const a = R.hasEffect(p, this.c.advisors, 'endBonusCp'); if (a) { p.cp += a.effect.value; this.addLog(p, `${a.name}: +${a.effect.value} CP monopoly bonus.`); } });
    const list = [...this.players.values()]; this.room.final = R.badges(list, this.rules); this.room.phase = 'final';
  }
  resetGame(clearPlayers) {
    const keep = [...this.players.values()]; this.room = Object.assign(this.freshRoom(), { settings: this.room.settings });
    if (clearPlayers) this.players.clear(); else keep.forEach(p => { const n = this.newPlayer(p.name); Object.assign(n, { id: p.id, token: p.token, connected: p.connected }); this.players.set(p.id, n); });
  }

  // ---------- auction ----------
  startAuction() {
    const rd = this.roundData(); if (this.room.phase !== 'play' || !rd || !rd.auction || (this.room.auction && this.room.auction.active)) return;
    this.room.auction = { active: true, endsAt: now() + this.cfg.auction.seconds * 1000, bids: {}, result: null };
    this.players.forEach(p => { p.bid = null; });
  }
  endAuction() {
    const a = this.room.auction, rd = this.roundData(); a.active = false;
    const entries = Object.entries(a.bids).map(([id, b]) => { const p = this.players.get(id); const boost = p && R.hasEffect(p, this.c.advisors, 'bidBoost'); return { id, p, amt: b.amt, at: b.at, power: b.amt * (1 + (boost ? boost.effect.value : 0)) }; })
      .filter(e => e.p && e.amt <= e.p.cp && e.amt > 0).sort((x, y) => y.power - x.power || x.at - y.at);
    if (!entries.length) { a.result = { winner: null, text: 'No valid bids. The claims were left unsold.' }; return; }
    const w = entries[0]; w.p.cp -= w.amt; w.p.cp += rd.auction.prizeValue;
    this.addLog(w.p, `Won the auction: paid ${w.amt}, claim worth ${rd.auction.prizeValue}.`);
    a.result = { winner: w.p.name, price: w.amt, value: rd.auction.prizeValue, text: `${w.p.name} won with a bid of ${w.amt} CP.` };
    this.players.forEach(p => { const c = this.conns.get(p.id); if (c) this.send(c, { t: 'FX', cue: p === w.p ? 'fanfare' : 'bell', msg: a.result.text, kind: 'info' }); });
  }
  broadcastEvent(id) {
    const ev = this.c.events.find(e => e.id === id) || (() => { const pool = this.c.events.filter(e => e.act === this.room.act); return pool[Math.floor(Math.random() * pool.length)]; })(); if (!ev) return;
    this.players.forEach(p => { this.adjust(p, ev); this.addLog(p, `${ev.title}.`); });
    this.room.banner = { cat: ev.cat, title: ev.title, desc: ev.desc, cp: ev.cp, ssp: ev.ssp, at: now() };
    this.conns.forEach(ws => this.send(ws, { t: 'FX', cue: ev.cp + ev.ssp >= 0 ? 'good' : 'alarm' }));
  }

  // ---------- loop, snapshots, persistence ----------
  tick() {
    const r = this.room;
    if (r.auction && r.auction.active && now() >= r.auction.endsAt) { this.endAuction(); this.push(); this.save(); }
    if (r.phase === 'play') {
      const live = [...this.players.values()].filter(p => p.connected && !p.skip);
      const allReady = live.length > 0 && live.every(p => p.ready);
      if (r.settings.autoResolve && ((r.deadline && now() >= r.deadline) || allReady) && !(r.auction && r.auction.active)) { this.resolveRound(); this.push(); this.save(); }
    }
  }
  board() {
    return [...this.players.values()].map(p => ({ id: p.id, name: p.name, cp: p.cp, ssp: p.ssp, hip: p.hip, coh: p.coh, total: this.total(p), connected: p.connected })).sort((a, b) => b.total - a.total);
  }
  auctionView(p) {
    const a = this.room.auction, rd = this.roundData(); if (!a) return null;
    const v = { active: a.active, endsAt: a.endsAt, result: a.result, title: rd.auction && rd.auction.title, text: rd.auction && rd.auction.prizeText };
    if (p && p.overlays.includes('routes') && rd.auction) v.value = rd.auction.prizeValue; return v;
  }
  snapshot(p) {
    const r = this.room;
    const me = { id: p.id, name: p.name, cp: p.cp, ssp: p.ssp, hip: p.hip, coh: p.coh, total: this.total(p), streak: p.streak, advisors: p.advisors, overlays: p.overlays, actionsLeft: p.actionsLeft,
      decided: p.decided, talked: p.talked, gazetteRead: p.gazetteRead, insightDone: p.insightDone, bid: p.bid, ready: p.ready, skip: p.skip, crisis: p.crisis, lastResult: p.lastResult, gateResult: p.gateResult, hexes: p.hexes, log: p.log };
    return { me, phase: r.phase, round: r.round, act: r.act, deadline: r.deadline, serverNow: now(), banner: r.banner, auction: this.auctionView(p), board: this.board(), final: r.final, pin: r.pin, gateMin: r.settings.gateMin };
  }
  hostSnapshot() {
    const r = this.room; const agg = {};
    this.players.forEach(p => Object.entries(p.hexes).forEach(([id, h]) => { const a = agg[id] || (agg[id] = { built: 0, pop: 0 }); a.built += h.built.length; a.pop += h.pop; }));
    const players = [...this.players.values()].map(p => ({ id: p.id, name: p.name, connected: p.connected, cp: p.cp, ssp: p.ssp, hip: p.hip, coh: p.coh, total: this.total(p), streak: p.streak, decided: !!p.decided, ready: p.ready, skip: p.skip, insightDone: p.insightDone, advisors: p.advisors, gate: p.gateResult && p.gateResult.kind })).sort((a, b) => b.total - a.total);
    return { host: true, phase: r.phase, round: r.round, act: r.act, deadline: r.deadline, serverNow: now(), banner: r.banner, auction: this.auctionView(null) && Object.assign(this.auctionView(null), { value: (this.roundData() && this.roundData().auction || {}).prizeValue, bids: r.auction ? Object.keys(r.auction.bids).length : 0 }), players, agg, final: r.final, pin: r.pin, settings: r.settings };
  }
  send(ws, o) { if (ws.readyState === 1) ws.send(JSON.stringify(o)); }
  push() {
    if (this.pushTimer) return;
    this.pushTimer = setTimeout(() => {
      this.pushTimer = null; let host = null;
      this.conns.forEach((ws, id) => { const p = this.players.get(id); if (p) this.send(ws, { t: 'STATE', s: this.snapshot(p) }); });
      this.adminSockets && this.adminSockets().forEach(ws => this.send(ws, { t: 'STATE', s: host || (host = this.hostSnapshot()) }));
    }, 120);
  }
  save() { store.save({ room: this.room, players: [...this.players.values()] }, (this.cfg.server.autosaveSeconds || 2) * 1000); }
}
module.exports = { Game };
