// Velvet Static: real-time 3D. A turntable deck (hero + "Build your night") and a light-show shader (the interlude).
// stage() makes a lit renderer, lazy() starts it near the viewport, loop() pauses off-screen,
// tags() pins HTML callouts to 3D anchors. The record uses canvas-made groove normal, roughness and anisotropy maps.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});
const audio = () => window.__vsAudio || {level: 0, playing: false};

/* ---------- helpers ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c;
  t.userData.redraw = () => { draw(c.getContext('2d'), w, h); t.needsUpdate = true; }; return t;
}
const radialTex = stops => canvasTex(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, w, w); });
// Club booth light rig for reflections: dark room, warm softbox overhead, tall white strips, one coral strip.
function boothEnv(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: 0x120a0c, side: THREE.BackSide})));
  const box = (w, h, pos, i, tint = 0xfff1e4) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(i), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box(10, 6, [0, 14, 2], 6); box(1.4, 14, [-11, 4, 4], 12); box(1.1, 14, [11, 5, 2], 3.5, 0xff7a55); box(1.2, 14, [9, 4, 7], 7);
  box(2.2, 12, [-6, 3, -11], 5); box(2.4, 10, [7, 2, -10], 4, 0xffc890); box(14, 3, [0, 1, 14], 1.6); box(16, 16, [0, -12, 0], .5, 0x2a1c1e); box(8, 4, [-3, 9, 9], 2.2, 0xe8eef5);
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 30, cam = [0, 6, 10], look = [0, 0, 0], exposure = 1, wideFov = 0} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure; r.setClearColor(0x000000, 0);
  const s = new THREE.Scene(); s.environment = boothEnv(r);
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 120); c.position.set(...cam); c.lookAt(...look);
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
const std = o => new THREE.MeshStandardMaterial(o), phys = o => new THREE.MeshPhysicalMaterial(o);

/* ---------- canvas-made surface maps ---------- */
let VINYL = null;
// Record surface maps in one pass: tangent-space normal (radial groove ripple), roughness (track gaps are glossy),
// and an anisotropy map whose direction runs around the record, so highlights stretch into the classic radial bow-tie.
function vinylMaps() {
  if (VINYL) return VINYL;
  const N = 1024, nrm = new ImageData(N, N), rgh = new ImageData(N, N), ani = new ImageData(N, N);
  const gaps = [.5, .585, .66, .735, .81, .885], ring = [];
  for (let i = 0; i < 400; i++) ring.push(Math.random());
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const u = (px + .5) / N - .5, v = .5 - (py + .5) / N, r = Math.hypot(u, v) * 2, th = Math.atan2(v, u), k = (py * N + px) * 4;
    const cs = Math.cos(th), sn = Math.sin(th);
    let groove = r > .4 && r < .975 ? 1 : 0, gap = 0;
    for (const g of gaps) if (Math.abs(r - g) < .006) gap = 1;
    if (gap) groove = 0;
    const ri = Math.floor(r * 380), jitter = ring[ri % 400];
    const ph = r * 2 * Math.PI * 120, g = groove * (.22 + jitter * .2) * Math.cos(ph) + (gap ? .0 : 0);
    let nx = -g * cs, ny = -g * sn, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    nrm.data[k] = (nx * .5 + .5) * 255; nrm.data[k + 1] = (ny * .5 + .5) * 255; nrm.data[k + 2] = (nz * .5 + .5) * 255; nrm.data[k + 3] = 255;
    const rough = r > .975 ? .2 : gap ? .1 : groove ? .26 + jitter * .12 : .16;
    rgh.data[k] = rgh.data[k + 1] = rgh.data[k + 2] = rough * 255; rgh.data[k + 3] = 255;
    // direction tangent to the circle (-sin, cos), strength in blue
    ani.data[k] = (-sn * .5 + .5) * 255; ani.data[k + 1] = (cs * .5 + .5) * 255; ani.data[k + 2] = (groove ? 1 : gap ? .25 : .5) * 255; ani.data[k + 3] = 255;
  }
  const mk = img => { const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
  VINYL = {normal: mk(nrm), rough: mk(rgh), aniso: mk(ani)};
  return VINYL;
}
// Brushed aluminium top plate with the printed markings of the deck.
function plateTex(W, D) {
  const w = 2048, h = Math.round(2048 * D / W);
  const col = canvasTex(w, h, (x) => {
    x.fillStyle = '#c6c9cd'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const y = Math.random() * h, a = Math.random() * .045; x.fillStyle = Math.random() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; x.fillRect(Math.random() * w - 200, y, 200 + Math.random() * 1400, 1 + Math.random() * 1.2); }
    const U = X => (X + W / 2) / W * w, V = Z => (Z + D / 2) / D * h;
    x.fillStyle = 'rgba(20,14,16,.85)'; x.textBaseline = 'middle';
    x.font = '800 54px "Big Shoulders Display", "Arial Narrow", sans-serif'; x.letterSpacing = '10px'; x.fillText('THE VYBE DISTRICT', U(-2.05), V(-1.52));
    x.font = '600 22px "Instrument Sans", Arial, sans-serif'; x.letterSpacing = '5px'; x.fillText('DIRECT DRIVE  ·  OPEN FORMAT', U(-2.05), V(-1.4));
    x.fillText('START · STOP', U(-2.04), V(1.18)); x.fillText('33', U(-1.42), V(1.46)); x.fillText('45', U(-1.18), V(1.46));
    x.textAlign = 'right'; x.fillText('PITCH', U(1.9), V(.05));
    for (let i = 0; i <= 16; i++) { const z = .2 + i / 16 * 1.2, big = i % 4 === 0; x.fillRect(U(1.84) - (big ? 34 : 18), V(z) - 1.5, big ? 34 : 18, 3); }
    x.fillText('+8', U(1.76), V(.2)); x.fillText('0', U(1.76), V(.8)); x.fillText('−8', U(1.76), V(1.4));
  });
  const rough = canvasTex(1024, 512, (x, cw, ch) => { x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, cw, ch); for (let i = 0; i < 5000; i++) { const g = 80 + Math.random() * 60 | 0; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(Math.random() * cw - 100, Math.random() * ch, 100 + Math.random() * 700, 1); } }, false);
  return {col, rough};
}
// Strobe dots on the platter rim: four rows, polished dots on dark aluminium.
const platterSide = () => canvasTex(4096, 96, (x, w, h) => {
  x.fillStyle = '#3a3b3e'; x.fillRect(0, 0, w, h); x.fillStyle = '#56585c'; x.fillRect(0, 0, w, 10); x.fillRect(0, h - 8, w, 8);
  [[183, 20], [180, 37], [135, 55], [133, 73]].forEach(([n, y]) => { x.fillStyle = '#eceff2'; for (let i = 0; i < n; i++) { x.beginPath(); x.arc((i + .5) / n * w, y, 4.6, 0, 7); x.fill(); } });
});
// The record label: brand mark, genre colour rings, speed.
function drawLabel(x, S, cfg) {
  const c = S / 2; x.clearRect(0, 0, S, S); x.save(); x.translate(c, c);
  x.fillStyle = cfg.base; x.beginPath(); x.arc(0, 0, c, 0, 7); x.fill();
  const rings = cfg.rings.length ? cfg.rings : [cfg.ink];
  const r0 = c * .66, r1 = c * .93, bw = (r1 - r0) / rings.length;
  rings.forEach((col, i) => { x.strokeStyle = col; x.lineWidth = bw * .62; x.beginPath(); x.arc(0, 0, r0 + bw * (i + .5), 0, 7); x.stroke(); });
  x.strokeStyle = cfg.ink; x.globalAlpha = .35; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, c * .62, 0, 7); x.stroke(); x.globalAlpha = 1;
  x.fillStyle = cfg.ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `900 ${S * .15}px "Big Shoulders Display", "Arial Narrow", sans-serif`; x.letterSpacing = `${S * .006}px`;
  x.fillText('VYBE', 0, -S * .14); x.fillText('DISTRICT', 0, S * .145);
  x.font = `600 ${S * .036}px "Instrument Sans", Arial, sans-serif`; x.letterSpacing = `${S * .006}px`;
  x.fillText(cfg.rpm === 45 ? '45 RPM' : '33⅓ RPM', S * .26, 0); x.fillText('SIDE A', -S * .26, 0);
  // curved credit line
  const txt = (cfg.line || 'CHICAGO  ·  OPEN FORMAT  ·  READ LIVE  ·  ').toUpperCase(); x.font = `600 ${S * .03}px "Instrument Sans", Arial, sans-serif`; x.letterSpacing = '0px';
  const R = c * .975 - S * .03, step = (S * .033) / R; let a = -Math.PI / 2 - step * txt.length / 2;
  if (!cfg.rings.length) for (const ch of txt) { x.save(); x.rotate(a); x.translate(0, -R + S * .02); x.fillText(ch, 0, 0); x.restore(); a += step; }
  x.fillStyle = '#0b0a0a'; x.beginPath(); x.arc(0, 0, S * .022, 0, 7); x.fill();
  x.restore();
}

/* ---------- the deck ---------- */
const W = 4.53, D = 3.53, PC = new THREE.Vector3(-.55, 0, .02), PIV = new THREE.Vector3(1.55, 0, -1.15), REC_Y = .162, REC_R = 1.524;
function roundedRect(w, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
class Deck {
  constructor(scene, cfg) {
    this.root = new THREE.Group(); scene.add(this.root); this.g = new THREE.Group(); this.root.add(this.g); const g = this.g;
    const chrome = std({color: 0xe8eaee, metalness: 1, roughness: .16}), alu = std({color: 0xc9ccd1, metalness: 1, roughness: .32}), black = phys({color: 0x0e0d0f, roughness: .42, metalness: .1, clearcoat: .35, clearcoatRoughness: .3}), rubber = std({color: 0x0a0a0b, roughness: .9});
    // plinth body
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(W - .08, D - .08, .16), {depth: .76, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 4, curveSegments: 10}), black);
    body.rotation.x = -Math.PI / 2; body.position.y = -.84; g.add(body);
    const {col, rough} = plateTex(W, D), pg = new THREE.ShapeGeometry(roundedRect(W - .1, D - .1, .14), 8), pp = pg.attributes.position, uv = pg.attributes.uv;
    for (let i = 0; i < pp.count; i++) uv.setXY(i, (pp.getX(i) + W / 2) / W, (pp.getY(i) + D / 2) / D);
    const plate = new THREE.Mesh(pg, phys({map: col, metalness: .6, roughness: .42, roughnessMap: rough, anisotropy: .6, envMapIntensity: 1.1, clearcoat: .15, clearcoatRoughness: .4}));
    plate.rotation.x = -Math.PI / 2; plate.position.y = .002; g.add(plate);
    // feet
    [[-1.85, -1.4], [1.85, -1.4], [-1.85, 1.4], [1.85, 1.4]].forEach(([x, z]) => { const f = new THREE.Mesh(new THREE.CylinderGeometry(.32, .36, .16, 32), rubber); f.position.set(x, -.96, z); g.add(f); const r = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .03, 32), alu); r.position.set(x, -.875, z); g.add(r); });
    // platter, slipmat, record
    this.spin = new THREE.Group(); this.spin.position.copy(PC); g.add(this.spin);
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.64, .13, 128, 1), [std({map: platterSide(), metalness: .9, roughness: .3}), alu, alu]); pl.position.y = .068; this.spin.add(pl);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.655, .012, 8, 128), chrome); lip.rotation.x = Math.PI / 2; lip.position.y = .133; this.spin.add(lip);
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.56, .012, 96), std({color: 0x1b1214, roughness: 1})); mat.position.y = .14; this.spin.add(mat);
    const vm = vinylMaps();
    this.vinyl = phys({color: 0x111012, roughness: 1, roughnessMap: vm.rough, normalMap: vm.normal, normalScale: new THREE.Vector2(.55, .55), anisotropy: 1, anisotropyMap: vm.aniso, metalness: 0, clearcoat: .5, clearcoatRoughness: .22, envMapIntensity: 1.7, specularIntensity: 1});
    this.rec = new THREE.Group(); this.spin.add(this.rec);
    const top = new THREE.Mesh(new THREE.CircleGeometry(REC_R, 160), this.vinyl); top.rotation.x = -Math.PI / 2; top.position.y = REC_Y; this.rec.add(top); this.recTop = top;
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(REC_R, REC_R, .02, 160, 1, true), phys({color: 0x0c0b0c, roughness: .25, clearcoat: .6})); edge.position.y = REC_Y - .01; this.rec.add(edge);
    this.labelTex = canvasTex(1024, 1024, () => {}); this.labelCfg = {base: '#ff5e3a', ink: '#120a0c', rings: [], rpm: 33};
    const lab = new THREE.Mesh(new THREE.CircleGeometry(.5, 96), std({map: this.labelTex, roughness: .55, metalness: 0})); lab.rotation.x = -Math.PI / 2; lab.position.y = REC_Y + .0015; this.rec.add(lab);
    const spd = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .09, 24), chrome); spd.position.y = REC_Y + .045; this.spin.add(spd);
    // strobe light
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .14, .16, 32), alu); sl.position.set(-2.08, .08, .72); g.add(sl);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .02, 24), new THREE.MeshBasicMaterial({color: 0xff4a2a})); lens.position.set(-2.08, .17, .72); g.add(lens);
    const strobe = new THREE.PointLight(0xff3a1a, 1.4, 2.2, 1.6); strobe.position.set(-1.98, .2, .72); g.add(strobe);
    // start/stop + speed buttons
    const ss = new THREE.Mesh(new THREE.BoxGeometry(.5, .05, .32), chrome); ss.position.set(-1.84, .03, 1.44); g.add(ss);
    this.btn = [-1.38, -1.14].map(x => { const m = phys({color: 0x2a2a2d, roughness: .3, metalness: .4, emissive: 0x000000, emissiveIntensity: 1.8}); const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .04, .11), m); b.position.set(x, .025, 1.62); g.add(b); return m; });
    // pitch fader
    const slot = new THREE.Mesh(new THREE.BoxGeometry(.07, .02, 1.26), rubber); slot.position.set(2.0, .006, .8); g.add(slot);
    this.fader = new THREE.Group(); this.fader.position.set(2.0, .05, .8); g.add(this.fader);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(.26, .09, .17), black); this.fader.add(cap);
    const capl = new THREE.Mesh(new THREE.BoxGeometry(.22, .004, .016), new THREE.MeshBasicMaterial({color: 0xf3e7dc})); capl.position.y = .047; this.fader.add(capl);
    this.pitch = 0;
    // tonearm
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .05, 48), chrome); tb.position.set(PIV.x, .025, PIV.z); g.add(tb);
    const col2 = new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, .12, 40), black); col2.position.set(PIV.x, .11, PIV.z); g.add(col2);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(.3, .012, 8, 48), chrome); ring2.rotation.x = Math.PI / 2; ring2.position.set(PIV.x, .17, PIV.z); g.add(ring2);
    const hs = new THREE.Mesh(new THREE.CylinderGeometry(.15, .17, .16, 32), alu); hs.position.set(PIV.x, .25, PIV.z); g.add(hs);
    const ask = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .06, 32), black); ask.position.set(PIV.x + .5, .05, PIV.z - .1); g.add(ask);
    this.yaw = new THREE.Group(); this.yaw.position.set(PIV.x, .33, PIV.z); g.add(this.yaw);
    this.tilt = new THREE.Group(); this.yaw.add(this.tilt);
    const gim = new THREE.Mesh(new THREE.TorusGeometry(.1, .025, 10, 32), chrome); this.tilt.add(gim);
    const curve = new THREE.CatmullRomCurve3([[0, 0, -.32], [0, 0, 0], [0, 0, .85], [.08, 0, 1.5], [.0, 0, 1.95], [-.12, 0, 2.2]].map(p => new THREE.Vector3(...p)));
    this.tilt.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, .028, 14), chrome));
    const cw = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .3, 40), black); cw.rotation.x = Math.PI / 2; cw.position.z = -.48; this.tilt.add(cw);
    const cwr = new THREE.Mesh(new THREE.CylinderGeometry(.135, .135, .05, 40), chrome); cwr.rotation.x = Math.PI / 2; cwr.position.z = -.36; this.tilt.add(cwr);
    const head = new THREE.Group(); head.position.set(-.15, -.015, 2.26); head.rotation.y = .38; this.tilt.add(head);
    const hb = new THREE.Mesh(new THREE.BoxGeometry(.19, .028, .42), alu); hb.position.z = .1; head.add(hb);
    const fl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.09, 0, .02), new THREE.Vector3(.22, .02, .02), new THREE.Vector3(.3, .08, .0)]), 12, .012, 8), chrome); head.add(fl);
    this.cart = phys({color: 0xff5e3a, roughness: .25, clearcoat: 1, clearcoatRoughness: .1});
    const cart = new THREE.Mesh(new THREE.BoxGeometry(.14, .1, .22), this.cart); cart.position.set(0, -.065, .16); head.add(cart);
    const sty = new THREE.Mesh(new THREE.ConeGeometry(.012, .035, 8), chrome); sty.rotation.x = Math.PI; sty.position.set(0, -.13, .24); head.add(sty);
    const rest = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .26, 16), black); rest.position.set(PIV.x + .08, .13, PIV.z + 1.48); g.add(rest);
    const cue = new THREE.Mesh(new THREE.BoxGeometry(.06, .14, .2), chrome); cue.position.set(PIV.x + .48, .07, PIV.z + .55); g.add(cue);
    this.armP = reduce ? 1 : 0; this.armT = 0; this.armOn = true;
    // energy meter on the front fascia
    this.nBars = 28; const bw = 3.6 / this.nBars;
    const barGeo = new THREE.BoxGeometry(bw * .5, 1, .01); barGeo.translate(0, .5, 0);
    this.dim = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({color: 0x241618}), this.nBars);
    this.lit = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({color: 0xffffff, toneMapped: false}), this.nBars);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < this.nBars; i++) { this.dim.setMatrixAt(i, m4.compose(new THREE.Vector3(-1.8 + bw * (i + .5), -.7, D / 2 + .006), new THREE.Quaternion(), new THREE.Vector3(1, .46, 1))); this.lit.setColorAt(i, new THREE.Color(0xff5e3a)); }
    g.add(this.dim); g.add(this.lit); this.bw = bw; this.m4 = m4; this.curve = [.25, .45, .9, .6]; this.curveS = Array(this.nBars).fill(.2);
    this.led = new THREE.Color(0xff5e3a); this.ledT = this.led.clone();
    // contact shadow and a warm pool under the deck
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 6.8), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(0,0,0,.75)'], [.5, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = -1.04; this.root.add(sh);
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(11, 8), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(255,94,58,.4)'], [.45, 'rgba(255,94,58,.1)'], [1, 'rgba(255,94,58,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); this.pool.rotation.x = -Math.PI / 2; this.pool.position.y = -1.05; this.root.add(this.pool);
    // anchors for callouts
    const A = (x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); g.add(o); return o; };
    this.anchor = {record: A(PC.x - .7, REC_Y, PC.z + .85), rig: A(2.0, .1, 1.2), backup: A(-2.1, -.2, -1.6), label: A(PC.x, REC_Y, PC.z)};
    this.rpm = 33; this.speed = 0; this.angle = 0; this.scratch = null;
    this.cue = !!(cfg && cfg.cue); this.down = this.cue ? 0 : 1; this.downT = this.down;
    this.set(cfg || {}); this.paintLabel();
    if (document.fonts) document.fonts.ready.then(() => { this.paintLabel(); col.userData.redraw(); });
  }
  paintLabel() { drawLabel(this.labelTex.userData.canvas.getContext('2d'), 1024, this.labelCfg); this.labelTex.needsUpdate = true; }
  set({label, led, rpm, curve, pitch}) {
    if (label) { Object.assign(this.labelCfg, label); }
    if (rpm) { this.rpm = rpm; this.labelCfg.rpm = rpm; }
    if (label || rpm) this.paintLabel();
    if (led) this.ledT.set(led);
    if (curve) this.curve = curve.slice();
    if (pitch !== undefined) this.pitch = pitch;
  }
  sample(t) { // Catmull-Rom through the four energy points, t in [0,1]
    const p = this.curve, n = p.length - 1, x = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(x), f = x - i;
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(n, i + 2)];
    return Math.min(1, Math.max(0, .5 * ((2 * p1) + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f)));
  }
  tick(dt, T) {
    const lv = audio().playing ? audio().level : 0;
    // tonearm: swing over, lower, creep inward
    if (!reduce) this.armT += dt;
    const swing = reduce ? 1 : sm(.6, 1.8, this.armT);
    if (this.cue) this.down += (this.downT - this.down) * Math.min(1, dt * (reduce ? 60 : 4.5));
    const lower = this.cue ? (swing > .99 ? this.down : 0) : (reduce ? 1 : sm(1.8, 2.5, this.armT)), creep = reduce ? .3 : Math.min(1, Math.max(0, (this.armT - 2.5) / 240));
    this.yaw.rotation.y = -(.08 + swing * (.37 + creep * .15)); this.tilt.rotation.x = -((this.cue ? .1 : .07) * (1 - lower)) - .004;
    // motor: spins up once the needle is down
    const tr = this.cue ? (audio().trackRate ?? 1) : 1, motor = this.cue ? 1 : (lower > .9 ? 1 : 0);
    const target = motor * tr * this.rpm / 60 * Math.PI * 2 * (1 + this.pitch * .08);
    this.speed += (target - this.speed) * Math.min(1, dt * (this.cue ? 9 : target > this.speed ? 1.6 : 3));
    if (this.scratch) { this.angle = this.scratch.angle; } else if (!reduce) this.angle -= this.speed * dt;
    this.spin.rotation.y = this.angle;
    // fader + LEDs
    this.fader.position.z += ((.8 + this.pitch * .52) - this.fader.position.z) * Math.min(1, dt * 8);
    this.led.lerp(this.ledT, Math.min(1, dt * 4));
    this.btn.forEach((m, i) => m.emissive.copy(this.led).multiplyScalar((i === 0) === (this.rpm === 33) ? 1 : 0));
    this.cart.color.copy(this.led); this.pool.material.color.copy(this.led).multiplyScalar(.9 + lv * .8);
    const c = new THREE.Color();
    for (let i = 0; i < this.nBars; i++) {
      const tv = this.sample(i / (this.nBars - 1)), wob = reduce ? 0 : Math.sin(T * 2.2 + i * .7) * .03 + lv * .25 * Math.sin(i * 1.3 + T * 9) ** 2;
      this.curveS[i] += (tv - this.curveS[i]) * Math.min(1, dt * 6);
      const h = Math.max(.02, Math.min(.46, (.06 + this.curveS[i] * .4 + wob)));
      this.m4.compose(new THREE.Vector3(-1.8 + this.bw * (i + .5), -.7, D / 2 + .008), new THREE.Quaternion(), new THREE.Vector3(1, h, 1)); this.lit.setMatrixAt(i, this.m4);
      this.lit.setColorAt(i, c.copy(this.led).multiplyScalar(.75 + this.curveS[i] * .9));
    }
    this.lit.instanceMatrix.needsUpdate = true; this.lit.instanceColor.needsUpdate = true;
  }
}

/* ---------- interaction: rotate deck with inertia; drag on the record to scratch ---------- */
function deckControls(canvas, camera, deck) {
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0, mode: null};
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3(), inv = new THREE.Matrix4();
  const ndc = e => { const b = canvas.getBoundingClientRect(); nd.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); };
  const recAngle = e => { ndc(e); ray.setFromCamera(nd, camera); const n = new THREE.Vector3(0, 1, 0).applyQuaternion(deck.g.getWorldQuaternion(new THREE.Quaternion())); const p = new THREE.Vector3(PC.x, REC_Y, PC.z); deck.g.localToWorld(p); plane.setFromNormalAndCoplanarPoint(n, p); if (!ray.ray.intersectPlane(plane, hit)) return null; inv.copy(deck.g.matrixWorld).invert(); const l = hit.clone().applyMatrix4(inv); return Math.atan2(-(l.z - PC.z), l.x - PC.x); };
  canvas.addEventListener('pointerdown', e => {
    ndc(e); ray.setFromCamera(nd, camera); const onRec = ray.intersectObject(deck.recTop).length > 0;
    st.down = true; st.lx = e.clientX; st.ly = e.clientY; canvas.classList.add('grabbing');
    if (onRec) { const a = recAngle(e); if (a !== null) { st.mode = 'scratch'; deck.scratch = {angle: deck.angle, last: a}; canvas.dispatchEvent(new CustomEvent('vs:scratch', {bubbles: true, detail: {on: true}})); } } else st.mode = 'rotate';
  });
  const up = () => { if (!st.down) return; st.down = false; canvas.classList.remove('grabbing'); if (st.mode === 'scratch') { deck.scratch = null; deck.speed *= .3; canvas.dispatchEvent(new CustomEvent('vs:scratch', {bubbles: true, detail: {on: false}})); } st.mode = null; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('pointermove', e => {
    if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.lx = e.clientX; st.ly = e.clientY;
    if (st.mode === 'scratch') { const a = recAngle(e); if (a !== null) { let d = a - deck.scratch.last; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; deck.scratch.angle += d; deck.scratch.last = a; canvas.dispatchEvent(new CustomEvent('vs:scratch', {bubbles: true, detail: {on: true, d}})); } return; }
    st.v = dx * .008; st.rot += st.v; st.tilt = Math.max(-.22, Math.min(.3, st.tilt + dy * .003));
  });
  canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { st.v = -.07; e.preventDefault(); } if (e.key === 'ArrowRight') { st.v = .07; e.preventDefault(); } });
  st.step = dt => { if (!st.down || st.mode !== 'rotate') { st.rot += st.v; st.v *= Math.pow(.035, dt); st.tilt *= Math.pow(.3, dt); } };
  return st;
}
function lights(s, k = 1) {
  const key = new THREE.DirectionalLight(0xffffff, 2.2 * k); key.position.set(-4, 9, 5); s.add(key);
  const rim = new THREE.DirectionalLight(0xff6a4a, 2.2 * k); rim.position.set(6, 3, -7); s.add(rim);
  const fill = new THREE.DirectionalLight(0xffd9c0, .35 * k); fill.position.set(3, 2, 8); s.add(fill);
}

/* ---------- hero ---------- */
lazy(document.getElementById('hero3d'), () => {
  const canvas = document.getElementById('hero3d'), {r, s, c, look} = stage(canvas, {fov: 24, wideFov: 32, cam: [2.4, 7.6, 11.2], look: [-.15, -.45, .2], exposure: 1.02});
  lights(s);
  const deck = new Deck(s, {label: {base: '#ff5e3a', ink: '#140a0c', rings: []}, led: '#ff5e3a', rpm: 33, curve: [.25, .45, .95, .55], cue: true});
  addEventListener('vs:needle', e => { deck.downT = e.detail.down ? 1 : 0; });
  if (window.__vsNeedleDown) deck.downT = 1;
  deck.root.scale.setScalar(.98); const ctl = deckControls(canvas, c, deck), pin = tags(canvas.parentElement, c, deck.anchor), base = c.position.clone();
  window.__vsHero = {deck, ctl};
  loop(canvas, (dt, T) => {
    ctl.step(dt); deck.tick(dt, T);
    deck.root.rotation.y = -.42 + ctl.rot + (reduce ? 0 : Math.sin(T * .25) * .12); deck.root.rotation.x = ctl.tilt * .6;
    c.position.set(base.x + mouse.x * .8, base.y - mouse.y * .5, base.z); c.lookAt(look); r.render(s, c); pin();
  });
});

/* ---------- build your night ---------- */
lazy(document.getElementById('cfg3d'), () => {
  const canvas = document.getElementById('cfg3d'), {r, s, c, look} = stage(canvas, {fov: 25, wideFov: 32, cam: [1.2, 11.4, 9.8], look: [-.1, -1.25, .35], exposure: 1.02});
  lights(s);
  const deck = new Deck(s, window.__vsCfg || {}); const ctl = deckControls(canvas, c, deck), base = c.position.clone();
  addEventListener('vs:cfg', e => deck.set(e.detail));
  window.__vsCfgDeck = deck;
  loop(canvas, (dt, T) => {
    ctl.step(dt); deck.tick(dt, T);
    deck.root.rotation.y = -.18 + ctl.rot + (reduce ? 0 : Math.sin(T * .2) * .06); deck.root.rotation.x = ctl.tilt * .6;
    c.position.set(base.x + mouse.x * .4, base.y - mouse.y * .3, base.z); c.lookAt(look); r.render(s, c);
  });
});

/* ---------- the light show (interlude) ---------- */
const FRAG = `
precision highp float; varying vec2 vUv; uniform float uT, uP, uL, uM; uniform vec2 uR;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
float sdSeg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float k=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*k);}
float person(vec2 p,float id,float arms,float t){
  float hh=1.+.22*h(vec2(id,1.)),d=length(p-vec2(0.,hh))-.17;
  d=min(d,max(abs(p.x)-.07,abs(p.y-(hh-.22))-.1));
  vec2 q=p-vec2(0.,hh-.62);d=min(d,length(max(abs(q)-vec2(.17,.2),0.))-.14);
  d=min(d,max(abs(p.x)-.3,p.y-(hh-.66)));
  float up=step(.35,h(vec2(id,7.)))*arms,sw=sin(t*2.6+id*6.)*.18;
  vec2 s1=vec2(-.25,hh-.42),s2=vec2(.25,hh-.42);
  d=min(d,sdSeg(p,s1,s1+vec2(-.22+sw,.78)*up)-.055);d=min(d,sdSeg(p,s2,s2+vec2(.22+sw,.78)*up*step(.5,h(vec2(id,9.))+arms*.3))-.055);
  return d;}
float crowd(vec2 p,float sc,float y0,float seed,float arms,float t){vec2 q=(p-vec2(0.,y0))/sc;float c=floor(q.x),d=1e3;
  for(int i=-1;i<=1;i++){float id=c+float(i)+seed,jx=h(vec2(id,3.))*.36-.18,bob=sin(t*(3.+arms*3.)+id*2.)*.06*arms;d=min(d,person(q-vec2(c+float(i)+.5+jx,bob),id,arms,t));}
  return d*sc;}
float beam(vec2 p,vec2 o,float ang,float w){vec2 d=p-o;vec2 dir=vec2(sin(ang),-cos(ang));float al=dot(d,dir);if(al<0.)return 0.;float pr=abs(d.x*dir.y-d.y*dir.x);float wd=w*al+.006;return exp(-pr*pr/(wd*wd)*1.4)*smoothstep(0.,.12,al)*exp(-al*.55);}
void main(){
  float asp=uR.x/uR.y; vec2 p=(vUv-.5)*vec2(asp,1.);
  vec3 col=mix(vec3(.045,.01,.018),vec3(.13,.025,.05),smoothstep(.6,-.4,p.y));
  float hz=(fbm(p*2.4+vec2(uT*.035,-uT*.02))*.75+.35)*(1.+uM*.35);
  float dinner=1.-smoothstep(.22,.4,uP), first=smoothstep(.24,.42,uP)*(1.-smoothstep(.58,.72,uP)), peak=smoothstep(.6,.78,uP);
  float L=uL;
  // dinner: warm uplight columns on the walls
  float up=0.; for(int i=0;i<7;i++){float x=(-1.2+float(i)*.4)*asp*.62; up+=exp(-pow((p.x-x)*5.,2.))*smoothstep(.55,-.5,p.y);}
  col+=vec3(1.,.52,.24)*up*(.1+dinner*.16)*hz;
  // first dance: one soft spot and its pool on the floor
  float sp=beam(p,vec2(sin(uT*.15)*.05,.62),sin(uT*.21)*.04,.17);
  col+=vec3(1.,.84,.68)*sp*first*hz*1.25;
  vec2 q=(p-vec2(0.,-.36))*vec2(1.,3.4); col+=vec3(1.,.78,.6)*first*exp(-dot(q,q)*5.)*.55;
  // peak: moving heads that swing with the beat
  for(int i=0;i<6;i++){float fi=float(i);vec2 o=vec2((-1.+fi*.4)*asp*.55,.6);float a=sin(uT*(.45+fi*.11)+fi*1.9)*.62+sin(uT*1.7+fi)*.06*L;
    float b=beam(p,o,a,.045+L*.03);vec3 c=mix(vec3(1.,.36,.22),vec3(1.,.72,.38),mod(fi,2.));col+=c*b*peak*hz*(.9+L*1.8);}
  // mirror-ball scatter
  float ca=uT*.08; mat2 R=mat2(cos(ca),-sin(ca),sin(ca),cos(ca)); vec2 g=R*p*14.; vec2 cell=fract(g)-.5; float id=h(floor(g));
  col+=vec3(1.,.9,.8)*smoothstep(.09,.0,length(cell))*step(.78,id)*(peak*.55+first*.18)*(.6+.4*sin(uT*3.+id*40.));
  // the crowd: two rows of silhouettes; arms go up as the night peaks (and on the beat)
  float arms=clamp(peak*.9+first*.15+L*.4,0.,1.);
  float dB=crowd(p,.11,-.33,17.,arms*.7,uT), dF=crowd(p,.17,-.5,3.,arms,uT);
  col=mix(col,vec3(.05,.014,.022),smoothstep(.003,-.003,dB)*.92);
  col+=vec3(1.,.42,.26)*exp(-max(dF,0.)*90.)*.12*(peak+first*.6+dinner*.25)*step(0.,dF);
  col=mix(col,vec3(.016,.006,.01),smoothstep(.003,-.003,dF));
  // vignette + grain
  col*=1.-.55*smoothstep(.45,1.15,length(p*vec2(.8,1.1)));
  col+=(h(vUv*uR+uT)-.5)*.025;
  col=1.-exp(-col*1.25);
  gl_FragColor=vec4(pow(col,vec3(.92)),1.);
}`;
lazy(document.getElementById('show3d'), () => {
  const canvas = document.getElementById('show3d'), sec = canvas.closest('section');
  const r = new THREE.WebGLRenderer({canvas, antialias: false, alpha: false}); r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene();
  const u = {uT: {value: 0}, uP: {value: reduce ? .85 : 0}, uL: {value: 0}, uM: {value: 0}, uR: {value: new THREE.Vector2(1, 1)}};
  sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: u, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG})));
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); u.uR.value.set(w, h); };
  new ResizeObserver(size).observe(canvas); size();
  const steps = [...sec.querySelectorAll('[data-step]')], src = sec.querySelector('#showSrc');
  const prog = () => { const b = sec.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))); };
  let lv = 0; window.__vsShow = u;
  loop(canvas, (dt, T) => {
    if (!reduce) u.uP.value += (prog() - u.uP.value) * Math.min(1, dt * 5);
    const a = audio(); const target = a.playing ? a.level : (reduce ? .3 : .25 + .25 * Math.max(0, Math.sin(T * 2.1)) ** 8);
    lv += (target - lv) * Math.min(1, dt * 14); u.uL.value = lv; u.uT.value = T; u.uM.value += ((a.playing ? a.mids || 0 : 0) - u.uM.value) * Math.min(1, dt * 10);
    r.render(sc, cam);
    const p = u.uP.value, si = p < .36 ? 0 : p < .66 ? 1 : 2; steps.forEach((el, i) => el.classList.toggle('on', i === si));
    if (src) src.textContent = a.playing ? `${a.src || 'your beat'}, ${a.bpm} BPM` : 'your scroll';
  });
});
