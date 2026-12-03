// Long Table Grazing Co.: real-time 3D still life (hero board, table sizer, on-site build).
// Engineering pattern shared with the other demos: stage() = lit transparent renderer, lazy() = init near
// the viewport, loop() = pause off-screen, dragRot() = inertia drag. Food is built from primitives and
// canvas textures; every item is a short list of {g: geometry, m: material} parts so the same kit can be
// drawn as plain meshes (hero) or as InstancedMesh batches (the long table).
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PI = Math.PI, TAU = PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const V2 = (x, y) => new THREE.Vector2(x, y);
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});

/* ---------- shared helpers ---------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
// A painter's room: dark warm walls and one tall north window on the left.
function stillLifeEnv(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: 0x30221c, side: THREE.BackSide})));
  const box = (w, h, pos, k, tint = 0xfff0dc) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box(9, 13, [-12, 6, 5], 11); box(12, 6, [-2, 13, 3], 3.2, 0xffe8cc); box(8, 8, [12, 2, 2], .9, 0xffd9b0); box(14, 8, [0, 3, 14], 1.1);
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .04).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 30, cam = [0, 4, 6], look = [0, 0, 0], exposure = 1.05, env = .5, shadow = 4} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(); s.environment = stillLifeEnv(r); s.environmentIntensity = env;
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 200); c.position.set(...cam); c.lookAt(...look);
  s.add(new THREE.HemisphereLight(0xfff1dc, 0x3a2420, .16));
  const key = new THREE.DirectionalLight(0xffe9cc, 3.1); key.position.set(-6, 4.4, 2.6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: .5, far: 40});
  key.shadow.radius = 7; key.shadow.bias = -.0003; key.shadow.normalBias = .005; s.add(key);
  const rim = new THREE.DirectionalLight(0xffc89a, .55); rim.position.set(5, 3, -5); s.add(rim);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, key, look: new THREE.Vector3(...look)};
}
function lazy(el, init) {
  if (!el) return;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); try { init(); el.closest('.stage3d')?.classList.add('live'); } catch (err) { console.warn('3D unavailable', err); } } }, {rootMargin: '500px'});
  io.observe(el);
}
function loop(el, fn) {
  let vis = true, last = performance.now(), T = 0;
  new IntersectionObserver(es => vis = es[0].isIntersecting, {rootMargin: '120px'}).observe(el);
  (function f(now) { requestAnimationFrame(f); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!vis || document.hidden) return; T += dt; fn(dt, T); })(last);
}
function dragRot(el, max = 0) {
  const st = {v: 0, rot: 0, down: false, lx: 0};
  el.addEventListener('pointerdown', e => { st.down = true; st.lx = e.clientX; el.classList.add('grabbing'); });
  addEventListener('pointerup', () => { st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx; st.lx = e.clientX; st.v = dx * .008; st.rot += st.v; if (max) st.rot = clamp(st.rot, -max, max); });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.05; if (e.key === 'ArrowRight') st.v = .05; });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.04, dt); if (max) st.rot = clamp(st.rot, -max, max); } };
  return st;
}

/* ---------- geometry toolkit ---------- */
const lathe = (pts, seg = 48, p0 = 0, pl = TAU) => new THREE.LatheGeometry(pts, seg, p0, pl);
// cylinder cross-section with rounded edges, from the axis at the bottom to the axis at the top
function prof(r, h, b) {
  const p = [V2(0, 0)], n = 6;
  for (let i = 0; i <= n; i++) { const a = -PI / 2 + i / n * PI / 2; p.push(V2(r - b + Math.cos(a) * b, b + Math.sin(a) * b)); }
  for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; p.push(V2(r - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); }
  p.push(V2(0, h)); return p;
}
// flat cut face of a lathed solid at angle phi
function face(pts, phi) { const s = new THREE.Shape(pts.map(p => p.clone())); const g = new THREE.ShapeGeometry(s); g.rotateY(phi - PI / 2); return g; }
const X = (g, {p, r, s} = {}) => { if (s) Array.isArray(s) ? g.scale(...s) : g.scale(s, s, s); if (r) { g.rotateX(r[0]); g.rotateZ(r[2]); g.rotateY(r[1]); } if (p) g.translate(...p); return g; };
const M = list => { const g = mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g)); list.forEach(x => x.dispose()); return g; };
function tint(g, hex) { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }

/* ---------- the kit: textures, materials, food ---------- */
let KIT = null;
function kit() {
  if (KIT) return KIT;
  const speck = (x, w, h, n, cols, r0, r1) => { for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, r0 + Math.random() * (r1 - r0), 0, TAU); x.fill(); } };
  const woodDraw = (base, dark) => (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, base[0]); g.addColorStop(.5, base[1]); g.addColorStop(1, base[0]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) { const y0 = Math.random() * h, amp = 3 + Math.random() * 12, f = .002 + Math.random() * .006, ph = Math.random() * 9;
      x.strokeStyle = `rgba(${dark},${.05 + Math.random() * .2})`; x.lineWidth = .6 + Math.random() * 2.6; x.beginPath();
      for (let px = 0; px <= w; px += 16) { const y = y0 + Math.sin(px * f + ph) * amp + Math.sin(px * f * 3.1 + ph) * amp * .25; px ? x.lineTo(px, y) : x.moveTo(px, y); } x.stroke(); }
    for (let k = 0; k < 3; k++) { const cx = Math.random() * w, cy = Math.random() * h; for (let r = 4; r < 34; r += 5) { x.strokeStyle = `rgba(${dark},.16)`; x.lineWidth = 1.4; x.beginPath(); x.ellipse(cx, cy, r * 2.2, r, 0, 0, TAU); x.stroke(); } }
  };
  const tx = {
    oak: canvasTex(1024, 1024, woodDraw(['#a9774a', '#8f5f38'], '58,28,10')),
    walnut: canvasTex(1024, 512, woodDraw(['#5a3a2a', '#462b1f'], '20,8,4'), [1, 1]),
    noise: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); speck(x, w, h, 2600, ['rgba(255,255,255,.28)', 'rgba(0,0,0,.25)'], .6, 2.4); }, [3, 2]),
    rind: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#f5f0e3'; x.fillRect(0, 0, w, h); speck(x, w, h, 500, ['rgba(214,196,160,.22)', 'rgba(255,255,255,.5)', 'rgba(190,170,130,.12)'], 2, 9); }, [3, 1]),
    blue: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#efe6cb'; x.fillRect(0, 0, w, h); speck(x, w, h, 150, ['rgba(74,104,110,.55)', 'rgba(52,84,96,.5)', 'rgba(104,126,116,.45)'], 2, 7);
      x.lineCap = 'round'; for (let i = 0; i < 46; i++) { x.strokeStyle = `rgba(58,90,100,${.3 + Math.random() * .4})`; x.lineWidth = 1.5 + Math.random() * 3.5; x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (Math.random() - .5) * 46; py += (Math.random() - .5) * 46; x.lineTo(px, py); } x.stroke(); } }, [2.4, 2.4]),
    salami: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#5a1d1d'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#9b2f2c'); g.addColorStop(.9, '#8a2828'); g.addColorStop(1, '#e9dccb'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 127, 0, TAU); x.fill();
      for (let i = 0; i < 230; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 114; x.fillStyle = `rgba(244,226,214,${.55 + Math.random() * .4})`; x.beginPath(); x.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2 + Math.random() * 5, 1.5 + Math.random() * 3, Math.random() * 3, 0, TAU); x.fill(); } }),
    pros: canvasTex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a63f47'); g.addColorStop(.55, '#c05a5e'); g.addColorStop(.86, '#d98a86'); g.addColorStop(1, '#f3e1d2'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(246,228,214,${.25 + Math.random() * .4})`; x.lineWidth = 1 + Math.random() * 4; x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); x.bezierCurveTo(w * .3, y + 22 * (Math.random() - .5), w * .6, y + 22 * (Math.random() - .5), w, y + 10 * (Math.random() - .5)); x.stroke(); } }, [2, 1]),
    cuke: canvasTex(128, 128, (x) => { x.fillStyle = '#2f5a2c'; x.fillRect(0, 0, 128, 128); const g = x.createRadialGradient(64, 64, 6, 64, 64, 60); g.addColorStop(0, '#dfeab8'); g.addColorStop(.8, '#cfe0a0'); g.addColorStop(1, '#7fa457'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 59, 0, TAU); x.fill(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; x.fillStyle = 'rgba(240,244,214,.9)'; x.beginPath(); x.ellipse(64 + Math.cos(a) * 26, 64 + Math.sin(a) * 26, 6, 3, a, 0, TAU); x.fill(); } }),
    cracker: canvasTex(128, 128, (x) => { x.fillStyle = '#b98a4e'; x.fillRect(0, 0, 128, 128); const g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, '#ecd29c'); g.addColorStop(.75, '#dfbd80'); g.addColorStop(1, '#b17f43'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 63, 0, TAU); x.fill();
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { x.fillStyle = 'rgba(120,80,36,.55)'; x.beginPath(); x.arc(36 + i * 28, 36 + j * 28, 2.6, 0, TAU); x.fill(); } speck(x, 128, 128, 60, ['rgba(150,104,52,.25)'], 1, 4); }),
    fig: canvasTex(256, 256, (x) => { x.fillStyle = '#ead9b6'; x.fillRect(0, 0, 256, 256); const g = x.createRadialGradient(128, 150, 6, 128, 140, 118); g.addColorStop(0, '#7d1b34'); g.addColorStop(.45, '#b23a52'); g.addColorStop(.72, '#d98a86'); g.addColorStop(.9, '#efd9b8'); g.addColorStop(1, '#ead9b6'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 190; i++) { const a = Math.random() * TAU, r = 14 + Math.random() * 66; x.fillStyle = `rgba(238,206,140,${.5 + Math.random() * .4})`; x.beginPath(); x.ellipse(128 + Math.cos(a) * r * .8, 148 + Math.sin(a) * r, 2.4, 1.3, a, 0, TAU); x.fill(); } }),
    linen: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(255,255,255,${.05 + Math.random() * .12})`; x.fillRect(i, 0, 1, h); x.fillStyle = `rgba(0,0,0,${.04 + Math.random() * .1})`; x.fillRect(0, i, w, 1); } }, [10, 4]),
  };
  const P = o => new THREE.MeshPhysicalMaterial(o), S = o => new THREE.MeshStandardMaterial(o);
  const m = {
    oak: S({map: tx.oak, roughness: .56}), oakEdge: S({color: 0x7b5030, roughness: .6}), walnut: S({map: tx.walnut, roughness: .5}),
    smallWood: S({color: 0x9a6a40, roughness: .62}), darkWood: S({color: 0x3f2a20, roughness: .5}),
    rind: S({map: tx.rind, bumpMap: tx.noise, bumpScale: 1.2, roughness: .94}),
    brie: P({color: 0xf2deaa, roughness: .36, sheen: .6, sheenColor: 0xfff3cf, clearcoat: .18, clearcoatRoughness: .5, side: THREE.DoubleSide}),
    blue: S({map: tx.blue, roughness: .7, side: THREE.DoubleSide}),
    wax: P({color: 0x7c1c1b, roughness: .34, clearcoat: .5, clearcoatRoughness: .3}),
    hard: S({color: 0xe4be62, roughness: .62, side: THREE.DoubleSide}),
    pros: P({map: tx.pros, roughness: .42, sheen: .5, sheenColor: 0xffd5cc, clearcoat: .22, clearcoatRoughness: .5, side: THREE.DoubleSide}),
    prosH: P({map: tx.pros, color: 0x9a5a4c, roughness: .46, sheen: .4, clearcoat: .18, side: THREE.DoubleSide}),
    salami: S({map: tx.salami, roughness: .55}), salamiH: S({map: tx.salami, color: 0xa87060, roughness: .55}),
    cuke: S({map: tx.cuke, roughness: .5}),
    cracker: S({map: tx.cracker, roughness: .86}), crisp: S({map: tx.cracker, color: 0x9a7650, roughness: .9}),
    grapeP: P({color: 0x34173d, roughness: .3, clearcoat: .55, clearcoatRoughness: .35, sheen: 1, sheenColor: 0x9088c8, sheenRoughness: .45}),
    grapeG: P({color: 0xa8b04c, roughness: .3, clearcoat: .5, clearcoatRoughness: .3, sheen: .7, sheenColor: 0xeef2b8, sheenRoughness: .5}),
    stem: S({color: 0x6b4a2b, roughness: .8}),
    figSkin: P({color: 0x3b1c3c, roughness: .5, sheen: 1, sheenColor: 0x8a74b4, sheenRoughness: .5}),
    figIn: P({map: tx.fig, roughness: .42, clearcoat: .35, clearcoatRoughness: .4, side: THREE.DoubleSide}),
    pot: P({color: 0x4c4649, roughness: .5, clearcoat: .5, clearcoatRoughness: .35, side: THREE.DoubleSide}),
    honey: P({color: 0xe2951e, roughness: .05, clearcoat: 1, clearcoatRoughness: .05, emissive: 0x7a3d00, emissiveIntensity: .55}),
    herb: S({color: 0x5a6a3a, roughness: .8}), petal: S({vertexColors: true, roughness: .7}),
    almond: S({color: 0x9b5f34, roughness: .7}), apricot: P({color: 0xe4882b, roughness: .5, sheen: .8, sheenColor: 0xffc27a}),
    olive: P({color: 0x6c772c, roughness: .25, clearcoat: .7}), hummus: S({color: 0xe3ca92, roughness: .8}), oil: P({color: 0xc9a22a, roughness: .06, clearcoat: 1}),
    linen: S({color: 0xf0e7d3, bumpMap: tx.linen, bumpScale: .6, roughness: .96}), sage: S({color: 0xb9c2a0, bumpMap: tx.linen, bumpScale: .6, roughness: .96}),
    steel: S({color: 0xd9d6d0, metalness: 1, roughness: .22}),
  };

  const wedge = (R, H, b, a0, len, matOut, matIn, seg = 24) => { const p = prof(R, H, b); return [{g: lathe(p, seg, a0, len), m: matOut}, {g: M([face(p, a0), face(p, a0 + len)]), m: matIn}]; };
  const bowl = (r, h) => lathe([V2(0, 0), V2(r * .6, 0), V2(r * .92, h * .45), V2(r, h), V2(r * .93, h), V2(r * .86, h * .5), V2(r * .55, h * .16), V2(0, h * .14)], 36);
  const food = {
    brie() { const p = prof(.5, .2, .07), a0 = .4, len = .95; return [{g: lathe(p, 60, a0 + len, TAU - len), m: m.rind}, {g: M([face(p, a0 + len), face(p, a0 + TAU)]), m: m.brie}]; },
    brieSlice() { const p = prof(.5, .2, .07), len = .8; const a = lathe(p, 12, 0, len), b = M([face(p, 0), face(p, len)]); [a, b].forEach(g => X(g, {p: [-.06, 0, -.26]})); return [{g: a, m: m.rind}, {g: b, m: m.brie}]; },
    blue() { const p = prof(.62, .24, .025), len = .82; return [{g: M([lathe(p, 18, 0, len), face(p, 0), face(p, len)].map(g => X(g, {p: [-.22, 0, -.3]}))), m: m.blue}]; },
    hard() { const R = .7, H = .25, len = .62, rect = [V2(0, 0), V2(R, 0), V2(R, H), V2(0, H)];
      const top = new THREE.CircleGeometry(R, 20, -PI / 2, len); top.rotateX(-PI / 2); top.translate(0, H, 0);
      const shards = []; for (let i = 0; i < 5; i++) shards.push(X(new THREE.DodecahedronGeometry(.055 + rnd() * .03, 0), {s: [1, .7, 1.2], r: [rnd() * 3, rnd() * 3, 0], p: [.34 + rnd() * .3, .04, .52 + rnd() * .22]}));
      const body = M([top, face(rect, 0), face(rect, len), ...shards]), wax = lathe([V2(R + .004, 0), V2(R + .004, H + .004), V2(R - .03, H + .004)], 20, 0, len);
      return [{g: X(body, {p: [-.24, 0, -.34]}), m: m.hard}, {g: X(wax, {p: [-.24, 0, -.34]}), m: m.wax}]; },
    rose(mat = m.pros) { const gs = [];
      for (let c = 0; c < 3; c++) { const cx = [0, .27, .1][c], cz = [0, .08, .27][c], sc = [1, .86, .78][c];
        for (let k = 0; k < 5; k++) { const ri = .018 + .02 * k, ro = .05 + .042 * k, h = .2 - .024 * k, pts = [];
          for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(V2(ri + (ro - ri) * Math.pow(t, .7), h * t * (1.12 - .22 * t))); }
          const g = lathe(pts, 30, k * 1.3 + c, TAU * .88), a = g.attributes.position;
          for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), an = Math.atan2(x, z), t = y / h, f = 1 + .13 * Math.sin(an * 3 + k * 2) * t; a.setXYZ(i, x * f, y + .022 * Math.sin(an * 4 + k) * t, z * f); }
          g.computeVertexNormals(); gs.push(X(g, {s: sc, p: [cx, 0, cz]})); } }
      return [{g: X(M(gs), {p: [-.12, 0, -.1]}), m: mat}]; },
    fan(mat = m.salami) { const gs = []; for (let i = 0; i < 8; i++) gs.push(X(new THREE.CylinderGeometry(.15, .15, .014, 28), {r: [0, 0, -.3], p: [-.38 + i * .11, .05, Math.sin(i * .5) * .04]})); return [{g: M(gs), m: mat}]; },
    grapes(mat = m.grapeP) { const pts = [], gs = [];
      for (let k = 0; k < 900 && pts.length < 38; k++) { const z = rnd() * .78, w = .25 * Math.pow(1 - z / .8, .6) + .05, p = new THREE.Vector3((rnd() * 2 - 1) * w, .062 + rnd() * w * .9, z - .34); if (pts.every(q => q.distanceTo(p) > .108)) pts.push(p); }
      pts.forEach(p => gs.push(X(new THREE.SphereGeometry(.064, 14, 10), {s: [1, 1, 1.13], r: [rnd(), rnd() * 3, rnd()], p: [p.x, p.y, p.z]})));
      const st = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.02, .16, -.52), new THREE.Vector3(0, .15, -.3), new THREE.Vector3(.01, .12, .1)]), 10, .012, 6);
      return [{g: M(gs), m: mat}, {g: st, m: m.stem}]; },
    fig() { const skins = [], faces = [];
      [[-.14, 0, 0, .3], [.17, 0, .1, 2.1]].forEach(([px, , pz, ry]) => { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(V2(.145 * Math.sin(PI * Math.pow(t, .78)) * (1 - .42 * t * t) + .002, t * .3)); }
        const sk = lathe(pts, 18, 0, PI), sh = new THREE.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p.x, p.y) : sh.moveTo(p.x, p.y)); for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(-pts[i].x, pts[i].y);
        const fc = new THREE.ShapeGeometry(sh), uv = fc.attributes.uv, pos = fc.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / .3 + .5, pos.getY(i) / .3);
        fc.rotateY(PI / 2); [sk, fc].forEach(g => { g.rotateZ(-PI / 2); g.translate(-.15, .143, 0); g.rotateY(ry); g.translate(px, 0, pz); }); skins.push(sk); faces.push(fc); });
      return [{g: M(skins), m: m.figSkin}, {g: M(faces), m: m.figIn}]; },
    crackers(mat = m.cracker) { const gs = []; for (let i = 0; i < 8; i++) gs.push(X(new THREE.CylinderGeometry(.165, .165, .014, 24), {r: [0, 0, -.28], p: [-.4 + i * .115, .052, Math.cos(i * .45) * .05]})); return [{g: M(gs), m: mat}]; },
    honey() { const pot = lathe([V2(0, 0), V2(.19, 0), V2(.226, .03), V2(.236, .19), V2(.226, .215), V2(.208, .2), V2(.205, .15), V2(0, .15)], 40);
      const hn = new THREE.CircleGeometry(.206, 40); hn.rotateX(-PI / 2); hn.translate(0, .168, 0);
      const d = [new THREE.CylinderGeometry(.03, .03, .13, 12)]; for (let i = 0; i < 5; i++) d.push(X(new THREE.CylinderGeometry(.052 - Math.abs(i - 2) * .006, .052 - Math.abs(i - 2) * .006, .014, 20), {p: [0, -.048 + i * .024, 0]})); d.push(X(new THREE.CylinderGeometry(.012, .015, .52, 10), {p: [0, .32, 0]}));
      return [{g: pot, m: m.pot}, {g: hn, m: m.honey}, {g: X(M(d), {r: [0, .5, -.78], p: [-.03, .22, 0]}), m: m.smallWood}]; },
    rosemary() { const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(-.42, .02, 0), new THREE.Vector3(-.12, .05, .04), new THREE.Vector3(.18, .035, -.03), new THREE.Vector3(.44, .06, .01)]), gs = [new THREE.TubeGeometry(cv, 20, .009, 5)], up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
      for (let i = 1; i < 26; i++) { const t = i / 26, p = cv.getPoint(t), tan = cv.getTangent(t), n1 = new THREE.Vector3().crossVectors(tan, up).normalize(), n2 = new THREE.Vector3().crossVectors(tan, n1);
        for (let j = 0; j < 3; j++) { const a = i * 2.4 + j * 2.09, dir = tan.clone().multiplyScalar(.55).addScaledVector(n1, Math.cos(a) * .85).addScaledVector(n2, Math.sin(a) * .85); if (dir.y < -.2) dir.y *= -.6; dir.normalize();
          const len = .12 * (1 - t * .45), g = new THREE.ConeGeometry(.011, len, 4); g.scale(1, 1, .5); g.translate(0, len / 2, 0); g.applyQuaternion(q.setFromUnitVectors(up, dir)); g.translate(p.x, p.y, p.z); gs.push(g); } }
      return [{g: M(gs), m: m.herb}]; },
    flower(col = 0x6f4aa8) { const gs = []; const petal = (r, sy, sz, off, tilt, ang, c) => { const g = new THREE.SphereGeometry(r, 10, 6); g.scale(1, sy, sz); g.translate(off, 0, 0); g.rotateZ(tilt); g.rotateY(ang); return tint(g, c); };
      for (let k = 0; k < 5; k++) gs.push(petal(.07, .13, .64, .072, .28, k * TAU / 5, col));
      for (let k = 0; k < 5; k++) gs.push(petal(.045, .16, .6, .04, .5, k * TAU / 5 + .6, new THREE.Color(col).offsetHSL(0, 0, .12).getHex()));
      gs.push(tint(X(new THREE.SphereGeometry(.024, 8, 6), {p: [0, .02, 0]}), 0xf0c23a)); return [{g: X(M(gs), {p: [0, .025, 0]}), m: m.petal}]; },
    almonds() { const gs = []; for (let i = 0; i < 10; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * .2; gs.push(X(new THREE.SphereGeometry(.04, 10, 8), {s: [1, .55, 1.7], r: [0, rnd() * 6, rnd() * .3], p: [Math.cos(a) * r, .024 + (i % 3 === 0 ? .03 : 0), Math.sin(a) * r]})); } return [{g: M(gs), m: m.almond}]; },
    apricots() { const gs = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rnd(), r = i ? .13 : 0; gs.push(X(new THREE.SphereGeometry(.075, 14, 10), {s: [1, .46, 1], r: [rnd() * .3, 0, rnd() * .3], p: [Math.cos(a) * r, .036 + (i ? 0 : .05), Math.sin(a) * r]})); } return [{g: M(gs), m: m.apricot}]; },
    olives() { const gs = []; for (let i = 0; i < 10; i++) { const a = i / 7 * TAU, r = i < 7 ? .11 : .03; gs.push(X(new THREE.SphereGeometry(.05, 12, 10), {s: [1, 1, 1.25], r: [rnd(), rnd() * 6, 0], p: [Math.cos(a) * r, i < 7 ? .09 : .14, Math.sin(a) * r]})); } return [{g: bowl(.22, .13), m: m.smallWood}, {g: M(gs), m: m.olive}]; },
    hummus() { const pts = []; for (let i = 0; i <= 16; i++) { const r = i / 16 * .19; pts.push(V2(r, .1 + .012 * Math.sin(r * 70))); } const oil = new THREE.CircleGeometry(.05, 20); oil.rotateX(-PI / 2); oil.translate(.02, .114, .03);
      return [{g: bowl(.22, .13), m: m.pot}, {g: lathe(pts, 36), m: m.hummus}, {g: oil, m: m.oil}]; },
    riser() { return [{g: lathe([V2(0, 0), V2(.2, 0), V2(.2, .025), V2(.06, .05), V2(.05, .27), V2(.4, .29), V2(.42, .3), V2(.42, .33), V2(0, .33)], 44), m: m.smallWood}]; },
  };
  // variants used by the dietary switches
  food.roseH = () => food.rose(m.prosH); food.fanH = () => food.fan(m.salamiH); food.cuke = () => food.fan(m.cuke); food.crisps = () => food.crackers(m.crisp);
  food.grapesG = () => food.grapes(m.grapeG); food.flowerO = () => food.flower(0xe8842a); food.flowerW = () => food.flower(0xf2ead8);
  food.brieUp = () => food.brie().map(p => ({g: X(p.g, {s: .8, p: [0, .33, 0]}), m: p.m}));
  return KIT = {tx, m, food};
}
const meshes = (parts, parent, t = {}) => { const g = new THREE.Group(); parts.forEach(p => { const me = new THREE.Mesh(p.g, p.m); me.castShadow = me.receiveShadow = true; g.add(me); }); if (t.p) g.position.set(...t.p); if (t.ry) g.rotation.y = t.ry; if (t.s) g.scale.setScalar(t.s); parent.add(g); return g; };

/* ---------- 1. hero: the round board ---------- */
lazy(document.getElementById('hero3d'), () => {
  const cv = document.getElementById('hero3d'), {r, s, c} = stage(cv, {fov: 28, cam: [0, 4.9, 5.9], look: [.1, 0, .1], shadow: 3.4});
  (window.__lt3d = window.__lt3d || {}).hero = () => { r.render(s, c); return cv.toDataURL('image/png'); };
  const {m, food: F} = kit(), board = new THREE.Group(); s.add(board);
  const top = new THREE.Mesh(new THREE.CircleGeometry(1.68, 96).rotateX(-PI / 2).translate(0, .1, 0), m.oak); top.receiveShadow = true; board.add(top);
  const side = new THREE.Mesh(lathe([V2(0, 0), V2(1.64, 0), V2(1.7, .035), V2(1.7, .08), V2(1.68, .1)], 96), m.oakEdge); side.castShadow = true; board.add(side);
  const on = new THREE.Group(); on.position.y = .1; board.add(on);
  seed = 11;
  meshes(F.brie(), on, {p: [-.58, 0, -.5], ry: .5}); meshes(F.brieSlice(), on, {p: [-.2, 0, -.12], ry: 1.75});
  meshes(F.blue(), on, {p: [.78, 0, -.62], ry: 2.5}); meshes(F.hard(), on, {p: [.86, 0, .42], ry: -1.3});
  meshes(F.rose(), on, {p: [-.52, 0, .5]}); meshes(F.rose(), on, {p: [-.02, 0, .62], ry: 2, s: .92});
  meshes(F.fan(), on, {p: [-1.12, 0, .05], ry: 1.35});
  meshes(F.grapes(), on, {p: [.12, 0, -1.12], ry: 1.25}); meshes(F.grapesG(), on, {p: [-1.02, 0, -.98], ry: -.5, s: .9});
  meshes(F.fig(), on, {p: [.28, 0, .08], ry: .4}); meshes(F.fig(), on, {p: [1.22, 0, -.1], ry: 2.2, s: .92});
  meshes(F.crackers(), on, {p: [-.25, 0, 1.22], ry: .12}); meshes(F.crackers(), on, {p: [.62, 0, 1.08], ry: -.5, s: .9});
  meshes(F.honey(), on, {p: [.16, 0, -.42]});
  meshes(F.rosemary(), on, {p: [-.72, 0, 1.02], ry: -.5}); meshes(F.rosemary(), on, {p: [1.1, 0, -1.02], ry: 2.3, s: .9}); meshes(F.rosemary(), on, {p: [-1.3, 0, -.45], ry: 1.3, s: .8});
  meshes(F.flower(), on, {p: [-.92, 0, .72]}); meshes(F.flowerO(), on, {p: [.46, 0, .72], s: 1.1}); meshes(F.flower(), on, {p: [1.36, 0, .36], s: .9}); meshes(F.flowerW(), on, {p: [.62, 0, -1.2]}); meshes(F.flowerO(), on, {p: [-1.4, 0, .32], s: .9});
  meshes(F.almonds(), on, {p: [.48, 0, -.02]}); meshes(F.apricots(), on, {p: [-1.06, 0, -.42], s: .9}); meshes(F.almonds(), on, {p: [-.3, 0, -1.2]});
  // cheese knife resting beside the board
  const knife = new THREE.Group(), bl = new THREE.Shape(); bl.moveTo(0, -.045); bl.lineTo(.62, -.04); bl.quadraticCurveTo(.78, -.03, .8, .03); bl.lineTo(.6, .045); bl.lineTo(0, .03); bl.closePath();
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bl, {depth: .008, bevelEnabled: false}).rotateX(-PI / 2), m.steel), handle = new THREE.Mesh(new THREE.CylinderGeometry(.034, .04, .48, 14).rotateZ(PI / 2).scale(1, .62, 1).translate(-.24, .01, 0), m.darkWood);
  blade.castShadow = handle.castShadow = true; knife.add(blade, handle); knife.position.set(1.38, .03, 1.5); knife.rotation.y = .7; board.add(knife);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16).rotateX(-PI / 2), new THREE.ShadowMaterial({opacity: .5, color: 0x24101c})); ground.receiveShadow = true; s.add(ground);
  board.rotation.y = -.35;
  // hairline callouts follow their anchors
  const anchors = {brie: new THREE.Vector3(-.58, .34, -.5), hard: new THREE.Vector3(.86, .3, .42), grapes: new THREE.Vector3(.12, .28, -1.12)}, tags = [...document.querySelectorAll('.hero .tag')], v = new THREE.Vector3();
  const drag = dragRot(cv); let spin = 0;
  loop(cv, (dt, T) => { drag.step(dt); if (!drag.down && !reduce) spin += dt * .07;
    board.rotation.y = -.35 + spin + drag.rot; c.position.x = lerp(c.position.x, mouse.x * -.5, .04); c.position.y = lerp(c.position.y, 4.9 + mouse.y * .35, .04); c.lookAt(.1, 0, .1);
    r.render(s, c);
    tags.forEach(t => { const a = anchors[t.dataset.a]; if (!a) return; v.copy(a).applyMatrix4(board.matrixWorld).project(c); t.style.left = ((v.x * .5 + .5) * 100).toFixed(2) + '%'; t.style.top = ((-v.y * .5 + .5) * 100).toFixed(2) + '%'; t.classList.toggle('flip', v.x < 0); t.style.opacity = 1; }); });
});

/* ---------- the long table (used by the sizer and the build sequence) ---------- */
const FOOT = {brie: .56, blue: .46, hard: .5, rose: .36, fan: .5, grapes: .46, grapesG: .46, fig: .34, crackers: .5, honey: .3, almonds: .26, apricots: .24, olives: .27};
const SWAP = {veg: {rose: 'hummus', fan: 'cuke'}, halal: {rose: 'roseH', fan: 'fanH'}, nut: {almonds: 'apricots'}, gf: {crackers: 'crisps'}};
const STAGE = {riser: 0, honey: 0, olives: 0, hummus: 0, brie: 1, brieUp: 1, blue: 1, hard: 1, rose: 1, roseH: 1, fan: 1, fanH: 1, cuke: 1, crackers: 1, crisps: 1};
class Table {
  constructor(scene, maxL = 24) {
    const {m, food: F} = kit(); this.m = m; this.L = 6; this.tL = 6; this.diet = {}; this.stageP = 9; this.dirty = true; this.g = new THREE.Group(); scene.add(this.g);
    const mk = (geo, mat, cast = true) => { const me = new THREE.Mesh(geo, mat); me.castShadow = cast; me.receiveShadow = true; this.g.add(me); return me; };
    this.top = mk(new THREE.BoxGeometry(1, .14, 2.7).translate(0, -.07, 0), m.walnut); this.runner = mk(new THREE.BoxGeometry(1, .012, 1.9).translate(0, .006, 0), m.linen, false);
    this.gfBand = mk(new THREE.BoxGeometry(1, .016, 1.92).translate(0, .008, 0), m.sage, false); this.gfBand.visible = false;
    this.legs = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => { const l = mk(new THREE.BoxGeometry(.13, 2.5, .13).translate(0, -1.39, sz * 1.12), m.darkWood); l.userData.sx = sx; return l; });
    // tent card for the gluten-free end
    const card = canvasTex(256, 160, (x) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#2b1226'; x.font = 'italic 600 78px Georgia, serif'; x.textAlign = 'center'; x.fillText('GF', 128, 104); x.strokeStyle = '#b9862c'; x.lineWidth = 4; x.strokeRect(10, 10, 236, 140); });
    this.card = new THREE.Mesh(new THREE.PlaneGeometry(.42, .26).translate(0, .15, 0), new THREE.MeshStandardMaterial({map: card, roughness: .8, side: THREE.DoubleSide})); this.card.rotation.x = -.3; this.card.castShadow = true; this.card.scale.setScalar(0); this.g.add(this.card);
    // layout: two rows of items along the full length, fillers down the middle, risers every few feet
    seed = 5; const pat = ['brie', 'grapes', 'rose', 'crackers', 'blue', 'fig', 'honey', 'fan', 'hard', 'grapesG', 'almonds', 'rose', 'crackers', 'olives', 'fig', 'fan'], P = this.P = [];
    const SC = .74;
    [-.84, 0, .84].forEach((z, row) => { let x = -maxL / 2 + .1, k = row * 5; while (x < maxL / 2) { let t = pat[k++ % pat.length]; const up = row === 1 && k % 4 === 1; if (up) t = 'riser'; const f = (up ? .44 : FOOT[t]) * SC; x += f;
      if (up) { P.push({t: 'riser', x, z: 0, y: 0, ry: 0, sc: 1, f}); P.push({t: 'brieUp', x, z: 0, y: 0, ry: rnd() * TAU, sc: 1, f}); } else P.push({t, x, z: z + (rnd() - .5) * .12, y: 0, ry: rnd() * TAU, sc: SC * (.94 + rnd() * .12), f}); x += f + .02; } });
    [-.42, .42].forEach((z, row) => { for (let x = -maxL / 2 + .4 + row * .3, i = row * 2; x < maxL / 2; x += .62, i++) { const t = ['flower', 'rosemary', 'flowerO', 'apricots', 'flowerW', 'rosemary', 'almonds'][i % 7]; P.push({t, x: x + (rnd() - .5) * .2, z: z + (rnd() - .5) * .14, y: 0, ry: rnd() * TAU, sc: t === 'rosemary' ? .8 : .9, f: .1}); } });
    // every placement owns one instance slot in each type it can turn into
    const count = {}, alts = t => [t, ...Object.values(SWAP).map(sw => sw[t]).filter(Boolean)];
    P.forEach(p => { p.alts = alts(p.t).map(t => ({t, i: count[t] = (count[t] || 0), s: 0})); p.alts.forEach(a => count[a.t]++); p.order = rnd(); });
    this.inst = {}; const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    Object.keys(count).forEach(t => { this.inst[t] = F[t]().map(part => { const im = new THREE.InstancedMesh(part.g, part.m, count[t]); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; for (let i = 0; i < count[t]; i++) im.setMatrixAt(i, zero); this.g.add(im); return im; }); });
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); this._e = new THREE.Euler();
  }
  effective(p) { const d = this.diet, t = p.t; if (d.veg && SWAP.veg[t]) return SWAP.veg[t]; if (d.halal && SWAP.halal[t]) return SWAP.halal[t]; if (d.nut && SWAP.nut[t]) return SWAP.nut[t]; if (d.gf && SWAP.gf[t] && p.x > this.gfStart()) return SWAP.gf[t]; return t; }
  gfStart() { return this.tL / 2 - Math.max(1.5, this.tL * .24); }
  set(L, diet) { this.tL = L; if (diet) this.diet = {...diet}; this.dirty = true; }
  step(dt, snap) {
    const k = snap ? 1 : 1 - Math.pow(.004, dt); this.L = lerp(this.L, this.tL, k); if (Math.abs(this.L - this.tL) > .002) this.dirty = true;
    const L = this.L, half = L / 2;
    this.top.scale.x = L + .5; this.runner.scale.x = Math.max(.01, (L + .1) * clamp(this.stageP * 2.2)); this.legs.forEach(l => l.position.x = l.userData.sx * (half - .1));
    const gs = this.gfStart(), gfOn = !!this.diet.gf; this.gfBand.visible = gfOn; this.gfBand.scale.x = Math.max(.01, half - gs + .05); this.gfBand.position.x = (gs + half + .05) / 2;
    this.card.position.set(gs + .1, 0, 1.08); this.card.scale.setScalar(lerp(this.card.scale.x, gfOn ? 1 : 0, k));
    if (!this.dirty) return; let moving = false;
    for (const p of this.P) { const eff = this.effective(p), inRange = Math.abs(p.x) < half - p.f * .8;
      for (const a of p.alts) { const st = STAGE[a.t] ?? 2, staged = this.stageP > st + .12 + p.order * .7, tg = (a.t === eff && inRange && staged) ? 1 : 0;
        if (a.s === tg && !snap) continue; a.s = snap ? tg : lerp(a.s, tg, k * 1.4); if (Math.abs(a.s - tg) < .004) a.s = tg; else moving = true;
        const e = a.s * (2 - a.s), sc = p.sc * e; this._m.compose(this._v.set(p.x, p.y + (1 - e) * .25, p.z), this._q.setFromEuler(this._e.set(0, p.ry + (1 - e) * 1.2, 0)), this._s.set(sc, sc, sc));
        this.inst[a.t].forEach(im => { im.setMatrixAt(a.i, this._m); im.instanceMatrix.needsUpdate = true; }); } }
    this.dirty = moving || Math.abs(this.L - this.tL) > .002;
  }
}
// find the camera distance at which a table of length L just fits the frame
function fitDist(c, L, yaw, pitch, pad = .86) {
  const pts = [], v = new THREE.Vector3(), tgt = new THREE.Vector3(0, .1, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, .5]) pts.push(new THREE.Vector3(sx * (L / 2 + .3), y, sz * 1.4));
  let lo = 2, hi = 90; for (let i = 0; i < 18; i++) { const d = (lo + hi) / 2; c.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d + .1, Math.cos(yaw) * Math.cos(pitch) * d); c.lookAt(tgt); c.updateMatrixWorld(); c.updateProjectionMatrix();
    const ok = pts.every(p => { v.copy(p).project(c); return Math.abs(v.x) < pad && Math.abs(v.y) < pad; }); ok ? hi = d : lo = d; } return hi;
}
const guestsToFeet = g => 3 + (clamp(g, 10, 200) - 10) * 21 / 190;

/* ---------- 2. sizer: the table grows with the guest list ---------- */
lazy(document.getElementById('table3d'), () => {
  const cv = document.getElementById('table3d'), {r, s, c, key} = stage(cv, {fov: 24, cam: [0, 6, 10], look: [0, .1, 0], shadow: 14, exposure: 1.08});
  (window.__lt3d = window.__lt3d || {}).table = () => { r.render(s, c); return cv.toDataURL('image/png'); };
  key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 5; key.position.set(-7, 9, 5);
  const tb = new Table(s), st = window.__lt || {guests: 50, diet: {}}; tb.set(guestsToFeet(st.guests), st.diet); tb.step(0, true);
  const drag = dragRot(cv, .7); let d = 0, aspect = 0, tD = 0, yaw0 = .3;
  const refit = () => { aspect = c.aspect; yaw0 = aspect < .9 ? 1.02 : aspect < 1.4 ? .7 : .34; tD = fitDist(c, tb.tL, yaw0, .5); if (!d) d = tD; };
  addEventListener('lt:size', e => { tb.set(guestsToFeet(e.detail.guests), e.detail.diet); refit(); });
  loop(cv, dt => { if (Math.abs(c.aspect - aspect) > .01) refit(); drag.step(dt); tb.step(dt, reduce); d = lerp(d, tD, reduce ? 1 : 1 - Math.pow(.01, dt));
    const yaw = yaw0 + drag.rot + mouse.x * -.06, pitch = .5 + mouse.y * .03; c.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d + .1, Math.cos(yaw) * Math.cos(pitch) * d); c.lookAt(0, .1, 0); r.render(s, c); });
});

/* ---------- 3. dark interlude: a table is built in three stages ---------- */
lazy(document.getElementById('build3d'), () => {
  const cv = document.getElementById('build3d'), {r, s, c, key} = stage(cv, {fov: 26, cam: [0, 5, 9], look: [0, .1, 0], shadow: 7, exposure: 1.12, env: .42});
  (window.__lt3d = window.__lt3d || {}).build = () => { r.render(s, c); return cv.toDataURL('image/png'); };
  key.intensity = 3.6; key.position.set(-6, 6.5, 2.5);
  const tb = new Table(s, 10); tb.set(8.4, {}); tb.stageP = 0; tb.step(0, true);
  let p = 0, tp = window.__ltBuild || 0, d = 0, aspect = 0;
  addEventListener('lt:build', e => { tp = e.detail; });
  loop(cv, (dt, T) => { if (Math.abs(c.aspect - aspect) > .01) { aspect = c.aspect; d = fitDist(c, 6.6, aspect < 1 ? 1 : .55, .38, .96); }
    p = reduce ? 3.2 : lerp(p, tp * 3.3, 1 - Math.pow(.02, dt)); if (Math.abs(tb.stageP - p) > .004) { tb.stageP = p; tb.dirty = true; } tb.step(dt, reduce);
    const yaw = (aspect < 1 ? 1.05 : .78) - p * .13 + Math.sin(T * .2) * .02, pitch = .38, dd = d * (1.04 - p * .025); c.position.set(Math.sin(yaw) * Math.cos(pitch) * dd, Math.sin(pitch) * dd + .1, Math.cos(yaw) * Math.cos(pitch) * dd); c.lookAt(0, .1, 0); r.render(s, c); });
});
