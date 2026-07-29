# Mythkeeper — Port Assessment (web prototype → React Native / Expo)

Target: **Expo managed workflow, TypeScript, React Native 0.8x** (latest stable Expo SDK
at scaffold time), iOS-first. The design spec was written for Flutter; this assessment
re-maps it to RN. Source-of-truth order per the handoff: **prototype source → DESIGN
SPEC.md → screen references.**

One library per capability — no alternates.

| # | Prototype capability (source file) | Web tech it uses | React Native replacement |
|---|---|---|---|
| 1 | 3D dice rendering (`dice-physics.jsx` `MkDiceEngine`) | three.js 0.161 WebGL via CDN | **expo-gl + three** — `THREE.WebGLRenderer` on the Expo GL context. Geometry builders, settle logic, cameras, lighting port ~1:1 (same three API). |
| 2 | Dice physics (`dice-physics.jsx`) | cannon-es 0.20 ESM via CDN | **cannon-es, unchanged** — pure JS, runs on Hermes; becomes an npm dependency. All tuned constants keep their values (spec §7.1: they are design decisions). |
| 3 | Die face materials (`mkdpMaterial`/`mkdpNumeral`) | 2D `<canvas>` texture atlas drawn at runtime | **Baked PNG atlases** — a Node script (`tools/bake-dice-atlases.mjs`, node-canvas port of the same drawing code) pre-renders per-skin atlases (5 skins × 6 solids) into `assets/dice/`; loaded as three textures. Removes the only `<canvas>` dependency. |
| 4 | Dice audio synth (`dice-sound.js`) | Web Audio API (oscillators, biquad, convolver) | **react-native-audio-api** (Software Mansion's Web Audio implementation) — the synth ports near-verbatim, keeping collision→knock coupling and the fast-mode scheduled burst (spec §7.5). |
| 5 | Material surfaces: stone/parchment noise, inset bevels, blend modes, radial glows (`styles.css`) | SVG `feTurbulence`, layered `box-shadow`, `color-mix`, blend modes | **@shopify/react-native-skia** — `Turbulence` shader is the direct `feTurbulence` equivalent; Skia covers blend modes, inner shadows, glow blurs, and the hexagonal `AbilityStone` clip path. |
| 6 | CSS-3D fallback dice for Fast mode (`dice3d.jsx`) | DOM 3D transforms + backface culling | **Skia 2.5D re-implementation** — the polyhedra/projection/key-light math (`POLY`, `orientFor`, `LIGHT`, `CAM`) ports as-is; faces render as shaded Skia paths instead of transformed divs. |
| 7 | Fonts (Cinzel, Cinzel Decorative, Crimson Pro) | Google Fonts CDN `<link>` | **expo-font + @expo-google-fonts/cinzel, /cinzel-decorative, /crimson-pro** — bundled, loaded at root layout. Letterspacing: em × fontSize (spec §10). |
| 8 | Rune glyph set, 33 icons (`glyphs.jsx`) | Inline SVG `<path>` | **react-native-svg** — paths, stroke weights, caps port verbatim. No generic icon set substitution (spec §4). |
| 9 | Motion inventory (spec §8, `styles.css` keyframes) | CSS transitions/keyframes | **react-native-reanimated** — one animation module encoding the named curves/durations (`rise`, `sheetUp`, `popIn`, `collapse`, torch flicker, etc.), gated by the reduced-motion rules (§7.2). |
| 10 | Drag gestures: `SwipeRow` reveal, HP drag track, stepper holds | Pointer events | **react-native-gesture-handler** (+ Reanimated worklets). SwipeRow stays a custom drag — reveal, never dismiss (spec §10). |
| 11 | Scrim blur (3 px backdrop blur on sheets/dialogs) | `backdrop-filter` | **expo-blur** for scrims; Skia handles all other glow/blur effects. |
| 12 | Haptics (spec §8 mapping) | n/a (prototype is silent) | **expo-haptics** — cast/attack = medium impact, per-knock = light tick throttled with sound, result card = success/heavy on crit. |
| 13 | Routing + screen state machine (`app.jsx` `go()`) | React state switch | **expo-router** file-based tabs + pushed screens (repo convention). |
| 14 | Scrollable lists (roster, tomes library, vault grid, roll history) | DOM scroll + map | **@shopify/flash-list** (repo convention — no FlatList/ScrollView+map). |
| 15 | App state + persistence (`app.jsx` useState; tweaks localStorage) | In-memory + localStorage | **zustand + @react-native-async-storage/async-storage** — stores for roster/active hero, bag, lights, settings (skin, tableMode, dice3d, sound, motion, rosterLayout, tagColor — spec §9 says persist). |
| 16 | Safe area (fake iOS bezel in `frames/ios-frame.jsx`) | Prototype scaffolding | **react-native-safe-area-context** on every screen (repo convention). The bezel + tweaks panel are NOT ported; tweak settings become a Settings sheet. |
| 17 | Slate basin texture (`assets/slate-v2.png`, 640×640) | Static asset | **Ships as-is** (already imported, integrity-verified). |

## Risk ranking

1. **expo-gl + three engine port (P4)** — GL context lifecycle on RN, texture upload,
   frame-loop discipline. Mitigations: isolated work package merged last; baked atlases
   remove runtime canvas entirely; the spec's own directive ("the Fast path is pure UI
   and must exist regardless; ship it first") means every other package functions on the
   fast-mode fallback before the engine lands.
2. **react-native-audio-api synth fidelity** — if any Web Audio node behaves differently,
   fallback within the same package is baking one-shot knock samples at 3–4 velocities
   and keeping the identical scheduling/panning rules (explicitly sanctioned by spec §7.5).
3. **Skia turbulence match** — Skia's Perlin turbulence parameters differ slightly from
   SVG's; the design-fidelity reviewer compares against reference PNGs and the tuned
   values live in one theme file.

## Version pins

- Expo SDK: latest stable at scaffold (React Native 0.8x — verified at install).
- three: ^0.161 (match prototype). cannon-es: ^0.20.0 (match prototype).
- All other libs: Expo SDK-compatible versions via `npx expo install`.
