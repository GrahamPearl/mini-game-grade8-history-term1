# Hand-Off Specification for Claude.ai: *Steam, Soil & Claim*

**Target Curriculum:** South African CAPS — Grade 8 History, Term 1 (*The Industrial Revolution in Britain and Southern Africa from 1860*)  
**Reference Artifact:** `steam_soil_claim_prototype.html` (current interactive prototype)  
**Objective:** Build the production-ready Browser (LAN) multiplayer simulation game for a Grade 8 classroom (Teacher Host on projector + Learner browsers on tablets/laptops/phones over local Wi-Fi), preserving and expanding the elements established in `steam_soil_claim_prototype.html`.

---

## 1. Core Architectural Mandate for Claude.ai

1. **Authoritative Host, Thin-Client LAN Architecture:**
   - The **Teacher Host** (`role: "admin"`, default passcode `CAPS8`) acts as the authoritative state engine over LAN (e.g., Node.js/Express + WebSockets on a local classroom IP such as `192.168.1.10:8080`, with clean fallback/simulation support if opened standalone in a browser).
   - **Learner Browsers** (`role: "learner"`) connect via a short classroom **Room PIN** (default `1860`), display name/team, and `localStorage` reconnection token so dropped Wi-Fi or page refreshes restore exact state without losing progress.
   - Learners emit **intentions** (`JOIN_ROOM`, `CONSTRUCT_BUILDING`, `MIGRATE_POP`, `SELECT_DIALOGUE`, `READ_GAZETTE`, `SUBMIT_INSIGHT`, `ADVANCE_TURN`); the **Host** validates balances, clamps scores, applies rules, and broadcasts updated state.

2. **Preserve the Visual & Thematic Identity of `steam_soil_claim_prototype.html`:**
   - Warm parchment cards (`#fbf8f1` / `#f4efe6`), slate-navy cartography (`#16222f` / `#13202c`), brass/bronze borders (`#9a6b2f` / `#6c471b`), `Cinzel` display headers, `Inter` body copy, and `JetBrains Mono` numeric readouts.
   - **No browser `alert()` popups**—use inline banners, modals, and non-blocking toast notifications.

---

## 2. Gameplay Loop & 10-Round Structure

The game runs across **10 rounds** divided into **two acts**, designed to complete within a 40–50 minute school period:

### Act I: Industrial Revolution in Britain (Rounds 1–5)
- **Round 1 (1760–1780):** Merchant Capital & Early Textile Mills (Atlantic trade wealth, cottage industry vs. early mills, Methodist chapels & Sunday schools).
- **Round 2 (1780–1815):** Steam Power, Coalfields & Iron Foundries (shift toward coal/iron hubs, mine hazards, canals).
- **Round 3 (1815–1830):** Rapid Urbanisation, Slums & Reform (overcrowding, sanitation/cholera risks, Robert Owen & model housing).
- **Round 4 (1830–1833):** Child Labour & Household Survival (child "piecers"/"scavengers"/mine trappers, family survival pressures, Lord Ashley / factory reform).
- **Round 5 (1811–1840s):** Worker Resistance, Luddites & Trade Unions (Luddite frame-breaking, Swing/protest unrest, George Loveless & early trade unions).

### Act I → Act II Progression Gate (End of Round 5)
- Evaluates each learner's **Total Objective Score** against the configurable Gate Threshold (default `500` points) and **Social Stability (`SSP`)** floor (`>= 20%`).
- Qualifying learners enter **Act II (Southern Africa from 1860)** with full action rights and a `+50 CP` imperial investment bonus; learners falling short face a domestic unrest penalty/setback before proceeding.

### Act II: Southern Africa from 1860 & Diamond Mining (Rounds 6–10)
- **Round 6 (1860):** Southern Africa in 1860 & Natal Sugar (Cape, Natal, Boer republics, Griqua/Tswana, independent Zulu Kingdom under Mpande/Cetshwayo, Natal sugar planters).
- **Round 7 (1860–1875):** Indentured & "Passenger" Indians in Natal (*SS Truro* 5-year indentured contracts vs. free "Passenger" Indian merchants from 1869, temples, mosques, mutual aid).
- **Round 8 (1867–1871):** Diamond Discovery & Griqualand West Claims (Vaal/Orange diggings, Kimberley "Big Hole", Nicholas Waterboer & competing claims, Rev. Robert Moffat & Kuruman Mission).
- **Round 9 (1875–1885):** Deep-Level Mining, Migrant Labour & Compounds (deep "blue ground", steam winding gear, African migrant workers, fenced closed compounds, Barney Barnato).
- **Round 10 (1888):** Rhodes, Barnato & The De Beers Monopoly (consolidation into De Beers Consolidated Mines, price/supply control, Cape railways, social/justice critique).

---

## 3. Core Game Mechanics & Interactive Elements

### 3.1 Dual-Map Hexagonal Cartography (Britain & Southern Africa)
- Render interactive **hexagonal tile maps** with animated migration/trade flow arrows and terrain legends:
  - **Act I Britain Hexes:** `Glasgow`, `Newcastle`, `Leeds`, `Liverpool`, `Manchester`, `Sheffield`, `Birmingham`, `East Anglia`, `Cardiff & Valleys`, `Rural Midlands`, `London`, `Bristol`.
  - **Act II Southern Africa Hexes:** `Pedi & Tsonga`, `Pretoria (SAR)`, `Kuruman Mission`, `Griqualand West`, `Kimberley`, `Bloemfontein (OFS)`, `Zululand (Ulundi)`, `Hopetown / Vaal`, `Pietermaritzburg`, `Durban / Port Natal`, `Port Elizabeth`, `Cape Town`.
- Include a **Map** preview toggle so users can inspect either map at any time.

### 3.2 Spatial Constructions & Population Token Migration
- Each round grants a set number of district actions (default `2` per round).
- **Constructing Buildings:** Selecting a hex displays terrain-valid structures with costs and point effects:
  - *Act I:* `Steam Mill`, `Back-to-Back Tenements`, `Model Housing & Water`, `Chapel & Sunday School`, `Canal / Railway Spur`.
  - *Act II:* `Natal Sugar Plantation`, `Deep-Shaft Winding Gear`, `Closed Worker Compound`, `Mission School & Press`, `Temple, Mosque & Mutual Aid`, `Town Clinic & Cape Rail`.
- **Migrating Population Tokens:** Learners can initiate a migration from a hex with `pop > 1` and click a destination hex. Moving into a hex whose population exceeds its housing capacity (`pop > cap`) penalizes Social Stability (`SSP`), whereas balanced moves support economic activity (`CP`) and insight (`HIP`).

### 3.3 Historical Characters, Greyscale Portraits & Biography Modals
- Each round presents 2–3 historical figures or archetypes with:
  - **Greyscale engraved avatar portraits** (`.avatar-portrait` styling).
  - **Clickable Bio / Profile:** Clicking the portrait or `"Read Historical Profile"` opens the **Archival Biography & Profile Modal** showing historical era/dates, cultural/religious context, personal background story, and CAPS Grade 8 significance.
  - **Branching In-Turn Dialogue Choices:** Selecting a response updates `CP`, `SSP`, `HIP`, and `Cohesion`, and can unlock passive **Advisor Cards** (such as `Robert Owen` or `Early Trade Unionist`).

### 3.4 Aged Broadsheet Newspaper ("Gazette")
- Each round includes a **Gazette** button with an unread indicator that opens a period-styled aged broadsheet (`#ebe0c9` newsprint texture, multi-column layout, masthead, volume/date, lead headline, articles, and public/parish notices).
- Reading a round's Gazette for the first time grants `+5 HIP` and logs the event in the chronicle.

### 3.5 Religious, Cultural & Community Elements
- Integrate faith, religious institutions, and cultural communities authentically across both acts:
  - *Britain:* Nonconformist Methodist chapels and Sunday schools, working-class literacy and mutual aid, evangelical Christian reform (Lord Ashley), and faith-linked trade union organising (George Loveless).
  - *Southern Africa:* Kuruman Mission and Setswana printing/literacy (Rev. Robert Moffat), independent Zulu and Griqua/Tswana social and land traditions, and Hindu temples, mosques, and mutual-aid networks among indentured and passenger Indian communities in Natal.

### 3.6 Scoring Metrics & Multi-Learner LAN Scoreboard
- Track four interconnected metrics plus the combined objective score:
  - **Capital Points (`CP`)**
  - **Social Stability Points (`SSP`**, clamped `0–100%`)
  - **Historical Insight Points (`HIP`)**
  - **Moral & Community Cohesion (`Cohesion`**, clamped `0–100`)
  - **Total Objective Score:** `CP + (3 × SSP) + (2 × HIP) + Cohesion`
- Provide both a **Live Classroom LAN Standings** strip and a full **Scoreboard Modal** highlighting category leaders (*Industrial & Mining Titan*, *People's Reformer*, *Master Historian*, *Community Builder*) and full learner rankings.

---

## 4. LAN Login / Logout & Teacher Administrator Controls

1. **LAN Session & Login / Logout Modal:**
   - Supports connecting/switching between `Learner / Student Team` and `Teacher / Administrator Host` (passcode `CAPS8`), editing `Display Name / Team`, `Classroom Room PIN`, and `LAN Host IP & Port`, and logging out cleanly.

2. **Teacher Administrator Control & Curriculum Dashboard:**
   - **Tab 1 — Learner Summary & Pacing:** Shows active LAN teams, class average stability, strike-risk count (`<25% SSP`), Act II Gate readiness, a diagnostic learner table, an editable **R5 Gate Pts** threshold, and a **Force Advance Round** broadcast action.
   - **Tab 2 — Scenario Tree & Point Editor:** Lets the teacher select any round (`1–10`) and edit the historical era label, round headline, character quotes, and choice text or `CP / SSP / HIP` deltas.
   - **Tab 3 — Random Historical Events:** Lets the teacher trigger a random event for the current Act or manually broadcast specific **Climate**, **Political**, or **Discovery** events (such as *1816 Harvest Failure*, *1819 Peterloo Protest*, *1829 Stephenson's "Rocket"*, *1815 Davy Safety Lamp*, *1862 Highveld Drought*, *1874 Vaal River Floods*, *1869 Star of South Africa*, and *1872 Cape Responsible Government*) via a live top banner and point deltas.

---

## 5. Step-by-Step Instructions for Playing the Game

1. **Connect to the LAN Room:** Open the game URL in the browser, verify or update your **Display Name / Team**, **Room PIN** (`1860`), and **LAN Host IP** in **LAN / Logout**, and join the session.
2. **Read the Round Brief & Broadsheet Gazette:** Check the current Round (`1–10`), Era, and Headline. Click **Gazette** to read the aged period newspaper for historical context and earn `+5 HIP` for the round.
3. **Explore the Hex Map & Take District Actions:** Click hex tiles on the map of **Britain** (Act I) or **Southern Africa** (Act II) to inspect cities, terrain, population tokens, and housing capacity. Spend your round actions (`2` per turn) to **construct buildings** or **migrate population tokens** between hexes (avoiding severe overcrowding where `pop > cap` hurts `SSP`).
4. **Negotiate With Historical Figures & Inspect Bios:** Switch between the round's characters, click their **greyscale portrait** or **Read Historical Profile** to study their biography and cultural context, and select a dialogue stance to shape your scores and unlock advisors.
5. **Resolve the Turn via CAPS Insight Check:** Click **Resolve →** at the end of the turn, answer the **CAPS Historian's Insight Check** question to earn bonus `HIP`, advance to the next round, and pass the **Round 5 Gate** to continue into **Southern Africa from 1860** through **Round 10** and the final **Scoreboard** standings.