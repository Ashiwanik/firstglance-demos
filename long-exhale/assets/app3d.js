// Long Exhale: real-time 3D. A still life (half-unrolled mat, cork blocks, linen strap, a glass breath orb)
// for the hero and for "Build your practice", plus a moon-on-water shader for the dusk interlude.
// stage() makes a lit renderer, lazy() starts it near the viewport, loop() pauses off-screen, tags() pins HTML callouts.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});
const audio = () => window.__leAudio || {level: 0, playing: false};
const breath = which => (window.__leBreath ? window.__leBreath(which) : {v: .5, ph: 'in'});

/* ---------- helpers ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t;
}
const radialTex = stops => canvasTex(256, 256, (x, w) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, w, w); });
// A seeded random so every visitor sees the same cork.
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// Height field -> tangent-space normal map
function normalFrom(hc, strength) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, out = new ImageData(w, h);
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), k = (y * w + x) * 4;
    out.data[k] = (-dx / l * .5 + .5) * 255; out.data[k + 1] = (dy / l * .5 + .5) * 255; out.data[k + 2] = (1 / l * .5 + .5) * 255; out.data[k + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/* ---------- procedural cork: agglomerated granules, pits, a few glossy flecks ---------- */
let CORK = null;
function corkMaps() {
  if (CORK) return CORK;
  const N = 512, R = rng(7);
  const col = document.createElement('canvas'), hgt = document.createElement('canvas'), rgh = document.createElement('canvas');
  [col, hgt, rgh].forEach(c => { c.width = c.height = N; });
  const xc = col.getContext('2d'), xh = hgt.getContext('2d'), xr = rgh.getContext('2d');
  xc.fillStyle = '#b98a55'; xc.fillRect(0, 0, N, N); xh.fillStyle = '#6a6a6a'; xh.fillRect(0, 0, N, N); xr.fillStyle = '#d8d8d8'; xr.fillRect(0, 0, N, N);
  const blob = (x, y, r, fn) => { for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) { const cx = x + ox, cy = y + oy; if (cx < -r || cy < -r || cx > N + r || cy > N + r) continue; fn(cx, cy); } };
  for (let i = 0; i < 16000; i++) {
    const x = R() * N, y = R() * N, r = .8 + R() ** 2 * 3.6, a = R() * Math.PI, e = .55 + R() * .45, t = R();
    const shade = t < .08 ? [92, 60, 30] : t < .5 ? [176 + R() * 30, 128 + R() * 26, 74 + R() * 20] : [204 + R() * 30, 160 + R() * 30, 104 + R() * 26];
    const up = t < .08 ? 40 : 120 + R() * 120;
    blob(x, y, r, (cx, cy) => {
      xc.fillStyle = `rgb(${shade[0] | 0},${shade[1] | 0},${shade[2] | 0})`; xc.beginPath(); xc.ellipse(cx, cy, r, r * e, a, 0, 7); xc.fill();
      xh.fillStyle = `rgb(${up | 0},${up | 0},${up | 0})`; xh.beginPath(); xh.ellipse(cx, cy, r, r * e, a, 0, 7); xh.fill();
      const g = t < .08 ? 255 : t > .96 ? 120 : 200 + R() * 50; xr.fillStyle = `rgb(${g | 0},${g | 0},${g | 0})`; xr.beginPath(); xr.ellipse(cx, cy, r, r * e, a, 0, 7); xr.fill();
    });
  }
  // dark pits between granules
  for (let i = 0; i < 2600; i++) { const x = R() * N, y = R() * N, r = .5 + R() * 1.1; blob(x, y, r, (cx, cy) => { xc.fillStyle = 'rgba(70,44,22,.8)'; xc.beginPath(); xc.arc(cx, cy, r, 0, 7); xc.fill(); xh.fillStyle = '#1e1e1e'; xh.beginPath(); xh.arc(cx, cy, r, 0, 7); xh.fill(); }); }
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  CORK = {map: mk(col, true), rough: mk(rgh, false), normal: normalFrom(hgt, 2.4)};
  return CORK;
}
// fine pebble texture for the natural-rubber top
let PEB = null;
function pebbleNormal() {
  if (PEB) return PEB;
  const N = 256, R = rng(3), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) { const px = R() * N, py = R() * N, r = 1 + R() * 2.2, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) { x.save(); x.translate(ox, oy); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.restore(); } }
  PEB = normalFrom(c, 1.6); return PEB;
}
// mat colour map: soft mottling plus etched alignment marks along the length
function matTopTex(len, wid) {
  const w = 2048, h = Math.round(2048 * wid / len) * 2, R = rng(11);
  return canvasTex(w, h, (x) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(0,0,0,${R() * .025})`; x.beginPath(); x.arc(R() * w, R() * h, 2 + R() * 10, 0, 7); x.fill(); }
    // etched lines (darker tone of the mat colour): centre line, hand and foot marks
    x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = 3; x.setLineDash([]);
    x.beginPath(); x.moveTo(w * .04, h / 2); x.lineTo(w * .96, h / 2); x.stroke();
    [.12, .2, .32, .44].forEach((u, i) => { x.beginPath(); x.moveTo(w * u, h * (i % 2 ? .2 : .14)); x.lineTo(w * u, h * (i % 2 ? .8 : .86)); x.stroke(); });
    x.lineWidth = 2; for (let u = .05; u < .5; u += .015) { x.beginPath(); x.moveTo(w * u, h * .47); x.lineTo(w * u, h * .53); x.stroke(); }
  });
}
// woven linen for the strap
function linenTex() {
  const R = rng(5);
  return canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = '#d6ccb8'; x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { x.fillStyle = `rgba(90,70,40,${.05 + R() * .08})`; x.fillRect(0, y, w, 1); }
    for (let xx = 0; xx < w; xx += 2) { x.fillStyle = `rgba(255,255,255,${.04 + R() * .08})`; x.fillRect(xx, 0, 1, h); }
    x.fillStyle = 'rgba(60,72,70,.35)'; x.fillRect(0, 4, w, 3); x.fillRect(0, h - 7, w, 3);
  });
}

// A calm daylight studio for reflections: pale room, one tall window, a warm bounce card, a cool sky panel.
function studioEnv(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({color: 0xc9d2cd, side: THREE.BackSide})));
  const box = (w, h, pos, i, tint = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(i), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box(9, 14, [-14, 6, 6], 5.5, 0xfff6ec); box(14, 8, [0, 16, 0], 2.6, 0xf4f8ff); box(6, 10, [13, 3, -6], 2.2, 0xffcfa6); box(10, 5, [4, 5, 14], 1.4);
  box(40, 40, [0, -14, 0], .55, 0xb7c2bc); box(3, 12, [10, 6, 9], 3.2, 0xe8f1ff);
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 30, cam = [0, 6, 10], look = [0, 0, 0], exposure = 1, wideFov = 0} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure; r.setClearColor(0x000000, 0);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(); s.environment = studioEnv(r);
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 200); c.position.set(...cam); c.lookAt(...look);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.fov = wideFov && c.aspect < 1 ? wideFov : fov; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, look: new THREE.Vector3(...look)};
}
function lazy(el, init) {
  if (!el) return;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); try { init(); el.closest('.stage3d')?.classList.add('live'); } catch (err) { console.warn('3D unavailable', err); } } }, {rootMargin: '400px'});
  io.observe(el);
}
function loop(el, fn) {
  let vis = true, last = performance.now(), T = 0, frames = 0;
  new IntersectionObserver(es => vis = es[0].isIntersecting, {rootMargin: '100px'}).observe(el);
  (function f(now) { requestAnimationFrame(f); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!vis || document.hidden) return; if (reduce && frames > 90) return; frames++; T += dt; fn(dt, T); })(last);
}
function tags(host, camera, anchors) {
  const els = [...host.querySelectorAll('[data-a]')], v = new THREE.Vector3();
  return () => { const w = host.clientWidth, h = host.clientHeight;
    for (const el of els) { const a = anchors[el.dataset.a]; if (!a) continue; a.getWorldPosition(v); v.project(camera);
      el.style.transform = `translate3d(${((v.x * .5 + .5) * w).toFixed(1)}px,${((-v.y * .5 + .5) * h).toFixed(1)}px,0)`; el.classList.add('pinned'); } };
}

/* ---------- geometry: the mat as a thick ribbon, flat then rolled in a spiral ---------- */
// Side-view centre line: flat from x=-Lf to 0, then an inward spiral that starts at the bottom of the roll.
// The mat's top face faces up on the flat part and inward on the roll, so the roll shows the cork underside.
function matPath(Lf, Lr, t, r0) {
  const P = [], N = [], S = [];
  const nF = 60; for (let i = 0; i <= nF; i++) { const x = -Lf + Lf * i / nF; P.push([x, t / 2]); N.push([0, 1]); S.push(x + Lf); }
  let th = -Math.PI / 2, s = Lf; const cy = r0 + t / 2, gap = t * 1.06;
  while (s < Lf + Lr) { const r = r0 - gap * (th + Math.PI / 2) / (Math.PI * 2), d = .035 / Math.max(.2, r); th += d; s += r * d;
    const rr = r0 - gap * (th + Math.PI / 2) / (Math.PI * 2); P.push([rr * Math.cos(th), cy + rr * Math.sin(th)]); N.push([-Math.cos(th), -Math.sin(th)]); S.push(s); }
  return {P, N, S, L: s};
}
// Generic thick ribbon from per-point position, "up" normal and side vector. Groups: 0 = top face, 1 = underside + edges.
function ribbonGeo(pts, ups, sides, S, W, t, L) {
  const pos = [], nor = [], uv = [], idx = [], g0 = [], g1 = [];
  const n = pts.length; let base = 0;
  const strip = (fn, normalFn, uvv, group) => { const b = pos.length / 3;
    for (let i = 0; i < n; i++) { const [a, c] = fn(i), nm = normalFn(i); pos.push(...a, ...c); nor.push(...nm, ...nm); uv.push(S[i] / L, uvv[0], S[i] / L, uvv[1]); }
    for (let i = 0; i < n - 1; i++) { const a = b + i * 2, c = a + 1, d = a + 2, e = a + 3; group.push(a, c, d, c, e, d); } };
  const add = (p, v, k) => [p.x + v.x * k, p.y + v.y * k, p.z + v.z * k];
  const off = (i, u, sd) => { const p = pts[i]; return [p.x + ups[i].x * u + sides[i].x * sd, p.y + ups[i].y * u + sides[i].y * sd, p.z + ups[i].z * u + sides[i].z * sd]; };
  strip(i => [off(i, t / 2, -W / 2), off(i, t / 2, W / 2)], i => [ups[i].x, ups[i].y, ups[i].z], [0, 1], g0);
  strip(i => [off(i, -t / 2, W / 2), off(i, -t / 2, -W / 2)], i => [-ups[i].x, -ups[i].y, -ups[i].z], [1, 0], g1);
  strip(i => [off(i, -t / 2, -W / 2), off(i, t / 2, -W / 2)], i => [-sides[i].x, -sides[i].y, -sides[i].z], [0, .04], g1);
  strip(i => [off(i, t / 2, W / 2), off(i, -t / 2, W / 2)], i => [sides[i].x, sides[i].y, sides[i].z], [0, .04], g1);
  // front cap
  const b = pos.length / 3, tg = new THREE.Vector3().subVectors(pts[0], pts[1]).normalize();
  [off(0, t / 2, -W / 2), off(0, t / 2, W / 2), off(0, -t / 2, W / 2), off(0, -t / 2, -W / 2)].forEach(p => { pos.push(...p); nor.push(tg.x, tg.y, tg.z); uv.push(0, 0); });
  g1.push(b, b + 2, b + 1, b, b + 3, b + 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex([...g0, ...g1]); geo.addGroup(0, g0.length, 0); geo.addGroup(g0.length, g1.length, 1);
  return geo;
}
function roundedBox(w, h, d, r, seg = 4) {
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position, v = new THREE.Vector3(), inner = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), nrm = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = new THREE.Vector3(Math.max(-inner.x, Math.min(inner.x, v.x)), Math.max(-inner.y, Math.min(inner.y, v.y)), Math.max(-inner.z, Math.min(inner.z, v.z))); const dlt = v.clone().sub(c); if (dlt.lengthSq() > 1e-9) { dlt.setLength(r); v.copy(c).add(dlt); } p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}

/* ---------- the still life ---------- */
const MAT_W = 6.1, MAT_T = .07, MAT_LF = 9.6, MAT_LR = 8.7, MAT_X0 = 3.2;
const GOALC = {back: '#7d998a', flex: '#e9a37b', sleep: '#5c6f8e', strength: '#2f5f59', run: '#c6b39a'};
class StillLife {
  constructor(scene, {blocks = 2, mat = '#8fa89a', orb = '#f3a774'} = {}) {
    this.root = new THREE.Group(); scene.add(this.root); this.g = new THREE.Group(); this.root.add(this.g); const g = this.g;
    const cork = corkMaps();
    // mat
    const mp = matPath(MAT_LF, MAT_LR, MAT_T, .62), pts = mp.P.map(([x, y]) => new THREE.Vector3(x + MAT_X0, y, 0)), ups = mp.N.map(([x, y]) => new THREE.Vector3(x, y, 0)), sides = mp.P.map(() => new THREE.Vector3(0, 0, 1));
    const geo = ribbonGeo(pts, ups, sides, mp.S, MAT_W, MAT_T, mp.L);
    this.matTop = new THREE.MeshPhysicalMaterial({color: new THREE.Color(mat), map: matTopTex(MAT_LF + MAT_LR, MAT_W), normalMap: pebbleNormal(), normalScale: new THREE.Vector2(.45, .45), roughness: .74, sheen: .6, sheenRoughness: .7, sheenColor: new THREE.Color(0xffffff), envMapIntensity: .8});
    this.matTop.normalMap = pebbleNormal().clone(); this.matTop.normalMap.repeat.set(30, 10); this.matTop.normalMap.needsUpdate = true;
    const under = cork.map.clone(); under.repeat.set(18, 6); under.needsUpdate = true; const ur = cork.rough.clone(); ur.repeat.set(18, 6); ur.needsUpdate = true; const un = cork.normal.clone(); un.repeat.set(18, 6); un.needsUpdate = true;
    const matUnder = new THREE.MeshStandardMaterial({map: under, roughnessMap: ur, normalMap: un, normalScale: new THREE.Vector2(.6, .6), roughness: 1, color: 0xe8dccb});
    this.mat = new THREE.Mesh(geo, [this.matTop, matUnder]); this.mat.castShadow = true; this.mat.receiveShadow = true; g.add(this.mat);
    this.matC = new THREE.Color(mat); this.matT = this.matC.clone();
    // cork blocks: flat, upright, stacked
    const bm = new THREE.MeshStandardMaterial({map: cork.map, roughnessMap: cork.rough, normalMap: cork.normal, normalScale: new THREE.Vector2(.9, .9), roughness: 1, envMapIntensity: .7});
    const blockGeoFlat = roundedBox(2.2, .6, 1.5, .07), blockGeoUp = roundedBox(2.2, 1.5, .6, .07);
    const uvScale = (gg, s) => { const u = gg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * s, u.getY(i) * s * .7); };
    uvScale(blockGeoFlat, 1.4); uvScale(blockGeoUp, 1.4);
    const B = (geom, x, y, z, ry) => { const m = new THREE.Mesh(geom, bm); m.castShadow = m.receiveShadow = true; const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = ry; h.add(m); g.add(h); return {h, m, y, k: 1, t: 1}; };
    this.blocks = [B(blockGeoFlat, -3.4, MAT_T + .3, -.6, 0), B(blockGeoUp, -1.5, MAT_T + .75, -1.95, -.3), B(blockGeoFlat, -3.32, MAT_T + .9, -.62, .16)];
    this.nBlocks = blocks; this.blocks.forEach((b, i) => { b.k = b.t = i < blocks ? 1 : 0; });
    // linen strap: lies on the mat, climbs over the flat block, ends in a pair of D-rings
    const e = MAT_T + .016, top = MAT_T + .6 + .016;
    const sc = new THREE.CatmullRomCurve3([[-6.2, e, 2.25], [-5.4, e, 1.7], [-4.85, e, .9], [-4.62, e + .06, .3], [-4.5, top - .05, .1], [-4.2, top, -.05], [-3.4, top, -.45], [-2.6, top, -.95], [-2.32, top - .05, -1.08], [-2.18, e + .08, -1.25], [-1.9, e, -1.42], [-1.2, e, -1.3], [-.5, e, -.9]].map(p => new THREE.Vector3(...p)), false, 'catmullrom', .2);
    const n = 220, sp = sc.getSpacedPoints(n), sP = [], sU = [], sS = [], sSd = []; let acc = 0;
    for (let i = 0; i <= n; i++) { const p = sp[i], tg = sc.getTangentAt(i / n), side = new THREE.Vector3(0, 1, 0).cross(tg).normalize(), up = tg.clone().cross(side).normalize(); if (up.y < 0) up.negate(); if (i) acc += p.distanceTo(sp[i - 1]); sP.push(p); sU.push(up); sSd.push(side); sS.push(acc); }
    const lt = linenTex(); lt.wrapS = THREE.RepeatWrapping; lt.repeat.set(acc / 1.2, 1);
    const strapM = new THREE.MeshStandardMaterial({map: lt, roughness: .9, color: 0x4f7f78});
    const strap = new THREE.Mesh(ribbonGeo(sP, sU, sSd, sS, .38, .028, acc), [strapM, new THREE.MeshStandardMaterial({color: 0x3c635e, roughness: .95})]); strap.castShadow = true; strap.receiveShadow = true; g.add(strap); this.strap = strap;
    const steel = new THREE.MeshStandardMaterial({color: 0xdfe3e6, metalness: 1, roughness: .22});
    [0, .09].forEach(d => { const ring = new THREE.Mesh(new THREE.TorusGeometry(.24, .028, 12, 40, Math.PI * 1.25), steel); ring.position.set(-6.25 + d * .6, e + .03, 2.3 + d * .3); ring.rotation.set(-Math.PI / 2, 0, -.9); ring.castShadow = true; g.add(ring); const bar = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .46, 10), steel); bar.position.copy(ring.position); bar.position.y -= .0; bar.rotation.set(0, -.9 + Math.PI / 2, Math.PI / 2); g.add(bar); });
    // the breath orb: glass with a soft inner glow
    this.orbG = new THREE.Group(); this.orbG.position.set(1.5, 2.15, 2.3); g.add(this.orbG);
    this.orbC = new THREE.Color(orb); this.orbT = this.orbC.clone();
    this.orbM = new THREE.MeshPhysicalMaterial({color: 0xffffff, transmission: 1, thickness: 1.1, roughness: .02, ior: 1.42, iridescence: .8, iridescenceIOR: 1.32, iridescenceThicknessRange: [140, 520], attenuationColor: this.orbC.clone(), attenuationDistance: 1.5, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.8, specularIntensity: 1});
    this.orb = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), this.orbM); this.orbG.add(this.orb);
    this.glowM = new THREE.SpriteMaterial({map: radialTex([[0, 'rgba(255,255,255,.9)'], [.25, 'rgba(255,255,255,.35)'], [.6, 'rgba(255,255,255,.06)'], [1, 'rgba(255,255,255,0)']]), color: this.orbC.clone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55});
    this.glow = new THREE.Sprite(this.glowM); this.glow.scale.setScalar(1.3); this.orbG.add(this.glow);
    // the orb's soft shadow on the mat and the contact shadow for the whole set
    this.orbSh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(20,48,44,.34)'], [.45, 'rgba(20,48,44,.12)'], [1, 'rgba(20,48,44,0)']]), transparent: true, depthWrite: false}));
    this.orbSh.rotation.x = -Math.PI / 2; this.orbSh.position.set(1.5, MAT_T + .004, 2.3); g.add(this.orbSh);
    this.orbTint = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]), color: this.orbC.clone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .35}));
    this.orbTint.rotation.x = -Math.PI / 2; this.orbTint.position.set(1.85, MAT_T + .006, 2.2); g.add(this.orbTint);
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(24, 11), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(16,40,38,.3)'], [.55, 'rgba(16,40,38,.12)'], [1, 'rgba(16,40,38,0)']]), transparent: true, depthWrite: false}));
    ao.rotation.x = -Math.PI / 2; ao.position.set(-1.2, -.002, 0); this.root.add(ao);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({opacity: .16})); floor.rotation.x = -Math.PI / 2; floor.position.y = -.001; floor.receiveShadow = true; this.root.add(floor);
    // a salt-coloured backdrop that only the glass sees, so the orb refracts the page, not an empty grey
    const bd = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 16), new THREE.MeshBasicMaterial({color: 0xe9eee9, side: THREE.BackSide, depthWrite: false, toneMapped: false}));
    bd.onBeforeRender = (rr) => { bd.material.colorWrite = rr.getRenderTarget() !== null; }; bd.renderOrder = -1; this.root.add(bd);
    // anchors for callouts
    const A = (x, y, z, parent = g) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
    this.anchor = {block: A(-4.4, MAT_T + .62, -1.2), mat: A(-1.4, MAT_T, 2.6), orb: A(.72, .62, 0, this.orbG)};
    this.pat = [4, 0, 6, 0]; this.s = 1;
  }
  set({mat, orb, blocks}) {
    if (mat) this.matT.set(mat);
    if (orb) this.orbT.set(orb);
    if (blocks !== undefined) { this.nBlocks = blocks; this.blocks.forEach((b, i) => b.t = i < blocks ? 1 : 0); }
  }
  tick(dt, T, b) {
    const k = Math.min(1, dt * 2.2);
    this.matC.lerp(this.matT, k); this.matTop.color.copy(this.matC);
    this.orbC.lerp(this.orbT, k); this.orbM.attenuationColor.copy(this.orbC); this.glowM.color.copy(this.orbC); this.orbTint.material.color.copy(this.orbC);
    // blocks ease in and out, like a breath: lower in from above, then settle
    this.blocks.forEach(bl => { bl.k += (bl.t - bl.k) * Math.min(1, dt * (reduce ? 60 : 2.6)); const v = bl.k, e = v * v * (3 - 2 * v); bl.h.visible = v > .01; bl.h.position.y = bl.y + (1 - e) * 1.6; bl.h.scale.setScalar(.6 + .4 * e); });
    // breath: 0 empty, 1 full. The orb expands on the in-breath and settles on the out-breath.
    const lv = audio().playing ? (audio().level || 0) : 0, v = b.v;
    const s = .8 + v * .3 + lv * .03; this.s += (s - this.s) * Math.min(1, dt * 10);
    this.orb.scale.setScalar(this.s); this.glow.scale.setScalar(1.05 + v * .9 + lv * .3); this.glowM.opacity = .22 + v * .42 + lv * .2;
    this.orbG.position.y = 2.15 + (reduce ? 0 : Math.sin(T * .7) * .06) + v * .14;
    this.orbM.iridescenceThicknessRange[1] = 420 + v * 220;
    const sh = .75 + this.s * .45; this.orbSh.scale.setScalar(sh); this.orbSh.material.opacity = .9 - v * .25; this.orbTint.scale.setScalar(.7 + v * .6); this.orbTint.material.opacity = .18 + v * .3;
  }
}
function lights(s) {
  s.add(new THREE.HemisphereLight(0xf6f8ff, 0xb8c4be, .55));
  const key = new THREE.DirectionalLight(0xfff1e2, 2.1); key.position.set(-7, 12, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 40}); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 4; s.add(key);
  const rim = new THREE.DirectionalLight(0xd6e6ff, 1.3); rim.position.set(8, 6, -9); s.add(rim);
  const warm = new THREE.DirectionalLight(0xffc89a, .45); warm.position.set(9, 3, 6); s.add(warm);
}
function controls(canvas) {
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0};
  canvas.addEventListener('pointerdown', e => { st.down = true; st.lx = e.clientX; st.ly = e.clientY; canvas.classList.add('grabbing'); });
  const up = () => { if (!st.down) return; st.down = false; canvas.classList.remove('grabbing'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.lx = e.clientX; st.ly = e.clientY; st.v = dx * .006; st.rot += st.v; st.tilt = Math.max(-.16, Math.min(.2, st.tilt + dy * .0025)); });
  canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { st.v = -.05; e.preventDefault(); } if (e.key === 'ArrowRight') { st.v = .05; e.preventDefault(); } });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.04, dt); st.tilt *= Math.pow(.25, dt); } };
  return st;
}

/* ---------- hero ---------- */
lazy(document.getElementById('hero3d'), () => {
  const canvas = document.getElementById('hero3d'), {r, s, c, look} = stage(canvas, {fov: 26, wideFov: 31, cam: [9.2, 12.6, 19], look: [-1.2, .6, 0], exposure: 1.0});
  lights(s);
  const set = new StillLife(s, {blocks: 2, mat: GOALC.back, orb: '#f3a774'});
  const ctl = controls(canvas), pin = tags(canvas.parentElement, c, set.anchor), base = c.position.clone();
  window.__leHero = {set, ctl};
  loop(canvas, (dt, T) => {
    ctl.step(dt); set.tick(dt, T, breath('hero'));
    set.root.rotation.y = -.18 + ctl.rot + (reduce ? 0 : Math.sin(T * .16) * .07); set.root.rotation.x = ctl.tilt * .5;
    c.position.set(base.x + mouse.x * 1.1, base.y - mouse.y * .7, base.z); c.lookAt(look); r.render(s, c); pin();
  });
});

/* ---------- build your practice ---------- */
lazy(document.getElementById('cfg3d'), () => {
  const canvas = document.getElementById('cfg3d'), {r, s, c, look} = stage(canvas, {fov: 27, wideFov: 34, cam: [4.2, 16.5, 16.5], look: [-1.2, .5, .2], exposure: 1.0});
  lights(s);
  const d = window.__leCfg || {}; const set = new StillLife(s, d);
  const ctl = controls(canvas), base = c.position.clone(), ring = document.getElementById('ringAnchor'), v = new THREE.Vector3();
  addEventListener('le:cfg', e => set.set(e.detail));
  window.__leCfgSet = set;
  loop(canvas, (dt, T) => {
    ctl.step(dt); set.tick(dt, T, breath('cfg'));
    set.root.rotation.y = -.05 + ctl.rot + (reduce ? 0 : Math.sin(T * .14) * .05); set.root.rotation.x = ctl.tilt * .5;
    c.position.set(base.x + mouse.x * .5, base.y - mouse.y * .4, base.z); c.lookAt(look); r.render(s, c);
    if (ring) { set.orbG.getWorldPosition(v); v.project(c); ring.style.setProperty('--ox', ((v.x * .5 + .5) * 100).toFixed(2) + '%'); ring.style.setProperty('--oy', ((-v.y * .5 + .5) * 100).toFixed(2) + '%'); }
  });
});

/* ---------- dusk: moon on a dark sea, ripples on the breath ---------- */
const FRAG = `
precision highp float; varying vec2 vUv; uniform float uT, uIn, uOut, uPulse, uL, uHz; uniform vec2 uR, uMoon;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  float asp=uR.x/uR.y; vec2 p=(vUv-.5)*vec2(asp,1.);
  float hz=uHz; vec2 moon=uMoon;
  float breathe=clamp(uIn*(1.-uOut*.0)+uPulse*.15,0.,1.3);
  vec3 col;
  if(p.y>hz){
    // sky: indigo-black to dusk teal at the horizon, a faint apricot band
    float k=smoothstep(hz,.5,p.y);
    col=mix(vec3(.05,.13,.16),vec3(.018,.03,.05),k);
    col+=vec3(.55,.32,.2)*exp(-(p.y-hz)*22.)*.18;
    float d=length(p-moon);
    float halo=exp(-d*(6.5-breathe*2.2))*(.22+breathe*.3);
    col+=vec3(.96,.86,.72)*halo;
    col=mix(col,vec3(1.,.95,.86),smoothstep(.052,.048,d));
    col-=vec3(.05)*fbm((p-moon)*28.)*smoothstep(.05,.03,d);
    // a few stars
    vec2 g=p*vec2(90.,90.);float s=h(floor(g));col+=vec3(.8,.85,.9)*step(.996,s)*smoothstep(.2,0.,length(fract(g)-.5))*k*(.5+.5*sin(uT*1.3+s*80.));
  } else {
    // sea, in perspective: depth grows toward the horizon
    float dep=1./(hz-p.y+.035);
    vec2 w=vec2(p.x*dep*.9,dep*1.8);
    float wave=fbm(w*vec2(1.,2.2)+vec2(uT*.05,uT*.12))*.7+fbm(w*vec2(2.3,5.)-vec2(uT*.08,uT*.21))*.3;
    col=mix(vec3(.012,.035,.05),vec3(.035,.09,.11),smoothstep(-.5,hz,p.y));
    // moonlight column, broken into glitter by the waves
    float dx=p.x-moon.x, width=.03+(hz-p.y)*.55;
    float col1=exp(-dx*dx/(width*width));
    float gl=pow(smoothstep(.45,.85,wave),2.6);
    col+=vec3(.95,.84,.68)*col1*gl*(1.1+uL*1.6+breathe*.5);
    col+=vec3(.5,.62,.66)*col1*.05;
    // breath ripples: rings that spread from under the moon on the out-breath
    vec2 c=vec2(moon.x,hz-.18); vec2 q=(p-c)*vec2(1.,3.4); float r=length(q);
    float rings=0.;
    for(int i=0;i<4;i++){float fi=float(i);float R=uOut*(1.15+fi*.0)-fi*.16; if(R<=0.)continue; float a=(1.-smoothstep(.0,1.1,R))*(1.-fi*.18); rings+=exp(-pow((r-R)*26.,2.))*a;}
    float inR=(1.-uIn)*.5+.06; rings+=exp(-pow((r-inR)*30.,2.))*uIn*(1.-uOut)*.6;
    col+=vec3(.95,.82,.64)*rings*(.16+gl*.5+uL*.3);
    col+=vec3(.9,.8,.66)*exp(-r*9.)*(.05+breathe*.08);
  }
  col*=1.-.5*smoothstep(.5,1.25,length(p*vec2(.75,1.05)));
  col+=(h(vUv*uR+fract(uT))-.5)*.012;
  gl_FragColor=vec4(pow(col,vec3(.95)),1.);
}`;
lazy(document.getElementById('dusk3d'), () => {
  const canvas = document.getElementById('dusk3d'), sec = canvas.closest('section');
  const r = new THREE.WebGLRenderer({canvas, antialias: false, alpha: false}); r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene();
  const u = {uT: {value: 0}, uIn: {value: reduce ? 1 : 0}, uOut: {value: reduce ? .5 : 0}, uPulse: {value: 0}, uL: {value: 0}, uHz: {value: -.02}, uMoon: {value: new THREE.Vector2(.3, .27)}, uR: {value: new THREE.Vector2(1, 1)}};
  sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: u, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG})));
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); u.uR.value.set(w, h); const a = w / h; if (a < .9) { u.uHz.value = -.2; u.uMoon.value.set(a * .2, -.08); } else { u.uHz.value = -.02; u.uMoon.value.set(a * .18, .27); } };
  new ResizeObserver(size).observe(canvas); size();
  let lv = 0; window.__leDusk = u;
  loop(canvas, (dt, T) => {
    const D = window.__leDuskState || {in: 0, out: 0};
    if (!reduce) { u.uIn.value += (D.in - u.uIn.value) * Math.min(1, dt * 5); u.uOut.value += (D.out - u.uOut.value) * Math.min(1, dt * 5); }
    const a = audio(); lv += ((a.playing ? a.level || 0 : 0) - lv) * Math.min(1, dt * 8); u.uL.value = lv;
    u.uPulse.value = breath('dusk').v; u.uT.value = T; r.render(sc, cam);
  });
});
