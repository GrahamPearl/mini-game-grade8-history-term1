// Entry point: node server/index.js   (or start.bat / start.sh)
const express = require('express');
const http = require('http');
const os = require('os');
const path = require('path');
const { WebSocketServer } = require('ws');
const { PUBLIC } = require('./config');
const content = require('./content');
const { Game } = require('./game');

const c = content.load();
const env = { port: +process.env.PORT || c.config.server.port, adminPass: process.env.ADMIN_PASS || c.config.server.adminPasscode, pin: process.env.ROOM_PIN || c.config.server.defaultPin };
const game = new Game(c, env);

const app = express();
app.use(express.static(PUBLIC, { maxAge: 0 }));
app.get('/api/content', (req, res) => res.json(content.publicView(game.c)));
app.get('/api/info', (req, res) => res.json({ port: env.port, pin: game.room.pin, urls: lanUrls() }));
app.get('/', (req, res) => res.redirect('/index.html'));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
game.adminSockets = () => [...wss.clients].filter(ws => ws.role === 'admin');
wss.on('connection', ws => {
  ws.on('message', raw => { try { const m = JSON.parse(raw); if (m && typeof m.t === 'string') game.handle(ws, m); } catch (e) { console.warn('[ws]', e.message); } });
  ws.on('close', () => game.disconnect(ws));
  ws.on('error', () => {});
});

function lanUrls() {
  const out = [];
  Object.values(os.networkInterfaces()).flat().forEach(i => { if (i && i.family === 'IPv4' && !i.internal) out.push(`http://${i.address}:${env.port}`); });
  return out.length ? out : [`http://localhost:${env.port}`];
}
server.listen(env.port, '0.0.0.0', () => {
  console.log('\n  Steam, Soil & Claim is running.\n');
  lanUrls().forEach(u => console.log(`  Learners open:  ${u}/`));
  lanUrls().forEach(u => console.log(`  Teacher opens:  ${u}/host.html   (passcode ${env.adminPass})`));
  console.log(`  Room PIN: ${game.room.pin}\n  Press Ctrl+C to stop. Progress is auto-saved.\n`);
});
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${env.port} is already in use. Set PORT=8081 (or edit data/config.json).` : e.message); process.exit(1); });
