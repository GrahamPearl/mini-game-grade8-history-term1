// Paths and environment overrides. Game numbers live in data/config.json, not here.
const path = require('path');
const ROOT = path.join(__dirname, '..');
module.exports = {
  ROOT,
  DATA: path.join(ROOT, 'data'),
  PUBLIC: path.join(ROOT, 'public'),
  SAVE_FILE: path.join(ROOT, 'data', 'saves', 'room.json'),
};
