// WebSocket wrapper: automatic reconnect, simple on/send API.
export class Net {
  constructor() { this.h = {}; this.connect(); }
  connect() {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    this.ws = new WebSocket(`${proto}://${location.host}/ws`);
    this.ws.onopen = () => { this.open = true; this.emit('open'); };
    this.ws.onmessage = e => { try { const m = JSON.parse(e.data); this.emit(m.t, m); } catch {} };
    this.ws.onclose = () => { this.open = false; this.emit('close'); setTimeout(() => this.connect(), 1500); };
  }
  on(t, f) { (this.h[t] = this.h[t] || []).push(f); return this; }
  emit(t, m) { (this.h[t] || []).forEach(f => f(m)); }
  send(o) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); }
}
