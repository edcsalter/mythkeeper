// screens-char.jsx — Character Sheet, Builder, Ruleset Library, Vault
const { useState: useStateC } = React;

/* ability → check (always) + optional saving throw it governs (OSE-style) */
const ABILITY_INFO = {
  STR: { name: "Strength",     save: null },
  DEX: { name: "Dexterity",    save: "Breath Attacks" },
  CON: { name: "Constitution", save: "Poison & Death" },
  INT: { name: "Intelligence", save: "Spells & Magic" },
  WIS: { name: "Wisdom",       save: "Paralysis & Wands" },
  CHA: { name: "Charisma",     save: null },
};

/* ===== CHARACTER SHEET ============================================== */
/* inventory with action metadata; counts come from the shared bag */
const buildInventory = (bag) => [
  { id: "sword", name: "Longsword", glyph: "sword", note: "Attack · 1d8 / two-handed 1d10", cat: "Arms",
    action: "attack", actionLabel: "Attack", gear: true,
    atk: { hitBonus: 4, dmgBonus: 2, dmg: { n: 1, sides: 8 }, dmg2: { n: 1, sides: 10 } } },
  { id: "armor", name: "Chainmail & Shield", glyph: "shield", note: "AC 16 · equipped", cat: "Arms", gear: true, acBonus: 5 },
  { id: "torch", name: "Torches", singular: "Torch", glyph: "flame", note: "Light 30 ft · burns 1 hour", cat: "Light",
    action: "light", actionLabel: "Light", count: bag.torch, bagKey: "torch",
    light: { minutes: 60, consumable: true } },
  { id: "lantern", name: "Hooded Lantern", glyph: "lantern", note: "Light 30 ft · burns 4 hours", cat: "Light",
    action: "light", actionLabel: "Light", light: { minutes: 240, consumable: false } },
  { id: "candle", name: "Candles", singular: "Candle", glyph: "candle", note: "Light 5 ft · burns 10 min", cat: "Light",
    action: "light", actionLabel: "Light", count: bag.candle, bagKey: "candle",
    light: { minutes: 10, consumable: true } },
  { id: "heal", name: "Healing Draught", glyph: "vial", note: "Restore 2d4+2 HP", cat: "Consumables",
    action: "heal", actionLabel: "Drink", count: bag.heal, dice: { n: 2, sides: 4, bonus: 2 } },
  { id: "scroll", name: "Scroll of Magic Missile", glyph: "scroll", note: "Arcane spell · 1 use", cat: "Consumables",
    action: "spell", actionLabel: "Read", count: bag.scroll,
    spell: { name: "Magic Missile", level: 1, school: "Arcane", range: "150 ft", duration: "Instantaneous",
      desc: "A glowing dart of pure force streaks from your fingertip and strikes unerringly — it never misses its mark.",
      dmg: { n: 1, sides: 6, bonus: 1 }, dmgLabel: "force damage" } },
  { id: "gold", name: "Gold Pieces", glyph: "coin", note: "142 gp", cat: "Treasure" },
];
const SATCHEL_ORDER = ["Arms", "Light", "Consumables", "Treasure"];
function rollN(n, sides) { const a = []; for (let i = 0; i < n; i++) a.push(1 + Math.floor(Math.random() * sides)); return a; }

/* ---- sticky vitals dock: condenses HP/AC/Init once banner scrolls off */
function VitalsDock({ hp, hpMax, ac, init, docked, onTapHp }) {
  const low = hp / hpMax <= 0.25;
  const tone = low ? "var(--danger)" : "var(--accent)";
  const stat = (label, value, color) => (
    <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
      <span className="t-label-sm" style={{ color: "var(--chrome-faint)" }}>{label}</span>
      <span className="t-num-sm" style={{ color: color || "var(--chrome-text)" }}>{value}</span>
    </div>
  );
  return (
    <div className="mk-vdock" aria-hidden={!docked} style={{
      transform: docked ? "translateY(8px)" : "translateY(-70px)",
      opacity: docked ? 1 : 0, pointerEvents: docked ? "auto" : "none" }}>
      <div className="slab" style={{ height: 54, padding: "0 13px", borderRadius: 10,
        display: "flex", alignItems: "center", gap: 11 }}>
        <button onClick={onTapHp} className="tile" style={{ flex: 1, minWidth: 0, display: "flex",
          alignItems: "center", gap: 9, background: "transparent", border: "none", cursor: "pointer",
          padding: "8px 4px", borderRadius: 7 }}>
          <span className="glyph" style={{ color: "var(--danger)", flexShrink: 0 }}><Glyph name="heart" size={15} /></span>
          <span className="t-num-sm" style={{ color: tone, flexShrink: 0 }}>{hp}<span style={{ color: "var(--chrome-faint)", fontSize: 12 }}>/{hpMax}</span></span>
          <span style={{ flex: 1, minWidth: 24 }}><Meter value={hp} max={hpMax} tone={low ? "danger" : "accent"} height={7} /></span>
        </button>
        <Divider vertical size={24} />
        {stat("AC", ac)}
        {stat("INIT", init, "var(--accent)")}
      </div>
    </div>
  );
}

/* ---- collapsible satchel section with header tally ----------------- */
function SatchelSection({ title, tally, tallyTone, defaultOpen = true, count, children }) {
  const [open, setOpen] = useStateC(defaultOpen);
  const bodyRef = React.useRef(null);
  const [h, setH] = useStateC("auto");
  React.useEffect(() => {
    const el = bodyRef.current; if (!el) return;
    if (open) {
      setH(el.scrollHeight + "px");
      const t = setTimeout(() => setH("auto"), 280);
      return () => clearTimeout(t);
    } else {
      setH(el.scrollHeight + "px");
      requestAnimationFrame(() => requestAnimationFrame(() => setH("0px")));
    }
  }, [open, count]);
  return (
    <div style={{ marginBottom: 2 }}>
      <button className="tile" onClick={() => setOpen(o => !o)} style={{ width: "100%",
        display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none",
        cursor: "pointer", padding: "9px 4px 8px", textAlign: "left" }}>
        <span className={"mk-chev" + (open ? " open" : "")} style={{ color: "var(--accent)", flexShrink: 0 }}>
          <Glyph name="chevron" size={13} /></span>
        <span className="t-eyebrow" style={{ flexShrink: 0 }}>{title}</span>
        <span style={{ flex: 1, height: 1, background: "linear-gradient(90deg, color-mix(in oklab, var(--accent) 32%, transparent), transparent)" }} />
        {tally != null && <span style={{ fontFamily: "var(--font-display)", fontSize: 10, fontWeight: 600,
          letterSpacing: "0.08em", textTransform: "uppercase", color: tallyTone || "var(--chrome-faint)",
          flexShrink: 0 }}>{tally}</span>}
      </button>
      <div className="mk-sat-body" ref={bodyRef} style={{ height: h }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 7, padding: "2px 0 8px" }}>{children}</div>
      </div>
    </div>
  );
}

/* ---- swipe-to-act wrapper: drag a row left to reveal trailing verbs - */
function SwipeRow({ actions = [], children }) {
  const [offset, setOffset] = useStateC(0);
  const drag = React.useRef(null);
  const openW = actions.length * 78;
  if (!actions.length) return children;
  const settle = (target) => setOffset(target);
  const onDown = (e) => {
    if (e.target.closest("button[data-stepper]")) return;     // don't hijack stepper taps
    drag.current = { x: e.clientX, base: offset, moved: false };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const d = e.clientX - drag.current.x;
    if (Math.abs(d) > 5) drag.current.moved = true;
    setOffset(Math.max(-openW - 14, Math.min(0, drag.current.base + d)));
  };
  const onUp = () => {
    if (!drag.current) return;
    settle(offset < -openW * 0.4 ? -openW : 0);
    drag.current = null;
  };
  return (
    <div className="mk-swipe">
      <div className="mk-swipe-actions">
        {actions.map((a, i) => (
          <button key={i} onClick={() => { a.onPress(); settle(0); }}
            style={{ background: a.bg, color: a.color }}>
            <Glyph name={a.glyph} size={16} /> {a.label}
          </button>
        ))}
      </div>
      <div className="mk-swipe-face" onPointerDown={onDown} onPointerMove={onMove}
        onPointerUp={onUp} onPointerCancel={onUp}
        style={{ transform: `translateX(${offset}px)`,
          transition: drag.current ? "none" : "transform .26s cubic-bezier(.2,.85,.2,1)" }}>
        {children}
      </div>
    </div>
  );
}

/* ---- combat action band: side stubs flanking the altar d20 ---------- */
function CombatBand({ init, round, onRound, hp, hpMax, onAttack, onCast, onSave, onAdjust, canCast, inCombat, onToggleCombat }) {
  const [open, setOpen] = useStateC(false);
  const low = hp / hpMax <= 0.25;
  const enter = () => { onToggleCombat(true); setOpen(true); };
  const leave = () => { onToggleCombat(false); setOpen(false); };
  const mini = (label, value, color) => (
    <StatMini label={label} value={value} tone={color || "var(--chrome-text)"} size="md" />
  );
  const verb = (label, glyph, onPress, opts = {}) => (
    <button className="btn" onClick={() => { onPress(); setOpen(false); }}
      style={{ flex: 1, padding: "13px 0", display: "flex", alignItems: "center", justifyContent: "center",
        gap: 7, fontSize: 12, letterSpacing: "0.06em",
        ...(opts.ghost ? { background: "transparent", border: "1px solid " + (opts.line || "color-mix(in oklab, var(--accent) 40%, transparent)"),
          color: opts.color || "var(--accent)", boxShadow: "none" } : {}),
        ...(opts.dim ? { opacity: 0.45, pointerEvents: "none" } : {}) }}>
      <Glyph name={glyph} size={15} /> {label}
    </button>
  );
  if (!inCombat) {
    return (
      <div className="mk-combat">
        <div className="mk-combat-stubs">
          <button className="tile mk-combat-card mk-combat-stub" onClick={enter} style={{
            gap: 8, cursor: "pointer",
            fontFamily: "var(--font-display)", fontSize: 11.5, letterSpacing: "0.16em", textTransform: "uppercase",
            color: "var(--accent)" }}>
            <Glyph name="sword" size={15} /> Encounter
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="mk-combat">
      {/* quick-actions panel — expands above the stub row, clear of the d20 */}
      <div className="mk-combat-card mk-combat-panel" style={{ maxHeight: open ? 300 : 0,
        opacity: open ? 1 : 0, marginBottom: open ? 8 : 0 }}>
        <div className="mk-combat-grid" style={{ padding: "12px 12px 13px" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {mini("INIT", init, "var(--accent)")}
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span className="t-label-sm" style={{ color: "var(--chrome-faint)" }}>Round</span>
              <IconButton glyph="minus" label="Previous round" size={13} tone="chrome-dim" variant="recess"
                onClick={() => onRound(Math.max(1, round - 1))} style={{ borderRadius: "50%" }} />
              <span className="t-num-md" style={{ minWidth: 18, textAlign: "center", color: "var(--chrome-text)" }}>{round}</span>
              <IconButton glyph="plus" label="Next round" size={13} tone="accent" variant="recess"
                onClick={() => onRound(round + 1)} style={{ borderRadius: "50%" }} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {verb("Attack", "sword", onAttack)}
            {verb("Cast", "feather", onCast, { ghost: true, dim: !canCast })}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {verb("Save", "shield", onSave, { ghost: true })}
            {verb("Damage", "minus", () => onAdjust("damage"), { ghost: true, color: "var(--danger)", line: "color-mix(in oklab, var(--danger) 45%, transparent)" })}
            {verb("Heal", "plus", () => onAdjust("heal"), { ghost: true, color: "var(--accent-2)", line: "color-mix(in oklab, var(--accent-2) 45%, transparent)" })}
          </div>
          <button className="btn-text" onClick={leave} style={{ width: "100%", marginTop: 4 }}>
            End Encounter
          </button>
        </div>
      </div>
      {/* stub row — flanks the center d20, never crosses it */}
      <div className="mk-combat-stubs">
        <button className="tile mk-combat-card mk-combat-stub" aria-expanded={open}
          onClick={() => setOpen(o => !o)} style={{ gap: 7, cursor: "pointer",
            fontFamily: "var(--font-display)", fontSize: 11, letterSpacing: "0.16em",
            textTransform: "uppercase", color: "var(--accent)" }}>
          <Glyph name="sword" size={14} /> Actions
          <span className={"mk-chev" + (open ? " open" : "")} style={{ color: "var(--chrome-dim)",
            display: "inline-flex", transform: open ? "rotate(-90deg)" : "rotate(90deg)" }}>
            <Glyph name="chevron" size={12} /></span>
        </button>
        <button className="tile mk-combat-card mk-combat-stub" aria-expanded={open}
          aria-label="Round and hit points — toggle quick actions"
          onClick={() => setOpen(o => !o)} style={{ gap: 14, cursor: "pointer" }}>
          {mini("RND", round, "var(--chrome-text)")}
          {mini("HP", hp, low ? "var(--danger)" : "var(--accent-2)")}
        </button>
      </div>
    </div>
  );
}

/* ---- quick damage / heal entry ------------------------------------- */
function DamageHealDialog({ mode, hp, hpMax, onApply, onClose }) {
  const dmg = mode === "damage";
  const [amt, setAmt] = useStateC(1);
  const tone = dmg ? "var(--danger)" : "var(--accent-2)";
  const result = Math.max(0, Math.min(hpMax, hp + (dmg ? -amt : amt)));
  const quick = dmg ? [1, 2, 4, 6, 8] : [1, 2, 5, 10];
  return (
    <Scrim onClose={onClose}>
      <div className="slab" style={{ width: 300, padding: "20px 20px 18px", textAlign: "center" }}>
        <div className="t-eyebrow" style={{ display: "block", color: tone }}>{dmg ? "Take Damage" : "Restore Health"}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, margin: "16px 0 6px" }}>
          <button aria-label="Decrease amount" onClick={() => setAmt(a => Math.max(1, a - 1))} style={{ width: 46, height: 46, borderRadius: "50%",
            border: "none", cursor: "pointer", background: "var(--stone-2)", color: tone, display: "grid", placeItems: "center",
            boxShadow: "inset 0 1px 0 var(--stone-hi), inset 0 0 0 1px var(--stone-edge)" }}><Glyph name="minus" size={20} /></button>
          <div style={{ minWidth: 70 }}>
            <div className="t-num-hero" style={{ color: tone, textShadow: "0 0 18px currentColor" }}>{amt}</div>
            <div className="t-label-sm" style={{ color: "var(--chrome-faint)", marginTop: 3 }}>points</div>
          </div>
          <button aria-label="Increase amount" onClick={() => setAmt(a => a + 1)} style={{ width: 46, height: 46, borderRadius: "50%",
            border: "none", cursor: "pointer", background: "var(--stone-2)", color: tone, display: "grid", placeItems: "center",
            boxShadow: "inset 0 1px 0 var(--stone-hi), inset 0 0 0 1px var(--stone-edge)" }}><Glyph name="plus" size={20} /></button>
        </div>
        <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap", margin: "10px 0 14px" }}>
          {quick.map(q => (
            <button key={q} onClick={() => setAmt(q)} className="tile" style={{ minWidth: 38, padding: "7px 10px",
              borderRadius: 6, border: "none", cursor: "pointer", fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 14,
              background: amt === q ? "color-mix(in oklab, " + tone + " 22%, transparent)" : "rgba(0,0,0,0.25)",
              color: amt === q ? tone : "var(--chrome-dim)",
              boxShadow: amt === q ? "inset 0 0 0 1px " + tone : "inset 0 0 0 1px rgba(0,0,0,0.3)" }}>{q}</button>
          ))}
        </div>
        <div style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--chrome-dim)", marginBottom: 14 }}>
          {hp} → <span className="t-num-md" style={{ color: tone }}>{result}</span>
          <span style={{ color: "var(--chrome-faint)" }}> / {hpMax} HP</span>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button className="btn" onClick={() => { onApply(result, amt); onClose(); }} style={{ flex: 1 }}>
            {dmg ? "Apply" : "Restore"}</button>
        </div>
      </div>
    </Scrim>
  );
}

/* ---- saving-throw ability chooser ---------------------------------- */
function SaveChooserDialog({ onPick, onClose }) {
  const order = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
  return (
    <Scrim onClose={onClose}>
      <div className="slab" style={{ width: 300, padding: "22px 20px 18px" }}>
        <div className="t-eyebrow" style={{ textAlign: "center", display: "block" }}>Saving Throw</div>
        <div className="t-title" style={{ fontSize: 19, textAlign: "center", margin: "5px 0 16px" }}>Resist with…</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {order.map(ab => {
            const info = ABILITY_INFO[ab];
            return (
              <button key={ab} className="tile" onClick={() => onPick(ab)} style={{ padding: "11px 10px",
                borderRadius: 7, border: "none", cursor: "pointer", textAlign: "left",
                background: "rgba(0,0,0,0.24)", boxShadow: "inset 0 0 0 1px var(--stone-edge)" }}>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, letterSpacing: "0.1em",
                  color: "var(--accent)" }}>{ab}</div>
                <div style={{ fontSize: 11.5, color: "var(--chrome-faint)", marginTop: 2 }}>{info.save || "General save"}</div>
              </button>
            );
          })}
        </div>
        <button className="btn-text" onClick={onClose} style={{ width: "100%", marginTop: 14 }}>Cancel</button>
      </div>
    </Scrim>
  );
}

/* ---- combat vitals — read-only HP (HP changes via Damage/Heal actions),
   with AC · INIT · ROUND at a glance. Tap the numeral to set an exact value. */
function CombatVitals({ hp, hpMax, setHp, ac, init, round }) {
  const [editing, setEditing] = useStateC(false);
  const [draft, setDraft] = useStateC("");
  const clamp = (v) => Math.max(0, Math.min(hpMax, v));
  const low = hp / hpMax <= 0.25;
  const commit = () => {
    const n = parseInt(draft, 10);
    if (!Number.isNaN(n)) setHp(clamp(n));
    setEditing(false);
  };
  const mini = (label, value, color) => (
    <StatMini label={label} value={value} tone={color || "var(--chrome-text)"} size="lg" />
  );
  return (
    <div className="slab-recess" style={{ padding: "14px 15px 15px", borderRadius: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 11 }}>
        <span className="glyph" style={{ color: "var(--danger)" }}><Glyph name="heart" size={16} /></span>
        <span className="t-label-lg" style={{ color: "var(--chrome-dim)", flex: 1 }}>Hit Points</span>
        {editing ? (
          <input autoFocus type="number" value={draft}
            onChange={(e) => setDraft(e.target.value)} onBlur={commit}
            onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") setEditing(false); }}
            style={{ ...fieldStyle, width: 72, textAlign: "right", fontSize: "var(--num-lg)" }} />
        ) : (
          <button onClick={() => { setDraft(String(hp)); setEditing(true); }}
            style={{ background: "transparent", border: "none", cursor: "text", padding: 0 }}>
            <span className="mk-num t-num-xl" style={{ color: low ? "var(--danger)" : "var(--chrome-text)",
              textShadow: low ? "0 0 14px var(--danger)" : "none", whiteSpace: "nowrap", display: "inline-block" }}>
              {hp}<span style={{ fontSize: 15, color: "var(--chrome-faint)" }}> / {hpMax}</span></span>
          </button>
        )}
      </div>
      <Meter value={hp} max={hpMax} tone="danger" height={11} />
      <div style={{ display: "flex", alignItems: "center", marginTop: 13, paddingTop: 12,
        borderTop: "1px solid var(--hairline)" }}>
        {mini("Armour", ac, "var(--chrome-text)")}
        <Divider vertical size={26} />
        {mini("Init", init, "var(--accent)")}
        <Divider vertical size={26} />
        {mini("Round", round, "var(--accent-2)")}
      </div>
    </div>
  );
}

function SheetScreen({ go, hero, onSwitch, tagColor = "type", customTags = [], hp, setHp, bag, setBag, lights = [], onLight, onSnuff, onRelight, onDiscard }) {
  const H = hero || window.HERO;
  const hpMax = H.hpMax;
  const [tab, setTab] = useStateC("combat");
  const [notes, setNotes] = useStateC(H.notes);
  const [pending, setPending] = useStateC(null);  // ab awaiting check-vs-save choice
  const [active, setActive] = useStateC(null);     // { ab, kind }
  const [inv, setInv] = useStateC(null);           // active inventory item
  const [lastRoll, setLastRoll] = useStateC(null); // most recent roll, shown as a chip
  const [equipped, setEquipped] = useStateC({ sword: true, armor: true });
  const [round, setRound] = useStateC(1);          // combat round counter
  const [dmgHeal, setDmgHeal] = useStateC(null);   // "damage" | "heal"
  const [docked, setDocked] = useStateC(false);    // sticky vitals visibility
  const [saveOpen, setSaveOpen] = useStateC(false); // combat-band save chooser
  const [inCombat, setInCombat] = useStateC(false); // encounter mode: stepper HP + action HUD
  const scrollRef = React.useRef(null);
  const sentinelRef = React.useRef(null);
  const order = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
  const inventory = buildInventory(bag);
  const ac = H.ac - (equipped.armor ? 0 : 5);      // doffing armour drops AC
  const swordItem = inventory.find(i => i.id === "sword");
  const scrollItem = inventory.find(i => i.id === "scroll");
  const canCast = !!scrollItem && scrollItem.count > 0;

  // dock the slim vitals bar once the sentinel (below HP) scrolls past the top
  React.useEffect(() => {
    const sc = scrollRef.current;
    if (!sc) return;
    const onScroll = () => {
      const sentinel = sentinelRef.current;
      const trigger = sentinel ? sentinel.offsetTop - 6 : 320;
      setDocked(sc.scrollTop > trigger);
    };
    sc.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => sc.removeEventListener("scroll", onScroll);
  }, []);

  const tapAbility = (ab) => {
    if (ABILITY_INFO[ab].save) setPending(ab);       // has both -> let the player choose
    else setActive({ ab, kind: "check" });           // check only -> roll straight away
  };
  const tapItem = (it) => {
    // a reusable source (lantern) toggles via its row: lit -> snuff, snuffed -> relight
    if (it.action === "light" && !it.light.consumable) {
      const inst = lights.find(l => l.kind === it.id);
      if (inst) { inst.state === "lit" ? onSnuff(inst.uid) : onRelight(inst.uid); return; }
    }
    setInv(it);
  };
  const applyHeal = (newHp) => { setHp(newHp); setBag(b => ({ ...b, heal: Math.max(0, b.heal - 1) })); };
  const useScroll = () => setBag(b => ({ ...b, scroll: 0 }));
  const adjustCount = (item, v) => {
    const key = item.bagKey || item.id;
    setBag(b => ({ ...b, [key]: Math.max(0, Math.min(99, v)) }));
  };
  const toggleEquip = (id) => setEquipped(e => ({ ...e, [id]: !e[id] }));
  const applyDmgHeal = (newHp, amt) => {
    setHp(newHp);
    setLastRoll({ label: dmgHeal === "damage" ? "Damage Taken" : "Healed",
      value: (dmgHeal === "damage" ? "\u2212" : "+") + amt, sub: newHp + " / " + hpMax + " HP",
      tone: dmgHeal === "damage" ? "var(--danger)" : "var(--accent-2)" });
  };
  // combat band verbs
  const combatAttack = () => setInv(swordItem);
  const combatCast = () => { if (canCast) setInv(scrollItem); };
  const combatSave = () => setSaveOpen(true);

  // group inventory into titled satchel sections, in a fixed order
  const grouped = SATCHEL_ORDER.map(cat => ({ cat, items: inventory.filter(i => i.cat === cat) }))
    .filter(g => g.items.length);
  const tallyFor = (cat, items) => {
    if (cat === "Light") {
      const burning = lights.filter(l => l.state === "lit").length;
      if (burning) return { text: burning + " burning", tone: "var(--accent)" };
    }
    if (cat === "Treasure") return { text: "142 gp", tone: "var(--accent)" };
    if (cat === "Consumables") {
      const n = items.reduce((s, i) => s + (i.count || 0), 0);
      return { text: n + " carried", tone: null };
    }
    return { text: items.length + (items.length === 1 ? " item" : " items"), tone: null };
  };

  return (
    <React.Fragment>
    <div className="mk-screen rise" ref={scrollRef}>
      {/* sticky vitals dock — slides in once the banner scrolls away */}
      <VitalsDock hp={hp} hpMax={hpMax} ac={ac} init={H.init} docked={docked}
        onTapHp={() => scrollRef.current && scrollRef.current.scrollTo({ top: 0, behavior: "smooth" })} />

      {/* identity banner on parchment */}
      <div style={{ padding: "6px 14px 0" }}>
        <div className="parch" style={{ padding: 16, position: "relative" }}>
          <button className="mk-parch-icon" onClick={onSwitch} aria-label="Switch hero" title="Switch hero"
            style={{ position: "absolute", top: 12, right: 12, width: 38, minWidth: 38, height: 38 }}>
            <Glyph name="users" size={17} />
          </button>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <window.HeroPortrait hero={H} size={66} />
            <div style={{ flex: 1, minWidth: 0, paddingRight: 40 }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 21,
                color: "var(--ink)", letterSpacing: "0.02em", lineHeight: 1.1 }}>{H.name}</div>
              <div style={{ fontSize: 14.5, color: "var(--ink-2)", marginTop: 2 }}>
                Level {H.level} {H.klass} · {H.ancestry} · {H.align}
              </div>
              <div style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6,
                fontFamily: "var(--font-display)", fontSize: 10, letterSpacing: "0.14em",
                textTransform: "uppercase", color: "var(--parch-ink-soft)",
                border: "1px solid var(--parch-line)", borderRadius: 3, padding: "3px 8px" }}>
                <Glyph name="scroll" size={12} /> {H.ruleset}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <window.HeroTags hero={H} customTags={customTags} treatment={tagColor} />
          </div>
        </div>
      </div>

      {/* last roll chip */}
      {lastRoll && (
        <div style={{ padding: "10px 14px 0" }}>
          <div className="slab-recess" style={{ padding: "9px 13px", borderRadius: 6,
            display: "flex", alignItems: "center", gap: 10 }}>
            <span className="t-eyebrow" style={{ flexShrink: 0 }}>Last Roll</span>
            <span style={{ flex: 1, minWidth: 0, fontFamily: "var(--font-body)", fontSize: 13.5,
              color: "var(--chrome-dim)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {lastRoll.label}{lastRoll.sub ? " · " + lastRoll.sub : ""}</span>
            <span style={{ fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 22,
              color: lastRoll.tone, textShadow: "0 0 12px currentColor" }}>{lastRoll.value}</span>
          </div>
        </div>
      )}

      {/* vitals */}
      <div style={{ padding: "12px 14px 0" }}>
        {inCombat ? (
          /* combat: read-only HP + AC/INIT/ROUND. HP is driven by Damage/Heal. */
          <CombatVitals hp={hp} hpMax={hpMax} setHp={setHp} ac={ac} init={H.init} round={round} />
        ) : (
          <React.Fragment>
            <div style={{ display: "flex", gap: 8 }}>
              <Seal label="Armour" value={ac} glyph="shield" />
              <Seal label="Init" value={H.init} glyph="feather" />
              <Seal label="Speed" value={H.speed} sub="ft" glyph="feather" />
            </div>
            {/* HP — drag the bar to set, tap numeral to type exact */}
            <HpControl hp={hp} hpMax={hpMax} setHp={setHp} />
          </React.Fragment>
        )}
      </div>

      {/* dock sentinel: once this scrolls above the top, the vitals bar docks */}
      <div ref={sentinelRef} style={{ height: 1 }} aria-hidden="true" />

      {/* abilities */}
      <div style={{ padding: "16px 14px 0" }}>
        <SectionLabel>Abilities</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 9 }}>
          {order.map(ab => <AbilityStone key={ab} ab={ab} score={H.abilities[ab]} onRoll={tapAbility} />)}
        </div>
        <div style={{ textAlign: "center", marginTop: 9, fontSize: 12.5, fontStyle: "italic",
          color: "var(--chrome-faint)" }}>{inCombat ? "Tap an ability to roll a save or check" : "Tap an ability to roll its check or save"}</div>
      </div>

      {/* lower sections — hidden in combat to keep focus on the action dock */}
      {!inCombat && (<React.Fragment>
      <div style={{ padding: "16px 14px 0" }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {[["combat","Satchel"],["notes","Chronicle"]].map(([id, lbl]) => (
            <button key={id} className="tile" onClick={() => setTab(id)} style={{
              flex: 1, padding: "9px 0", borderRadius: 5, border: "none",
              textAlign: "center",
              fontFamily: "var(--font-display)", fontSize: 12, letterSpacing: "0.12em",
              textTransform: "uppercase",
              background: tab === id ? "color-mix(in oklab, var(--accent) 18%, transparent)" : "rgba(0,0,0,0.22)",
              color: tab === id ? "var(--accent)" : "var(--chrome-faint)",
              boxShadow: tab === id ? "inset 0 0 0 1px color-mix(in oklab, var(--accent) 40%, transparent)" : "inset 0 0 0 1px rgba(0,0,0,0.3)",
            }}>{lbl}</button>
          ))}
        </div>

        {tab === "combat" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <LightPanel lights={lights} onSnuff={onSnuff} onRelight={onRelight} onDiscard={onDiscard} />
            {grouped.map(({ cat, items }) => {
              const t = tallyFor(cat, items);
              return (
                <SatchelSection key={cat} title={cat} tally={t.text} tallyTone={t.tone}
                  count={items.length} defaultOpen={cat !== "Treasure"}>
                  {items.map(it => {
                    const lit = lights.filter(l => l.kind === it.id && l.state === "lit").length;
                    const snuffed = lights.filter(l => l.kind === it.id && l.state === "snuffed").length;
                    if (it.gear) {
                      const eq = !!equipped[it.id];
                      const note = it.id === "armor"
                        ? (eq ? "AC " + H.ac + " · worn" : "AC " + (H.ac - 5) + " · stowed")
                        : (eq ? "Equipped · 1d8 / two-handed 1d10" : "Stowed · 1d8 / two-handed 1d10");
                      const actions = [{
                        label: eq ? "Unequip" : "Equip", glyph: "shield",
                        bg: eq ? "rgba(0,0,0,0.42)" : "linear-gradient(180deg, color-mix(in oklab, var(--accent) 92%, #fff 14%), var(--accent))",
                        color: eq ? "var(--chrome-dim)" : "var(--accent-ink)",
                        onPress: () => toggleEquip(it.id),
                      }];
                      if (it.action) actions.unshift({
                        label: it.actionLabel, glyph: ACTION_GLYPH[it.action],
                        bg: "rgba(0,0,0,0.42)", color: "var(--accent)", onPress: () => tapItem(it),
                      });
                      return (
                        <SwipeRow key={it.id} actions={actions}>
                          <InvRow item={{ ...it, note }} onAct={() => tapItem(it)} />
                        </SwipeRow>
                      );
                    }
                    return (
                      <InvRow key={it.id} item={it} lit={lit} snuffed={snuffed}
                        onAct={() => tapItem(it)} onCount={adjustCount} />
                    );
                  })}
                </SatchelSection>
              );
            })}
            <div style={{ textAlign: "center", marginTop: 8, fontSize: 12.5, fontStyle: "italic",
              color: "var(--chrome-faint)" }}>Tap to use · swipe gear left to equip</div>
          </div>
        )}

        {tab === "notes" && (
          <div className="parch" style={{ padding: 14 }}>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} style={{
              width: "100%", minHeight: 130, resize: "vertical", border: "none", background: "transparent",
              fontFamily: "var(--font-body)", fontSize: 16, lineHeight: 1.5, color: "var(--ink)",
              outline: "none" }} />
          </div>
        )}
      </div>

      {/* actions */}
      <div style={{ padding: "16px 14px 18px", display: "flex", gap: 10 }}>
        <button className="btn btn-ghost" onClick={() => go("builder")} style={{ flex: 1,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <Glyph name="flame" size={16} /> Edit
        </button>
        <button className="btn" style={{ flex: 1, display: "flex", alignItems: "center",
          justifyContent: "center", gap: 8 }}>
          <Glyph name="download" size={16} /> Export PDF
        </button>
      </div>
      </React.Fragment>)}
    </div>

    {/* combat action band — stubs flank the altar d20, panel opens above */}
    <div className="mk-combat-wrap">
      <CombatBand init={H.init} round={round} onRound={setRound} hp={hp} hpMax={hpMax}
        canCast={canCast} onAttack={combatAttack} onCast={combatCast} onSave={combatSave}
        onAdjust={(m) => setDmgHeal(m)} inCombat={inCombat} onToggleCombat={setInCombat} />
    </div>

    {pending && (
      <ChoiceDialog ab={pending}
        onPick={(kind) => { setActive({ ab: pending, kind }); setPending(null); }}
        onClose={() => setPending(null)} />
    )}
    {saveOpen && (
      <SaveChooserDialog
        onPick={(ab) => { setActive({ ab, kind: "save" }); setSaveOpen(false); }}
        onClose={() => setSaveOpen(false)} />
    )}
    {dmgHeal && (
      <DamageHealDialog mode={dmgHeal} hp={hp} hpMax={hpMax}
        onApply={applyDmgHeal} onClose={() => setDmgHeal(null)} />
    )}
    {active && (
      <AbilityRollOverlay ab={active.ab} kind={active.kind} score={H.abilities[active.ab]}
        onResult={setLastRoll} onClose={() => setActive(null)} />
    )}
    {inv && inv.action === "attack" && (
      <AttackTrayFlow item={inv} system="OSE" targetAc={15}
        onResult={setLastRoll} onClose={() => setInv(null)} />
    )}
    {inv && inv.action === "heal" && (
      <ConsumeHealDialog item={inv} hp={hp} hpMax={hpMax} onHeal={applyHeal} onResult={setLastRoll} onClose={() => setInv(null)} />
    )}
    {inv && inv.action === "light" && (
      <LightDialog item={inv} remaining={inv.count} onConfirm={() => onLight(inv)} onClose={() => setInv(null)} />
    )}
    {inv && inv.action === "spell" && (
      <SpellDialog item={inv} onCast={useScroll} onResult={setLastRoll} onClose={() => setInv(null)} />
    )}
    </React.Fragment>
  );
}

/* ---- scrim + centered dialog --------------------------------------- */
function Scrim({ children, onClose }) {
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, zIndex: 60,
      display: "grid", placeItems: "center", padding: 26,
      background: "rgba(6,4,2,0.68)", backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ animation: "popIn .26s cubic-bezier(.2,1.3,.4,1) both" }}>
        {children}
      </div>
    </div>
  );
}

/* ---- check / save chooser ------------------------------------------ */
function ChoiceDialog({ ab, onPick, onClose }) {
  const info = ABILITY_INFO[ab];
  return (
    <Scrim onClose={onClose}>
      <div className="slab" style={{ width: 286, padding: "22px 20px 18px" }}>
        <div className="t-eyebrow" style={{ textAlign: "center", display: "block" }}>{info.name}</div>
        <div className="t-title" style={{ fontSize: 19, textAlign: "center", margin: "5px 0 16px" }}>
          Choose your roll
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button className="btn" onClick={() => onPick("check")}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9,
              fontSize: 12.5, letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
            <Glyph name="d20" size={17} /> Ability Check
          </button>
          <button className="btn btn-ghost" onClick={() => onPick("save")}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9,
              fontSize: 12.5, letterSpacing: "0.06em" }}>
            <Glyph name="shield" size={16} /> Save vs. {info.save}
          </button>
        </div>
        <button className="btn-text" onClick={onClose} style={{ width: "100%", marginTop: 14 }}>Cancel</button>
      </div>
    </Scrim>
  );
}

/* ---- ability check / save — compact system-driven roll -------------
   OSE: a single d20; the compact surface shows the die's own silhouette
   with the value cycling in place, then locks and totals. */
function AbilityRollOverlay({ ab, kind, score, onResult, onClose }) {
  const info = ABILITY_INFO[ab];
  const mod = Math.floor((score - 10) / 2);
  const modStr = (mod >= 0 ? "+" : "\u2212") + Math.abs(mod);
  const name = kind === "check" ? info.name + " Check" : "Save vs. " + info.save;
  return (
    <CompactRollOverlay system="OSE" name={name} dice={[{ sides: 20 }]} mod={mod}
      onResolve={(r) => onResult && onResult({
        label: ab + " " + (kind === "check" ? "Check" : "Save"),
        value: r.total, sub: "d20 [" + r.values[0] + "] " + modStr,
        tone: r.crit ? "var(--accent-2)" : r.fumble ? "var(--danger)" : "var(--accent)",
      })}
      onClose={onClose} />
  );
}

/* ---- inventory row -------------------------------------------------- */
const ACTION_GLYPH = { attack: "sword", heal: "vial", light: "flame", spell: "feather" };
function InvRow({ item, onAct, onCount, lit = 0, snuffed = 0 }) {
  const hasCount = item.count !== undefined;
  const reusable = item.action === "light" && !item.light.consumable;
  const usable = !!item.action && (reusable || !hasCount || item.count > 0);
  const burning = lit > 0;
  const showStepper = hasCount && !!onCount;   // consumables adjust their count in place
  let chipLabel = item.actionLabel, chipGlyph = ACTION_GLYPH[item.action];
  if (reusable && burning) { chipLabel = "Snuff"; chipGlyph = "snuff"; }
  else if (reusable && snuffed > 0) { chipLabel = "Relight"; chipGlyph = "flame"; }
  const note = burning ? `${lit} burning`
    : (item.action === "light" && snuffed > 0) ? `${snuffed} snuffed · resume above`
    : (hasCount && item.count === 0) ? "None remaining" : item.note;
  const Main = usable ? "button" : "div";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%",
      padding: "5px 13px", borderRadius: 6,
      background: "rgba(0,0,0,0.22)",
      boxShadow: burning ? "inset 0 0 0 1px color-mix(in oklab, var(--accent) 45%, transparent)" : "inset 0 0 0 1px rgba(0,0,0,0.3)",
      opacity: hasCount && item.count === 0 ? (showStepper ? 0.78 : 0.5) : 1 }}>
      <Main onClick={usable ? onAct : undefined} className={usable ? "tile" : ""}
        style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 12,
          background: "transparent", border: "none", textAlign: "left", padding: "7px 0",
          borderRadius: 6, cursor: usable ? "pointer" : "default" }}>
        <span className={"glyph" + (burning ? " mk-flicker" : "")}
          style={{ color: burning ? "var(--accent)" : usable ? "var(--accent)" : "var(--chrome-dim)",
            width: 26, flexShrink: 0, filter: burning ? "drop-shadow(0 0 7px var(--rune-glow))" : "none" }}>
          <Glyph name={item.glyph} size={20} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600, color: "var(--chrome-text)" }}>
            {item.name}{hasCount && !showStepper ? <span style={{ color: "var(--chrome-faint)", fontWeight: 400 }}> ×{item.count}</span> : null}
          </div>
          <div style={{ fontSize: 13, color: burning ? "var(--accent)" : "var(--chrome-faint)" }}>{note}</div>
        </div>
        {usable && !showStepper && (
          <span className="chip" style={{ display: "inline-flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
            <Glyph name={chipGlyph} size={12} /> {chipLabel}
          </span>
        )}
      </Main>
      {showStepper && <CountStepper value={item.count} onChange={(v) => onCount(item, v)} />}
    </div>
  );
}

/* ---- active light sources with live countdown timers --------------- */
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${p(m)}:${p(s)}` : `${m}:${p(s)}`;
}
function LightPanel({ lights, onSnuff, onRelight, onDiscard }) {
  if (!lights.length) return null;
  const now = Date.now();
  const lit = lights.filter(l => l.state === "lit");
  const snuffed = lights.filter(l => l.state === "snuffed");
  const smallBtn = (glyph, label, onClick, accent) => (
    <button className="tile" onClick={onClick} title={label}
      style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 5, borderRadius: 6,
        padding: "7px 10px", border: accent ? "none" : "1px solid color-mix(in oklab, var(--accent) 24%, transparent)",
        background: accent ? "linear-gradient(180deg, color-mix(in oklab, var(--accent) 92%, #fff 14%), var(--accent))" : "transparent",
        color: accent ? "var(--accent-ink)" : "var(--chrome-dim)",
        fontFamily: "var(--font-display)", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
        boxShadow: accent ? "0 0 10px var(--rune-glow)" : "none" }}>
      <Glyph name={glyph} size={13} /> {label}
    </button>
  );
  return (
    <div style={{ marginBottom: 5 }}>
      <div className="rule" style={{ marginBottom: 10 }}>
        <span className="t-eyebrow" style={{ flexShrink: 0 }}>
          Light Sources · {lit.length} burning{snuffed.length ? ` · ${snuffed.length} snuffed` : ""}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 11 }}>
        {lit.map(l => {
          const remain = Math.max(0, (l.expires - now) / 1000);
          const low = remain / l.total < 0.2;
          const tone = low ? "var(--danger)" : "var(--accent)";
          return (
            <div key={l.uid} className="slab-recess" style={{ padding: "10px 12px", borderRadius: 6,
              display: "flex", alignItems: "center", gap: 11 }}>
              <span className="glyph mk-flicker" style={{ color: tone, flexShrink: 0,
                filter: `drop-shadow(0 0 8px ${tone})` }}><Glyph name={l.glyph} size={20} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 600,
                    color: "var(--chrome-text)", flex: 1 }}>{l.name}</span>
                  <span style={{ fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 16,
                    color: tone, fontVariantNumeric: "tabular-nums" }}>{fmtTime(remain)}</span>
                </div>
                <div style={{ marginTop: 6 }}><Meter value={remain} max={l.total} tone={low ? "danger" : "accent"} height={6} /></div>
                {low && <div style={{ fontSize: 11, fontStyle: "italic", color: "var(--danger)", marginTop: 4 }}>
                  Guttering — about to burn out</div>}
              </div>
              {smallBtn("snuff", "Snuff", () => onSnuff(l.uid), false)}
            </div>
          );
        })}
        {snuffed.map(l => (
          <div key={l.uid} className="slab-recess" style={{ padding: "10px 12px", borderRadius: 6,
            display: "flex", alignItems: "center", gap: 11, opacity: 0.82 }}>
            <span className="glyph" style={{ color: "var(--chrome-faint)", flexShrink: 0 }}>
              <Glyph name={l.glyph} size={20} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 600,
                  color: "var(--chrome-dim)", flex: 1 }}>{l.name}</span>
                <span style={{ fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 16,
                  color: "var(--chrome-dim)", fontVariantNumeric: "tabular-nums" }}>{fmtTime(l.remaining)}</span>
              </div>
              <div style={{ fontSize: 11.5, fontStyle: "italic", color: "var(--chrome-faint)", marginTop: 3 }}>
                Snuffed · time preserved
              </div>
            </div>
            <IconButton glyph="close" label="Discard" size={13} tone="chrome-faint"
              onClick={() => onDiscard(l.uid)} style={{ flexShrink: 0 }} />
            {smallBtn("flame", "Relight", () => onRelight(l.uid), true)}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- healing draught: confirm -> drink -> apply HP ----------------- */
function ConsumeHealDialog({ item, hp, hpMax, onHeal, onResult, onClose }) {
  const [phase, setPhase] = useStateC("confirm");   // confirm | rolling | done
  const [res, setRes] = useStateC(null);
  const timer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const drink = () => {
    setPhase("rolling");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const rolls = rollN(item.dice.n, item.dice.sides);
      const amt = rolls.reduce((a, b) => a + b, 0) + item.dice.bonus;
      const newHp = Math.min(hpMax, hp + amt);
      const gained = newHp - hp;
      onHeal(newHp);
      setRes({ rolls, amt, gained, newHp });
      setPhase("done");
      if (onResult) onResult({ label: "Healing Draught", value: "+" + gained, sub: "HP restored",
        tone: "var(--accent-2)" });
    }, 600);
  };

  return (
    <Scrim onClose={onClose}>
      <div className="slab" style={{ width: 300, padding: "22px 20px 18px", textAlign: "center", position: "relative" }}>
        <div className="mk-torch" style={{ top: -90, left: "50%", transform: "translateX(-50%)", width: 200, height: 200 }} />
        <div style={{ position: "relative" }}>
          <span className="glyph" style={{ color: "var(--accent-2)", filter: "drop-shadow(0 0 8px var(--accent-2))" }}>
            <Glyph name="vial" size={30} /></span>
          {phase === "confirm" && (
            <React.Fragment>
              <div className="t-title" style={{ fontSize: 19, margin: "8px 0 6px" }}>Drink Healing Draught?</div>
              <div style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--chrome-dim)", lineHeight: 1.45 }}>
                This consumes <b style={{ color: "var(--chrome-text)" }}>1 of {item.count}</b> and restores
                {" "}<b style={{ color: "var(--accent-2)" }}>2d4+2</b> hit points. Current HP {hp} / {hpMax}.
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
                <button className="btn" onClick={drink} style={{ flex: 1, display: "flex", alignItems: "center",
                  justifyContent: "center", gap: 8 }}><Glyph name="check" size={15} /> Drink</button>
              </div>
            </React.Fragment>
          )}
          {phase === "rolling" && (
            <div style={{ fontFamily: "var(--font-body)", fontStyle: "italic", fontSize: 15,
              color: "var(--chrome-faint)", margin: "14px 0 6px" }}>The draught takes hold…</div>
          )}
          {phase === "done" && res && (
            <React.Fragment>
              <div className="t-num-hero" style={{ color: "var(--accent-2)", textShadow: "0 0 18px currentColor", marginTop: 6 }}>+{res.gained} HP</div>
              <div style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--chrome-faint)" }}>
                2d4+2 [{res.rolls.join(",")}] +2 = {res.amt}{res.gained < res.amt ? " · capped at max" : ""}
              </div>
              <div style={{ margin: "14px 0 4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                  <span className="glyph" style={{ color: "var(--danger)" }}><Glyph name="heart" size={15} /></span>
                  <span style={{ flex: 1, textAlign: "left", fontFamily: "var(--font-display)", fontSize: 10.5,
                    letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--chrome-dim)" }}>Hit Points</span>
                  <span style={{ fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 16,
                    color: "var(--chrome-text)" }}>{res.newHp} / {hpMax}</span>
                </div>
                <Meter value={res.newHp} max={hpMax} tone="danger" height={9} />
              </div>
              <button className="btn" onClick={onClose} style={{ width: "100%", marginTop: 14 }}>Done</button>
            </React.Fragment>
          )}
        </div>
      </div>
    </Scrim>
  );
}

/* ---- torch: simple consume confirmation ---------------------------- */
function LightDialog({ item, remaining, onConfirm, onClose }) {
  const [lit, setLit] = useStateC(false);
  const L = item.light;
  const consumable = L.consumable;
  const one = item.singular || item.name;
  const durLabel = L.minutes >= 60
    ? `${L.minutes / 60} hour${L.minutes >= 120 ? "s" : ""}`
    : `${L.minutes} minutes`;
  const doLight = () => { onConfirm(); setLit(true); };
  return (
    <Scrim onClose={onClose}>
      <div className="slab" style={{ width: 296, padding: "22px 20px 18px", textAlign: "center", position: "relative" }}>
        <div className="mk-torch" style={{ top: -80, left: "50%", transform: "translateX(-50%)", width: 200, height: 200,
          opacity: lit ? 1 : 0.4 }} />
        <div style={{ position: "relative" }}>
          <span className={"glyph" + (lit ? " mk-flicker" : "")}
            style={{ color: "var(--accent)", filter: lit ? "drop-shadow(0 0 12px var(--accent))" : "none" }}>
            <Glyph name={item.glyph} size={30} /></span>
          {!lit ? (
            <React.Fragment>
              <div className="t-title" style={{ fontSize: 19, margin: "8px 0 6px" }}>
                Light {consumable ? "a " + one : "the " + item.name}?
              </div>
              <div style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--chrome-dim)", lineHeight: 1.45 }}>
                {consumable
                  ? <React.Fragment>This consumes <b style={{ color: "var(--chrome-text)" }}>1 of {remaining}</b> and burns for{" "}
                      <b style={{ color: "var(--accent)" }}>{durLabel}</b> on a live timer.</React.Fragment>
                  : <React.Fragment>The {item.name.toLowerCase()} burns for <b style={{ color: "var(--accent)" }}>{durLabel}</b> on
                      a live timer. Snuff it any time to preserve the rest.</React.Fragment>}
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
                <button className="btn" onClick={doLight} style={{ flex: 1, display: "flex", alignItems: "center",
                  justifyContent: "center", gap: 8 }}><Glyph name="flame" size={15} /> Light</button>
              </div>
            </React.Fragment>
          ) : (
            <React.Fragment>
              <div className="t-title" style={{ fontSize: 19, margin: "8px 0 6px" }}>
                The {one.toLowerCase()} flares to life.
              </div>
              <div style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--chrome-dim)" }}>
                Its {durLabel} timer is now counting down{consumable ? ` · ${Math.max(0, remaining - 1)} left in your pack` : ""}.
              </div>
              <button className="btn" onClick={onClose} style={{ width: "100%", marginTop: 16 }}>Done</button>
            </React.Fragment>
          )}
        </div>
      </div>
    </Scrim>
  );
}

/* ---- spell scroll: info -> cast (consumes) ------------------------- */
function SpellDialog({ item, onCast, onResult, onClose }) {
  const sp = item.spell;
  const [phase, setPhase] = useStateC("info");   // info | rolling | done
  const [res, setRes] = useStateC(null);
  const timer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const cast = () => {
    setPhase("rolling");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const rolls = rollN(sp.dmg.n, sp.dmg.sides);
      const total = rolls.reduce((a, b) => a + b, 0) + sp.dmg.bonus;
      onCast();
      setRes({ rolls, total });
      setPhase("done");
      if (onResult) onResult({ label: sp.name, value: total, sub: sp.dmgLabel, tone: "var(--danger)" });
    }, 600);
  };

  const Fact = ({ label, value }) => (
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 9, letterSpacing: "0.16em",
        textTransform: "uppercase", color: "var(--parch-ink-soft)" }}>{label}</div>
      <div style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--ink)", fontWeight: 600 }}>{value}</div>
    </div>
  );

  return (
    <Scrim onClose={onClose}>
      <div className="parch" style={{ width: 312, padding: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 11 }}>
          <span className="glyph" style={{ width: 40, height: 40, borderRadius: 8, flexShrink: 0,
            background: "color-mix(in oklab, var(--parch-ink-soft) 18%, transparent)", color: "var(--parch-ink-soft)", boxShadow: "inset 0 0 0 1px var(--parch-line)" }}>
            <Glyph name="scroll" size={22} /></span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, color: "var(--ink)",
              lineHeight: 1.1 }}>{sp.name}</div>
            <div style={{ fontSize: 12, color: "var(--parch-ink-soft)", fontFamily: "var(--font-display)",
              letterSpacing: "0.06em", marginTop: 2 }}>Level {sp.level} · {sp.school} Spell Scroll</div>
          </div>
        </div>

        {phase === "info" && (
          <React.Fragment>
            <div style={{ display: "flex", gap: 10, marginTop: 14,
              borderTop: "1px solid var(--parch-line)", borderBottom: "1px solid var(--parch-line)", padding: "10px 0" }}>
              <Fact label="Range" value={sp.range} />
              <Fact label="Duration" value={sp.duration} />
              <Fact label="Effect" value={`${sp.dmg.n}d${sp.dmg.sides}+${sp.dmg.bonus}`} />
            </div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--ink-2)", lineHeight: 1.5,
              marginTop: 12, fontStyle: "italic" }}>{sp.desc}</div>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button onClick={onClose} style={{ flex: "0 0 auto", padding: "13px 18px", borderRadius: 4,
                border: "1px solid var(--parch-line)", background: "transparent", cursor: "pointer",
                fontFamily: "var(--font-display)", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase",
                color: "var(--parch-ink-soft)" }}>Cancel</button>
              <button className="btn" onClick={cast} style={{ flex: 1, display: "flex", alignItems: "center",
                justifyContent: "center", gap: 8 }}><Glyph name="flame" size={15} /> Cast Spell</button>
            </div>
            <div style={{ textAlign: "center", fontSize: 12, color: "var(--parch-ink-soft)", marginTop: 9, fontStyle: "italic" }}>
              Casting expends this one-use scroll.
            </div>
          </React.Fragment>
        )}
        {phase === "rolling" && (
          <div style={{ textAlign: "center", fontFamily: "var(--font-body)", fontStyle: "italic", fontSize: 15,
            color: "var(--ink-2)", padding: "26px 0" }}>The runes ignite and the dart takes form…</div>
        )}
        {phase === "done" && res && (
          <div style={{ textAlign: "center", padding: "14px 0 4px" }}>
            <div className="t-label-md" style={{ color: "var(--parch-ink-soft)" }}>{sp.dmgLabel}</div>
            <div className="t-num-hero" style={{ color: "var(--danger)",
              textShadow: "0 0 16px color-mix(in oklab, var(--danger) 50%, transparent)" }}>{res.total}</div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--ink-2)" }}>
              {sp.dmg.n}d{sp.dmg.sides} [{res.rolls.join(",")}] +{sp.dmg.bonus} · strikes unerringly
            </div>
            <button className="btn" onClick={onClose} style={{ width: "100%", marginTop: 16 }}>Done</button>
          </div>
        )}
      </div>
    </Scrim>
  );
}

/* ===== CHARACTER BUILDER ============================================ */
const STEPS = ["Identity", "Abilities", "Calling", "Visage"];
const ANCESTRIES = ["Human", "Elf", "Dwarf", "Halfling", "Half-Orc", "Gnome"];
const CLASSES = [
  { name: "Fighter", glyph: "sword", hd: "d8", note: "Master of arms & armour" },
  { name: "Cleric", glyph: "shield", hd: "d6", note: "Channels divine favour" },
  { name: "Magic-User", glyph: "vial", hd: "d4", note: "Wields arcane spells" },
  { name: "Thief", glyph: "gem", hd: "d4", note: "Stealth, locks & traps" },
];

/* ability-score generation methods */
const METHOD_INFO = {
  inorder: { name: "3d6 in order", desc: "Roll down the line — fate sets each score.",
    roller: "3d6 · down the line", hint: "The traditional way: roll 3d6 for each ability, in order. No swaps." },
  assign3: { name: "3d6, then assign", desc: "Roll six 3d6 totals, place them where you like.",
    roller: "3d6 × 6 · assign", hint: "Tap a rolled value, then tap an ability stone to place it." },
  assign4: { name: "4d6 drop lowest, assign", desc: "Roll six 4d6 (drop the lowest), then assign.",
    roller: "4d6 drop lowest × 6", hint: "Tap a rolled value, then tap an ability stone to place it." },
};
const roll3 = () => rollN(3, 6).reduce((a, b) => a + b, 0);
const roll4drop = () => { const d = rollN(4, 6).sort((a, b) => b - a); return d[0] + d[1] + d[2]; };
const rollInOrder = (order) => { const r = {}; order.forEach(ab => r[ab] = roll3()); return r; };

/* generation-method picker (vertical, 3 options) */
function MethodPicker({ method, onChange }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {Object.keys(METHOD_INFO).map(k => {
        const m = METHOD_INFO[k], active = method === k;
        return (
          <button key={k} className="tile" onClick={() => onChange(k)} style={{
            display: "flex", alignItems: "center", gap: 11, padding: "11px 13px", borderRadius: 6,
            textAlign: "left", border: "none", outline: "none",
            background: active ? "color-mix(in oklab, var(--accent) 14%, transparent)" : "rgba(0,0,0,0.22)",
            boxShadow: active ? "inset 0 0 0 1.5px var(--accent)" : "inset 0 0 0 1px rgba(0,0,0,0.3)" }}>
            <span style={{ width: 20, height: 20, borderRadius: "50%", flexShrink: 0, display: "grid",
              placeItems: "center", border: active ? "none" : "1px solid var(--chrome-faint)",
              background: active ? "var(--accent)" : "transparent", color: "var(--accent-ink)" }}>
              {active && <Glyph name="check" size={12} />}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14, letterSpacing: "0.03em",
                color: active ? "var(--accent)" : "var(--chrome-text)" }}>{m.name}</div>
              <div style={{ fontSize: 13, color: "var(--chrome-faint)" }}>{m.desc}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* pool of rolled values awaiting assignment */
function ScorePool({ pool, sel, onPick }) {
  const avail = pool.filter(c => !c.assignedTo);
  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span className="t-eyebrow">Rolled Values</span>
        <span style={{ fontSize: 12, color: "var(--chrome-faint)", fontStyle: "italic" }}>
          {avail.length ? `${avail.length} to place` : "all placed ✦"}
        </span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, minHeight: 46 }}>
        {avail.length === 0 && (
          <span style={{ fontSize: 13, color: "var(--chrome-faint)", fontStyle: "italic", alignSelf: "center" }}>
            Every value assigned — tap a stone to send one back.
          </span>
        )}
        {avail.map(c => {
          const selected = sel === c.id;
          return (
            <button key={c.id} onClick={() => onPick(c.id)} style={{
              width: 46, height: 46, borderRadius: 8, border: "none", cursor: "pointer",
              fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 18,
              background: selected ? "var(--accent)" : "var(--stone)",
              color: selected ? "var(--accent-ink)" : "var(--chrome-text)",
              boxShadow: selected ? "0 0 14px var(--rune-glow)"
                : "inset 0 1px 0 var(--stone-hi), inset 0 -2px 4px var(--stone-lo), inset 0 0 0 1px var(--stone-edge)",
              transition: "transform .12s ease", transform: selected ? "translateY(-2px)" : "none" }}>
              {c.value}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BuilderScreen({ go, onCreate, systems }) {
  const order = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
  const [step, setStep] = useStateC(0);
  const [name, setName] = useStateC("");
  const [ancestry, setAncestry] = useStateC("Human");
  const [klass, setKlass] = useStateC("Fighter");
  const [system, setSystem] = useStateC("OSE");
  const [method, setMethod] = useStateC("inorder");
  const [inorder, setInorder] = useStateC(() => rollInOrder(["STR", "DEX", "CON", "INT", "WIS", "CHA"]));
  const [pool, setPool] = useStateC([]);      // assign modes: [{ id, value, assignedTo }]
  const [sel, setSel] = useStateC(null);       // picked-up pool chip id
  const assignMode = method !== "inorder";

  const scoreFor = (ab) => assignMode
    ? (pool.find(p => p.assignedTo === ab)?.value ?? null)
    : inorder[ab];

  const roll = () => {
    setSel(null);
    if (!assignMode) { setInorder(rollInOrder(order)); setPool([]); return; }
    const die = method === "assign4" ? roll4drop : roll3;
    const vals = [0, 1, 2, 3, 4, 5]
      .map(i => ({ id: "v" + i + "-" + Math.random().toString(36).slice(2, 5), value: die(), assignedTo: null }))
      .sort((a, b) => b.value - a.value);
    setPool(vals); setInorder({});
  };
  const changeMethod = (m) => {
    setMethod(m); setSel(null);
    if (m === "inorder") { setInorder(rollInOrder(order)); setPool([]); }
    else { setPool([]); setInorder({}); }
  };
  const pickChip = (id) => setSel(s => s === id ? null : id);
  const assignTo = (ab) => {
    if (!assignMode) return;
    if (sel == null) {                          // no chip picked up -> clear this stone
      setPool(p => p.map(c => c.assignedTo === ab ? { ...c, assignedTo: null } : c));
      return;
    }
    setPool(p => p.map(c => {
      if (c.id === sel) return { ...c, assignedTo: ab };          // place picked chip
      if (c.assignedTo === ab) return { ...c, assignedTo: null }; // bump the prior occupant
      return c;
    }));
    setSel(null);
  };

  return (
    <div className="mk-screen rise" style={{ display: "flex", flexDirection: "column" }}>
      {/* step rail */}
      <div style={{ padding: "6px 16px 4px", display: "flex", alignItems: "center", gap: 6 }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <span style={{ width: 26, height: 26, borderRadius: "50%", display: "grid", placeItems: "center",
                fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 12,
                background: i <= step ? "var(--accent)" : "rgba(0,0,0,0.3)",
                color: i <= step ? "var(--accent-ink)" : "var(--chrome-faint)",
                boxShadow: i === step ? "0 0 12px var(--rune-glow)" : "inset 0 0 0 1px var(--stone-edge)" }}>
                {["I","II","III","IV"][i]}</span>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 8.5, letterSpacing: "0.1em",
                textTransform: "uppercase", color: i === step ? "var(--accent)" : "var(--chrome-faint)" }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <div style={{ flex: 1, height: 1, marginBottom: 14,
              background: i < step ? "var(--accent)" : "var(--hairline)" }} />}
          </React.Fragment>
        ))}
      </div>

      <div style={{ flex: 1, padding: "10px 16px 4px" }}>
        {step === 0 && (
          <div className="rise">
            <SectionLabel>Name & Lineage</SectionLabel>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Name your hero…"
              style={inputStone} />
            <div style={{ height: 16 }} />
            <SectionLabel>Ancestry</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {ANCESTRIES.map(a => (
                <button key={a} className="tile" onClick={() => setAncestry(a)} style={chipBtn(ancestry === a)}>{a}</button>
              ))}
            </div>
            {systems && systems.length > 0 && (
              <React.Fragment>
                <div style={{ height: 16 }} />
                <SectionLabel>Game System</SectionLabel>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {systems.map(s => (
                    <button key={s.id} className="tile" onClick={() => setSystem(s.id)}
                      style={chipBtn(system === s.id)}>{s.short}</button>
                  ))}
                </div>
              </React.Fragment>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="rise">
            <SectionLabel>Generation Method</SectionLabel>
            <MethodPicker method={method} onChange={changeMethod} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "16px 0 12px" }}>
              <span className="t-eyebrow">{METHOD_INFO[method].roller}</span>
              <button className="btn" onClick={roll} style={{ padding: "9px 14px", display: "flex",
                alignItems: "center", gap: 7 }}>
                <Glyph name="dice" size={15} /> {assignMode && pool.length ? "Reroll" : "Roll"}
              </button>
            </div>
            {assignMode && pool.length > 0 && <ScorePool pool={pool} sel={sel} onPick={pickChip} />}
            {assignMode && pool.length === 0 && (
              <div style={{ textAlign: "center", padding: "10px 0 14px", fontSize: 14, fontStyle: "italic",
                color: "var(--chrome-faint)" }}>Roll to generate six values to assign.</div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 9, marginTop: assignMode ? 12 : 0 }}>
              {order.map(ab => (
                <AbilityStone key={ab} ab={ab} score={scoreFor(ab)}
                  onPick={assignMode ? assignTo : undefined}
                  highlight={assignMode && sel != null} />
              ))}
            </div>
            <div style={{ marginTop: 12, textAlign: "center", fontSize: 13, fontStyle: "italic",
              color: "var(--chrome-faint)" }}>{METHOD_INFO[method].hint}</div>
          </div>
        )}

        {step === 2 && (
          <div className="rise">
            <SectionLabel>Choose a Calling</SectionLabel>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {CLASSES.map(c => (
                <button key={c.name} className="slab tile" onClick={() => setKlass(c.name)} style={{
                  display: "flex", alignItems: "center", gap: 13, padding: 14, textAlign: "left",
                  boxShadow: klass === c.name
                    ? "inset 0 0 0 1.5px var(--accent), 0 0 18px var(--rune-glow)"
                    : "inset 0 1px 0 var(--stone-hi), inset 0 -3px 6px var(--stone-lo), inset 0 0 0 1px var(--stone-edge)" }}>
                  <span className="glyph" style={{ width: 42, height: 42, borderRadius: "50%",
                    color: klass === c.name ? "var(--accent)" : "var(--chrome-dim)",
                    background: "radial-gradient(circle, color-mix(in oklab, var(--accent) 18%, transparent), transparent 70%)" }}>
                    <Glyph name={c.glyph} size={22} /></span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16,
                      color: "var(--chrome-text)", letterSpacing: "0.03em" }}>{c.name}</div>
                    <div style={{ fontSize: 13.5, color: "var(--chrome-faint)" }}>{c.note}</div>
                  </div>
                  <span className="chip">HD {c.hd}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="rise">
            <SectionLabel>Avatar & VTT Token</SectionLabel>
            {/* avatar upload */}
            <div className="slab-recess" style={{ padding: 16, borderRadius: 8, display: "flex", gap: 14 }}>
              <button className="tile" style={{ width: 96, height: 96, flexShrink: 0, borderRadius: 8,
                border: "2px dashed color-mix(in oklab, var(--accent) 40%, transparent)", background: "rgba(0,0,0,0.25)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6,
                color: "var(--accent)" }}>
                <Glyph name="upload" size={24} />
                <span style={{ fontFamily: "var(--font-display)", fontSize: 9, letterSpacing: "0.1em",
                  textTransform: "uppercase" }}>Upload</span>
              </button>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--chrome-text)", lineHeight: 1.4 }}>
                  Drag a portrait or choose from the Vault. We'll forge a circular VTT token automatically.
                </div>
                <button className="btn btn-ghost" style={{ marginTop: 10, padding: "8px 12px", display: "inline-flex",
                  alignItems: "center", gap: 7 }}>
                  <Glyph name="gem" size={14} /> From Vault
                </button>
              </div>
            </div>
            {/* token preview + crop */}
            <div style={{ marginTop: 12, display: "flex", gap: 14, alignItems: "center" }}>
              <div style={{ position: "relative", width: 92, height: 92 }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%",
                  background: "radial-gradient(circle at 50% 30%, #4a3a26, #241a10)",
                  boxShadow: "inset 0 0 0 3px var(--gold), 0 0 16px var(--rune-glow)" }}>
                  <svg viewBox="0 0 92 92" width={92} height={92}>
                    <path d="M46 26a13 13 0 1 0 0 26 13 13 0 0 0 0-26ZM22 78c2-13 12-19 24-19s22 6 24 19Z"
                      fill="rgba(212,180,120,0.6)" /></svg>
                </div>
                <span style={{ position: "absolute", top: -6, right: -6, width: 28, height: 28, borderRadius: "50%",
                  background: "var(--accent)", display: "grid", placeItems: "center", color: "var(--accent-ink)",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.5)" }}><Glyph name="crop" size={14} /></span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 11, letterSpacing: "0.14em",
                  textTransform: "uppercase", color: "var(--accent)" }}>Token Preview</div>
                <div style={{ fontSize: 13.5, color: "var(--chrome-faint)", marginTop: 3 }}>
                  Pinch to crop · choose a frame border below
                </div>
                <div style={{ display: "flex", gap: 7, marginTop: 9 }}>
                  {["var(--gold)", "var(--accent-2)", "var(--danger)"].map((c, i) => (
                    <span key={i} style={{ width: 26, height: 26, borderRadius: "50%",
                      boxShadow: `inset 0 0 0 3px ${c}`, background: "rgba(0,0,0,0.3)",
                      cursor: "pointer", outline: i === 0 ? "1px solid var(--chrome-dim)" : "none", outlineOffset: 2 }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* footer nav */}
      <div style={{ padding: "10px 16px 4px", display: "flex", gap: 10 }}>
        <button className="btn btn-ghost" onClick={() => step === 0 ? go("hub") : setStep(s => s - 1)}
          style={{ flex: "0 0 auto", padding: "13px 18px", display: "flex", alignItems: "center", gap: 7 }}>
          <Glyph name="back" size={15} /> {step === 0 ? "Cancel" : "Back"}
        </button>
        <button className="btn" onClick={() => {
          if (step !== STEPS.length - 1) { setStep(s => s + 1); return; }
          if (onCreate) {
            const abilities = order.reduce((o, ab) => { o[ab] = scoreFor(ab) ?? 10; return o; }, {});
            onCreate({ name, ancestry, klass, align: "Neutral", system, abilities });
          } else go("sheet");
        }}
          style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {step === STEPS.length - 1 ? <><Glyph name="check" size={16} /> Bind Hero</> : <>Continue <Glyph name="chevron" size={15} /></>}
        </button>
      </div>
    </div>
  );
}

/* ===== RULESET LIBRARY ============================================== */
const RULESETS = [
  { name: "Old-School Essentials", ver: "3.2", size: "4.1 MB", state: "installed",
    compat: "Core · B/X compatible · SRD", featured: true,
    desc: "The complete B/X retroclone. Classes, spells, monsters and procedures." },
  { name: "Knave 2e", ver: "2.0", size: "1.8 MB", state: "installed",
    compat: "Rules-light · slot inventory", desc: "Minimalist OSR with elegant ability-die mechanics." },
  { name: "Cairn", ver: "1.7", size: "0.9 MB", state: "download",
    compat: "NSR · no classes · death saves", desc: "Survival-focused dungeon crawling, ultralight." },
  { name: "Shadowdark", ver: "1.1", size: "6.3 MB", state: "download", progress: 62,
    compat: "5e-adjacent · torch timers", desc: "Modern OSR with real-time light tracking." },
  { name: "Dolmenwood", ver: "0.9", size: "12 MB", state: "update",
    compat: "OSE-compatible · setting", desc: "Fairy-tale wilderness sandbox & bestiary." },
];

function RulesetScreen() {
  const featured = RULESETS.find(r => r.featured);
  return (
    <div className="mk-screen rise">
      <div style={{ padding: "6px 16px 0" }}>
        <SectionLabel>Featured Tome</SectionLabel>
        <div className="parch" style={{ padding: 16, position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <span className="glyph" style={{ width: 44, height: 44, borderRadius: 8, flexShrink: 0,
              background: "color-mix(in oklab, var(--parch-ink-soft) 20%, transparent)", color: "var(--parch-ink-soft)",
              boxShadow: "inset 0 0 0 1px var(--parch-line)" }}><Glyph name="book" size={24} /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18,
                color: "var(--ink)", lineHeight: 1.1 }}>{featured.name}</div>
              <div style={{ fontSize: 12, color: "var(--parch-ink-soft)", fontFamily: "var(--font-display)",
                letterSpacing: "0.08em", marginTop: 2 }}>v{featured.ver} · {featured.compat}</div>
            </div>
          </div>
          <div style={{ fontSize: 15, color: "var(--ink-2)", lineHeight: 1.45, marginTop: 10 }}>{featured.desc}</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 12,
            fontFamily: "var(--font-display)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase",
            color: "var(--success)" }}>
            <Glyph name="check" size={15} /> Installed · Active
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 16px 0" }}>
        <SectionLabel>The Library</SectionLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {RULESETS.filter(r => !r.featured).map((r, i) => <RulesetRow key={i} r={r} />)}
        </div>
      </div>
    </div>
  );
}

function RulesetRow({ r }) {
  const [state, setState] = useStateC(r.state);
  const [prog, setProg] = useStateC(r.progress || 0);
  const start = () => {
    if (state === "installed") return;
    setState("downloading");
    let p = prog;
    const t = setInterval(() => {
      p += 8 + Math.random() * 12;
      if (p >= 100) { p = 100; clearInterval(t); setState("installed"); }
      setProg(Math.min(100, p));
    }, 160);
  };
  return (
    <div className="slab" style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span className="glyph" style={{ width: 40, height: 40, borderRadius: 8, flexShrink: 0,
          color: "var(--accent)", background: "rgba(0,0,0,0.3)", boxShadow: "inset 0 0 0 1px var(--stone-edge)" }}>
          <Glyph name="scroll" size={22} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15.5,
              color: "var(--chrome-text)" }}>{r.name}</span>
            <span style={{ fontSize: 11, color: "var(--chrome-faint)", fontFamily: "var(--font-display)",
              letterSpacing: "0.06em" }}>v{r.ver}</span>
          </div>
          <div style={{ fontSize: 13, color: "var(--chrome-faint)", marginTop: 1 }}>{r.compat}</div>
          <div style={{ fontSize: 13.5, color: "var(--chrome-dim)", marginTop: 6, lineHeight: 1.4 }}>{r.desc}</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
        <span style={{ fontSize: 11, color: "var(--chrome-faint)", fontFamily: "var(--font-display)",
          letterSpacing: "0.08em", flex: 1 }}>{r.size}</span>
        {state === "downloading" ? (
          <div style={{ flex: 2, display: "flex", alignItems: "center", gap: 8 }}>
            <Meter value={prog} max={100} tone="arcane" height={6} />
            <span style={{ fontFamily: "var(--font-numeral)", fontSize: 12, color: "var(--accent-2)", minWidth: 34 }}>
              {Math.round(prog)}%</span>
          </div>
        ) : (
          <button className={state === "installed" ? "btn btn-ghost" : "btn"} onClick={start}
            style={{ padding: "9px 14px", display: "flex", alignItems: "center", gap: 7,
              fontSize: 11, opacity: state === "installed" ? 0.8 : 1 }}>
            {state === "installed" ? <><Glyph name="check" size={14} /> Installed</>
              : state === "update" ? <><Glyph name="sync" size={14} /> Update</>
              : <><Glyph name="download" size={14} /> Download</>}
          </button>
        )}
      </div>
    </div>
  );
}

/* ===== VAULT (assets, light) ======================================== */
function VaultScreen() {
  const items = [
    { name: "Aldric · Portrait", kind: "avatar" },
    { name: "Aldric · Token", kind: "token" },
    { name: "Maelis · Portrait", kind: "avatar" },
    { name: "Goblin Warband", kind: "token" },
    { name: "Greywarden Map", kind: "avatar" },
  ];
  return (
    <div className="mk-screen rise">
      <div style={{ padding: "6px 16px 0" }}>
        <SectionLabel>The Vault</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
          <button className="slab tile" style={{ aspectRatio: "1", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 8, color: "var(--accent)",
            border: "none" }}>
            <Glyph name="upload" size={26} />
            <span style={{ fontFamily: "var(--font-display)", fontSize: 10, letterSpacing: "0.12em",
              textTransform: "uppercase" }}>Add Asset</span>
          </button>
          {items.map((it, i) => (
            <div key={i} className="slab" style={{ aspectRatio: "1", position: "relative", overflow: "hidden",
              display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: it.kind === "token" ? "62%" : "78%", aspectRatio: "1",
                borderRadius: it.kind === "token" ? "50%" : 6,
                background: "radial-gradient(circle at 50% 30%, #4a3a26, #1c140a)",
                boxShadow: it.kind === "token"
                  ? "inset 0 0 0 3px var(--gold), 0 0 12px var(--rune-glow)"
                  : "inset 0 0 0 1px var(--gold)" }}>
                <svg viewBox="0 0 60 60" width="100%" height="100%">
                  <path d="M30 18a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM15 50c1-9 8-13 15-13s14 4 15 13Z"
                    fill="rgba(212,180,120,0.55)" /></svg>
              </div>
              <span style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 8px 7px",
                fontFamily: "var(--font-body)", fontSize: 11.5, color: "var(--chrome-text)", textAlign: "center",
                background: "linear-gradient(transparent, rgba(0,0,0,0.7))" }}>{it.name}</span>
              <span className="chip" style={{ position: "absolute", top: 7, right: 7, fontSize: 8, padding: "3px 6px" }}>
                {it.kind}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const inputStone = {
  width: "100%", padding: "13px 14px", borderRadius: 6, border: "none",
  background: "var(--stone-2)", boxShadow: "inset 0 2px 5px rgba(0,0,0,0.6), inset 0 0 0 1px var(--stone-edge)",
  color: "var(--chrome-text)", fontFamily: "var(--font-body)", fontSize: 16, outline: "none",
};
function chipBtn(active) {
  return {
    padding: "11px 8px", borderRadius: 6, border: "none", textAlign: "center",
    fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 600,
    background: active ? "color-mix(in oklab, var(--accent) 20%, transparent)" : "var(--stone-2)",
    color: active ? "var(--accent)" : "var(--chrome-dim)",
    boxShadow: active ? "inset 0 0 0 1.5px var(--accent)" : "inset 0 0 0 1px var(--stone-edge)",
    cursor: "pointer",
  };
}

Object.assign(window, { SheetScreen, BuilderScreen, RulesetScreen, VaultScreen });
