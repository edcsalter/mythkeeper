// screens-hub-dice.jsx — Home Hub + 3D Dice Roller
const { useState: useStateHD, useEffect: useEffectHD, useRef: useRefHD } = React;

/* ===== shared sample data (exported) ================================= */
const HERO = {
  name: "Aldric Thorne",
  klass: "Fighter", level: 3, ancestry: "Human", align: "Lawful",
  hp: 14, hpMax: 27, ac: 16, init: "+1", speed: 30,
  ruleset: "Old-School Essentials",
  abilities: { STR: 16, DEX: 12, CON: 14, INT: 9, WIS: 11, CHA: 13 },
  inventory: [
    { name: "Longsword", note: "1d8 · two-handed 1d10", glyph: "sword" },
    { name: "Chainmail & Shield", note: "AC 16", glyph: "shield" },
    { name: "Torches ×6", note: "Light 30ft · 1 turn", glyph: "flame" },
    { name: "Healing Draught ×2", note: "Restore 2d4+2", glyph: "vial" },
    { name: "Gold Pieces", note: "142 gp", glyph: "coin" },
  ],
  notes: "Sworn to the Order of the Pale Lantern. Seeking the lost reliquary beneath Greywarden Keep. Owes a debt to the river-witch Maelis.",
};

window.HERO = HERO;

/* ===== HOME / HUB ==================================================== */
function HubScreen({ go, sync, hero, roster, onOpen, onSelect }) {
  const tiles = [
    { id: "dice", glyph: "d20", name: "Dice Tray", desc: "Cast the bones" },
    { id: "builder", glyph: "flame", name: "Forge a Hero", desc: "New character" },
    { id: "rulesets", glyph: "scroll", name: "Tomes", desc: "Rule modules" },
    { id: "assets", glyph: "gem", name: "Vault", desc: "Avatars & tokens" },
  ];
  return (
    <div className="mk-screen rise">
      {/* hero wordmark */}
      <div style={{ position: "relative", padding: "10px 20px 6px", textAlign: "center" }}>
        <div className="mk-torch" style={{ top: -120, left: "50%", transform: "translateX(-50%)" }} />
        <div className="t-eyebrow" style={{ marginBottom: 8 }}>An Adventurer's Toolkit</div>
        <div className="t-title" style={{ fontSize: 34, letterSpacing: "0.1em",
          textShadow: "0 2px 14px var(--rune-glow)" }}>MYTHKEEPER</div>
        <div style={{ marginTop: 8 }} className="rule">
          <Glyph name="d20" size={15} style={{ color: "var(--accent)" }} />
        </div>
      </div>

      {/* your party — active hero card + quick switcher strip */}
      <div style={{ padding: "8px 16px 4px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <span className="t-eyebrow" style={{ color: "var(--accent)" }}>Your Party</span>
          <button onClick={() => go("roster")} style={{ display: "inline-flex", alignItems: "center", gap: 5,
            background: "transparent", border: "none", cursor: "pointer", fontFamily: "var(--font-display)",
            fontSize: 10.5, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--accent)" }}>
            All {roster.length} <Glyph name="chevron" size={12} />
          </button>
        </div>

        <button className="parch tile mk-hero-card active" onClick={() => onOpen(hero.id)} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 14, padding: 14, textAlign: "left" }}>
          <span className="mk-active-seal"><Glyph name="check" size={10} /> Active</span>
          <window.HeroPortrait hero={hero} size={58} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18,
              color: "var(--ink)", letterSpacing: "0.02em" }}>{hero.name}</div>
            <div style={{ fontSize: 14, color: "var(--ink-2)" }}>
              Level {hero.level} {hero.klass} · {hero.ancestry}
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 7 }}>
              <MiniStat label="HP" value={`${hero.hp}/${hero.hpMax}`} />
              <MiniStat label="AC" value={hero.ac} />
              <MiniStat label="SYS" value={systemShort(hero.system)} />
            </div>
          </div>
          <span className="glyph" style={{ color: "var(--parch-edge)" }}><Glyph name="chevron" size={18} /></span>
        </button>

        {roster.length > 1 && (
          <div className="mk-party-strip">
            {roster.filter(h => h.id !== hero.id).map(h => (
              <button key={h.id} className="mk-party-chip" onClick={() => onSelect(h.id)} title={"Switch to " + h.name}>
                <window.HeroPortrait hero={h} size={44} />
                <span className="mk-party-name">{h.name.split(" ")[0]}</span>
                <span className="mk-party-lv">Lv {h.level}</span>
              </button>
            ))}
            <button className="mk-party-chip" onClick={() => go("builder")} title="Forge a hero">
              <span className="mk-party-add-ring"><Glyph name="plus" size={20} /></span>
              <span className="mk-party-name" style={{ color: "var(--accent)" }}>New</span>
            </button>
          </div>
        )}
      </div>

      {/* command grid */}
      <div style={{ padding: "14px 16px 6px" }}>
        <SectionLabel>The Altar</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {tiles.map((t, i) => (
            <button key={t.id} className="slab tile" onClick={() => go(t.id)} style={{
              padding: "18px 14px 16px", display: "flex", flexDirection: "column", gap: 10,
              alignItems: "flex-start", minHeight: 120,
            }}>
              <RuneMedallion name={t.glyph} size={46} active={i === 0} />
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15,
                  color: "var(--chrome-text)", letterSpacing: "0.04em" }}>{t.name}</div>
                <div style={{ fontSize: 13, color: "var(--chrome-faint)" }}>{t.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* quick roll strip */}
      <div style={{ padding: "10px 16px 4px" }}>
        <button className="btn" onClick={() => go("dice")} style={{ width: "100%",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <Glyph name="dice" size={18} /> Quick Roll · d20
        </button>
      </div>

      {/* realm sync ribbon */}
      <div style={{ padding: "16px 16px 4px" }}>
        <RealmRibbon sync={sync} />
      </div>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <span style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
      <span style={{ fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 16, color: "var(--ink)" }}>{value}</span>
      <span style={{ fontFamily: "var(--font-display)", fontSize: 9, letterSpacing: "0.16em",
        textTransform: "uppercase", color: "var(--ink-2)" }}>{label}</span>
    </span>
  );
}

function RealmRibbon({ sync }) {
  const syncing = sync === "syncing";
  return (
    <div className="slab-recess" style={{ padding: "12px 14px", display: "flex",
      alignItems: "center", gap: 12, borderRadius: 6 }}>
      <span className="glyph" style={{ color: syncing ? "var(--accent)" : "var(--accent-2)",
        filter: "drop-shadow(0 0 6px currentColor)" }}>
        <Glyph name="sync" size={20} style={{ animation: syncing ? "spin 1.6s linear infinite" : "none" }} />
      </span>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 12, letterSpacing: "0.1em",
          color: "var(--chrome-text)", textTransform: "uppercase" }}>
          {syncing ? "Binding to Realm…" : "Realm Synced"}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--chrome-faint)" }}>
          {syncing ? "Sealing 2 changes across the ether" : "3 devices · last bound 2 min ago"}
        </div>
      </div>
      <span style={{ display: "flex", gap: 4 }}>
        {[0,1,2].map(i => (
          <span key={i} style={{ width: 6, height: 6, borderRadius: "50%",
            background: "var(--accent-2)", opacity: syncing ? 0.4 : 0.9,
            boxShadow: "0 0 6px var(--accent-2)" }} />
        ))}
      </span>
    </div>
  );
}

/* ===== 3D DICE ROLLER =============================================== */
const DICE_TYPES = [
  { d: 4, sides: 4 }, { d: 6, sides: 6 }, { d: 8, sides: 8 },
  { d: 10, sides: 10 }, { d: 12, sides: 12 }, { d: 20, sides: 20 }, { d: 100, sides: 100 },
];

function DiceScreen({ animated, setAnimated }) {
  const [pool, setPool] = useStateHD([{ sides: 20, id: 1 }]);
  const [mod, setMod] = useStateHD(0);
  const [roll, setRoll] = useStateHD(null);   // active in-tray roll (rolls in place, UI stays)
  const [history, setHistory] = useStateHD([
    { label: "2d6 + 2", rolls: [4, 5], mod: 2, total: 11, crit: false },
    { label: "d20", rolls: [20], mod: 0, total: 20, crit: true },
    { label: "d20 + 5", rolls: [8], mod: 5, total: 13, crit: false },
  ]);
  const pendingRef = useRefHD(null);   // generation guard — stale rolls never land

  const addDie = (sides) => { cancelRoll(); setPool(p => p.length >= 12 ? p : [...p, { sides, id: Date.now() + Math.random() }]); };
  const clearPool = () => { cancelRoll(); setPool([]); };
  const changeMod = (u) => { cancelRoll(); setMod(u); };
  const cancelRoll = () => { pendingRef.current = null; setRoll(null); };

  /* shared tail: totals, crit/fumble flags, history — unchanged semantics */
  const settleRoll = (finals, curMod, label, gen, physics) => {
    const sum = finals.reduce((a, b) => a + b.value, 0) + curMod;
    const crit = finals.length === 1 && finals[0].sides === 20 && finals[0].value === 20;
    const fumble = finals.length === 1 && finals[0].sides === 20 && finals[0].value === 1;
    setRoll({ dice: finals, mod: curMod, seed: gen, rolling: false, total: sum, crit, fumble, label, physics });
    setHistory(h => [{ label, rolls: finals.map(f => f.value), mod: curMod, total: sum, crit, fumble }, ...h].slice(0, 8));
  };

  const cast = (curPool, curMod) => {
    if (!curPool.length) return;
    const label = summarize(curPool, curMod);
    const gen = Date.now() + Math.random();
    const physics = animated && !(window.mkReducedMotion && window.mkReducedMotion());
    if (!physics) {
      // fast mode: instant Math.random result, exactly as before
      if (window.MKSound) window.MKSound.roll(curPool.length);
      const finals = curPool.map(d => ({ sides: d.sides, value: 1 + Math.floor(Math.random() * d.sides) }));
      pendingRef.current = null;
      settleRoll(finals, curMod, label, gen, false);
      return;
    }
    // 3D mode: launch the cannon-es roll; the values come back from the
    // settled dice via onPhysicsSettle (a re-cast cancels this generation)
    pendingRef.current = { gen, pool: curPool, mod: curMod, label };
    setRoll({ dice: curPool.map(d => ({ sides: d.sides })), mod: curMod, seed: gen, rolling: true, label, physics: true });
  };
  const onPhysicsSettle = (gen) => (values) => {
    const p = pendingRef.current;
    if (!p || p.gen !== gen) return;   // cancelled or superseded
    pendingRef.current = null;
    settleRoll(p.pool.map((d, i) => ({ sides: d.sides, value: values[i] })), p.mod, p.label, gen, true);
  };
  const castNow = () => cast(pool, mod);

  // calm preview of the chosen pool — each die rests showing its emblem face
  const previewDice = pool.map(d => ({ sides: d.sides, value: d.sides === 100 ? 100 : d.sides }));
  // the idle preview should render in the SAME style the cast will use:
  // physics-resin when 3D mode is on, the CSS-3D fallback in Fast/reduced.
  const physicsPreview = animated && !(window.mkReducedMotion && window.mkReducedMotion());
  const previewSig = "prev:" + pool.map(d => d.sides).join(",");

  return (
    <React.Fragment>
    <div className="mk-screen rise" style={{ display: "flex", flexDirection: "column" }}>
      {/* die selector */}
      <div style={{ padding: "6px 14px 2px" }}>
        <SectionLabel>Choose the Bones</SectionLabel>
        <div style={{ display: "flex", gap: 7, overflowX: "auto", paddingBottom: 6, scrollbarWidth: "none" }}>
          {DICE_TYPES.map(t => (
            <button key={t.d} className="slab tile" onClick={() => addDie(t.sides)} style={{
              flex: "0 0 auto", width: 46, height: 46, display: "grid", placeItems: "center",
              borderRadius: 8, padding: 0,
            }}>
              <span style={{ fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 14,
                color: "var(--accent)" }}>d{t.d}</span>
            </button>
          ))}
        </div>
      </div>

      {/* dice basin — resting preview of the pool */}
      <div style={{ position: "relative", zIndex: 6, margin: "6px 14px", flex: "0 0 auto",
        minHeight: 224, borderRadius: 14, overflow: "hidden",
        backgroundImage: "radial-gradient(115% 85% at 47% 42%, rgba(150,168,168,0.12), rgba(0,0,0,0) 58%), url('assets/slate-v2.png')",
        backgroundSize: "cover, cover", backgroundPosition: "center, center",
        boxShadow: "inset 0 6px 22px rgba(0,0,0,0.82), inset 0 0 60px rgba(0,0,0,0.6), inset 0 0 0 2px var(--stone-edge), inset 0 0 0 6px color-mix(in oklab, var(--stone) 60%, transparent)" }}>
        <div className="mk-torch" style={{ top: -150, left: "50%", transform: "translateX(-50%)", width: 260, height: 260, opacity: 0.22 }} />
        {!pool.length ? (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center",
            textAlign: "center", color: "var(--chrome-faint)" }}>
            <div>
              <Glyph name="dice" size={40} style={{ opacity: 0.5 }} />
              <div style={{ marginTop: 8, fontFamily: "var(--font-body)", fontSize: 14, fontStyle: "italic" }}>
                Tap the bones to gather a pool
              </div>
            </div>
          </div>
        ) : roll ? (
          roll.physics ? (
            <PhysicsDiceArena dice={roll.dice} rollId={roll.seed} camera="tray"
              labelInset={0.40} onSettle={onPhysicsSettle(roll.seed)} />
          ) : (
            <DiceField3D dice={roll.dice} rolling={false} seed={roll.seed}
              R={roll.dice.length === 1 ? 40 : roll.dice.length > 6 ? 22 : 30} />
          )
        ) : (
          physicsPreview ? (
            <PhysicsDiceArena dice={previewDice} rollId={previewSig} camera="tray" preview />
          ) : (
            <DiceField3D dice={previewDice} rolling={false} seed={pool.length} R={pool.length > 6 ? 24 : 30} />
          )
        )}

        {/* result reads out inside the tray — the rest of the UI never disappears */}
        {roll && !roll.rolling && (
          <RollResultBar roll={roll} onClose={() => setRoll(null)} />
        )}

        {/* idle pool label (hidden once a result is shown) */}
        {(!roll || roll.rolling) && (
          <div style={{ position: "absolute", bottom: 9, left: 0, right: 0, textAlign: "center",
            fontFamily: "var(--font-display)", fontSize: 10, letterSpacing: "0.24em",
            textTransform: "uppercase", color: "var(--chrome-faint)", pointerEvents: "none" }}>
            {roll ? "Casting…" : pool.length ? summarize(pool, mod) : ""}
          </div>
        )}
      </div>

      {/* pool + modifier controls */}
      <div style={{ padding: "2px 14px", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ flex: 1, fontFamily: "var(--font-body)", fontSize: 15, color: "var(--chrome-text)" }}>
          <span style={{ color: "var(--chrome-faint)", fontSize: 11, letterSpacing: "0.18em",
            textTransform: "uppercase", fontFamily: "var(--font-display)", marginRight: 8 }}>Pool</span>
          {pool.length ? summarize(pool, mod) : "—"}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ fontSize: 11, color: "var(--chrome-faint)", letterSpacing: "0.16em",
            textTransform: "uppercase", fontFamily: "var(--font-display)" }}>Mod</span>
          <Stepper value={mod} onChange={changeMod} />
        </div>
        <button className="tile" onClick={clearPool} aria-label="Clear dice pool" style={{ background: "transparent",
          color: "var(--chrome-faint)", border: "1px solid color-mix(in oklab, var(--accent) 22%, transparent)",
          borderRadius: 6, width: 44, height: 44, display: "grid", placeItems: "center" }}>
          <Glyph name="close" size={14} />
        </button>
      </div>

      {/* roll button + mode */}
      <div style={{ padding: "8px 14px 4px", display: "flex", gap: 10, alignItems: "center" }}>
        <button className="btn" onClick={castNow} disabled={!pool.length} style={{ flex: 1,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          opacity: !pool.length ? 0.45 : 1 }}>
          <Glyph name="d20" size={18} /> {roll ? "Cast Again" : "Cast the Bones"}
        </button>
        <button className="tile" onClick={() => setAnimated(a => !a)} title="Toggle physics dice" style={{
          background: "var(--stone-2)", borderRadius: 8, padding: "0 12px", height: 48,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          boxShadow: "inset 0 0 0 1px var(--stone-edge)", color: animated ? "var(--accent)" : "var(--chrome-faint)" }}>
          <Glyph name="dice" size={18} />
          <span style={{ fontSize: 8, letterSpacing: "0.12em", fontFamily: "var(--font-display)",
            textTransform: "uppercase", marginTop: 2 }}>{animated ? "3D" : "Fast"}</span>
        </button>
      </div>

      {/* history */}
      <div style={{ padding: "14px 16px 6px" }}>
        <SectionLabel>Roll Chronicle</SectionLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {history.map((h, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10,
              padding: "9px 12px", borderRadius: 6,
              background: i === 0 ? "color-mix(in oklab, var(--accent) 10%, transparent)" : "rgba(0,0,0,0.22)",
              boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.3)" }}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 12, letterSpacing: "0.06em",
                color: "var(--chrome-dim)", flex: 1 }}>{h.label}</span>
              <span style={{ fontSize: 12, color: "var(--chrome-faint)" }}>
                [{h.rolls.join(", ")}]{h.mod ? (h.mod > 0 ? ` +${h.mod}` : ` ${h.mod}`) : ""}
              </span>
              <span className="t-num-md" style={{ minWidth: 34, textAlign: "right",
                color: h.crit ? "var(--accent-2)" : h.fumble ? "var(--danger)" : "var(--accent)" }}>{h.total}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

      {/* roll now happens inside the tray — no full-screen takeover */}
    </React.Fragment>
  );
}

/* ===== in-tray result readout — total + breakdown, stays inside the basin */
function RollResultBar({ roll, onClose }) {
  const { total, crit, fumble, dice, mod, label } = roll;
  const tone = crit ? "var(--accent-2)" : fumble ? "var(--danger)" : "var(--accent)";
  const breakdown = dice.map(d => d.value).join(" + ") + (mod ? (mod > 0 ? " + " + mod : " − " + Math.abs(mod)) : "");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 4,
      padding: "26px 14px 12px", display: "flex", alignItems: "flex-end", gap: 12, pointerEvents: "none",
      background: "linear-gradient(to top, rgba(6,7,8,0.94) 16%, rgba(6,7,8,0.6) 52%, rgba(0,0,0,0))",
      animation: "d3dimIn .3s ease both" }}>
      <span className="t-num-hero" style={{ lineHeight: 0.8,
        color: tone, textShadow: "0 0 20px currentColor", flexShrink: 0 }}>{total}</span>
      <div style={{ flex: 1, minWidth: 0, paddingBottom: 4 }}>
        <div className="t-eyebrow" style={{ display: "block", color: tone }}>
          {crit ? "✦ Critical ✦" : fumble ? "Fumble" : "The Bones Speak"}
        </div>
        <div style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--chrome-dim)",
          lineHeight: 1.25, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          ({breakdown}) · {label}
        </div>
      </div>
      <IconButton glyph="close" label="Dismiss roll" size={14} variant="outline" onClick={onClose}
        style={{ pointerEvents: "auto", flexShrink: 0 }} />
    </div>
  );
}

function Stepper({ value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", borderRadius: 6, overflow: "hidden",
      background: "var(--stone-2)", boxShadow: "inset 0 0 0 1px var(--stone-edge)" }}>
      <button className="tile" onClick={() => onChange(v => v - 1)} style={stepBtn}>
        <Glyph name="minus" size={13} /></button>
      <span style={{ minWidth: 34, textAlign: "center", fontFamily: "var(--font-numeral)",
        fontWeight: 700, fontSize: 16, color: "var(--chrome-text)" }}>
        {value > 0 ? "+" + value : value}</span>
      <button className="tile" onClick={() => onChange(v => v + 1)} style={stepBtn}>
        <Glyph name="plus" size={13} /></button>
    </div>
  );
}
const stepBtn = { background: "transparent", color: "var(--accent)", width: 44, height: 44,
  display: "grid", placeItems: "center", border: "none", cursor: "pointer" };

function summarize(pool, mod) {
  const counts = {};
  pool.forEach(d => counts[d.sides] = (counts[d.sides] || 0) + 1);
  const parts = Object.keys(counts).sort((a, b) => a - b)
    .map(s => `${counts[s]}d${s}`);
  let str = parts.join(" + ");
  if (mod) str += mod > 0 ? ` + ${mod}` : ` − ${Math.abs(mod)}`;
  return str || "—";
}

Object.assign(window, { HubScreen, DiceScreen });
