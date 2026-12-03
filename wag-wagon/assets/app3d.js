// Wag Wagon: real-time 3D (die-cast grooming van, neighbourhood route map, inside-the-wagon turntable).
// Engineering pattern shared with the other demos: stage() = lit transparent renderer, lazy() = init near viewport,
// loop() = pause off-screen, dragRot() = inertia drag. Page <-> 3D talk through window events (ww:hood, ww:arrived, ww:door).
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});

/* ---------- shared helpers ---------- */
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// An open-shade daylight tent: big soft sky box overhead, cool surround, warm ground bounce. Night version for the interlude.
function skyEnv(renderer, night) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: night ? 0x0a1420 : 0x5f7f8a, side: THREE.BackSide})));
  const box = (w, h, pos, k, tint = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  if (night) { box(10, 5, [0, 12, 3], 5.5, 0xdff4f6); box(3, 12, [-11, 3, 3], 5, 0x4fd0d6); box(3, 12, [11, 4, -3], 5.5, 0xff9a4a); box(16, 8, [0, 2, 13], .7); box(16, 16, [0, -10, 0], .35, 0x14303a); }
  else { box(16, 10, [0, 13, 2], 3.4); box(4, 12, [-12, 4, 5], 2.6, 0xeaf7ff); box(4, 12, [12, 4, -2], 2.2, 0xfff0dc); box(18, 8, [0, 4, 14], .9); box(18, 18, [0, -10, 0], .9, 0xf4ead8); box(4, 8, [6, 5, -12], 2.6); }
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .035).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 28, cam = [0, 2, 8], look = [0, 0, 0], exposure = 1, night = false} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
  const s = new THREE.Scene(); s.environment = skyEnv(r, night);
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 100); c.position.set(...cam); c.lookAt(...look);
  const key = new THREE.DirectionalLight(night ? 0xcfeff2 : 0xfff6e8, night ? 1.2 : 2.1); key.position.set(4, 7, 5); s.add(key);
  const rim = new THREE.DirectionalLight(night ? 0xff9448 : 0xcfe9ff, night ? 1.6 : .8); rim.position.set(-5, 3, -4); s.add(rim);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, key, rim, look: new THREE.Vector3(...look)};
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
function dragRot(el, onTap) {
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0, moved: 0};
  el.addEventListener('pointerdown', e => { st.down = true; st.moved = 0; st.lx = e.clientX; st.ly = e.clientY; el.classList.add('grabbing'); });
  addEventListener('pointerup', () => { if (st.down && st.moved < 6 && onTap) onTap(); st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.moved += Math.abs(dx) + Math.abs(dy); st.lx = e.clientX; st.ly = e.clientY; st.v = dx * .009; st.rot += st.v; st.tilt = clamp(st.tilt + dy * .004, -.25, .3); });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.06; if (e.key === 'ArrowRight') st.v = .06; if ((e.key === 'Enter' || e.key === ' ') && onTap) { e.preventDefault(); onTap(); } });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.03, dt); st.tilt *= Math.pow(.25, dt); } };
  return st;
}
function shadowDisc(w, d, alpha, rgb = '14,34,51') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: radialTex([[0, `rgba(${rgb},${alpha})`], [.55, `rgba(${rgb},${alpha * .4})`], [1, `rgba(${rgb},0)`]]), transparent: true, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; return m;
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

/* ---------- the van ---------- */
const COL = {teal: 0x06656b, cream: 0xf3e9d4, tang: 0xee6a12, navy: 0x0e2233};
const paint = (color, o = {}) => new THREE.MeshPhysicalMaterial({color, roughness: .42, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .85, ...o});
const chromeMat = () => new THREE.MeshStandardMaterial({color: 0xf1f4f5, metalness: 1, roughness: .13});
function rrect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function profilePts() { // side silhouette, front is +x
  const s = new THREE.Shape();
  s.moveTo(-1.5, .42); s.lineTo(-1.56, 1.38); s.quadraticCurveTo(-1.56, 1.82, -1.18, 1.82); s.lineTo(.78, 1.82); s.quadraticCurveTo(1.02, 1.82, 1.1, 1.7);
  s.lineTo(1.4, 1.22); s.quadraticCurveTo(1.63, 1.1, 1.63, .82); s.lineTo(1.6, .42);
  return s.getPoints(12);
}
function clipY(pts, y, above) { // Sutherland-Hodgman against a horizontal line
  const out = [], inside = p => above ? p.y >= y : p.y <= y;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ia = inside(a), ib = inside(b);
    if (ia) out.push(a); if (ia !== ib) { const t = (y - a.y) / (b.y - a.y); out.push(new THREE.Vector2(a.x + (b.x - a.x) * t, y)); } }
  return out;
}
const HALF = .77; // half width of the body at its flat sides
function bodyPart(pts, mat) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), {depth: 1.34, bevelEnabled: true, bevelThickness: .1, bevelSize: .1, bevelOffset: -.1, bevelSegments: 8, curveSegments: 10});
  g.translate(0, 0, -.67); return new THREE.Mesh(g, mat);
}
function badgeTex() {
  return canvasTex(512, 512, (x, w) => {
    x.clearRect(0, 0, w, w); x.fillStyle = '#f47d26'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill();
    x.strokeStyle = '#f6eedd'; x.lineWidth = 9; x.beginPath(); x.arc(256, 256, 222, 0, 7); x.stroke();
    x.fillStyle = '#f6eedd'; x.font = '800 54px "Bricolage Grotesque", "Arial Black", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const ring = (txt, r, start, dir) => { const step = .215 * dir; let a = start - step * (txt.length - 1) / 2; for (const ch of txt) { x.save(); x.translate(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); x.rotate(a + (dir > 0 ? Math.PI / 2 : -Math.PI / 2)); x.fillText(ch, 0, 0); x.restore(); a += step; } };
    ring('WAG WAGON', 168, -Math.PI / 2, 1); x.font = '700 34px "Bricolage Grotesque", system-ui, sans-serif'; ring('MOBILE GROOMING', 172, Math.PI / 2, -.62);
    // paw
    x.beginPath(); x.ellipse(256, 286, 50, 42, 0, 0, 7); x.fill();
    [[-58, -4, 20, 26, -.5], [-22, -44, 21, 28, -.15], [22, -44, 21, 28, .15], [58, -4, 20, 26, .5]].forEach(([dx, dy, rx, ry, rot]) => { x.beginPath(); x.ellipse(256 + dx, 250 + dy, rx, ry, rot, 0, 7); x.fill(); });
  });
}
function interiorTex() { // what you see through the open door: a warm, tidy grooming bay
  return canvasTex(512, 768, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff4dc'); g.addColorStop(.62, '#f3dfbd'); g.addColorStop(.63, '#8fb9b6'); g.addColorStop(1, '#5d9995'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(256, 40, 150, 26, 0, 0, 7); x.fill(); // light bar
    x.strokeStyle = '#b9c3c5'; x.lineWidth = 9; x.beginPath(); x.moveTo(420, 60); x.lineTo(420, 250); x.quadraticCurveTo(420, 300, 370, 300); x.stroke(); // grooming arm
    x.fillStyle = '#0e2233'; x.fillRect(60, 430, 392, 26); x.fillStyle = '#c9d2d4'; x.fillRect(96, 456, 14, 150); x.fillRect(402, 456, 14, 150); x.fillRect(96, 540, 320, 10); // table
    // a contented dog on the table
    x.fillStyle = '#e9c08a'; x.beginPath(); x.ellipse(250, 372, 86, 60, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(322, 300, 52, 48, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(290, 268, 16, 30, -.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(356, 268, 16, 30, .5, 0, 7); x.fill(); x.beginPath(); x.ellipse(166, 340, 16, 36, -.9, 0, 7); x.fill();
    x.fillStyle = '#0e2233'; x.beginPath(); x.arc(308, 296, 6, 0, 7); x.arc(338, 296, 6, 0, 7); x.fill(); x.beginPath(); x.ellipse(324, 316, 9, 6, 0, 0, 7); x.fill();
    x.fillStyle = '#f47d26'; x.fillRect(288, 338, 70, 12); // collar
    x.fillStyle = '#ffffff'; x.fillRect(84, 396, 70, 12); x.fillRect(88, 384, 62, 12); x.fillRect(92, 372, 54, 12); // towels
  });
}
function windowTex() { // side window: a hint of the table and a dog's ears
  return canvasTex(256, 160, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#12333b'); g.addColorStop(1, '#2a5a60'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,214,150,.5)'; x.fillRect(0, 118, w, 42); x.fillStyle = 'rgba(244,198,140,.95)'; x.beginPath(); x.ellipse(150, 112, 34, 30, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(124, 86, 10, 20, -.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(176, 86, 10, 20, .5, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.moveTo(20, 0); x.lineTo(90, 0); x.lineTo(40, h); x.lineTo(-30, h); x.fill();
  });
}
function buildVan() {
  const van = new THREE.Group(), body = new THREE.Group(); van.add(body);
  const teal = paint(COL.teal), cream = paint(COL.cream), tang = paint(COL.tang), chrome = chromeMat();
  const glass = new THREE.MeshPhysicalMaterial({color: 0x0f2a31, roughness: .04, metalness: .2, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.7});
  const dark = new THREE.MeshStandardMaterial({color: 0x0b2a30, roughness: .8});
  const pts = profilePts();
  body.add(bodyPart(clipY(pts, 1.14, false), teal), bodyPart(clipY(pts, 1.14, true), cream));
  // tangerine belt line, sitting in the seam between the two colours
  const belt = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(3.075, 1.565, .12), {depth: .15, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 3, curveSegments: 10}), tang);
  belt.geometry.rotateX(-Math.PI / 2); belt.position.set(-.035, 1.065, 0); body.add(belt);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.86, .16, 1.28), dark); chassis.position.set(.03, .36, 0); body.add(chassis);
  // glass
  const flat = (shape, mat) => new THREE.Mesh(new THREE.ShapeGeometry(shape, 10), mat);
  const cabWin = () => { const s = new THREE.Shape(); s.moveTo(.42, 1.3); s.lineTo(1.13, 1.3); s.quadraticCurveTo(1.17, 1.32, 1.13, 1.4); s.lineTo(.99, 1.63); s.quadraticCurveTo(.95, 1.68, .88, 1.68); s.lineTo(.48, 1.68); s.quadraticCurveTo(.42, 1.68, .42, 1.62); s.closePath(); return s; };
  [1, -1].forEach(sd => {
    const cw = flat(cabWin(), glass); cw.position.z = sd * (HALF + .004); body.add(cw);
    const rw = flat(rrect(.62, .38, .07), glass); rw.position.set(-1.0, 1.49, sd * (HALF + .004)); if (sd < 0) rw.rotation.y = Math.PI; body.add(rw);
    if (sd < 0) { const mw = flat(rrect(.7, .38, .07), glass); mw.position.set(-.12, 1.49, -(HALF + .004)); mw.rotation.y = Math.PI; body.add(mw);
      const bd = flat(new THREE.Shape(new THREE.Path().absarc(0, 0, .3, 0, Math.PI * 2).getPoints(48)), new THREE.MeshPhysicalMaterial({map: badgeTex(), roughness: .4, clearcoat: 1, transparent: true})); bd.position.set(-.3, .78, -(HALF + .005)); bd.rotation.y = Math.PI; body.add(bd); }
  });
  glass.side = THREE.DoubleSide;
  const ws = flat(rrect(1.22, .5, .09), glass); const n = new THREE.Vector3(.857, .515, 0), c0 = new THREE.Vector3(1.25, 1.46, 0).addScaledVector(n, .012); ws.position.copy(c0); ws.lookAt(c0.clone().add(n)); body.add(ws);
  const rear = flat(rrect(1.0, .36, .07), glass); rear.position.set(-1.566, 1.5, 0); rear.rotation.y = -Math.PI / 2; body.add(rear);
  // bumpers, lights, mirrors
  const bump = x => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.065, 1.36, 8, 16), chrome); b.rotation.x = Math.PI / 2; b.position.set(x, .5, 0); body.add(b); };
  bump(1.67); bump(-1.6);
  [.5, -.5].forEach(z => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .024, 12, 36), chrome); ring.rotation.y = Math.PI / 2; ring.position.set(1.632, .86, z); body.add(ring);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(.125, 24, 16), new THREE.MeshPhysicalMaterial({color: 0xfff6dc, emissive: 0xffe2a0, emissiveIntensity: .7, roughness: .1, clearcoat: 1})); lens.scale.x = .32; lens.position.set(1.628, .86, z); body.add(lens);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .14, 6, 12), new THREE.MeshPhysicalMaterial({color: 0xd9412c, emissive: 0x7a1408, emissiveIntensity: .5, roughness: .25, clearcoat: 1})); tail.position.set(-1.555, .92, z * 1.24); tail.scale.x = .5; body.add(tail);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.018, .14, 4, 8), chrome); arm.rotation.x = Math.PI / 2; arm.position.set(1.08, 1.33, z > 0 ? HALF + .08 : -HALF - .08); body.add(arm);
    const mir = new THREE.Mesh(new THREE.SphereGeometry(.085, 20, 14), chrome); mir.scale.set(.45, 1.15, 1); mir.position.set(1.1, 1.36, z > 0 ? HALF + .19 : -HALF - .19); body.add(mir);
  });
  const grille = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .5, 6, 12), chrome); grille.rotation.x = Math.PI / 2; grille.position.set(1.64, .72, 0); body.add(grille);
  const nose = flat(new THREE.Shape(new THREE.Path().absarc(0, 0, .11, 0, Math.PI * 2).getPoints(32)), tang); nose.position.set(1.636, .97, 0); nose.rotation.y = Math.PI / 2; body.add(nose);
  // roof: vent box and a low fan dome
  const vent = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(.62, .46, .1), {depth: .07, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 4}), cream); vent.geometry.rotateX(-Math.PI / 2); vent.position.set(-.55, 1.82, 0); body.add(vent);
  for (let i = -2; i <= 2; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(.44, .012, .028), dark); sl.position.set(-.55, 1.92, i * .07); body.add(sl); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.16, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), tang); dome.scale.y = .5; dome.position.set(.35, 1.82, 0); body.add(dome);
  // sliding door on the kerb side, with the bay behind it
  const bay = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.22), new THREE.MeshBasicMaterial({map: interiorTex(), toneMapped: false})); bay.position.set(-.12, 1.1, HALF + .003); body.add(bay);
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(.86, 1.28), new THREE.MeshStandardMaterial({color: 0x0a2529, roughness: .7})); frame.position.set(-.12, 1.1, HALF + .002); body.add(frame);
  const door = new THREE.Group(); door.position.set(-.12, 0, HALF + .02); body.add(door);
  const slab = (w, h, y, mat) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(w, h, .045), {depth: .018, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3}), mat); m.position.y = y; door.add(m); return m; };
  slab(.84, .5, .74, teal); slab(.84, .15, 1.085, tang); slab(.84, .5, 1.43, cream);
  const dwin = flat(rrect(.66, .36, .06), new THREE.MeshPhysicalMaterial({map: windowTex(), roughness: .06, clearcoat: 1, envMapIntensity: 1.4})); dwin.position.set(0, 1.45, .033); door.add(dwin);
  const badge = flat(new THREE.Shape(new THREE.Path().absarc(0, 0, .2, 0, Math.PI * 2).getPoints(48)), new THREE.MeshPhysicalMaterial({map: badgeTex(), roughness: .4, clearcoat: 1, transparent: true})); badge.position.set(0, .76, .033); door.add(badge);
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(.016, .11, 4, 8), chrome); handle.rotation.z = Math.PI / 2; handle.position.set(.31, 1.0, .045); door.add(handle);
  // wheels
  const wheels = [], rubber = new THREE.MeshStandardMaterial({color: 0x14171b, roughness: .82}), slot = new THREE.MeshStandardMaterial({color: 0x24292e, roughness: .6});
  [[.98, 1], [.98, -1], [-.96, 1], [-.96, -1]].forEach(([x, sd]) => {
    const arch = new THREE.Mesh(new THREE.CircleGeometry(.44, 40, 0, Math.PI), new THREE.MeshStandardMaterial({color: 0x08363a, roughness: .9})); arch.position.set(x, .36, sd * (HALF + .002)); if (sd < 0) arch.rotation.y = Math.PI; body.add(arch);
    const w = new THREE.Group(); w.position.set(x, .345, sd * .68); if (sd < 0) w.rotation.y = Math.PI;
    const spin = new THREE.Group(); w.add(spin);
    spin.add(new THREE.Mesh(new THREE.TorusGeometry(.245, .1, 18, 48), rubber));
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .15, 36), cream); rim.rotation.x = Math.PI / 2; spin.add(rim);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, s = new THREE.Mesh(new THREE.CapsuleGeometry(.014, .03, 3, 6), slot); s.position.set(Math.cos(a) * .155, Math.sin(a) * .155, .077); s.rotation.z = a + Math.PI / 2; spin.add(s); }
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.115, 24, 16), chrome); cap.scale.z = .42; cap.position.z = .075; spin.add(cap);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.035, 14, 10), tang); dot.scale.z = .5; dot.position.z = .12; spin.add(dot);
    van.add(w); wheels.push(spin);
  });
  return {van, body, door, wheels, mats: {teal, cream, tang}};
}
class Bubbles {
  constructor(parent, n, origin, spread = 1) {
    this.g = new THREE.Group(); parent.add(this.g); this.o = origin; this.b = [];
    const geo = new THREE.SphereGeometry(1, 28, 20);
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({color: 0xd8f6f8, transparent: true, opacity: .34, roughness: 0, metalness: 0, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.33, iridescenceThicknessRange: [180, 520], envMapIntensity: 2.2, depthWrite: false}));
      const b = {m, t: Math.random(), sp: .09 + Math.random() * .08, r: (.045 + Math.random() * Math.random() * .13) * spread, ph: Math.random() * 6.28, dx: (Math.random() - .5) * 1.2 * spread, dz: (Math.random() - .5) * .9 * spread, h: (1.6 + Math.random() * 1.2) * spread};
      this.g.add(m); this.b.push(b);
    }
  }
  tick(dt, T) { for (const b of this.b) { b.t = (b.t + dt * b.sp) % 1; const e = b.t, s = b.r * sm(0, .12, e) * (1 - sm(.86, 1, e));
    b.m.position.set(this.o[0] + b.dx * e + Math.sin(T * .9 + b.ph) * .12 * e, this.o[1] + b.h * e, this.o[2] + b.dz * e + Math.cos(T * .7 + b.ph) * .1 * e); b.m.scale.setScalar(Math.max(.0001, s)); } }
}
// keeps DOM callouts pinned to points on a 3D object
function pinDom(els, cam, canvas) {
  const v = new THREE.Vector3();
  return (obj) => { const w = canvas.clientWidth, h = canvas.clientHeight; els.forEach(el => { const p = el._p; v.set(p[0], p[1], p[2]); obj.localToWorld(v); const d = v.clone().sub(cam.position).length(); v.project(cam);
    el.style.transform = `translate3d(${((v.x * .5 + .5) * w).toFixed(1)}px,${((-v.y * .5 + .5) * h).toFixed(1)}px,0)`; if (el._n) { const nrm = new THREE.Vector3(...el._n).transformDirection(obj.matrixWorld), to = cam.position.clone().sub(obj.localToWorld(new THREE.Vector3(p[0], p[1], p[2]))).normalize(); el.style.opacity = sm(.05, .4, nrm.dot(to)).toFixed(2); } el._d = d; }); };
}

/* ---------- 1. hero van ---------- */
lazy(document.getElementById('van3d'), () => {
  const cv = document.getElementById('van3d'), {r, s, c, look} = stage(cv, {fov: 26, cam: [0, 2.1, 9.9], look: [0, .95, 0], exposure: .92});
  const pivot = new THREE.Group(); s.add(pivot); const V = buildVan(); pivot.add(V.van);
  const sh = shadowDisc(5.4, 3.2, .34); sh.position.y = .005; pivot.add(sh);
  const bub = new Bubbles(pivot, 16, [-.55, 1.95, 0]);
  let open = 0, want = 0, auto = true; const toggle = () => { auto = false; want = want ? 0 : 1; cv.setAttribute('aria-pressed', want ? 'true' : 'false'); dispatchEvent(new CustomEvent('ww:door', {detail: want})); };
  const dr = dragRot(cv, toggle); addEventListener('ww:toggleDoor', toggle);
  const calls = [...document.querySelectorAll('#heroStage .call')]; calls.forEach(el => { el._p = el.dataset.p.split(',').map(Number); el._n = el.dataset.n.split(',').map(Number); });
  const place = pinDom(calls, c, cv); const base = -.62;
  loop(cv, (dt, T) => {
    dr.step(dt); if (auto && T > 2.2 && T < 6) want = 1; else if (auto && T >= 6) { want = 0; auto = false; }
    open = lerp(open, want, 1 - Math.pow(.004, dt)); V.door.position.x = -.12 - open * .84;
    pivot.rotation.y = base + dr.rot + (reduce ? 0 : Math.sin(T * .35) * .1) + mouse.x * .12; pivot.rotation.x = dr.tilt * .5 + mouse.y * .04;
    if (!reduce) { V.body.position.y = Math.sin(T * 2.1) * .012; V.body.rotation.z = Math.sin(T * 1.3) * .004; V.wheels.forEach(w => w.rotation.z -= dt * 1.5); bub.tick(dt, T); }
    c.position.x = lerp(c.position.x, mouse.x * -.5, .04); c.lookAt(look); pivot.updateMatrixWorld(true); place(V.van); r.render(s, c);
  });
  if (reduce) bub.tick(.4, 1);
});

/* ---------- 2. route map ---------- */
const HOODS = [['arvada', -3.0, 2.1], ['westminster', -.9, .55], ['broomfield', -1.55, -1.5], ['erie', 1.6, -2.3], ['northglenn', 1.15, .35], ['thornton', 2.95, 1.25]];
lazy(document.getElementById('map3d'), () => {
  const cv = document.getElementById('map3d'), {r, s, c, look} = stage(cv, {fov: 27, cam: [0, 9.6, 8.6], look: [0, 0, .35], exposure: 1.02});
  const world = new THREE.Group(); s.add(world);
  const mat = (color, rough = .85) => new THREE.MeshStandardMaterial({color, roughness: rough});
  const tile = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(9, 6.6, .5), {depth: .3, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 4, curveSegments: 12}), mat(0xcfe0cb)); tile.geometry.rotateX(-Math.PI / 2); tile.position.y = -.36; world.add(tile);
  const sh = shadowDisc(12, 8.6, .22); sh.position.y = -.42; world.add(sh);
  // lake, foothills to the west
  const lake = new THREE.Mesh(new THREE.CircleGeometry(.62, 40), new THREE.MeshPhysicalMaterial({color: 0x69b9c4, roughness: .08, clearcoat: 1})); lake.rotation.x = -Math.PI / 2; lake.scale.set(1.25, .8, 1); lake.position.set(-2.2, .012, .55); world.add(lake);
  [[-4.05, -2.3, .75], [-3.75, -1.2, .55], [-4.1, -.3, .7], [-3.85, .8, .5], [-4.05, 2.4, .42], [-3.3, -2.6, .5]].forEach(([x, z, h]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(h * .95, h * 1.3, 5), mat(0x8fae9f)); m.position.set(x, h * .65, z); m.rotation.y = x * z; world.add(m); const cap = new THREE.Mesh(new THREE.ConeGeometry(h * .36, h * .5, 5), mat(0xffffff, .5)); cap.position.set(x, h * 1.06, z); cap.rotation.y = x * z; world.add(cap); });
  // route ribbon
  const curve = new THREE.CatmullRomCurve3(HOODS.map(h => new THREE.Vector3(h[1], 0, h[2])), true, 'catmullrom', .55);
  const N = 240, pos = [], idx = [], up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), t = curve.getTangentAt(i / N), n = new THREE.Vector3().crossVectors(up, t).normalize().multiplyScalar(.115); pos.push(p.x + n.x, .02, p.z + n.z, p.x - n.x, .02, p.z - n.z); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals(); world.add(new THREE.Mesh(rg, mat(0xffffff, .7)));
  for (let i = 0; i < 60; i++) { const p = curve.getPointAt((i + .5) / 60), t = curve.getTangentAt((i + .5) / 60), d = new THREE.Mesh(new THREE.BoxGeometry(.09, .004, .016), mat(0xf47d26)); d.position.set(p.x, .026, p.z); d.rotation.y = -Math.atan2(t.z, t.x); world.add(d); }
  // neighbourhood blocks and trees (instanced)
  const rnd = (i => () => { i = (i * 16807 + 11) % 2147483647; return i / 2147483647; })(7);
  const houses = [], roofs = [], trees = [];
  HOODS.forEach(([id, x, z], hi) => { const pad = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .03, 40), mat(0xeef4e8)); pad.position.set(x, .004, z); world.add(pad);
    for (let k = 0; k < 9; k++) { const a = rnd() * 6.28, d = .42 + rnd() * .5, hx = x + Math.cos(a) * d, hz = z + Math.sin(a) * d; if (curve.getPoints(60).some(p => Math.hypot(p.x - hx, p.z - hz) < .26)) continue;
      const w = .15 + rnd() * .09, h = .12 + rnd() * .1; houses.push([hx, hz, w, h, rnd() * 3]); roofs.push([hx, hz, w, h, (hi + k) % 3]); }
    for (let k = 0; k < 7; k++) { const a = rnd() * 6.28, d = .5 + rnd() * .75; trees.push([x + Math.cos(a) * d, z + Math.sin(a) * d, .07 + rnd() * .06]); } });
  for (let k = 0; k < 26; k++) trees.push([(rnd() - .5) * 8, (rnd() - .5) * 5.8, .06 + rnd() * .06]);
  const routePts = curve.getPoints(120), clear = (x, z, d) => !routePts.some(p => Math.hypot(p.x - x, p.z - z) < d);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler();
  const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xfbf6ea, .7), houses.length); houses.forEach(([x, z, w, h, ry], i) => { M.compose(P.set(x, h / 2 + .02, z), Q.setFromEuler(E.set(0, ry, 0)), S.set(w, h, w * 1.25)); hm.setMatrixAt(i, M); }); world.add(hm);
  const rc = [new THREE.Color(0x0d7379), new THREE.Color(0xf47d26), new THREE.Color(0x24465a)];
  const rm = new THREE.InstancedMesh(new THREE.ConeGeometry(.82, .6, 4), mat(0xffffff, .6), roofs.length); roofs.forEach(([x, z, w, h, ci], i) => { M.compose(P.set(x, h + .02 + w * .3, z), Q.setFromEuler(E.set(0, houses[i][4] + Math.PI / 4, 0)), S.set(w * 1.1, w, w * 1.35)); rm.setMatrixAt(i, M); rm.setColorAt(i, rc[ci]); }); world.add(rm);
  const tr = trees.filter(([x, z]) => clear(x, z, .24) && Math.abs(x) < 4.2 && Math.abs(z) < 3 && Math.hypot((x + 2.2) / 1.25, (z - .55) / .8) > .7);
  const tm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat(0x5fa27e, .9), tr.length); tr.forEach(([x, z, sc], i) => { M.compose(P.set(x, sc * 1.25, z), Q.identity(), S.set(sc, sc * 1.25, sc)); tm.setMatrixAt(i, M); tm.setColorAt(i, new THREE.Color().setHSL(.4 + (i % 5) * .012, .3, .47 + (i % 3) * .04)); }); world.add(tm);
  // pins
  const pins = {}; HOODS.forEach(([id, x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .5, 8), mat(0x0e2233)); stem.position.y = .25; g.add(stem);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.1, 24, 16), paint(COL.tang)); head.position.y = .56; g.add(head);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.2, .245, 40), new THREE.MeshBasicMaterial({color: 0xf47d26, transparent: true, opacity: 0, depthWrite: false})); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; g.add(ring);
    world.add(g); pins[id] = {g, head, ring}; });
  // the same wagon, in miniature
  const V = buildVan(); V.van.scale.setScalar(.2); const car = new THREE.Group(); car.add(V.van); world.add(car); const bub = new Bubbles(car, 6, [-.1, .4, 0], .2);
  const us = {}; HOODS.forEach(([id, x, z]) => { let best = 0, bd = 1e9; for (let i = 0; i <= 600; i++) { const p = curve.getPointAt(i / 600), d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = i / 600; } } us[id] = best; });
  let u = us.westminster, from = u, to = u, tt = 1, dur = 1, sel = 'westminster', moving = false, dir = 1;
  const setCar = () => { const p = curve.getPointAt(((u % 1) + 1) % 1), t = curve.getTangentAt(((u % 1) + 1) % 1); car.position.set(p.x, .03, p.z); car.rotation.y = -Math.atan2(t.z * dir, t.x * dir); };
  addEventListener('ww:hood', e => { const id = e.detail; if (!us[id]) { if (us[id] !== 0) return; } sel = id; let d = us[id] - (((u % 1) + 1) % 1); if (d > .5) d -= 1; if (d < -.5) d += 1; from = u; to = u + d; dir = d < 0 ? -1 : 1; tt = 0; dur = reduce ? .001 : Math.max(.7, Math.abs(d) * 9); moving = true; });
  const labels = [...document.querySelectorAll('#mapStage .pin')]; labels.forEach(el => { const h = HOODS.find(h => h[0] === el.dataset.id); el._p = [h[1], .82, h[2]]; el.classList.add('placed'); });
  const place = pinDom(labels, c, cv);
  loop(cv, (dt, T) => {
    if (moving) { tt = Math.min(1, tt + dt / dur); const e = tt < .5 ? 2 * tt * tt : 1 - Math.pow(-2 * tt + 2, 2) / 2; u = lerp(from, to, e); if (tt >= 1) { moving = false; u = ((u % 1) + 1) % 1; dispatchEvent(new CustomEvent('ww:arrived', {detail: sel})); } }
    setCar(); if (!reduce) { V.wheels.forEach(w => w.rotation.z -= dt * (moving ? 9 : 0)); V.body.position.y = Math.sin(T * (moving ? 9 : 2)) * .012; bub.tick(dt, T); }
    for (const id in pins) { const p = pins[id], on = id === sel; p.head.scale.setScalar(lerp(p.head.scale.x, on ? 1.5 : 1, .12)); p.head.position.y = .56 + (on && !reduce ? Math.abs(Math.sin(T * 2.4)) * .1 : 0); p.ring.material.opacity = lerp(p.ring.material.opacity, on ? .85 : 0, .1); const k = on ? 1 + (T * .7 % 1) * .9 : 1; p.ring.scale.setScalar(k); if (on) p.ring.material.opacity *= 1 - (T * .7 % 1) * .6; }
    world.rotation.y = mouse.x * .07; c.position.x = lerp(c.position.x, mouse.x * -.5, .04); c.lookAt(look); world.updateMatrixWorld(true); place(world); r.render(s, c);
  });
  dispatchEvent(new CustomEvent('ww:mapready'));
});

/* ---------- 3. inside the wagon: scroll-driven turntable ---------- */
lazy(document.getElementById('in3d'), () => {
  const cv = document.getElementById('in3d'), sec = document.getElementById('inside'), {r, s, c, look} = stage(cv, {fov: 26, cam: [0, 2.2, 9.4], look: [0, 1, 0], exposure: 1.05, night: true});
  const pivot = new THREE.Group(); s.add(pivot); const V = buildVan(); pivot.add(V.van);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 5.2), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(60,200,205,.34)'], [.5, 'rgba(60,200,205,.1)'], [1, 'rgba(60,200,205,0)']]), transparent: true, depthWrite: false})); glow.rotation.x = -Math.PI / 2; glow.position.y = .01; pivot.add(glow);
  const bay = new THREE.PointLight(0xffc680, 0, 5, 1.6); bay.position.set(-.12, 1.2, 1.6); V.van.add(bay);
  const bub = new Bubbles(pivot, 12, [-.55, 1.95, 0]);
  const mob = () => cv.clientWidth < 560;
  // yaw and camera height for the three beats: tank at the rear, roof kit, open bay
  const KEY = [{y: 2.25, h: 2.0, d: 9.2, door: 0}, {y: .55, h: 5.4, d: 8.6, door: 0}, {y: -.38, h: 1.9, d: 8.6, door: 1}];
  let p = 0, yaw = KEY[0].y, hh = KEY[0].h, dd = KEY[0].d, open = 0; const dr = dragRot(cv);
  loop(cv, (dt, T) => {
    const rc = sec.getBoundingClientRect(), raw = reduce ? 1 : clamp(-rc.top / Math.max(1, rc.height - innerHeight)); p = lerp(p, raw, .1);
    const f = p * 2.999, i = Math.min(1, Math.floor(f)), e = sm(.18, .82, f - i), a = KEY[i], b = KEY[i + 1];
    yaw = lerp(a.y, b.y, e); hh = lerp(a.h, b.h, e); dd = lerp(a.d, b.d, e) * (mob() ? 1.5 : 1); open = lerp(open, lerp(a.door, b.door, e), .12);
    dr.step(dt); pivot.rotation.y = yaw + dr.rot + (reduce ? 0 : Math.sin(T * .4) * .04); V.door.position.x = -.12 - open * .84; bay.intensity = open * 5;
    c.position.set(0, hh, dd); c.lookAt(look); if (!reduce) { V.wheels.forEach(w => w.rotation.z -= dt * .6); bub.tick(dt, T); }
    r.render(s, c);
  });
});
