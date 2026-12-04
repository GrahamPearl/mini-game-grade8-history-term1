// Auto-save so a server restart or dropped Wi-Fi never loses a lesson.
const fs = require('fs');
const { SAVE_FILE } = require('./config');
let timer = null;
module.exports = {
  load() { try { return JSON.parse(fs.readFileSync(SAVE_FILE, 'utf8')); } catch { return null; } },
  save(data, delayMs = 1500) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { fs.writeFileSync(SAVE_FILE + '.tmp', JSON.stringify(data)); fs.renameSync(SAVE_FILE + '.tmp', SAVE_FILE); }
      catch (e) { console.warn('[store] save failed:', e.message); }
    }, delayMs);
  },
  clear() { try { fs.unlinkSync(SAVE_FILE); } catch {} },
};
