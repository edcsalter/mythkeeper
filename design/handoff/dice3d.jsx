// dice3d.jsx — real CSS-3D polyhedral dice (chunky resin look).
// True solids: d4 tetrahedron, d6 cube, d8 octahedron, d10 trapezohedron,
// d12 dodecahedron, d20 icosahedron. Each die tumbles in and settles with
// its rolled value turned toward the camera. Exports: Die3D, DiceField3D.

const { useMemo: useMemo3D, useRef: useRef3D } = React;

/* ---- tiny vec3 helpers --------------------------------------------- */
const Vx = {
  sub: (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]],
  add: (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]],
  mul: (a, s) => [a[0]*s, a[1]*s, a[2]*s],
  dot: (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2],
  cross: (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; },
};

const PHI = (1 + Math.sqrt(5)) / 2;

/* ---- polyhedra: vertices (raw) + faces (index loops) --------------- */
function polyTetra() {
  return { V: [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],
           F: [[0,1,2],[0,3,1],[0,2,3],[1,3,2]] };
}
function polyCube() {
  return { V: [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
           F: [[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,4,7,3]] };
}
function polyOcta() {
  return { V: [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],
           F: [[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]] };
}
function polyIco() {
  const t = PHI;
  return {
    V: [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],
        [t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],
    F: [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],
        [10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],
        [2,4,11],[6,2,10],[8,6,7],[9,8,1]],
  };
}
// dodecahedron = dual of icosahedron (verts at ico-face centroids,
// faces at ico verts) — derived so the pentagons are exact.
function polyDodeca() {
  const ico = polyIco();
  const cent = ico.F.map(f => Vx.norm(f.reduce((a, vi) => Vx.add(a, ico.V[vi]), [0,0,0])));
  const F = [];
  for (let vi = 0; vi < ico.V.length; vi++) {
    const adj = [];
    ico.F.forEach((f, fi) => { if (f.indexOf(vi) >= 0) adj.push(fi); });
    const n = Vx.norm(ico.V[vi]);
    const r0 = Vx.norm(Vx.sub(cent[adj[0]], Vx.mul(n, Vx.dot(cent[adj[0]], n))));
    const by = Vx.cross(n, r0);
    const ang = (a) => {
      const p = Vx.sub(cent[a], Vx.mul(n, Vx.dot(cent[a], n)));
      return Math.atan2(Vx.dot(p, by), Vx.dot(p, r0));
    };
    adj.sort((a, b) => ang(a) - ang(b));
    F.push(adj);
  }
  return { V: cent, F };
}
// pentagonal trapezohedron (the classic d10) — 10 kite faces.
// Faces are exactly planar when apex height ≈ 9.472 × ring half-height.
function polyTrap() {
  const V = [], up = [], lo = [];
  const r = 1.0, d = 0.132, h = d * 9.472;
  for (let i = 0; i < 5; i++) { const a = (i*72) * Math.PI/180; V.push([r*Math.cos(a), r*Math.sin(a), d]); up.push(V.length-1); }
  for (let i = 0; i < 5; i++) { const a = (i*72+36) * Math.PI/180; V.push([r*Math.cos(a), r*Math.sin(a), -d]); lo.push(V.length-1); }
  const N = V.push([0,0, h]) - 1;
  const S = V.push([0,0,-h]) - 1;
  const F = [];
  for (let i = 0; i < 5; i++) F.push([N, up[i], lo[i], up[(i+1)%5]]);
  for (let i = 0; i < 5; i++) F.push([S, lo[i], up[(i+1)%5], lo[(i+1)%5]]);
  return { V, F };
}

const POLY = { 4: polyTetra, 6: polyCube, 8: polyOcta, 10: polyTrap, 12: polyDodeca, 20: polyIco, 100: polyTrap };

/* ---- build the renderable face list for a die type ----------------- */
const LIGHT = Vx.norm([0.32, -0.5, 0.8]);   // upper-front key light

const DIE_CACHE = {};
function getDie(sides, R) {
  const key = sides + ":" + R;
  if (DIE_CACHE[key]) return DIE_CACHE[key];
  const def = (POLY[sides] || polyIco)();
  const maxR = Math.max(...def.V.map(v => Vx.len(v)));
  const Vp = def.V.map(v => Vx.mul(v, R / maxR));
  let Smax = 0;
  const tmp = def.F.map(loop => {
    const pts = loop.map(i => Vp[i]);
    const c = Vx.mul(pts.reduce((a, p) => Vx.add(a, p), [0,0,0]), 1 / pts.length);
    // Newell's method → robust normal (works for non-planar quads too)
    let nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k], b = pts[(k+1) % pts.length];
      nx += (a[1]-b[1]) * (a[2]+b[2]);
      ny += (a[2]-b[2]) * (a[0]+b[0]);
      nz += (a[0]-b[0]) * (a[1]+b[1]);
    }
    let w = Vx.norm([nx, ny, nz]);
    if (Vx.dot(w, c) < 0) w = Vx.mul(w, -1);                // orient outward
    // numeral "up" = world-up projected into the face plane → every number
    // sits upright instead of at a random vertex-angle (kills the messy look)
    let up = [0, 1, 0];
    let u0 = Vx.sub(up, Vx.mul(w, Vx.dot(up, w)));
    if (Vx.len(u0) < 0.05) { up = [0, 0, 1]; u0 = Vx.sub(up, Vx.mul(w, Vx.dot(up, w))); }
    const u = Vx.norm(u0);
    const v = Vx.cross(w, u);
    const loc = pts.map(p => { const dq = Vx.sub(p, c); return [Vx.dot(dq, u), Vx.dot(dq, v)]; });
    Smax = Math.max(Smax, ...loc.map(l => Math.hypot(l[0], l[1])));
    // soft, cohesive shading — compressed so no facet goes near-black
    const lit = Math.max(0, Vx.dot(w, LIGHT));
    return { c, u, v, w, loc, shade: 0.34 + 0.66 * lit };
  });
  const S = Math.ceil(Smax * 2 + 6);
  const INF = 1.06;   // inflate each facet slightly so shared edges overlap (no seams)
  const faces = tmp.map(fd => {
    const { c, u, v, w, loc, shade } = fd;
    const m = [u[0],u[1],u[2],0, v[0],v[1],v[2],0, w[0],w[1],w[2],0, c[0],c[1],c[2],1]
      .map(n => +n.toFixed(4)).join(",");
    const clip = "polygon(" + loc.map(l =>
      ((l[0]*INF + S/2)/S*100).toFixed(2) + "% " + ((l[1]*INF + S/2)/S*100).toFixed(2) + "%").join(", ") + ")";
    return { matrix: "matrix3d(" + m + ")", clip, shade, normal: w };
  });
  const out = { faces, S, count: def.F.length };
  DIE_CACHE[key] = out;
  return out;
}

/* ---- choose which face shows the value & the resting orientation --- */
const CAM = Vx.norm([0, -0.22, 1]);   // viewer dir (slightly from above)

// rotation (as rotate3d axis+deg) that brings face normal n -> CAM
function orientFor(n) {
  const d = Math.max(-1, Math.min(1, Vx.dot(n, CAM)));
  let axis = Vx.cross(n, CAM);
  const al = Vx.len(axis);
  if (al < 1e-5) {                       // already aligned (or opposite)
    if (d > 0) return { ax: 1, ay: 0, az: 0, deg: 0 };
    return { ax: 0, ay: 1, az: 0, deg: 180 };
  }
  axis = Vx.mul(axis, 1 / al);
  return { ax: axis[0], ay: axis[1], az: axis[2], deg: Math.acos(d) * 180 / Math.PI };
}

/* ---- a single chunky 3D die ---------------------------------------- */
// numbering="d10x2" reproduces the Steel Codex iOS d20 icosahedron: 20 faces
// labelled 1–10 twice, with 6 and 9 underlined for top-down disambiguation
// (matches modules/DiceSceneKit/ios/IcosahedronGeometry.swift).
function Die3D({ sides, value, rolling, R = 30, seed = 0, scatter, idx = 0, numbering, underline }) {
  const { faces, S, count } = useMemo3D(() => getDie(sides, R), [sides, R]);
  const ulSet = useMemo3D(() => new Set(underline || (numbering === 'd10x2' ? [6, 9] : [])), [underline, numbering]);

  // assign face numbers: the chosen "result" face carries `value`,
  // the rest get distinct plausible pips so the tumble reads alive.
  const { nums, resultFace } = useMemo3D(() => {
    // d10x2: every face is (faceIndex % 10) + 1, so 1–10 appear twice.
    if (numbering === 'd10x2' && count === 20) {
      const ns = Array.from({ length: count }, (_, i) => (i % 10) + 1);
      const want = (((value - 1) % 10) + 10) % 10 + 1;
      const cands = ns.map((n, i) => (n === want ? i : -1)).filter((i) => i >= 0);
      const rf = cands[Math.floor(rand(seed * 7.1 + idx) * cands.length)] ?? 0;
      return { nums: ns, resultFace: rf };
    }
    const rf = Math.floor(rand(seed * 7.1 + idx) * count);
    const isPct = sides >= 100;
    const ns = [];
    if (isPct) {
      for (let i = 0; i < count; i++) ns.push(i === rf ? value : Math.floor(rand(seed * 3.3 + i * 1.7 + idx) * 10) * 10);
      return { nums: ns, resultFace: rf };
    }
    const used = new Set([value]);
    for (let i = 0; i < count; i++) {
      if (i === rf) { ns.push(value); continue; }
      let g, tries = 0;
      do { g = 1 + Math.floor(rand(seed * 3.3 + i * 1.7 + idx) * sides); tries++; }
      while (used.has(g) && tries < sides && used.size < sides);
      used.add(g); ns.push(g);
    }
    return { nums: ns, resultFace: rf };
  }, [sides, value, count, seed, idx]);

  const orient = orientFor(faces[resultFace].normal);
  const restT = `rotate3d(${orient.ax},${orient.ay},${orient.az},${orient.deg}deg)`;

  // randomised tumble seed (entry spin) per roll
  const spin = useMemo3D(() => ({
    sx: 360 * (2 + Math.floor(rand(seed + idx * 2.3) * 3)) + Math.floor(rand(seed + 9 + idx) * 120),
    sy: 360 * (2 + Math.floor(rand(seed + 1 + idx * 1.1) * 3)) + Math.floor(rand(seed + 4 + idx) * 120),
    sz: Math.floor(rand(seed + 2 + idx) * 60) - 30,
    delay: +(idx * 0.06).toFixed(2),
  }), [seed, idx]);

  const fmt = (n) => sides >= 100 ? (n === 100 ? "00" : String(n).padStart(2, "0")) : n;
  // numeral size proportional to the die so it always reads as a die
  const numRatio = { 4: 0.42, 6: 0.6, 8: 0.5, 10: 0.46, 12: 0.4, 20: 0.4, 100: 0.4 }[sides] || 0.42;
  const fontPx = Math.round(R * numRatio);

  const wrapStyle = scatter ? {
    position: "absolute", left: "50%", top: "50%",
    transform: `translate(-50%,-50%) translate(${scatter.x}px,${scatter.y}px)`,
  } : { position: "relative" };

  return (
    <div className="die3d-wrap" style={wrapStyle} data-die={"d" + sides}>
      <div className="die3d-shadow" style={{ width: R * 1.7, height: R * 0.7 }} />
      <div className={"die3d-spin" + (rolling ? " rolling" : "")}
        style={{ width: S, height: S, "--sx": spin.sx + "deg", "--sy": spin.sy + "deg",
          "--sz": spin.sz + "deg", "--delay": spin.delay + "s" }}>
        <div className="die3d-orient" style={{ width: S, height: S, transform: restT }}>
          {faces.map((f, i) => (
            <div key={i} className="die3d-face" style={{
              width: S, height: S, margin: -S/2, transform: f.matrix, clipPath: f.clip,
              "--shade": f.shade.toFixed(3),
            }}>
              <span className="die3d-num" style={{ "--shade": f.shade.toFixed(3), fontSize: fontPx,
                textDecoration: ulSet.has(nums[i]) ? "underline" : "none", textUnderlineOffset: "0.12em" }}>{fmt(nums[i])}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* deterministic pseudo-random so a given roll re-renders identically */
function rand(x) {
  const s = Math.sin(x * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/* ---- a field of dice tumbling in a tray ---------------------------- */
function DiceField3D({ dice, rolling, seed, R = 28 }) {
  const n = dice.length;
  const layout = useMemo3D(() => {
    const cols = n <= 3 ? n : Math.ceil(Math.sqrt(n));
    const rows = Math.ceil(n / cols);
    const gx = R * 2.5, gy = R * 2.4;
    return dice.map((d, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      return {
        x: (c - (cols - 1) / 2) * gx + (rand(seed + i) * 16 - 8),
        y: (r - (rows - 1) / 2) * gy + (rand(seed + i + 50) * 14 - 7),
      };
    });
  }, [dice, seed, R, n]);
  const fit = n > 8 ? 0.62 : n > 5 ? 0.74 : n > 2 ? 0.88 : 1;

  return (
    <div className="die3d-scene">
      <div className="die3d-field" style={{ "--fit": fit }}>
        {dice.map((d, i) => (
          <Die3D key={i} sides={d.sides} value={d.value} rolling={rolling}
            numbering={d.numbering} underline={d.underline}
            R={R} seed={seed} idx={i} scatter={layout[i]} />
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { Die3D, DiceField3D });
