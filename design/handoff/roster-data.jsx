// roster-data.jsx — the party model, systems, tag taxonomy, filter logic and
// the two tag primitives (Tag for parchment display, FacetChip for dark chrome).
// Loaded right after ui.jsx so every later screen can share it.

/* ---- game systems (drawn from the Tomes library) ------------------- */
const MK_SYSTEMS = [
  { id: "OSE",        name: "Old-School Essentials", short: "OSE" },
  { id: "Knave",      name: "Knave 2e",              short: "Knave 2e" },
  { id: "Shadowdark", name: "Shadowdark",            short: "Shadowdark" },
  { id: "Cairn",      name: "Cairn",                 short: "Cairn" },
  { id: "Dolmenwood", name: "Dolmenwood",            short: "Dolmenwood" },
];
const MK_LEVEL_MAX = 10;
const CLASS_GLYPH = {
  Fighter: "sword", Cleric: "shield", "Magic-User": "vial", Thief: "gem",
};
function systemName(id) { const s = MK_SYSTEMS.find(s => s.id === id); return s ? s.name : id; }
function systemShort(id) { const s = MK_SYSTEMS.find(s => s.id === id); return s ? s.short : id; }
function classGlyph(klass) { return CLASS_GLYPH[klass] || "helm"; }

/* ---- seeded custom (complex) tags — the user's own pool ------------- */
const SEED_CUSTOM_TAGS = [
  { id: "party",       label: "Main Party" },
  { id: "greywarden",  label: "Greywarden Keep" },
  { id: "retired",     label: "Retired" },
  { id: "needs-level", label: "Needs Leveling" },
];

/* ---- the roster — six heroes across systems, levels, callings ------- */
const ROSTER = [
  { id: "aldric", name: "Aldric Thorne", klass: "Fighter", level: 3, ancestry: "Human", align: "Lawful",
    system: "OSE", ruleset: "Old-School Essentials",
    hp: 14, hpMax: 27, ac: 16, init: "+1", speed: 30,
    abilities: { STR: 16, DEX: 12, CON: 14, INT: 9, WIS: 11, CHA: 13 },
    notes: "Sworn to the Order of the Pale Lantern. Seeking the lost reliquary beneath Greywarden Keep. Owes a debt to the river-witch Maelis.",
    tags: ["party", "greywarden"] },
  { id: "maelis", name: "Maelis Vane", klass: "Magic-User", level: 2, ancestry: "Elf", align: "Neutral",
    system: "OSE", ruleset: "Old-School Essentials",
    hp: 5, hpMax: 9, ac: 12, init: "+1", speed: 30,
    abilities: { STR: 8, DEX: 14, CON: 10, INT: 16, WIS: 12, CHA: 13 },
    notes: "River-witch of the Reed Marches. Trades cures for secrets. Holds a marker against Aldric Thorne.",
    tags: ["party", "greywarden"] },
  { id: "bram", name: "Bram Coalfoot", klass: "Cleric", level: 4, ancestry: "Dwarf", align: "Lawful",
    system: "Shadowdark", ruleset: "Shadowdark",
    hp: 22, hpMax: 26, ac: 15, init: "+0", speed: 25,
    abilities: { STR: 13, DEX: 10, CON: 15, INT: 9, WIS: 15, CHA: 11 },
    notes: "Keeper of the Deep Flame. Counts every torch. Distrusts elves on principle — tolerates Maelis, barely.",
    tags: ["party"] },
  { id: "sela", name: "Sela Quick", klass: "Thief", level: 2, ancestry: "Halfling", align: "Neutral",
    system: "Knave", ruleset: "Knave 2e",
    hp: 8, hpMax: 11, ac: 14, init: "+3", speed: 30,
    abilities: { STR: 9, DEX: 17, CON: 11, INT: 12, WIS: 10, CHA: 13 },
    notes: "Light fingers, lighter conscience. Owes coin in three towns and a favour in a fourth.",
    tags: ["party"] },
  { id: "vexil", name: "Vexil the Grey", klass: "Magic-User", level: 5, ancestry: "Human", align: "Chaotic",
    system: "OSE", ruleset: "Old-School Essentials",
    hp: 11, hpMax: 19, ac: 11, init: "+0", speed: 30,
    abilities: { STR: 9, DEX: 13, CON: 12, INT: 17, WIS: 11, CHA: 10 },
    notes: "Hoards spellbooks and grudges alike. Walked away from the Greywarden delve after the third collapse.",
    tags: ["retired"] },
  { id: "orin", name: "Orin Vale", klass: "Cleric", level: 3, ancestry: "Human", align: "Lawful",
    system: "Cairn", ruleset: "Cairn",
    hp: 14, hpMax: 18, ac: 14, init: "+0", speed: 30,
    abilities: { STR: 13, DEX: 9, CON: 12, INT: 10, WIS: 15, CHA: 11 },
    notes: "Walks the Wardens' road. Buries the dead the party leaves behind and remembers each name.",
    tags: ["needs-level"] },
];

/* ---- auto (simple) tags — derived from the character sheet ---------- */
/* kind drives the type-colour swatch; ancestry / class / align / system  */
function autoTagsFor(hero) {
  return [
    { id: "ancestry:" + hero.ancestry, label: hero.ancestry,        kind: "ancestry" },
    { id: "class:" + hero.klass,       label: hero.klass,           kind: "class" },
    { id: "align:" + hero.align,       label: hero.align,           kind: "align" },
    { id: "system:" + hero.system,     label: systemShort(hero.system), kind: "system" },
  ];
}
/* every tag id a hero carries — auto ∪ custom */
function heroTagIds(hero) {
  return [...autoTagsFor(hero).map(t => t.id), ...(hero.tags || [])];
}
/* resolve a custom tag id to its label via the live pool */
function customLabel(id, pool) { const t = (pool || []).find(t => t.id === id); return t ? t.label : id; }

/* ---- level presets (also settable via the range) ------------------- */
const LEVEL_BANDS = [
  { id: "1-2", label: "1–2", min: 1, max: 2 },
  { id: "3-5", label: "3–5", min: 3, max: 5 },
  { id: "6+",  label: "6+",  min: 6, max: MK_LEVEL_MAX },
];

const emptyFilters = () => ({ q: "", systems: [], min: 1, max: MK_LEVEL_MAX, tags: [] });
function filtersActive(f) {
  return (f.q && f.q.trim()) || f.systems.length || f.tags.length ||
    f.min > 1 || f.max < MK_LEVEL_MAX;
}
function countFilters(f) {
  return f.systems.length + f.tags.length +
    ((f.min > 1 || f.max < MK_LEVEL_MAX) ? 1 : 0) +
    ((f.q && f.q.trim()) ? 1 : 0);
}

/* the one filter predicate — text (name) · systems (OR) · level range · tags (AND) */
function filterRoster(roster, f) {
  const q = (f.q || "").trim().toLowerCase();
  return roster.filter(h => {
    if (q && !(h.name.toLowerCase().includes(q) || h.klass.toLowerCase().includes(q))) return false;
    if (f.systems.length && !f.systems.includes(h.system)) return false;
    if (h.level < f.min || h.level > f.max) return false;
    if (f.tags.length) {
      const ids = new Set(heroTagIds(h));
      if (!f.tags.every(t => ids.has(t))) return false;
    }
    return true;
  });
}

/* ---- new-hero helper (Forge → roster) ------------------------------ */
function hpForNewHero(klass, abilities) {
  const hd = { Fighter: 8, Cleric: 6, "Magic-User": 4, Thief: 4 }[klass] || 6;
  const con = abilities && abilities.CON ? abilities.CON : 10;
  const mod = Math.floor((con - 10) / 2);
  return Math.max(1, hd + mod);
}

/* ====================================================================
   TAG PRIMITIVES
   ==================================================================== */
/* fixed, parchment-legible hues per tag kind (type-colour treatment).
   Deliberately not skin-tokened so category colour stays constant/readable. */
const TAG_HUE = {
  ancestry: "#3f7d54", class: "#b07424", align: "#5658a0",
  system: "#7a6a34", custom: "#9a4a72",
};
function tagHue(kind) { return TAG_HUE[kind] || TAG_HUE.system; }

/* Tag — display pill for PARCHMENT surfaces (hero cards, sheet banner).
   treatment: "type" (kind-coloured dot + ink) | "accent" | "ink". */
function Tag({ label, kind = "custom", treatment = "type", onRemove }) {
  let color, bg, border, dot = null, showGlyph = kind === "custom";
  if (treatment === "accent") {
    color = "color-mix(in oklab, var(--accent) 78%, #241708)";
    bg = "color-mix(in oklab, var(--accent) 15%, transparent)";
    border = "color-mix(in oklab, var(--accent) 42%, transparent)";
  } else if (treatment === "ink") {
    color = "var(--parch-ink-soft)";
    bg = "color-mix(in oklab, var(--parch-ink-soft) 9%, transparent)";
    border = "var(--parch-line)";
  } else { /* type */
    const c = tagHue(kind);
    color = "color-mix(in oklab, " + c + " 82%, #1a1206)";
    bg = "color-mix(in oklab, " + c + " 13%, transparent)";
    border = "color-mix(in oklab, " + c + " 40%, transparent)";
    dot = c;
  }
  return (
    <span className="mk-tag" style={{ color, background: bg, boxShadow: "inset 0 0 0 1px " + border }}>
      {dot && <span className="mk-tag-dot" style={{ background: dot }} />}
      {!dot && showGlyph && <Glyph name="tag" size={9} />}
      {label}
      {onRemove && (
        <button className="mk-tag-x" aria-label={"Remove " + label} onClick={(e) => { e.stopPropagation(); onRemove(); }}>
          <Glyph name="close" size={9} />
        </button>
      )}
    </span>
  );
}

/* FacetChip — selectable / removable chip for DARK CHROME (filter bar, sheets). */
function FacetChip({ label, glyph, active, onClick, onRemove, dotKind }) {
  return (
    <button className={"mk-facet" + (active ? " on" : "")} onClick={onClick} type="button">
      {dotKind && <span className="mk-tag-dot" style={{ background: "color-mix(in oklab, " + tagHue(dotKind) + " 65%, #fff)" }} />}
      {glyph && <Glyph name={glyph} size={12} />}
      <span>{label}</span>
      {onRemove && (
        <span className="mk-facet-x" role="button" aria-label={"Remove " + label}
          onClick={(e) => { e.stopPropagation(); onRemove(); }}>
          <Glyph name="close" size={10} />
        </span>
      )}
    </button>
  );
}

Object.assign(window, {
  MK_SYSTEMS, MK_LEVEL_MAX, CLASS_GLYPH, ROSTER, SEED_CUSTOM_TAGS, LEVEL_BANDS,
  systemName, systemShort, classGlyph, autoTagsFor, heroTagIds, customLabel,
  emptyFilters, filtersActive, countFilters, filterRoster, hpForNewHero,
  tagHue, Tag, FacetChip,
});
