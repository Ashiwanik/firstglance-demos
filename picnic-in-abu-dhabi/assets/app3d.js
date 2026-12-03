// Meadowlark Picnics: real-time clay diorama (hero, configurator, dusk proposal).
// One factory, diorama(canvas, opts), builds a lit miniature picnic whose pieces drop in and out,
// whose guest count re-lays the table, and whose sun moves from midday to dusk.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- shared helpers (same contract as the pilot) ---------- */
function lazy(el, init) {
  if (!el) return;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); try { init(); el.closest('.stage3d')?.classList.add('live'); } catch (err) { console.warn('3D unavailable', err); } } }, {rootMargin: '400px'});
  io.observe(el);
}
function loop(el, fn) {
  let vis = true, last = performance.now(), T = 0;
  new IntersectionObserver(es => vis = es[0].isIntersecting, {rootMargin: '120px'}).observe(el);
  (function f(now) { requestAnimationFrame(f); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!vis || document.hidden) return; T += dt; fn(dt, T); })(last);
}
function dragRot(el) {
  const st = {v: 0, rot: 0, down: false, lx: 0, used: false};
  el.addEventListener('pointerdown', e => { st.down = true; st.used = true; st.lx = e.clientX; el.classList.add('grabbing'); });
  addEventListener('pointerup', () => { st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx; st.lx = e.clientX; st.v = dx * .008; st.rot += st.v; });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { st.v = -.05; st.used = true; } if (e.key === 'ArrowRight') { st.v = .05; st.used = true; } });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.04, dt); } };
  return st;
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const glowTex = (inner, outer) => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(.35, outer); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });

/* ---------- palette and materials: matte, slightly chalky ---------- */
const C = {grass: 0x86b866, grassD: 0x669a52, sand: 0xe9d3a6, soil: 0xe9e0d0, linen: 0xf7f0e0, butter: 0xf2cf72, sage: 0xa3b790, peach: 0xf0ae94, apricot: 0xe89a6c, cream: 0xfaf4e6,
  timber: 0xead9bd, timberD: 0xc9a273, wicker: 0xc8975a, plum: 0x8a5378, olive: 0x4a5a3c, bronze: 0x5b4a36, berry: 0xd9605a, leaf: 0x7f9a66};
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: .92, metalness: 0, ...o});

/* ---------- geometry helpers ---------- */
function rbox(w, h, d, b = .025, cr = .07) { // rounded box, base at y = 0
  const W = w - 2 * b, D = d - 2 * b, c = Math.max(.001, Math.min(cr, W / 2, D / 2)), s = new THREE.Shape();
  s.moveTo(-W / 2 + c, -D / 2); s.lineTo(W / 2 - c, -D / 2); s.quadraticCurveTo(W / 2, -D / 2, W / 2, -D / 2 + c); s.lineTo(W / 2, D / 2 - c); s.quadraticCurveTo(W / 2, D / 2, W / 2 - c, D / 2);
  s.lineTo(-W / 2 + c, D / 2); s.quadraticCurveTo(-W / 2, D / 2, -W / 2, D / 2 - c); s.lineTo(-W / 2, -D / 2 + c); s.quadraticCurveTo(-W / 2, -D / 2, -W / 2 + c, -D / 2);
  const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(.001, h - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6});
  g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g;
}
const UP = new THREE.Vector3(0, 1, 0);
function stick(a, b, r, m) { const d = new THREE.Vector3().subVectors(b, a), me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), m); me.position.copy(a).addScaledVector(d, .5); me.quaternion.setFromUnitVectors(UP, d.clone().normalize()); return me; }
function cushionGeo() {
  const g = new THREE.SphereGeometry(.5, 28, 18), p = g.attributes.position, f = v => Math.sign(v) * Math.pow(Math.abs(v) * 2, .5) / 2;
  for (let i = 0; i < p.count; i++) { const x = f(p.getX(i)), z = f(p.getZ(i)), e = Math.max(Math.abs(x), Math.abs(z)) * 2; p.setXYZ(i, x, p.getY(i) * .4 * (1 - .42 * e * e), z); }
  g.computeVertexNormals(); return g;
}
function striped(geo, a, b, vertsPerSeg) { // flat alternating stripes around a cone or cylinder
  const g = geo.toNonIndexed(), n = g.attributes.position.count, col = new Float32Array(n * 3), ca = new THREE.Color(a), cb = new THREE.Color(b);
  for (let i = 0; i < n; i++) { const c = Math.floor(i / vertsPerSeg) % 2 ? cb : ca; col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

/* ---------- textures ---------- */
let TX;
function textures() {
  if (TX) return TX;
  const speck = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 222 + Math.random() * 33 | 0; x.fillStyle = `rgba(${v},${v},${v - 6},.55)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, [5, 5]);
  const gingham = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#faf3e2'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(236,196,96,.5)'; for (let i = 0; i < 8; i += 2) { x.fillRect(i * 32, 0, 32, h); x.fillRect(0, i * 32, w, 32); } });
  gingham.wrapS = gingham.wrapT = THREE.RepeatWrapping;
  const planks = canvasTex(256, 128, (x, w, h) => { const t = ['#efe1c8', '#e8d7ba', '#f2e6d0', '#e6d3b4']; for (let i = 0; i < 4; i++) { x.fillStyle = t[i]; x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(150,115,70,.28)'; x.fillRect(0, i * 32, w, 1.5); } });
  const weave = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#cf9f62'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { x.fillStyle = (r + c) % 2 ? '#b98748' : '#dcae72'; x.fillRect(c * 16 + 1, r * 16 + 2, 14, 12); } }, [5, 2]);
  return TX = {speck, gingham, planks, weave, glow: glowTex('rgba(255,236,190,1)', 'rgba(255,190,110,.42)'), pink: glowTex('rgba(255,225,215,1)', 'rgba(255,150,140,.4)')};
}

/* ---------- pieces ---------- */
function shade(g) { g.traverse(o => { if (o.isMesh && !o.userData.noShadow) { o.castShadow = true; o.receiveShadow = true; } }); return g; }
function setting() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(.115, .1, .014, 28), mat(C.cream)); plate.position.y = .007; g.add(plate);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(.078, .07, .012, 24), mat(C.sage)); inner.position.y = .019; g.add(inner);
  const nap = new THREE.Mesh(rbox(.05, .012, .11, .005, .01), mat(C.peach)); nap.position.set(0, .026, 0); nap.rotation.y = .5; g.add(nap);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.03, .022, .085, 16), mat(0xf5c9c2, {transparent: true, opacity: .62, roughness: .25})); glass.position.set(.15, .043, -.08); g.add(glass);
  const fork = new THREE.Mesh(rbox(.012, .006, .12, .002, .004), mat(0xd9b46a, {roughness: .5, metalness: .4})); fork.position.set(-.15, 0, 0); g.add(fork);
  return shade(g);
}
function cushion(color, round) {
  const m = new THREE.Mesh(round ? new THREE.SphereGeometry(.5, 24, 16) : cushionGeo(), mat(color));
  if (round) m.scale.set(.42, .2, .42); else m.scale.set(.47, .44, .47); m.position.y = round ? .1 : .085;
  const g = new THREE.Group(); g.add(m);
  if (!round) { const b = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), mat(C.cream)); b.position.y = .165; g.add(b); }
  return shade(g);
}
function bunch(seed, tall = 1) {
  const g = new THREE.Group(), cols = [C.peach, C.cream, C.butter, C.apricot, C.cream, 0xf6d6cf];
  const vase = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.04, 0], [.058, .03], [.05, .09], [.03, .13], [.036, .15]].map(p => new THREE.Vector2(...p)), 20), mat(C.cream)); g.add(vase);
  const sm_ = mat(C.leaf);
  for (let i = 0; i < 9; i++) {
    const a = rnd(seed + i) * 6.283, r = .03 + rnd(seed + i * 3.1) * .1, y = (.24 + rnd(seed + i * 7.7) * .13) * tall, tip = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    g.add(stick(new THREE.Vector3(0, .12, 0), tip, .004, sm_));
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.03 + rnd(seed + i * 1.7) * .02, 1), mat(cols[i % cols.length])); b.position.copy(tip); b.scale.y = .8; g.add(b);
  }
  for (let i = 0; i < 5; i++) { const a = rnd(seed + 40 + i) * 6.283, l = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), sm_); l.scale.set(1, .25, .5); l.position.set(Math.cos(a) * .07, .2 * tall, Math.sin(a) * .07); l.rotation.y = -a; l.rotation.z = .5; g.add(l); }
  return shade(g);
}
function board() {
  const g = new THREE.Group(); g.add(new THREE.Mesh(rbox(.46, .024, .24, .008, .06), mat(C.timberD)));
  const wedge = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .05, 12, 1, false, 0, 1.1), mat(C.butter)); wedge.position.set(-.12, .05, .02); g.add(wedge);
  const brie = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 20), mat(C.cream)); brie.position.set(.02, .04, -.05); g.add(brie);
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.02, 10, 8), mat(C.plum)); s.position.set(.12 + rnd(i) * .07, .036 + (i > 5 ? .026 : 0), -.01 + rnd(i * 2.3) * .08); g.add(s); }
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(.02, .04, 10), mat(C.berry)); s.position.set(-.02 + i * .045, .042, .07); s.rotation.x = Math.PI + .5; g.add(s); }
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .005, 14), mat(0xe9cf9d)); s.position.set(-.19 + i * .012, .03 + i * .006, -.06); s.rotation.z = .25; g.add(s); }
  return shade(g);
}
function basket() {
  const T = textures(), g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.2, 0], [.235, .02], [.28, .27], [.29, .3], [.265, .3], [.25, .26]].map(p => new THREE.Vector2(...p)), 32), mat(0xffffff, {map: T.weave})); g.add(body);
  const cloth = new THREE.Mesh(new THREE.SphereGeometry(.26, 24, 12, 0, 6.283, 0, Math.PI / 2), mat(C.cream)); cloth.scale.y = .28; cloth.position.y = .26; g.add(cloth);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.27, .016, 8, 36, Math.PI), mat(C.wicker)); handle.position.y = .28; handle.rotation.y = Math.PI / 2; g.add(handle);
  const bag = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .34, 6, 12), mat(0xe2b27a)); bag.position.set(.06, .38, .02); bag.rotation.z = -.6; g.add(bag);
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(.018, .045, .3, 14), mat(C.olive, {roughness: .35})); bottle.position.set(-.1, .4, -.05); bottle.rotation.z = .3; g.add(bottle);
  return shade(g);
}
function parasol() {
  const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); tilt.rotation.z = -.13; tilt.rotation.x = .08;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.022, .026, 2.15, 10), mat(C.timber)); pole.position.y = 1.075; tilt.add(pole);
  const N = 16, cm = mat(0xffffff, {vertexColors: true, side: THREE.DoubleSide});
  const top = new THREE.Mesh(striped(new THREE.ConeGeometry(1.22, .46, N, 1, true), C.butter, C.cream, 6), cm); top.position.y = 2.0; tilt.add(top);
  const val = new THREE.Mesh(striped(new THREE.CylinderGeometry(1.22, 1.24, .1, N, 1, true), C.butter, C.cream, 6), cm); val.position.y = 1.72; tilt.add(val);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 10), mat(C.timberD)); fin.position.y = 2.25; tilt.add(fin);
  for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283, t = new THREE.Mesh(new THREE.SphereGeometry(.026, 8, 6), mat(C.peach)); t.position.set(Math.sin(a) * 1.23, 1.64, Math.cos(a) * 1.23); t.scale.y = 1.6; tilt.add(t); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; tilt.add(stick(new THREE.Vector3(0, 1.92, 0), new THREE.Vector3(Math.sin(a) * 1.18, 1.76, Math.cos(a) * 1.18), .006, mat(C.timberD))); }
  g.userData.top = new THREE.Vector3(.2, 2.2, 0);
  return shade(g);
}
function lantern(T) {
  const g = new THREE.Group(), fm = mat(C.bronze, {roughness: .6, metalness: .3});
  g.add(new THREE.Mesh(rbox(.15, .02, .15, .006, .02), fm));
  const core = new THREE.Mesh(rbox(.11, .17, .11, .01, .02), new THREE.MeshStandardMaterial({color: 0xfff2d6, emissive: 0xffb45a, emissiveIntensity: .1, roughness: .7, transparent: true, opacity: .92})); core.position.y = .02; core.userData.noShadow = true; g.add(core);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.11, .06, 4), fm); cap.position.y = .22; cap.rotation.y = Math.PI / 4; g.add(cap);
  for (const [x, z] of [[.065, .065], [-.065, .065], [.065, -.065], [-.065, -.065]]) g.add(stick(new THREE.Vector3(x, .02, z), new THREE.Vector3(x, .19, z), .006, fm));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.035, .005, 6, 16), fm); ring.position.y = .27; g.add(ring);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({map: T.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0})); glow.scale.setScalar(.9); glow.position.y = .12; g.add(glow);
  g.userData.core = core.material; g.userData.glow = glow.material;
  return shade(g);
}
function neonTex(text) {
  const draw = (x, w, h) => { x.clearRect(0, 0, w, h); x.font = 'italic 150px "Instrument Serif", "Cormorant Garamond", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = 150; while (x.measureText(text).width > w - 120 && fs > 60) { fs -= 8; x.font = `italic ${fs}px "Instrument Serif", "Cormorant Garamond", Georgia, serif`; }
    x.shadowColor = 'rgba(255,120,120,.95)'; x.shadowBlur = 34; x.fillStyle = '#ffd7cf'; x.fillText(text, w / 2, h / 2 + 6); x.shadowBlur = 12; x.fillStyle = '#fff6f0'; x.fillText(text, w / 2, h / 2 + 6); };
  return canvasTex(1024, 300, draw);
}
function neon(T) {
  const g = new THREE.Group(), pm = mat(C.timberD);
  for (const x of [-.62, .62]) g.add(stick(new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, 1.32, 0), .022, pm));
  const back = new THREE.Mesh(rbox(1.56, .5, .05, .012, .05), mat(0x39432f)); back.position.set(0, .86, 0); g.add(back);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.46, .43), new THREE.MeshBasicMaterial({map: neonTex('Mabrouk'), transparent: true, toneMapped: false, depthWrite: false})); face.position.set(0, 1.11, .035); face.userData.noShadow = true; g.add(face);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({map: T.pink, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0})); glow.scale.set(3, 1.5, 1); glow.position.set(0, 1.11, .1); g.add(glow);
  g.userData.face = face.material; g.userData.glow = glow.material; g.userData.text = 'Mabrouk';
  g.userData.setText = t => { if (t === g.userData.text) return; g.userData.text = t; face.material.map.dispose(); face.material.map = neonTex(t); };
  return shade(g);
}
function tripod(T) {
  const g = new THREE.Group(), m = mat(0x39382f, {roughness: .6}), top = new THREE.Vector3(0, .95, 0);
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; g.add(stick(new THREE.Vector3(Math.cos(a) * .3, 0, Math.sin(a) * .3), top, .012, m)); }
  const body = new THREE.Mesh(rbox(.2, .13, .11, .012, .03), m); body.position.y = .95; g.add(body);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.04, .046, .1, 16), mat(0x22221d, {roughness: .4})); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.015, .1); g.add(lens);
  const hump = new THREE.Mesh(rbox(.08, .035, .07, .008, .02), m); hump.position.y = 1.08; g.add(hump);
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({map: T.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0})); fl.scale.setScalar(1.3); fl.position.set(0, 1.05, .18); g.add(fl);
  g.userData.flash = fl.material;
  return shade(g);
}

/* ---------- light keyframes: midday, golden hour, dusk ---------- */
const K = [
  {el: 60, az: -32, sun: 0xfff4e2, si: 3.1, sky: 0xe6eef4, gnd: 0xb9c79c, hi: 1.15, ex: 1.0},
  {el: 17, az: 52, sun: 0xffc48a, si: 3.4, sky: 0xffd7a8, gnd: 0xc8a076, hi: .7, ex: 1.1},
  {el: 5, az: 74, sun: 0xeaa088, si: .5, sky: 0x6878b4, gnd: 0x2e3552, hi: .62, ex: 1.0},
];
const _a = new THREE.Color(), _b = new THREE.Color();
const mixC = (target, a, b, k) => target.copy(_a.set(a)).lerp(_b.set(b), k);

/* ---------- the diorama ---------- */
function diorama(canvas, opt = {}) {
  const T = textures();
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, .1, 100), camDir = new THREE.Vector3(0, 6.3, 11.4).normalize(), look = new THREE.Vector3(0, .35, 0); let Rcur = 2.75;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); fitCam(); };
  function fitCam() { const d = Math.max((Rcur + .28) / (.24 * cam.aspect), (Rcur * .56 + 1.75) / .24); cam.position.copy(camDir).multiplyScalar(d).add(look); cam.lookAt(look); }
  new ResizeObserver(size).observe(canvas); size();
  const hemi = new THREE.HemisphereLight(0xffffff, 0x999999, 1); s.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(opt.shadow || 2048, opt.shadow || 2048); Object.assign(sun.shadow.camera, {left: -5.2, right: 5.2, top: 5.2, bottom: -5.2, near: 1, far: 30}); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; s.add(sun); s.add(sun.target);
  const fill = new THREE.DirectionalLight(0xdfe8ff, .5); fill.position.set(-4, 5, 6); s.add(fill);
  const candle = new THREE.PointLight(0xffb060, 0, 7, 1.6); candle.position.set(0, .85, 0);

  const world = new THREE.Group(); s.add(world); world.add(candle);
  /* slab */
  const R = 3.5, topM = mat(C.grass, {map: T.speck}), sideM = mat(C.soil, {map: T.speck});
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(R, R * .955, .5, 72), [sideM, topM, sideM]); slab.position.y = -.25; slab.receiveShadow = true; world.add(slab);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R - .01, .035, 8, 72), topM); lip.rotation.x = Math.PI / 2; lip.position.y = -.01; world.add(lip);
  const Rfor = L => Math.min(R, L / 2 + 2.15);
  /* grass tufts and beach pebbles */
  const dummy = new THREE.Object3D(), NT = 520, tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(.03, .17, 4), mat(C.grassD), NT); tufts.receiveShadow = true; world.add(tufts);
  const tuftP = []; for (let i = 0; i < NT; i++) { const a = rnd(i) * 6.283, rr = Math.sqrt(rnd(i * 1.9 + 3)) * (R - .12); tuftP.push([Math.cos(a) * rr, Math.sin(a) * rr, .6 + rnd(i * 4.3) * .9, rnd(i * 5.1) * 3]); }
  const NPb = 46, pebbles = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 8, 6), mat(0xd9c6a0), NPb); pebbles.castShadow = true; pebbles.receiveShadow = true; world.add(pebbles);
  const pebP = []; for (let i = 0; i < NPb; i++) { const a = rnd(i + 70) * 6.283, rr = (.62 + rnd(i * 2.7 + 9) * .36) * R; pebP.push([Math.cos(a) * rr, Math.sin(a) * rr, .5 + rnd(i * 3.3) * 1.3]); }
  /* blanket */
  const blanketM = mat(0xffffff, {map: T.gingham.clone(), side: THREE.DoubleSide}); blanketM.map.needsUpdate = true;
  const blanket = new THREE.Mesh(new THREE.BufferGeometry(), blanketM); blanket.receiveShadow = true; blanket.castShadow = true; world.add(blanket);
  const throwM = mat(C.sage, {side: THREE.DoubleSide});
  function blanketGeo(w, d) {
    const g = new THREE.PlaneGeometry(w, d, 56, 34); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ex = Math.abs(x) / (w / 2), ez = Math.abs(z) / (d / 2), e = Math.max(ex, ez);
      let y = .014 + .012 * Math.sin(x * 2.3 + 1) * Math.sin(z * 2.9) + .05 * Math.pow(e, 7) * (.5 + .5 * Math.sin((ex > ez ? z : x) * 7.5 + ex * 3));
      if (ex > .8 && ez > .72 && x > 0 && z > 0) y += .16 * sm(.8, 1, ex) * sm(.72, 1, ez); // one corner flicked up
      p.setY(i, y); }
    g.computeVertexNormals(); return g;
  }
  /* table */
  const table = new THREE.Group(), topMesh = new THREE.Mesh(rbox(1, .06, .82, .014, .05), mat(0xffffff, {map: T.planks})); topMesh.position.y = .25; table.add(topMesh);
  const legs = [0, 1, 2, 3].map(() => { const l = new THREE.Mesh(rbox(.07, .25, .07, .012, .02), mat(C.timber)); table.add(l); return l; });
  const runner = new THREE.Mesh(rbox(1, .008, .2, .003, .01), mat(C.sage)); runner.position.y = .31; table.add(runner); shade(table);
  const TABLE_Y = .31;

  /* dynamic items */
  const items = new Map(), state = {guests: 8, add: {table: 1, cushions: 1, florals: 1}, ground: 'park', neon: 'Mabrouk', t: .55, ...opt.config};
  let groundMix = state.ground === 'beach' ? 1 : 0, tCur = state.t, dusk = 0, first = true;
  const CUSH = [C.sage, C.butter, C.peach, C.cream, C.apricot];
  function want() {
    const g = Math.min(12, state.guests), has = k => !!state.add[k], topN = Math.ceil(g / 2), L = Math.max(1.15, topN * .58 + .3), list = [];
    const put = (key, build, x, y, z, ry = 0) => list.push({key, build, x, y, z, ry});
    const baseY = has('table') ? TABLE_Y + .012 : .03, sz = has('table') ? .25 : .3;
    for (let i = 0; i < g; i++) { const up = i < topN, n = up ? topN : g - topN, j = up ? i : i - topN, x = -L / 2 + .15 + (j + .5) * (L - .3) / n;
      put('set' + i, setting, x, baseY, up ? -sz : sz, up ? Math.PI : 0);
      if (has('cushions')) put('cush' + i, () => cushion(CUSH[i % 5], i % 4 === 3), x + (rnd(i) - .5) * .06, .03, (up ? -1 : 1) * (has('table') ? .82 : .72), (rnd(i * 3) - .5) * .5); }
    if (has('table')) put('table', () => table, 0, .02, 0);
    if (has('grazing')) { const nb = Math.max(1, Math.round(g / 4)); for (let i = 0; i < nb; i++) put('board' + i, board, nb === 1 ? 0 : -L / 2 + .45 + i * (L - .9) / (nb - 1), baseY, 0, (rnd(i + 5) - .5) * .3); }
    if (has('florals')) { const xs = has('grazing') ? [-L / 2 + .16, L / 2 - .16] : (L > 1.6 ? [-L / 3.2, 0, L / 3.2] : [-.22, .25]); xs.forEach((x, i) => put('flor' + i, () => bunch(i * 13 + 2, i % 2 ? .85 : 1), x, baseY, has('grazing') ? .0 : (i % 2 ? .05 : -.05), i)); put('florF', () => { const b = bunch(77, 1.25); b.scale.setScalar(1.9); return b; }, -L / 2 - .85, .03, -.75, 1); }
    put('basket', basket, L / 2 + .72, .03, .78, -.5);
    put('lan0', () => lantern(T), -L / 2 - .62, .03, .92, .4); put('lan1', () => lantern(T), L / 2 + .5, .03, -.95, .2);
    if (has('parasol')) put('parasol', parasol, -L / 2 - .25, 0, -1.25, .3);
    if (has('neon')) put('neon', () => neon(T), Math.min(1.3, L / 2 + .3), 0, -1.72, -.2);
    if (has('photo')) put('photo', () => tripod(T), -Math.min(2.2, L / 2 + 1.45), 0, 1.6, .75);
    return {list, L};
  }
  let curL = 1.15, tgtL = 1.15;
  function layout() {
    const {list, L} = want(); tgtL = L; const seen = new Set();
    list.forEach((it, n) => { seen.add(it.key); let o = items.get(it.key);
      if (!o) { const obj = it.build(); o = {obj, k: first ? 1 : 0, on: true, delay: first ? 0 : Math.min(.4, n * .03), tx: it.x, tz: it.z}; obj.position.set(it.x, it.y, it.z); obj.rotation.y = it.ry; world.add(obj); items.set(it.key, o); }
      o.on = true; o.tx = it.x; o.ty = it.y; o.tz = it.z; });
    items.forEach((o, key) => { if (!seen.has(key)) o.on = false; });
    const n = items.get('neon'); if (n) n.obj.userData.setText(state.neon || 'Yes');
    first = false;
  }
  function tableShape(L) { topMesh.scale.x = L; runner.scale.x = L * .86; legs.forEach((l, i) => l.position.set((i % 2 ? 1 : -1) * (L / 2 - .1), 0, (i < 2 ? 1 : -1) * .31)); }
  let blanketL = 0;
  function blanketFit(L) { if (Math.abs(L - blanketL) < .02) return; blanketL = L; blanket.geometry.dispose(); const w = L + 1.5, d = 2.75; blanket.geometry = blanketGeo(w, d); blanketM.map.repeat.set(w / .9, d / .9); }

  /* dusk extras */
  let fairy = null, petals = null;
  if (opt.fairy) {
    fairy = new THREE.Group(); const pm = mat(C.timberD), A = new THREE.Vector3(-2.0, 2.15, -1.72), B = new THREE.Vector3(2.05, 2.0, -1.4);
    fairy.add(stick(new THREE.Vector3(A.x, 0, A.z), A, .025, pm), stick(new THREE.Vector3(B.x, 0, B.z), B, .025, pm));
    const bulbM = new THREE.MeshBasicMaterial({color: 0xffe2a8, toneMapped: false}), gm = new THREE.SpriteMaterial({map: T.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0});
    let prev = A.clone();
    for (let i = 1; i <= 16; i++) { const t = i / 16, p = new THREE.Vector3().lerpVectors(A, B, t); p.y -= Math.sin(t * Math.PI) * .3; fairy.add(stick(prev, p, .004, pm)); prev = p.clone();
      if (i < 16) { const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), bulbM); b.position.copy(p).y -= .05; fairy.add(b); const sp = new THREE.Sprite(gm); sp.scale.setScalar(.5); sp.position.copy(b.position); fairy.add(sp); } }
    fairy.userData = {bulb: bulbM, glow: gm}; shade(fairy); world.add(fairy);
  }
  if (opt.petals) {
    const N = 90; petals = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 8, 6), mat(0xe58b8b), N); petals.receiveShadow = true;
    for (let i = 0; i < N; i++) { const t = i / N * 6.283, j = (rnd(i) - .5) * .09, hx = 16 * Math.pow(Math.sin(t), 3), hz = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      dummy.position.set(hx * .036 + j, .012, 1.95 + hz * .036 + j); dummy.scale.set(1, .2, .7 + rnd(i * 2) * .5); dummy.rotation.set(0, rnd(i * 3) * 6, 0); dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix); }
    world.add(petals);
  }

  /* light */
  const sunCol = new THREE.Color();
  function light(t) {
    const seg = t < .55 ? 0 : 1, k = seg ? sm(.55, 1, t) : sm(0, .55, t), A = K[seg], B = K[seg + 1];
    const el = lerp(A.el, B.el, k) * Math.PI / 180, az = lerp(A.az, B.az, k) * Math.PI / 180;
    sun.position.set(Math.sin(az) * Math.cos(el) * 12, Math.sin(el) * 12, Math.cos(az) * Math.cos(el) * 12 * .9 + 1);
    mixC(sunCol, A.sun, B.sun, k); sun.color.copy(sunCol); sun.intensity = lerp(A.si, B.si, k);
    mixC(hemi.color, A.sky, B.sky, k); mixC(hemi.groundColor, A.gnd, B.gnd, k); hemi.intensity = lerp(A.hi, B.hi, k); r.toneMappingExposure = lerp(A.ex, B.ex, k);
    fill.intensity = lerp(.5, .16, sm(.3, 1, t));
    dusk = sm(.66, 1, t); candle.intensity = dusk * 5.5;
  }

  /* interaction + frame */
  const drag = opt.drag === false ? {rot: 0, step() {}} : dragRot(canvas), baseYaw = opt.yaw ?? -.42;
  const anchors = opt.anchors || [], v3 = new THREE.Vector3();
  const back = x => { const c = 1.6, k = x - 1; return 1 + (c + 1) * k * k * k + c * k * k; };
  let flashT = 2;
  function frame(dt, T_) {
    drag.step(dt);
    tCur += (state.t - tCur) * (1 - Math.exp(-dt * 5)); light(tCur);
    curL += (tgtL - curL) * (1 - Math.exp(-dt * 7)); tableShape(curL); blanketFit(curL);
    Rcur += (Rfor(tgtL) - Rcur) * (1 - Math.exp(-dt * 4)); const rs = Rcur / R; slab.scale.set(rs, 1, rs); lip.scale.set(rs, rs, 1); fitCam();
    const gm = state.ground === 'beach' ? 1 : 0; groundMix += (gm - groundMix) * (1 - Math.exp(-dt * 4));
    mixC(topM.color, C.grass, C.sand, groundMix); mixC(sideM.color, C.soil, 0xcbb083, groundMix);
    for (let i = 0; i < NT; i++) { const p = tuftP[i], inB = Math.abs(p[0] * rs) < blanketL / 2 + .85 && Math.abs(p[1] * rs) < 1.5, sc = inB ? 0 : p[2] * (1 - groundMix); dummy.position.set(p[0] * rs, .06 * sc, p[1] * rs); dummy.scale.set(sc, sc, sc); dummy.rotation.set(Math.sin(T_ * 1.3 + p[3]) * .08, p[3], 0); dummy.updateMatrix(); tufts.setMatrixAt(i, dummy.matrix); }
    tufts.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NPb; i++) { const p = pebP[i], sc = p[2] * groundMix; dummy.position.set(p[0] * rs, .01, p[1] * rs); dummy.scale.set(sc, sc * .5, sc * .8); dummy.rotation.set(0, p[2] * 5, 0); dummy.updateMatrix(); pebbles.setMatrixAt(i, dummy.matrix); }
    pebbles.instanceMatrix.needsUpdate = true;
    items.forEach((o, key) => {
      if (o.delay > 0) { o.delay -= dt; } else o.k += ((o.on ? 1 : 0) - o.k) * (1 - Math.exp(-dt * (o.on ? 6.5 : 11)));
      const e = o.on ? back(Math.min(1, o.k)) : o.k, ob = o.obj; ob.visible = o.k > .012; ob.scale.setScalar(Math.max(.001, e));
      ob.position.x += (o.tx - ob.position.x) * (1 - Math.exp(-dt * 8)); ob.position.z += (o.tz - ob.position.z) * (1 - Math.exp(-dt * 8)); ob.position.y = (o.ty || 0) + (1 - Math.min(1, o.k)) * .55;
      if (!o.on && o.k < .012) { world.remove(ob); items.delete(key); }
      const u = ob.userData;
      if (u.core) { u.core.emissiveIntensity = .08 + dusk * 3.2; u.glow.opacity = dusk * .55; }
      if (u.face) { const b = .62 + dusk * .75 + Math.sin(T_ * 9) * .012; u.face.color.setScalar(b); u.glow.opacity = dusk * .5; }
      if (u.flash) { flashT -= dt; if (flashT < 0) flashT = 3.4 + Math.random() * 2; u.flash.opacity = flashT < .12 && !reduce ? .9 : 0; }
    });
    if (fairy) { fairy.userData.bulb.color.setScalar(.55 + dusk * .9); fairy.userData.glow.opacity = dusk * .6; }
    const idle = reduce ? 0 : Math.sin(T_ * .22) * .16;
    world.rotation.y = baseYaw + idle + drag.rot + (opt.spin ? opt.spin() : 0) + mouse.x * .1;
    world.rotation.x = mouse.y * .035; world.position.y = reduce ? 0 : Math.sin(T_ * .7) * .03;
    r.render(s, cam);
    if (anchors.length) { const w = canvas.clientWidth, h = canvas.clientHeight; anchors.forEach(a => { const o = items.get(a.key); if (!o || !o.on) { a.el.style.opacity = 0; return; }
      v3.copy(a.off).applyMatrix4(o.obj.matrixWorld).project(cam); a.el.style.opacity = o.k > .8 ? 1 : 0; a.el.style.transform = `translate3d(${((v3.x + 1) / 2 * w).toFixed(1)}px,${((1 - v3.y) / 2 * h).toFixed(1)}px,0)`; }); }
  }
  layout(); tableShape(curL = tgtL); blanketFit(curL); Rcur = Rfor(tgtL); light(tCur);
  loop(canvas, frame);
  return {refont() { const n = items.get('neon'); if (n) { n.obj.userData.text = null; n.obj.userData.setText(state.neon || 'Yes'); } }, set(cfg) { Object.assign(state, cfg); if (cfg.add) state.add = {...cfg.add}; layout(); }, time(t) { state.t = t; }, renderer: r, snap() { frame(0, 0); return canvas.toDataURL('image/png'); }};
}

/* ---------- wiring ---------- */
const api = {}; window.__ml3d = api;
const heroC = document.getElementById('hero3d');
lazy(heroC, () => {
  const tags = [...document.querySelectorAll('#heroStage .tag')].map(el => ({el, key: el.dataset.key, off: new THREE.Vector3(...el.dataset.off.split(',').map(Number))}));
  api.hero = diorama(heroC, {anchors: tags, config: {guests: 4, add: {table: 1, cushions: 1, florals: 1, grazing: 1, parasol: 1}, t: window.__mlLight ?? .55}});
});
const cfgC = document.getElementById('cfg3d');
lazy(cfgC, () => { api.cfg = diorama(cfgC, {shadow: 1536, yaw: -.3, config: {...(window.__mlCfg || {}), t: window.__mlLight ?? .55}}); });
const duskC = document.getElementById('dusk3d'), duskSec = document.getElementById('dusk');
lazy(duskC, () => {
  let p = 0; const prog = () => { const b = duskSec.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))); };
  const d = diorama(duskC, {shadow: 1536, drag: false, fairy: true, petals: true, yaw: -.75, spin: () => p * .9, config: {guests: 2, add: {table: 1, cushions: 1, florals: 1, neon: 1}, neon: 'Mabrouk', t: .5}});
  api.dusk = d; (function f() { requestAnimationFrame(f); p += (prog() - p) * .1; d.time(reduce ? 1 : lerp(.5, 1, sm(.08, .78, p))); })();
});
addEventListener('ml:config', e => { api.cfg?.set(e.detail); });
addEventListener('ml:light', e => { api.hero?.time(e.detail.t); api.cfg?.time(e.detail.t); });
document.fonts?.ready.then(() => { /* neon text redraws with the real face once it has loaded */ ['cfg', 'dusk'].forEach(k => api[k]?.refont()); });
