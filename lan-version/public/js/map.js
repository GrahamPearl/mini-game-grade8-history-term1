// Draws a hex map from data/maps/*.json. Pure function: give it data + state, it returns SVG.
import { esc } from './ui.js';
const W = r => Math.sqrt(3) * r;
export const center = (map, col, row) => { const r = map.hexRadius, w = W(r) + 4; return { x: 95 + col * w + (row % 2 ? w / 2 : 0), y: 78 + row * (2 * r * 0.76) }; };
const pts = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 180 * (60 * i - 30); return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');

// opts: {state:{hexId:{pop,cap,buildings}}, selected, from(migration source), highlight:[ids], agg:{hexId:{built}}}
export function mapSvg(map, opts = {}) {
  const st = opts.state || {}, hl = opts.highlight || [];
  const flows = (map.flows || []).map(([a, b]) => { const A = map.hexes.find(h => h.id === a), B = map.hexes.find(h => h.id === b); if (!A || !B) return ''; const p = center(map, A.col, A.row), q = center(map, B.col, B.row); return `<line class="flow" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>`; }).join('');
  const hexes = map.hexes.map(h => {
    const c = center(map, h.col, h.row), t = map.terrain[h.terrain], s = st[h.id] || { pop: h.pop, cap: h.cap, buildings: h.buildings };
    const dots = Array.from({ length: Math.min(s.pop, 7) }, (_, i) => `<circle cx="${c.x - (Math.min(s.pop, 7) - 1) * 5 + i * 10}" cy="${c.y + 10}" r="3.5" fill="${s.pop > s.cap ? '#f87171' : '#fcd34d'}" stroke="#111827"/>`).join('');
    const extra = opts.agg ? `${(opts.agg[h.id] || { built: 0 }).built} built by class` : `${s.buildings.length} built`;
    const k = ['hex', opts.selected === h.id ? 'sel' : '', opts.from && opts.from !== h.id ? 'target' : '', hl.includes(h.id) ? 'glow' : ''].join(' ');
    return `<g class="${k}" data-hex="${h.id}" tabindex="0"><polygon points="${pts(c.x, c.y, map.hexRadius)}" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.8"/>
      <text x="${c.x}" y="${c.y - 6}" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">${esc(h.name.length > 16 ? h.name.slice(0, 15) + '…' : h.name)}</text>${dots}
      <text x="${c.x}" y="${c.y + 25}" text-anchor="middle" fill="#a7f3d0" font-size="8.5">${extra}</text></g>`;
  }).join('');
  return `<defs><pattern id="g" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#1e3144" stroke-width=".8"/></pattern></defs>
    <rect width="680" height="540" fill="url(#g)"/><path d="${map.backdrop}" fill="#1b2d3e" stroke="#334e68" stroke-width="2" stroke-dasharray="6 4" opacity=".65"/>
    <g transform="translate(615,65)" opacity=".65"><circle r="24" fill="none" stroke="#94a3b8" stroke-dasharray="2 2"/><polygon points="0,-22 4,-4 22,0 4,4 0,22 -4,4 -22,0 -4,-4" fill="#cbd5e1"/><text y="-27" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="bold">N</text></g>
    ${flows}${hexes}`;
}
export const legend = map => Object.values(map.terrain).map(t => `<div><i style="background:${t.color};border:1px solid ${t.stroke}"></i>${esc(t.label)}</div>`).join('');
