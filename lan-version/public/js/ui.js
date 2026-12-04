// Small DOM helpers shared by the learner and teacher screens.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const sign = n => (n > 0 ? '+' + n : String(n));
export const cls = n => (n > 0 ? 'pos' : n < 0 ? 'neg' : 'muted');
export const portrait = (k, big) => `<img class="portrait ${big ? 'lg' : ''}" src="/assets/portraits/${esc(k)}.svg" alt="">`;
export const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// click delegation: <button data-do="name" data-x="1"> calls handler 'name'
const handlers = {};
export const on = (name, fn) => { handlers[name] = fn; };
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled && handlers[b.dataset.do]) handlers[b.dataset.do](b.dataset, b, e); });

let toastTimer;
export function toast(msg) {
  const t = $('#toast'); if (!t || !msg) return; t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 3500);
}

// Modal with a key so state refreshes do not rebuild it (keeps typed text, timers).
let modalKey = null, onClose = null;
export function showModal(key, title, body, foot = '', opts = {}) {
  if (modalKey === key && !opts.force) return false;
  modalKey = key; onClose = opts.onClose || null;
  $('#m-title').textContent = title; $('#m-body').innerHTML = body; $('#m-foot').innerHTML = foot;
  $('#sheet').className = 'sheet' + (opts.wide ? ' wide' : '');
  $('#modal').classList.remove('hidden'); return true;
}
export function hideModal(key) {
  if (key && key !== modalKey) return; modalKey = null; $('#modal').classList.add('hidden'); if (onClose) { const f = onClose; onClose = null; f(); }
}
export const currentModal = () => modalKey;
on('closemodal', () => hideModal());
