# *Steam, Soil & Claim* — Complete Round 1–10 Decision Trees & Point Formulas

**Curriculum Alignment:** South African CAPS — Grade 8 History, Term 1

**Topic:** The Industrial Revolution in Britain and Southern Africa from 1860

**Format:** 10-Round Turn-Based LAN Browser Simulation (Approx. 35–45 Minutes Total)

## 1. Core Point Formulas & State Rules

Every learner starts Round 1 with the following baseline state:

* **Capital Points (**$\text{CP}_0$**):** `100`

* **Social Stability Points (**$\text{SSP}_0$**):** `60` *(Clamped between `0` and `100`)*

* **Historical Insight Points (**$\text{HIP}_0$**):** `20`

* **Exploitation Streak (**$S_0$**):** `0`

### 1.1 Turn Resolution Formulas

At the end of each round $t \in \{1..10\}$, the Teacher Host calculates each player's updated metrics using these deterministic formulas:

1. **Exploitation Streak Update (**$S_t$**):**

   * Each decision option is tagged with an **Exploitation Flag** ($E \in \{0, 1\}$):

     * $E = 1$ if the choice prioritizes profit/control at a severe social cost ($\Delta \text{SSP}_{\text{base}} \le -15$).

     * $E = 0$ if the choice is balanced or reform-oriented ($\Delta \text{SSP}_{\text{base}} > -15$).

   * $$
     S_t = \begin{cases} S_{t-1} + 1 & \text{if } E = 1 \\ \max(0, S_{t-1} - 1) & \text{if } E = 0 \end{cases}
     $$

2. **Diminishing Returns & Unrest Penalty (**$\Delta \text{SSP}_t$**):**

   * Repeated exploitation compounds social unrest and triggers strikes, sabotage, or desertion:

   * $$
     \Delta \text{SSP}_t = \begin{cases} \Delta \text{SSP}_{\text{base}} + B_{\text{advisor}} & \text{if } S_t \le 1 \\ \left(1.5 \times \Delta \text{SSP}_{\text{base}}\right) - \left(5 \times (S_t - 1)\right) + B_{\text{advisor}} & \text{if } S_t \ge 2 \end{cases}
     $$

   * **Clamping Rule:** $\text{SSP}_t = \min\left(100,\ \max\left(0,\ \text{SSP}_{t-1} + \Delta \text{SSP}_t\right)\right)$

3. **Capital Points Update (**$\text{CP}_t$**):**

   * If a player's $\text{SSP}_t$ drops below `25`, worker slowdowns, illness, or sabotage reduce capital gains by $25\%$:

   * $$
     M_{\text{unrest}} = \begin{cases} 0.75 & \text{if } \text{SSP}_t < 25 \text{ and } \Delta \text{CP}_{\text{base}} > 0 \\ 1.00 & \text{otherwise} \end{cases}
     $$

   * $$
     \text{CP}_t = \max\left(0,\ \text{CP}_{t-1} + \text{round}\left(\Delta \text{CP}_{\text{base}} \times M_{\text{unrest}}\right) + B_{\text{advisor}} - C_{\text{auction}}\right)
     $$

4. **Historical Insight Points Update (**$\text{HIP}_t$**):**

   * Earned during the `INSIGHT_CHECK` phase (Source Analysis / Map Literacy) and spent to unlock Fog-of-War map layers:

   * $$
     \text{HIP}_t = \text{HIP}_{t-1} + \Delta \text{HIP}_{\text{question}} - C_{\text{map\_unlock}}
     $$

   * **Scoring per Insight Check:**

     * Correct Answer within 15 seconds: `+25 HIP`

     * Correct Answer (16–30 seconds): `+15 HIP`

     * Incorrect Answer or Timeout: `+0 HIP`

5. **Combined Progression Score (**$P_t$**):**

   * Used for the Act I $\rightarrow$ Act II Gate and final leaderboard:

   * $$
     P_t = \text{CP}_t + (3 \times \text{SSP}_t) + (2 \times \text{HIP}_t)
     $$

   * *(Weighting* $\text{SSP} \times 3$ *and* $\text{HIP} \times 2$ *ensures social stability and historical mastery carry equal strategic weight to raw capital accumulation.)*

## 2. Act I: The Industrial Revolution in Britain (Rounds 1–5)

### Round 1: Wealth from Trade & The End of Cottage Industry (c. 1760–1780)

* **Historical Context:** Merchants have accumulated capital from the Atlantic slave trade and colonial sugar/cotton plantations. New spinning machines (Spinning Jenny, Water Frame) make hand-spinning in rural cottages too slow to compete.

* **Map Layer Unlocked:** `UK_RURAL_COTTON_PORTS` (Shows Liverpool/Bristol ports and rural textile cottages).

* **Decision Tree:**

  * **Option A — Invest Slave-Trade & Merchant Capital into Early Water-Powered Mills:** Build rural water-frame mills and undercut cottage spinners aggressively.

    * *Deltas:* `+45 CP` | `-15 SSP` | `E = 1`

  * **Option B — Hybrid Putting-Out & Small Workshop System:** Supply raw cotton to village weavers while gradually introducing spinning machines.

    * *Deltas:* `+25 CP` | `+5 SSP` | `E = 0`

  * **Option C — Protect Guilds & Restrict Mechanisation:** Keep production inside family cottages to preserve rural livelihoods.

    * *Deltas:* `+5 CP` | `+15 SSP` | `E = 0`

  * **Timeout Default (Inaction):** `+0 CP` | `-5 SSP`

* **Insight Check Prompt:** *"Why did ports like Liverpool and Bristol play a major role in funding Britain's early Industrial Revolution?"*

  * **Correct Answer:** Profits from the transatlantic slave trade and slave-grown plantation crops provided investment capital for factories and inventions.

### Round 2: Steam Power, Coal & Iron Expansion (c. 1780–1815)

* **Historical Context:** James Watt's improved steam engine frees factories from fast-flowing rivers. Production shifts rapidly toward coalfields in the Midlands and Northern England.

* **Map Layer Unlocked:** `UK_COALFIELDS_CANALS` (Highlights Manchester, Birmingham, South Wales coalfields, and early canal networks).

* **Decision Tree:**

  * **Option A — Maximum Coal Extraction & 24-Hour Steam Mills:** Sink deep coal shafts without ventilation upgrades and run steam looms day and night.

    * *Deltas:* `+55 CP` | `-20 SSP` | `E = 1`

  * **Option B — Build Canals & Steam Foundries with Basic Safety Rules:** Invest in transport infrastructure and ironworks while capping shifts at 12 hours.

    * *Deltas:* `+35 CP` | `+0 SSP` | `E = 0`

  * **Option C — Slow Transition & Village Coal Co-operatives:** Limit steam engine purchases to keep local air clean and mining depths shallow.

    * *Deltas:* `+10 CP` | `+10 SSP` | `E = 0`

  * **Timeout Default (Inaction):** `+0 CP` | `-5 SSP`

* **Insight Check Prompt:** *(Map Reading)* *"Looking at the unlocked coalfield map, why did towns like Manchester and Birmingham grow rapidly once steam engines replaced waterwheels?"*

  * **Correct Answer:** Factories no longer needed mountain rivers and moved close to coal mines for cheap fuel and iron supplies.

### Round 3: Rapid Urbanisation & Living Conditions (c. 1815–1830)

* **Historical Context:** Thousands of landless farm workers migrate from rural villages into industrial cities. Speculative builders throw up cheap back-to-back slums with no sewage systems or clean water.

* **Map Layer Unlocked:** `UK_RURAL_TO_URBAN_MIGRATION` (Animated migration arrows from southern agricultural counties into northern industrial towns).

* **Decision Tree:**

  * **Option A — Build Cheap Back-to-Back Tenements & Ignore Sanitation:** Pack workers near the factory gates to keep rents high and wages low.

    * *Deltas:* `+40 CP` | `-25 SSP` | `E = 1` *(Triggers Cholera Outbreak if* $\text{SSP} < 35$*)*

  * **Option B — Company Housing with Shared Water Pumps:** Spend capital on brick cottages and basic street drainage to keep the workforce healthy.

    * *Deltas:* `+15 CP` | `+10 SSP` | `E = 0`

  * **Option C — Model Industrial Village (Robert Owen Style):** Invest heavily in clean housing, schools, and fair shop prices for workers.

    * *Deltas:* `-15 CP` | `+25 SSP` | `E = 0` *(Unlocks **Advisor Card: Robert Owen** if* $\text{SSP} \ge 65$*)*

  * **Timeout Default (Inaction):** `+0 CP` | `-10 SSP`

* **Insight Check Prompt:** *"Which combination best explains why diseases like cholera and typhus spread so rapidly in 19th-century British industrial towns?"*

  * **Correct Answer:** Overcrowded back-to-back housing, open sewage, and polluted drinking water supplies.

### Round 4: Child Labour & Household Survival (c. 1830–1833)

* **Historical Context:** **Forced Perspective Shift (Working-Class Household & Mill Management).** Adult male wages are too low to feed an urban family. Mills and coal mines hire children as young as 6 as "piecers," "scavengers," and "trappers" for a fraction of adult pay.

* **Map Layer Unlocked:** `UK_TEXTILE_MINING_DISTRESS` (Highlights child employment hotspots in Lancashire textile mills and Yorkshire mines).

* **Decision Tree:**

  * **Option A — Hire Child "Scavengers" & "Trappers" on 14-Hour Shifts:** Maximize factory margins by replacing expensive adult spinners with children.

    * *Deltas:* `+50 CP` | `-25 SSP` | `E = 1`

  * **Option B — Employ Youths Over Age 11 with Half-Day Factory Schooling:** Balance household income needs with basic literacy and shorter shifts.

    * *Deltas:* `+20 CP` | `+5 SSP` | `E = 0`

  * **Option C — Ban Child Labour Under 13 & Raise Adult Living Wages:** Absorb higher payroll costs so working-class parents can afford to send children to school.

    * *Deltas:* `-20 CP` | `+20 SSP` | `E = 0`

  * **Timeout Default (Inaction):** `+0 CP` | `-10 SSP`

* **Insight Check Prompt:** *"Why did many impoverished British parents send their young children into dangerous mills and coal mines despite the risk of injury?"*

  * **Correct Answer:** Adult factory wages were too low to cover urban rent and food, making children's wages essential for family survival.

### Round 5: Worker Resistance, Luddites, Swing Riots & Trade Unions (c. 1811–1840s)

* **Historical Context:** Facing starvation wages, threshing machines in the countryside, and dangerous factories, workers fight back—smashing machines (Luddites & Captain Swing) and forming early trade unions (such as the Tolpuddle Martyrs and Grand National Consolidated Trades Union).

* **Map Layer Unlocked:** `UK_RESISTANCE_PROTEST_ZONES` (Marks Luddite machine-breaking in the North, Swing Riots in the South, and early union hubs).

* **Decision Tree:**

  * **Option A — Call in the Militia & Prosecute Union Organisers:** Crush protests, transport union leaders to Australia, and blacklist strikers.

    * *Deltas:* `+30 CP` | `-25 SSP` | `E = 1`

  * **Option B — Support the 1833 Factory Act & Limited Trade Union Recognition:** Accept government factory inspections and negotiate modest wage/hour compromises.

    * *Deltas:* `+10 CP` | `+15 SSP` | `E = 0`

  * **Option C — Back the Chartist & Cooperative Movement:** Grant workers collective bargaining rights, safer machinery, and fair cooperative stores.

    * *Deltas:* `-15 CP` | `+25 SSP` | `E = 0` *(Unlocks **Advisor Card: Early Trade Unionist** if* $\text{SSP} \ge 60$*)*

  * **Timeout Default (Inaction):** `-10 CP` | `-15 SSP`

* **Insight Check Prompt:** *"How did the goals of the Luddites differ from those of later Trade Unions?"*

  * **Correct Answer:** Luddites destroyed machines that threatened their skilled jobs, whereas Trade Unions organized workers collectively to bargain for better wages, hours, and laws.

## 3. The Act I $\rightarrow$ Act II Progression Gate (End of Round 5)

At the end of Round 5, the Teacher Host evaluates every player's state before shifting the LAN map from Britain to **Southern Africa in 1860**:

| Gate Condition | Requirement | Outcome for Round 6 (Act II Entry) | 
| ----- | ----- | ----- | 
| **Full Imperial Expansion** | $P_5 \ge 450$ **AND** $\text{SSP}_5 \ge 25$ | **QUALIFIED:** Enters Southern Africa (1860) with full action rights + **`+50 CP`** British investment capital. | 
| **Domestic Unrest Crisis** | $\text{SSP}_5 < 25$ *(Regardless of* $P_5$*)* | **STRIKE PENALTY:** Domestic British strikes freeze overseas investment in Round 6. Round 6 is automatically spent resolving unrest (`+25 SSP`, `+0 CP`) before entering Southern Africa in Round 7. | 
| **Under-Capitalised Entrant** | $P_5 < 450$ **AND** $\text{SSP}_5 \ge 25$ | **SMALL DIGGER / SETTLER:** Enters Act II with full action rights, but receives no bonus capital (`+0 CP`). Must rely on high `HIP` and smart alliances to catch up. | 

## 4. Act II: Southern Africa from 1860 & Diamond Mining (Rounds 6–10)

### Round 6: Southern Africa by 1860 — Political Landscape & Natal Sugar

* **Historical Context:** Britain's industrial cities crave sugar and raw materials. In 1860, Southern Africa is a patchwork of British colonies (Cape, Natal), Boer republics (Orange Free State, South African Republic), Griqua/Tswana communities, and powerful independent African kingdoms—most notably the **Zulu Kingdom** under King Mpande and Cetshwayo. British planters in Natal want sugar workers, but independent Zulu households refuse low-paid plantation labour because they have their own land and cattle.

* **Map Layer Unlocked:** `SA_1860_POLITIES_NATAL_SUGAR` (Displays Cape Colony, Natal, Boer Republics, Griqualand, and the independent Zulu Kingdom).

* **Decision Tree:**

  * **Option A — Expand Natal Coastal Sugar Estates & Petition Britain for Overseas Labour:** Clear coastal land for export sugar and demand state-funded labour recruitment from British India.

    * *Deltas:* `+45 CP` | `-10 SSP` | `E = 1`

  * **Option B — Mixed Farming & Trade with Independent African Kingdoms:** Trade manufactured British goods (tools, cloth) with Zulu and Xhosa homesteads alongside smaller sugar farms.

    * *Deltas:* `+25 CP` | `+10 SSP` | `E = 0`

  * **Option C — Impose Heavy Hut Taxes to Force Local Homesteaders into Wage Work:** Pressure rural African families to earn cash wages on colonial farms.

    * *Deltas:* `+30 CP` | `-20 SSP` | `E = 1`

  * **Timeout Default (Inaction):** `+0 CP` | `-5 SSP`

* **Insight Check Prompt:** *"Why did British sugar planters in Natal struggle to recruit local Zulu labourers in 1860?"*

  * **Correct Answer:** The Zulu Kingdom was still independent, and Zulu families had access to their own land and cattle, so they did not need low-paid plantation wages to survive.

### Round 7: Indentured Indian Labour (1860) & "Passenger" Indians (1869)

* **Historical Context:** Starting in November 1860 on the *SS Truro*, over 150,000 indentured labourers are brought from British-ruled India to Natal on 5-year contracts under harsh conditions. From 1869 onward, "Passenger" Indians pay their own fares to arrive as merchants, traders, and artisans.

* **Map Layer Unlocked:** `INDIAN_OCEAN_MIGRATION_ARROWS` (Animates sea routes from Madras/Calcutta to Port Natal/Durban and inland trade routes).

* **Decision Tree:**

  * **Option A — Enforce Strict Indenture Contracts, Low Rations & Pass Restrictions:** Maximize sugar output by docking wages for illness and restricting movement off plantations.

    * *Deltas:* `+50 CP` | `-25 SSP` | `E = 1`

  * **Option B — Honour Indenture Terms & Allow Time-Expired Workers to Market-Garden:** Permit workers who complete 5-year contracts to lease small plots and supply fresh produce to towns.

    * *Deltas:* `+30 CP` | `+10 SSP` | `E = 0`

  * **Option C — Partner with "Passenger" Indian Merchants to Build Inland Trade Networks:** Invest in commercial shops and supply routes linking Durban to the interior.

    * *Deltas:* `+35 CP` | `+15 SSP` | `E = 0`

  * **Timeout Default (Inaction):** `+0 CP` | `-5 SSP`

* **Insight Check Prompt:** *"What was the main difference between 'Indentured' Indian labourers and 'Passenger' Indians arriving in Natal after 1869?"*

  * **Correct Answer:** Indentured labourers came under binding 5-year plantation contracts with paid passage, whereas Passenger Indians paid their own travel fares and came freely as traders and merchants.

### Round 8: The 1867 Diamond Discovery & Griqualand West Claims

* **Historical Context:** After the Eureka and Star of South Africa diamonds are found near the Orange and Vaal rivers, thousands of diggers rush to **Kimberley ("New Rush")**. Britain annexes **Griqualand West (1871)** despite competing claims from the Griqua (Nicholas Waterboer), Tswana, and Boer republics. Initially, rules limit diggers to *"one person, one claim"* (31 ft $\times$ 31 ft), and Black claim-holders briefly work claims alongside white diggers.

* **Map Layer Unlocked:** `KIMBERLEY_GRIQUALAND_CLAIMS` (Shows Vaal/Orange river diggings, Kimberley "Big Hole," and disputed Griqualand West borders).

* **LAN Live Event:** **30-Second Claim Auction #1** (Players can bid `CP` for high-yield surface claims).

* **Decision Tree:**

  * **Option A — Back British Annexation & Push to Strip Black Diggers of Claim Rights:** Support discriminatory claim laws that force African diggers into wage labour rather than independent ownership.

    * *Deltas:* `+55 CP` | `-25 SSP` | `E = 1`

  * **Option B — Respect "One Person, One Claim" & Co-operative Sorting:** Work individual claims fairly and trade digging equipment with neighbouring diggers.

    * *Deltas:* `+30 CP` | `+10 SSP` | `E = 0`

  * **Option C — Supply Transport, Timber & Provisions to the Mining Camp:** Profit from ox-wagon freight and food supplies while avoiding claim disputes.

    * *Deltas:* `+35 CP` | `+5 SSP` | `E = 0`

  * **Timeout Default (Inaction):** `+0 CP` | `-5 SSP`

* **Insight Check Prompt:** *"Why did Britain annex Griqualand West in 1871 shortly after diamonds were discovered near Kimberley?"*

  * **Correct Answer:** Britain wanted imperial control over the immense mineral wealth and tax revenue, overriding Griqua, Tswana, and Boer claims to the land.

### Round 9: Deep-Level Mining, Migrant Labour & Closed Compounds (1870s–1880s)

* **Historical Context:** Surface "yellow ground" runs out. Digging into deeper "blue ground" causes roadways to collapse, pits to flood, and costs to skyrocket. Small individual diggers go bankrupt. Mine owners recruit tens of thousands of African migrant workers from across Southern Africa (Pedi, Sotho, Tsonga, Xhosa, Zulu) and introduce **closed compounds** to prevent diamond smuggling ("IDB") and control labour.

* **Map Layer Unlocked:** `SOUTHERN_AFRICA_MIGRANT_LABOUR_WEB` (Animates migrant worker routes converging on Kimberley from Mozambican, Pedi, Sotho, and Cape regions).

* **Decision Tree:**

  * **Option A — Introduce Closed Compounds, Strip Searches & Strict Pass Controls:** Lock African workers inside fenced barracks for their entire 3–6 month contract and sell goods only at company stores.

    * *Deltas:* `+65 CP` | `-30 SSP` | `E = 1` *(Unlocks **Advisor Card: Barney Barnato** if* $\text{CP} \ge 350$*)*

  * **Option B — Invest in Steam Pumps & Safety Timbering with Open Worker Housing:** Spend heavy capital on drainage engines and safer shafts while allowing workers freedom after shifts.

    * *Deltas:* `+25 CP` | `+15 SSP` | `E = 0`

  * **Option C — Focus on Migrant Worker Health, Fair Contracts & Remittance Systems:** Improve compound sanitation, hospital care, and safe wage transfers back to rural families.

    * *Deltas:* `+10 CP` | `+25 SSP` | `E = 0`

  * **Timeout Default (Inaction):** `-10 CP` | `-15 SSP`

* **Insight Check Prompt:** *"What were the two main reasons mine owners introduced closed compounds for Black migrant workers in Kimberley?"*

  * **Correct Answer:** To prevent workers from smuggling diamonds (Illicit Diamond Buying) and to maintain strict control over a cheap, disciplined labour force.

### Round 10: Monopoly Consolidation — Rhodes, Barnato & De Beers (1888)

* **Historical Context:** Hundreds of competing claims make diamond prices unstable and deep-level pumping impossible. **Cecil John Rhodes** (backed by Rothschild banking capital) buys out rival claims and merges with **Barney Barnato's** Kimberley Central Mining Company in **1888** to form **De Beers Consolidated Mines**, creating a near-total monopoly over world diamond production and prices.

* **Map Layer Unlocked:** `DE_BEERS_MONOPOLY_GLOBAL_EXPORT` (Shows consolidated Kimberley mines linked by railway to Cape Town ports and global diamond markets).

* **LAN Live Event:** **30-Second Final Consolidation Auction** (Highest `CP` bidders buy out remaining claims for massive end-game bonuses).

* **Decision Tree:**

  * **Option A — Form a Total Monopoly (De Beers Model) & Restrict Diamond Supply:** Buy out all rivals, restrict global diamond output to keep prices artificially high, and dominate Cape politics.

    * *Deltas:* `+80 CP` | `-20 SSP` | `E = 1` *(Unlocks **Advisor Card: Cecil John Rhodes** if* $\text{CP} \ge 450$*)*

  * **Option B — Form a Joint-Stock Mining Company with Safety & Wage Standards:** Consolidate deep-level machinery efficiently while reinvesting a share of profits into town infrastructure and worker welfare.

    * *Deltas:* `+45 CP` | `+15 SSP` | `E = 0`

  * **Option C — Advocate for Public Mineral Royalties & Worker Representation:** Push for colonial taxes on diamond exports to fund schools, railways, and labour protections across Southern Africa.

    * *Deltas:* `+15 CP` | `+25 SSP` | `E = 0`

  * **Timeout Default (Inaction):** `+0 CP` | `-5 SSP`

* **Insight Check Prompt:** *"How did forming a monopoly like De Beers Consolidated Mines benefit mine owners in Kimberley?"*

  * **Correct Answer:** By eliminating competition, pooling capital for expensive deep-level machinery, and controlling diamond supply so world prices stayed high.

## 5. Advisor Cards & Fog-of-War Map Unlock Costs

### 5.1 Collectible Historical Advisor Cards

Unlocked automatically when a player meets specific thresholds. Each grants a passive bonus on subsequent rounds:

| Advisor Card | Unlock Condition | Passive Classroom Ability (`B_advisor`) | 
| ----- | ----- | ----- | 
| **Robert Owen** *(Social Reformer)* | Round 3 Option C + $\text{SSP} \ge 65$ | `+10 SSP` whenever you choose a reform option ($E = 0$). | 
| **Early Trade Unionist** *(Worker Solidarity)* | Round 5 Option C + $\text{SSP} \ge 60$ | Halves the unrest penalty if your Exploitation Streak ($S_t$) reaches `2`. | 
| **Barney Barnato** *(Kimberley Magnate)* | Round 9 Option A + $\text{CP} \ge 350$ | `+15%` bidding power in the Round 10 Consolidation Auction. | 
| **Cecil John Rhodes** *(De Beers Founder)* | Round 10 Option A + $\text{CP} \ge 450$ | `+60 CP` end-of-game monopoly valuation bonus. | 

### 5.2 Fog-of-War Map Overlays (Purchased with `HIP`)

Players may spend earned `HIP` at the start of any round's `DECISION` phase to reveal strategic historical intelligence on their personal device:

* **Railway & Canal Logistics Overlay (`20 HIP`):** Reveals +10 `CP` bonus opportunities on transport/trade decisions.

* **Public Health & Labour Unrest Overlay (`20 HIP`):** Warns the player before choosing an option that will trigger a Cholera Outbreak or Luddite/Compound Strike.

* **Griqualand & Migrant Route Intelligence (`25 HIP`):** Reveals exact claim values prior to the Round 8 and Round 10 LAN auctions.

## 6. End-of-Game Social Legacy Badges (Round 10 Debrief)

Displayed on the Teacher Host projector at the conclusion of Round 10 to anchor whole-class historical reflection:

1. **The Balanced Empire** *(Overall Winner)*: Highest Combined Progression Score $P_{10} = \text{CP}_{10} + (3 \times \text{SSP}_{10}) + (2 \times \text{HIP}_{10})$ without ever triggering a General Strike penalty.

2. **The Industrial & Diamond Titan**: Highest raw Capital Points ($\text{CP}_{10}$).

3. **The People's Reformer**: Highest Social Stability Points ($\text{SSP}_{10}$).

4. **The Master Historian**: Highest Historical Insight Points ($\text{HIP}_{10}$) earned from source analysis and map literacy.