// ui.jsx — Shared chrome + primitives for MYTHKEEPER.
// Depends on Glyph / RuneMedallion (glyphs.jsx).
const { useState, useEffect, useRef } = React;

/* ---- Top bar: wordmark + realm sync status -------------------------- */
function TopBar({ title, sync = "synced", onBack }) {
  const sub = {
    synced:  { label: "Realm · synced",  color: "var(--accent-2)" },
    syncing: { label: "Realm · syncing", color: "var(--accent)" },
    offline: { label: "Realm · local",   color: "var(--chrome-faint)" },
  }[sync];
  return (
    <div style={{
      position: "relative", zIndex: 3, flexShrink: 0,
      padding: "var(--safe-top) 18px 12px",
      display: "flex", alignItems: "center", gap: 12,
    }}>
      {onBack ? (
        <IconButton glyph="back" label="Back" size={18} tone="chrome-dim" variant="outline" onClick={onBack} />
      ) : (
        <div className="glyph" style={{
          width: 38, height: 38, borderRadius: 8, color: "var(--accent)",
          background: "radial-gradient(circle at 50% 40%, color-mix(in oklab, var(--accent) 26%, transparent), transparent 70%)",
        }}>
          <Glyph name="d20" size={22} />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="t-title" style={{ fontSize: 17, letterSpacing: "0.14em" }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
          <span style={{
            width: 7, height: 7, borderRadius: "50%", background: sub.color,
            boxShadow: `0 0 7px ${sub.color}`,
            animation: sync === "syncing" ? "pulse 1.1s ease-in-out infinite" : "none",
          }} />
          <span style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase",
            color: "var(--chrome-faint)", fontFamily: "var(--font-display)" }}>{sub.label}</span>
        </div>
      </div>
      <div className="glyph" aria-hidden="true" style={{ color: "var(--chrome-faint)" }}>
        <Glyph name="sync" size={18}
          style={{ animation: sync === "syncing" ? "spin 1.6s linear infinite" : "none" }} />
      </div>
    </div>
  );
}

/* ---- Bottom navigation: carved stone band + center d20 -------------- */
function BottomNav({ tab, onTab }) {
  const items = [
    { id: "hub", name: "Altar", glyph: "altar" },
    { id: "sheet", name: "Hero", glyph: "helm" },
    { id: "dice", name: "Roll", glyph: "d20", center: true },
    { id: "rulesets", name: "Tomes", glyph: "scroll" },
    { id: "builder", name: "Forge", glyph: "flame" },
  ];
  return (
    <div className="slab" style={{
      position: "relative", zIndex: 4, flexShrink: 0, borderRadius: 0,
      paddingBottom: 26, paddingTop: 8,
      boxShadow: "inset 0 2px 0 var(--stone-hi), inset 0 14px 22px rgba(0,0,0,0.5), 0 -4px 18px rgba(0,0,0,0.5)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", padding: "0 8px" }}>
        {items.map((it) => {
          const active = tab === it.id;
          if (it.center) {
            return (
              <button key={it.id} className="tile" onClick={() => onTab(it.id)} style={{
                background: "transparent", marginTop: -34, display: "flex", flexDirection: "column",
                alignItems: "center", gap: 3,
              }}>
                <span className="glyph" style={{
                  width: 62, height: 62, borderRadius: "50%", color: "var(--accent-ink)",
                  background: "linear-gradient(180deg, color-mix(in oklab, var(--accent) 92%, #fff 14%), var(--accent) 60%, color-mix(in oklab, var(--accent) 75%, #000 16%))",
                  boxShadow: `inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -3px 6px rgba(0,0,0,0.35), 0 0 22px var(--rune-glow), 0 6px 14px rgba(0,0,0,0.5)`,
                  border: "2px solid color-mix(in oklab, var(--bg-1) 70%, #000)",
                }}>
                  <Glyph name={it.glyph} size={30} stroke={1.7} />
                </span>
                <span style={navLabel(active)}>{it.name}</span>
              </button>
            );
          }
          return (
            <button key={it.id} className="tile" onClick={() => onTab(it.id)} style={{
              background: "transparent", display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 4, padding: "6px 10px",
              minWidth: 52, minHeight: 44,
              color: active ? "var(--accent)" : "var(--chrome-faint)",
            }}>
              <span className="glyph" style={{
                filter: active ? "drop-shadow(0 0 6px var(--rune-glow))" : "none",
                transition: "filter .2s ease, color .2s ease",
              }}>
                <Glyph name={it.glyph} size={23} stroke={1.6} />
              </span>
              <span style={navLabel(active)}>{it.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
function navLabel(active) {
  return {
    fontFamily: "var(--font-display)", fontSize: 9.5, letterSpacing: "0.18em",
    textTransform: "uppercase", color: active ? "var(--accent)" : "var(--chrome-faint)",
  };
}

/* ---- Section label (eyebrow + diamond rule) ------------------------- */
function SectionLabel({ children, style = {} }) {
  return (
    <div className="rule" style={{ margin: "0 0 12px", ...style }}>
      <span className="t-eyebrow" style={{ flexShrink: 0, color: "var(--accent)" }}>{children}</span>
    </div>
  );
}

/* ---- Vital seal (HP / AC / etc.) ------------------------------------ */
function Seal({ label, value, sub, glyph, tone = "accent" }) {
  const c = tone === "danger" ? "var(--danger)" : "var(--accent)";
  return (
    <div className="slab-recess" style={{
      flex: 1, padding: "12px 8px 11px", textAlign: "center", borderRadius: 6,
      display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
    }}>
      <span className="glyph" style={{ color: c }}><Glyph name={glyph} size={18} /></span>
      <span className="mk-num t-num-lg" style={{ color: "var(--chrome-text)", display: "inline-block" }}>{value}</span>
      <span className="t-label-sm" style={{ color: "var(--chrome-dim)" }}>{label}</span>
      {sub && <span style={{ fontSize: 11, color: "var(--chrome-faint)" }}>{sub}</span>}
    </div>
  );
}

/* ---- Ability hex stone (STR / DEX / ...) ---------------------------- */
function AbilityStone({ ab, score, onAdjust, onRoll, onPick, highlight }) {
  const empty = score === null || score === undefined;
  const mod = Math.floor((score - 10) / 2);
  const modStr = (mod >= 0 ? "+" : "") + mod;
  const hex = "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)";
  return (
    <div style={{ position: "relative", aspectRatio: "1 / 1.08" }}>
      <div style={{
        position: "absolute", inset: 0, clipPath: hex,
        background: empty
          ? "repeating-linear-gradient(135deg, rgba(0,0,0,0.28), rgba(0,0,0,0.28) 6px, rgba(255,255,255,0.03) 6px, rgba(255,255,255,0.03) 12px)"
          : "linear-gradient(180deg, color-mix(in oklab, var(--stone) 90%, #fff 5%), var(--stone-2))",
        boxShadow: highlight
          ? "inset 0 0 0 2px var(--accent), 0 0 14px var(--rune-glow)"
          : "inset 0 0 0 1px var(--stone-edge)",
        transition: "box-shadow .2s ease",
      }} />
      <div style={{
        position: "absolute", inset: 0, clipPath: hex, padding: 6,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
      }}>
        <span style={{ fontFamily: "var(--font-display)", fontSize: 9.5, letterSpacing: "0.14em",
          color: "var(--accent)", textTransform: "uppercase" }}>{ab}</span>
        <span style={{ fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 26,
          color: empty ? "var(--chrome-faint)" : "var(--chrome-text)", lineHeight: 1,
          textShadow: empty ? "none" : "0 1px 3px rgba(0,0,0,0.6)" }}>{empty ? "—" : score}</span>
        {empty
          ? <span style={{ fontSize: 9, fontFamily: "var(--font-display)", letterSpacing: "0.1em",
              textTransform: "uppercase", color: highlight ? "var(--accent)" : "var(--chrome-faint)" }}>
              {highlight ? "place" : "empty"}</span>
          : <span style={{ fontSize: 12, color: mod >= 0 ? "var(--accent-2)" : "var(--danger)",
              fontFamily: "var(--font-body)", fontWeight: 600 }}>{modStr}</span>}
      </div>
      {onAdjust && (
        <div style={{ position: "absolute", inset: 0, clipPath: hex,
          display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <button className="tile" onClick={() => onAdjust(1)} style={adjBtn("top")}>
            <Glyph name="plus" size={12} />
          </button>
          <button className="tile" onClick={() => onAdjust(-1)} style={adjBtn("bottom")}>
            <Glyph name="minus" size={12} />
          </button>
        </div>
      )}
      {(onRoll || onPick) && !onAdjust && (
        <button className="ability-tap" onClick={() => (onPick || onRoll)(ab)}
          aria-label={(onPick ? "Assign " : "Roll ") + ab} title={(onPick ? "Assign to " : "Roll ") + ab}
          style={{ position: "absolute", inset: 0, clipPath: hex,
            background: "transparent", border: "none", cursor: "pointer" }} />
      )}
    </div>
  );
}
function adjBtn(pos) {
  return {
    flex: 1, minHeight: "var(--tap-min)", background: "transparent", color: "var(--chrome-faint)",
    display: "grid", placeItems: "center", border: "none", cursor: "pointer",
  };
}

/* ---- HP control — out of combat: drag the bar to set HP, tap numeral to
   type exact. (In combat, HP is driven by the Damage/Heal actions instead.) */
function HpControl({ hp, hpMax, setHp }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const trackRef = React.useRef(null);
  const dragRef = React.useRef(false);
  const clamp = (v) => Math.max(0, Math.min(hpMax, v));
  const low = hp / hpMax <= 0.25;
  const tone = low ? "var(--danger)" : "var(--chrome-text)";
  const pct = Math.max(0, Math.min(100, (hp / hpMax) * 100));
  const commit = () => {
    const n = parseInt(draft, 10);
    if (!Number.isNaN(n)) setHp(clamp(n));
    setEditing(false);
  };
  const setFromX = (clientX) => {
    const el = trackRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    setHp(clamp(Math.round(p * hpMax)));
  };
  const dragStart = (e) => { dragRef.current = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} setFromX(e.clientX); };
  const dragMove = (e) => { if (dragRef.current) setFromX(e.clientX); };
  const dragEnd = (e) => { dragRef.current = false; try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {} };

  return (
    <div className="slab-recess" style={{ marginTop: 8, padding: "12px 14px 14px", borderRadius: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 9 }}>
        <span className="glyph" style={{ color: "var(--danger)" }}><Glyph name="heart" size={16} /></span>
        <span className="t-label-lg" style={{ color: "var(--chrome-dim)", flex: 1 }}>Hit Points</span>
        <span className="t-label-sm" style={{ color: "var(--chrome-faint)", whiteSpace: "nowrap" }}>drag to set</span>
      </div>

      <div style={{ textAlign: "center", marginBottom: 11 }}>
        {editing ? (
          <input autoFocus type="number" value={draft}
            onChange={(e) => setDraft(e.target.value)} onBlur={commit}
            onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") setEditing(false); }}
            style={{ ...fieldStyle, width: 76, textAlign: "center", fontSize: "var(--num-xl)" }} />
        ) : (
          <button onClick={() => { setDraft(String(hp)); setEditing(true); }}
            style={{ background: "transparent", border: "none", cursor: "text", padding: 0 }}>
            <div className="mk-num t-num-xl" style={{ color: tone,
              textShadow: low ? "0 0 14px var(--danger)" : "none", whiteSpace: "nowrap", display: "inline-block" }}>
              {hp}<span style={{ fontSize: 16, color: "var(--chrome-faint)" }}> / {hpMax}</span></div>
          </button>
        )}
      </div>

      <div ref={trackRef} onPointerDown={dragStart} onPointerMove={dragMove}
        onPointerUp={dragEnd} onPointerCancel={dragEnd}
        style={{ position: "relative", height: 28, display: "flex", alignItems: "center",
          cursor: "pointer", touchAction: "none" }}>
        <div style={{ position: "relative", width: "100%", height: 12, borderRadius: 99,
          background: "rgba(0,0,0,0.45)", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.6)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct + "%", borderRadius: 99,
            background: "linear-gradient(180deg, color-mix(in oklab, var(--danger) 80%, #fff 18%), var(--danger))",
            boxShadow: "0 0 8px var(--danger)", transition: dragRef.current ? "none" : "width .25s cubic-bezier(.2,.7,.2,1)" }} />
          <div style={{ position: "absolute", top: "50%", left: pct + "%",
            width: 24, height: 24, borderRadius: "50%", transform: "translate(-50%, -50%)",
            background: "radial-gradient(circle at 50% 32%, var(--stone-hi), var(--stone-2))",
            boxShadow: "0 2px 7px rgba(0,0,0,0.65), inset 0 0 0 2px var(--danger)",
            transition: dragRef.current ? "none" : "left .25s cubic-bezier(.2,.7,.2,1)",
            pointerEvents: "none" }} />
        </div>
      </div>
      <div className="t-label-sm" style={{ textAlign: "center", color: "var(--chrome-faint)", marginTop: 7 }}>tap numeral to edit</div>
    </div>
  );
}

/* ---- compact inline count stepper (inventory consumables) ------------ */
function CountStepper({ value, onChange, min = 0, max = 99 }) {
  const btn = { width: 40, height: 44, display: "grid", placeItems: "center", border: "none",
    background: "transparent", color: "var(--accent)", cursor: "pointer" };
  const tap = (e, v) => { e.stopPropagation(); onChange(Math.max(min, Math.min(max, v))); };
  return (
    <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center",
      borderRadius: 8, background: "var(--stone-2)", flexShrink: 0,
      boxShadow: "inset 0 0 0 1px var(--stone-edge)" }}>
      <button className="tile" aria-label="Decrease" disabled={value <= min}
        onClick={(e) => tap(e, value - 1)} style={{ ...btn, color: value <= min ? "var(--chrome-faint)" : "var(--accent)",
          opacity: value <= min ? 0.5 : 1 }}><Glyph name="minus" size={14} /></button>
      <span style={{ minWidth: 22, textAlign: "center", fontFamily: "var(--font-numeral)", fontWeight: 700,
        fontSize: 16, color: "var(--chrome-text)", fontVariantNumeric: "tabular-nums" }}>{value}</span>
      <button className="tile" aria-label="Increase" disabled={value >= max}
        onClick={(e) => tap(e, value + 1)} style={btn}><Glyph name="plus" size={14} /></button>
    </div>
  );
}

/* ---- progress meter (HP bar, download) ------------------------------ */
function Meter({ value, max, tone = "danger", height = 8 }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const c = tone === "danger" ? "var(--danger)" : tone === "arcane" ? "var(--accent-2)" : "var(--accent)";
  return (
    <div style={{ height, borderRadius: 99, background: "rgba(0,0,0,0.45)",
      boxShadow: "inset 0 1px 3px rgba(0,0,0,0.6)", overflow: "hidden" }}>
      <div style={{ width: pct + "%", height: "100%", borderRadius: 99,
        background: `linear-gradient(180deg, color-mix(in oklab, ${c} 80%, #fff 18%), ${c})`,
        boxShadow: `0 0 8px ${c}`, transition: "width .5s cubic-bezier(.2,.7,.2,1)" }} />
    </div>
  );
}

/* ====================================================================
   SHARED PRIMITIVES — extracted per the audit blueprint (§2)
   ==================================================================== */

/* ---- Icon-only button — enforces the 44px tap floor + a required label
   (audit MK-04 / MK-13). variant: bare | outline | recess. */
function IconButton({ glyph, label, size = 18, onClick, tone = "chrome-dim",
  variant = "bare", disabled = false, style = {}, ...rest }) {
  const color = tone.indexOf("var(") === 0 ? tone : "var(--" + tone + ")";
  const variants = {
    bare: {},
    outline: { border: "1px solid color-mix(in oklab, var(--accent) 24%, transparent)" },
    recess: { background: "var(--stone-2)", boxShadow: "inset 0 0 0 1px var(--stone-edge)" },
  };
  return (
    <button className="tile" onClick={onClick} disabled={disabled}
      aria-label={label} title={label}
      style={{ minWidth: "var(--tap-min)", minHeight: "var(--tap-min)", display: "grid",
        placeItems: "center", background: "transparent", border: "none", color,
        borderRadius: "var(--r-md)", cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.45 : 1, ...variants[variant], ...style }} {...rest}>
      <Glyph name={glyph} size={size} />
    </button>
  );
}

/* ---- Big-numeral readout — one contract for every roll/result surface
   (audit MK-01 / MK-06). size: hero | xl | lg | md. */
function Readout({ value, tone = "var(--accent)", label, sub, size = "hero" }) {
  const numClass = { hero: "t-num-hero", xl: "t-num-xl", lg: "t-num-lg", md: "t-num-md" }[size] || "t-num-hero";
  return (
    <div style={{ textAlign: "center" }}>
      {label && <div className="t-label-md" style={{ color: "var(--chrome-dim)" }}>{label}</div>}
      <div className={numClass} style={{ color: tone, textShadow: "0 0 18px currentColor",
        margin: label ? "3px 0" : 0 }}>{value}</div>
      {sub && <div className="t-cap" style={{ fontFamily: "var(--font-body)", color: "var(--chrome-faint)" }}>{sub}</div>}
    </div>
  );
}

/* ---- Label-over-numeral stat (audit MK-08). size: lg | md | sm. */
function StatMini({ label, value, tone = "var(--chrome-text)", size = "md", align = "center" }) {
  const numClass = { lg: "t-num-lg", md: "t-num-md", sm: "t-num-sm" }[size] || "t-num-md";
  return (
    <div style={{ flex: 1, textAlign: align }}>
      <div className="t-label-sm" style={{ color: "var(--chrome-faint)" }}>{label}</div>
      <div className={numClass} style={{ color: tone, marginTop: 1 }}>{value}</div>
    </div>
  );
}

/* ---- Hairline divider (audit MK-09) — one token, vertical or horizontal. */
function Divider({ vertical = false, size = 22, style = {} }) {
  return vertical
    ? <span aria-hidden="true" style={{ width: 1, height: size, background: "var(--hairline)", flexShrink: 0, ...style }} />
    : <div aria-hidden="true" style={{ height: 1, background: "var(--hairline)", ...style }} />;
}

/* ---- Shared numeric-field decoration (audit MK-11). */
const fieldStyle = {
  background: "rgba(0,0,0,0.35)", border: "1px solid var(--accent)", borderRadius: "var(--r-md)",
  color: "var(--chrome-text)", fontFamily: "var(--font-numeral)", fontWeight: 700, outline: "none",
};

Object.assign(window, { TopBar, BottomNav, SectionLabel, Seal, AbilityStone, Meter,
  HpControl, CountStepper,
  IconButton, Readout, StatMini, Divider, fieldStyle });
