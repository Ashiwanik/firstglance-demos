// Sugar Script Cookie Studio: real-time 3D (hand-iced cookies, configurator, dozen box, layer-by-layer build).
// Cookie outlines are drawn to a small 2D mask, blurred, and traced with marching squares, so any cutter
// (including numerals with holes) becomes a biscuit, an inset flood of icing, a bead border and piped lettering.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

/* ---------- stage helpers ---------- */
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Bakery daylight: a bright room with one large window and a warm bounce from the bench.
function daylightEnv(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: 0xb9aa9c, side: THREE.BackSide})));
  const box = (w, h, pos, k, tint = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box(16, 12, [-9, 9, 8], 5.5, 0xfffaf2); box(10, 10, [10, 6, 6], 2.2, 0xffeedd); box(20, 14, [0, 13, -2], 2.6);
  box(22, 12, [0, -11, 3], 1.5, 0xffe2c4); box(6, 10, [9, 3, -10], 3.2, 0xfff0f2);
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .035).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 28, cam = [0, 0, 7], look = [0, 0, 0], exposure = .94} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
  const s = new THREE.Scene(); s.environment = daylightEnv(r);
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 100); c.position.set(...cam); c.lookAt(...look);
  const key = new THREE.DirectionalLight(0xfff6ea, 1.5); key.position.set(-4, 6, 6); s.add(key);
  const fill = new THREE.DirectionalLight(0xffe4ea, .5); fill.position.set(5, 1, 4); s.add(fill);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, canvas};
}
function lazy(el, init) {
  if (!el) return;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); Promise.resolve().then(init).then(() => el.closest('.stage3d')?.classList.add('live')).catch(err => console.warn('3D unavailable', err)); } }, {rootMargin: '500px'});
  io.observe(el);
}
function loop(el, fn) {
  let vis = true, last = performance.now(), T = 0, still = 0;
  new IntersectionObserver(es => vis = es[0].isIntersecting, {rootMargin: '120px'}).observe(el);
  (function f(now) { requestAnimationFrame(f); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!vis || document.hidden) return; if (reduce && still++ > 20 && !el.dataset.dirty) return; delete el.dataset.dirty; T += reduce ? 0 : dt; fn(dt, T); })(last);
}
function dragRot(el, onTap) {
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0, moved: 0};
  el.addEventListener('pointerdown', e => { st.down = true; st.moved = 0; st.lx = e.clientX; st.ly = e.clientY; el.classList.add('grabbing'); });
  addEventListener('pointerup', e => { if (st.down && st.moved < 7 && onTap && e.target === el) onTap(e); st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.moved += Math.abs(dx) + Math.abs(dy); st.lx = e.clientX; st.ly = e.clientY; st.v = dx * .008; st.rot += st.v; st.tilt = Math.max(-.5, Math.min(.5, st.tilt + dy * .005)); el.dataset.dirty = 1; });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.05; if (e.key === 'ArrowRight') st.v = .05; el.dataset.dirty = 1; });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.04, dt); st.rot *= Math.pow(.55, dt); st.tilt *= Math.pow(.3, dt); } };
  return st;
}
function shadowDisc(w, d, alpha) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: radialTex([[0, `rgba(70,36,20,${alpha})`], [.55, `rgba(70,36,20,${alpha * .4})`], [1, 'rgba(70,36,20,0)']]), transparent: true, depthWrite: false}));
  return m;
}

/* ---------- mask -> contours ---------- */
const M = 176, L = 1.4, H = 2 * L / M; // mask resolution, half-extent in cookie units, cell size
const DIGITS = {
  0: x => { x.ellipse(0, 0, .42, .72, 0, 0, 7); },
  1: x => { x.moveTo(-.28, -.42); x.lineTo(.08, -.75); x.lineTo(.08, .75); },
  2: x => { x.arc(0, -.36, .4, Math.PI, Math.PI * 2.25); x.lineTo(-.42, .75); x.lineTo(.45, .75); },
  3: x => { x.arc(0, -.38, .36, Math.PI * 1.15, Math.PI * 2.5); x.arc(0, .36, .39, -Math.PI / 2, Math.PI * .85); },
  4: x => { x.moveTo(.22, .75); x.lineTo(.22, -.75); x.lineTo(-.46, .22); x.lineTo(.5, .22); },
  5: x => { x.moveTo(.38, -.75); x.lineTo(-.28, -.75); x.lineTo(-.36, -.12); x.arc(0, .3, .44, Math.PI * 1.25, Math.PI * .8); },
  6: x => { x.moveTo(.28, -.75); x.quadraticCurveTo(-.46, -.45, -.42, .3); x.moveTo(.42, .33); x.arc(0, .33, .42, 0, 7); },
  7: x => { x.moveTo(-.42, -.75); x.lineTo(.42, -.75); x.lineTo(-.08, .75); },
  8: x => { x.arc(0, -.38, .33, 0, 7); x.moveTo(.4, .36); x.arc(0, .36, .4, 0, 7); },
  9: x => { x.moveTo(-.28, .75); x.quadraticCurveTo(.46, .45, .42, -.3); x.moveTo(.42, -.33); x.arc(0, -.33, .42, 0, 7); },
};
const SHAPES = {
  round: x => { x.arc(0, 0, 1, 0, 7); x.fill(); },
  heart: x => { x.moveTo(0, .98); x.bezierCurveTo(-1.55, -.05, -.98, -1.2, 0, -.5); x.bezierCurveTo(.98, -1.2, 1.55, -.05, 0, .98); x.fill(); },
  star: x => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? .5 : 1; i ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = .3; x.fill(); x.stroke(); },
  plaque: x => { const w = .98, h = .66, r = .17; x.rect(-w, -h, 2 * w, 2 * h); x.fill(); const nx = 7, ny = 5; x.beginPath();
    for (let i = 0; i <= nx; i++) { const px = -w + i * 2 * w / nx; x.moveTo(px + r, -h); x.arc(px, -h, r, 0, 7); x.moveTo(px + r, h); x.arc(px, h, r, 0, 7); }
    for (let i = 1; i < ny; i++) { const py = -h + i * 2 * h / ny; x.moveTo(-w + r, py); x.arc(-w, py, r, 0, 7); x.moveTo(w + r, py); x.arc(w, py, r, 0, 7); } x.fill(); },
  number: (x, d) => { x.lineWidth = .5; x.lineCap = x.lineJoin = 'round'; x.scale(1.12, 1.12); (DIGITS[d] || DIGITS[5])(x); x.stroke(); },
};
function boxBlur(f, w, h, r, passes) {
  const t = new Float32Array(f.length), n = 2 * r + 1;
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) { let a = 0; const o = y * w; for (let x = -r; x <= r; x++) a += f[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { t[o + x] = a / n; a += f[o + Math.min(w - 1, x + r + 1)] - f[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let a = 0; for (let y = -r; y <= r; y++) a += t[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { f[y * w + x] = a / n; a += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
  }
  return f;
}
// marching squares: returns closed loops of [x, y] in grid coordinates
function contours(f, w, h, iso) {
  const segs = new Map(), add = (a, b) => { (segs.get(a) || segs.set(a, []).get(a)).push(b); (segs.get(b) || segs.set(b, []).get(b)).push(a); };
  const pts = new Map(), W = w + 1;
  const H_ = (i, j) => { const k = (j * W + i) * 2; if (!pts.has(k)) { const a = f[j * w + i], b = f[j * w + i + 1]; pts.set(k, [i + (iso - a) / (b - a), j]); } return k; };
  const V_ = (i, j) => { const k = (j * W + i) * 2 + 1; if (!pts.has(k)) { const a = f[j * w + i], b = f[(j + 1) * w + i]; pts.set(k, [i, j + (iso - a) / (b - a)]); } return k; };
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const a = f[j * w + i] > iso, b = f[j * w + i + 1] > iso, c = f[(j + 1) * w + i + 1] > iso, d = f[(j + 1) * w + i] > iso, k = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
    if (k === 0 || k === 15) continue;
    const T = () => H_(i, j), B = () => H_(i, j + 1), Lf = () => V_(i, j), R = () => V_(i + 1, j);
    switch (k) {
      case 1: case 14: add(Lf(), B()); break; case 2: case 13: add(B(), R()); break; case 3: case 12: add(Lf(), R()); break;
      case 4: case 11: add(T(), R()); break; case 6: case 9: add(T(), B()); break; case 7: case 8: add(Lf(), T()); break;
      case 5: add(Lf(), T()); add(B(), R()); break; case 10: add(Lf(), B()); add(T(), R()); break;
    }
  }
  const loops = [], seen = new Set();
  for (const start of segs.keys()) { if (seen.has(start)) continue; const loop = []; let cur = start, prev = -1;
    while (cur !== undefined && !seen.has(cur)) { seen.add(cur); loop.push(pts.get(cur)); const nb = segs.get(cur); const nx = nb[0] !== prev ? nb[0] : nb[1]; prev = cur; cur = nx; }
    if (loop.length > 5) loops.push(loop); }
  return loops;
}
const area = p => { let a = 0; for (let i = 0, n = p.length; i < n; i++) { const q = p[(i + 1) % n]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
function inside(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function simplify(p, minD, tol) {
  let out = [p[0]]; for (let i = 1; i < p.length; i++) { const l = out[out.length - 1]; if (Math.hypot(p[i][0] - l[0], p[i][1] - l[1]) >= minD) out.push(p[i]); }
  for (let pass = 0; pass < 2; pass++) { const r = []; for (let i = 0, n = out.length; i < n; i++) { const a = out[(i + n - 1) % n], b = out[i], c = out[(i + 1) % n];
    const cr = Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); if (cr > tol || i % 2 === pass) r.push(b); } if (r.length > 8) out = r; }
  return out;
}
// loops -> THREE.Shape[] with holes; map() converts grid coords to object units
function toShapes(loops, map, minD, tol) {
  const L2 = loops.map(l => simplify(l.map(map), minD, tol)).filter(l => l.length > 5 && Math.abs(area(l)) > minD * minD * 6);
  if (!L2.length) return [];
  const sgn = Math.sign(area(L2.reduce((a, b) => Math.abs(area(a)) > Math.abs(area(b)) ? a : b)));
  const outers = L2.filter(l => Math.sign(area(l)) === sgn).map(l => ({l, s: new THREE.Shape(l.map(p => new THREE.Vector2(p[0], p[1])))}));
  L2.filter(l => Math.sign(area(l)) !== sgn).forEach(h => { const host = outers.filter(o => inside(h[0], o.l)).sort((a, b) => Math.abs(area(a.l)) - Math.abs(area(b.l)))[0]; if (host) host.s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); });
  return outers.map(o => o.s);
}
const outlineCache = new Map();
function outline(shape, digit) {
  const key = shape + (shape === 'number' ? digit : ''); if (outlineCache.has(key)) return outlineCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = M; const x = c.getContext('2d');
  x.translate(M / 2, M / 2); x.scale(M / (2 * L), M / (2 * L)); x.fillStyle = x.strokeStyle = '#fff'; x.beginPath(); SHAPES[shape](x, digit);
  const d = x.getImageData(0, 0, M, M).data, f0 = new Float32Array(M * M); for (let i = 0; i < f0.length; i++) f0[i] = d[i * 4 + 3] / 255;
  const fb = boxBlur(f0.slice(), M, M, 2, 2), fi = boxBlur(f0.slice(), M, M, 5, 3);
  const map = p => [-L + p[0] * H, L - p[1] * H];
  const o = {
    base: toShapes(contours(fb, M, M, .5), map, H * .9, H * H * .03),
    ice: toShapes(contours(fi, M, M, .8), map, H * .9, H * H * .03),
    bead: contours(fi, M, M, .9).map(l => l.map(map)).filter(l => Math.abs(area(l)) > .05),
    zone: (px, py, t = .975) => { const i = Math.round((px + L) / H), j = Math.round((L - py) / H); return i >= 0 && j >= 0 && i < M && j < M && fi[j * M + i] > t; },
  };
  outlineCache.set(key, o); return o;
}

/* ---------- piped lettering ---------- */
let fontReady = null;
function loadFont() {
  if (fontReady) return fontReady;
  fontReady = Promise.race([
    fetch(new URL('./pacifico.woff2', import.meta.url)).then(r => r.arrayBuffer()).then(b => { const ff = new FontFace('Piped', b); document.fonts.add(ff); return ff.load(); }),
    new Promise(r => setTimeout(r, 2500)),
  ]).catch(() => {});
  return fontReady;
}
const textCache = new Map();
function textGeo(str, maxW, maxH) {
  str = (str || '').trim(); if (!str) return null; const key = str + '|' + maxW + '|' + maxH; if (textCache.has(key)) return textCache.get(key);
  const W = 720, Hh = 240, c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
  let px = 150; const font = s => `${s}px Piped, "Brush Script MT", "Segoe Script", cursive`; x.font = font(px); let tw = x.measureText(str).width; if (tw > W - 60) { px *= (W - 60) / tw; x.font = font(px); tw = x.measureText(str).width; }
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(str, W / 2, Hh / 2 + px * .04);
  const d = x.getImageData(0, 0, W, Hh).data, f = new Float32Array(W * Hh); for (let i = 0; i < f.length; i++) f[i] = d[i * 4 + 3] / 255; boxBlur(f, W, Hh, 1, 1);
  const k = Math.min(maxW / tw, maxH / (px * 1.05));
  const shapes = toShapes(contours(f, W, Hh, .5), p => [(p[0] - W / 2) * k, (Hh / 2 - p[1]) * k], .9 * k, .12 * k * k);
  if (!shapes.length) return null;
  const g = new THREE.ExtrudeGeometry(shapes, {depth: .012, bevelEnabled: true, bevelThickness: .013, bevelSize: .007, bevelOffset: -.003, bevelSegments: 2, curveSegments: 1});
  if (textCache.size > 40) textCache.clear(); textCache.set(key, g); return g;
}

/* ---------- materials ---------- */
function biscuitTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#d9a868'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const r = rnd(1, 7); x.fillStyle = `rgba(${rnd() < .5 ? '120,70,30' : '255,226,170'},${rnd(.03, .1)})`; x.beginPath(); x.arc(rnd(256), rnd(256), r, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.8, .8);
  const b = document.createElement('canvas'); b.width = b.height = 256; const y = b.getContext('2d'); y.fillStyle = '#808080'; y.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const v = rnd() < .5 ? 40 : 215; y.fillStyle = `rgba(${v},${v},${v},${rnd(.1, .4)})`; y.beginPath(); y.arc(rnd(256), rnd(256), rnd(.6, 2.6), 0, 7); y.fill(); }
  const bt = new THREE.CanvasTexture(b); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(1.6, 1.6);
  return {map: t, bump: bt};
}
let BT = null;
const MAT = {
  top: () => new THREE.MeshStandardMaterial({map: (BT = BT || biscuitTex()).map, bumpMap: BT.bump, bumpScale: 1.4, roughness: .93, envMapIntensity: .6}),
  side: () => new THREE.MeshStandardMaterial({color: 0xb07a3f, bumpMap: (BT = BT || biscuitTex()).bump, bumpScale: 1.6, roughness: .95, envMapIntensity: .5}),
  icing: col => new THREE.MeshPhysicalMaterial({color: col, roughness: .34, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .55}),
  pipe: col => new THREE.MeshPhysicalMaterial({color: col, emissive: col, emissiveIntensity: .14, roughness: .36, clearcoat: .4, clearcoatRoughness: .35, envMapIntensity: .8}),
};
const beadGeo = new THREE.SphereGeometry(.036, 14, 10), jimGeo = new THREE.CapsuleGeometry(.0135, .05, 3, 8), pearlGeo = new THREE.SphereGeometry(.024, 12, 8);
const SPR = [0xf48aa5, 0xfff4e2, 0xb6cf8a, 0xf5d36a, 0x9fd3e6, 0xe9605f].map(c => new THREE.Color(c));
const ZB = .17, ZI = ZB + .05;

/* ---------- a cookie ---------- */
// design: {shape, digit, flood, pipe, text}; returns a Group with named layers and sprinkle helpers
function makeCookie(design, {detail = 1, sprinkles = 0} = {}) {
  const o = outline(design.shape, design.digit), g = new THREE.Group(); g.userData.o = o;
  const baseG = new THREE.ExtrudeGeometry(o.base, {depth: .13, bevelEnabled: true, bevelThickness: .04, bevelSize: .045, bevelOffset: -.045, bevelSegments: detail ? 5 : 2, curveSegments: 1}); baseG.translate(0, 0, .04);
  const base = new THREE.Mesh(baseG, [MAT.top(), MAT.side()]); base.name = 'base'; g.add(base);
  const iceG = new THREE.ExtrudeGeometry(o.ice, {depth: .02, bevelEnabled: true, bevelThickness: .03, bevelSize: .034, bevelOffset: -.03, bevelSegments: detail ? 6 : 3, curveSegments: 1}); iceG.translate(0, 0, ZB);
  const ice = new THREE.Mesh(iceG, MAT.icing(design.flood)); ice.name = 'ice'; g.add(ice);
  const pm = MAT.pipe(design.pipe);
  // bead border: equal steps along the inset contour
  const pts = []; o.bead.forEach(lp => { let acc = 0; const step = .083; for (let i = 0, n = lp.length; i < n; i++) { const a = lp[i], b = lp[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = step - acc; while (t <= d) { pts.push([a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d]); t += step; } acc = (acc + d) % step; } });
  const beads = new THREE.InstancedMesh(beadGeo, pm, Math.max(1, pts.length)); const m4 = new THREE.Matrix4();
  pts.forEach((p, i) => beads.setMatrixAt(i, m4.makeTranslation(p[0], p[1], ZI - .012))); beads.count = pts.length; beads.name = 'beads'; g.add(beads);
  const fit = {round: [1.3, .46], heart: [1.12, .4], star: [.74, .26], plaque: [1.55, .5], number: [0, 0]}[design.shape];
  const tg = fit[0] ? textGeo(design.text, fit[0], fit[1]) : null;
  if (tg) { const t = new THREE.Mesh(tg, pm); t.position.set(0, design.shape === 'heart' ? .12 : design.shape === 'star' ? -.04 : 0, ZI - .004); t.name = 'text'; g.add(t); }
  // sprinkles
  const jim = new THREE.InstancedMesh(jimGeo, new THREE.MeshPhysicalMaterial({roughness: .35, clearcoat: .5, clearcoatRoughness: .3}), 150), pearl = new THREE.InstancedMesh(pearlGeo, new THREE.MeshPhysicalMaterial({color: 0xfff6ea, roughness: .22, metalness: .35, clearcoat: 1, clearcoatRoughness: .12}), 40);
  jim.count = pearl.count = 0; jim.name = 'jim'; pearl.name = 'pearl'; jim.frustumCulled = pearl.frustumCulled = false; g.add(jim, pearl);
  const items = [], q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const place = it => { const fall = Math.max(0, it.t), z = ZI + (it.pearl ? .018 : .012) + fall * fall * 1.6; e.set(it.pearl ? 0 : Math.PI / 2 + fall * 3, 0, it.a + fall * 5); q.setFromEuler(e); m4.compose(v.set(it.x, it.y, z), q, one); (it.pearl ? pearl : jim).setMatrixAt(it.i, m4); };
  g.userData.count = 0;
  g.userData.drop = (x, y, n = 7, spread = .11, fall = 1) => { let added = 0;
    for (let k = 0; k < n; k++) { const px = x + rnd(-spread, spread), py = y + rnd(-spread, spread); if (!o.zone(px, py)) continue; const isP = rnd() < .22, mesh = isP ? pearl : jim; if (mesh.count >= (isP ? 40 : 150)) continue;
      const it = {x: px, y: py, a: rnd(6.3), pearl: isP, i: mesh.count++, t: fall ? rnd(.5, .9) : 0}; if (!isP) jim.setColorAt(it.i, SPR[Math.floor(rnd(SPR.length))]); items.push(it); place(it); added++; }
    jim.instanceMatrix.needsUpdate = pearl.instanceMatrix.needsUpdate = true; if (jim.instanceColor) jim.instanceColor.needsUpdate = true; g.userData.count += added; return added; };
  g.userData.scatter = (n, fall = 1) => { let tries = 0, got = 0; while (got < n && tries++ < n * 30) got += g.userData.drop(rnd(-1.2, 1.2), rnd(-1.2, 1.2), 1, 0, fall); return got; };
  g.userData.clear = () => { items.length = 0; jim.count = pearl.count = 0; g.userData.count = 0; };
  g.userData.tick = dt => { let any = false; for (const it of items) if (it.t > 0) { it.t = Math.max(0, it.t - dt * 1.6); place(it); any = true; } if (any) jim.instanceMatrix.needsUpdate = pearl.instanceMatrix.needsUpdate = true; return any; };
  if (sprinkles) g.userData.scatter(sprinkles, 0);
  return g;
}
function disposeCookie(g) { g.traverse(m => { if (m.isMesh && m.name !== 'text' && m.geometry !== beadGeo && m.geometry !== jimGeo && m.geometry !== pearlGeo) m.geometry.dispose(); }); }
const hex = s => new THREE.Color(s);
const norm = d => ({shape: d.shape, digit: d.digit, flood: hex(d.flood), pipe: hex(d.pipe), text: d.text});

/* ---------- 1. hero: three cookies in window light ---------- */
lazy(document.getElementById('hero3d'), async () => {
  const cv = document.getElementById('hero3d'); await loadFont();
  const {r, s, c} = stage(cv, {fov: 26, cam: [0, .1, 8.2]});
  const rig = new THREE.Group(), tilt = new THREE.Group(); s.add(rig); rig.add(tilt);
  const main = makeCookie({shape: 'plaque', flood: hex('#f2a3b7'), pipe: hex('#fff8ee'), text: 'Mabel'}, {sprinkles: 26}); main.scale.setScalar(1.0); main.position.z = 0; tilt.add(main);
  const star = makeCookie({shape: 'star', flood: hex('#c5d9a0'), pipe: hex('#fff8ee'), text: ''}, {sprinkles: 14}); star.scale.setScalar(.62); star.position.set(-.8, 1.38, -1.0); star.rotation.set(-.2, .35, .3); s.add(star);
  const heart = makeCookie({shape: 'heart', flood: hex('#f6dc8c'), pipe: hex('#c4365a'), text: 'xo'}, {sprinkles: 8}); heart.scale.setScalar(.7); heart.position.set(1.05, -1.4, -.8); heart.rotation.set(-.25, -.4, -.25); s.add(heart);
  const sh = shadowDisc(3.4, 1.0, .2); sh.position.set(.2, -2.25, -.4); sh.rotation.x = -1.2; s.add(sh); const all = new THREE.Group(); s.add(all); all.add(rig, star, heart, sh);
  const drag = dragRot(cv);
  const tags = [...document.querySelectorAll('.hero .tag')], anchors = {text: [.5, .02, ZI + .03], bead: [.9, -.42, ZI], edge: [1.0, .42, .1]}, v = new THREE.Vector3(), nrm = new THREE.Vector3();
  loop(cv, (dt, T) => {
    drag.step(dt); const wide = cv.clientWidth > 560; all.position.x = wide ? -.45 : 0; all.scale.setScalar(wide ? 1.12 : .98);
    rig.rotation.y = drag.rot + Math.sin(T * .55) * .22 + mouse.x * .25; tilt.rotation.x = -.22 + drag.tilt + Math.sin(T * .4) * .06 + mouse.y * .12; tilt.rotation.z = -.1 + Math.sin(T * .33) * .03;
    rig.position.y = Math.sin(T * .8) * .05;
    star.rotation.z = .3 + Math.sin(T * .5) * .12; star.position.y = 1.38 + Math.sin(T * .7 + 1) * .07; heart.rotation.z = -.25 + Math.sin(T * .45 + 2) * .12; heart.position.y = -1.4 + Math.sin(T * .6) * .07;
    r.render(s, c);
    const w = cv.clientWidth, h = cv.clientHeight; nrm.set(0, 0, 1).transformDirection(main.matrixWorld); const facing = sm(.25, .6, nrm.z);
    tags.forEach(t => { const a = anchors[t.dataset.a]; if (!a) return; v.set(...a); main.localToWorld(v); v.project(c); t.style.transform = `translate3d(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px,0)`; t.style.opacity = facing; });
  });
});

/* ---------- 2. configurator cookie + 3. dozen box ---------- */
let cfgApi = null;
lazy(document.getElementById('cfg3d'), async () => {
  const cv = document.getElementById('cfg3d'); await loadFont();
  const {r, s, c} = stage(cv, {fov: 26, cam: [0, 0, 6.6]});
  const rig = new THREE.Group(); s.add(rig); const sh = shadowDisc(3.4, 1, .2); sh.position.set(0, -1.72, -.3); sh.rotation.x = -1.25; s.add(sh);
  let cookie = null, cur = null, pop = 1, leave = 0;
  const build = d => { const keep = cookie && cur && cur.shape === d.shape && cur.digit === d.digit ? cookie.userData.count : 0; if (cookie) { rig.remove(cookie); disposeCookie(cookie); }
    cur = {...d}; cookie = makeCookie(norm(d)); cookie.scale.setScalar(cv.clientWidth < 560 ? .9 : 1.08); rig.add(cookie); if (keep) cookie.userData.scatter(keep, 0); report(); cv.dataset.dirty = 1; };
  const report = () => dispatchEvent(new CustomEvent('ss:sprinkles', {detail: {n: cookie ? cookie.userData.count : 0}}));
  const ray = new THREE.Raycaster(), p2 = new THREE.Vector2();
  const drag = dragRot(cv, e => { if (!cookie) return; const b = cv.getBoundingClientRect(); p2.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height * 2 - 1)); ray.setFromCamera(p2, c);
    const hit = ray.intersectObject(cookie.getObjectByName('ice'))[0]; if (!hit) return; const lp = cookie.worldToLocal(hit.point.clone()); if (cookie.userData.drop(lp.x, lp.y, 8, .12)) report(); cv.dataset.dirty = 1; });
  let pend = null; addEventListener('ss:config', e => { clearTimeout(pend); const d = e.detail; pend = setTimeout(() => { const shapeChange = !cur || cur.shape !== d.shape || cur.digit !== d.digit; build(d); if (shapeChange) pop = 0; }, cur && cur.text !== e.detail.text ? 130 : 0); });
  addEventListener('ss:scatter', () => { if (cookie && cookie.userData.scatter(22)) report(); cv.dataset.dirty = 1; });
  addEventListener('ss:clear', () => { if (cookie) { cookie.userData.clear(); report(); cv.dataset.dirty = 1; } });
  addEventListener('ss:add', () => { leave = 1; cv.dataset.dirty = 1; });
  build(window.__ssCfg || {shape: 'plaque', flood: '#f2a3b7', pipe: '#fff8ee', text: 'Happy 30th'}); cookie.userData.scatter(18, 0); report();
  cfgApi = {get: () => cur};
  loop(cv, (dt, T) => {
    drag.step(dt); if (cookie.userData.tick(dt)) cv.dataset.dirty = 1;
    if (leave > 0) { leave = Math.max(0, leave - dt * 2.6); if (leave === 0) pop = 0; cv.dataset.dirty = 1; }
    if (pop < 1) { pop = Math.min(1, pop + dt * 2.4); cv.dataset.dirty = 1; }
    const lv = leave > 0 ? 1 - leave : 0, e = 1 - Math.pow(1 - pop, 3);
    rig.scale.setScalar((.6 + .4 * e) * (1 - lv * .75)); rig.position.y = -lv * lv * 2.6; rig.rotation.x = -.16 + drag.tilt + lv * 1.1 + mouse.y * .08;
    rig.rotation.y = drag.rot + Math.sin(T * .5) * .22 + mouse.x * .12; rig.rotation.z = Math.sin(T * .37) * .03;
    r.render(s, c);
  });
});
lazy(document.getElementById('box3d'), async () => {
  const cv = document.getElementById('box3d'); await loadFont();
  const {r, s, c} = stage(cv, {fov: 26, cam: [0, 7.4, 6.2], look: [0, -.1, .15]});
  const box = new THREE.Group(); s.add(box);
  const card = new THREE.MeshStandardMaterial({color: 0xfffaf1, roughness: .9}), inner = new THREE.MeshStandardMaterial({color: 0xf7e6d3, roughness: .95}), tissue = new THREE.MeshStandardMaterial({color: 0xf6b9c6, roughness: 1});
  const BW = 5.3, BD = 3.9, WH = .52, TH = .05, add = (g, m, x, y, z) => { const me = new THREE.Mesh(g, m); me.position.set(x, y, z); box.add(me); return me; };
  add(new THREE.BoxGeometry(BW, TH, BD), inner, 0, -TH / 2, 0); add(new THREE.BoxGeometry(BW - .12, .012, BD - .12), tissue, 0, .008, 0);
  add(new THREE.BoxGeometry(BW + TH * 2, WH, TH), card, 0, WH / 2 - TH, -BD / 2 - TH / 2); add(new THREE.BoxGeometry(BW + TH * 2, WH, TH), card, 0, WH / 2 - TH, BD / 2 + TH / 2);
  add(new THREE.BoxGeometry(TH, WH, BD), card, -BW / 2 - TH / 2, WH / 2 - TH, 0); add(new THREE.BoxGeometry(TH, WH, BD), card, BW / 2 + TH / 2, WH / 2 - TH, 0);
  const lid = add(new THREE.BoxGeometry(BW + TH * 2, TH, BD + TH), card, 0, BD / 2 * Math.sin(1.25) + WH - .3, -BD / 2 - TH - BD / 2 * Math.cos(1.25) - .02); lid.rotation.x = 1.25;
  const rib = new THREE.MeshPhysicalMaterial({color: 0xc4365a, roughness: .45, sheen: 1, sheenColor: 0xffb3c4}); const rb = add(new THREE.BoxGeometry(.34, TH + .012, BD + TH + .01), rib, 0, lid.position.y, lid.position.z); rb.rotation.x = 1.25;
  const sh = shadowDisc(8.4, 6.4, .26); sh.rotation.x = -Math.PI / 2; sh.position.y = -TH - .01; box.add(sh);
  const slots = Array.from({length: 12}, (_, i) => ({x: (i % 4 - 1.5) * 1.27, z: (Math.floor(i / 4) - 1) * 1.22, key: '', g: null, t: 0, yaw: 0}));
  const sync = items => { slots.forEach((sl, i) => { const d = items[i], key = d ? [d.shape, d.digit, d.flood, d.pipe, d.text, d.spr].join('|') : ''; if (key === sl.key) return;
    if (sl.g) { box.remove(sl.g); disposeCookie(sl.g); sl.g = null; } sl.key = key; if (!d) return;
    const g = makeCookie(norm(d), {detail: 0, sprinkles: Math.min(14, d.spr || 0)}); const wide = d.shape === 'plaque' ? .52 : d.shape === 'number' ? .6 : .6; g.scale.setScalar(wide); g.rotation.x = -Math.PI / 2; sl.yaw = rnd(-.12, .12); sl.g = g; sl.t = d.fresh ? 1 : 0; box.add(g); }); cv.dataset.dirty = 1; };
  addEventListener('ss:box', e => sync(e.detail.items)); sync(window.__ssBox || []);
  loop(cv, (dt, T) => {
    for (const sl of slots) if (sl.g) { if (sl.t > 0) { sl.t = Math.max(0, sl.t - dt * 1.5); cv.dataset.dirty = 1; } const k = sl.t, drop = k * k * 3.2, squash = k < .12 ? Math.sin(k / .12 * Math.PI) * .05 : 0;
      sl.g.position.set(sl.x, .03 + drop, sl.z); sl.g.rotation.z = sl.yaw + k * 1.4; sl.g.scale.z = (sl.g.scale.x) * (1 - squash * 3); }
    box.rotation.y = Math.sin(T * .3) * .05 + mouse.x * .1; r.render(s, c);
  });
});

/* ---------- 4. from sketch to ribbon: layers land as you scroll ---------- */
lazy(document.getElementById('make3d'), async () => {
  const cv = document.getElementById('make3d'); await loadFont();
  const {r, s, c} = stage(cv, {fov: 26, cam: [0, .2, 7.6], exposure: 1.08});
  const rig = new THREE.Group(); s.add(rig);
  const ck = makeCookie({shape: 'heart', flood: hex('#f2a3b7'), pipe: hex('#fff8ee'), text: 'Ivy'}); ck.scale.setScalar(1.5); rig.add(ck); ck.userData.scatter(34, 0);
  const L3 = n => ck.getObjectByName(n), ice = L3('ice'), beads = L3('beads'), text = L3('text'), jim = L3('jim'), pearl = L3('pearl');
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(L3('base').geometry, 40), new THREE.LineBasicMaterial({color: 0xf6dc8c, transparent: true, opacity: 0})); ck.add(edge);
  [ice, text].forEach(m => { if (m) { m.material = m.material.clone(); m.material.transparent = true; } }); beads.material = text ? text.material : beads.material.clone(); beads.material.transparent = true;
  let p = 0;
  loop(cv, (dt, T) => {
    const target = reduce ? 1 : (window.__ssMake || 0); p += (target - p) * Math.min(1, dt * 6); if (Math.abs(target - p) > .001) cv.dataset.dirty = 1;
    const a = 1 - sm(.12, .42, p), b = 1 - sm(.4, .68, p), d = 1 - sm(.62, .9, p);
    ice.position.z = a * 1.5; ice.material.opacity = 1 - a * .9; ice.visible = a < .98;
    beads.position.z = b * 2.1; if (text) { text.position.z = ZI - .004 + b * 2.4; text.visible = b < .98; } beads.material.opacity = 1 - b * .9; beads.visible = b < .98;
    jim.position.z = pearl.position.z = d * 2.6; jim.visible = pearl.visible = d < .97;
    edge.material.opacity = (1 - sm(.05, .3, p)) * .9;
    rig.rotation.x = -1.02 + sm(.55, 1, p) * .78 + mouse.y * .06; rig.rotation.z = -.5 + p * .5; rig.rotation.y = Math.sin(T * .4) * .08 + mouse.x * .1; rig.position.y = -.5 + sm(.5, 1, p) * .4;
    r.render(s, c);
  });
});

// still-frame capture for the fallback images (used while building the site)
