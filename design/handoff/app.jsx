// app.jsx — MYTHKEEPER shell: routing, realm sync, skin/motion tweaks.
const { useState: useStateApp, useEffect: useEffectApp, useRef: useRefApp } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "skin": "dungeon",
  "ambientMotion": true,
  "dice3d": true,
  "tableMode": false,
  "rosterLayout": "list",
  "tagColor": "type",
  "diceSound": true
}/*EDITMODE-END*/;

const SKIN_SWATCHES = {
  dungeon: ["#15110b", "#eca23c", "#5ec8b6"],
  castle:  ["#241a10", "#e0b146", "#9d2438"],
  forest:  ["#101c14", "#84c25a", "#e0a93c"],
  swamp:   ["#101813", "#7d9a48", "#9d86c6"],
  desert:  ["#20160b", "#e6a93a", "#cf6f3c"],
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [tab, setTab] = useStateApp("hub");
  const [sync, setSync] = useStateApp("synced");
  const [animated, setAnimated] = useStateApp(t.dice3d);

  // ---- roster: many heroes, one active, HP mutated on the active hero ---
  const [roster, setRoster] = useStateApp(() => ROSTER.map(h => ({ ...h, tags: [...(h.tags || [])] })));
  const [activeId, setActiveId] = useStateApp(ROSTER[0].id);
  const [customTags, setCustomTags] = useStateApp(() => SEED_CUSTOM_TAGS.map(t => ({ ...t })));
  const [filters, setFilters] = useStateApp(emptyFilters);
  const sheetFrom = useRefApp("hub");
  const activeHero = roster.find(h => h.id === activeId) || roster[0];
  const hp = activeHero.hp;
  const setHp = (v) => setRoster(rs => rs.map(h => {
    if (h.id !== activeId) return h;
    const next = typeof v === "function" ? v(h.hp) : v;
    return { ...h, hp: Math.max(0, Math.min(h.hpMax, next)) };
  }));

  const [bag, setBag] = useStateApp({ heal: 2, torch: 6, candle: 3, scroll: 1 });  // consumable counts
  const [lights, setLights] = useStateApp([]);             // active light sources (burning)
  const syncTimer = useRefApp(null);

  // tick burning light sources once a second; drop any that gutter out.
  // Snuffed sources hold their remaining time frozen until relit.
  const litCount = lights.filter(l => l.state === "lit").length;
  useEffectApp(() => {
    if (!litCount) return;
    const iv = setInterval(() => {
      setLights(ls => ls.filter(l => l.state !== "lit" || l.expires > Date.now()));
    }, 1000);
    return () => clearInterval(iv);
  }, [litCount]);

  const lightSource = (item) => {
    const L = item.light;
    const total = L.minutes * 60;
    setLights(ls => [...ls, {
      uid: Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      kind: item.id, name: item.name, glyph: item.glyph,
      total, state: "lit", expires: Date.now() + total * 1000, remaining: total,
    }]);
    if (L.consumable) setBag(b => ({ ...b, [item.bagKey]: Math.max(0, (b[item.bagKey] || 0) - 1) }));
  };
  // snuff: pause and preserve the time left
  const snuff = (uid) => setLights(ls => ls.map(l =>
    l.uid === uid && l.state === "lit"
      ? { ...l, state: "snuffed", remaining: Math.max(0, (l.expires - Date.now()) / 1000) }
      : l));
  // relight: resume from the preserved time
  const relight = (uid) => setLights(ls => ls.map(l =>
    l.uid === uid && l.state === "snuffed"
      ? { ...l, state: "lit", expires: Date.now() + l.remaining * 1000 }
      : l));
  const discard = (uid) => setLights(ls => ls.filter(l => l.uid !== uid));

  // keep local dice toggle in step with the tweak
  useEffectApp(() => { setAnimated(t.dice3d); }, [t.dice3d]);
  // wooden-tray dice sound follows its tweak
  useEffectApp(() => { if (window.MKSound) window.MKSound.setEnabled(t.diceSound); }, [t.diceSound]);

  // simulate a realm-sync pulse whenever the screen changes
  const go = (id) => {
    setTab(id);
    setSync("syncing");
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => setSync("synced"), 1900);
  };
  useEffectApp(() => () => clearTimeout(syncTimer.current), []);

  // keep the legacy global in step with the active hero (dice/other consumers)
  useEffectApp(() => { window.HERO = activeHero; }, [activeHero]);

  // ---- roster actions -------------------------------------------------
  const selectHero = (id) => setActiveId(id);
  const openHero = (id) => { setActiveId(id); sheetFrom.current = tab; go("sheet"); };
  const createTag = (label) => {
    const clean = label.trim();
    const existing = customTags.find(ct => ct.label.toLowerCase() === clean.toLowerCase());
    if (existing) return existing.id;
    const id = "ct-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    setCustomTags(ts => [...ts, { id, label: clean }]);
    return id;
  };
  const assignTag = (heroId, tagId, on) => setRoster(rs => rs.map(h => h.id === heroId
    ? { ...h, tags: on ? Array.from(new Set([...(h.tags || []), tagId])) : (h.tags || []).filter(x => x !== tagId) }
    : h));
  const createHero = (data) => {
    const id = "hero-" + Date.now().toString(36);
    const hpv = hpForNewHero(data.klass, data.abilities);
    const hero = { id, name: (data.name || "").trim() || "Unnamed Hero", klass: data.klass, level: 1,
      ancestry: data.ancestry, align: data.align || "Neutral", system: data.system || "OSE",
      ruleset: systemName(data.system || "OSE"), hp: hpv, hpMax: hpv, ac: 12, init: "+0", speed: 30,
      abilities: data.abilities, notes: "", tags: [] };
    setRoster(rs => [hero, ...rs]);
    setActiveId(id);
    setFilters(emptyFilters());
    go("roster");
  };

  const motion = (t.ambientMotion && !t.tableMode) ? "on" : "off";

  const titles = {
    hub: "Mythkeeper", dice: "Dice Tray", sheet: "Character", roster: "Roster",
    builder: "Forge a Hero", rulesets: "Tomes", assets: "The Vault",
  };

  return (
    <div className="mk-root">
      <IOSDevice dark>
        <div className="mk-app" data-skin={t.skin} data-motion={motion} data-table={t.tableMode ? "on" : "off"}>
          <TopBar
            title={titles[tab]}
            sync={sync}
            onBack={
              tab === "sheet" ? () => go(sheetFrom.current || "hub")
              : ["builder", "rulesets", "assets", "roster"].includes(tab) ? () => go("hub")
              : null
            }
          />

          {tab === "hub" && <HubScreen go={go} sync={sync} hero={activeHero} roster={roster}
            onOpen={openHero} onSelect={selectHero} />}
          {tab === "roster" && <RosterScreen roster={roster} activeId={activeId}
            filters={filters} setFilters={setFilters} customTags={customTags}
            onCreateTag={createTag} onAssignTag={assignTag}
            onSelect={selectHero} onOpen={openHero} go={go}
            layout={t.rosterLayout} tagColor={t.tagColor} />}
          {tab === "dice" && <DiceScreen animated={animated} setAnimated={(fn) => {
            const next = typeof fn === "function" ? fn(animated) : fn;
            setAnimated(next); setTweak("dice3d", next);
          }} />}
          {tab === "sheet" && <SheetScreen go={go} hero={activeHero} onSwitch={() => go("roster")}
            tagColor={t.tagColor} customTags={customTags} hp={hp} setHp={setHp} bag={bag} setBag={setBag}
            lights={lights} onLight={lightSource} onSnuff={snuff} onRelight={relight} onDiscard={discard} />}
          {tab === "builder" && <BuilderScreen go={go} onCreate={createHero} systems={MK_SYSTEMS} />}
          {tab === "rulesets" && <RulesetScreen />}
          {tab === "assets" && <VaultScreen />}

          <BottomNav tab={tab} onTab={go} />
        </div>
      </IOSDevice>

      <TweaksPanel>
        <TweakSection label="Realm Skin" />
        <SkinPicker value={t.skin} onChange={(v) => setTweak("skin", v)} />
        <TweakSection label="Roster" />
        <TweakRadio label="Layout" value={t.rosterLayout}
          options={[{ value: "list", label: "List" }, { value: "grid", label: "Grid" }]}
          onChange={(v) => setTweak("rosterLayout", v)} />
        <TweakRadio label="Tag colour" value={t.tagColor}
          options={[{ value: "type", label: "By type" }, { value: "accent", label: "Accent" }, { value: "ink", label: "Ink" }]}
          onChange={(v) => setTweak("tagColor", v)} />
        <TweakSection label="Atmosphere" />
        <TweakToggle label="Table mode" value={t.tableMode}
          onChange={(v) => setTweak("tableMode", v)} />
        <TweakToggle label="3D dice physics" value={t.dice3d}
          onChange={(v) => setTweak("dice3d", v)} />
        <TweakToggle label="Dice sound" value={t.diceSound}
          onChange={(v) => setTweak("diceSound", v)} />
        <TweakToggle label="Ambient motion" value={t.ambientMotion}
          onChange={(v) => setTweak("ambientMotion", v)} />
      </TweaksPanel>
    </div>
  );
}

/* custom skin picker — swatch trios per environment */
function SkinPicker({ value, onChange }) {
  const skins = [
    ["dungeon", "Dungeon"], ["castle", "Castle"], ["forest", "Forest"],
    ["swamp", "Swamp"], ["desert", "Desert"],
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7, padding: "2px 0 6px" }}>
      {skins.map(([id, name]) => {
        const sw = SKIN_SWATCHES[id];
        const active = value === id;
        return (
          <button key={id} onClick={() => onChange(id)} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8,
            border: active ? "1.5px solid " + sw[1] : "1px solid rgba(255,255,255,0.1)",
            background: active ? "rgba(255,255,255,0.06)" : "transparent",
            cursor: "pointer", textAlign: "left",
          }}>
            <span style={{ display: "flex", borderRadius: 5, overflow: "hidden",
              boxShadow: "0 1px 4px rgba(0,0,0,0.4)" }}>
              {sw.map((c, i) => <span key={i} style={{ width: 16, height: 24, background: c }} />)}
            </span>
            <span style={{ flex: 1, fontFamily: "system-ui", fontSize: 13, fontWeight: 600,
              color: active ? "#fff" : "rgba(255,255,255,0.7)" }}>{name}</span>
            {active && <span style={{ color: sw[1], fontSize: 15 }}>✦</span>}
          </button>
        );
      })}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
