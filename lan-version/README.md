# Steam, Soil & Claim: classroom LAN server

CAPS Grade 8 History, Term 1. A 10-round simulation (Britain's Industrial Revolution, then Southern Africa from 1860) for a whole class on a school network. About 35–45 minutes.

## 1. Run it (Windows or Linux)

1. Install **Node.js 18 or newer** on the teacher computer (https://nodejs.org). All libraries are already included in `node_modules`, so no internet is needed.
2. **Windows:** double-click `start.bat`. **Linux/macOS:** run `./start.sh`.
3. The console prints the addresses. Example:
   - Learners open `http://192.168.1.10:8080/`
   - Teacher opens `http://192.168.1.10:8080/host.html` (passcode `CAPS8`) and shows it on the projector.
4. Learners type a name or team name and the **Room PIN** (default `1860`).
5. Teacher presses **Start round 1**, then **Resolve round** (or lets the timer do it), then **Next round**.

If learners cannot connect, allow the port through the teacher PC firewall (Windows: allow `node.exe` on Private networks; Linux: `sudo ufw allow 8080/tcp`). Change the port with `PORT=8081` or in `data/config.json`. Change passcode/PIN with `ADMIN_PASS` and `ROOM_PIN` environment variables or in `data/config.json`.

Progress auto-saves to `data/saves/room.json`. If the server restarts or a tablet refreshes, learners rejoin automatically (stored token, or the same name). Delete that file for a fresh start.

## 2. File tree

```
steam-soil-claim/
├─ start.bat / start.sh            start scripts (Windows / Linux)
├─ steam-soil-claim.service        optional Linux auto-start
├─ package.json  node_modules/     express + ws (bundled)
├─ server/                         the "referee": rules and networking
│  ├─ index.js       web server, /ws socket, prints LAN addresses
│  ├─ game.js        room state: phases, actions, auction, gate, snapshots
│  ├─ rules.js       pure formulas (streaks, unrest, insight scoring, badges)
│  ├─ content.js     loads /data, hides quiz answers from browsers
│  ├─ store.js       auto-save / restore
│  └─ config.js      folder paths
├─ data/                           ALL game content: edit these, no code
│  ├─ config.json    start scores, formula numbers, gate, timers, port, passcode
│  ├─ rounds/r01…r10.json   decision A/B/C, characters, Gazette, insight check, auction
│  ├─ maps/britain.json, southern_africa.json   hexes, terrain colours, flows
│  ├─ buildings.json  advisors.json  overlays.json  events.json
│  ├─ audio.json     sound cues and ambient drones
│  └─ saves/         auto-save (created at run time)
└─ public/                         what browsers load
   ├─ index.html     learner screen        host.html   teacher/projector screen
   ├─ css/theme.css  colours, fonts, layout (top of file = design tokens)
   ├─ js/  net.js ui.js audio.js map.js learner.js host.js
   └─ assets/  portraits/*.svg  icons/*.svg  audio/  fonts/
```

## 3. Rules (merged)

- Start: CP 100, SSP 60, HIP 20, Cohesion 50. Total = CP + 3×SSP + 2×HIP + Cohesion.
- **Main decision (A/B/C)**, resolved when the round ends: exploitation streak, 1.5× unrest with a −5 per streak step, −25% capital gains if SSP < 25, advisors and overlays apply. A missed decision uses the round's timeout default.
- **Extra actions (2 per round):** build (cost now, half the building's CP as income each round) or move a worker (overcrowding costs SSP).
- **Historical voices** (one choice per figure), **Gazette** (+5 HIP once per round), **Insight check** (15 s: +25 HIP, 30 s: +15 HIP; options shuffled by the server).
- **Gate after round 5:** total ≥ gate and SSP ≥ 25 gives +50 CP. SSP < 25 means a domestic crisis: round 6 is skipped and +25 SSP. Otherwise no bonus.
- **Auctions** in rounds 8 and 10: sealed bids over 30 s; highest wins, pays the bid, gains the claim value (hidden unless the route overlay is bought). Barnato gives +15% bidding power.
- **Overlays** (bought with HIP): railway (+10 CP on transport options), public health (shows risk warnings), routes (reveals claim value).
- **Legacy badges** at the end: Balanced Empire, Industrial & Diamond Titan, People's Reformer, Master Historian. Rhodes adds +60 CP at the end.

## 4. Low-cost edits

| I want to… | Edit |
|---|---|
| Change a quote, choice text or points | `data/rounds/rNN.json` |
| Fix a date or Gazette article | `gazette` in the round file |
| Change/add an insight question | `insight` (correct answer is always the first option; the server shuffles) |
| Rebalance the game | `data/config.json` (`rules`, `gate`, `start`) |
| Add a building or advisor | `buildings.json`, `advisors.json` (new advisor effects need a line in `rules.js`) |
| Add a historical event | `events.json` |
| Move or add a hex | `data/maps/*.json` (`col`, `row`) |
| Change colours/fonts | top of `public/css/theme.css` |
| Real sound recordings | put the file in `public/assets/audio/`, add `"file":"coin.mp3"` to the cue |
| New portrait | add `public/assets/portraits/name.svg`, use `"portrait":"name"` in a character |

After editing JSON, press **Reload content files** on the teacher screen (no restart). Restart only after changing `server/*.js`. An error message names the broken file.

## 5. Tuning notes

- Exploitation can still win on raw score if stability hits 0. To make unrest bite harder, lower `rules.unrestMultiplier` or raise `rules.streakSlope` in `data/config.json`.
- Round length: `room.roundSeconds` (default 200 s ≈ 35 min for ten rounds plus discussion).
- The server decides every score. Browsers only send intentions, so learners cannot edit their points.
- The server uses plain HTTP/WebSocket on the school LAN. Do not expose the port to the internet.
