// dice-integration.jsx — system-driven roll surfaces (from the approved
// Dice Integration Studies). Two surfaces, one family:
//   1) CompactRollOverlay — die-silhouette + cycling value (checks/saves)
//   2) AttackTrayFlow — cinematic 3D tray: forward roll → top-down result
//      moment → system-driven result card (attack vs AC, then damage).
// Dice (shape · sides · count) follow the character's system; all colors
// read the active Realm Skin tokens.

/* ---- die silhouettes: the 2D shape of each actual polyhedron -------- */
const MKDI_D20 = (() => {
  const CX = 50, CY = 50;
  const outer = Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180; return [CX + 44 * Math.cos(a), CY + 44 * Math.sin(a)]; });
  const inner = Array.from({ length: 5 }, (_, i) => { const a = (i * 72 - 54) * Math.PI / 180; return [CX + 20 * Math.cos(a), CY + 20 * Math.sin(a)]; });
  const pts = (arr) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const seams = inner.map(([ix, iy], i) => [ix, iy, outer[i * 2 + 1][0], outer[i * 2 + 1][1]]);
  return { outer: pts(outer), inner: pts(inner), seams };
})();

const MKDI_SHAPES = {
  4:  { outer: "50,8 92,88 8,88", seams: [[50, 8, 50, 60], [8, 88, 50, 60], [92, 88, 50, 60]],
        numCY: 64, font: 26 },
  6:  { outer: "16,16 84,16 84,84 16,84", seams: [], numCY: 50, font: 36 },
  8:  { outer: "50,4 88,30 88,70 50,96 12,70 12,30",
        seams: [[12, 30, 88, 30], [12, 70, 88, 70], [50, 4, 50, 30], [50, 96, 50, 70]],
        numCY: 50, font: 36 },
  10: { outer: "50,5 87,37 68,73 50,95 32,73 13,37",
        front: "50,5 87,37 50,58 13,37",
        seams: [[50, 58, 68, 73], [50, 58, 32, 73], [50, 58, 50, 95]],
        numCY: 38, font: 30 },
  12: { outer: "50,4 89,31 75,92 25,92 11,31",
        seams: [[50, 4, 50, 34], [11, 31, 36, 48], [89, 31, 64, 48], [36, 48, 64, 48], [36, 48, 25, 92], [64, 48, 75, 92]],
        numCY: 62, font: 28 },
  20: { outer: MKDI_D20.outer, inner: MKDI_D20.inner, seams: MKDI_D20.seams, numCY: 51, font: 34 },
};

function MkDieSilhouette({ sides, id, size = 120 }) {
  const sh = MKDI_SHAPES[sides] || MKDI_SHAPES[20];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <radialGradient id={id} cx="36%" cy="30%" r="64%">
          <stop offset="0%" className="mkdi-grad-hi"></stop>
          <stop offset="42%" className="mkdi-grad-base"></stop>
          <stop offset="100%" className="mkdi-grad-deep"></stop>
        </radialGradient>
      </defs>
      <polygon points={sh.outer} fill={`url(#${id})`} className="mkdi-stroke" strokeWidth="2.2" strokeLinejoin="round"></polygon>
      {sh.front && <polygon points={sh.front} className="mkdi-front" strokeWidth="1.2" opacity="0.7"></polygon>}
      {sh.inner && <polygon points={sh.inner} fill="none" className="mkdi-stroke" strokeWidth="1.4" opacity="0.5"></polygon>}
      {sh.seams.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} className="mkdi-stroke" strokeWidth="1" opacity="0.34"></line>)}
      <ellipse cx="36" cy="28" rx="10" ry="7" fill="#fff" fillOpacity="0.16"></ellipse>
    </svg>
  );
}

/* one die: value randomizes in place (gold) over its own silhouette,
   then locks (skin text color) on settle */
function MkCyclingDie({ sides, id, active, value, size = 120, interval = 75 }) {
  const [n, setN] = React.useState(value);
  React.useEffect(() => {
    if (!active) { setN(value); return; }
    setN(1 + Math.floor(Math.random() * sides));
    const t = setInterval(() => setN(1 + Math.floor(Math.random() * sides)), interval);
    return () => clearInterval(t);
  }, [active, value, sides, interval]);
  const sh = MKDI_SHAPES[sides] || MKDI_SHAPES[20];
  return (
    <div className="mkdi-diecell" style={{ width: size, height: size }}>
      <MkDieSilhouette sides={sides} id={id} size={size}></MkDieSilhouette>
      <span className={"mkdi-dienum" + (active ? " cycling" : "")}
        style={{ top: sh.numCY + "%", fontSize: sh.font * (size / 120) }}>{active ? n : value}</span>
    </div>
  );
}

/* reduced motion: honor the OS setting and the app's table-mode/motion tweak */
function mkReducedMotion() {
  const mq = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const app = document.querySelector(".mk-app");
  return mq || (app && app.dataset.motion === "off");
}

const mkMod = (m) => (m >= 0 ? "+ " + m : "\u2212 " + Math.abs(m));

/* ===== Surface 1 · compact roll ====================================== */
/* dice: [{ sides }] — count and sides come from the action (the system).
   The roll itself is now a real cannon-es physics simulation; the value
   is read off the settled dice and resolved through the same onResolve
   path as before. Reduced motion keeps the instant Math.random path. */
function CompactRollOverlay({ system = "OSE", name, dice, mod = 0, onResolve, onClose }) {
  const reduce = React.useMemo(mkReducedMotion, []);
  const fresh = () => dice.map(d => 1 + Math.floor(Math.random() * d.sides));
  const [st, setSt] = React.useState(() => (reduce
    ? { values: fresh(), phase: "result", seed: 1 }
    : { values: null, phase: "rolling", seed: 1 }));

  const values = st.values || [];
  const sum = values.reduce((a, b) => a + b, 0);
  const total = sum + mod;
  const single20 = dice.length === 1 && dice[0].sides === 20;
  const crit = single20 && values[0] === 20;
  const fumble = single20 && values[0] === 1;
  const formula = dice.length + "d" + dice[0].sides + " " + mkMod(mod);

  /* the physics hands values back; stale generations are ignored */
  const settle = (seed) => (vals) => setSt(s =>
    (s.seed !== seed || s.phase !== "rolling") ? s : { ...s, values: vals, phase: "result" });

  React.useEffect(() => {
    if (st.phase === "result" && st.values && onResolve)
      onResolve({ values: st.values, total, crit, fumble });
  }, [st.phase, st.values]); // eslint-disable-line react-hooks/exhaustive-deps

  /* reduced-motion has no physics tray to ring, so voice the roll directly */
  React.useEffect(() => {
    if (reduce && window.MKSound) window.MKSound.roll(dice.length);
  }, [st.seed]); // eslint-disable-line react-hooks/exhaustive-deps

  /* rerolling mid-roll is allowed — the new seed cancels the pending one */
  const reroll = () => setSt(reduce
    ? { values: fresh(), phase: "result", seed: Date.now() }
    : { values: null, phase: "rolling", seed: Date.now() });

  const settled = st.phase === "result" && !!st.values;
  const size = dice.length > 1 ? 96 : 124;
  const tone = crit ? " crit" : fumble ? " fumble" : "";
  return (
    <React.Fragment>
      <div className="mkdi-scrim" onClick={onClose}></div>
      <div className="mkdi-compact" onClick={onClose}>
        <div onClick={(e) => e.stopPropagation()}
          style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div className="mkdi-head">
            <span className="mkdi-osys">{system}</span>
            <div className="mkdi-rollname">{name}</div>
            <div className="mkdi-formula">{formula}</div>
          </div>
          {reduce ? (
            <div className="mkdi-bigdie">
              {dice.map((d, i) => (
                <MkCyclingDie key={st.seed + ":" + i} sides={d.sides} id={"mkdi-c" + i}
                  active={false} value={values[i]} size={size}></MkCyclingDie>
              ))}
            </div>
          ) : (
            <div className="mkdi-arena-panel">
              <PhysicsDiceArena dice={dice} rollId={st.seed} camera="tray"
                onSettle={settle(st.seed)}></PhysicsDiceArena>
            </div>
          )}
          <div className="mkdi-tot">
            {settled ? (
              <React.Fragment>
                <div className="lab">{values.join(" + ")} {mkMod(mod)}</div>
                <div className={"big" + tone}>{total}</div>
                <div className="mkdi-flag" style={{ color: crit ? "var(--accent-2)" : "var(--danger)" }}>
                  {crit ? "\u2726 Natural 20 \u2726" : fumble ? "Natural 1" : ""}
                </div>
              </React.Fragment>
            ) : (
              <div className="mkdi-rolling-note">Casting the bones{"\u2026"}</div>
            )}
          </div>
          <div className="mkdi-actions">
            <button className="btn btn-ghost" onClick={reroll}
              style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Glyph name="d20" size={15}></Glyph> Reroll
            </button>
            <button className="btn" onClick={onClose} style={{ flex: 1 }}>Done</button>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}

/* ===== Surface 2 · cinematic tray (attack → damage) ================== */
/* The tray is now a real physics arena: the d20 (then the damage dice)
   tumbles, settles, and the OUTCOME IS READ FROM THE DICE. Hit/crit/
   damage math and the result cards are unchanged. */
function AttackTrayFlow({ item, system = "OSE", targetAc = 15, onResult, onClose }) {
  const a = item.atk;
  const reduce = React.useMemo(mkReducedMotion, []);
  const timers = React.useRef([]);

  const resolveAttack = (die) => ({ die, total: die + a.hitBonus, crit: die === 20, fumble: die === 1,
    hit: die !== 1 && (die === 20 || die + a.hitBonus >= targetAc) });
  const launchAttack = () => (reduce
    ? { kind: "attack", ...resolveAttack(1 + Math.floor(Math.random() * 20)), seed: Date.now(), phase: "card" }
    : { kind: "attack", seed: Date.now(), phase: "rolling" });
  const launchDamage = (dd, label) => {
    if (!reduce) return { kind: "damage", dd, label, seed: Date.now(), phase: "rolling" };
    const rolls = [];
    for (let i = 0; i < dd.n; i++) rolls.push(1 + Math.floor(Math.random() * dd.sides));
    return { kind: "damage", dd, label, rolls, total: rolls.reduce((x, y) => x + y, 0) + a.dmgBonus,
      seed: Date.now(), phase: "card" };
  };
  const [st, setSt] = React.useState(launchAttack);

  /* reduced-motion skips the physics tray — voice each instant roll instead */
  React.useEffect(() => {
    if (reduce && window.MKSound) window.MKSound.roll(st.kind === "attack" ? 1 : (st.dd ? st.dd.n : 1));
  }, [st.seed]); // eslint-disable-line react-hooks/exhaustive-deps

  /* physics → values; the outcome math is identical to the old roller */
  const settle = (seed) => (values) => setSt(s => {
    if (s.seed !== seed || s.phase !== "rolling") return s;
    if (s.kind === "attack") return { ...s, ...resolveAttack(values[0]), phase: "moment" };
    return { ...s, rolls: values, total: values.reduce((x, y) => x + y, 0) + a.dmgBonus, phase: "moment" };
  });

  /* settle → one top-down beat over the flattened dice → result card */
  React.useEffect(() => {
    timers.current.forEach(clearTimeout);
    if (st.phase === "moment")
      timers.current = [setTimeout(() => setSt(s => (s.phase === "moment" ? { ...s, phase: "card" } : s)), 1400)];
    return () => timers.current.forEach(clearTimeout);
  }, [st.phase, st.seed]);

  /* report to the sheet's Last Roll chip when the card lands */
  React.useEffect(() => {
    if (st.phase !== "card" || !onResult) return;
    if (st.kind === "attack") onResult({ label: item.name, value: st.total,
      sub: "to hit \u00b7 vs AC " + targetAc,
      tone: st.crit ? "var(--accent-2)" : st.fumble ? "var(--danger)" : "var(--accent)" });
    else onResult({ label: item.name + " \u00b7 Damage", value: st.total,
      sub: st.dd.n + "d" + st.dd.sides + " " + mkMod(a.dmgBonus), tone: "var(--accent)" });
  }, [st.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const rolling = st.phase === "rolling";
  const view = rolling ? "forward" : "topdown";
  const diceSpec = st.kind === "attack"
    ? [{ sides: 20 }]
    : Array.from({ length: st.dd.n }, () => ({ sides: st.dd.sides }));
  const head = st.kind === "attack"
    ? { nm: item.name, bn: "Attack \u00b7 1d20 " + mkMod(a.hitBonus) }
    : { nm: item.name, bn: "Damage \u00b7 " + st.dd.n + "d" + st.dd.sides + " " + mkMod(a.dmgBonus) };

  return (
    <div className="mkdi-tray" onClick={st.phase === "card" ? onClose : undefined}>
      <div className="mkdi-tray-head">
        <div className="nm">{head.nm}</div>
        <div className="bn">{head.bn}</div>
      </div>
      {!reduce && (
        <div className={"mkdi-stage " + view}>
          <PhysicsDiceArena dice={diceSpec} rollId={st.seed}
            camera={rolling ? "forward" : "tray"} onSettle={settle(st.seed)}></PhysicsDiceArena>
        </div>
      )}
      {st.phase !== "card" && (
        <div className="mkdi-tray-hint">{rolling ? "Casting the bones\u2026" : "\u2026"}</div>
      )}
      {st.phase === "card" && st.kind === "attack" && (
        <AttackResultCard system={system} item={item} st={st} targetAc={targetAc} a={a}
          onDamage={(dd, label) => setSt(launchDamage(dd, label))} onClose={onClose}></AttackResultCard>
      )}
      {st.phase === "card" && st.kind === "damage" && (
        <DamageResultCard system={system} item={item} st={st} a={a} onClose={onClose}></DamageResultCard>
      )}
    </div>
  );
}

/* result card — contents are system-driven: total | outcome, then the
   next step (the damage prompt) as real buttons */
function AttackResultCard({ system, item, st, targetAc, a, onDamage, onClose }) {
  const band = st.crit ? "Crit!" : st.fumble ? "Fumble" : st.hit ? "Hit" : "Miss";
  const kind = st.crit ? "crit" : st.fumble ? "fumble" : st.hit ? "hit" : "miss";
  const dmgBtn = (dd, label) => (
    <button className="btn" onClick={(e) => { e.stopPropagation(); onDamage(dd, label); }}
      style={{ flex: 1, padding: "10px 0", fontSize: 11, display: "flex", alignItems: "center",
        justifyContent: "center", gap: 7 }}>
      <Glyph name="sword" size={14}></Glyph> {label}
    </button>
  );
  return (
    <div className="mkdi-rescard" onClick={(e) => e.stopPropagation()}>
      <div className="mkdi-rescard-head">
        <span className="mkdi-osys">{system}</span>
        <span className="mkdi-rescard-roll">{item.name + " \u00b7 Attack"}</span>
      </div>
      <div className="mkdi-rescard-grid">
        <div className="mkdi-rescard-cell mkdi-rescard-total">
          <div className="mkdi-rc-num">{st.total}</div>
          <div className="mkdi-rc-cap">{"1d20 " + mkMod(a.hitBonus) + " \u00b7 [" + st.die + "]"}</div>
        </div>
        <div className={"mkdi-rescard-cell mkdi-rescard-outcome " + kind}>
          <div className="mkdi-rc-band">{band}</div>
          <div className="mkdi-rc-vs">vs AC {targetAc}</div>
        </div>
      </div>
      {st.hit ? (
        <div className="mkdi-rescard-next">
          {dmgBtn(a.dmg, "Damage 1d8")}
          {a.dmg2 && dmgBtn(a.dmg2, "Two-handed 1d10")}
        </div>
      ) : (
        <div className="mkdi-rescard-note">{"The blow goes wide \u2014 no damage."}</div>
      )}
      <button className="mkdi-dismiss" onClick={onClose}>tap anywhere to dismiss</button>
    </div>
  );
}

/* damage card — the source defines the dice; the total leads, with an
   honest per-die strip beneath */
function DamageResultCard({ system, item, st, a, onClose }) {
  return (
    <div className="mkdi-rescard" onClick={(e) => e.stopPropagation()}>
      <div className="mkdi-rescard-head">
        <span className="mkdi-osys">{system}</span>
        <span className="mkdi-rescard-roll">{item.name + " \u00b7 " + st.label}</span>
      </div>
      <div className="mkdi-dmg-hero">
        <div className="mkdi-dmg-sum">{st.total}</div>
        <div className="mkdi-dmg-formula">{st.dd.n}d{st.dd.sides} {mkMod(a.dmgBonus)}</div>
      </div>
      <div className="mkdi-dmg-breakdown">
        {st.rolls.map((v, i) => <span key={i} className="mkdi-dmg-chip">{v}</span>)}
        <span className="mkdi-dmg-chip" style={{ background: "transparent", border: "none",
          boxShadow: "none", color: "var(--chrome-faint)" }}>{mkMod(a.dmgBonus)}</span>
      </div>
      <div className="mkdi-rescard-note">Deal <b style={{ color: "var(--chrome-text)" }}>{st.total} damage</b> to the target.</div>
      <button className="mkdi-dismiss" onClick={onClose}>tap anywhere to dismiss</button>
    </div>
  );
}

Object.assign(window, { CompactRollOverlay, AttackTrayFlow, MkCyclingDie, MkDieSilhouette, mkReducedMotion });
