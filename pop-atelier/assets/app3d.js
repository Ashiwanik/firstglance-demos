// Pop Atelier 3D: hero balloon cluster, arch configurator, night scene.
// Reusable pieces: stage() renderer/lighting, run() visibility-aware loop, whenNear() lazy init, dragRotate() inertia drag.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- shared helpers ---------- */
export function stage(canvas, {fov = 30, cam = [0, 0, 10], look = [0, 0, 0], exposure = 1.05, key = 2.4, hemi = .55, dark = false} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = dark ? THREE.ACESFilmicToneMapping : THREE.LinearToneMapping; r.toneMappingExposure = exposure;
  const s = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); s.environment = dark ? pm.fromScene(new RoomEnvironment(), .04).texture : pm.fromEquirectangular(studioEnv()).texture; pm.dispose();
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 200); c.position.set(...cam); c.lookAt(...look);
  s.add(new THREE.HemisphereLight(0xffffff, 0x8890b0, hemi));
  const k = new THREE.DirectionalLight(0xffffff, key); k.position.set(4, 7, 6); s.add(k);
  const rim = new THREE.DirectionalLight(0xffd0e4, 1.1); rim.position.set(-6, 2, -4); s.add(rim);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, key: k, rim, size};
}
export function run(canvas, frame) {
  let on = false, vis = false, last = 0;
  const tick = t => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; frame(dt, t / 1000); requestAnimationFrame(tick); };
  const upd = () => { const want = vis && !document.hidden && !reduce; if (want && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!want) on = false; };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; upd(); }, {rootMargin: '80px'}).observe(canvas);
  document.addEventListener('visibilitychange', upd);
  const still = () => { for (let i = 0; i < 90; i++) frame(.033, i * .033); };   // settle to a resting frame
  if (reduce) still();
  return {still, once: () => frame(.016, performance.now() / 1000)};
}
export function whenNear(el, fn) {
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, {rootMargin: '500px'});
  io.observe(el);
}
export function dragRotate(canvas, st, onTap) {
  let down = false, lx = 0, ly = 0, moved = 0;
  canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', e => { down = true; moved = 0; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', e => {
    const b = canvas.getBoundingClientRect(); st.px = ((e.clientX - b.left) / b.width) * 2 - 1; st.py = -(((e.clientY - b.top) / b.height) * 2 - 1); st.hover = true;
    if (!down) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    st.vy = dx * .007; st.vx = dy * .004; st.ry += st.vy; st.rx = clamp(st.rx + st.vx, -.5, .5);
  });
  const up = e => { if (!down) return; down = false; canvas.style.cursor = 'grab'; if (moved < 7 && onTap) onTap(st.px, st.py); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { down = false; });
  canvas.addEventListener('pointerleave', () => { st.hover = false; });
  return () => down;
}
function studioEnv() {            // photo studio: big paned window, strip light, dark floor and colour cards so chrome and gloss read as real
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#e4e7f4'); g.addColorStop(.36, '#d2d7ec'); g.addColorStop(.49, '#bcc3e3'); g.addColorStop(.52, '#7880ad'); g.addColorStop(.7, '#3a4072'); g.addColorStop(1, '#1c2048'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  const box = (cx, cy, w, h, col, a) => { const q = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h)); q.addColorStop(0, col); q.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = a; x.fillStyle = q; x.fillRect(cx - w, cy - h, w * 2, h * 2); x.globalAlpha = 1; };
  box(300, 150, 300, 200, '#ffffff', .75);
  x.save(); x.shadowColor = '#ffffff'; x.shadowBlur = 18; x.fillStyle = '#ffffff'; x.fillRect(190, 55, 230, 185); x.restore();     // the window
  x.fillStyle = 'rgba(150,160,200,.85)'; x.fillRect(301, 55, 9, 185); x.fillRect(190, 142, 230, 8);                                   // mullions
  x.save(); x.shadowColor = '#fff'; x.shadowBlur = 14; x.fillStyle = '#fff'; x.fillRect(742, 60, 34, 170); x.restore();             // strip light
  box(80, 300, 150, 70, '#ff2e88', .85); box(1000, 300, 110, 60, '#9b5cff', .75); box(560, 330, 140, 60, '#7ee0b5', .7); box(880, 200, 80, 60, '#ffd9b0', .6);
  const t = new THREE.CanvasTexture(cv); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function shadowDisc(size, alpha) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(10,13,46,${alpha})`); g.addColorStop(.55, `rgba(10,13,46,${alpha * .35})`); g.addColorStop(1, 'rgba(10,13,46,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; return m;
}

/* ---------- balloon geometry and materials ---------- */
let _geo, _nz;
function balloonGeo() {            // unit balloon: widest radius 1, pinched neck and rolled knot at the bottom, origin at the body centre
  if (_geo) return _geo;
  const pts = [[0, -1.47], [.05, -1.465], [.095, -1.45], [.118, -1.42], [.12, -1.38], [.105, -1.345], [.07, -1.325], [.05, -1.31], [.046, -1.27], [.05, -1.23]].map(p => new THREE.Vector2(p[0], p[1]));
  for (let i = 3; i <= 56; i++) { const a = i / 56 * Math.PI, c = Math.cos(a); const y = -c * (1 + .2 * Math.pow(Math.max(0, c), 2.2)); let x = Math.sin(a) * (.9 - .1 * c) * (1 - .1 * Math.pow(Math.max(0, c), 3)); if (y < -1.08) x = Math.max(x, .05 + (y + 1.23) * .55); pts.push(new THREE.Vector2(Math.max(x, .0001), y)); }
  _geo = new THREE.LatheGeometry(pts, 64); _geo.computeVertexNormals(); return _geo;
}
function noiseNormal() {           // soft low-frequency undulation, the way a real chrome balloon's surface is never perfectly smooth
  if (_nz) return _nz;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = 'rgb(128,128,255)'; x.fillRect(0, 0, 256, 256);
  const R = rng(99); for (let i = 0; i < 260; i++) { const px = R() * 256, py = R() * 256, rr = 10 + R() * 34, dx = (R() - .5) * 60, dy = (R() - .5) * 60; const q = x.createRadialGradient(px, py, 0, px, py, rr); q.addColorStop(0, `rgba(${128 + dx | 0},${128 + dy | 0},255,.35)`); q.addColorStop(1, 'rgba(128,128,255,0)'); x.fillStyle = q; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { x.save(); x.translate(ox, oy); x.fillRect(px - rr, py - rr, rr * 2, rr * 2); x.restore(); } }
  _nz = new THREE.CanvasTexture(cv); _nz.wrapS = _nz.wrapT = THREE.RepeatWrapping; _nz.repeat.set(2, 1); return _nz;
}
function skin(m, glow, neck) {     // latex: light glows through the thin body, colour deepens toward the rim and in the thick neck
  m.onBeforeCompile = sh => {
    sh.uniforms.uGlow = {value: glow}; sh.uniforms.uNeck = {value: neck};
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLy = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLy; uniform float uGlow; uniform float uNeck;').replace('#include <opaque_fragment>', `{
      float fv = clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
      vec3 base = diffuseColor.rgb;
      outgoingLight += base * pow(fv, 2.6) * uGlow;
      float rim = pow(1. - fv, 2.2);
      outgoingLight = mix(outgoingLight, outgoingLight * (base * .75 + .25), rim * .4);
      float nk = 1. - smoothstep(-1.32, -1.02, vLy);
      outgoingLight = mix(outgoingLight, outgoingLight * (base * .9 + .1) * .85, nk * uNeck);
    }
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'skin' + glow + '_' + neck; return m;
}
const latex = (col, glow = .2) => skin(new THREE.MeshPhysicalMaterial({color: col, roughness: .38, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, sheen: .35, sheenRoughness: .5, sheenColor: new THREE.Color(col).lerp(new THREE.Color('#fff'), .5), envMapIntensity: .85}), glow, .55);
const chrome = (col = '#e9ecf5') => skin(new THREE.MeshPhysicalMaterial({color: col, roughness: .1, metalness: 1, clearcoat: .8, clearcoatRoughness: .04, envMapIntensity: 1.35, normalMap: noiseNormal(), normalScale: new THREE.Vector2(.18, .18)}), 0, .35);
function ribbonGeo(len, turns, rad, seed) {   // a curling-ribbon string: tight curls near the knot that open as it falls
  const R = rng(seed), pts = []; for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * turns * 6.283 + R() * .05; const rr = rad * (.35 + .65 * Math.sin(Math.min(1, u * 2.5) * 1.5708)) * (1 - u * .25); pts.push(new THREE.Vector3(Math.cos(a) * rr, -u * len, Math.sin(a) * rr)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, .017, 6, false);
}
const UP = new THREE.Vector3(0, 1, 0);

/* ---------- 1. hero cluster ---------- */
function hero(canvas) {
  const {r, s, c} = stage(canvas, {fov: 28, cam: [0, 1.7, 13.5], look: [0, -.1, 0], exposure: .95, key: 1.7, hemi: .5});
  const R = rng(7), g = new THREE.Group(); s.add(g);
  const PAL = ['#ff2e88', '#ff2e88', '#c4a5ff', '#9b5cff', '#7ee0b5', '#ffd84a', '#ff9a62', '#2346ff', '#ff6aa8', '#fff4e8'];
  const N = innerWidth < 700 ? 19 : 24, B = [];
  for (let i = 0; i < N; i++) { const rad = i < 4 ? 1.05 + R() * .2 : i < 14 ? .72 + R() * .22 : .42 + R() * .16; const v = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(R() * 2.2); B.push({r: rad, home: v}); }
  for (let k = 0; k < 260; k++) for (let i = 0; i < N; i++) {              // relax into a packed cluster
    const a = B[i]; a.home.multiplyScalar(.985); a.home.y *= .995;
    for (let j = i + 1; j < N; j++) { const b = B[j], d = a.home.clone().sub(b.home), L = d.length() || .001, need = (a.r + b.r) * .9; if (L < need) { d.multiplyScalar((need - L) / L * .5); a.home.add(d); b.home.sub(d); } }
  }
  const cen = B.reduce((m, b) => m.add(b.home), new THREE.Vector3()).multiplyScalar(1 / N); B.forEach(b => b.home.sub(cen));
  const chromeIdx = new Set([5, 9, 15, 20]);
  B.forEach((b, i) => {
    const isC = chromeIdx.has(i); b.col = isC ? null : PAL[(i * 5 + (i % 3)) % PAL.length];
    b.mesh = new THREE.Mesh(balloonGeo(), isC ? chrome(i % 2 ? '#f6cf7a' : '#f4b9a6') : latex(b.col));
    const dir = b.home.clone().normalize(); dir.y += .55; dir.normalize(); b.q = new THREE.Quaternion().setFromUnitVectors(UP, dir);
    b.mesh.quaternion.copy(b.q); b.yk = 1.1; b.p = b.home.clone(); b.v = new THREE.Vector3(); b.sq = 0; b.state = 'live'; b.t = 0; b.ph = R() * 6.28; b.sc = 1;
    g.add(b.mesh);
  });
  const maxR = Math.max(...B.map(b => b.home.length() + b.r));
  const RIBC = ['#ff2e88', '#9b5cff', '#ffd84a', '#7ee0b5', '#f6cf7a'];
  const ribs = B.map((b, i) => i).sort((p, q) => B[p].home.y - B[q].home.y).filter((bi, j) => j % 2 === 0).slice(0, 5).map((bi, k) => {
    const len = 2.4, m = new THREE.Mesh(ribbonGeo(len, 6 + k, .15 + k * .025, 40 + k), new THREE.MeshPhysicalMaterial({color: RIBC[k], roughness: .32, metalness: k === 4 ? .9 : 0, sheen: 1, sheenColor: new THREE.Color('#ffffff'), clearcoat: .4, envMapIntensity: .8}));
    s.add(m); return {m, b: B[bi], len, ph: k * 1.7};
  });
  const knotW = new THREE.Vector3(); let chromeVis = true;
  const sh = shadowDisc(maxR * 2.4, .3); sh.position.y = -(maxR + .35); s.add(sh);
  const fitCam = () => { const a = Math.min(1, c.aspect || 1); c.position.z = (maxR + .75) / Math.tan(c.fov * Math.PI / 360) / a * 1.02; c.lookAt(0, -.35, 0); c.updateProjectionMatrix(); }; fitCam(); new ResizeObserver(() => requestAnimationFrame(fitCam)).observe(canvas);
  // confetti pool
  const CN = 180, cm = new THREE.InstancedMesh(new THREE.PlaneGeometry(.13, .07), new THREE.MeshBasicMaterial({side: THREE.DoubleSide}), CN); cm.frustumCulled = false; s.add(cm);
  const P = [...Array(CN)].map(() => ({life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), e: new THREE.Euler(), w: new THREE.Vector3()})); let pi = 0;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Z = new THREE.Matrix4().makeScale(0, 0, 0), tmpC = new THREE.Color();
  for (let i = 0; i < CN; i++) { cm.setMatrixAt(i, Z); cm.setColorAt(i, tmpC.set('#fff')); }
  const CC = ['#ff2e88', '#9b5cff', '#7ee0b5', '#ffd84a', '#ff9a62'];
  function burst(w, col) { for (let k = 0; k < 46; k++) { const q = P[pi = (pi + 1) % CN]; q.life = 1.5 + Math.random() * .6; q.p.copy(w); q.v.set(Math.random() - .5, Math.random() - .2, Math.random() - .5).normalize().multiplyScalar(3 + Math.random() * 5); q.w.set(Math.random() * 12, Math.random() * 12, Math.random() * 12); cm.setColorAt(pi, tmpC.set(k % 3 ? (col || '#e9ecf5') : CC[k % CC.length])); } cm.instanceColor.needsUpdate = true; }
  // interaction
  const st = {ry: -.35, rx: .06, vy: 0, vx: 0, px: 0, py: 0, hover: false}; const ray = new THREE.Raycaster(), nd = new THREE.Vector2(); let pops = 0;
  const pick = (x, y) => { nd.set(x, y); ray.setFromCamera(nd, c); const h = ray.intersectObjects(B.filter(b => b.state === 'live').map(b => b.mesh), false)[0]; return h ? B.find(b => b.mesh === h.object) : null; };
  function pop(b) {
    if (!b || b.state !== 'live') return; b.state = 'pop'; b.t = 0; pops++;
    const w = b.mesh.getWorldPosition(new THREE.Vector3()); burst(w, b.col);
    B.forEach(o => { if (o !== b && o.state === 'live') { const d = o.p.clone().sub(b.p), L = d.length(); if (L < 3.2) o.v.add(d.multiplyScalar(2.6 / (L * L + .4))); } });
    dispatchEvent(new CustomEvent('pop3d:pop', {detail: pops}));
  }
  const dragging = dragRotate(canvas, st, (x, y) => pop(pick(x, y)));
  window.pop3d = Object.assign(window.pop3d || {}, {popOne: () => { const l = B.filter(b => b.state === 'live'); pop(l[Math.floor(Math.random() * l.length)]); if (reduce) loop.once(); }});
  // callouts
  const tags = [...document.querySelectorAll('[data-tag]')], tv = new THREE.Vector3(); const byX = B.map((b, i) => i).sort((p, q) => B[p].home.x - B[q].home.x), byY = B.map((b, i) => i).sort((p, q) => B[p].home.y - B[q].home.y);
  const firstChrome = [...chromeIdx].find(i => i < N) ?? 1; const tagOf = [byX[N - 1], firstChrome, byY[0] === byX[N - 1] ? byY[1] : byY[0]];
  const gq = new THREE.Quaternion();
  const d3 = new THREE.Vector3(), lp = new THREE.Vector3(); const inv = new THREE.Matrix4();
  const loop = run(canvas, (dt, t) => {
    if (!dragging()) { st.ry += st.vy; st.vy *= .95; st.ry += dt * .09; st.rx += (0.06 - st.rx) * .02; }
    g.rotation.y = st.ry + (st.hover ? st.px * .08 : 0); g.rotation.x = st.rx + (st.hover ? -st.py * .05 : 0); g.position.y = Math.sin(t * .6) * .08;
    g.updateMatrixWorld(); inv.copy(g.matrixWorld).invert();
    let hb = null; if (st.hover && !dragging()) { hb = pick(st.px, st.py); canvas.style.cursor = hb ? 'pointer' : 'grab'; }
    for (let i = 0; i < N; i++) {
      const a = B[i]; if (a.state === 'pop') { a.t += dt; const k = a.t / .09; a.mesh.scale.setScalar(a.r * (1 + k * .28)); if (k >= 1) { a.mesh.visible = false; a.state = 'gone'; a.t = 0; } continue; }
      if (a.state === 'gone') { a.t += dt; if (a.t > 1) { a.state = 'live'; a.sc = 0; a.p.copy(a.home).add(lp.set((Math.random() - .5) * 2, -8, (Math.random() - .5) * 2).transformDirection(inv).multiplyScalar(8)); a.v.set(0, 0, 0); if (a.col) { a.col = PAL[Math.floor(Math.random() * PAL.length)]; a.mesh.material.color.set(a.col); a.mesh.material.sheenColor.set(a.col).lerp(tmpC.set('#fff'), .4); } a.mesh.visible = true; } continue; }
      a.sc += (1 - a.sc) * .08;
      d3.copy(a.home).sub(a.p); d3.x += Math.sin(t * .7 + a.ph) * .05; d3.y += Math.cos(t * .9 + a.ph * 1.7) * .07; a.v.addScaledVector(d3, dt * 9);
      if (a === hb) { lp.copy(ray.ray.direction).transformDirection(inv); a.v.addScaledVector(lp, dt * 5); }
      let sq = 0;
      for (let j = i + 1; j < N; j++) { const b = B[j]; if (b.state !== 'live') continue; d3.copy(a.p).sub(b.p); const L = d3.length() || .001, need = (a.r + b.r) * .9; if (L < need) { const f = (need - L); sq += f; b.sqn = (b.sqn || 0) + f; d3.multiplyScalar(f / L * 14 * dt); a.v.add(d3); b.v.sub(d3); } }
      a.v.multiplyScalar(Math.pow(.02, dt)); if (a.v.lengthSq() > 64) a.v.setLength(8); a.p.addScaledVector(a.v, dt);
      const tq = clamp((sq + (a.sqn || 0)) * 2.2 + a.v.length() * .05, 0, .22); a.sqn = 0; a.sq += (tq - a.sq) * .2;
      a.mesh.position.copy(a.p); const R0 = a.r * a.sc; a.mesh.scale.set(R0 * (1 + a.sq * .5), R0 * 1.1 * (1 - a.sq * .7), R0 * (1 + a.sq * .5));
    }
    for (let i = 0; i < CN; i++) { const q = P[i]; if (q.life <= 0) continue; q.life -= dt; q.v.y -= 9 * dt; q.v.multiplyScalar(Math.pow(.25, dt)); q.p.addScaledVector(q.v, dt); q.e.x += q.w.x * dt; q.e.y += q.w.y * dt; q.e.z += q.w.z * dt; S.setScalar(q.life > 0 ? Math.min(1, q.life * 2) : 0); cm.setMatrixAt(i, M.compose(q.p, Q.setFromEuler(q.e), S)); }
    cm.instanceMatrix.needsUpdate = true;
    const floorY = sh.position.y + .45;
    for (const rb of ribs) { const b = rb.b; rb.m.visible = b.state === 'live' && b.sc > .85; if (!rb.m.visible) continue; b.mesh.localToWorld(knotW.set(0, -1.4, 0)); rb.m.position.copy(knotW); rb.m.scale.set(1, Math.max(.15, (knotW.y - floorY) / rb.len), 1); rb.m.rotation.set(Math.sin(t * .7 + rb.ph) * .05, t * .25 + rb.ph, Math.cos(t * .6 + rb.ph) * .05); }
    r.render(s, c);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!(Math.round(t * 30) % 6)) { let fc = -1, fz = 1e9; const live = B.filter(o => o.state === 'live').map(o => o.mesh); for (const ci of chromeIdx) { if (ci >= N || B[ci].state !== 'live') continue; B[ci].mesh.getWorldPosition(tv); ray.set(c.position, tv.clone().sub(c.position).normalize()); const h = ray.intersectObjects(live, false)[0]; if (h && h.object === B[ci].mesh) { const dz = tv.distanceTo(c.position); if (dz < fz) { fz = dz; fc = ci; } } } chromeVis = fc >= 0; if (fc >= 0) tagOf[1] = fc; }
    tags.forEach((el, k) => { const b = B[tagOf[k] % N]; b.mesh.getWorldPosition(tv); tv.project(c); const tx = (tv.x + 1) / 2 * w; if (el.dataset.l0 == null) el.dataset.l0 = el.classList.contains('l') ? 1 : 0; el.classList.toggle('l', el.dataset.l0 === '1' ? tx > 230 : tx > w - 250); el.style.transform = `translate(${tx.toFixed(1)}px,${((1 - tv.y) / 2 * h).toFixed(1)}px)`; el.style.opacity = b.state === 'live' && (k !== 1 || chromeVis) ? 1 : 0; });
  });
  loop.once();
}

/* ---------- 2. configurator ---------- */
const SIZES = [{r: .21, w: .16}, {r: .14, w: .56}, {r: .068, w: .28}];
export function layout({shape = 'arch', size = 3, seed = 3}) {
  const R = rng(seed * 977 + shape.length * 31 + Math.round(size * 10)), out = []; let path, L, tube, dens, tries;
  const H = clamp(.5 * size + 1.05, 1.9, 2.75);
  if (shape === 'arch') { path = u => { const a = Math.PI * (1 - u); return [size / 2 * Math.cos(a), H * Math.sin(a) + .05, 0]; }; L = Math.PI * Math.sqrt((size * size / 4 + H * H) / 2); tube = .31; dens = 84; }
  else if (shape === 'column') { path = u => [Math.sin(u * 5) * .05, .12 + u * (size - .3), 0]; L = size; tube = .2; dens = 58; }
  else if (shape === 'cloud') { path = () => [(R() - .5) * size, 2.55 + (R() - .5) * .3, (R() - .5) * .7]; L = size * 1.25; tube = .3; dens = 60; }
  else { path = () => [(R() - .5) * size, .2 + R() * 2.05, 0]; L = size * 2.2; tube = .1; dens = 58; }
  tries = Math.round(L * dens * 2.6);
  for (let k = 0; k < tries && out.length < 900; k++) {
    const u = R(), p = path(u), pick = R(); const sz = pick < SIZES[0].w ? SIZES[0] : pick < SIZES[0].w + SIZES[1].w ? SIZES[1] : SIZES[2];
    const th = R() * 6.283, ph = Math.acos(2 * R() - 1), rr = tube * Math.cbrt(R());
    const x = p[0] + rr * Math.sin(ph) * Math.cos(th), y = Math.max(sz.r, p[1] + rr * Math.cos(ph)), z = p[2] + rr * Math.sin(ph) * Math.sin(th) * (shape === 'wall' ? .8 : 1);
    let ok = true; for (let i = 0; i < out.length; i++) { const o = out[i], dx = o.x - x, dy = o.y - y, dz = o.z - z, need = (o.r + sz.r) * .8; if (dx * dx + dy * dy + dz * dz < need * need) { ok = false; break; } }
    if (ok) out.push({x, y, z, r: sz.r, u, cx: p[0], cy: p[1], k: R()});
  }
  if (shape === 'column') out.push({x: 0, y: size + .22, z: 0, r: .34, u: 1, cx: 0, cy: size - .2, k: .5});
  return {items: out, H: shape === 'column' ? size + .56 : shape === 'cloud' ? 2.95 : shape === 'wall' ? 2.4 : H + .35, W: shape === 'column' ? .8 : size + .5};
}
function builder(canvas) {
  const {r, s, c} = stage(canvas, {fov: 26, cam: [0, 1.5, 12], look: [0, 1.3, 0], exposure: .95, key: 1.7, hemi: .5});
  const CAP = 900, g = new THREE.Group(); s.add(g);
  const lm = new THREE.InstancedMesh(balloonGeo(), latex('#ffffff'), CAP), chm = new THREE.InstancedMesh(balloonGeo(), chrome('#f6cf7a'), CAP);
  [lm, chm].forEach(m => { m.frustumCulled = false; m.count = 0; g.add(m); });
  const sh = shadowDisc(1, .42); sh.position.y = .005; g.add(sh);
  const fig = new THREE.Group(), fm = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .85, transparent: true, opacity: .92});
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.17, 1.02, 6, 20), fm); body.position.y = .69; const head = new THREE.Mesh(new THREE.SphereGeometry(.125, 24, 18), fm); head.position.y = 1.575; fig.add(body, head); g.add(fig);
  let items = [], born = 0, cfg = null; const tgt = {d: 12, y: 1.3}, cur = {d: 12, y: 1.3};
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), D = new THREE.Vector3(), col = new THREE.Color();
  function set(o) {
    cfg = o; const lay = layout(o); const R = rng(o.seed * 13 + 5); items = lay.items.map(it => { D.set(it.x - it.cx, it.y - it.cy + .12, it.z + (o.shape === 'wall' ? .5 : 0)); if (D.lengthSq() < 1e-4) D.set(0, 1, 0); D.normalize(); const ch = o.chrome && it.r < .2 && R() < .13; return {...it, q: new THREE.Quaternion().setFromUnitVectors(UP, D), ch, c: o.colors[Math.floor(R() * o.colors.length)]}; });
    let a = 0, b = 0; items.forEach(it => { if (it.ch) it.i = b++; else { it.i = a++; lm.setColorAt(it.i, col.set(it.c)); } }); lm.count = a; chm.count = b; if (lm.instanceColor) lm.instanceColor.needsUpdate = true;
    born = performance.now() / 1000; const fx = o.shape === 'column' ? -.85 : o.shape === 'cloud' ? 0 : -(o.size / 2 + .62); fig.position.set(fx, 0, o.shape === 'cloud' ? .1 : .25);
    const w = lay.W + (o.shape === 'cloud' ? 0 : 1.5), h = lay.H + .3; sh.scale.setScalar(Math.max(3, w * 1.5)); sh.position.x = o.shape === 'cloud' ? 0 : fx / 2 * .3;
    g.position.x = o.shape === 'cloud' ? 0 : -fx / 2 * .35;
    const fit = () => { const t = Math.tan(c.fov * Math.PI / 360); tgt.d = Math.max(h / (2 * t), w / (2 * t * c.aspect)) * 1.12 + 1; tgt.y = h / 2 - .05; }; fit(); set.fit = fit;
    if (reduce) { born = -10; cur.d = tgt.d; cur.y = tgt.y; loop.once(); }
    return {count: items.length, chrome: b};
  }
  const st = {ry: -.28, rx: 0, vy: 0, vx: 0, px: 0, py: 0, hover: false}; const dragging = dragRotate(canvas, st);
  new ResizeObserver(() => set.fit && set.fit()).observe(canvas);
  const loop = run(canvas, (dt, t) => {
    if (!dragging()) { st.ry += st.vy; st.vy *= .94; st.ry += (-.28 + Math.sin(t * .35) * .12 - st.ry) * .012; }
    st.ry = clamp(st.ry, -1.25, 1.25); g.rotation.y = st.ry;
    cur.d += (tgt.d - cur.d) * .08; cur.y += (tgt.y - cur.y) * .08; c.position.set(0, cur.y + .25, cur.d); c.lookAt(0, cur.y, 0);
    const age = performance.now() / 1000 - born;
    if (age < 2.4 || reduce) { for (const it of items) { const k = ease((age - it.u * .9 - it.k * .25) / .55); S.setScalar(it.r * k); (it.ch ? chm : lm).setMatrixAt(it.i, M.compose(V.set(it.x, it.y, it.z), it.q, S)); } lm.instanceMatrix.needsUpdate = chm.instanceMatrix.needsUpdate = true; }
    r.render(s, c);
  });
  return {set};
}

/* ---------- 3. night scene ---------- */
function night(canvas) {
  const {r, s, c, key, rim} = stage(canvas, {fov: 30, cam: [0, 0, 11], exposure: 1.1, key: .7, hemi: .12, dark: true});
  key.color.set('#c9a6ff'); rim.color.set('#ff2e88'); rim.intensity = 2.2;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.35, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const halo = new THREE.CanvasTexture(cv);
  const R = rng(21), B = [], g = new THREE.Group(); s.add(g); const kinds = ['pink', 'chrome', 'blue', 'chrome', 'pink', 'blue', 'mint'];
  for (let i = 0; i < 16; i++) {
    const kind = kinds[i % kinds.length], rad = .4 + R() * .42; let m;
    if (kind === 'chrome') { m = chrome('#ffe3f1'); m.envMapIntensity = 1.2; } else { const colr = kind === 'pink' ? '#ff2e88' : kind === 'blue' ? '#9b5cff' : kind === 'mint' ? '#3fe0a6' : '#f5efe4'; m = latex(colr); m.emissive = new THREE.Color(colr); m.emissiveIntensity = kind === 'white' ? .35 : .85; m.envMapIntensity = .5; }
    const mesh = new THREE.Mesh(balloonGeo(), m); mesh.scale.setScalar(rad); const b = {mesh, x: (i % 3 === 0 ? -4.2 + R() * 3 : .5 + R() * 4.6), y: (i / 16 - .5) * 11 + R(), z: -1 - R() * 5, sp: .12 + R() * .2, ph: R() * 6.28, rad}; g.add(mesh);
    if (kind !== 'chrome') { const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: halo, color: m.emissive, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: kind === 'white' ? .35 : .8})); sp.scale.setScalar(rad * 5.2); b.halo = sp; g.add(sp); }
    B.push(b);
  }
  const st = {px: 0, py: 0}; addEventListener('pointermove', e => { st.px = e.clientX / innerWidth * 2 - 1; st.py = e.clientY / innerHeight * 2 - 1; }, {passive: true});
  const loop = run(canvas, (dt, t) => {
    for (const b of B) { b.y += b.sp * dt; if (b.y > 6) b.y = -6; b.mesh.position.set(b.x + Math.sin(t * .4 + b.ph) * .25, b.y, b.z); b.mesh.rotation.z = Math.sin(t * .5 + b.ph) * .12; if (b.halo) b.halo.position.copy(b.mesh.position); }
    g.rotation.y += (st.px * .08 - g.rotation.y) * .04; g.rotation.x += (st.py * .05 - g.rotation.x) * .04;
    r.render(s, c);
  });
  loop.once();
}

/* ---------- boot ---------- */
function boot(id, fn) {
  const cv = document.getElementById(id); if (!cv) return;
  whenNear(cv, () => { try { const api = fn(cv); cv.classList.add('live'); if (api) { window.pop3d = Object.assign(window.pop3d || {}, api); dispatchEvent(new Event('pop3d:' + id)); } } catch (e) { console.warn('3D unavailable for ' + id, e); cv.classList.add('dead'); } });
}
window.pop3d = Object.assign(window.pop3d || {}, {layout});
dispatchEvent(new Event('pop3d:layout'));
boot('hero3d', hero);
boot('build3d', builder);
boot('night3d', night);
