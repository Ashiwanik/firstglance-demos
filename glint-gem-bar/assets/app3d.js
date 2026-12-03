// Glint Gem Bar: real-time 3D. SDF-sculpted front teeth (marching cubes), faceted gems with glints,
// a tap-to-place smile configurator and a scroll-driven bonding sequence.
import * as THREE from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = innerWidth < 760;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});

/* ---------- shared stage helpers ---------- */
function canvasTex(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const radialTex = stops => canvasTex(128, (x, s) => { const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, s, s); });
const starTex = () => canvasTex(256, (x, s) => {
  const h = s / 2; x.globalCompositeOperation = 'lighter';
  const core = x.createRadialGradient(h, h, 0, h, h, h * .34); core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(.35, 'rgba(225,215,255,.5)'); core.addColorStop(1, 'rgba(200,190,255,0)'); x.fillStyle = core; x.fillRect(0, 0, s, s);
  for (const [w, l, a] of [[2.2, 1, 0], [2.2, 1, Math.PI / 2], [1.4, .55, Math.PI / 4], [1.4, .55, -Math.PI / 4]]) { x.save(); x.translate(h, h); x.rotate(a);
    const g = x.createLinearGradient(-h * l, 0, h * l, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g;
    x.beginPath(); x.moveTo(-h * l, 0); x.quadraticCurveTo(0, -w * 2.4, h * l, 0); x.quadraticCurveTo(0, w * 2.4, -h * l, 0); x.fill(); x.restore(); }
});
// A perfume-shoot light tent: near-black (or pearl) surround, white top box, lilac and ice side boxes,
// and a few small saturated cards so gem facets flash colour as they turn.
function tentEnv(renderer, light) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: light ? 0x4a455e : 0x14101f, side: THREE.BackSide})));
  const box = (w, h, pos, k, tint = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box(13, 8, [0, 12, 3], light ? 4 : 4.2); box(4, 13, [-11, 2, 5], 6, 0xc9b4ff); box(4, 13, [11, 3, 3], 6, 0x9fe3ff);
  box(16, 9, [0, 2, 14], light ? 2.4 : 1.2, 0xf3f0fc); box(12, 10, [0, -11, 3], light ? 3 : 1.5, 0xe9defc); box(2.5, 9, [-5, 6, -11], 6, 0xffb3e6);
  box(1.6, 1.6, [6, 7, 8], 14, 0x53f0ff); box(1.6, 1.6, [-7, 5, 8], 14, 0xff5fd2); box(1.4, 1.4, [2, -4, 10], 10, 0xfff07a); box(1.4, 1.4, [-3, 9, 7], 12, 0x8a7bff);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
function gemEnv(renderer) { let _gemEnv;
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: 0x6d6796, side: THREE.BackSide})));
  const cols = [0xffffff, 0xffffff, 0xffffff, 0xc9b4ff, 0x9fe3ff, 0xffb3e6, 0x53f0ff, 0xff7fe0, 0xfff3a0, 0x8a7bff, 0x4a4390, 0x4a4390]; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const c = cols[i % cols.length], m = new THREE.Mesh(new THREE.PlaneGeometry(2 + rnd() * 5, 2 + rnd() * 5), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(c === 0x4a4390 ? 1 : 2.2 + rnd() * 5), side: THREE.DoubleSide}));
    const th = rnd() * 6.283, ph = Math.acos(2 * rnd() - 1); m.position.set(14 * Math.sin(ph) * Math.cos(th), 14 * Math.cos(ph), 14 * Math.sin(ph) * Math.sin(th)); m.lookAt(0, 0, 0); s.add(m); }
  const p = new THREE.PMREMGenerator(renderer); _gemEnv = p.fromScene(s, .008).texture; p.dispose(); return _gemEnv; }
function stage(canvas, {fov = 28, cam = [0, 0, 6.4], look = [0, 0, 0], exposure = 1, light = false} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
  const s = new THREE.Scene(); s.environment = tentEnv(r, light);
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 100); c.position.set(...cam); c.lookAt(...look);
  const key = new THREE.DirectionalLight(0xffffff, light ? 1.0 : 1.15); key.position.set(3, 6, 6); s.add(key);
  const rimA = new THREE.DirectionalLight(0xc9b4ff, light ? .6 : 1.6); rimA.position.set(-6, 2, -3); s.add(rimA);
  const rimB = new THREE.DirectionalLight(0x9fe3ff, light ? .5 : 1.3); rimB.position.set(6, 1, -4); s.add(rimB);
  const st = {r, s, c, aspect: 1, gem: gemEnv(r)};
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); st.aspect = c.aspect = w / h; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size(); return st;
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
function dragRot(el, limit = Infinity) {
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0, moved: 0};
  el.addEventListener('pointerdown', e => { st.down = true; st.moved = 0; st.lx = e.clientX; st.ly = e.clientY; el.classList.add('grabbing'); });
  addEventListener('pointerup', () => { st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.moved += Math.abs(dx) + Math.abs(dy); st.lx = e.clientX; st.ly = e.clientY; st.v = dx * .009; st.rot = Math.max(-limit, Math.min(limit, st.rot + st.v)); st.tilt = Math.max(-.4, Math.min(.4, st.tilt + dy * .005)); });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.06; if (e.key === 'ArrowRight') st.v = .06; });
  st.step = dt => { if (!st.down) { st.rot = Math.max(-limit, Math.min(limit, st.rot + st.v)); st.v *= Math.pow(.03, dt); st.tilt *= Math.pow(.2, dt); if (limit < 9) st.rot *= Math.pow(.35, dt); } };
  return st;
}

/* ---------- teeth: signed distance fields meshed with marching cubes ---------- */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const rbox = (x, y, z, bx, by, bz, r) => { const qx = Math.abs(x) - bx + r, qy = Math.abs(y) - by + r, qz = Math.abs(z) - bz + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
const ell = (x, y, z, rx, ry, rz) => { const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz); };
function rcone(px, py, pz, ax, ay, az, bx, by, bz, r1, r2) { const bax = bx - ax, bay = by - ay, baz = bz - az, l2 = bax * bax + bay * bay + baz * baz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = px - ax, pay = py - ay, paz = pz - az, y = pax * bax + pay * bay + paz * baz, z = y - l2; const cx = pax * l2 - bax * y, cy = pay * l2 - bay * y, cz = paz * l2 - baz * y; const x2 = cx * cx + cy * cy + cz * cz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2; if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2; if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1; return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1; }
// An upper front tooth: crown below (biting edge at y = -0.78), single root rising above. +z is the lip side.
// Upper incisor: broad crown (about 0.82 wide : 1 tall), widest at the incisal third, narrowing to a cervical
// waist; flat-ish biting edge with three soft mamelons; convex lip face; shovel-shaped palate side; short root leaning back.
const toothSdf = K => (x, y, z) => {
  const waist = 1 - .27 * sm(-.3, .22, y), tx = x / waist;
  let d = rbox(tx, y + .3, z, K.w, .5, .42, .16);                                   // crown outline from the front
  d = smax(d, Math.hypot(x * .7, (y + .3) * .45, z + 1.3 - K.zs) - 1.5, .08);      // gently convex lip face
  d = smax(d, (y + .8) * -.24 + (z + .12) * -.97, .1);                              // palate side slopes in to a thin edge
  d = smax(d, -(Math.hypot(x * .9, z + .32) - K.w * .62) - .02 * sm(-.7, .1, y), .1); // shovel hollow behind
  if (K.pt) d = smax(d, (-.9 + .55 * Math.abs(x) - y) / 1.15, .1);                  // canine point
  else d += .007 * Math.cos(x / K.w * Math.PI * 2.4) * (1 - sm(-.8, -.68, y));       // soft mamelons on the edge
  const rz = z + .16 * sm(.15, .9, y);                                               // root leans back, away from camera
  d = smin(d, rcone(x, y, rz, 0, .18, -.03, 0, .64, -.05, K.w * .58, .14), .1);     // single tapering root, visible neck
  return d;
};
function sdfGeometry(fn, res, ext, color) {
  const mc = new MarchingCubes(res, new THREE.MeshBasicMaterial(), false, false, 200000); mc.isolation = 0;
  const n = res, h = n / 2, F = mc.field;
  for (let k = 0; k < n; k++) { const z = (k - h) / h * ext[2]; for (let j = 0; j < n; j++) { const y = (j - h) / h * ext[1] + .16, o = k * n * n + j * n; for (let i = 0; i < n; i++) F[o + i] = -fn((i - h) / h * ext[0], y, z); } }
  mc.update(); const cnt = mc.count;
  const P = mc.geometry.attributes.position.array.slice(0, cnt * 3), N = mc.geometry.attributes.normal.array.slice(0, cnt * 3), C = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) { const a = i * 3; P[a] *= ext[0]; P[a + 1] = P[a + 1] * ext[1] + .16; P[a + 2] *= ext[2];
    const nx = N[a] / ext[0], ny = N[a + 1] / ext[1], nz = N[a + 2] / ext[2], l = Math.hypot(nx, ny, nz) || 1; N[a] = nx / l; N[a + 1] = ny / l; N[a + 2] = nz / l;
    const c = color(P[a + 1]); C[a] = c[0]; C[a + 1] = c[1]; C[a + 2] = c[2]; }
  mc.geometry.dispose();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
const enamel = y => { const warm = sm(0, .7, y), cool = sm(-.45, -.8, y); return [.96 - .05 * warm - .05 * cool, .95 - .11 * warm - .03 * cool, .96 - .24 * warm]; };
const KINDS = {central: {w: .44, zs: 0}, lateral: {w: .36, zs: -.02}, canine: {w: .38, zs: .05, pt: 1}};
const geoCache = {};
function toothGeo(kind) { return geoCache[kind] ||= sdfGeometry(toothSdf(KINDS[kind]), mobile ? 60 : 84, [.6, 1.14, .42], enamel); }
const porcelain = () => new THREE.MeshPhysicalMaterial({vertexColors: true, color: 0xffffff, roughness: .24, clearcoat: 1, clearcoatRoughness: .05, sheen: .5, sheenRoughness: .4, sheenColor: new THREE.Color(0xe4dcff), specularIntensity: .9, envMapIntensity: .8});
// where a ray from the lip side meets the enamel: gem seat position and normal, in tooth-local space
const seatCache = {};
function seat(kind, x, y) {
  const key = kind + x + '_' + y; if (seatCache[key]) return seatCache[key];
  const m = new THREE.Mesh(toothGeo(kind), new THREE.MeshBasicMaterial({side: THREE.DoubleSide})); m.updateMatrixWorld();
  const hit = new THREE.Raycaster(new THREE.Vector3(x, y, 3), new THREE.Vector3(0, 0, -1)).intersectObject(m)[0];
  return seatCache[key] = hit ? {p: hit.point.clone(), n: hit.face.normal.clone().normalize()} : {p: new THREE.Vector3(x, y, .2), n: new THREE.Vector3(0, 0, 1)};
}

/* ---------- gems ---------- */
// Flat-backed brilliant: octagonal table, eight star and sixteen girdle facets, shallow back. +z faces out.
function brilliant(R) {
  const P = [], rt = .58 * R, ht = .34 * R, hb = .1 * R, T = [], G = [], c = [0, ht, 0], k = [0, -hb, 0];
  for (let i = 0; i < 8; i++) { const a = (i * 45 + 22.5) * Math.PI / 180; T.push([Math.cos(a) * rt, ht, Math.sin(a) * rt]); }
  for (let j = 0; j < 16; j++) { const a = j * 22.5 * Math.PI / 180, r = j % 2 ? R * .985 : R; G.push([Math.cos(a) * r, j % 2 ? .035 * R : 0, Math.sin(a) * r]); }
  const tri = (a, b, d) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const m = [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3 - ht * .3, (a[2] + b[2] + d[2]) / 3]; (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) ? P.push(...a, ...d, ...b) : P.push(...a, ...b, ...d); };
  for (let i = 0; i < 8; i++) { const n = (i + 1) % 8; tri(c, T[i], T[n]); tri(T[i], G[2 * i], G[2 * i + 1]); tri(T[i], G[2 * i + 1], G[(2 * i + 2) % 16]); tri(T[i], T[n], G[(2 * i + 2) % 16]); }
  for (let j = 0; j < 16; j++) tri(G[j], G[(j + 1) % 16], k);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.rotateX(Math.PI / 2); return g;
}
function shapeGeo(kind, R) {
  const s = new THREE.Shape();
  if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = (i % 2 ? .46 : 1.08) * R; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); }
  else { const u = R * 8; s.moveTo(0, -.12 * u); s.bezierCurveTo(-.2 * u, .02 * u, -.12 * u, .16 * u, 0, .06 * u); s.bezierCurveTo(.12 * u, .16 * u, .2 * u, .02 * u, 0, -.12 * u); }
  return new THREE.ExtrudeGeometry(s, {depth: R * .12, bevelEnabled: true, bevelThickness: R * .1, bevelSize: R * .09, bevelSegments: 4, curveSegments: 20});
}
const MATS = {
  crystal: env => new THREE.MeshPhysicalMaterial({color: 0xffffff, metalness: 1, roughness: .015, envMap: env, envMapIntensity: 1.5, flatShading: true, iridescence: .6, iridescenceIOR: 1.8, iridescenceThicknessRange: [200, 700]}),
  opal: () => new THREE.MeshPhysicalMaterial({color: 0xeef3ff, roughness: .1, clearcoat: 1, clearcoatRoughness: .03, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [140, 720], sheen: 1, sheenColor: new THREE.Color(0x8fdcff), emissive: 0x4a3a78, emissiveIntensity: .28, envMapIntensity: 1.5}),
  gold: env => new THREE.MeshStandardMaterial({color: 0xffc85a, metalness: 1, roughness: .12, envMap: env, envMapIntensity: .9}),
};
function makeGem(type, R, env) { // returns a group whose +z points away from the tooth
  const g = new THREE.Group(); g.userData.spots = [];
  const one = (geo, mat, x = 0, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, 0); g.add(m); g.userData.spots.push(m); return m; };
  if (type === 'crystal') one(brilliant(R), MATS.crystal(env));
  else if (type === 'twin') { const m = MATS.crystal(env); one(brilliant(R * .68), m, -R * .62, R * .5); one(brilliant(R * .68), m, R * .62, -R * .5); }
  else if (type === 'opal') { const m = one(new THREE.SphereGeometry(R, 36, 24), MATS.opal()); m.scale.z = .42; }
  else one(shapeGeo(type, R), MATS.gold(env));
  return g;
}
function mount(gem, s) { gem.position.copy(s.p).addScaledVector(s.n, .004); gem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), s.n); return gem; }
// star glints that brighten when a gem faces the camera, with a slow twinkle
class Glints {
  constructor(scene) { this.scene = scene; this.tex = starTex(); this.list = []; this.p = new THREE.Vector3(); this.n = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); }
  add(obj, size, tint = 0xffffff) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: this.tex, color: tint, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0})); this.scene.add(s); const it = {obj, s, size, ph: Math.random() * 6.28, boost: 0}; this.list.push(it); return it; }
  clear() { this.list.forEach(i => { this.scene.remove(i.s); i.s.material.dispose(); }); this.list = []; }
  tick(t, dt, cam) { for (const i of this.list) { i.obj.getWorldPosition(this.p); i.obj.getWorldQuaternion(this.q); this.n.set(0, 0, 1).applyQuaternion(this.q); this.v.copy(cam.position).sub(this.p).normalize();
    const f = Math.max(0, this.n.dot(this.v)), tw = reduce ? .35 : Math.pow(Math.max(0, Math.sin(t * 2.3 + i.ph) * .55 + Math.sin(t * 3.9 + i.ph * 2.1) * .45), 3);
    const a = Math.min(1, Math.pow(f, 2.5) * (.16 + tw * .95) + i.boost * f); i.boost *= Math.exp(-dt * 2.6);
    i.s.position.copy(this.p).addScaledVector(this.n, .03); i.s.material.opacity = a; i.s.scale.setScalar(i.size * (.55 + a * 1.5)); i.s.material.rotation = t * .25 + i.ph; } }
}
const projectTag = (el, world, H, cv, face) => { const v = world.clone().project(H.c); el.style.transform = `translate3d(${((v.x * .5 + .5) * cv.clientWidth).toFixed(1)}px,${((-v.y * .5 + .5) * cv.clientHeight).toFixed(1)}px,0)`; el.style.opacity = face.toFixed(2); };

/* ---------- 1. hero: one porcelain tooth wearing a brilliant ---------- */
lazy(document.getElementById('hero3d'), () => {
  const cv = document.getElementById('hero3d'), H = stage(cv, {fov: 28, cam: [0, .05, 6.6], exposure: 1.02});
  const rig = new THREE.Group(); H.s.add(rig);
  const tooth = new THREE.Mesh(toothGeo('central'), porcelain()); const body = new THREE.Group(); body.add(tooth); body.scale.setScalar(1.8); body.position.y = .1; body.rotation.z = .1; body.rotation.x = -.28; rig.add(body);
  const s0 = seat('central', .02, -.3), gem = mount(makeGem('crystal', .15, H.gem), s0); body.add(gem);
  const glints = new Glints(H.s); glints.add(gem.userData.spots[0], 1.0); glints.add(gem.userData.spots[0], .55, 0x9fe3ff).ph += 2;
  // dust of tiny lights around the tooth
  const N = 46, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = [];
  for (let i = 0; i < N; i++) seed.push([Math.random() * 6.28, 1.5 + Math.random() * 1.3, (Math.random() - .5) * 3.4, .04 + Math.random() * .1, Math.random() * 6.28]);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); dg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({size: .09, map: glints.tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); dust.frustumCulled = false; H.s.add(dust);
  const tags = [...cv.parentElement.querySelectorAll('.tag')], d = dragRot(cv), w = new THREE.Vector3(), c0 = new THREE.Vector3();
  const anchors = {gem: s0.p.clone().addScaledVector(s0.n, .05), edge: new THREE.Vector3(.24, -.76, .1), neck: new THREE.Vector3(.26, .05, .16)};
  let rx = 0, rz = 0;
  const draw = (dt, t) => {
    H.c.position.z = 6.8 * Math.max(1, 1.02 / H.aspect); d.step(dt); rig.rotation.y = d.rot + (reduce ? -.3 : Math.sin(t * .42) * .62 - .12);
    rx = lerp(rx, mouse.y * .2 + d.tilt, .06); rz = lerp(rz, -mouse.x * .08, .06); rig.rotation.x = rx; rig.rotation.z = rz; rig.position.y = reduce ? 0 : Math.sin(t * .9) * .05;
    for (let i = 0; i < N; i++) { const [a, r, y, sp, ph] = seed[i], aa = a + t * sp, k = reduce ? .5 : Math.pow(Math.max(0, Math.sin(t * 1.3 + ph)), 4); pos[i * 3] = Math.cos(aa) * r; pos[i * 3 + 1] = y + Math.sin(t * .5 + ph) * .12; pos[i * 3 + 2] = Math.sin(aa) * r; col[i * 3] = k * .8; col[i * 3 + 1] = k * .78; col[i * 3 + 2] = k; }
    dg.attributes.position.needsUpdate = dg.attributes.color.needsUpdate = true;
    glints.tick(t, dt, H.c); H.r.render(H.s, H.c);
    body.getWorldPosition(c0);
    tags.forEach(el => { w.copy(anchors[el.dataset.a]); tooth.localToWorld(w); projectTag(el, w, H, cv, sm(-.12, .22, w.z - c0.z)); });
  };
  loop(cv, draw); draw(0, 0);
  window.__gg3d = Object.assign(window.__gg3d || {}, {hero: () => { draw(0, 1.1); return cv.toDataURL('image/png'); }});
});

/* ---------- 2. try a gem: six upper front teeth, tap one to place ---------- */
lazy(document.getElementById('cfg3d'), () => {
  const cv = document.getElementById('cfg3d'), H = stage(cv, {fov: 26, cam: [0, -.1, 5.3], look: [0, .12, -.4], exposure: 1.04});
  const rig = new THREE.Group(); H.s.add(rig);
  const ORDER = ['canine', 'lateral', 'central', 'central', 'lateral', 'canine'], SC = [.94, .86, 1, 1, .86, .94], R = 2.3, teeth = [];
  const S_ARC = [-1.9, -1.215, -.445, .445, 1.215, 1.9];
  ORDER.forEach((kind, i) => { const th = S_ARC[i] / R, m = new THREE.Mesh(toothGeo(kind), porcelain()); m.scale.setScalar(SC[i]); m.position.set(Math.sin(th) * R, (1 - SC[i]) * .78 + (kind === 'canine' ? .03 : 0), Math.cos(th) * R - R); m.rotation.y = th; m.userData = {i, kind, gems: new THREE.Group(), hov: 0}; m.add(m.userData.gems); rig.add(m); teeth.push(m); });
  // the display arch that holds the teeth: dark chrome, like a jeweller's stand
  const pts = []; for (let k = 0; k <= 24; k++) { const th = (k / 24 - .5) * 2.25; pts.push(new THREE.Vector3(Math.sin(th) * R, 0, Math.cos(th) * R - R - .04)); }
  const archM = new THREE.MeshPhysicalMaterial({color: 0x2a2444, metalness: 1, roughness: .2, envMapIntensity: 1.5, iridescence: .7, iridescenceIOR: 1.6});
  const arch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, .36, 28, false), archM); arch.scale.y = 1.7; arch.position.y = .72; rig.add(arch);
  [pts[0], pts[24]].forEach(p => { const cap = new THREE.Mesh(new THREE.SphereGeometry(.36, 28, 18), archM); cap.position.set(p.x, .72, p.z); cap.scale.y = 1.7; rig.add(cap); });
  const glints = new Glints(H.s), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let current = [], fresh = -1;
  const SEAT = {central: [.0, -.3], lateral: [0, -.3], canine: [0, -.22]};
  function apply(list) {
    const before = new Set(current.map(g => g.t + g.type)); glints.clear();
    teeth.forEach(m => { m.userData.gems.children.forEach(g => g.traverse(o => o.geometry?.dispose())); m.userData.gems.clear(); });
    list.forEach(({t, type}) => { const m = teeth[t], s = seat(m.userData.kind, ...SEAT[m.userData.kind]), g = mount(makeGem(type, .115, H.gem), s); g.userData.born = before.has(t + type) ? 9 : 0; m.userData.gems.add(g);
      g.userData.spots.forEach(sp => { const it = glints.add(sp, type === 'opal' ? .55 : type === 'crystal' || type === 'twin' ? 1 : .7, type === 'star' || type === 'heart' ? 0xffe6a8 : 0xffffff); if (g.userData.born === 0) it.boost = 1.4; }); });
    current = list.map(g => ({...g}));
  }
  addEventListener('gg:set', e => apply(e.detail.gems)); if (window.__ggGems) apply(window.__ggGems);
  const d = dragRot(cv, .62);
  const pick = e => { const b = cv.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, H.c); const h = ray.intersectObjects(teeth, false)[0]; return h ? h.object.userData.i : -1; };
  let hover = -1;
  cv.addEventListener('pointermove', e => { if (d.down) return; hover = pick(e); cv.style.cursor = hover >= 0 ? 'pointer' : ''; });
  cv.addEventListener('pointerleave', () => hover = -1);
  cv.addEventListener('pointerup', e => { if (d.moved > 7) return; const i = pick(e); if (i >= 0) dispatchEvent(new CustomEvent('gg:tap', {detail: {i}})); });
  addEventListener('gg:focus', e => hover = e.detail.i);
  const draw = (dt, t) => {
    d.step(dt); H.c.position.z = 5.3 * Math.max(1, 1.95 / H.aspect); H.c.lookAt(0, .12, -.4);
    rig.rotation.y = d.rot + (reduce ? 0 : Math.sin(t * .35) * .1) + mouse.x * .1; rig.rotation.x = lerp(rig.rotation.x, d.tilt * .5 + mouse.y * .08 + .04, .08);
    teeth.forEach(m => { const u = m.userData; u.hov = lerp(u.hov, u.i === hover ? 1 : 0, .15); m.material.emissive.setRGB(.42 * u.hov, .34 * u.hov, .7 * u.hov); m.material.emissiveIntensity = .5;
      u.gems.children.forEach(g => { g.userData.born = Math.min(9, g.userData.born + dt); const k = reduce ? 1 : Math.min(1, g.userData.born / .5), e = 1 + 2.2 * Math.pow(1 - k, 2) * Math.sin(k * 9) * .22; g.scale.setScalar(k < 1 ? Math.max(.01, sm(0, .6, k) * e) : 1); }); });
    glints.tick(t, dt, H.c); H.r.render(H.s, H.c);
  };
  loop(cv, draw); draw(0, 0);
  window.__gg3d = Object.assign(window.__gg3d || {}, {cfg: () => { draw(1, 1); return cv.toDataURL('image/png'); }});
});

/* ---------- 3. safety interlude: bonding in three stages, driven by scroll ---------- */
lazy(document.getElementById('bond3d'), () => {
  const cv = document.getElementById('bond3d'), sec = cv.closest('section'), H = stage(cv, {fov: 26, cam: [0, -.1, 6.2], look: [0, -.12, 0], exposure: .98, light: true});
  const rig = new THREE.Group(); H.s.add(rig); const body = new THREE.Group(); body.scale.setScalar(1.5); body.position.y = .02; body.rotation.x = -.2; rig.add(body);
  const tooth = new THREE.Mesh(toothGeo('central'), porcelain()); tooth.material.envMapIntensity = .9; body.add(tooth);
  const s = seat('central', 0, -.3), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), s.n);
  const etch = new THREE.Mesh(new THREE.CircleGeometry(.11, 48), new THREE.MeshStandardMaterial({color: 0xdcd6ea, roughness: 1, transparent: true, opacity: 0, depthWrite: false})); etch.position.copy(s.p).addScaledVector(s.n, .006); etch.quaternion.copy(q); body.add(etch);
  const ringM = new THREE.MeshBasicMaterial({color: 0x6a4cff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false}), ring = new THREE.Mesh(new THREE.RingGeometry(.125, .132, 64), ringM); ring.position.copy(s.p).addScaledVector(s.n, .008); ring.quaternion.copy(q); body.add(ring);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(.07, 32, 20), new THREE.MeshPhysicalMaterial({color: 0xcfeaff, roughness: .03, clearcoat: 1, transparent: true, opacity: .72, envMapIntensity: 2})); drop.position.copy(s.p).addScaledVector(s.n, .008); drop.quaternion.copy(q); body.add(drop);
  const gem = mount(makeGem('crystal', .12, H.gem), s); body.add(gem);
  const glints = new Glints(H.s), gl = glints.add(gem.userData.spots[0], .75, 0xffffff);
  const cure = new THREE.PointLight(0x3a6bff, 0, 6); body.add(cure); cure.position.copy(s.p).addScaledVector(s.n, .5);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: radialTex([[0, 'rgba(120,150,255,.9)'], [.35, 'rgba(90,110,255,.35)'], [1, 'rgba(90,110,255,0)']]), transparent: true, depthWrite: false, opacity: 0})); halo.position.copy(s.p).addScaledVector(s.n, .12); body.add(halo);
  const steps = [...sec.querySelectorAll('[data-step]')], clock = sec.querySelector('.bclock b'), bar = sec.querySelector('.bbar i'); let p = 0, done = false;
  const draw = (dt, t) => {
    const r = sec.getBoundingClientRect(), target = reduce ? 1 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); p = lerp(p, target, reduce ? 1 : .09);
    const a = sm(.05, .22, p), b = sm(.34, .5, p), c = sm(.6, .78, p), light = sm(.76, .84, p) * (1 - sm(.9, .97, p));
    etch.material.opacity = a * .85 * (1 - b * .6); ringM.opacity = a * (1 - b) * (.5 + .4 * Math.sin(t * 5)); ring.scale.setScalar(1 + (1 - a) * .8);
    drop.scale.set(b * (1 + c * .35), b * (1 + c * .35), Math.max(.001, b * .5 * (1 - c * .75))); drop.visible = b > .01;
    gem.visible = c > .001; gem.position.copy(s.p).addScaledVector(s.n, .004 + (1 - c) * 1.1); gem.rotation.z = (1 - c) * 2.4;
    cure.intensity = light * 34; halo.material.opacity = light * .8; halo.scale.setScalar(.5 + light * .7);
    if (p > .93 && !done) { done = true; gl.boost = 1.6; } if (p < .85) done = false;
    rig.rotation.y = lerp(-.62, .3, p) + mouse.x * .1; rig.rotation.x = lerp(.16, -.02, p) + mouse.y * .06; rig.position.y = reduce ? 0 : Math.sin(t * .8) * .03;
    gl.s.visible = c > .98; glints.tick(t, dt, H.c); H.r.render(H.s, H.c);
    const k = p < .3 ? 0 : p < .58 ? 1 : 2; steps.forEach((el, i) => el.classList.toggle('on', i === k));
    if (clock) clock.textContent = String(Math.round(p * 20)).padStart(2, '0'); if (bar) bar.style.transform = `scaleX(${p.toFixed(3)})`;
  };
  loop(cv, draw); draw(0, 0);
  window.__gg3d = Object.assign(window.__gg3d || {}, {bond: () => { draw(0, 0); return cv.toDataURL('image/png'); }});
});
