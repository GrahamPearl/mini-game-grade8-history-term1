// Pure scoring maths. No network, no state: easy to read and test.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hasEffect = (p, advisors, type) => p.advisors.map(id => advisors.find(a => a.id === id)).filter(Boolean).find(a => a.effect.type === type);

function total(p, r) { return p.cp + r.sspWeight * p.ssp + r.hipWeight * p.hip + r.cohWeight * p.coh; }

function exploit(opt, r) { return opt.E !== undefined ? opt.E : (opt.ssp <= r.exploitThreshold ? 1 : 0); }

// Round decision: streak, diminishing returns, unrest penalty, advisor and overlay effects.
function resolveDecision(p, opt, cfg, advisors) {
  const r = cfg.rules, notes = [];
  const E = exploit(opt, r);
  const streak = E ? p.streak + 1 : Math.max(0, p.streak - 1);
  let dSsp = opt.ssp;
  if (streak >= 2) {
    let extra = (r.streakMultiplier * opt.ssp - r.streakSlope * (streak - 1)) - opt.ssp;
    if (hasEffect(p, advisors, 'halveUnrest') && streak === 2) { extra /= 2; notes.push('Early Trade Unionist halved the unrest penalty.'); }
    dSsp += extra;
    notes.push(`Repeated choices of the same kind (streak ${streak}) caused extra unrest.`);
  }
  const owen = hasEffect(p, advisors, 'reformSsp');
  if (!E && owen) { dSsp += owen.effect.value; notes.push(`${owen.name}: +${owen.effect.value} SSP.`); }
  let dCpExtra = 0;
  if (opt.trigger && p.ssp < opt.trigger.sspBelow) { dSsp += opt.trigger.ssp || 0; dCpExtra += opt.trigger.cp || 0; notes.push(opt.trigger.msg); }
  dSsp = Math.round(dSsp);
  const sspNew = clamp(p.ssp + dSsp, 0, 100);
  const m = (sspNew < r.unrestBelow && opt.cp > 0) ? r.unrestMultiplier : 1;
  if (m < 1) notes.push('Unrest slowed the mills: capital gains cut by 25%.');
  let dCp = Math.round(opt.cp * m) + dCpExtra;
  if (p.overlays.includes('rail') && (opt.tags || []).includes('transport')) { dCp += r.railBonus; notes.push(`Railway overlay: +${r.railBonus} CP.`); }
  return { E, streak, dSsp: sspNew - p.ssp, dCp, notes };
}

function passiveIncome(p, buildings, cfg) {
  const all = [...buildings[1], ...buildings[2]];
  return p.built.reduce((s, id) => { const b = all.find(x => x.id === id); return s + (b ? Math.round(b.cp * cfg.rules.passiveShare) : 0); }, 0);
}

function insightHip(correct, seconds, r) {
  if (!correct || seconds > r.insightSlowSec) return 0;
  return seconds <= r.insightFastSec ? r.insightFastHip : r.insightSlowHip;
}

function badges(players, r) {
  const best = (arr, f) => arr.slice().sort((a, b) => f(b) - f(a))[0];
  if (!players.length) return {};
  const calm = players.filter(p => !p.crisis);
  return {
    balanced: (best(calm.length ? calm : players, p => total(p, r)) || {}).name,
    titan: best(players, p => p.cp).name,
    reformer: best(players, p => p.ssp).name,
    historian: best(players, p => p.hip).name,
  };
}

module.exports = { clamp, total, exploit, resolveDecision, passiveIncome, insightHip, badges, hasEffect };
