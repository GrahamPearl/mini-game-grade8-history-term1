// Teacher / projector screen. Same server, admin role. All numbers come from the server.
import { Net } from './net.js';
import { audio } from './audio.js';
import { mapSvg, legend } from './map.js';
import { $, esc, on, toast, clock, showModal, hideModal, currentModal } from './ui.js';

const net = new Net();
let C = null, S = null, offset = 0, lastFinal = false, lastAuctionDone = null, settingsLoaded = false;
fetch('/api/content').then(r => r.json()).then(c => { C = c; audio.init(c.audio); const s = $('#ev-sel'); s.innerHTML = c.events.map(e => `<option value="${e.id}">Act ${e.act} · ${esc(e.cat)}: ${esc(e.title)}</option>`).join(''); if (S) render(); });
fetch('/api/info').then(r => r.json()).then(i => { $('#h-url').textContent = i.urls[0].replace('http://', ''); $('#h-pin').textContent = i.pin; });
document.addEventListener('pointerdown', () => audio.unlock(), { once: true });

const login = () => net.send({ t: 'ADMIN_LOGIN', pass: sessionStorage.getItem('ssc_admin') || $('#pass').value });
net.on('open', () => { if (sessionStorage.getItem('ssc_admin')) login(); });
on('login', () => { sessionStorage.setItem('ssc_admin', $('#pass').value); login(); });
net.on('WELCOME', m => { if (m.role === 'admin') $('#login').classList.add('hidden'); });
net.on('ERROR', m => { sessionStorage.removeItem('ssc_admin'); $('#login').classList.remove('hidden'); $('#login-err').textContent = m.msg; toast(m.msg); });
net.on('FX', m => { if (m.msg) toast(m.msg); });
net.on('STATE', m => { if (!m.s.host) return; S = m.s; offset = S.serverNow - Date.now(); render(); });

const send = o => net.send(o);
on('sound', () => { audio.mute(!audio.muted); $('#b-sound').textContent = audio.muted ? 'Sound off' : 'Sound on'; });
on('next', () => send({ t: 'A_NEXT' }));
on('resolve', () => send({ t: 'A_RESOLVE' }));
on('auction', () => send({ t: 'A_AUCTION' }));
on('event', () => send({ t: 'A_EVENT', id: $('#ev-sel').value }));
on('randevent', () => send({ t: 'A_EVENT' }));
on('dismiss', () => send({ t: 'A_DISMISS_BANNER' }));
on('reload', () => send({ t: 'A_RELOAD' }));
on('reset', () => { if (confirm('Remove all players and restart the game?')) send({ t: 'A_RESET', clearPlayers: true }); });
on('saveset', () => send({ t: 'A_SET', roundSeconds: $('#set-sec').value, gateMin: $('#set-gate').value, autoResolve: $('#set-auto').checked }));

function render() {
  if (!C || !S) return;
  const r = S.round ? C.rounds[S.round - 1] : null, st = S.settings;
  if (!settingsLoaded) { settingsLoaded = true; $('#set-sec').value = st.roundSeconds; $('#set-gate').value = st.gateMin; $('#set-auto').checked = st.autoResolve; }
  $('#h-pin').textContent = S.pin; $('#h-round').textContent = S.round ? `${S.round}/10` : '–';
  $('#h-act').textContent = S.round >= 6 ? 'Act II · Southern Africa from 1860' : 'Act I · Industrial Revolution in Britain';
  $('#h-era').textContent = r ? r.era : '–'; $('#h-title').textContent = r ? `Round ${r.round}: ${r.title}` : 'Lobby: waiting for learners to join';
  $('#h-layer').textContent = r ? r.mapLayer.replace(/_/g, ' ').toLowerCase() : '';
  const on_ = S.players.filter(p => p.connected).length; $('#h-count').textContent = `${on_} online · ${S.players.length} joined`;
  const b = S.banner; $('#banner').classList.toggle('hidden', !b); if (b) $('#banner').innerHTML = `<span class="pill">${esc(b.cat)}</span><b>${esc(b.title)}</b><span>${esc(b.desc)}</span><button class="tbtn" data-do="dismiss">Dismiss</button>`;
  const map = C.maps[S.round ? S.act : 1]; $('#map-title').textContent = map.title;
  $('#map').innerHTML = mapSvg(map, { agg: S.agg, highlight: r ? r.highlight : [] }); $('#legend').innerHTML = legend(map);
  controls(r);
  $('#rows').innerHTML = S.players.map((p, i) => `<tr><td class="num">${i + 1}</td><td><b>${esc(p.name)}</b>${p.advisors.length ? ` <span class="pill">${p.advisors.length} advisor${p.advisors.length > 1 ? 's' : ''}</span>` : ''}</td><td class="r num">${p.cp}</td><td class="r num ${p.ssp < 25 ? 'neg' : ''}">${p.ssp}</td><td class="r num">${p.hip}</td><td class="r num">${p.coh}</td><td class="r num"><b>${p.total}</b></td>
    <td>${!p.connected ? '<span class="pill bad">offline</span>' : p.skip ? '<span class="pill">resting</span>' : S.phase === 'play' ? (p.ready ? '<span class="pill good">finished</span>' : p.decided ? '<span class="pill">decided</span>' : '<span class="pill">thinking</span>') : p.gate && S.phase === 'gate' ? `<span class="pill">${p.gate}</span>` : '<span class="pill good">online</span>'}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">No learners yet. Share the address and PIN above.</td></tr>';
  const a = S.auction; $('#auction-note').textContent = a ? (a.active ? `Auction running: ${a.bids} bid(s) received.` : a.result ? a.result.text : '') : '';
  if (S.phase === 'final' && !lastFinal) { lastFinal = true; audio.play('fanfare'); finalModal(); } if (S.phase !== 'final') { lastFinal = false; hideModal('final'); }
  if (a && a.result && a.result !== lastAuctionDone) { lastAuctionDone = a.result; audio.play('bell'); }
  const ac = S.round >= 6 ? 2 : 1; if (ac !== window.__act) { window.__act = ac; audio.ambient(ac); }
}
function controls(r) {
  const ph = S.phase, n = S.round, el = $('#controls');
  const nextLabel = ph === 'lobby' ? 'Start round 1' : ph === 'review' ? (n === 5 ? 'Run the Act II gate' : n >= 10 ? 'Show final results' : `Start round ${n + 1}`) : ph === 'gate' ? 'Enter Southern Africa (round 6)' : 'New game (keep players)';
  const hasAuc = r && r.auction && ph === 'play', aucOn = S.auction && S.auction.active;
  el.innerHTML = (ph === 'play' ? `<button class="btn" data-do="resolve">Resolve round now</button>` : `<button class="tbtn main" data-do="next">${nextLabel}</button>`) +
    (hasAuc ? `<button class="btn alt" data-do="auction" ${aucOn || (S.auction && S.auction.result) ? 'disabled' : ''}>Start 30-second auction</button>` : '') +
    (ph === 'play' ? `<span class="pill">${S.players.filter(p => p.ready && !p.skip).length} finished</span>` : '');
  const t = $('#h-timer'); const tick = () => { if (S.deadline && S.phase === 'play') { const l = S.deadline - (Date.now() + offset); t.textContent = clock(l); t.classList.toggle('low', l < 30000); } else { t.textContent = '--:--'; } }; tick(); window.__tick = tick;
}
setInterval(() => window.__tick && window.__tick(), 500);
function finalModal() {
  const f = S.final || {}, top = S.players.slice(0, 8);
  showModal('final', 'Social legacy: final results', `<div class="cards4">${[['The Balanced Empire', 'Highest total, no general strike', f.balanced], ['The Industrial & Diamond Titan', 'Most Capital', f.titan], ['The People\'s Reformer', 'Highest Stability', f.reformer], ['The Master Historian', 'Most Insight', f.historian]].map(b => `<div class="badge"><b>${b[0]}</b><div class="muted">${b[1]}</div><div style="font-size:18px;font-weight:700">${esc(b[2] || '–')}</div></div>`).join('')}</div>
    <h4 style="margin-top:12px">Discussion: how did industrial capital connect Manchester's mills to Kimberley's Big Hole?</h4>${top.map((p, i) => `<div class="rank"><span>#${i + 1} ${esc(p.name)}</span><span class="num">${p.total}</span></div>`).join('')}`, `<button class="btn" data-do="closemodal">Close</button>`, { wide: true });
}
