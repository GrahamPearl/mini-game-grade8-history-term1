// Procedural sound: every cue is defined in data/audio.json. Add "file":"x.mp3" to a cue to use a recording instead.
let ctx = null, cfg = { cues: {}, ambient: {} }, muted = localStorage.getItem('ssc_mute') === '1', amb = null, ambAct = null;
const files = {};
export const audio = {
  init(audioCfg) { cfg = audioCfg; },
  get muted() { return muted; },
  unlock() { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } if (ctx && ctx.state === 'suspended') ctx.resume(); },
  mute(m) { muted = m; localStorage.setItem('ssc_mute', m ? '1' : '0'); if (m) this.stopAmbient(); else if (ambAct) this.ambient(ambAct); },
  play(name) {
    if (muted) return; this.unlock(); const c = cfg.cues[name]; if (!c) return;
    if (c.file) { const a = files[c.file] || (files[c.file] = new Audio('/assets/audio/' + c.file)); a.currentTime = 0; a.volume = c.vol || 0.5; a.play().catch(() => {}); return; }
    if (!ctx) return; const t0 = ctx.currentTime;
    (c.notes || []).forEach(n => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = c.wave || 'sine'; o.frequency.value = n.f;
      const s = t0 + (n.t || 0); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(c.vol || 0.1, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + n.d);
      o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + n.d + 0.05); });
  },
  ambient(act) {
    ambAct = act; if (muted) return; this.unlock(); if (!ctx) return; this.stopAmbient(false);
    const a = cfg.ambient['act' + act]; if (!a) return;
    const master = ctx.createGain(); master.gain.value = a.vol || 0.04; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = a.cutoff || 300;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = a.pulseHz || 1; lg.gain.value = (a.vol || 0.04) * 0.5; lfo.connect(lg).connect(master.gain);
    const oscs = a.freqs.map(f => { const o = ctx.createOscillator(); o.type = a.wave || 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); return o; });
    lp.connect(master).connect(ctx.destination); lfo.start(); amb = { oscs, lfo, master };
  },
  stopAmbient(clear = true) { if (amb) { amb.oscs.forEach(o => { try { o.stop(); } catch {} }); try { amb.lfo.stop(); } catch {} amb = null; } if (clear) ambAct = null; },
};
