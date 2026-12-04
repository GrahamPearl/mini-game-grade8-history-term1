// Learner screen. Reads content from /api/content, state from the server, and sends intentions back.
import { Net } from './net.js';
import { audio } from './audio.js';
import { mapSvg, legend } from './map.js';
import { $, esc, sign, cls, portrait, clock, on, toast, showModal, hideModal, currentModal } from './ui.js';

const net = new Net();
let C = null, S = null, offset = 0, sel = null, mig = null, charIdx = 0, viewOverride = null, dismissed = null, lastBannerAt = 0, lastAct = 0, joined = false, joinError = '';
const store = { get token() { return localStorage.getItem('ssc_token'); }, set token(v) { localStorage.setItem('ssc_token', v); }, get name() { return localStorage.getItem('ssc_name') || ''; }, set name(v) { localStorage.setItem('ssc_name', v); }, get pin() { return localStorage.getItem('ssc_pin') || ''; }, set pin(v) { localStorage.setItem('ssc_pin', v); } };
const rd = () => (C && S && S.round ? C.rounds[S.round - 1] : null);
const dl = (cp, ssp) => `<span class="${cls(cp)}">CP ${sign(cp)}</span> <span class="${cls(ssp)}">SSP ${sign(ssp)}</span>`;

fetch('/api/content').then(r => r.json()).then(c => { C = c; audio.init(c.audio); if (S) render(); });
document.addEventListener('pointerdown', () => audio.unlock(), { once: true });

net.on('open', () => { if (store.token || (store.name && store.pin)) net.send({ t: 'JOIN', token: store.token, name: store.name, pin: store.pin }); else joinForm(); });
net.on('WELCOME', m => { if (m.role !== 'learner') return; joined = true; store.token = m.token; store.name = m.name; hideModal('join'); });
net.on('ERROR', m => { joinError = m.msg; if (!joined) { localStorage.removeItem('ssc_token'); joinForm(true); } else toast(m.msg); });
net.on('STATE', m => { S = m.s; offset = S.serverNow - Date.now(); render(); });
net.on('FX', m => { if (m.cue) audio.play(m.cue); if (m.msg) toast(m.msg); });
net.on('INSIGHT_Q', m => insightModal(m));
net.on('INSIGHT_R', m => insightResult(m));

function joinForm(err) {
  showModal('join', 'Join the classroom game', `<label class="f" for="j-name">Your name or team name</label><input id="j-name" type="text" maxlength="24" value="${esc(store.name)}" autocomplete="off">
    <label class="f" for="j-pin">Room PIN (on the teacher screen)</label><input id="j-pin" type="text" inputmode="numeric" maxlength="6" value="${esc(store.pin)}">
    ${err ? `<p class="neg">${esc(joinError)}</p>` : ''}`, `<button class="btn" data-do="join">Join game</button>`, { force: !!err });
}
on('join', () => { store.name = $('#j-name').value.trim(); store.pin = $('#j-pin').value.trim(); net.send({ t: 'JOIN', name: store.name, pin: store.pin, token: null }); });
on('leave', () => { localStorage.removeItem('ssc_token'); location.reload(); });
on('sound', () => { audio.mute(!audio.muted); $('#b-sound').textContent = audio.muted ? 'Sound off' : 'Sound on'; audio.play('click'); });
on('togglemap', () => { viewOverride = viewAct() === 1 ? 2 : 1; sel = null; mig = null; render(); });
on('decide', d => { net.send({ t: 'DECIDE', option: d.id }); });
on('build', d => { net.send({ t: 'BUILD', hex: d.hex, id: d.id }); });
on('migrate', d => { mig = d.hex; render(); });
on('cancelmig', () => { mig = null; render(); });
on('char', d => { charIdx = +d.i; render(); });
on('talk', d => { net.send({ t: 'TALK', char: d.char, choice: +d.choice }); });
on('ready', () => net.send({ t: 'READY' }));
on('insight', () => net.send({ t: 'INSIGHT_START' }));
on('ians', d => net.send({ t: 'INSIGHT_ANSWER', idx: +d.i }));
on('buyoverlay', d => net.send({ t: 'BUY_OVERLAY', id: d.id }));
on('bid', () => net.send({ t: 'BID', amount: $('#bid-amt').value }));
on('gazette', () => { const r = rd(); if (!r) return; const g = r.gazette;
  showModal('gazette', g.masthead, `<div class="paper" style="padding:12px;border-radius:8px"><p class="num muted">${esc(g.date)}</p><h2 style="text-align:center">${esc(g.headline)}</h2><p style="text-align:center;font-style:italic">${esc(g.sub)}</p>
    <div class="cols">${g.articles.map(a => `<article><h4>${esc(a.title)}</h4><p>${esc(a.body)}</p></article>`).join('')}</div><div class="notice">${esc(g.notice)}</div></div>`, `<span class="muted">First read each round: +${C.config.rules.gazetteHip} Insight</span><button class="btn" data-do="closemodal">Fold the paper</button>`, { wide: true, force: true });
  audio.play('page'); net.send({ t: 'READ_GAZETTE' }); });
on('bio', d => { const ch = rd().characters.find(c => c.id === d.id);
  showModal('bio', 'Archival biography', `<div class="row" style="align-items:flex-start">${portrait(ch.portrait, true)}<div><span class="era">${esc(ch.era)}</span><h3 style="margin-top:4px">${esc(ch.name)}</h3><div>${esc(ch.role)}</div><div class="muted"><i>${esc(ch.culture)}</i></div></div></div>
    <h4 style="margin-top:12px">Background</h4><p>${esc(ch.bio)}</p><div class="notice" style="font-style:normal"><b>Why this matters (CAPS Grade 8):</b> ${esc(ch.significance)}</div>`, `<button class="btn" data-do="closemodal">Return to the game</button>`, { force: true }); });
on('overlays', () => { showModal('overlays', 'Map overlays (spend Insight)', C.overlays.map(o => { const own = S.me.overlays.includes(o.id); return `<div class="rank" style="align-items:center"><div><b>${esc(o.name)}</b><div class="muted">${esc(o.desc)}</div></div>${own ? '<span class="pill good">Unlocked</span>' : `<button class="btn" data-do="buyoverlay" data-id="${o.id}" ${S.me.hip < o.cost ? 'disabled' : ''}>${o.cost} HIP</button>`}</div>`; }).join(''), `<span class="muted">You have ${S.me.hip} Insight</span><button class="btn" data-do="closemodal">Close</button>`, { force: true }); });
on('advisors', () => { showModal('advisors', 'Advisor cards', C.advisors.map(a => `<div class="rank"><div><b>${esc(a.name)}</b> <span class="muted">${esc(a.title)}</span><div>${esc(a.desc)}</div></div>${S.me.advisors.includes(a.id) ? '<span class="pill good">Active</span>' : '<span class="pill">Locked</span>'}</div>`).join('') + '<p class="muted">Advisors unlock automatically when you make certain choices while meeting a score threshold.</p>', `<button class="btn" data-do="closemodal">Close</button>`, { force: true }); });

function insightModal(m) {
  showModal('insight', 'Historian\'s insight check', `<p><b>${esc(m.q)}</b></p><p class="muted">Answer within 15 seconds for the most Insight (<span id="ins-t" class="num"></span>s left).</p>${m.options.map((o, i) => `<button class="opt" data-do="ians" data-i="${i}">${'ABC'[i]}. ${esc(o)}</button>`).join('')}`, '', { force: true });
  const end = Date.now() + m.remaining; const iv = setInterval(() => { const e = $('#ins-t'); if (!e) return clearInterval(iv); e.textContent = Math.max(0, Math.ceil((end - Date.now()) / 1000)); }, 250);
}
function insightResult(m) {
  showModal('insight-r', m.correct ? 'Historically accurate!' : 'Historical clarification', `<p class="${m.correct ? 'pos' : 'neg'}"><b>${m.correct ? 'Correct' : 'Not quite'}</b> after ${m.seconds}s: +${m.hip} Insight.</p><p>${esc(m.explain)}</p>`, `<button class="btn" data-do="closemodal">Continue</button>`, { force: true });
}

const viewAct = () => viewOverride || (S && S.phase !== 'lobby' ? S.act : 1);
$('#map').addEventListener('click', e => { const g = e.target.closest('[data-hex]'); if (!g) return; const id = g.dataset.hex;
  if (mig) { if (id !== mig) net.send({ t: 'MIGRATE', from: mig, to: id }); mig = null; sel = id; return render(); } sel = id; audio.play('click'); render(); });
$('#map').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); });

function render() {
  if (!C || !S) return;
  const m = S.me, r = rd(), act = viewAct(), map = C.maps[act];
  if (S.phase !== 'lobby' && S.act !== lastAct) { lastAct = S.act; viewOverride = null; sel = null; audio.ambient(S.act); }
  $('#s-cp').textContent = m.cp; $('#s-ssp').textContent = m.ssp; $('#s-hip').textContent = m.hip; $('#s-coh').textContent = m.coh; $('#s-tot').textContent = m.total;
  $('#s-round').textContent = S.round ? `${S.round}/10` : '–'; $('#b-actions').textContent = m.actionsLeft;
  $('#act-line').textContent = S.act === 2 && S.round >= 6 ? 'Act II · Southern Africa from 1860' : 'Act I · Industrial Revolution in Britain';
  $('#b-era').textContent = r ? r.era : '–'; $('#b-title').textContent = r ? `Round ${r.round}: ${r.title}` : 'Waiting for the teacher to start…'; $('#b-layer').textContent = r ? r.mapLayer.replace(/_/g, ' ').toLowerCase() : '';
  const g = $('#b-gate'); g.className = 'pill'; g.textContent = S.round && S.round <= 5 ? `Act II gate after round 5: ${S.gateMin} pts and 25+ SSP` : S.round ? 'Act II: compete for your legacy' : '';
  const b = S.banner; if (b && b.at !== lastBannerAt) { lastBannerAt = b.at; } $('#banner').classList.toggle('hidden', !b);
  if (b) $('#banner').innerHTML = `<span class="pill">${esc(b.cat)}</span><b>${esc(b.title)}</b><span>${esc(b.desc)}</span><span class="num">CP ${sign(b.cp)} · SSP ${sign(b.ssp)}</span>`;
  const play = S.phase === 'play' && !m.skip;
  // map
  const sameAct = act === S.act && S.phase !== 'lobby'; const pickId = sel && map.hexes.some(h => h.id === sel) ? sel : (act === 1 ? 'manchester' : 'kimberley'); sel = pickId;
  $('#map').innerHTML = mapSvg(map, { state: sameAct ? m.hexes : null, selected: sel, from: mig, highlight: sameAct && r ? r.highlight : [] });
  $('#legend').innerHTML = legend(map); $('#map-title').textContent = map.title; $('#mig-banner').classList.toggle('hidden', !mig);
  $('#map-hint').textContent = sameAct ? 'Click a region to build or move workers.' : 'Preview only. Switch back to act on this map.';
  decisionCard(r, m, play); inspector(map, m, sameAct && play); voices(r, m, play);
  $('#b-gaz').disabled = !r || S.phase !== 'play'; $('#b-ins').disabled = !play || m.insightDone;
  $('#b-ready').textContent = m.ready ? 'Not finished yet' : 'I am finished this round'; $('#b-ready').disabled = !play; $('#ready-note').textContent = m.skip ? 'Resting this round' : m.ready ? 'Waiting for classmates…' : '';
  $('#board').innerHTML = S.board.slice(0, 6).map((p, i) => `<div class="rank ${p.id === m.id ? 'me' : ''}"><span>#${i + 1} ${esc(p.name)}${p.connected ? '' : ' (offline)'}</span><span class="num">${p.total}</span></div>`).join('');
  $('#log').innerHTML = m.log.map(l => `<div>• ${esc(l)}</div>`).join('') || '<div>Your decisions will be logged here.</div>';
  stateModals(r, m);
}

function decisionCard(r, m, play) {
  const el = $('#decision'); if (!r) { el.innerHTML = '<h3>Decision</h3><p class="muted">The teacher will start the first round.</p>'; return; }
  const d = r.decision, health = m.overlays.includes('health');
  el.innerHTML = `<h3>${esc(d.prompt)}</h3><p class="sub">${esc(r.context)}</p>${m.skip ? '<p class="pill bad">Domestic unrest: no decision this round.</p>' : ''}
    ${d.options.map(o => `<button class="opt ${m.decided === o.id ? 'picked' : ''}" data-do="decide" data-id="${o.id}" ${play ? '' : 'disabled'}><b>${o.id}.</b> ${esc(o.text)}<div class="d num">${dl(o.cp, o.ssp)}</div>${health && o.warn ? `<div class="warn">⚠ ${esc(o.warn)}</div>` : ''}</button>`).join('')}
    <p class="sub" style="margin-top:8px">Your choice counts when the round resolves. No choice: ${dl(d.timeout.cp, d.timeout.ssp)}. Unrest streak: <b class="num">${m.streak}</b></p>`;
}
function inspector(map, m, canAct) {
  const h = map.hexes.find(x => x.id === sel), s = m.hexes[sel] || { pop: h.pop, cap: h.cap, buildings: h.buildings, built: [] }, t = map.terrain[h.terrain];
  const bl = C.buildings[map.act].filter(b => b.valid.includes(h.terrain));
  $('#inspector').innerHTML = `<div class="row" style="justify-content:space-between"><div><span class="pill" style="background:${t.color};color:#fff">${esc(t.label)}</span><h3 style="margin-top:4px">${esc(h.name)}</h3></div><div class="num ${s.pop > s.cap ? 'neg' : ''}">${s.pop}/${s.cap} workers</div></div>
    <p class="sub">${esc(h.desc)}</p><div>${s.buildings.map(b => `<span class="pill good">${esc(b)}</span>`).join(' ')}</div>
    <div class="row" style="margin-top:8px;justify-content:space-between"><b>District actions</b>${mig ? '<button class="btn alt" data-do="cancelmig">Cancel move</button>' : `<button class="btn" data-do="migrate" data-hex="${h.id}" ${canAct && s.pop > 1 && m.actionsLeft > 0 ? '' : 'disabled'}>Move a worker</button>`}</div>
    <div class="build">${bl.map(b => { const done = s.built.includes(b.id); return `<button data-do="build" data-hex="${h.id}" data-id="${b.id}" ${canAct && !done && m.actionsLeft > 0 && m.cp >= b.cost ? '' : 'disabled'}><b>${done ? '✓ ' : ''}${esc(b.name)}</b> <span class="num">£${b.cost}</span><div class="muted">${esc(b.desc)}</div><div class="num"><span class="pos">+${Math.round(b.cp * C.config.rules.passiveShare)} CP/round</span> <span class="${cls(b.ssp)}">SSP ${sign(b.ssp)}</span>${b.coh ? ` <span class="${cls(b.coh)}">Coh ${sign(b.coh)}</span>` : ''}</div></button>`; }).join('') || '<span class="muted">Nothing can be built on this terrain.</span>'}</div>`;
}
function voices(r, m, play) {
  const el = $('#voices'); if (!r) { el.innerHTML = '<h3>Historical voices</h3>'; return; }
  if (charIdx >= r.characters.length) charIdx = 0; const ch = r.characters[charIdx], done = m.talked[ch.id] !== undefined;
  el.innerHTML = `<h3>Historical voices</h3><div class="tabs">${r.characters.map((c, i) => `<button class="${i === charIdx ? 'on' : ''}" data-do="char" data-i="${i}">${m.talked[c.id] !== undefined ? '✓ ' : ''}${esc(c.name)}</button>`).join('')}</div>
    <div class="row" style="align-items:flex-start"><button style="border:0;background:none;padding:0" data-do="bio" data-id="${ch.id}" aria-label="Read biography of ${esc(ch.name)}">${portrait(ch.portrait)}</button><div><b>${esc(ch.name)}</b> <span class="pill">${esc(ch.theme)}</span><div class="muted">${esc(ch.role)}</div><button class="btn alt" style="padding:2px 8px;margin-top:3px" data-do="bio" data-id="${ch.id}">Read profile</button></div></div>
    <p class="quote">“${esc(ch.quote)}”</p>${ch.choices.map((c, i) => `<button class="opt ${m.talked[ch.id] === i ? 'picked' : ''}" data-do="talk" data-char="${ch.id}" data-choice="${i}" ${play && !done ? '' : 'disabled'}>${esc(c.text)}<div class="d num">${dl(c.cp, c.ssp)}<span class="${cls(c.hip)}">HIP ${sign(c.hip)}</span></div></button>`).join('')}`;
}

function stateModals(r, m) {
  let key = null;
  if (S.phase === 'review') key = `review-${S.round}`; else if (S.phase === 'gate') key = 'gate'; else if (S.phase === 'final') key = 'final'; else if (S.auction && S.auction.active && S.phase === 'play') key = `auction-${S.round}`;
  const cur = currentModal();
  if (!key) { if (cur && /^(review|gate|final|auction)/.test(cur)) hideModal(cur); dismissed = null; return; }
  if (cur === key || dismissed === key) return; const mk = k => { dismissed = null; return { onClose: () => { dismissed = k; } }; };
  if (key.startsWith('review')) { const x = m.lastResult || { notes: [] }; audio.play('bell');
    showModal(key, `Round ${S.round} results`, `<p><b>${esc(x.title || '')}</b></p><div class="cards4"><div class="badge"><b class="num ${cls(x.dCp)}">${sign(x.dCp)}</b>Capital</div><div class="badge"><b class="num ${cls(x.dSsp)}">${sign(x.dSsp)}</b>Stability</div><div class="badge"><b class="num">${x.passive || 0}</b>Building income</div><div class="badge"><b class="num">${x.streak}</b>Unrest streak</div></div>
      ${(x.notes || []).map(n => `<p class="warn">• ${esc(n)}</p>`).join('')}${x.advisor ? `<div class="notice"><b>Advisor unlocked:</b> ${esc(x.advisor)}</div>` : ''}<p class="muted">Waiting for the teacher to start the next round.</p>`, `<button class="btn" data-do="closemodal">Back to the map</button>`, mk(key)); }
  else if (key === 'gate') { const g = m.gateResult || {}; audio.play(g.kind === 'qualified' ? 'fanfare' : 'alarm');
    showModal(key, 'Act I → Act II gate', `<div class="badge"><b>${g.kind === 'qualified' ? 'Full imperial expansion' : g.kind === 'crisis' ? 'Domestic unrest crisis' : 'Small digger or settler'}</b>Total score <span class="num">${g.total}</span></div><p>${esc(g.text)}</p><p class="muted">The class now sails to Southern Africa in 1860.</p>`, `<button class="btn" data-do="closemodal">Wait for the teacher</button>`, mk(key)); }
  else if (key === 'final') { const f = S.final || {}; audio.play('fanfare'); const rank = S.board.findIndex(p => p.id === m.id) + 1;
    showModal(key, 'Social legacy', `<div class="cards4">${[['The Balanced Empire', 'Highest total without a general strike', f.balanced], ['The Industrial & Diamond Titan', 'Most Capital', f.titan], ['The People\'s Reformer', 'Highest Stability', f.reformer], ['The Master Historian', 'Most Insight', f.historian]].map(b => `<div class="badge"><b>${b[0]}</b><div class="muted">${b[1]}</div><div><b style="font-size:15px">${esc(b[2] || '–')}</b></div></div>`).join('')}</div>
      <p>You finished <b>#${rank}</b> with <b class="num">${m.total}</b> points. Compare how Britain's factories, child labour and unions connect to Natal's indenture system, Griqualand West and the De Beers monopoly.</p>${S.board.slice(0, 8).map((p, i) => `<div class="rank ${p.id === m.id ? 'me' : ''}"><span>#${i + 1} ${esc(p.name)}</span><span class="num">${p.total}</span></div>`).join('')}`, `<button class="btn" data-do="closemodal">Close</button>`, Object.assign(mk(key), { wide: true })); }
  else { const a = S.auction; audio.play('bell');
    showModal(key, a.title || 'Auction', `<p>${esc(a.text || '')}</p><p>Time left: <b id="auc-t" class="num"></b>s. Sealed bid: the highest bid wins and pays that amount. ${a.value !== undefined ? `<b class="pos">Your overlay shows the claim is worth ${a.value} CP.</b>` : 'The true claim value is hidden. Unlock the route overlay to see it.'}</p>
      <label class="f" for="bid-amt">Your bid (you have ${m.cp} CP)</label><input id="bid-amt" type="number" min="0" max="${m.cp}" value="${m.bid ?? 0}"><p class="muted">You may change your bid until time runs out.</p>`, `<button class="btn" data-do="bid">Place bid</button>`, mk(key));
    clearInterval(window.__auc); window.__auc = setInterval(() => { const e = $('#auc-t'); if (!e || !S.auction) return clearInterval(window.__auc); const s = Math.max(0, Math.ceil((S.auction.endsAt - (Date.now() + offset)) / 1000)); e.textContent = s; if (s <= 5 && s > 0) audio.play('tick'); }, 500); }
}
setInterval(() => { if (!S) return; const t = $('#s-timer'); if (S.deadline && S.phase === 'play') { const left = S.deadline - (Date.now() + offset); t.textContent = clock(left); t.classList.toggle('low', left < 30000); } else { t.textContent = '--:--'; t.classList.remove('low'); } }, 250);
