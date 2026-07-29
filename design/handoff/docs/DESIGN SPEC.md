# Mythkeeper — Design Specification

Audience: the engineer/agent implementing the React Native app (Expo managed workflow,
TypeScript, React Native 0.8x).
Source-of-truth order: **prototype source code → this spec → screenshots.**
Every value here is lifted from the source; when in doubt, read the file cited.

---

## 1. Product & information architecture

Mythkeeper is a phone-first companion for OSR tabletop play. One player, many characters,
one active at a time. Everything works one-handed at a game table.

**Screens** (`app.jsx` routes):

| id | Title | Purpose |
|---|---|---|
| `hub` | Mythkeeper | Home: active hero, party switcher, command tiles, quick roll, sync status |
| `roster` | Roster | All heroes: search, filter, tag, expand, switch active, open sheet |
| `sheet` | Character | The play surface: vitals, abilities, satchel/inventory, notes, combat mode |
| `dice` | Dice Tray | Freeform dice: build a pool, cast with 3D physics, history |
| `builder` | Forge a Hero | 4-step character creation |
| `rulesets` | Tomes | Ruleset library (installed / downloadable modules) |
| `assets` | The Vault | Avatar & VTT-token asset library |

**Navigation.** Persistent bottom nav with 5 items — Altar (hub), Hero (sheet), **Roll**
(center, raised d20 medallion), Tomes, Forge. Roster is reached from the Hub ("All N" /
switcher strip) or the sheet's switch button; it gets a back arrow to hub. The sheet's
back arrow returns to wherever it was opened from (hub or roster). Every navigation
triggers a fake "Realm sync" pulse (status dot: synced ▸ syncing for 1.9 s ▸ synced).

**Top bar.** Left: d20 medallion (or back arrow on sub-screens) · screen title +
"Realm · synced/syncing" status line · right: sync glyph (spins while syncing).

---

## 2. Design language

"**Diegetic chrome**": the UI is built from the fiction's materials —

- **Stone slabs** (`.slab`, `.slab-recess`): dark carved surfaces with beveled top light,
  recessed shadow, and a procedural mottled-noise overlay. All chrome/controls.
- **Parchment** (`.parch`): warm paper with fiber texture, inset vignette, hairline edge.
  All *content about the character* (identity banners, hero cards, spell scrolls, tomes).
- **Torchlight**: a radial glow (`.mk-torch`) that flickers (2.6 s loop), plus an accent
  "atmosphere" gradient at the top of every screen and an arcane counter-glow at the foot.
- **Numerals are jewelry**: big Cinzel-Decorative numbers with a soft `currentColor` glow
  are the focal point of every roll/stat surface.

**Realm Skins.** One token set, five skins — `dungeon` (default), `castle`, `forest`,
`swamp`, `desert` — applied as `data-skin` on the app root. *Nothing but token values
changes between skins.* In React Native: one typed token object with five instances
(`src/theme/theme.ts`).

Other root flags: `data-motion="on|off"` (ambient-motion tweak; also forced off by Table
mode) and `data-table="on|off"` (Table mode: brighter text tokens, +18 % numeral scale,
accent-outlined slabs, stilled motion).

**Voice.** Terse, gamemaster-flavored, never purple. Labels in small-caps display type
("CHOOSE THE BONES", "ROLL CHRONICLE"); actions imperative ("Cast the Bones", "Forge a
Hero", "Bind Hero"); flavor lines in italic body serif ("The dungeon doesn't wait — roll
one up."). Dice notation lowercase-d (`2d6 + 1`), true minus sign for negatives, crits
styled "✦ Critical ✦" / fumbles "Fumble". No emoji.

---

## 3. Design tokens (`styles.css` `:root` + skin blocks)

### 3.1 Color — Dungeon (default skin)

| Token | Value | Role |
|---|---|---|
| `--bg-0` | `#0d0a06` | deepest void |
| `--bg-1` | `#15110b` | app canvas |
| `--stone` | `#29241d` | slab face |
| `--stone-2` | `#211d17` | recessed slab |
| `--stone-hi` | `rgba(255,226,178,.10)` | top bevel light |
| `--stone-lo` | `rgba(0,0,0,.66)` | bottom bevel dark |
| `--stone-edge` | `rgba(0,0,0,.55)` | slab keyline |
| `--parch` | `#e7d7b0` | parchment face |
| `--parch-2` | `#dbc79b` | parchment deep |
| `--parch-edge` | `#b8a374` | parchment border |
| `--ink` | `#2c2114` | text on parchment |
| `--ink-2` | `#5a4a32` | secondary text on parchment |
| `--accent` | `#eca23c` | torchlight amber — primary actions, active states |
| `--accent-2` | `#5ec8b6` | verdigris arcane — crits, healing, secondary glow |
| `--accent-ink` | `#1c1409` | text on accent fills |
| `--danger` | `#c2412f` | blood/HP/fumbles |
| `--gold` | `#c9a24b` | portrait rings, treasure |
| `--rune-glow` | `rgba(236,162,60,.55)` | glow shadows |
| `--chrome-text` | `#ecdcc0` | primary text on dark chrome |
| `--chrome-dim` | `#c0b08e` | secondary |
| `--chrome-faint` | `#988663` | tertiary/disabled |
| `--success` | `#3c7a4a` | installed/positive |
| `--on-accent-2` | `#08211c` | ink on accent-2 fill |
| `--parch-ink-soft` | `#7a5a2e` | warm label ink on parchment |
| `--parch-line` | `#c2ab78` | hairline on parchment |
| `--hairline` | `rgba(255,255,255,.10)` | divider on dark chrome |

### 3.2 Skin overrides

Each skin redefines the full set above. Signature hues (`bg-1 / accent / accent-2`):

- **castle** `#241a10 / #e0b146 (gold) / #9d2438 (heraldic red)` — warmer stone, cream parchment
- **forest** `#101c14 / #84c25a (leaf) / #e0a93c (amber)` — green-cast stone
- **swamp** `#101813 / #7d9a48 (moss) / #9d86c6 (witch-purple)` — murkiest, lowest contrast
- **desert** `#20160b / #e6a93a (sun) / #cf6f3c (terracotta)` — brightest parchment

Full values: `styles.css` lines ~75–125. The 3D dice re-skin too — die material derives
from `--accent-2`/`--accent` (`--die-base/-hi/-edge/-ink`, defined on `.mk-app`).

### 3.3 Type scale — named roles (every text style maps to one)

| Role | Font | Size / tracking | Use |
|---|---|---|---|
| `t-num-hero` | Cinzel Decorative 700 | 46 px | full-screen roll result |
| `t-num-xl` | Cinzel Decorative 700 | 34 px | HP display, dialog totals |
| `t-num-lg` | Cinzel Decorative 700 | 24 px | seals, dialog stats |
| `t-num-md` | Cinzel Decorative 700 | 18 px | stat minis, chips |
| `t-num-sm` | Cinzel Decorative 700 | 15 px | docked vitals |
| `t-title` | Cinzel 700 | per-use, +0.06 em | screen & card titles |
| `t-eyebrow` | Cinzel 600 | 11 px, +0.32 em, caps | section eyebrows |
| `t-label-lg/-md/-sm` | Cinzel 600 | 11/10/9 px, +0.28/0.18/0.16 em, caps | UI labels |
| `t-body` | Crimson Pro | 16 px | body copy |
| `t-cap` | Crimson Pro | 13 px | captions/breakdowns |

All numerals `font-variant-numeric: tabular-nums`. Fonts: **Cinzel** (display),
**Cinzel Decorative** (numerals), **Crimson Pro** (body) — Google Fonts.

### 3.4 Space & shape

- Spacing: 8-pt scale `--s-1..--s-8` = 4/8/12/16/20/24/32; gutter 16; safe-top 52;
  **minimum tap target 44 px** (`--tap-min`).
- Radii: `--r-xs 3 / --r-sm 5 / --r-md 8 / --r-lg 12 / --r-pill 999`; slabs 5, cards 4.
  Larger one-offs: basins/cards 12–14, bottom sheets 18 (top corners).

---

## 4. Iconography (`glyphs.jsx`)

Custom angular "carved rune" line icons — 24×24 grid, stroke `currentColor`,
weight 1.6 (1.5–1.7 in dense/large uses), round caps/joins, no fills except tiny dots.
33 glyphs: `altar d20 helm scroll gem dice sword shield heart flame lantern candle snuff
feather eye crop upload download check plus minus chevron back close cog link sync book
vial coin search tag filter users`.
`RuneMedallion` wraps a glyph in a circular recessed stone medallion (hub tiles, 46–56 px).
Class glyph mapping: Fighter→sword, Cleric→shield, Magic-User→vial, Thief→gem.
For React Native: render these exact paths with `react-native-svg`; do **not** substitute
a generic icon set.

---

## 5. Core components (`ui.jsx`, `roster-data.jsx`, `styles.css`)

**Surfaces.** `slab` (raised stone), `slab-recess` (carved inset — stat wells, ribbons),
`parch` (parchment card). `tile` makes any surface tappable: hover −2 px lift +
brightness 1.06, press returns + 0.97.

**Buttons.** `btn` — accent gradient fill, Cinzel caps 13 px/+0.12 em, radius 4,
14×22 padding, inner bevel + rune-glow shadow; press: 1 px down + brightness .96.
`btn-ghost` — transparent, accent-tinted 1 px border, chrome text. `btn-text` — the one
"Cancel" style: bare caps text, faint→dim on hover. `IconButton` — icon-only with
**enforced 44 px floor** and required aria-label; variants bare/outline/recess.

**Stat display.** `Seal` (recessed cell: glyph, `t-num-lg` value, label, optional sub) ·
`StatMini` (label-over-numeral, sizes lg/md/sm) · `Readout` (big glowing numeral +
eyebrow + sub — the one contract for every roll result) · `Meter` (rounded track 6–12 px,
gradient fill in danger/accent/arcane tone + glow).

**AbilityStone.** Hexagonal stone cell (clip-path), aspect 1/1.08: ability code (accent,
9.5 px caps), score (Cinzel Decorative 26), modifier (+green/−red). Variants: empty
(hatched fill, "empty/place" hint), highlight (accent ring + glow, for assignment),
`onAdjust` (invisible +/− tap halves), tappable (whole hex rolls a check/save).

**HpControl** (out of combat): recessed panel — heart glyph + "HIT POINTS" + "drag to
set" hint; centered `t-num-xl` HP (tap → inline numeric input; Enter commits, Esc
cancels); 12 px drag track with 24 px stone thumb ringed in danger; HP ≤ 25 % turns the
numeral/danger glow on. HP always clamps 0..hpMax.

**Tags.** Two primitives (`roster-data.jsx`):
- `Tag` — parchment display pill, 3 treatments (a user tweak): *type* (kind-colored dot +
  tinted fill — ancestry `#3f7d54`, class `#b07424`, align `#5658a0`, system `#7a6a34`,
  custom `#9a4a72`), *accent*, *ink*. Optional remove ×.
- `FacetChip` — dark-chrome selectable chip (32 px): default translucent black + faint
  text; active accent-tinted fill + accent ring. Used in filter bar/sheets.
- Auto tags derive from the sheet (ancestry/class/alignment/system) and cannot be
  removed; custom tags are user-created, shared across heroes.

**Bottom sheet.** Scrim (rgba(6,4,2,.66) + 3 px blur) → stone sheet, top radius 18,
grip bar, title row + recess close button, scrollable body, footer row (Reset ·
"Show N heroes" primary). Rises 24 px/0.3 s.

**Dialogs.** Centered on the same scrim, `popIn` 0.26 s overshoot. Stone dialogs
(~286–300 px wide) for actions; parchment dialogs for fiction content (spell scroll).
Cancel is always `btn-text`.

**SwipeRow** (satchel gear): drag left reveals 78 px action verbs (Equip/Unequip accent,
secondary dark); settles open past 40 % of action width, else closes (0.26 s spring-ish).

**SatchelSection**: collapsible group — chevron (rotates 90°), eyebrow title, gradient
hairline, right-aligned tally ("2 items", "1 burning" accent, "142 gp"); height animates
0.26 s.

**VitalsDock**: 54 px slab pinned at top of the sheet scroll; hidden until the HP panel
scrolls off (sentinel), then slides in (translateY −70→8, fade). Contents: heart + HP
numeral + mini meter (tap scrolls back to top) · divider · AC · INIT.

**CombatBand** (sheet, in-combat): two stone stubs flanking the raised nav d20 —
left "⚔ Actions" (chevron), right RND/HP minis; both toggle a quick-actions panel that
expands above (max-height 0.3 s): INIT + round stepper row · Attack (primary) + Cast
(ghost, disabled when no scroll) · Save / Damage (danger ghost) / Heal (arcane ghost) ·
"End Encounter" text button. Out of combat the band is a single "⚔ Encounter" stub.

---

## 6. Screen specs

### 6.1 Hub ("Altar")
Wordmark block (eyebrow "An Adventurer's Toolkit" · MYTHKEEPER in Cinzel 34/+0.1 em with
torch glow behind · diamond rule with d20). **Your Party**: active-hero parchment card
(portrait, name 18, "Level 3 Fighter · Human", HP/AC/SYS minis, "Active" seal ribbon
top-right, chevron; tap → sheet) + horizontal switcher strip of the other heroes (44 px
portrait chips, first name, "Lv N"; tap = make active) ending in a dashed "+ New" ring.
**The Altar**: 2×2 slab tiles (RuneMedallion + name + one-line desc): Dice Tray / Forge a
Hero / Tomes / Vault. Full-width primary "Quick Roll · d20". **Realm ribbon**: recessed
row — spinning sync glyph while syncing, "Binding to Realm… / Realm Synced", 3 arcane
dots.

### 6.2 Roster
Toolbar: stone search field (44 px, "Search heroes…", clear ×) + "Filters" button with
count badge. Active filters render as removable FacetChips + "Clear all". Diamond-rule
count line ("6 Heroes"). **List layout** (default): expandable parchment cards —
portrait, name + `LVL n` mini-badge, "Thief · Halfling · Knave 2e", HP mini-bar, tag rail
(max 4 + "+N"), chevron. Expanded (max-height 0.32 s): ABILITIES rule → 6-col mini stat
grid (label/score/mod) → AC/Init/Speed defense row → italic notes → actions: "Open sheet"
(primary) · "Make active" (parchment ghost; shows "Active" disabled) · tag icon button.
**Grid layout** (tweak): 2-col compact parchment cards (portrait, name, level+class,
system, HP bar, 2 tags). Active card gets accent ring + "Active" seal in both layouts.
Footer ghost: "Forge a new hero".
**Filter sheet**: Game system chips (OR) · Level (Any / 1–2 / 3–5 / 6+ presets + dual
min/max steppers over a filled range track, 1..10) · Tags grouped Race/Class/Alignment
(auto, dot-colored) + Custom + inline "New tag…" creator (creating from here immediately
filters by it). Footer: Reset · "Show N heroes" (live count). Text search matches
name/class; tag filters AND; systems OR.
**Tag sheet** (per hero): Automatic chips (locked, active) + Custom chips (toggle to
assign) + "Tag for {first}…" creator. **Empty states**: filtered → search glyph,
"No heroes match", *"Loosen the filters, or roll up someone new."*, Clear filters +
Forge; true-empty → users glyph, "No heroes yet", *"The dungeon doesn't wait — roll one
up."*

### 6.3 Character Sheet
Order: parchment **identity banner** (66 px portrait, name 21, "Level · Class · Ancestry
· Alignment", ruleset chip, tag rail, switch-hero icon button top-right) → **Last-roll
chip** (recessed row: "LAST ROLL" eyebrow · label+sub · glowing value; fed by every roll)
→ **vitals** (out of combat: Armour/Init/Speed seals + HpControl; in combat:
CombatVitals — read-only HP numeral (tap to type exact) + meter + Armour/Init/Round row)
→ sticky-dock sentinel → **Abilities** hex grid 3×2, hint "Tap an ability to roll its
check or save" → tab bar **Satchel | Chronicle** → content → Edit (ghost) + Export PDF
(primary; stub).
**Satchel**: collapsible sections *Arms, Light, Consumables, Treasure* (Treasure default
closed). Rows: glyph (accent if usable) · name (+×N) · note line · action chip
("Attack/Drink/Light/Read") or CountStepper for countables. Gear rows are SwipeRows
(equip/unequip; doffing armour −5 AC, updates note "worn/stowed"). **Light sources**: a
LightPanel appears above sections when any source is active — lit rows show flickering
glyph, name, live countdown (h:mm:ss), burn meter, "Guttering" warning under 20 %, Snuff
button; snuffed rows preserve remaining time (Relight / discard ×). Torches (1 h) and
candles (10 min) consume stock when lit; the lantern (4 h) is reusable and toggles
lit⇄snuffed from its row. Burnt-out sources vanish. **Chronicle**: parchment textarea,
body serif 16.
**Ability tap flow**: abilities with a governed save (DEX/CON/INT/WIS per OSE) open a
chooser dialog (Ability Check primary / "Save vs. Breath Attacks…" ghost / Cancel);
STR/CHA roll a check directly. Both resolve through the CompactRollOverlay (§7.3) and
report to the last-roll chip.
**Encounter mode**: entered from the band; hides tabs/actions (focus), swaps vitals to
CombatVitals, HP driven by Damage/Heal dialog (amount stepper ±, quick picks 1/2/4/6/8 or
1/2/5/10, live "14 → 10 / 27 HP" preview), Save opens a 6-ability chooser grid, Attack →
AttackTrayFlow (§7.4), Cast → spell scroll (if stocked). Round counter lives in the band.

### 6.4 Dice Tray
"CHOOSE THE BONES" chip row (d4 d6 d8 d10 d12 d20 d100 — 46 px slab tiles, tap to add,
max 12 dice) → **slate basin** (radius 14, `assets/slate-v2.png` under a cool radial
sheen, deep inset shadows, faint torch glow): empty state (dice glyph, *"Tap the bones to
gather a pool"*) / **idle preview** — the chosen pool rendered by the physics engine at
rest, each die showing its max face, numeral upright to camera / live physics roll /
settled roll + **in-tray result bar** (bottom gradient scrim: hero numeral · "The Bones
Speak"/"✦ Critical ✦"/"Fumble" eyebrow · "(4 + 5 + 2) · 2d6 + 2" breakdown · dismiss ×) —
the tray UI never disappears during a roll; a caption under the basin reads the pool
formula or "Casting…". Pool row: formula readout · MOD stepper (−/value/+) · clear ×.
**Cast the Bones** primary (disabled empty; relabels "Cast Again") + 3D/Fast mode toggle
tile. **Roll Chronicle**: last 8 rolls (label · [rolls] +mod · total, crit teal / fumble
red, newest row accent-tinted).
Crit/fumble = single d20 rolling nat 20/1 (pool rolls don't crit). d100 rolls as
tens+units d10 pair, "00"+"0" = 100.

### 6.5 Builder ("Forge a Hero")
Step rail I–IV (Roman numeral coins, accent when reached, glow on current; connecting
lines fill). **I Identity**: name input (recessed stone), Ancestry 2-col chips (Human,
Elf, Dwarf, Halfling, Half-Orc, Gnome), Game System chips (OSE, Knave 2e, Shadowdark,
Cairn, Dolmenwood). **II Abilities**: generation method picker (radio cards: *3d6 in
order* / *3d6, then assign* / *4d6 drop lowest, assign*) · roller line ("3d6 · down the
line" eyebrow + Roll/Reroll button) · assign modes show a pool of six sorted value chips
(pick up → tap a hex stone to place; placing bumps the occupant back; tap a filled stone
to clear) · hex grid live-updates · method hint caption. **III Calling**: 4 class slab
rows (medallion glyph, name, blurb, "HD d8" chip; accent ring on selection). **IV
Visage**: avatar dropzone (96 px dashed square) + "From Vault" ghost; gold-ring token
preview with crop badge + 3 frame-color swatches. Footer: Back/Cancel ghost + Continue →
"✓ Bind Hero" — creates the hero (level 1, HP = class HD max + CON mod, min 1, AC 12),
makes it active, lands on Roster.

### 6.6 Tomes & Vault
**Tomes**: "Featured Tome" parchment card (book glyph, name, "v3.2 · Core · B/X
compatible · SRD", desc, green "✓ Installed · Active") + slab rows for the library
(scroll glyph, name+version, compat line, desc, size, state button: Download / Update /
✓ Installed ghost; downloading shows arcane progress meter + % — mock ~8 %/160 ms).
**Vault**: 2-col grid — "Add Asset" dashed tile + asset tiles (square avatar / circular
gold-ring token previews, name on bottom gradient, kind chip top-right).

---

## 7. The dice system

Two families, one physical language (all values from `dice-physics.jsx` /
`dice-integration.jsx` — treat the tuned constants as design decisions, not suggestions).

### 7.1 Physics contract (`MkDiceEngine`)
- Renderer: three.js, PerspectiveCamera **fov 40**; cannon-es world **gravity −34 y**,
  solver 16 iterations, step 1/120 s × 8 substeps (no tunnelling).
- Arena: invisible walls just inside the visible basin; side/back inset 0.40, **front
  inset 1.05** (a die can never rest under the near lip); lid plane at y = 9.
- Dice: convex polyhedra of the real solids (d4 tetra, d6 cube, d8 octa, d10 pentagonal
  trapezohedron, d12 dodeca, d20 icosa; d100 = tens+units d10 pair). Mass 1.4,
  **angularDamping 0.5**, linearDamping 0.08. Restitution/friction: die–ground .28/.42,
  die–wall **.68**/.30, die–die .48/.24. Radius scales with pool: 1.55 (1 die) → 0.76
  (7+), × tray-size factor.
- Launch: thrown from one end down the tray's long axis; speed = bound × (5 + rand 0.6);
  spin ±22 rad/s per axis; staggered lateral positions + random drop heights.
- **Settle**: linear vel < 0.5 ∧ angular vel < 0.5 ∧ top-face·up > 0.95, sustained
  **670 ms**. Cocked/stuck dice get a centering nudge after 6 s; hard resolve at 11 s.
- **The value is read from the physics** (top face normal; d4 reads its top vertex;
  opposite faces sum to sides+1). Then a **settle snap** (420 ms cubic ease-out) tweens
  each die perfectly flat and glides the set into a centered grid, wrapped into rows so
  large pools stay in frame; with a bottom result bar the grid seats *above* the label.
- Cameras: `forward` (low, down the tray) and `tray` (near-top-down, slight +z tilt so
  numerals have a defined "up"). Camera glides exponentially (k = 1 − e^(−5·dt)).
- Materials: per-skin canvas atlas — radial-shaded face plates, Cinzel 700 numerals with
  soft drop shadow, **6 and 9 underlined** (d10/d20/units), beveled edges (plate keeps
  80 % of the face), roughness .32 / metalness .10. Lighting: warm ambient + warm key with
  1024 shadow map + cool rim + accent point light. Ground: shadow-only plane (op .42).
- Idle preview (`showRest`): same renderer, no simulation — pool laid flat on a centered
  grid, max face up, numeral upright to camera. **The preview must be visually identical
  to a settled roll.**
- Re-roll safety: every roll carries a generation id; stale results never land.
- Lazy: 3D libs load on first roll; render loop runs only while dice are live.

### 7.2 Fast mode / reduced motion
`mkReducedMotion()` = OS `prefers-reduced-motion` **or** app ambient-motion off (incl.
Table mode). Then: no physics — instant `Math.random` values, results appear immediately
(tray uses the CSS-3D fallback dice in `dice3d.jsx` for the idle pool), sound still plays
via the scheduled burst. The Dice Tray also has an explicit user toggle (3D / Fast).

### 7.3 Compact roll overlay (checks & saves)
Scrim (rgba(5,3,2,.84)) → centered column: system chip ("OSE") · roll name ("WISDOM
CHECK" / "SAVE VS. SPELLS & MAGIC") · monospace formula ("1d20 + 1") · **slate basin
panel 318×196** running a real physics roll (tray camera) · total block (breakdown line
"14 + 1" · glowing `t-num-hero`-scale total 44 px · "✦ Natural 20 ✦" teal / "Natural 1"
red flag) · Reroll ghost + Done primary. While rolling: italic "Casting the bones…".
Reduced motion: basin replaced by static die silhouettes (SVG of the real polyhedron,
skin-tinted radial material) with the final value locked.

### 7.4 Attack tray flow (cinematic, in-combat)
Full-screen scrim (rgba(5,2,2,.88)). Header: item name caps + "Attack · 1d20 + 4".
Phases: **rolling** — full-screen physics arena, forward camera, hint "CASTING THE
BONES…" → **moment** — on settle the camera glides top-down and holds **1.4 s** over the
flattened, grid-seated dice → **card** — the stage glides up 56 px and a stone result
card rises (0.56 s) from the bottom: header (system chip · "Longsword · Attack") · 2-cell
grid: total (33 px numeral + "1d20 + 4 · [11]" mono cap) | outcome cell — **Hit** accent
fill / **Miss** dark / **Crit!** teal fill / **Fumble** danger-tinted, with "vs AC 15".
On hit: damage buttons ("Damage 1d8", "Two-handed 1d10") re-run the same flow with damage
dice; damage card = big glowing sum (46 px) + formula + per-die chips in die material +
"+2" + "Deal **N damage** to the target." Miss: "The blow goes wide — no damage." Footer:
"tap anywhere to dismiss". Attack math: d20 + hitBonus vs target AC; nat 20 always hits
(Crit), nat 1 always misses (Fumble). Results feed the sheet's last-roll chip.
Reduced motion: skip arena + moment entirely — instant values, card only.

### 7.5 Dice sound (`dice-sound.js`)
Synthesized "dice in a wooden tray" — no samples. A **knock** = band-passed noise tick
(~1.7 kHz ± rand) + two decaying woody partials (~250 Hz + 1.5×) + low shell thump on
hard hits, stereo-panned to the die's tray position, through a master low-pass (8.2 kHz)
and a short box-reverb (0.14 s). Physics mode: one knock per real collision, loudness
from impact velocity (ignore < 0.7, full at ~15), throttled to ≥ 14 ms apart. Fast mode:
a scheduled burst — 7+3·n knocks over ~820+90·n ms, ease-out dense→sparse, loud→quiet.
Mutable via the dice-sound setting; first user gesture unlocks audio. For React Native:
port the synth with `react-native-audio-api` (a Web Audio API implementation for RN) or
bake equivalent one-shot samples at several velocities and pan/schedule them with the
same rules.

---

## 8. Motion inventory

All motion is gated: `data-motion="off"` and `prefers-reduced-motion` disable or shorten
everything. Entrances animate transform/opacity *from* hidden to a base visible state.

| Name | Spec | Use |
|---|---|---|
| `rise` | translateY 12→0, 0.5 s cubic-bezier(.2,.7,.2,1) | screen entrance |
| `sheetUp` | translateY 24 + fade, 0.3 s (.2,.8,.2,1) | bottom sheets |
| `popIn` | scale .92→1, 0.26 s (.2,1.3,.4,1) overshoot | dialogs, basin panel |
| `d3dimIn` | fade, 0.24–0.3 s | scrims, result bar |
| `mkdiCardUp` | translateY 26 + scale .97 + fade, 0.56 s (.2,1.1,.35,1) | result cards |
| `torchFlicker` | opacity/scale wobble, 2.6 s loop | ambient torch glow |
| `flameFlicker` | opacity wobble, 1.7 s loop | lit light-source glyphs |
| `pulse` / `spin` | 1.1 s / 1.6 s loops | syncing dot / sync glyph |
| dock slide | translateY −70→8 + fade | VitalsDock |
| collapse | height/max-height 0.26–0.32 s (.3,.8,.3,1) | satchel, hero cards, combat panel |
| swipe settle | transform 0.26 s (.2,.85,.2,1) | SwipeRow |
| meter fill | width 0.25–0.5 s (.2,.7,.2,1) | HP/progress |
| stage glide | top/bottom 1.2 s (.45,0,.25,1) | tray stage under result card |
| camera glide | exponential k = 1−e^(−5dt) | 3D camera |
| settle snap | 420 ms cubic ease-out | dice flatten + grid |
| top-down hold | 1.4 s | attack "moment" beat |

Haptic mapping (React Native, `expo-haptics`): cast/attack trigger → medium impact;
each die knock → selection/light tick (throttled with the sound); result card →
success/heavy for crit, light otherwise.

---

## 9. State model (prototype semantics to reproduce)

- **Tweaks/settings**: `skin` (5), `ambientMotion`, `dice3d`, `tableMode`,
  `rosterLayout` (list/grid), `tagColor` (type/accent/ink), `diceSound`. In the app these
  become user Settings; persist them.
- **Roster**: array of heroes; one `activeId`. Hero: id, name, klass, level, ancestry,
  align, system (+ruleset name), hp/hpMax, ac, init, speed, abilities {STR..CHA}, notes,
  tags[]. HP mutations clamp 0..hpMax. Doffed armour applies −5 AC (derived, not stored).
- **Bag** (consumable counts): heal 2, torch 6, candle 3, scroll 1 — decremented by use;
  adjustable via steppers 0..99.
- **Lights**: [{uid, kind, name, glyph, total s, state lit|snuffed, expires, remaining}];
  1 s tick removes expired lit sources; snuff freezes `remaining`, relight resumes.
- **Filters**: {q, systems[], min 1, max 10, tags[]}; count badge = systems + tags +
  (level narrowed ? 1) + (query ? 1).
- **Custom tags**: shared pool [{id, label}]; case-insensitive dedupe on create.
- **Sync**: cosmetic — any navigation sets `syncing` for 1.9 s.
- Rolls are ephemeral except: dice-tray history (last 8) and the sheet's last-roll chip.

---

## 10. React Native implementation notes (Expo managed, RN 0.8x)

- **Tokens** → a typed token object instanced per Realm Skin (`src/theme/theme.ts`);
  Table mode is a modifier layer over the active skin. CSS `color-mix(a X%, b)` →
  precompute the mixed values in the theme, or a `mix(a, b, X/100)` color helper (with
  `transparent` → `a` at opacity X/100).
- **Fonts**: `expo-font` + `@expo-google-fonts/cinzel`, `/cinzel-decorative`,
  `/crimson-pro`. Letterspacing values above are em-based: `letterSpacing = em × fontSize`.
- **Textures**: stone/parchment/paper noise are inline SVG `feTurbulence` in the
  prototype. Use `@shopify/react-native-skia`'s `Turbulence` shader (its direct
  equivalent) blended soft-light/overlay/multiply at the opacities in `styles.css`.
  `assets/slate-v2.png` ships as-is for the dice basin.
- **Glows/bevels**: Skia layered shadows (including inner shadows); numeral glow = text
  shadow tinted with the numeral's own color.
- **Hex stones**: Skia clip path; parchment/slab cards: shared Skia-backed surface
  components (`Slab`, `Parch`).
- **3D dice**: the hard part. Match the *contract* (§7.1 — real polyhedra, physics-read
  values, settle→flatten→grid, two camera poses, per-skin materials, generation guard).
  Route: `expo-gl` + `three` (the prototype's own three API) with `cannon-es` unchanged
  (pure JS, runs on Hermes); die-face materials come from pre-baked per-skin PNG atlases
  (no runtime canvas). The Fast path (§7.2) is pure RN/Skia and must exist regardless;
  ship it first.
- **Sound**: port §7.5 via `react-native-audio-api`, or bake samples; keep collision
  → knock coupling in physics mode.
- **Sticky vitals dock**: Reanimated scroll handler with a sentinel offset, matching the
  show/hide transform.
- **Swipe rows**: custom horizontal drag via `react-native-gesture-handler` (rows
  reveal, never dismiss). **Bottom sheets**: custom modal matching the shape/scrim/grip,
  animated per §8.
- **Motion**: `react-native-reanimated` encodes the §8 inventory; named curves and
  durations live in `src/theme/motion.ts`.
- **Navigation**: `expo-router` file-based routes with the persistent custom tab bar
  (§1). **Lists**: every scrollable list uses `@shopify/flash-list`. **Safe area**:
  every screen wraps content via `react-native-safe-area-context`.
- **Reduced motion**: respect `AccessibilityInfo.isReduceMotionEnabled` + the in-app
  toggle, mapping to §7.2/§8 behavior (content never hidden behind an unplayed animation).
- **A11y**: every icon-only control has an `accessibilityLabel` (see `IconButton`); tap
  targets ≥ 44; ability hexes/dialog steppers are buttons with labels; Table mode is a
  contrast boost.

## 11. Stubs & out of scope (build the UI, leave TODOs)

Export PDF · avatar upload/crop + "From Vault" picking · Vault "Add Asset" ·
hero Edit (routes to Forge, not prefilled) · real ruleset downloads/content ·
real realm sync/multi-device · Quick Roll preset customization. The tweaks panel and
iOS bezel are prototype scaffolding — their *settings* (skin, table mode, dice mode,
sound, motion, roster layout, tag color) belong in an app Settings surface.
