# Mythkeeper — Design Handoff Package

**Mythkeeper** is a mobile companion app for OSR tabletop RPGs (Old-School Essentials and
friends): keep a roster of characters, run a character sheet at the table, and roll dice —
including a real-time 3D physics dice tray. This package is the complete, self-contained
design for the app, delivered as a working HTML/React prototype plus written documentation.

It is intended to be attached to a coding agent (or handed to a developer) as the
**source of truth for building the React Native app** (Expo managed workflow,
TypeScript, React Native 0.8x).

---

## Contents

| Path | What it is |
|---|---|
| `Mythkeeper.html` | Entry point — open in a browser to run the full interactive prototype |
| `docs/DESIGN SPEC.md` | **The design documentation**: tokens, type, components, screens, dice system, motion, state model, React Native mapping notes |
| `docs/screens/*.png` | Reference screenshots of every screen (captured from this prototype) |
| `styles.css` | Design tokens (all 5 Realm Skins) + every shared CSS component |
| `dice-integration.css` | Styles for the system-driven roll overlays (compact roll, cinematic tray, result cards) |
| `app.jsx` | App shell: routing, roster/HP/light-source state, tweaks (skin picker etc.) |
| `ui.jsx` | Shared chrome & primitives (TopBar, BottomNav, Seal, AbilityStone, HpControl, IconButton, Readout, StatMini…) |
| `glyphs.jsx` | The custom rune icon set (33 glyphs, 24×24 stroke SVG) |
| `roster-data.jsx` | Data model: heroes, game systems, tag taxonomy, filter logic, Tag/FacetChip |
| `screens-hub-dice.jsx` | Hub (home) screen + Dice Tray screen |
| `screens-char.jsx` | Character Sheet (incl. combat mode, satchel, light timers, dialogs), Builder, Tomes, Vault |
| `screens-roster.jsx` | Roster screen: search, filter sheet, tag sheet, list/grid hero cards |
| `dice-physics.jsx` | 3D physics dice engine (three.js + cannon-es), incl. all tuned constants |
| `dice3d.jsx` | CSS-3D dice fallback (used in "Fast" / reduced-motion mode) |
| `dice-integration.jsx` | System-driven roll surfaces: CompactRollOverlay (checks/saves) + AttackTrayFlow (attack → damage) |
| `dice-sound.js` | Synthesized wooden-tray dice audio (Web Audio, no samples) |
| `assets/slate-v2.png` | Slate texture for the dice basin / roll backdrops (ship this asset) |
| `frames/ios-frame.jsx`, `tweaks-panel.jsx` | **Prototype-only scaffolding** — device bezel & design-review tweaks panel. Do not implement in the app. |

## Running the prototype

Open `Mythkeeper.html` in any modern browser. Internet access is required the first time
(React, Babel, Google Fonts, and — on the first 3D roll — three.js/cannon-es load from CDN).

Things to try: switch heroes from the Hub strip · open a hero → tap an ability → roll a
check · start an **Encounter** on the sheet and run Attack → Damage · light a torch and
watch the live burn timer · build a pool in the Dice Tray and cast · filter the Roster.

## How to use this as a build prompt

1. Attach this whole directory to the coding agent.
2. Point it at `docs/DESIGN SPEC.md` first — it is written for that audience and contains
   the React Native mapping notes.
3. State the source-of-truth order: **prototype source code > design spec > screenshots.**
   The JSX/CSS contains the exact values (colors, sizes, timings, physics constants);
   the spec explains intent and structure; screenshots resolve visual ambiguity.

Suggested prompt opener:

> Build the Mythkeeper React Native app from the attached design package. Read
> `docs/DESIGN SPEC.md` fully, then implement screen by screen, lifting exact tokens,
> copy, and behavior from the prototype source files. The HTML prototype is the design
> contract — match it. Where the spec marks something as a stub or out of scope, build
> the UI as shown and leave the capability behind a TODO.

## Notes & caveats

- **Fonts:** Cinzel, Cinzel Decorative, Crimson Pro — all Google Fonts (OFL); in React
  Native use `expo-font` with the `@expo-google-fonts` packages.
- **Sample data** (heroes, inventory, rulesets) in `roster-data.jsx` / `screens-char.jsx`
  is seed/demo content, not a content requirement.
- Earlier explorations (dice integration studies, UI audits, an older parchment-rulebook
  design system) were superseded by this design and are deliberately **not** included.
  This package is internally consistent and self-sufficient.
