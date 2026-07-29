// dice-physics.jsx — real-time 3D physics dice for MYTHKEEPER.
// three.js renders, cannon-es simulates. Replaces the CSS-3D tumble: dice
// are launched with randomized velocity/spin into a walled arena, bounce,
// settle flat, and the VALUE IS READ FROM THE PHYSICS (face normal rotated
// by the body quaternion, highest Y). The value is handed back through
// onSettle — the same downstream path the old roller used.
//
// Tuned constants (keep): wall restitution 0.68 · die angular damping 0.5 ·
// walls tilted ~20° inward · settle = lin vel < 0.5 && ang vel < 0.5 &&
// face dot up > 0.95 sustained 40 frames. Re-rolls bump a generation
// counter so stale results never fire.
//
// Lazy: three + cannon-es load from CDN on the FIRST roll only; the RAF
// loop runs only while dice are live, so the rest of the app is unaffected.

/* ===== lazy CDN module loader ======================================== */
const MKDP_THREE_URL = "https://unpkg.com/three@0.161.0/build/three.module.js";
const MKDP_CANNON_URL = "https://unpkg.com/cannon-es@0.20.0/dist/cannon-es.js";
let mkdpLibsP = null;
function mkdpLoadLibs() {
  if (mkdpLibsP) return mkdpLibsP;
  mkdpLibsP = new Promise((resolve, reject) => {
    window.__mkdpReady = (libs, err) => { if (err) reject(err); else resolve(libs); };
    const s = document.createElement("script");
    s.type = "module";
    s.textContent =
      "try {\n" +
      '  const mods = await Promise.all([import("' + MKDP_THREE_URL + '"), import("' + MKDP_CANNON_URL + '")]);\n' +
      "  window.__mkdpReady({ THREE: mods[0], CANNON: mods[1] });\n" +
      "} catch (e) { console.error('[mkdp] module import failed:', e && e.message); window.__mkdpReady(null, e); }";
    document.head.appendChild(s);
  }).then((libs) =>
    Promise.all([
      document.fonts.load('700 96px "Cinzel"').catch(() => 0),
      document.fonts.ready.catch(() => 0),
    ]).then(() => libs)
  );
  return mkdpLibsP;
}

/* ===== small vector helpers (plain arrays) =========================== */
const MV = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
function mkdpNewell(pts) {
  let nx = 0, ny = 0, nz = 0;
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k], b = pts[(k + 1) % pts.length];
    nx += (a[1] - b[1]) * (a[2] + b[2]);
    ny += (a[2] - b[2]) * (a[0] + b[0]);
    nz += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return MV.norm([nx, ny, nz]);
}
function mkdpCentroid(pts) {
  return MV.mul(pts.reduce((a, p) => MV.add(a, p), [0, 0, 0]), 1 / pts.length);
}

/* ===== base polyhedra (same solids as the app's die set) ============= */
const MKDP_PHI = (1 + Math.sqrt(5)) / 2;
function mkdpTetra() {
  return { V: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
    F: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]] };
}
function mkdpCube() {
  return { V: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
    F: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]] };
}
function mkdpOcta() {
  return { V: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
    F: [[0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2], [1, 4, 2], [1, 3, 4], [1, 5, 3], [1, 2, 5]] };
}
function mkdpIco() {
  const t = MKDP_PHI;
  return {
    V: [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]],
    F: [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2],
      [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5],
      [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]],
  };
}
function mkdpDodeca() {
  const ico = mkdpIco();
  const cent = ico.F.map((f) => MV.norm(f.reduce((a, vi) => MV.add(a, ico.V[vi]), [0, 0, 0])));
  const F = [];
  for (let vi = 0; vi < ico.V.length; vi++) {
    const adj = [];
    ico.F.forEach((f, fi) => { if (f.indexOf(vi) >= 0) adj.push(fi); });
    const n = MV.norm(ico.V[vi]);
    const r0 = MV.norm(MV.sub(cent[adj[0]], MV.mul(n, MV.dot(cent[adj[0]], n))));
    const by = MV.cross(n, r0);
    const ang = (a) => {
      const p = MV.sub(cent[a], MV.mul(n, MV.dot(cent[a], n)));
      return Math.atan2(MV.dot(p, by), MV.dot(p, r0));
    };
    adj.sort((a, b) => ang(a) - ang(b));
    F.push(adj);
  }
  return { V: cent, F };
}
// pentagonal trapezohedron (the classic d10) — kites are planar with this h
function mkdpTrap() {
  const V = [], up = [], lo = [];
  const r = 1.0, d = 0.132, h = d * 9.472;
  for (let i = 0; i < 5; i++) { const a = (i * 72) * Math.PI / 180; V.push([r * Math.cos(a), r * Math.sin(a), d]); up.push(V.length - 1); }
  for (let i = 0; i < 5; i++) { const a = (i * 72 + 36) * Math.PI / 180; V.push([r * Math.cos(a), r * Math.sin(a), -d]); lo.push(V.length - 1); }
  const N = V.push([0, 0, h]) - 1;
  const S = V.push([0, 0, -h]) - 1;
  const F = [];
  for (let i = 0; i < 5; i++) F.push([N, up[i], lo[i], up[(i + 1) % 5]]);
  for (let i = 0; i < 5; i++) F.push([S, lo[i], up[(i + 1) % 5], lo[(i + 1) % 5]]);
  return { V, F };
}
const MKDP_POLY = { 4: mkdpTetra, 6: mkdpCube, 8: mkdpOcta, 10: mkdpTrap, 12: mkdpDodeca, 20: mkdpIco };

/* ===== face value assignment (opposite faces sum to sides+1) ========= */
function mkdpAssignValues(normals, sides) {
  const n = normals.length;
  const vals = new Array(n).fill(0), used = new Array(n).fill(false);
  let lo = 1, hi = sides;
  for (let i = 0; i < n; i++) {
    if (used[i]) continue;
    let opp = -1, best = 1;
    for (let j = i + 1; j < n; j++) {
      if (used[j]) continue;
      const d = MV.dot(normals[i], normals[j]);
      if (d < best) { best = d; opp = j; }
    }
    used[i] = true; vals[i] = lo++;
    if (opp >= 0 && best < -0.98) { used[opp] = true; vals[opp] = hi--; }
  }
  return vals;
}

/* ===== beveled die geometry + cannon convex data ===================== */
// Face plates shrink toward their centroid; bevel quads + corner caps fill
// the gaps. Plates use flat face normals (crisp), bevels use spherical
// normals (smooth rounded glint). Collision uses the FULL base polyhedron,
// so the visual mesh is strictly inside the convex shape — no sink/clip.
const MKDP_BEV = 0.80;       // plate keeps 80% of the face
const MKDP_GEO = new Map();  // "sides:R" -> build

function mkdpBuild(THREE, sides, R) {
  const key = sides + ":" + R.toFixed(3);
  if (MKDP_GEO.has(key)) return MKDP_GEO.get(key);
  const def = MKDP_POLY[sides]();
  const maxR = Math.max(...def.V.map((v) => MV.len(v)));
  const V = def.V.map((v) => MV.mul(v, R / maxR));
  // orient every face loop outward
  const faces = def.F.map((loopIn) => {
    let loop = loopIn.slice();
    let pts = loop.map((i) => V[i]);
    let n = mkdpNewell(pts);
    const c = mkdpCentroid(pts);
    if (MV.dot(n, c) < 0) { loop.reverse(); pts = loop.map((i) => V[i]); n = MV.mul(n, -1); }
    return { loop, pts, n, c };
  });
  const faceN = faces.map((f) => f.n);
  const faceValues = sides === 4 ? faces.map((_, i) => i + 1) : mkdpAssignValues(faceN, sides);

  const count = faces.length + 1;            // +1 blank cell for bevels
  const cols = Math.ceil(Math.sqrt(count)), rows = Math.ceil(count / cols);
  const cellU = 1 / cols, cellV = 1 / rows;
  const cellCenter = (ci) => [(ci % cols + 0.5) * cellU, (Math.floor(ci / cols) + 0.5) * cellV];
  const blank = cellCenter(0);

  const pos = [], nrm = [], uv = [];
  const push = (p, n, t) => { pos.push(p[0], p[1], p[2]); nrm.push(n[0], n[1], n[2]); uv.push(t[0], t[1]); };
  const sphereN = (p) => MV.norm(p);

  const cornerMap = V.map(() => []);
  const edgeMap = new Map();
  const layouts = [];   // per face: corner dirs in cell space (for the atlas)
  const faceRot = [];   // per face: canvas rotation applied to the numeral
  const textUps = [];   // per face: die-local "up" the glyph's top points along

  faces.forEach((fd, fi) => {
    const { loop, pts, n, c } = fd;
    const plate = pts.map((p) => MV.lerp(c, p, MKDP_BEV));
    // local 2D basis for UVs
    let upRef;
    if (sides === 10) {
      // d10 kite faces: find the pole vertex (sharpest tip, highest |z|) and
      // orient the text's UP axis toward it so numbers stand upright. Feeding
      // cross(poleDir, n) makes the v (text-up) basis land on the pole dir.
      const poleVert = pts.reduce((best, p) => Math.abs(p[2]) > Math.abs(best[2]) ? p : best, pts[0]);
      upRef = MV.cross(MV.sub(poleVert, c), n);
    } else {
      upRef = Math.abs(n[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
    }
    const u = MV.norm(MV.sub(upRef, MV.mul(n, MV.dot(upRef, n))));
    const v = MV.cross(n, u);
    const loc = plate.map((p) => { const d = MV.sub(p, c); return [MV.dot(d, u), MV.dot(d, v)]; });
    const rmax = Math.max(...loc.map((l) => Math.hypot(l[0], l[1])));
    const [cu, cv] = cellCenter(fi + 1);
    const uvs = loc.map((l) => [cu + (l[0] / rmax) * 0.46 * cellU, cv - (l[1] / rmax) * 0.46 * cellV]);
    layouts.push(loop.map((vi, j) => ({ d: [loc[j][0] / rmax, loc[j][1] / rmax], val: vi + 1 })));
    // Triangular faces (d8 octahedron, d20 icosahedron): the world-up-
    // projected v basis leaves the numeral tilted off the triangle. Re-aim
    // the glyph's top at the upper edge (away from the lowest vertex) so its
    // baseline runs parallel to the flat side above it and the glyph sits
    // centered on the face. Other dice keep the plain v-up.
    let glyphRot = 0, textUp3 = v;
    if (sides === 20 || sides === 8) {
      let bi = 0;
      for (let j = 1; j < loc.length; j++) if (loc[j][1] < loc[bi][1]) bi = j;
      const len = Math.hypot(loc[bi][0], loc[bi][1]) || 1;
      const mu = -loc[bi][0] / len, mv = -loc[bi][1] / len;   // toward upper edge
      glyphRot = Math.atan2(mu, mv);
      textUp3 = MV.norm(MV.add(MV.mul(u, mu), MV.mul(v, mv)));
    }
    faceRot.push(glyphRot);
    textUps.push(textUp3);
    // plate fan
    for (let j = 1; j < plate.length - 1; j++) {
      push(plate[0], n, uvs[0]);
      push(plate[j], n, uvs[j]);
      push(plate[j + 1], n, uvs[j + 1]);
    }
    // register corners + edges
    for (let j = 0; j < loop.length; j++) {
      const a = loop[j], b = loop[(j + 1) % loop.length];
      cornerMap[a].push(plate[j]);
      const ek = Math.min(a, b) + ":" + Math.max(a, b);
      if (!edgeMap.has(ek)) edgeMap.set(ek, []);
      edgeMap.get(ek).push({ va: a, vb: b, pa: plate[j], pb: plate[(j + 1) % loop.length] });
    }
  });

  const pushPoly = (poly) => { // outward-oriented polygon, spherical normals, blank uv
    let p = poly;
    if (MV.dot(mkdpNewell(p), mkdpCentroid(p)) < 0) p = p.slice().reverse();
    for (let j = 1; j < p.length - 1; j++) {
      push(p[0], sphereN(p[0]), blank);
      push(p[j], sphereN(p[j]), blank);
      push(p[j + 1], sphereN(p[j + 1]), blank);
    }
  };
  // edge bevels
  edgeMap.forEach((recs) => {
    if (recs.length !== 2) return;
    const [r0, r1] = recs;
    const quad = r1.va === r0.vb
      ? [r0.pa, r0.pb, r1.pa, r1.pb]
      : [r0.pa, r0.pb, r1.pb, r1.pa];
    pushPoly(quad);
  });
  // corner caps
  cornerMap.forEach((ptsAt, vi) => {
    if (ptsAt.length < 3) return;
    const axis = MV.norm(V[vi]);
    const rel0 = MV.sub(ptsAt[0], V[vi]);
    const e1 = MV.norm(MV.sub(rel0, MV.mul(axis, MV.dot(rel0, axis))));
    const e2 = MV.cross(axis, e1);
    const sorted = ptsAt.slice().sort((p, q) => {
      const ang = (pt) => {
        const r = MV.sub(pt, V[vi]);
        return Math.atan2(MV.dot(r, e2), MV.dot(r, e1));
      };
      return ang(p) - ang(q);
    });
    pushPoly(sorted);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));

  const build = {
    geo, faceN, faceValues, layouts, faceRot, textUps, cols, rows, count,
    vertexValues: sides === 4 ? V.map((_, i) => i + 1) : null,
    verts: V, cvFaces: faces.map((f) => f.loop),
  };
  MKDP_GEO.set(key, build);
  return build;
}

// Text-up axis (die-local) of a face — mirrors the UV basis mkdpBuild uses to
// draw the numeral, so we can twist a resting die until its number reads
// right-side-up. Returns the local vector that points "up" along the glyph.
function mkdpFaceTextUp(build, fi, sides) {
  if (build.textUps && build.textUps[fi]) return build.textUps[fi];
  const n = build.faceN[fi];
  let upRef;
  if (sides === 10) {
    const pts = build.cvFaces[fi].map((vi) => build.verts[vi]);
    const c = mkdpCentroid(pts);
    const poleVert = pts.reduce((best, p) => Math.abs(p[2]) > Math.abs(best[2]) ? p : best, pts[0]);
    upRef = MV.cross(MV.sub(poleVert, c), n);
  } else {
    upRef = Math.abs(n[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
  }
  const u = MV.norm(MV.sub(upRef, MV.mul(n, MV.dot(upRef, n))));
  return MV.cross(n, u);   // v basis = glyph-up direction
}

/* ===== theme (reads the live Realm Skin tokens) ====================== */
function mkdpParse(c) { const m = String(c).match(/[\d.]+/g) || [40, 40, 40]; return [+m[0], +m[1], +m[2]]; }
function mkdpMix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function mkdpCss(c) { return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }
function mkdpResolveTheme() {
  const app = document.querySelector(".mk-app") || document.body;
  const probe = document.createElement("span");
  probe.style.display = "none";
  app.appendChild(probe);
  const grab = (expr) => { probe.style.color = "rgb(1,2,3)"; probe.style.color = expr; return getComputedStyle(probe).color; };
  const t = {
    base: grab("var(--die-base)"), hi: grab("var(--die-hi)"),
    ink: grab("var(--die-ink)"), accent: grab("var(--accent)"),
  };
  probe.remove();
  t.key = (app.getAttribute("data-skin") || "ose") + "|" + t.base + "|" + t.hi + "|" + t.ink;
  return t;
}

/* ===== numbered atlas texture + material ============================= */
const MKDP_MAT = new Map(); // "sides:variant:themeKey" -> material
function mkdpNumeral(ctx, cx, cy, label, px, ink, underline, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  ctx.font = "700 " + px + 'px "Cinzel", Georgia, serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = px * 0.10;
  ctx.shadowOffsetY = px * 0.05;
  ctx.fillStyle = ink;
  ctx.fillText(label, 0, px * 0.06);
  ctx.shadowColor = "transparent";
  if (underline) {
    const w = ctx.measureText(label).width;
    ctx.fillRect(-w / 2, px * 0.48, w, Math.max(2, px * 0.07));
  }
  ctx.restore();
}
function mkdpMaterial(THREE, sides, variant, theme) {
  const key = sides + ":" + variant + ":" + theme.key;
  if (MKDP_MAT.has(key)) return MKDP_MAT.get(key);
  const b = mkdpBuild(THREE, sides, 1); // canonical layouts
  const cell = Math.min(256, Math.floor(1280 / b.cols));
  const cvs = document.createElement("canvas");
  cvs.width = b.cols * cell; cvs.height = b.rows * cell;
  const ctx = cvs.getContext("2d");
  const base = mkdpParse(theme.base), hi = mkdpParse(theme.hi);
  const deep = mkdpMix(base, [0, 0, 0], 0.30);
  const ink = theme.ink;
  for (let ci = 0; ci < b.count; ci++) {
    const x0 = (ci % b.cols) * cell, y0 = Math.floor(ci / b.cols) * cell;
    const g = ctx.createRadialGradient(x0 + cell * 0.42, y0 + cell * 0.34, cell * 0.05,
      x0 + cell * 0.5, y0 + cell * 0.52, cell * 0.80);
    g.addColorStop(0, mkdpCss(mkdpMix(hi, [255, 255, 255], 0.14)));
    g.addColorStop(0.36, mkdpCss(mkdpMix(base, hi, 0.28)));
    g.addColorStop(0.74, mkdpCss(base));
    g.addColorStop(1, mkdpCss(deep));
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, cell, cell);
    if (ci === 0) continue;
    const f = ci - 1, cx = x0 + cell / 2, cy = y0 + cell / 2;
    if (sides === 4) {
      // vertex-read d4: each face shows its three corner values, each
      // upright when that corner's vertex points up
      b.layouts[f].forEach((cn) => {
        const dx = cn.d[0] * 0.46 * cell, dy = -cn.d[1] * 0.46 * cell;
        const rot = Math.atan2(dx, -dy);
        mkdpNumeral(ctx, cx + dx * 0.58, cy + dy * 0.58, String(cn.val), cell * 0.26, ink, false, rot);
      });
    } else {
      const v = b.faceValues[f];
      let label, underline = false;
      if (variant === "tens") label = String((v - 1) * 10).padStart(2, "0");
      else if (variant === "units") label = String(v % 10);
      else { label = String(v); underline = sides >= 9 && (v === 6 || v === 9); }
      if (variant === "units") underline = v === 6 || v === 9;
      // shrink numerals on triangular faces so nothing clips the bevelled edges
      const triScale = sides === 20 ? 0.8 : sides === 8 ? 0.82 : 1;
      const px = cell * triScale * (variant === "tens" ? 0.28 : label.length > 1 ? 0.33 : sides === 6 ? 0.52 : 0.46);
      mkdpNumeral(ctx, cx, cy, label, px, ink, underline, b.faceRot ? b.faceRot[f] : 0);
    }
  }
  const tex = new THREE.CanvasTexture(cvs);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.10 });
  MKDP_MAT.set(key, mat);
  return mat;
}

/* ===== the physics engine ============================================ */
const MKDP_SETTLE_MS = 670;      // ≈40 frames @60fps, sustained (tuned — keep)
const MKDP_LIN_EPS = 0.5;        // linear velocity threshold (tuned)
const MKDP_ANG_EPS = 0.5;        // angular velocity threshold (tuned)
const MKDP_FLAT_DOT = 0.95;      // face-normal · up at rest (tuned)
const MKDP_THROW   = 5;        // base throw multiplier × tray extent (increase to launch harder)

class MkDiceEngine {
  constructor(host, libs) {
    this.T = libs.THREE; this.C = libs.CANNON;
    const T = this.T, C = this.C;
    this.host = host;
    this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.domElement.className = "mkdp-canvas";
    host.appendChild(this.renderer.domElement);

    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(40, 1, 0.5, 120);
    this.camPos = new T.Vector3(0, 14, 4);
    this.camLook = new T.Vector3(0, 0, 0);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    const theme = mkdpResolveTheme();
    const acc = mkdpParse(theme.accent);
    this.scene.add(new T.AmbientLight(0xfff1da, 1.05));
    this.key = new T.DirectionalLight(0xffe3b4, 2.4);
    this.key.position.set(3.5, 11, 3);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.camera.left = -10; this.key.shadow.camera.right = 10;
    this.key.shadow.camera.top = 10; this.key.shadow.camera.bottom = -10;
    this.key.shadow.camera.far = 40;
    this.scene.add(this.key);
    this.rim = new T.DirectionalLight(0xbfd8e8, 0.5);
    this.rim.position.set(-5, 7, -4);
    this.scene.add(this.rim);
    this.torch = new T.PointLight(new T.Color(acc[0] / 255, acc[1] / 255, acc[2] / 255), 18, 30, 1.8);
    this.torch.position.set(0, 5.5, 1.5);
    this.scene.add(this.torch);

    this.ground = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.42 }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.world = new C.World({ gravity: new C.Vec3(0, -34, 0), allowSleep: false });
    this.world.broadphase = new C.SAPBroadphase(this.world);
    // a stiff solver keeps fast dice from punching through the thin tray
    this.world.solver.iterations = 16;
    this.world.solver.tolerance = 0.0008;
    this.matDie = new C.Material("die");
    this.matGround = new C.Material("ground");
    this.matWall = new C.Material("wall");
    // realistic resin-on-slate feel: dice lose energy on every contact and
    // settle quickly instead of pinging around the tray
    this.world.addContactMaterial(new C.ContactMaterial(this.matDie, this.matGround, { restitution: 0.28, friction: 0.42 }));
    this.world.addContactMaterial(new C.ContactMaterial(this.matDie, this.matWall, { restitution: 0.68, friction: 0.30 }));
    this.world.addContactMaterial(new C.ContactMaterial(this.matDie, this.matDie, { restitution: 0.48, friction: 0.24 }));
    this.world.defaultContactMaterial.contactEquationStiffness = 1e8;
    this.world.defaultContactMaterial.contactEquationRelaxation = 3;
    const gb = new C.Body({ mass: 0, material: this.matGround, shape: new C.Plane() });
    gb.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(gb);
    this.walls = [];

    this.dice = [];
    this.gen = 0;
    this.alive = true;
    this.running = false;
    this.resolved = true;
    this.snaps = null;
    this.labelInset = 0;   // fraction of canvas bottom covered by a result label
    this.lastT = 0;
    this._tick = this._tick.bind(this);

    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
  }

  resize() {
    if (!this.alive) return;
    const w = this.host.clientWidth || 300, h = this.host.clientHeight || 220;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const aspect = w / h, base = 3.4;
    if (aspect >= 1) { this.hd = base; this.hw = Math.min(8, Math.max(2.5, base * aspect)); }
    else { this.hw = Math.max(2.3, base * aspect); this.hd = Math.min(7.5, base / Math.max(0.45, aspect)); }
    this._buildWalls();
    this.camera.updateProjectionMatrix();
    if (!this.running) { this._snapCamera(); this._renderOnce(); }
  }

  _buildWalls() {
    const C = this.C;
    this.walls.forEach((b) => this.world.removeBody(b));
    this.walls = [];
    // Vertical slabs whose INNER face sits on the (inset) play bound. The
    // visual slate rim is drawn a little inside the canvas, and the camera
    // looks slightly down the +z (front/near) edge — so the play area is
    // inset from hw/hd, and the FRONT edge is inset more so a die can never
    // come to rest under the near lip. TH = half-thickness (a thick slab so
    // a fast die can't tunnel); walls overlap at the corners.
    const TH = 2.4, HH = 5.0, CY = HH - 1.2;   // bottom at y=-1.2, top at y=8.8
    const PAD = 0.40;                          // side / back inset
    const FRONT = 1.05;                        // near (+z) edge inset (deeper)
    this.bX = Math.max(0.6, this.hw - PAD);    // |x| inner-face bound
    this.bZf = Math.max(0.6, this.hd - FRONT); // +z (front/near) inner face
    this.bZb = Math.max(0.6, this.hd - PAD);   // -z (back/far) inner face
    const mk = (px, pz, hx, hz) => {
      const b = new C.Body({ mass: 0, material: this.matWall,
        shape: new C.Box(new C.Vec3(hx, HH, hz)) });
      b.position.set(px, CY, pz);
      this.world.addBody(b);
      this.walls.push(b);
    };
    const spanZ = (this.bZf + this.bZb) / 2 + 2 * TH;
    const spanX = this.bX + 2 * TH;
    mk(this.bX + TH, 0, TH, spanZ);     // right  (inner face at +bX)
    mk(-this.bX - TH, 0, TH, spanZ);    // left   (inner face at -bX)
    mk(0, this.bZf + TH, spanX, TH);    // front  (inner face at +bZf, near)
    mk(0, -this.bZb - TH, spanX, TH);   // back   (inner face at -bZb, far)
    const lid = new C.Body({ mass: 0, material: this.matWall, shape: new C.Plane() });
    lid.position.set(0, 9, 0);
    lid.quaternion.setFromEuler(Math.PI / 2, 0, 0);
    this.world.addBody(lid);
    this.walls.push(lid);
  }

  // World z on the floor (y≈0) that projects to a given vertical screen
  // fraction (0 = top of canvas, 1 = bottom) at the center column. Used to
  // find where a bottom result-label's top edge lands in the tray so the
  // settled dice can be seated above it. Computed against the FINAL tray
  // camera pose so a mid-glide camera doesn't skew the result.
  _floorZAtScreenFrac(frac) {
    const T = this.T;
    const pose = this._camPose("tray");
    const cam = this._projCam || (this._projCam = this.camera.clone());
    cam.aspect = this.camera.aspect;
    cam.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    cam.up.set(0, 1, 0);
    cam.lookAt(pose.look[0], pose.look[1], pose.look[2]);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    const ndcY = 1 - 2 * frac;
    const dir = new T.Vector3(0, ndcY, 0.5).unproject(cam).sub(cam.position).normalize();
    if (Math.abs(dir.y) < 1e-5) return this.bZf;
    const t = -cam.position.y / dir.y;
    return cam.position.z + t * dir.z;   // +z is toward camera / bottom of screen
  }

  _camPose(mode) {
    const tan = Math.tan((this.camera.fov / 2) * Math.PI / 180);
    const dist = Math.max(
      (this.hd * 1.10) / tan,
      (this.hw * 1.00) / (tan * Math.max(0.3, this.camera.aspect))
    );
    if (mode === "forward") return { pos: [0, dist * 0.60, dist * 0.78], look: [0, 0.4, -this.hd * 0.12] };
    // top-down inspection: camera sits (nearly) straight overhead looking at
    // the tray centre. Same camera distance as before (so framing/zoom is
    // unchanged) — only the angle tips to vertical. A small +z offset is kept
    // on purpose so screen-up stays a well-defined -z (no straight-down gimbal),
    // which the numeral-uprighting in showRest/_resolve relies on.
    return { pos: [0, dist * 1.0, dist * 0.09], look: [0, 0, 0] };
  }
  setCamera(mode, instant) {
    this.camMode = mode || "tray";
    if (instant) { this._snapCamera(); if (!this.running) this._renderOnce(); }
    else this._ensureLoop();
  }
  _snapCamera() {
    const p = this._camPose(this.camMode || "tray");
    this.camPos.set(p.pos[0], p.pos[1], p.pos[2]);
    this.camLook.set(p.look[0], p.look[1], p.look[2]);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }
  _renderOnce() {
    if (!this.alive) return;
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    this.renderer.render(this.scene, this.camera);
  }

  /* ---- launch a roll. gen = generation counter; stale rolls die. ---- */
  roll(specs, gen, cb) {
    const T = this.T, C = this.C;
    if (window.MKSound) window.MKSound.unlock();
    this.gen = gen;
    this.cb = cb;
    this.specs = specs;
    this.resolved = false;
    this.snaps = null;
    this.t0 = performance.now();
    this.lastNudge = 0;

    // clear previous dice
    this.dice.forEach((d) => { this.scene.remove(d.mesh); if (d.body) this.world.removeBody(d.body); });
    this.dice = [];

    const theme = mkdpResolveTheme();
    // expand d100 into tens + units trapezohedra
    const phys = [];
    specs.forEach((sp, si) => {
      if (sp.sides === 100) {
        phys.push({ sides: 10, variant: "tens", si });
        phys.push({ sides: 10, variant: "units", si });
      } else phys.push({ sides: sp.sides, variant: "std", si });
    });
    const n = phys.length;
    const sizeK = Math.min(1, Math.min(this.hw, this.hd) / 3.4);
    const R = (n <= 1 ? 1.55 : n <= 2 ? 1.25 : n <= 4 ? 1.05 : n <= 6 ? 0.9 : 0.76) * sizeK;

    const alongX = this.hw >= this.hd;        // throw down the long axis
    phys.forEach((p, i) => {
      const build = mkdpBuild(T, p.sides, R);
      const mat = mkdpMaterial(T, p.sides, p.variant, theme);
      const mesh = new T.Mesh(build.geo, mat);
      mesh.castShadow = true;
      this.scene.add(mesh);
      const body = new C.Body({
        mass: 1.4, material: this.matDie,
        angularDamping: 0.5,                   // tuned — keep
        linearDamping: 0.08,
      });
      body.addShape(new C.ConvexPolyhedron({
        vertices: build.verts.map((v) => new C.Vec3(v[0], v[1], v[2])),
        faces: build.cvFaces.map((f) => f.slice()),
      }));
      // keep the whole die inside the (inset) tray: its center must stay at
      // least one radius (+skin) from every inner face, or the solver will
      // resolve the initial overlap by flinging it straight through.
      const mX = Math.max(0.2, this.bX - R - 0.15);
      const mZf = Math.max(0.2, this.bZf - R - 0.15);
      const mZb = Math.max(0.2, this.bZb - R - 0.15);
      const mZ = Math.min(mZf, mZb);
      const lat = (i - (n - 1) / 2) * Math.min(2.0 * R, ((alongX ? this.bZb : this.bX) * 1.4) / Math.max(1, n - 1))
        + (Math.random() - 0.5) * 0.5;
      const clamp = (v, m) => Math.max(-m, Math.min(m, v));
      const drop = 1.4 + (i % 3) * 0.9 + Math.random() * 0.4;
      // throw from one end toward the far wall, speed scaled so a single
      // substep moves the die far less than the wall thickness
      const speed = (alongX ? this.bX : this.bZb) * (MKDP_THROW + Math.random() * 0.6);
      if (alongX) {
        body.position.set(mX, drop, clamp(lat, mZ));
        body.velocity.set(-speed, 0.3 + Math.random() * 1.0, (Math.random() - 0.5) * this.bZb * 0.5);
      } else {
        // spawn at the FAR (back, -z) edge and throw toward the near wall
        body.position.set(clamp(lat, mX), drop, -mZb);
        body.velocity.set((Math.random() - 0.5) * this.bX * 0.5, 0.3 + Math.random() * 1.0, speed);
      }
      body.angularVelocity.set(
        (Math.random() - 0.5) * 22, (Math.random() - 0.5) * 22, (Math.random() - 0.5) * 22);
      body.quaternion.setFromEuler(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2);
      // wooden-tray sound: each real impact rings a knock, scaled by the
      // collision's normal velocity and panned to where the die sits.
      body.addEventListener("collide", (e) => {
        if (!window.MKSound || !window.MKSound.enabled) return;
        let v = 6;
        try { v = Math.abs(e.contact.getImpactVelocityAlongNormal()); } catch (_) {}
        const pan = Math.max(-0.7, Math.min(0.7, (body.position.x / (this.bX || 3)) * 0.6));
        window.MKSound.clack(v, { pan });
      });
      this.world.addBody(body);
      this.dice.push({ mesh, body, build, R, variant: p.variant, si: p.si, sides: p.sides, stableSince: 0, topIdx: -1 });
    });
    this._ensureLoop();
  }

  /* ---- static resting preview: same renderer, no simulation. Dice are
     laid flat (a face up) on a centered grid and rendered once, so the
     idle pool preview is visually IDENTICAL to a settled physics roll. -- */
  showRest(specs) {
    const T = this.T, C = this.C;
    this.resolved = true;
    this.snaps = null;
    this.cb = null;
    // clear previous dice/bodies
    this.dice.forEach((d) => { this.scene.remove(d.mesh); if (d.body) this.world.removeBody(d.body); });
    this.dice = [];
    if (!specs || !specs.length) { this._snapCamera(); this._renderOnce(); return; }

    const theme = mkdpResolveTheme();
    const phys = [];
    specs.forEach((sp, si) => {
      if (sp.sides === 100) {
        phys.push({ sides: 10, variant: "tens", si });
        phys.push({ sides: 10, variant: "units", si });
      } else phys.push({ sides: sp.sides, variant: "std", si });
    });
    const n = phys.length;
    const sizeK = Math.min(1, Math.min(this.hw, this.hd) / 3.4);
    const R = (n <= 1 ? 1.55 : n <= 2 ? 1.25 : n <= 4 ? 1.05 : n <= 6 ? 0.9 : 0.76) * sizeK;

    // centered grid (mirror of the settle layout, but centered on z=0)
    const maxR = R;
    const cell = 2 * maxR + 0.30;
    const halfW = Math.max(0.4, this.bX - maxR * 0.9);
    const maxCols = Math.max(1, Math.floor(1 + (2 * halfW) / cell));
    const cols = Math.max(1, Math.min(n, maxCols));
    const rows = Math.ceil(n / cols);
    const gx = cols > 1 ? Math.min(cell, (2 * halfW) / (cols - 1)) : 0;
    const zFront = this.bZf - maxR * 0.65;
    const zBack = -this.bZb + maxR * 0.65;
    const band = Math.max(0, zFront - zBack);
    const gz = rows > 1 ? Math.min(cell, band / (rows - 1)) : 0;

    const up = new T.Vector3(0, 1, 0), dn = new T.Vector3(0, -1, 0);
    phys.forEach((p, i) => {
      const build = mkdpBuild(T, p.sides, R);
      const mat = mkdpMaterial(T, p.sides, p.variant, theme);
      const mesh = new T.Mesh(build.geo, mat);
      mesh.castShadow = true;
      this.scene.add(mesh);
      // Idle preview faces up the die's "lucky" emblem — for a standard die
      // that's its HIGHEST value (a 20 on the d20) — and twists it so the
      // numeral reads right-side-up toward the tray camera. The d4 (vertex-
      // read) and the d100 tens/units pair keep the simple face-0 rest.
      const std = p.variant === "std" && p.sides !== 4;
      let fi = 0;
      if (std) {
        const top = build.faceValues.indexOf(p.sides);
        if (top >= 0) fi = top;
      }
      const want = p.sides === 4 ? dn : up;
      const fn = build.faceN[fi];
      const qAlign = new T.Quaternion().setFromUnitVectors(
        new T.Vector3(fn[0], fn[1], fn[2]).normalize(), want);
      let q1;
      if (std) {
        // rotate the glyph-up axis (now horizontal, since the face is level)
        // toward the back of the tray — which projects to screen-up under the
        // near-top-down tray camera — so the numeral sits upright.
        const tu = mkdpFaceTextUp(build, fi, p.sides);
        const vA = new T.Vector3(tu[0], tu[1], tu[2]).applyQuaternion(qAlign);
        vA.y = 0;
        if (vA.lengthSq() < 1e-6) vA.set(0, 0, -1);
        vA.normalize();
        const yawAngle = Math.atan2(vA.x, -vA.z);   // brings glyph-up → -z
        q1 = new T.Quaternion().setFromAxisAngle(up, yawAngle).multiply(qAlign);
      } else {
        // non-numbered rest: a small yaw so the die reads as a solid, not a
        // flat-on silhouette
        q1 = new T.Quaternion().setFromAxisAngle(up, 0.35 + i * 0.7).multiply(qAlign);
      }
      let minY = 1e9; const tv = new T.Vector3();
      build.verts.forEach((v) => { tv.set(v[0], v[1], v[2]).applyQuaternion(q1); if (tv.y < minY) minY = tv.y; });
      const row = Math.floor(i / cols), rowStart = row * cols;
      const inRow = Math.min(cols, n - rowStart), colInRow = i - rowStart;
      const tx = (colInRow - (inRow - 1) / 2) * gx;
      const tz = ((rows - 1) / 2 - row) * gz;   // rows centered on z=0
      mesh.position.set(tx, -minY + 0.005, tz);
      mesh.quaternion.copy(q1);
      this.dice.push({ mesh, build, R, variant: p.variant, si: p.si, sides: p.sides });
    });
    this._snapCamera();
    this._renderOnce();
  }

  _ensureLoop() {
    if (!this.alive || this.running) return;
    this.running = true;
    this.lastT = performance.now();
    this.raf = requestAnimationFrame(this._tick);
    // watchdog: background/throttled tabs starve RAF — keep the roll
    // progressing (slower, but it always resolves)
    if (!this.iv) this.iv = setInterval(() => {
      if (this.running && performance.now() - this.lastT > 280) this._tick(performance.now());
    }, 200);
  }
  _stopLoop() {
    cancelAnimationFrame(this.raf);
    if (this.iv) { clearInterval(this.iv); this.iv = null; }
    this.running = false;
  }

  _tick(now) {
    if (!this.alive) return;
    cancelAnimationFrame(this.raf);   // single chain even if driven externally
    this.raf = requestAnimationFrame(this._tick);
    const dt = Math.min(0.05, (now - this.lastT) / 1000 || 0.016);
    this.lastT = now;

    if (!this.resolved && this.dice.length) {
      // more substeps = no tunnelling even on the fastest throw
      this.world.step(1 / 120, dt, 8);
      for (const d of this.dice) {
        const p = d.body.position, v = d.body.velocity;
        // hard containment net keyed to the per-side inset bounds. Clamp the
        // die CENTER so its whole bulk (≈0.8·R of reach in the worst spin)
        // stays inside each face — nothing pokes under the near lip — and
        // reflect any outward velocity so it bounces back into the tray.
        const reach = d.R * 0.8;
        const lx = this.bX - reach, lzf = this.bZf - reach, lzb = this.bZb - reach;
        if (p.x > lx) { p.x = lx; if (v.x > 0) v.x = -v.x * 0.4; }
        else if (p.x < -lx) { p.x = -lx; if (v.x < 0) v.x = -v.x * 0.4; }
        if (p.z > lzf) { p.z = lzf; if (v.z > 0) v.z = -v.z * 0.4; }       // near/front
        else if (p.z < -lzb) { p.z = -lzb; if (v.z < 0) v.z = -v.z * 0.4; } // far/back
        if (p.y < -2) {            // floor failsafe — re-drop in the middle
          p.set((Math.random() - 0.5) * this.bX, 3, (Math.random() - 0.5) * this.bZb);
          v.set(0, -2, 0);
        }
        d.mesh.position.copy(p);
        d.mesh.quaternion.copy(d.body.quaternion);
      }
      this._checkSettle(now);
    }

    // settle snap: ease each die flat AND glide to its framed seat
    if (this.snaps) {
      let done = true;
      for (const s of this.snaps) {
        const e = Math.min(1, (now - s.t0) / 420);
        const k = 1 - Math.pow(1 - e, 3);
        s.mesh.quaternion.slerpQuaternions(s.q0, s.q1, k);
        s.mesh.position.lerpVectors(s.p0, s.p1, k);
        if (s.body) s.body.position.copy(s.mesh.position);
        if (e < 1) done = false;
      }
      if (done) this.snaps = null;
    }

    // camera glide
    const pose = this._camPose(this.camMode || "tray");
    const k = 1 - Math.exp(-dt * 5);
    this.camPos.lerp(new this.T.Vector3(pose.pos[0], pose.pos[1], pose.pos[2]), k);
    this.camLook.lerp(new this.T.Vector3(pose.look[0], pose.look[1], pose.look[2]), k);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.renderer.render(this.scene, this.camera);

    // idle the loop once everything is at rest and the camera has arrived
    if (this.resolved && !this.snaps &&
        this.camPos.distanceTo(new this.T.Vector3(pose.pos[0], pose.pos[1], pose.pos[2])) < 0.02 &&
        now - (this.resolvedAt || 0) > 700) {
      this._stopLoop();
    }
  }

  _topFace(d) {
    const q = d.body.quaternion;
    const tmp = new this.C.Vec3(), out = new this.C.Vec3();
    let bi = 0, bd = -2;
    const want = d.sides === 4 ? -1 : 1;   // d4 rests face-DOWN, read below
    for (let i = 0; i < d.build.faceN.length; i++) {
      const fn = d.build.faceN[i];
      tmp.set(fn[0], fn[1], fn[2]);
      q.vmult(tmp, out);
      const dy = out.y * want;
      if (dy > bd) { bd = dy; bi = i; }
    }
    return { idx: bi, dot: bd };
  }

  _checkSettle(now) {
    let all = true;
    for (const d of this.dice) {
      const lv = d.body.velocity.length(), av = d.body.angularVelocity.length();
      let ok = false;
      if (lv < MKDP_LIN_EPS && av < MKDP_ANG_EPS) {
        const t = this._topFace(d);
        if (t.dot > MKDP_FLAT_DOT) { ok = true; d.topIdx = t.idx; }
      }
      if (!ok) d.stableSince = 0;
      else if (!d.stableSince) d.stableSince = now;
      if (!d.stableSince || now - d.stableSince < MKDP_SETTLE_MS) all = false;
    }
    const el = now - this.t0;
    if (!all && el > 6000 && now - this.lastNudge > 1500) {
      // cocked or stuck dice get a center-ward kick
      for (const d of this.dice) {
        if (d.stableSince && now - d.stableSince >= MKDP_SETTLE_MS) continue;
        d.body.applyImpulse(new this.C.Vec3(-d.body.position.x * 0.5, 3.2, -d.body.position.z * 0.5),
          d.body.position);
      }
      this.lastNudge = now;
    }
    if (all || el > 11000) this._resolve(now);
  }

  _dieValue(d) {
    if (d.sides === 4) {
      // top vertex carries the value on a caltrop
      const q = d.body.quaternion, tmp = new this.C.Vec3(), out = new this.C.Vec3();
      let bi = 0, by = -1e9;
      d.build.verts.forEach((v, i) => {
        tmp.set(v[0], v[1], v[2]); q.vmult(tmp, out);
        if (out.y > by) { by = out.y; bi = i; }
      });
      return d.build.vertexValues[bi];
    }
    const idx = d.topIdx >= 0 ? d.topIdx : this._topFace(d).idx;
    const v = d.build.faceValues[idx];
    if (d.variant === "tens") return (v - 1) * 10;
    if (d.variant === "units") return v % 10;
    return v;
  }

  _resolve(now) {
    if (this.resolved) return;
    this.resolved = true;
    this.resolvedAt = now;
    const gen = this.gen;
    const T = this.T;
    // read values per spec
    const per = this.specs.map(() => ({}));
    for (const d of this.dice) {
      const v = this._dieValue(d);
      const slot = per[d.si];
      if (d.variant === "tens") slot.t = v;
      else if (d.variant === "units") slot.u = v;
      else slot.v = v;
    }
    const values = this.specs.map((sp, i) =>
      sp.sides === 100 ? ((per[i].t + per[i].u) || 100) : per[i].v);
    // freeze bodies + build the flatten/settle tween. Dice also glide to a
    // centered GRID so the result is always framed in the (tight) camera.
    // A large pool wraps into rows × columns instead of overflowing the view
    // as one clipping line: columns are sized to the usable width, rows to
    // the usable depth, with spacing compressed only if the grid would
    // otherwise exceed the tray.
    const up = new T.Vector3(0, 1, 0), dn = new T.Vector3(0, -1, 0);
    const N = this.dice.length;
    const maxR = Math.max(0.5, ...this.dice.map((d) => d.R));
    const cell = 2 * maxR + 0.30;                                          // ideal center-to-center
    const halfW = Math.max(0.4, this.bX - maxR * 0.9);                     // usable half-width
    const maxCols = Math.max(1, Math.floor(1 + (2 * halfW) / cell));
    const cols = Math.max(1, Math.min(N, maxCols));
    const rows = Math.ceil(N / cols);
    const gx = cols > 1 ? Math.min(cell, (2 * halfW) / (cols - 1)) : 0;
    // Depth band the rows must fit inside. The FRONT (near, +z) limit is the
    // lesser of the tray's front bound and the floor-z where a bottom result
    // label begins — so dice are seated ABOVE the label whenever they can be.
    const zFrontTray = this.bZf - maxR * 0.65;
    const hasLabel = this.labelInset > 0;
    const zFrontLabel = hasLabel
      ? this._floorZAtScreenFrac(1 - this.labelInset) - maxR * 0.65
      : Infinity;
    const zFront = Math.min(zFrontTray, zFrontLabel);
    const zBack = -this.bZb + maxR * 0.65;
    const band = Math.max(0, zFront - zBack);
    const gz = rows > 1 ? Math.min(cell, band / (rows - 1)) : 0;
    // Where the grid's FRONT row lands. With a bottom result label, seat it
    // just above the label edge. WITHOUT a label (e.g. the combat attack
    // flow), CENTER the grid on z=0 so the settled dice sit in the middle of
    // the screen as the camera turns to face the player — not at the near/
    // bottom edge where they'd hide behind the result card.
    const zAnchor = hasLabel ? zFront : ((rows - 1) / 2) * gz;
    this.snaps = this.dice.map((d, i) => {
      d.body.velocity.setZero(); d.body.angularVelocity.setZero();
      d.body.type = this.C.Body.STATIC;
      const want = d.sides === 4 ? dn : up;
      const fi = d.sides === 4 ? this._topFace(d).idx : (d.topIdx >= 0 ? d.topIdx : this._topFace(d).idx);
      const fn = d.build.faceN[fi];
      const world = new T.Vector3(fn[0], fn[1], fn[2]).applyQuaternion(d.mesh.quaternion);
      const qAlign = new T.Quaternion().setFromUnitVectors(world.normalize(), want);
      const q1 = qAlign.multiply(d.mesh.quaternion.clone());
      // rest height after flattening
      let minY = 1e9;
      const tv = new T.Vector3();
      d.build.verts.forEach((v) => {
        tv.set(v[0], v[1], v[2]).applyQuaternion(q1);
        if (tv.y < minY) minY = tv.y;
      });
      const row = Math.floor(i / cols), rowStart = row * cols;
      const inRow = Math.min(cols, N - rowStart), colInRow = i - rowStart;
      const tx = (colInRow - (inRow - 1) / 2) * gx;       // center each row
      const tz = zAnchor - ((rows - 1) - row) * gz;        // anchored row at front, rows stack back
      return { mesh: d.mesh, body: d.body,
        q0: d.mesh.quaternion.clone(), q1,
        p0: d.mesh.position.clone(), p1: new T.Vector3(tx, -minY + 0.005, tz),
        t0: now };
    });
    if (this.cb && this.gen === gen) this.cb(values);
  }

  dispose() {
    this.alive = false;
    this._stopLoop();
    if (this.ro) this.ro.disconnect();
    this.dice.forEach((d) => { this.scene.remove(d.mesh); if (d.body) this.world.removeBody(d.body); });
    this.dice = [];
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
  }
}

/* ===== React surface ================================================= */
/* <PhysicsDiceArena dice={[{sides}]} rollId={n} camera="tray|forward"
     onSettle={(values) => ...} />
   A new rollId launches a roll (and cancels any pending one). The scene
   initializes lazily on the first roll. */
function PhysicsDiceArena({ dice, rollId, onSettle, camera = "tray", labelInset = 0, preview = false }) {
  const hostRef = React.useRef(null);
  const engRef = React.useRef(null);
  const diceRef = React.useRef(dice); diceRef.current = dice;
  const cbRef = React.useRef(onSettle); cbRef.current = onSettle;
  const camRef = React.useRef(camera); camRef.current = camera;
  const insetRef = React.useRef(labelInset); insetRef.current = labelInset;
  const previewRef = React.useRef(preview); previewRef.current = preview;

  React.useEffect(() => {
    let dead = false;
    mkdpLoadLibs().then((libs) => {
      if (dead || !hostRef.current) return;
      if (!engRef.current) {
        engRef.current = new MkDiceEngine(hostRef.current, libs);
        engRef.current.setCamera(camRef.current, true);
      }
      if (previewRef.current) {
        // static resting preview — same renderer, no physics tumble
        engRef.current.showRest(diceRef.current.map((d) => ({ sides: d.sides })));
        return;
      }
      engRef.current.labelInset = insetRef.current || 0;
      engRef.current.roll(
        diceRef.current.map((d) => ({ sides: d.sides })),
        rollId,
        (values) => { if (cbRef.current) cbRef.current(values); }
      );
    }).catch((e) => console.error("[mkdp] dice roll failed: " + (e && (e.stack || e.message) || String(e))));
    return () => { dead = true; };
  }, [rollId, preview]);

  React.useEffect(() => {
    if (engRef.current) engRef.current.setCamera(camera);
  }, [camera]);

  React.useEffect(() => () => {
    if (engRef.current) { engRef.current.dispose(); engRef.current = null; }
  }, []);

  return <div className="mkdp-arena" ref={hostRef}></div>;
}

Object.assign(window, { PhysicsDiceArena, mkdpLoadLibs });
