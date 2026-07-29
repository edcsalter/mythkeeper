// glyphs.jsx — Angular rune-style icon set for MYTHKEEPER.
// Carved, geometric line glyphs. Stroke uses currentColor.
// Each glyph is drawn on a 24x24 grid. <Glyph name="..." size=.. />

const GLYPH_PATHS = {
  // navigation
  altar: (
    <g>
      <path d="M4 20h16M6 20v-6h12v6M9 14V9a3 3 0 0 1 6 0v5" />
      <path d="M12 6V2M9.5 3.5 12 2l2.5 1.5" />
    </g>
  ),
  d20: (
    <g>
      <path d="M12 2 3 7.5v9L12 22l9-5.5v-9L12 2Z" />
      <path d="M12 2 6.5 12 12 22M12 2l5.5 10L12 22M3 7.5 6.5 12 3 16.5M21 7.5 17.5 12 21 16.5M6.5 12h11" />
    </g>
  ),
  helm: (
    <g>
      <path d="M6 4h12v7a6 6 0 0 1-6 6 6 6 0 0 1-6-6V4Z" />
      <path d="M12 4v13M6 8h12M9.5 20.5 12 17l2.5 3.5" />
    </g>
  ),
  scroll: (
    <g>
      <path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7" />
      <path d="M7 4a2 2 0 0 0-2 2 2 2 0 0 0 2 2h2M9 11h7M9 15h7" />
    </g>
  ),
  gem: (
    <g>
      <path d="M12 2 4 9l8 13 8-13-8-7Z" />
      <path d="M4 9h16M9 4l-3 5 6 13M15 4l3 5-6 13" />
    </g>
  ),
  // actions / meta
  dice: (
    <g>
      <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" />
      <path d="m3 7 9 5 9-5M12 12v10" />
      <circle cx="8" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="11.6" r="0.9" fill="currentColor" stroke="none" />
    </g>
  ),
  sword: (
    <g>
      <path d="M18 3 9 12l-2 2M14.5 6.5 20 1M6 14l-3 3 1 3 3-3M7 15l2 2M4.5 19.5 2 22" />
    </g>
  ),
  shield: (
    <g>
      <path d="M12 2 5 5v6c0 5 3 8 7 9 4-1 7-4 7-9V5l-7-3Z" />
      <path d="M12 7v8M8.5 11h7" />
    </g>
  ),
  heart: (
    <g>
      <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
    </g>
  ),
  flame: (
    <g>
      <path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1.5-1-2.5-1-2.5M12 22a6 6 0 0 1-6-6c0-3 2-4 2-7 2 2 2 3 4 3" />
    </g>
  ),
  lantern: (
    <g>
      <path d="M9 3h6M12 3v2.5M7.5 7h9l-1 11.5a1.5 1.5 0 0 1-1.5 1.4h-3a1.5 1.5 0 0 1-1.5-1.4L7.5 7Z" />
      <path d="M12 9.5c.9 1.3-1 2-1 3.6a1.4 1.4 0 0 0 2.8 0c0-.8-.5-1.3-.5-1.3" />
    </g>
  ),
  candle: (
    <g>
      <path d="M9.5 9h5v10.5h-5zM7 19.5h10" />
      <path d="M12 9c.9-1.4-1-2.1-1-4 0 0 2 .8 2 2.5A1.2 1.2 0 0 1 12 9Z" />
    </g>
  ),
  snuff: (
    <g>
      <path d="M12 4c.9 3.2-2.4 4.2-2.4 7.4a2.4 2.4 0 0 0 4.8 0c0-1.1-.7-1.9-.7-1.9" />
      <path d="M4 4l16 16" />
    </g>
  ),
  feather: (
    <g>
      <path d="M20 4C9 4 5 11 5 16l3-3M20 4c0 7-5 13-12 13M20 4 9 15M5 20l3-3" />
    </g>
  ),
  eye: (
    <g>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
      <path d="M12 9v6M9 12h6" />
    </g>
  ),
  crop: (
    <g>
      <path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14" />
    </g>
  ),
  upload: (
    <g>
      <path d="M12 16V4M8 8l4-4 4 4M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3" />
    </g>
  ),
  download: (
    <g>
      <path d="M12 4v12M8 12l4 4 4-4M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3" />
    </g>
  ),
  check: (<g><path d="M4 12.5 9.5 18 20 6" /></g>),
  plus: (<g><path d="M12 4v16M4 12h16" /></g>),
  minus: (<g><path d="M4 12h16" /></g>),
  chevron: (<g><path d="M9 4l8 8-8 8" /></g>),
  back: (<g><path d="M15 4l-8 8 8 8" /></g>),
  close: (<g><path d="M5 5l14 14M19 5 5 19" /></g>),
  cog: (
    <g>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2v3M12 19v3M22 12h-3M5 12H2M19 5l-2 2M7 17l-2 2M19 19l-2-2M7 7 5 5" />
    </g>
  ),
  link: (
    <g>
      <path d="M9 15l6-6M8 12l-2 2a3 3 0 0 0 4 4l2-2M16 12l2-2a3 3 0 0 0-4-4l-2 2" />
    </g>
  ),
  sync: (
    <g>
      <path d="M4 12a8 8 0 0 1 13-6l2 2M20 12a8 8 0 0 1-13 6l-2-2M17 4v4h-4M7 20v-4h4" />
    </g>
  ),
  book: (
    <g>
      <path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4V4ZM20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7V4Z" />
    </g>
  ),
  vial: (
    <g>
      <path d="M9 2h6M10 2v7l-4 8a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-4-8V2M7.5 14h9" />
    </g>
  ),
  coin: (
    <g>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v10M9.5 9.5h3.5a1.5 1.5 0 0 1 0 3H10a1.5 1.5 0 0 0 0 3h4" />
    </g>
  ),
  search: (
    <g>
      <path d="M10.5 3.5 15 6v5l-4.5 2.5L6 11V6l4.5-2.5Z" />
      <path d="m14.5 12.5 5 5" />
    </g>
  ),
  tag: (
    <g>
      <path d="M3.5 11.5V4.5a1 1 0 0 1 1-1h7l8.5 8.5-8 8-8.5-8.5Z" />
      <path d="M7.5 7.5h.01" />
    </g>
  ),
  filter: (
    <g>
      <path d="M3 5h18l-7 8v6l-4-2.5V13L3 5Z" />
    </g>
  ),
  users: (
    <g>
      <path d="M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" />
      <path d="M3.5 19.5c.5-3.4 2.8-5.2 5.5-5.2s5 1.8 5.5 5.2" />
      <path d="M16 5.6a3 3 0 0 1 0 5.6M17.5 14.6c1.9.5 3 2 3.3 4.1" />
    </g>
  ),
};

function Glyph({ name, size = 24, stroke = 1.6, style = {}, className = "" }) {
  const body = GLYPH_PATHS[name] || GLYPH_PATHS.gem;
  return (
    <span className={"glyph " + className} style={style}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={stroke}
        strokeLinecap="round" strokeLinejoin="round">
        {body}
      </svg>
    </span>
  );
}

// A glyph framed in a carved rune medallion (for nav / hub).
function RuneMedallion({ name, size = 56, active = false }) {
  return (
    <span className="glyph" style={{
      width: size, height: size, borderRadius: "50%",
      background: active
        ? "radial-gradient(circle at 50% 35%, color-mix(in oklab, var(--accent) 38%, transparent), transparent 70%)"
        : "transparent",
      boxShadow: active ? "0 0 18px var(--rune-glow)" : "none",
      transition: "box-shadow .25s ease, background .25s ease",
      color: active ? "var(--accent)" : "var(--chrome-dim)",
    }}>
      <Glyph name={name} size={size * 0.5} stroke={1.5} />
    </span>
  );
}

Object.assign(window, { Glyph, RuneMedallion, GLYPH_PATHS });
