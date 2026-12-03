// The Tin Horse Bar Co.: real-time 3D (hero cocktail, signature mixer, the horsebox at night).
// stage() sets up a lit renderer, lazy() defers init until a canvas is near the viewport,
// loop() pauses off-screen, dragRot() gives inertia drag, tags() pins HTML callouts to 3D points.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});

/* ---------- shared helpers ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const radialTex = stops => canvasTex(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, w, w); });
// A back-bar light rig: dark surround, tall strip lights for long vertical highlights on glass, a warm top box.
function barEnv(renderer, k = 1) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: new THREE.Color(0x16241e).multiplyScalar(k), side: THREE.BackSide})));
  const box = (w, h, pos, i, tint = 0xfff2dc) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(i * k), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box(12, 8, [0, 13, 3], 8); box(1.6, 14, [-10, 3, 6], 13); box(1.2, 14, [10, 4, 3], 9, 0xffdca8);
  box(2.4, 12, [-7, 3, -10], 7); box(2, 12, [8, 3, -9], 6, 0xffe6c0); box(16, 9, [0, 2, 14], 1.3); box(14, 14, [0, -11, 2], 1.6, 0xffd9a0);
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .025).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 28, cam = [0, 1, 7], look = [0, 0, 0], exposure = 1, alpha = true, envK = 1, wideFov = 0} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
  const s = new THREE.Scene(); s.environment = barEnv(r, envK);
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 120); c.position.set(...cam); c.lookAt(...look);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.fov = wideFov && c.aspect < 1 ? wideFov : fov; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, look: new THREE.Vector3(...look)};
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
function dragRot(el) {
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0};
  el.addEventListener('pointerdown', e => { st.down = true; st.lx = e.clientX; st.ly = e.clientY; el.classList.add('grabbing'); });
  addEventListener('pointerup', () => { st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.lx = e.clientX; st.ly = e.clientY; st.v = dx * .009; st.rot += st.v; st.tilt = Math.max(-.25, Math.min(.3, st.tilt + dy * .004)); });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.06; if (e.key === 'ArrowRight') st.v = .06; });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.03, dt); st.tilt *= Math.pow(.25, dt); } };
  return st;
}
// Pin HTML callouts to named 3D anchors (Object3D or Vector3 in world space).
function tags(host, camera, anchors) {
  const els = [...host.querySelectorAll('[data-a]')], v = new THREE.Vector3();
  return () => { const w = host.clientWidth, h = host.clientHeight;
    for (const el of els) { const a = anchors[el.dataset.a]; if (!a) continue; a.isObject3D ? a.getWorldPosition(v) : v.copy(a); v.project(camera);
      el.style.transform = `translate3d(${((v.x * .5 + .5) * w).toFixed(1)}px,${((-v.y * .5 + .5) * h).toFixed(1)}px,0)`; el.classList.add('pinned'); } };
}
const std = o => new THREE.MeshStandardMaterial(o), phys = o => new THREE.MeshPhysicalMaterial(o);
const BRASS = () => std({color: 0xc59a4a, metalness: 1, roughness: .26});

/* ---------- glassware ---------- */
function coupeProfile() {
  const y0 = 1.13, y1 = 1.66, R = .73, inner = [], outer = [[0, 0], [.48, 0], [.485, .018], [.15, .05], [.05, .12], [.036, .45], [.036, 1.0], [.07, 1.07]];
  for (let i = 0; i <= 14; i++) { const t = i / 14; inner.push([R * Math.pow(t, .44), y0 + (y1 - y0) * t]); }
  for (let i = 1; i <= 14; i++) { const t = i / 14; outer.push([(R + .03) * Math.pow(t, .44) + .004, y0 - .055 + (y1 - y0 + .055) * t]); }
  return {inner, outer};
}
const GLASS = {
  rocks: {outer: [[0, 0], [.5, 0], [.535, .03], [.6, 1.15]], inner: [[0, .2], [.455, .2], [.5, .25], [.565, 1.15]], fill: .84, ice: 'cube', scale: 1.28, lift: 0},
  highball: {outer: [[0, 0], [.43, 0], [.455, .03], [.5, 2.15]], inner: [[0, .15], [.39, .15], [.42, .19], [.467, 2.15]], fill: 1.9, ice: 'stack', scale: .98, lift: 0},
  coupe: {...coupeProfile(), fill: 1.58, ice: null, scale: 1.12, lift: 0},
};
const rAt = (pts, y) => { if (y <= pts[0][1]) return pts[0][0]; for (let i = 1; i < pts.length; i++) { const [r0, a] = pts[i - 1], [r1, b] = pts[i]; if (y <= b) return b === a ? r1 : lerp(r0, r1, (y - a) / (b - a)); } return pts[pts.length - 1][0]; };
function glassGeo(def) {
  const o = def.outer, i = def.inner, rim = o[o.length - 1][1], pts = o.map(p => new THREE.Vector2(p[0], p[1]));
  pts.push(new THREE.Vector2((o[o.length - 1][0] + i[i.length - 1][0]) / 2, rim + .014));
  for (let k = i.length - 1; k >= 0; k--) pts.push(new THREE.Vector2(i[k][0], i[k][1]));
  return new THREE.LatheGeometry(pts, 96);
}
function iceGeo(s) {
  const h = s / 2 - .05, r = .07, sh = new THREE.Shape();
  sh.moveTo(-h + r, -h); sh.lineTo(h - r, -h); sh.quadraticCurveTo(h, -h, h, -h + r); sh.lineTo(h, h - r); sh.quadraticCurveTo(h, h, h - r, h); sh.lineTo(-h + r, h); sh.quadraticCurveTo(-h, h, -h, h - r); sh.lineTo(-h, -h + r); sh.quadraticCurveTo(-h, -h, -h + r, -h);
  const g = new THREE.ExtrudeGeometry(sh, {depth: s - .1, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 4, curveSegments: 6}); g.translate(0, 0, -(s - .1) / 2); return g;
}
/* ---------- garnishes (built at the origin, then placed on the rim) ---------- */
function twist() {
  const pos = [], idx = [], n = 70, axis = new THREE.Vector3(.28, 1, .1).normalize(), u = new THREE.Vector3(1, 0, 0).cross(axis).normalize(), w = axis.clone().cross(u), c = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3(), tan = new THREE.Vector3(), side = new THREE.Vector3();
  const at = (t, o) => { const a = t * Math.PI * 2 * 1.6, rad = .085 + .03 * t; return o.copy(axis).multiplyScalar(t * .62 - .16).addScaledVector(u, Math.cos(a) * rad).addScaledVector(w, Math.sin(a) * rad); };
  for (let i = 0; i <= n; i++) { const t = i / n; at(t, c); at(Math.min(1, t + .01), p); at(Math.max(0, t - .01), q); tan.copy(p).sub(q).normalize();
    side.copy(axis).addScaledVector(tan, -axis.dot(tan)).normalize().multiplyScalar(.05 * Math.sin(Math.PI * Math.min(1, t * 6, (1 - t) * 6) / 2));
    pos.push(c.x + side.x, c.y + side.y, c.z + side.z, c.x - side.x, c.y - side.y, c.z - side.z); if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, std({color: 0xee7d1c, roughness: .5, side: THREE.DoubleSide, emissive: 0x4a1c00, emissiveIntensity: .35}));
}
function limeWheel() {
  const face = canvasTex(256, 256, (x, w) => { x.fillStyle = '#3f7a22'; x.beginPath(); x.arc(128, 128, 127, 0, 7); x.fill(); x.fillStyle = '#e6edb8'; x.beginPath(); x.arc(128, 128, 114, 0, 7); x.fill();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, b = a + Math.PI * 2 / 9 - .07; const g = x.createRadialGradient(128, 128, 10, 128, 128, 104); g.addColorStop(0, '#d5e58a'); g.addColorStop(1, '#93bd3d'); x.fillStyle = g; x.beginPath(); x.moveTo(128 + Math.cos(a + .2) * 12, 128 + Math.sin(a + .2) * 12); x.arc(128, 128, 104, a + .04, b); x.closePath(); x.fill(); } });
  const side = std({color: 0x3f7a22, roughness: .6}), cap = std({map: face, roughness: .35, emissive: 0x38501a, emissiveIntensity: .25});
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .04, 48), [side, cap, cap]); m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g;
}
function mint() {
  const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(.09, .03, .11, .2, 0, .32); sh.bezierCurveTo(-.11, .2, -.09, .03, 0, 0);
  const geo = new THREE.ShapeGeometry(sh, 10), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -2.2 * x * x + .55 * y * y - Math.abs(x) * .12); } geo.computeVertexNormals();
  const mat = std({color: 0x4c8a35, roughness: .5, side: THREE.DoubleSide, emissive: 0x12300c, emissiveIntensity: .5});
  [[0, .95, 1], [1.3, 1.05, .92], [2.5, 1.0, .96], [3.8, 1.1, .86], [5.1, .9, .9], [.7, .45, .62], [3.1, .5, .6]].forEach(([a, tilt, s]) => { const piv = new THREE.Group(), l = new THREE.Mesh(geo, mat); l.rotation.x = tilt; l.scale.setScalar(s); piv.rotation.y = a; piv.add(l); g.add(piv); });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .5, 6), mat); stem.position.y = -.25; g.add(stem); return g;
}
function cherryPick(R) {
  const g = new THREE.Group(), pick = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, R * 2 + .5, 8), BRASS()); pick.rotation.z = Math.PI / 2; g.add(pick);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 10), BRASS()); knob.position.x = R + .25; g.add(knob);
  const ch = new THREE.Mesh(new THREE.SphereGeometry(.125, 32, 24), phys({color: 0x7a0c1c, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, emissive: 0x2a0006, emissiveIntensity: .5})); ch.position.set(-R * .2, -.02, 0); ch.scale.y = .93; g.add(ch); return g;
}

/* ---------- the cocktail ---------- */
class Cocktail {
  constructor(scene, {glass = 'rocks', top = '#c8482a', bottom = '#b33410', fizz = false, garnish = 'twist'} = {}) {
    this.root = new THREE.Group(); scene.add(this.root); this.spin = new THREE.Group(); this.root.add(this.spin);
    this.glassMat = phys({color: 0xffffff, transmission: 1, thickness: .22, ior: 1.5, roughness: .015, metalness: 0, envMapIntensity: 1.35, specularIntensity: 1});
    this.liqMat = phys({vertexColors: true, roughness: .05, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.1, side: THREE.DoubleSide});
    this.liqMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * .62;'); };
    this.iceMat = phys({color: 0xffffff, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.7, emissiveIntensity: .3});
    this.liq = new THREE.Mesh(new THREE.BufferGeometry(), this.liqMat); this.spin.add(this.liq);
    this.stream = new THREE.Mesh(new THREE.CylinderGeometry(.028, .02, 1, 10), new THREE.MeshBasicMaterial({color: 0xffffff})); this.stream.visible = false; this.spin.add(this.stream);
    // coaster, contact shadow, light pool
    const cp = [[0, 0], [.94, 0], [.965, .018], [.94, .05], [.85, .05], [.84, .036], [.7, .036], [.69, .05], [.5, .05], [.49, .04], [0, .04]].map(p => new THREE.Vector2(p[0], p[1]));
    this.coaster = new THREE.Mesh(new THREE.LatheGeometry(cp, 80), BRASS()); this.coaster.position.y = -.052; this.spin.add(this.coaster);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(0,0,0,.6)'], [.42, 'rgba(0,0,0,.34)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = -.07; this.root.add(sh);
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(255,255,255,.75)'], [.5, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); this.pool.rotation.x = -Math.PI / 2; this.pool.position.set(.1, .002, .12); this.spin.add(this.pool);
    // bubbles ride just inside the glass wall
    this.nB = 46; this.bub = new THREE.InstancedMesh(new THREE.SphereGeometry(.014, 8, 6), new THREE.MeshBasicMaterial({color: 0xffffff}), this.nB); this.bub.visible = false; this.bub.frustumCulled = false; this.spin.add(this.bub);
    this.bd = Array.from({length: this.nB}, () => ({a: Math.random() * 6.283, y: Math.random(), v: .25 + Math.random() * .5, s: .5 + Math.random()}));
    this.cTop = new THREE.Color(top); this.cBot = new THREE.Color(bottom); this.fizz = fizz; this.level = reduce ? 1 : .0; this.pouring = !reduce; this.pT = reduce ? 9 : -.5; this.garn = null; this.ice = []; this.m4 = new THREE.Matrix4();
    this.anchor = {ice: new THREE.Object3D(), garnish: new THREE.Object3D(), base: new THREE.Object3D()}; Object.values(this.anchor).forEach(a => this.spin.add(a));
    this.setGlass(glass); this.setGarnish(garnish); this.paint();
  }
  setGlass(kind) {
    this.kind = kind; const d = this.def = GLASS[kind];
    if (this.glass) { this.spin.remove(this.glass); this.glass.geometry.dispose(); }
    this.glass = new THREE.Mesh(glassGeo(d), this.glassMat); this.glass.renderOrder = 2; this.spin.add(this.glass);
    this.ice.forEach(m => this.spin.remove(m)); this.ice = [];
    const yb = d.inner[0][1], add = (s, y, r) => { const m = new THREE.Mesh(iceGeo(s), this.iceMat); m.position.set(r[3] || 0, y, r[4] || 0); m.rotation.set(r[0], r[1], r[2]); m.userData.y = y; this.spin.add(m); this.ice.push(m); };
    if (d.ice === 'cube') add(.66, yb + .36, [.12, .5, .06]);
    if (d.ice === 'stack') { add(.52, yb + .27, [0, .3, 0, .02, 0]); add(.5, yb + .8, [.22, 1.1, .1, -.03, .03]); add(.5, yb + 1.36, [-.16, .2, .2, .03, -.02]); }
    this.root.scale.setScalar(d.scale); this.rim = d.outer[d.outer.length - 1][1]; this.R = d.inner[d.inner.length - 1][0];
    this.anchor.ice.position.set(-this.R * .45, d.ice ? d.fill - .05 : d.fill - .08, this.R * .55); this.anchor.base.position.set(-.8, -.03, .5);
    if (this.garnKind) this.setGarnish(this.garnKind); this.buildLiquid();
  }
  setGarnish(kind) {
    this.garnKind = kind; if (this.garn) this.spin.remove(this.garn); this.garn = null; const R = this.R, rim = this.rim; let g = null;
    if (kind === 'twist') { g = twist(); g.position.set(R * .78, rim - .06, R * .1); g.scale.setScalar(this.kind === 'coupe' ? .9 : 1.05); }
    if (kind === 'lime') { g = limeWheel(); g.position.set(R - .01, rim + .1, 0); g.rotation.y = .0; }
    if (kind === 'mint') { g = mint(); g.position.set(R * .42, this.def.fill + (this.def.ice ? .2 : .06), -R * .3); g.rotation.z = -.25; g.scale.setScalar(this.kind === 'coupe' ? .8 : 1); }
    if (kind === 'cherry') { g = cherryPick(R); g.position.set(0, rim + .02, R * .15); g.rotation.y = .5; g.rotation.z = .0; }
    if (g) { this.garn = g; this.spin.add(g); }
    this.anchor.garnish.position.set(R * (kind === 'cherry' ? -.1 : .8), rim + (kind === 'mint' ? .2 : .25), kind === 'cherry' ? R * .2 : 0);
  }
  setDrink(top, bottom, fizz) { this.cTop.set(top); this.cBot.set(bottom); this.fizz = fizz; this.paint(); this.buildLiquid(); }
  paint() { this.iceMat.color.set(0xf2f8fa).lerp(this.cTop, .66); this.iceMat.emissive = this.cTop.clone().multiplyScalar(.42); this.stream.material.color.copy(this.cTop); this.pool.material.color.copy(this.cTop).lerp(new THREE.Color(0xffe2b0), .35); this.bub.material.color.set(0xffffff).lerp(this.cTop, .25); }
  pour() { if (reduce) { this.level = 1; this.buildLiquid(); return; } this.level = 0; this.pT = -.25; this.pouring = true; this.buildLiquid(); }
  buildLiquid() {
    const d = this.def, yb = d.inner[0][1], L = lerp(yb + .01, d.fill, this.level), pts = [new THREE.Vector2(0, yb + .004)];
    for (const [r, y] of d.inner) if (y < L - .02 && r > 0) pts.push(new THREE.Vector2(Math.max(.001, r - .014), y + .004));
    const rl = Math.max(.02, rAt(d.inner, L) - .014); pts.push(new THREE.Vector2(rl, L - .02), new THREE.Vector2(rl, L + .012), new THREE.Vector2(Math.max(.01, rl - .035), L), new THREE.Vector2(0, L));
    const g = new THREE.LatheGeometry(pts, 72), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - yb) / (d.fill - yb); c.copy(this.cBot).lerp(this.cTop, sm(.02, .5, t)); if (p.getY(i) >= L - .001) c.lerp(new THREE.Color(0xffffff), .1); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.liq.geometry.dispose(); this.liq.geometry = g; this.liq.visible = this.level > .004; this.L = L;
  }
  tick(dt, T) {
    const d = this.def, yb = d.inner[0][1];
    if (this.pouring) { this.pT += dt; const k = Math.min(1, Math.max(0, this.pT / 1.5)); this.level = 1 - Math.pow(1 - k, 2.2); this.buildLiquid();
      const top = this.rim + 2.4, on = this.pT > -.2 && k < .97; this.stream.visible = on; if (on) { const h = top - this.L; this.stream.scale.set(1 + Math.sin(T * 40) * .08, h, 1); this.stream.position.set(d.ice ? -this.R * .45 : 0, this.L + h / 2, d.ice ? this.R * .2 : 0); }
      if (k >= 1) { this.pouring = false; this.stream.visible = false; } }
    this.ice.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(T * 1.1 + i * 2) * .008 + (this.level - 1) * .05; m.rotation.y += dt * .05 * (i % 2 ? 1 : -1); });
    const fz = this.fizz && this.level > .1; this.bub.visible = fz;
    if (fz) { for (let i = 0; i < this.nB; i++) { const b = this.bd[i]; b.y += dt * b.v * .55; if (b.y > 1) { b.y = 0; b.a = Math.random() * 6.283; }
        const y = lerp(yb + .03, this.L - .01, b.y), r = Math.max(.01, rAt(d.inner, y) - .007); this.m4.makeScale(b.s, b.s, b.s).setPosition(Math.cos(b.a + y * .4) * r, y, Math.sin(b.a + y * .4) * r); this.bub.setMatrixAt(i, this.m4); } this.bub.instanceMatrix.needsUpdate = true; }
  }
}
// Deco backdrop: page-coloured ground with a soft glow and a fine sunburst, so the glass has something to refract.
function backdrop(ground, glow) {
  const tex = canvasTex(1024, 1024, (x, w) => { x.fillStyle = ground; x.fillRect(0, 0, w, w); const g = x.createRadialGradient(512, 512, 0, 512, 512, 190); g.addColorStop(0, glow); g.addColorStop(1, ground); x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.translate(512, 512); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r1 = 78, r2 = i % 4 === 0 ? 215 : i % 2 === 0 ? 178 : 150; const lg = x.createLinearGradient(Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2); lg.addColorStop(0, 'rgba(201,164,92,.34)'); lg.addColorStop(1, 'rgba(201,164,92,0)'); x.strokeStyle = lg; x.lineWidth = i % 4 === 0 ? 1.6 : 1; x.beginPath(); x.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); x.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); x.stroke(); }
    x.strokeStyle = 'rgba(201,164,92,.22)'; x.lineWidth = 1; [78, 84].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({map: tex, toneMapped: false})); m.position.set(0, .2, -5.5); return m;
}
function drinkStage(canvas, ground, glow, opts) {
  const st = stage(canvas, {fov: 26, cam: [0, 1.25, 7.4], look: [0, .12, 0], exposure: 1.05, alpha: false});
  st.s.background = new THREE.Color(ground); st.s.add(backdrop(ground, glow));
  const key = new THREE.DirectionalLight(0xfff0d8, 1.5); key.position.set(-3, 6, 5); st.s.add(key);
  const rim = new THREE.DirectionalLight(0xffc98a, 1.2); rim.position.set(4, 2.5, -4); st.s.add(rim);
  const drink = new Cocktail(st.s, opts); return {...st, drink};
}
const centre = d => { d.root.position.y = -(d.rim * d.def.scale) / 2 + (d.kind === 'coupe' ? -.12 : d.kind === 'highball' ? -.1 : .02); };

/* ---------- hero ---------- */
lazy(document.getElementById('hero3d'), () => {
  const canvas = document.getElementById('hero3d'), {r, s, c, look, drink} = drinkStage(canvas, '#0f2b23', '#1f5241', {glass: 'rocks', top: '#d2562a', bottom: '#a8280f', garnish: 'twist'});
  centre(drink); const drag = dragRot(canvas), pin = tags(canvas.parentElement, c, drink.anchor), base = c.position.clone();
  window.__thHero = {drink};
  loop(canvas, (dt, T) => { drag.step(dt); drink.tick(dt, T); drink.spin.rotation.y = drag.rot + (reduce ? .5 : T * .16) + .5; drink.root.rotation.x = drag.tilt * .5;
    c.position.set(base.x + mouse.x * .5, base.y - mouse.y * .3, base.z); c.lookAt(look); r.render(s, c); pin(); });
});

/* ---------- signature mixer ---------- */
lazy(document.getElementById('mix3d'), () => {
  const canvas = document.getElementById('mix3d'), cfg = window.__thMix || {glass: 'highball', top: '#d98a3a', bottom: '#d9661f', fizz: true, garnish: 'twist'};
  const {r, s, c, look, drink} = drinkStage(canvas, '#0a1f19', '#18463a', cfg); centre(drink); const drag = dragRot(canvas), base = c.position.clone(); let cur = {...cfg};
  addEventListener('th:mix', e => { const n = e.detail; if (n.glass !== cur.glass) { drink.setGlass(n.glass); centre(drink); } if (n.garnish !== cur.garnish || n.glass !== cur.glass) drink.setGarnish(n.garnish); drink.setDrink(n.top, n.bottom, n.fizz); cur = {...n}; if (!n.quiet) drink.pour(); });
  loop(canvas, (dt, T) => { drag.step(dt); drink.tick(dt, T); drink.spin.rotation.y = drag.rot + (reduce ? .4 : T * .12) + .4; drink.root.rotation.x = drag.tilt * .5; c.position.set(base.x + mouse.x * .3, base.y - mouse.y * .2, base.z); c.lookAt(look); r.render(s, c); });
});

/* ---------- the horsebox at night ---------- */
lazy(document.getElementById('box3d'), () => {
  const canvas = document.getElementById('box3d'), sec = canvas.closest('section'), {r, s, c} = stage(canvas, {fov: 30, wideFov: 50, exposure: 1.1, envK: .16});
  const paint = phys({color: 0x1d4a3a, roughness: .42, clearcoat: .7, clearcoatRoughness: .25, side: THREE.DoubleSide}), cream = std({color: 0xe9dfc8, roughness: .55, side: THREE.DoubleSide}), brass = BRASS(), dark = std({color: 0x121512, roughness: .8}), wood = std({color: 0x6b4526, roughness: .6});
  const g = new THREE.Group(); s.add(g);
  const bx = (w, h, d, x, y, z, m, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };
  const X0 = -1.6, X1 = 1.4, Z = .85, Y0 = .5, Y1 = 2.2, HX0 = -1.2, HX1 = .9, HY0 = 1.2, HY1 = 2.0, t = .05;
  bx(X1 - X0, HY0 - Y0, t, (X0 + X1) / 2, (Y0 + HY0) / 2, Z, paint); bx(X1 - X0, Y1 - HY1, t, (X0 + X1) / 2, (HY1 + Y1) / 2, Z, paint);
  bx(HX0 - X0, HY1 - HY0, t, (X0 + HX0) / 2, (HY0 + HY1) / 2, Z, paint); bx(X1 - HX1, HY1 - HY0, t, (HX1 + X1) / 2, (HY0 + HY1) / 2, Z, paint);
  bx(X1 - X0, Y1 - Y0, t, (X0 + X1) / 2, (Y0 + Y1) / 2, -Z, paint); bx(t, Y1 - Y0, Z * 2, X0, (Y0 + Y1) / 2, 0, paint); bx(X1 - X0, t, Z * 2, (X0 + X1) / 2, Y0, 0, dark);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(Z, Z, Y1 - Y0, 40, 1, true, 0, Math.PI), paint); nose.position.set(X1, (Y0 + Y1) / 2, 0); g.add(nose);
  const noseBand = new THREE.Mesh(new THREE.CylinderGeometry(Z + .006, Z + .006, .05, 40, 1, true, 0, Math.PI), cream); noseBand.position.set(X1, 1.06, 0); g.add(noseBand);
  const rs = new THREE.Shape(); rs.moveTo(X0 - .05, -Z - .04); rs.lineTo(X1, -Z - .04); rs.absarc(X1, 0, Z + .04, -Math.PI / 2, Math.PI / 2, false); rs.lineTo(X0 - .05, Z + .04); rs.closePath();
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, {depth: .05, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 24}), cream); roof.rotation.x = -Math.PI / 2; roof.position.y = Y1 + .01; roof.scale.y = -1; g.add(roof);
  bx(X1 - X0, .05, .012, (X0 + X1) / 2, 1.06, Z + .03, cream); bx(HX1 - HX0 + .12, .03, .02, (HX0 + HX1) / 2, HY1 + .03, Z + .03, brass);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .16), new THREE.MeshBasicMaterial({map: canvasTex(1024, 146, (x, w, h) => { x.fillStyle = '#d4b06a'; x.font = '300 78px "Josefin Sans", Futura, "Century Gothic", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '14px'; x.fillText('THE TIN HORSE', w / 2, h / 2 + 6); }), transparent: true, alphaTest: .2})); sign.position.set(.8, .8, Z + .032); g.add(sign);
  // interior
  const glowMat = new THREE.MeshBasicMaterial({color: 0x000000}); const back = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 - .1, Y1 - Y0 - .1), glowMat); back.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, -Z + .04); g.add(back);
  bx(HX1 - HX0, .04, .5, (HX0 + HX1) / 2, HY0 - .02, Z - .26, wood); const ledge = bx(HX1 - HX0 + .1, .035, .3, (HX0 + HX1) / 2, HY0 - .02, Z + .16, wood); bx(HX1 - HX0 + .1, .04, .015, (HX0 + HX1) / 2, HY0 - .02, Z + .315, brass);
  [1.5, 1.8].forEach(y => bx(HX1 - HX0 - .2, .025, .16, (HX0 + HX1) / 2, y, -Z + .14, wood));
  const bottleMats = [0xb86a22, 0x2f6b46, 0xd9d2bf, 0x7a2a16, 0xc9a03c].map(col => std({color: col, roughness: .25, emissive: col, emissiveIntensity: 0})), bottles = [];
  for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) { const h = .17 + ((i * 7 + k * 3) % 5) * .018, m = bottleMats[(i * 3 + k) % 5], b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .036, h, 10), m); b.position.set(HX0 + .2 + i * .145, (k ? 1.8 : 1.5) + .012 + h / 2, -Z + .14); g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(.011, .014, .07, 8), m); n.position.set(b.position.x, b.position.y + h / 2 + .03, b.position.z); g.add(n); }
  for (let i = 0; i < 3; i++) { const tp = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .2, 8), brass); tp.position.set(HX0 + .3 + i * .16, HY0 + .1, Z - .3); g.add(tp); const hd = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .12, 8), brass); hd.rotation.x = Math.PI / 2; hd.position.set(tp.position.x, HY0 + .19, Z - .25); g.add(hd); }
  for (let i = 0; i < 5; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(.035, .028, .09, 12), std({color: 0xdfe9e4, roughness: .1, metalness: .1, emissive: 0xffc070, emissiveIntensity: .0})); cup.position.set(.05 + i * .13, HY0 + .045, Z + .14); g.add(cup); bottles.push(cup.material); }
  // hatch (hinged at the top, lifts into an awning)
  const hinge = new THREE.Group(); hinge.position.set((HX0 + HX1) / 2, HY1, Z + .03); g.add(hinge);
  const hw = HX1 - HX0 + .06, hh = HY1 - HY0 + .04; bx(hw, hh, .035, 0, -hh / 2, 0, paint, hinge); bx(hw - .1, hh - .1, .01, 0, -hh / 2, -.022, cream, hinge); bx(hw, .03, .05, 0, -hh, 0, brass, hinge);
  // running gear
  bx(X1 - X0 + .3, .09, 1.2, (X0 + X1) / 2 + .1, Y0 - .08, 0, dark);
  [-1, 1].forEach(k => { const wx = -.25, wz = k * (Z + .12), ty = new THREE.Mesh(new THREE.TorusGeometry(.27, .125, 14, 36), std({color: 0x0b0c0b, roughness: .9})); ty.position.set(wx, .395, wz); g.add(ty);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.165, .165, .2, 24), cream); hub.rotation.x = Math.PI / 2; hub.position.set(wx, .395, wz); g.add(hub); const capm = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .23, 16), brass); capm.rotation.x = Math.PI / 2; capm.position.copy(hub.position); g.add(capm);
    const mg = new THREE.Mesh(new THREE.TorusGeometry(.47, .04, 8, 28, Math.PI), paint); mg.position.set(wx, .42, wz); mg.scale.z = 4.5; g.add(mg); });
  const fx = X1 + Z; [-1, 1].forEach(k => { const a = new THREE.Mesh(new THREE.BoxGeometry(1.25, .06, .06), dark); a.position.set(fx + .45, .5, k * .2); a.rotation.y = k * .33; g.add(a); });
  bx(.3, .08, .1, fx + 1.1, .52, 0, dark); const ball = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), brass); ball.position.set(fx + 1.25, .55, 0); g.add(ball);
  const jp = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .5, 8), dark); jp.position.set(fx + .8, .3, 0); g.add(jp); const jw = new THREE.Mesh(new THREE.TorusGeometry(.07, .035, 8, 16), dark); jw.position.set(fx + .8, .1, 0); g.add(jw);
  // barrels as poseur tables
  const bp = [[0, 0], [.27, 0], [.31, .2], [.335, .45], [.31, .7], [.27, .9], [0, .9]].map(p => new THREE.Vector2(p[0], p[1]));
  [[-3.0, 2.0], [-3.9, 1.0]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.LatheGeometry(bp, 28), wood); b.position.set(x, 0, z); g.add(b); [.14, .76].forEach(y => { const hp = new THREE.Mesh(new THREE.TorusGeometry(.305, .012, 6, 28), brass); hp.rotation.x = Math.PI / 2; hp.position.set(x, y, z); g.add(hp); }); });
  // ground with a soft edge, and the warm pool the hatch throws
  const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 56), new THREE.MeshStandardMaterial({color: 0x13241c, roughness: 1, transparent: true, alphaMap: radialTex([[0, '#fff'], [.6, '#fff'], [1, '#000']])})); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(255,176,90,.5)'], [.5, 'rgba(255,160,70,.14)'], [1, 'rgba(255,160,70,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0})); pool.rotation.x = -Math.PI / 2; pool.position.set(-.15, .012, 2.2); g.add(pool);
  // festoons
  const pole = (x, z, h) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.022, .03, h, 8), dark); p.position.set(x, h / 2, z); g.add(p); };
  pole(-4.6, .6, 3.0); pole(4.6, .5, 3.0);
  const swags = [[new THREE.Vector3(X0 + .05, Y1 + .08, Z), new THREE.Vector3(-4.6, 3.0, .6)], [new THREE.Vector3(X1 - .1, Y1 + .08, Z), new THREE.Vector3(4.6, 3.0, .5)], [new THREE.Vector3(X0 + .05, Y1 + .08, Z), new THREE.Vector3(X1 - .1, Y1 + .08, Z)]], bulbsP = [];
  swags.forEach(([a, b], si) => { const n = si === 2 ? 9 : 11, sag = si === 2 ? .0 : .5, lp = []; for (let i = 0; i <= 40; i++) { const k = i / 40, p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k); lp.push(p); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(lp), new THREE.LineBasicMaterial({color: 0x0a0a0a})));
    for (let i = 1; i < n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k) + .05; if (si === 2) p.z += .34; bulbsP.push(p); } });
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.04, 10, 8), new THREE.MeshBasicMaterial({color: 0xffffff}), bulbsP.length), m4 = new THREE.Matrix4(), bc = new THREE.Color(); bulbsP.forEach((p, i) => { bulbs.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)); bulbs.setColorAt(i, bc.set(0x1a1814)); }); g.add(bulbs);
  const haloG = new THREE.BufferGeometry().setFromPoints(bulbsP), hcol = new Float32Array(bulbsP.length * 3); haloG.setAttribute('color', new THREE.BufferAttribute(hcol, 3));
  const halos = new THREE.Points(haloG, new THREE.PointsMaterial({size: .6, map: radialTex([[0, 'rgba(255,214,150,1)'], [.25, 'rgba(255,170,80,.4)'], [1, 'rgba(255,150,60,0)']]), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); g.add(halos);
  // stars
  const sp = []; for (let i = 0; i < 140; i++) sp.push(new THREE.Vector3((Math.random() - .5) * 60, 2 + Math.random() * 22, -22 - Math.random() * 10)); const stars = new THREE.Points(new THREE.BufferGeometry().setFromPoints(sp), new THREE.PointsMaterial({size: .09, color: 0xdfe8ff, transparent: true, opacity: .8})); s.add(stars);
  // lights
  s.add(new THREE.HemisphereLight(0x8fb4d0, 0x0a1410, .5)); const moon = new THREE.DirectionalLight(0xb8d0ff, .9); moon.position.set(-5, 7, -3); s.add(moon); const fill = new THREE.DirectionalLight(0x9fc4b4, .35); fill.position.set(3, 3, 8); s.add(fill);
  const inL = new THREE.PointLight(0xffb060, 0, 9, 1.6); inL.position.set(-.15, 1.75, .35); g.add(inL); const outL = new THREE.PointLight(0xffc27a, 0, 12, 1.5); outL.position.set(-.2, 2.9, 2.2); g.add(outL);
  // dimension lines
  const dm = new THREE.LineBasicMaterial({color: 0xd4b06a, transparent: true, opacity: 0}), seg = [], L = (a, b) => seg.push(new THREE.Vector3(...a), new THREE.Vector3(...b));
  const lx0 = X0, lx1 = fx + 1.3, lz = 1.75; L([lx0, .03, lz], [lx1, .03, lz]); L([lx0, .03, lz - .12], [lx0, .03, lz + .12]); L([lx1, .03, lz - .12], [lx1, .03, lz + .12]);
  const hx = X0 - .45; L([hx, 0, Z], [hx, Y1 + .1, Z]); L([hx - .1, 0, Z], [hx + .1, 0, Z]); L([hx - .1, Y1 + .1, Z], [hx + .1, Y1 + .1, Z]);
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), dm));
  const pin = tags(canvas.parentElement, c, {len: new THREE.Vector3((lx0 + lx1) / 2, .03, lz), hgt: new THREE.Vector3(hx, 1.3, Z), hatch: new THREE.Vector3(HX1 - .1, HY1 + .25, Z + .6)}), tagEls = [...canvas.parentElement.querySelectorAll('[data-a]')];
  const steps = [...sec.querySelectorAll('[data-step]')], look = new THREE.Vector3(.35, 1.2, .2); let p = reduce ? .78 : 0, lastT = performance.now();
  const prog = () => { const b = sec.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))); };
  loop(canvas, (dt, T) => {
    const nowT = performance.now(), el = Math.min(.5, (nowT - lastT) / 1000); lastT = nowT; if (!reduce) p += (prog() - p) * (1 - Math.exp(-el * 6));
    const on = sm(.04, .34, p), open = sm(.2, .56, p), dims = sm(.68, .82, p), a = lerp(.72, -.2, sm(0, 1, p)), R = (c.aspect < 1 ? 12.5 : 10.6), h = lerp(2.9, 2.1, sm(0, 1, p));
    c.position.set(Math.sin(a) * R + .35, h + mouse.y * -.25, Math.cos(a) * R); c.lookAt(look);
    hinge.rotation.x = -open * 1.78; inL.intensity = on * open * 16 + on * 1.5; outL.intensity = on * 9; pool.material.opacity = on * (.25 + open * .75);
    glowMat.color.setRGB(.55 * on * (.3 + open * .7), .3 * on * (.3 + open * .7), .11 * on * (.3 + open * .7)); bottleMats.forEach(m => m.emissiveIntensity = on * open * .55); bottles.forEach(m => m.emissiveIntensity = on * open * .4);
    for (let i = 0; i < bulbsP.length; i++) { const k = sm(i / bulbsP.length * .7, i / bulbsP.length * .7 + .3, on), fl = 1 + Math.sin(T * 3 + i * 1.7) * .05; bulbs.setColorAt(i, bc.setRGB(.1 + 1.5 * k * fl, .09 + 1.15 * k * fl, .08 + .62 * k * fl)); hcol[i * 3] = k * fl; hcol[i * 3 + 1] = k * .78 * fl; hcol[i * 3 + 2] = k * .45 * fl; }
    bulbs.instanceColor.needsUpdate = true; haloG.attributes.color.needsUpdate = true; dm.opacity = dims * .9;
    r.render(s, c); pin(); tagEls.forEach(el => el.classList.toggle('on', dims > .5));
    const si = p < .3 ? 0 : p < .66 ? 1 : 2; steps.forEach((el, i) => el.classList.toggle('on', i === si));
  });
});
