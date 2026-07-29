// screens-roster.jsx — Roster (party list): search + filter sheet + expandable
// hero cards + per-hero tag management + grid layout variant.
const { useState: useStateR } = React;
const ABIL_ORDER = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
const modOf = (s) => Math.floor((s - 10) / 2);
const modStr = (s) => { const m = modOf(s); return (m >= 0 ? "+" : "\u2212") + Math.abs(m); };

/* ---- class-tinted portrait medallion ------------------------------- */
const CLASS_HUE = { Fighter: "#d98a5a", Cleric: "#e6c860", "Magic-User": "#74c3d0", Thief: "#84c46a" };
function HeroPortrait({ hero, size = 54 }) {
  const hue = CLASS_HUE[hero.klass] || "var(--gold)";
  return (
    <div style={{ width: size, height: size, flexShrink: 0, borderRadius: "50%", position: "relative",
      display: "grid", placeItems: "center", overflow: "hidden",
      background: "radial-gradient(circle at 50% 30%, #3d2e1c, #17110a)",
      boxShadow: "inset 0 0 0 2px var(--gold), inset 0 0 14px rgba(0,0,0,0.7), 0 2px 6px rgba(0,0,0,0.5)" }}>
      <span className="glyph" style={{ color: hue, filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.6))" }}>
        <Glyph name={classGlyph(hero.klass)} size={Math.round(size * 0.46)} stroke={1.5} />
      </span>
    </div>
  );
}

/* ---- parchment HP mini bar ----------------------------------------- */
function HpMini({ hp, max }) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  const low = hp / max <= 0.25;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span className="glyph" style={{ color: "var(--danger)", flexShrink: 0, opacity: 0.9 }}><Glyph name="heart" size={12} /></span>
      <div style={{ flex: 1, height: 7, borderRadius: 99, overflow: "hidden",
        background: "color-mix(in oklab, var(--ink) 16%, transparent)", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.28)" }}>
        <div style={{ width: pct + "%", height: "100%", borderRadius: 99,
          background: "linear-gradient(180deg, color-mix(in oklab, var(--danger) 82%, #fff 14%), var(--danger))" }} />
      </div>
      <span style={{ fontFamily: "var(--font-numeral)", fontWeight: 700, fontSize: 12.5,
        color: low ? "var(--danger)" : "var(--ink)", flexShrink: 0 }}>
        {hp}<span style={{ color: "var(--parch-ink-soft)" }}>/{max}</span></span>
    </div>
  );
}

/* ---- hero tag rail (auto ∪ custom) --------------------------------- */
function HeroTags({ hero, customTags, treatment, max }) {
  const autos = autoTagsFor(hero);
  const customs = (hero.tags || []).map(id => ({ id, label: customLabel(id, customTags), kind: "custom" }));
  let all = [...autos, ...customs];
  let extra = 0;
  if (max && all.length > max) { extra = all.length - max; all = all.slice(0, max); }
  return (
    <div className="mk-hero-tags">
      {all.map(t => <Tag key={t.id} label={t.label} kind={t.kind} treatment={treatment} />)}
      {extra > 0 && <span className="mk-tag mk-tag-more">+{extra}</span>}
    </div>
  );
}

/* ---- expandable list card ------------------------------------------ */
function HeroListCard({ hero, active, expanded, onToggle, onOpen, onSelect, onManageTags, treatment, customTags }) {
  return (
    <div className={"mk-hero-card parch" + (active ? " active" : "")}>
      {active && <span className="mk-active-seal"><Glyph name="check" size={10} /> Active</span>}
      <button className="mk-hero-head" onClick={onToggle} aria-expanded={expanded}>
        <HeroPortrait hero={hero} size={54} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18,
              color: "var(--ink)", letterSpacing: "0.01em", lineHeight: 1.1, minWidth: 0,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{hero.name}</span>
            <span className="mk-lv"><b>{hero.level}</b> LVL</span>
          </div>
          <div style={{ fontSize: 13.5, color: "var(--ink-2)", marginTop: 2, whiteSpace: "nowrap",
            overflow: "hidden", textOverflow: "ellipsis" }}>
            {hero.klass} · {hero.ancestry} · {systemShort(hero.system)}
          </div>
          <div style={{ marginTop: 8 }}><HpMini hp={hero.hp} max={hero.hpMax} /></div>
        </div>
        <span className={"mk-hero-chev" + (expanded ? " open" : "")}><Glyph name="chevron" size={15} /></span>
      </button>

      <div style={{ padding: "0 14px" }}>
        <HeroTags hero={hero} customTags={customTags} treatment={treatment} max={expanded ? 0 : 4} />
      </div>

      <div className="mk-hero-body" style={{ maxHeight: expanded ? 680 : 0, opacity: expanded ? 1 : 0 }}>
        <div style={{ padding: "12px 14px 14px" }}>
          <div className="mk-parch-rule"><span>Abilities</span></div>
          <div className="mk-abil-grid">
            {ABIL_ORDER.map(ab => {
              const sc = hero.abilities[ab];
              return (
                <div key={ab} className="mk-abil">
                  <span className="mk-abil-l">{ab}</span>
                  <span className="mk-abil-n">{sc}</span>
                  <span className="mk-abil-m" style={{ color: modOf(sc) >= 0 ? "#3f7d54" : "var(--danger)" }}>{modStr(sc)}</span>
                </div>
              );
            })}
          </div>

          <div className="mk-def-row">
            <div className="mk-def"><span className="glyph"><Glyph name="shield" size={15} /></span><b>{hero.ac}</b><i>Armour</i></div>
            <div className="mk-def"><span className="glyph"><Glyph name="feather" size={15} /></span><b>{hero.init}</b><i>Init</i></div>
            <div className="mk-def"><span className="glyph"><Glyph name="feather" size={15} /></span><b>{hero.speed}</b><i>Speed</i></div>
          </div>

          {hero.notes && <p className="mk-hero-notes">{hero.notes}</p>}

          <div style={{ display: "flex", gap: 8, marginTop: 13, alignItems: "stretch" }}>
            <button className="btn" onClick={onOpen} style={{ flex: 1, display: "flex", alignItems: "center",
              justifyContent: "center", gap: 8, padding: "12px 0" }}>
              <Glyph name="helm" size={16} /> Open sheet
            </button>
            <button className="mk-parch-ghost" onClick={active ? undefined : onSelect} disabled={active}
              style={{ flex: "0 0 auto" }}>
              {active ? "Active" : "Make active"}
            </button>
            <button className="mk-parch-icon" onClick={onManageTags} aria-label="Manage tags" title="Manage tags">
              <Glyph name="tag" size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- compact grid card --------------------------------------------- */
function HeroGridCard({ hero, active, onOpen, treatment, customTags }) {
  return (
    <button className={"mk-hero-grid parch tile" + (active ? " active" : "")} onClick={onOpen}>
      {active && <span className="mk-active-seal"><Glyph name="check" size={10} /> Active</span>}
      <HeroPortrait hero={hero} size={58} />
      <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15.5, color: "var(--ink)",
        letterSpacing: "0.01em", textAlign: "center", lineHeight: 1.1, marginTop: 9,
        maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{hero.name}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginTop: 2 }}>
        <span className="mk-lv" style={{ marginRight: 6 }}><b>{hero.level}</b> LVL</span>{hero.klass}
      </div>
      <div style={{ fontSize: 11.5, color: "var(--parch-ink-soft)", marginTop: 3, fontFamily: "var(--font-display)",
        letterSpacing: "0.08em", textTransform: "uppercase" }}>{systemShort(hero.system)}</div>
      <div style={{ width: "100%", marginTop: 10 }}><HpMini hp={hero.hp} max={hero.hpMax} /></div>
      <div style={{ marginTop: 8, width: "100%" }}><HeroTags hero={hero} customTags={customTags} treatment={treatment} max={2} /></div>
    </button>
  );
}

/* ---- search field -------------------------------------------------- */
function SearchField({ value, onChange }) {
  return (
    <div className="mk-search">
      <span className="glyph" style={{ color: "var(--chrome-faint)" }}><Glyph name="search" size={16} /></span>
      <input value={value} placeholder="Search heroes…" onChange={(e) => onChange(e.target.value)} />
      {value ? (
        <button className="mk-search-x" aria-label="Clear search" onClick={() => onChange("")}>
          <Glyph name="close" size={13} /></button>
      ) : null}
    </div>
  );
}

/* ---- active filter chips (dark chrome, removable) ------------------ */
function resolveTag(id, pool) {
  if (id.indexOf(":") >= 0) {
    const i = id.indexOf(":"), kind = id.slice(0, i), val = id.slice(i + 1);
    return { kind, label: kind === "system" ? systemShort(val) : val };
  }
  return { kind: "custom", label: customLabel(id, pool) };
}
function ActiveFilterChips({ filters, setFilters, customTags }) {
  if (!filtersActive(filters)) return null;
  const chips = [];
  if (filters.q && filters.q.trim())
    chips.push(<FacetChip key="q" glyph="search" label={"\u201C" + filters.q.trim() + "\u201D"}
      onClick={() => {}} onRemove={() => setFilters(f => ({ ...f, q: "" }))} />);
  filters.systems.forEach(s => chips.push(
    <FacetChip key={"s-" + s} dotKind="system" label={systemShort(s)} onClick={() => {}}
      onRemove={() => setFilters(f => ({ ...f, systems: f.systems.filter(x => x !== s) }))} />));
  if (filters.min > 1 || filters.max < MK_LEVEL_MAX)
    chips.push(<FacetChip key="lvl" label={"Lv " + filters.min + "\u2013" + filters.max} onClick={() => {}}
      onRemove={() => setFilters(f => ({ ...f, min: 1, max: MK_LEVEL_MAX }))} />);
  filters.tags.forEach(id => { const r = resolveTag(id, customTags); chips.push(
    <FacetChip key={"t-" + id} dotKind={r.kind} label={r.label} onClick={() => {}}
      onRemove={() => setFilters(f => ({ ...f, tags: f.tags.filter(x => x !== id) }))} />); });
  return (
    <div className="mk-active-chips">
      {chips}
      <button className="mk-clear-all" onClick={() => setFilters(emptyFilters())}>Clear all</button>
    </div>
  );
}

/* ---- bottom sheet shell -------------------------------------------- */
function BottomSheet({ title, onClose, children, footer }) {
  return (
    <div className="mk-sheet-scrim" onClick={onClose}>
      <div className="mk-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="mk-sheet-grip" />
        <div className="mk-sheet-hd">
          <span className="t-title" style={{ fontSize: 17, letterSpacing: "0.06em", flex: 1 }}>{title}</span>
          <IconButton glyph="close" label="Close" size={16} tone="chrome-dim" variant="recess" onClick={onClose} />
        </div>
        <div className="mk-sheet-body">{children}</div>
        {footer && <div className="mk-sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}
function SheetSection({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div className="mk-sheet-sect">{label}</div>
      {children}
    </div>
  );
}

/* ---- inline "create a tag" input ----------------------------------- */
function NewTagInline({ onCreate, placeholder = "New tag…" }) {
  const [val, setVal] = useStateR("");
  const add = () => { const v = val.trim(); if (v) { onCreate(v); setVal(""); } };
  return (
    <div className="mk-newtag">
      <span className="glyph" style={{ color: "var(--accent)" }}><Glyph name="plus" size={14} /></span>
      <input value={val} placeholder={placeholder}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") add(); }} />
      <button className="mk-newtag-add" onClick={add} disabled={!val.trim()}>Create</button>
    </div>
  );
}

/* ---- level range control (dual stepper + span track) --------------- */
function RangeRow({ min, max, onMin, onMax }) {
  const span = MK_LEVEL_MAX - 1;
  const l = ((min - 1) / span) * 100, r = ((max - 1) / span) * 100;
  const step = (glyph, label, on) => (
    <button className="mk-range-step" onClick={on} aria-label={label}><Glyph name={glyph} size={14} /></button>
  );
  return (
    <div className="mk-range">
      <div className="mk-range-track">
        <div className="mk-range-fill" style={{ left: l + "%", right: (100 - r) + "%" }} />
      </div>
      <div className="mk-range-ctrls">
        <div className="mk-range-grp">
          <span className="mk-range-cap">Min</span>
          {step("minus", "Lower minimum", () => onMin(Math.max(1, min - 1)))}
          <span className="mk-range-val">{min}</span>
          {step("plus", "Raise minimum", () => onMin(Math.min(max, min + 1)))}
        </div>
        <div className="mk-range-grp">
          <span className="mk-range-cap">Max</span>
          {step("minus", "Lower maximum", () => onMax(Math.max(min, max - 1)))}
          <span className="mk-range-val">{max}</span>
          {step("plus", "Raise maximum", () => onMax(Math.min(MK_LEVEL_MAX, max + 1)))}
        </div>
      </div>
    </div>
  );
}

/* ---- FILTER SHEET -------------------------------------------------- */
function FilterSheet({ roster, filters, setFilters, customTags, onCreateTag, onClose }) {
  const systemsPresent = MK_SYSTEMS.filter(s => roster.some(h => h.system === s.id));
  const toggleSystem = (id) => setFilters(f => ({ ...f,
    systems: f.systems.includes(id) ? f.systems.filter(s => s !== id) : [...f.systems, id] }));
  const toggleTag = (id) => setFilters(f => ({ ...f,
    tags: f.tags.includes(id) ? f.tags.filter(t => t !== id) : [...f.tags, id] }));
  const setBand = (b) => setFilters(f => ({ ...f, min: b.min, max: b.max }));
  const anyLevel = filters.min === 1 && filters.max === MK_LEVEL_MAX;
  const activeBand = LEVEL_BANDS.find(b => b.min === filters.min && b.max === filters.max);

  // auto-tag values present in the roster, grouped by kind
  const groups = { ancestry: new Map(), class: new Map(), align: new Map() };
  roster.forEach(h => autoTagsFor(h).forEach(t => { if (groups[t.kind]) groups[t.kind].set(t.id, t.label); }));
  const kindTitle = { ancestry: "Race", class: "Class", align: "Alignment" };
  const count = filterRoster(roster, filters).length;

  return (
    <BottomSheet title="Filters" onClose={onClose}
      footer={
        <React.Fragment>
          <button className="btn-text" onClick={() => setFilters(emptyFilters())}
            style={{ flexShrink: 0 }}>Reset</button>
          <button className="btn" style={{ flex: 1 }} onClick={onClose}>
            Show {count} {count === 1 ? "hero" : "heroes"}
          </button>
        </React.Fragment>}>
      <SheetSection label="Game system">
        <div className="mk-chip-wrap">
          {systemsPresent.map(s => (
            <FacetChip key={s.id} dotKind="system" label={s.short}
              active={filters.systems.includes(s.id)} onClick={() => toggleSystem(s.id)} />
          ))}
        </div>
      </SheetSection>

      <SheetSection label="Level">
        <div className="mk-chip-wrap" style={{ marginBottom: 12 }}>
          <FacetChip label="Any" active={anyLevel}
            onClick={() => setFilters(f => ({ ...f, min: 1, max: MK_LEVEL_MAX }))} />
          {LEVEL_BANDS.map(b => (
            <FacetChip key={b.id} label={b.label} active={!!activeBand && activeBand.id === b.id}
              onClick={() => setBand(b)} />
          ))}
        </div>
        <RangeRow min={filters.min} max={filters.max}
          onMin={(v) => setFilters(f => ({ ...f, min: v }))}
          onMax={(v) => setFilters(f => ({ ...f, max: v }))} />
      </SheetSection>

      <SheetSection label="Tags">
        {Object.keys(groups).map(kind => {
          const m = groups[kind]; if (!m.size) return null;
          return (
            <div key={kind} style={{ marginBottom: 11 }}>
              <div className="mk-sheet-sub"><span className="mk-tag-dot" style={{ background: "color-mix(in oklab, " + tagHue(kind) + " 65%, #fff)" }} /> {kindTitle[kind]}</div>
              <div className="mk-chip-wrap">
                {[...m.entries()].map(([id, label]) => (
                  <FacetChip key={id} dotKind={kind} label={label}
                    active={filters.tags.includes(id)} onClick={() => toggleTag(id)} />
                ))}
              </div>
            </div>
          );
        })}
        <div className="mk-sheet-sub"><span className="mk-tag-dot" style={{ background: "color-mix(in oklab, " + tagHue("custom") + " 65%, #fff)" }} /> Custom</div>
        <div className="mk-chip-wrap" style={{ marginBottom: 10 }}>
          {customTags.length === 0 && <span className="mk-sheet-note" style={{ margin: 0 }}>No custom tags yet.</span>}
          {customTags.map(t => (
            <FacetChip key={t.id} dotKind="custom" label={t.label}
              active={filters.tags.includes(t.id)} onClick={() => toggleTag(t.id)} />
          ))}
        </div>
        <NewTagInline onCreate={(label) => { const id = onCreateTag(label); toggleTag(id); }} />
      </SheetSection>
    </BottomSheet>
  );
}

/* ---- TAG SHEET (manage one hero's tags) ---------------------------- */
function TagSheet({ hero, customTags, onAssign, onCreateTag, onClose }) {
  const autos = autoTagsFor(hero);
  const assigned = new Set(hero.tags || []);
  const first = hero.name.split(" ")[0];
  return (
    <BottomSheet title={"Tags · " + hero.name} onClose={onClose}
      footer={<button className="btn" style={{ flex: 1 }} onClick={onClose}>Done</button>}>
      <SheetSection label="Automatic">
        <p className="mk-sheet-note">Derived from the sheet — race, class, alignment and system. These follow the hero.</p>
        <div className="mk-chip-wrap">
          {autos.map(t => <FacetChip key={t.id} dotKind={t.kind} label={t.label} active locked onClick={() => {}} />)}
        </div>
      </SheetSection>
      <SheetSection label="Custom">
        <p className="mk-sheet-note">Tap to tag {first}. Build your own labels for campaigns, status, party — anything.</p>
        <div className="mk-chip-wrap" style={{ marginBottom: 10 }}>
          {customTags.map(t => (
            <FacetChip key={t.id} dotKind="custom" label={t.label}
              active={assigned.has(t.id)} onClick={() => onAssign(hero.id, t.id, !assigned.has(t.id))} />
          ))}
        </div>
        <NewTagInline placeholder={"Tag for " + first + "…"}
          onCreate={(label) => { const id = onCreateTag(label); onAssign(hero.id, id, true); }} />
      </SheetSection>
    </BottomSheet>
  );
}

/* ---- EMPTY STATE --------------------------------------------------- */
function RosterEmpty({ filtered, onClear, onNew }) {
  return (
    <div className="mk-roster-empty">
      <span className="glyph" style={{ color: "var(--chrome-faint)", opacity: 0.6 }}>
        <Glyph name={filtered ? "search" : "users"} size={40} /></span>
      <div className="t-title" style={{ fontSize: 18, marginTop: 12 }}>
        {filtered ? "No heroes match" : "No heroes yet"}</div>
      <p style={{ fontFamily: "var(--font-body)", fontSize: 14.5, fontStyle: "italic",
        color: "var(--chrome-faint)", margin: "6px 0 16px", maxWidth: 250 }}>
        {filtered ? "Loosen the filters, or roll up someone new."
          : "The dungeon doesn't wait — roll one up."}</p>
      <div style={{ display: "flex", gap: 10 }}>
        {filtered && <button className="btn btn-ghost" onClick={onClear}>Clear filters</button>}
        <button className="btn" onClick={onNew} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Glyph name="flame" size={16} /> Forge a hero</button>
      </div>
    </div>
  );
}

/* ==================================================================== */
function RosterScreen({ roster, activeId, filters, setFilters, customTags,
  onCreateTag, onAssignTag, onSelect, onOpen, go, layout = "list", tagColor = "type" }) {
  const [openId, setOpenId] = useStateR(activeId);
  const [filterOpen, setFilterOpen] = useStateR(false);
  const [tagFor, setTagFor] = useStateR(null);
  const results = filterRoster(roster, filters);
  const n = countFilters(filters);
  const tagHero = tagFor ? roster.find(h => h.id === tagFor) : null;

  return (
    <React.Fragment>
      <div className="mk-screen rise">
        <div style={{ padding: "6px 14px 0" }}>
          <div style={{ display: "flex", gap: 8 }}>
            <SearchField value={filters.q} onChange={(q) => setFilters(f => ({ ...f, q }))} />
            <button className="mk-filter-btn" onClick={() => setFilterOpen(true)}>
              <Glyph name="filter" size={16} />
              <span>Filters</span>
              {n > 0 && <span className="mk-filter-badge">{n}</span>}
            </button>
          </div>

          <ActiveFilterChips filters={filters} setFilters={setFilters} customTags={customTags} />

          <div className="rule" style={{ margin: "13px 0 11px" }}>
            <span className="t-eyebrow" style={{ flexShrink: 0 }}>
              {results.length} {results.length === 1 ? "Hero" : "Heroes"}</span>
          </div>
        </div>

        {results.length === 0 ? (
          <RosterEmpty filtered={filtersActive(filters)}
            onClear={() => setFilters(emptyFilters())} onNew={() => go("builder")} />
        ) : layout === "grid" ? (
          <div className="mk-roster-grid">
            {results.map(h => (
              <HeroGridCard key={h.id} hero={h} active={h.id === activeId}
                onOpen={() => onOpen(h.id)} treatment={tagColor} customTags={customTags} />
            ))}
          </div>
        ) : (
          <div style={{ padding: "0 14px", display: "flex", flexDirection: "column", gap: 11 }}>
            {results.map(h => (
              <HeroListCard key={h.id} hero={h} active={h.id === activeId}
                expanded={openId === h.id}
                onToggle={() => setOpenId(id => id === h.id ? null : h.id)}
                onOpen={() => onOpen(h.id)}
                onSelect={() => onSelect(h.id)}
                onManageTags={() => setTagFor(h.id)}
                treatment={tagColor} customTags={customTags} />
            ))}
          </div>
        )}

        <div style={{ padding: "16px 14px 8px" }}>
          <button className="btn btn-ghost" onClick={() => go("builder")} style={{ width: "100%",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
            <Glyph name="flame" size={16} /> Forge a new hero
          </button>
        </div>
      </div>

      {filterOpen && (
        <FilterSheet roster={roster} filters={filters} setFilters={setFilters}
          customTags={customTags} onCreateTag={onCreateTag} onClose={() => setFilterOpen(false)} />
      )}
      {tagHero && (
        <TagSheet hero={tagHero} customTags={customTags} onAssign={onAssignTag}
          onCreateTag={onCreateTag} onClose={() => setTagFor(null)} />
      )}
    </React.Fragment>
  );
}

Object.assign(window, { RosterScreen, HeroPortrait, HeroTags });
