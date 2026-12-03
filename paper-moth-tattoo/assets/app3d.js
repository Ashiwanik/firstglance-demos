// Paper Moth Tattoo: real-time 3D (paper moth, try-on forms with a projected drawing, ink shader).
// Patterns follow the Halden & Spark pilot: stage() / lazy() / loop(), a still image under each canvas.
import * as THREE from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = innerWidth < 760;
const $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const INK = '#0c0c0d', PAPER = '#f3f0e8', STAMP = '#2b3acf';

/* ---------- shared helpers ---------- */
function studioEnv(renderer) { // neutral paper-white light tent
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: 0x8d8a84, side: THREE.BackSide})));
  const box = (w, h, pos, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(0xfffaf0).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box(16, 10, [0, 13, 3], 6); box(5, 12, [-12, 4, 4], 4); box(5, 12, [12, 5, -2], 3); box(18, 10, [0, 3, 14], 1.6);
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .04).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 30, cam = [0, 4, 6], look = [0, 0, 0], exposure = 1, light = [3.2, 7, 3.6], shadow = 3.4, fill = .55, envI = .55, keyI = 2.1, shadowO = .22} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(); s.environment = studioEnv(r); s.environmentIntensity = envI;
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 100); c.position.set(...cam); c.lookAt(...look);
  s.add(new THREE.HemisphereLight(0xffffff, 0xcfc8ba, fill));
  const key = new THREE.DirectionalLight(0xfff6ea, keyI); key.position.set(...light); key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); Object.assign(key.shadow.camera, {left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: .5, far: 24});
  key.shadow.radius = 7; key.shadow.blurSamples = 16; key.shadow.bias = -.0006; key.shadow.normalBias = .02; s.add(key);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({opacity: shadowO, color: 0x14110c}));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, key, ground, look: new THREE.Vector3(...look)};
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
// rasterise SVG markup to a canvas (data URL, so it works under a strict CSP)
function svgCanvas(svg, w, h, done) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const im = new Image(); im.onload = () => { cv.getContext('2d').drawImage(im, 0, 0, w, h); done(cv); };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return cv;
}

/* =====================================================================
   1. HERO: the paper moth, pinned under studio light
   ===================================================================== */
lazy($('#moth3d'), () => {
  const cv = $('#moth3d');
  const {r, s, c} = stage(cv, {fov: 27, cam: [0, 7.0, 5.6], look: [0, .3, .1], light: [3.4, 7.5, 2.4], exposure: 1.02});
  const root = new THREE.Group(); s.add(root);
  const moth = new THREE.Group(); moth.position.y = .3; root.add(moth);
  const K = .0337, W = 46 * K, zOf = y => (y - 52) * K; // SVG units to scene units; body centre at y=52

  // --- wing texture: cut paper + ink drawing (right wing of the Luna moth, flash no. 01)
  const wingSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="50 12 46 86" width="552" height="1032">
   <g fill="${PAPER}" stroke="none"><path d="M50 39.6 C58 25 80 17 92 27 C90 43 72 51 53 49 L50 49Z"/><path d="M50 48.4 L53 49 C66 52 75 61 69 72 C63 79 59 86 62 95 C55 90 52 78 51.5 62 L50 61Z"/></g>
   <g fill="none" stroke="${INK}" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round">
    <path d="M51 40 C58 25 80 17 92 27 C90 43 72 51 53 49"/><path d="M53 49 C66 52 75 61 69 72 C63 79 59 86 62 95 C55 90 52 78 51.5 62"/>
    <path d="M53 45 L84 27 M54 47.5 L79 41 M54 53 L66 66"/>
    <g stroke-width=".28"><path d="M53.4 42.4 C62 31 74 24 88 25.6 M54.6 46.4 L88 35 M55 51.6 L71 60 M54 56 L64 78 M52.6 58 L59.6 88"/></g>
    <circle cx="76" cy="32" r="3.2"/><circle cx="62" cy="62" r="2.3"/>
   </g>
   <circle cx="76" cy="32" r="1.5" fill="${STAMP}"/><circle cx="62" cy="62" r="1" fill="${STAMP}"/></svg>`;
  const wingTex = new THREE.Texture(); wingTex.colorSpace = THREE.SRGBColorSpace; wingTex.anisotropy = 8;
  wingTex.image = svgCanvas(wingSVG, 552, 1032, cvs => { // paper fibres only where the paper is
    const x = cvs.getContext('2d'); x.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 900; i++) { const px = Math.random() * 552, py = Math.random() * 1032, a = Math.random() * 6.28, l = 6 + Math.random() * 22;
      x.strokeStyle = Math.random() < .5 ? 'rgba(120,108,88,.07)' : 'rgba(255,255,255,.22)'; x.lineWidth = .6 + Math.random() * .8;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * .5 + 3, py + Math.sin(a) * l * .5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    wingTex.needsUpdate = true; draw(); });
  const wingMat = new THREE.MeshStandardMaterial({map: wingTex, alphaTest: .5, side: THREE.DoubleSide, roughness: .96, metalness: 0, emissive: 0xfff3dc, emissiveMap: wingTex, emissiveIntensity: .12});
  wingMat.alphaToCoverage = true;
  const depthMat = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: wingTex, alphaTest: .5});
  const NU = 14, NV = 12;
  function wing(side) {
    const g = new THREE.PlaneGeometry(1, 1, NU, NV), uv = g.attributes.uv;
    const m = new THREE.Mesh(g, wingMat); m.customDepthMaterial = depthMat; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; moth.add(m);
    const P = g.attributes.position;
    m.userData.set = (thetaAt, curl) => { // thetaAt(v): lift angle along the body; curl: tip droop
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i, u = uv.getX(k), v = 1 - uv.getY(k);
        const th = thetaAt(v), x0 = u * W, bend = curl * u * u;
        P.setXYZ(k, side * (x0 * Math.cos(th) + bend * Math.sin(th) * .2), x0 * Math.sin(th) - bend, zOf(12 + v * 86)); }
      P.needsUpdate = true; g.computeVertexNormals(); };
    return m;
  }
  const wR = wing(1), wL = wing(-1);

  // --- body: rolled paper with inked bands, head, antennae
  const paperMat = new THREE.MeshStandardMaterial({color: 0xefeae0, roughness: .95});
  const inkMat = new THREE.MeshStandardMaterial({color: 0x101012, roughness: .6});
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.092, .62, 8, 20), paperMat); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, .92); body.castShadow = true; moth.add(body);
  for (const z of [-.2, -.03, .14, .29]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(.094 - Math.max(0, z - .1) * .09, .005, 6, 40), inkMat); ring.position.z = z; ring.scale.y = .92; moth.add(ring); }
  const head = new THREE.Mesh(new THREE.SphereGeometry(.082, 24, 16), paperMat); head.position.set(0, .005, zOf(36.5)); head.castShadow = true; moth.add(head);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.022, 12, 8), inkMat); eye.position.set(sx * .058, .03, zOf(36.5) - .045); moth.add(eye);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(sx * .03, .05, zOf(35)), new THREE.Vector3(sx * .12, .26, zOf(26)), new THREE.Vector3(sx * .44, .13, zOf(19)));
    const ant = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .0065, 6), inkMat); ant.castShadow = true; moth.add(ant);
    const pts = []; for (let i = 3; i < 22; i++) { const t = i / 22, p = curve.getPoint(t), tg = curve.getTangent(t), n = new THREE.Vector3(-tg.z, 0, tg.x).normalize().multiplyScalar(.05 * Math.sin(t * Math.PI));
      pts.push(p, p.clone().add(n).add(new THREE.Vector3(0, .01, 0)), p, p.clone().sub(n).add(new THREE.Vector3(0, .01, 0))); }
    moth.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({color: 0x101012})));
  }
  // --- the entomology pin: steel shaft, blue enamel head
  const pin = new THREE.Group(); pin.position.set(0, 0, -.12); pin.rotation.z = -.07; pin.rotation.x = .05; root.add(pin);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.0085, .0085, 1.25, 10), new THREE.MeshStandardMaterial({color: 0xd9dade, metalness: 1, roughness: .22})); shaft.position.y = .625; shaft.castShadow = true; pin.add(shaft); pin.scale.y = .8;
  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(.052, 24, 16), new THREE.MeshPhysicalMaterial({color: 0x2b3acf, roughness: .25, clearcoat: 1, clearcoatRoughness: .08})); pinHead.position.y = 1.27; pinHead.castShadow = true; pin.add(pinHead);

  // --- motion: rest, breathe, flutter when the pointer comes near, drag to turn
  const st = {rot: -.34, v: 0, tilt: 0, down: false, lx: 0, e: 0, eT: 0, burst: 2.5, px: 0, py: 0};
  cv.addEventListener('pointerdown', e => { st.down = true; st.lx = e.clientX; st.eT = 1; cv.classList.add('grabbing'); });
  addEventListener('pointerup', () => { st.down = false; cv.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(), nx = (e.clientX - b.left) / b.width - .5, ny = (e.clientY - b.top) / b.height - .5;
    st.px = clamp(nx, -1, 1); st.py = clamp(ny, -1, 1); if (Math.hypot(nx, ny) < .36) st.eT = 1;
    if (st.down) { const dx = e.clientX - st.lx; st.lx = e.clientX; st.v = dx * .008; st.rot += st.v; } }, {passive: true});
  cv.addEventListener('pointerleave', () => { st.eT = 0; });
  cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.06; if (e.key === 'ArrowRight') st.v = .06; if (e.key === ' ' || e.key === 'Enter') { st.eT = 1; e.preventDefault(); } });
  function pose(T) {
    const breathe = .2 + .07 * Math.sin(T * .9);
    const beat = w => .1 + 1.02 * (.5 + .5 * Math.sin(T * 30 - w));       // quick beats, hind wing lags
    const th = v => lerp(breathe + .04 * Math.sin(T * .9 - v * 1.4), beat(v * 1.25), st.e);
    wR.userData.set(th, .1 + .05 * st.e); wL.userData.set(th, .1 + .05 * st.e);
    moth.position.y = .3 + st.e * .16 + st.e * .05 * Math.sin(T * 30 + 1) + .008 * Math.sin(T * .9);
    moth.rotation.x = -.05 + st.e * .03 * Math.sin(T * 15);
    wingMat.emissiveIntensity = .12 + .26 * st.e + .1 * Math.max(0, Math.sin(T * .9));
    root.rotation.y = st.rot + st.px * .07; root.rotation.x = st.tilt + st.py * .03;
  }
  function draw() { r.render(s, c); }
  if (reduce) { pose(0); draw(); cv.addEventListener('pointermove', () => { pose(0); draw(); }); return; }
  loop(cv, (dt, T) => {
    if (!st.down) { st.rot += st.v; st.v *= Math.pow(.03, dt); }
    st.burst -= dt; if (st.burst < 0) { st.eT = 1; if (st.burst < -.55) { st.burst = 5 + Math.random() * 5; if (!st.down) st.eT = 0; } }
    st.e += (st.eT - st.e) * Math.min(1, dt * (st.eT ? 9 : 3.2)); if (st.eT && !st.down && st.burst > 0) st.eT = Math.max(0, st.eT - dt * 1.1);
    pose(T); draw();
  });
});

/* =====================================================================
   2. TRY IT ON: sculpted plaster forms with the drawing projected on
   ===================================================================== */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, rx, ry, rz) => { const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz); };
function rcone(px, py, pz, ax, ay, az, bx, by, bz, r1, r2) { const bax = bx - ax, bay = by - ay, baz = bz - az, l2 = bax * bax + bay * bay + baz * baz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = px - ax, pay = py - ay, paz = pz - az, y = pax * bax + pay * bay + paz * baz, z = y - l2; const cx = pax * l2 - bax * y, cy = pay * l2 - bay * y, cz = paz * l2 - baz * y; const x2 = cx * cx + cy * cy + cz * cz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2; if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2; if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1; return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1; }
const cap = (px, py, pz, ax, ay, az, bx, by, bz, r) => rcone(px, py, pz, ax, ay, az, bx, by, bz, r, r);

// Each form is a "life cast": smooth anatomy, cut flat where the cast ends. upi = scene units per inch.
const FORMS = {
  forearm: { upi: .5, ext: [2.75, 1.2, 1.25], yaw: -.22, tilt: 0, scale: 1, lift: .86, p0: [.5, 2, .25], up: [0, 0, -1], label: 'forearm',
    sdf(x, y, z) { let d = rcone(x, y / .86, z, -2.3, 0, 0, 2.15, 0, 0, .98, .6) * .86;
      d = smin(d, ell(x + 1.2, y - .1, z - .18, 1.35, .74, .8), .4); d = smin(d, ell(x - 2.55, y + .02, z, .7, .4, .74), .34);
      return smax(d, Math.abs(x) - 2.5, .07); } },
  ankle: { upi: .5, ext: [1.35, 2.55, 2.45], yaw: -1.05, tilt: 0, scale: .82, lift: 2.4, p0: [2, -.2, .1], up: [0, 1, 0], label: 'ankle',
    sdf(x, y, z) { let d = rcone(x, y, z, 0, 2.7, -.08, 0, -.95, 0, 1.02, .55);
      d = smin(d, ell(x, y - 1.55, z + .36, .92, 1.25, .88), .45);
      let f = rcone(x / 1.06, y, z, 0, -1.72, -.5, 0, -1.98, 1.85, .64, .43); f = smax(f, -(y + 2.36), .12); d = smin(d, f, .42);
      d = smin(d, ell(x - .55, y + 1.04, z + .03, .25, .3, .27), .2); d = smin(d, ell(x + .53, y + .94, z + .0, .24, .3, .27), .2);
      d = smax(d, y - 2.42, .06); return smax(d, z - 2.2, .06); } },
  collar: { upi: .42, ext: [3.45, 2.25, 1.6], yaw: .3, tilt: 0, scale: .74, lift: 1.9, p0: [1.25, -.32, 3], up: [0, 1, 0], label: 'collarbone',
    sdf(x, y, z) { let d = ell(x, y + 1.6, z + .12, 3.0, 2.5, 1.2);
      d = smin(d, rcone(x, y, z, 0, .1, -.3, 0, 2.4, -.02, .84, .72), .6);
      const ax = Math.abs(x);
      d = smin(d, ell(ax - 2.8, y + .42, z + .16, .96, .9, .96), .55);
      d = smin(d, cap(ax, y, z, .6, 1.25, -.42, 2.45, .2, -.3, .4), .55);
      d = smin(d, cap(ax, y, z, .3, -.02, .9, 2.35, .3, .5, .15), .22);
      d = smax(d, -ell(x, y - .2, z - 1.04, .34, .3, .3), .22);
      d = smax(d, -(y + 1.85), .06); d = smax(d, y - 2.1, .06); return smax(d, ax - 3.32, .06); } }
};
function sdfGeometry(fn, res, ext) { // same approach as the reference tooth: sample the field, march, rescale
  const mc = new MarchingCubes(res, new THREE.MeshBasicMaterial(), false, false, 200000); mc.isolation = 0;
  const n = res, h = n / 2, F = mc.field;
  for (let k = 0; k < n; k++) { const z = (k - h) / h * ext[2]; for (let j = 0; j < n; j++) { const y = (j - h) / h * ext[1]; const o = k * n * n + j * n; for (let i = 0; i < n; i++) F[o + i] = -fn((i - h) / h * ext[0], y, z); } }
  mc.update(); const cnt = mc.count;
  const P = mc.geometry.attributes.position.array.slice(0, cnt * 3), N = mc.geometry.attributes.normal.array.slice(0, cnt * 3);
  for (let i = 0; i < cnt; i++) { const a = i * 3; P[a] *= ext[0]; P[a + 1] *= ext[1]; P[a + 2] *= ext[2]; const nx = N[a] / ext[0], ny = N[a + 1] / ext[1], nz = N[a + 2] / ext[2], l = Math.hypot(nx, ny, nz) || 1; N[a] = nx / l; N[a + 1] = ny / l; N[a + 2] = nz / l; }
  mc.geometry.dispose();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
const grad = (fn, p, o = new THREE.Vector3()) => { const e = .012; return o.set(fn(p.x + e, p.y, p.z) - fn(p.x - e, p.y, p.z), fn(p.x, p.y + e, p.z) - fn(p.x, p.y - e, p.z), fn(p.x, p.y, p.z + e) - fn(p.x, p.y, p.z - e)).normalize(); };
function toSurface(fn, p) { const g = new THREE.Vector3(); for (let i = 0; i < 12; i++) { const d = fn(p.x, p.y, p.z); if (Math.abs(d) < .002) break; grad(fn, p, g); p.addScaledVector(g, -d); } return p; }

lazy($('#try3d'), () => {
  const cv = $('#try3d'), stageEl = $('#tryStage'), handle = $('#pvHandle'), hint = $('#pvHint');
  const {r, s, c} = stage(cv, {fov: 26, cam: [0, 5.2, 12.6], look: [0, .95, 0], light: [4.2, 7, 5.2], shadow: 5, exposure: .92, fill: .22, envI: .34, keyI: 1.75, shadowO: .2});
  const holder = new THREE.Group(); s.add(holder);
  const U = {inv: {value: new THREE.Matrix4()}, tex: {value: null}, dir: {value: new THREE.Vector3(0, 1, 0)}, hi: {value: 0}, on: {value: 0}};
  const mat = new THREE.MeshStandardMaterial({color: 0xe4ded2, roughness: .86, metalness: 0});
  mat.onBeforeCompile = sh => {
    sh.uniforms.uInv = U.inv; sh.uniforms.uTex = U.tex; sh.uniforms.uDir = U.dir; sh.uniforms.uHi = U.hi; sh.uniforms.uOn = U.on;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP;varying vec3 vLN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLP=position;vLN=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv;uniform sampler2D uTex;uniform vec3 uDir;uniform float uHi;uniform float uOn;varying vec3 vLP;varying vec3 vLN;')
      .replace('#include <color_fragment>', `#include <color_fragment>
       { vec3 dp=(uInv*vec4(vLP,1.)).xyz; float face=smoothstep(-.05,.25,dot(normalize(vLN),uDir));
         if(abs(dp.x)<.62&&abs(dp.y)<.62&&abs(dp.z)<.5){
           if(abs(dp.x)<.5&&abs(dp.y)<.5){ float a=texture2D(uTex,vec2(dp.x+.5,dp.y+.5)).r; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.045,.06),min(1.,a*1.25)*face*.96*uOn); }
           float e=max(abs(dp.x),abs(dp.y)); float ring=smoothstep(.555,.565,e)*(1.-smoothstep(.575,.585,e));
           float dash=step(.5,fract((abs(dp.x)>abs(dp.y)?dp.y:dp.x)*9.));
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.23,.81),ring*dash*face*uHi*.9); } }`);
  };
  // true-scale ruler lying on the bench
  const rc = document.createElement('canvas'); rc.width = 512; rc.height = 64; { const x = rc.getContext('2d'); x.fillStyle = '#f3f0e8'; x.fillRect(0, 0, 512, 64); x.fillStyle = INK; x.font = '500 18px "IBM Plex Mono", ui-monospace, monospace';
    for (let i = 0; i <= 16; i++) { const px = 16 + i * 30, big = i % 4 === 0; x.fillRect(px - 1, 0, big ? 2.5 : 1.2, big ? 30 : i % 2 ? 12 : 20); if (big) x.fillText(String(i / 4), px + 6, 54); } x.fillText('in', 468, 54); }
  const rtex = new THREE.CanvasTexture(rc); rtex.colorSpace = THREE.SRGBColorSpace; rtex.anisotropy = 8;
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(1, .02, .26), [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshStandardMaterial({color: 0xf3f0e8, roughness: .8, map: i === 2 ? rtex : null})));
  ruler.castShadow = true; ruler.receiveShadow = true; s.add(ruler);

  const cache = {}, st = {part: null, id: null, size: 2.5, rot: 0, yaw: 0, v: 0, P: new THREE.Vector3(), N: new THREE.Vector3(0, 1, 0), mode: null, lx: 0, hi: 0, hiT: 0, touched: false};
  let mesh = null, F = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), M = new THREE.Matrix4();
  function setPart(part) {
    if (part === st.part) return; st.part = part; F = FORMS[part];
    if (!cache[part]) cache[part] = sdfGeometry(F.sdf, mobile ? 60 : 84, F.ext);
    if (mesh) holder.remove(mesh);
    mesh = new THREE.Mesh(cache[part], mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.scale.setScalar(F.scale); holder.add(mesh);
    holder.position.y = F.lift * F.scale + .04; st.yaw = F.yaw; st.v = 0;
    st.P.set(...F.p0); toSurface(F.sdf, st.P); grad(F.sdf, st.P, st.N);
    const len = 4 * F.upi * F.scale * (512 / 480); // texture spans 16 quarter inches over 480 px of 512
    ruler.scale.set(len, 1, 1); ruler.position.set(-.6, .011, F.ext[2] * F.scale + .75); ruler.rotation.y = .06;
  }
  function setArt(id) {
    if (id === st.id) return; st.id = id; const sym = document.getElementById('f-' + id); if (!sym) return;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="768" height="768"><rect x="-4" y="-4" width="108" height="108" fill="#000"/><g fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${sym.innerHTML}</g></svg>`;
    svgCanvas(svg, 768, 768, cvs => { if (st.id !== id) return; U.tex.value?.dispose(); const t = new THREE.CanvasTexture(cvs); t.anisotropy = 8; t.generateMipmaps = true; U.tex.value = t; U.on.value = 1; if (reduce) draw(); });
  }
  function decal() { // build the projector frame on the surface: Z = normal, Y = the drawing's "up"
    const up = tmp.set(...F.up); X.crossVectors(up, st.N); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(st.N, X).normalize();
    const a = st.rot * Math.PI / 180, cx = Math.cos(a), sx = Math.sin(a), S = st.size * F.upi * 1.08; // 1.08: art sits in a 108-unit box
    const x2 = X.clone().multiplyScalar(cx).addScaledVector(Y, sx), y2 = Y.clone().multiplyScalar(cx).addScaledVector(X, -sx);
    M.makeBasis(x2.multiplyScalar(S), y2.multiplyScalar(-S), st.N.clone().multiplyScalar(S * .9 + .5)); M.setPosition(st.P);
    U.inv.value.copy(M).invert(); U.dir.value.copy(st.N);
  }
  function hit(e) { const b = cv.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height * 2 - 1)); ray.setFromCamera(ndc, c); const h = ray.intersectObject(mesh, false)[0]; return h ? mesh.worldToLocal(h.point.clone()) : null; }
  function moveTo(p) { st.P.copy(p); toSurface(F.sdf, st.P); grad(F.sdf, st.P, st.N); }
  function touched() { if (!st.touched) { st.touched = true; if (hint) hint.hidden = true; } }
  // the handle is a real element that follows the drawing: pointer drags and arrow keys move it over the surface
  handle.addEventListener('pointerdown', e => { st.mode = 'move'; st.hiT = 1; touched(); try { handle.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  handle.addEventListener('pointermove', e => { if (st.mode !== 'move') return; const p = hit(e); if (p) moveTo(p); if (reduce) draw(); });
  ['pointerup', 'pointercancel'].forEach(t => handle.addEventListener(t, () => { st.mode = null; st.hiT = 0; }));
  handle.addEventListener('focus', () => st.hiT = 1); handle.addEventListener('blur', () => { if (st.mode !== 'move') st.hiT = 0; });
  handle.addEventListener('pointerenter', () => st.hiT = 1); handle.addEventListener('pointerleave', () => { if (st.mode !== 'move' && document.activeElement !== handle) st.hiT = 0; });
  handle.addEventListener('keydown', e => { const k = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[e.key]; if (!k) return; e.preventDefault(); touched();
    const up = tmp.set(...F.up); X.crossVectors(up, st.N).normalize(); Y.crossVectors(st.N, X).normalize(); moveTo(st.P.clone().addScaledVector(X, k[0] * .12).addScaledVector(Y, k[1] * .12)); if (reduce) draw(); });
  cv.addEventListener('pointerdown', e => { st.mode = 'turn'; st.lx = e.clientX; cv.classList.add('grabbing'); touched(); });
  addEventListener('pointerup', () => { if (st.mode === 'turn') st.mode = null; cv.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (st.mode !== 'turn') return; const dx = e.clientX - st.lx; st.lx = e.clientX; st.v = dx * .008; st.yaw += st.v; if (reduce) draw(); }, {passive: true});
  cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.05; if (e.key === 'ArrowRight') st.v = .05; });

  function apply(d) { setPart(d.part); setArt(d.id); st.size = d.size; st.rot = d.rot; if (reduce) draw(); }
  addEventListener('pm:pv', e => apply(e.detail));
  apply(window.pmPV || {id: 'luna', part: 'forearm', size: 2.5, rot: 0});

  const wp = new THREE.Vector3();
  function draw() {
    holder.rotation.y = st.yaw; decal(); U.hi.value = st.hi; r.render(s, c);
    // keep the handle over the drawing; hide it when the drawing has turned away
    wp.copy(st.P); mesh.localToWorld(wp); const facing = tmp.copy(st.N).transformDirection(mesh.matrixWorld).dot(X.copy(c.position).sub(wp).normalize());
    wp.project(c); const b = cv.getBoundingClientRect(), px = (wp.x * .5 + .5) * b.width, py = (-wp.y * .5 + .5) * b.height, d = Math.max(64, st.size * F.upi * F.scale * b.height * .15);
    handle.style.transform = `translate(${(px - d / 2).toFixed(1)}px,${(py - d / 2).toFixed(1)}px)`; handle.style.width = handle.style.height = d.toFixed(0) + 'px'; handle.style.visibility = facing > .05 ? 'visible' : 'hidden';
  }
  window.pmTry = {state: st, draw};
  if (reduce) { draw(); return; }
  loop(cv, dt => { if (st.mode !== 'turn') { st.yaw += st.v; st.v *= Math.pow(.02, dt); } st.hi += (st.hiT - st.hi) * Math.min(1, dt * 10); draw(); });
});

/* =====================================================================
   3. INTERLUDE: ink blooming in water (fragment shader, driven by scroll)
   ===================================================================== */
lazy($('#ink3d'), () => {
  const cv = $('#ink3d');
  const r = new THREE.WebGLRenderer({canvas: cv, antialias: false, alpha: false, powerPreference: 'low-power'}); r.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1 : 1.25) * .75);
  const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const U = {uT: {value: 0}, uP: {value: 0}, uR: {value: new THREE.Vector2(1, 1)}};
  s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: U, depthTest: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;
   uniform float uT,uP;uniform vec2 uR;
   float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
   void main(){
    vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y; float t=uT*.045;
    vec2 q=p*1.35+vec2(0.,t*.6);
    vec2 w=vec2(fbm(q+vec2(0.,t)),fbm(q+vec2(5.2,1.3-t)));
    vec2 w2=vec2(fbm(q+3.2*w+vec2(1.7,9.2)+t*.7),fbm(q+3.2*w+vec2(8.3,2.8)-t*.5));
    float f=fbm(q+3.4*w2);
    // the plume enters from the upper right and reaches further as the section scrolls
    float d=length((p-vec2(.62*uR.x/uR.y*.62,.62))*vec2(.72,1.));
    float reach=mix(.5,2.1,uP);
    float m=smoothstep(reach,reach-.95,d);
    float ink=smoothstep(.34,.82,f*1.35*m+m*.12);
    float vein=pow(clamp(length(w2)-.55,0.,1.),2.)*m;
    vec3 bg=vec3(.039,.039,.043);
    vec3 col=bg+ink*vec3(.105,.11,.16)+vein*vec3(.20,.24,.62)*1.2+ink*ink*vec3(.05,.05,.07);
    col+=(h(gl_FragCoord.xy+uT)-.5)*.012;
    gl_FragColor=vec4(col,1.);}`})));
  const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; if (!w || !hh) return; r.setSize(w, hh, false); r.getDrawingBufferSize(U.uR.value); };
  new ResizeObserver(size).observe(cv); size();
  if (reduce) { U.uP.value = .8; U.uT.value = 30; r.render(s, c); return; }
  loop(cv, (dt, T) => { U.uT.value = T + 20; U.uP.value += ((window.pmInk ?? .4) - U.uP.value) * Math.min(1, dt * 3); r.render(s, c); });
});
