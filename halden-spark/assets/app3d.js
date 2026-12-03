// Halden & Spark: real-time 3D (chain bracelet, configurator, macro weld).
// Reusable pieces: stage() sets up a lit transparent renderer, lazy() defers init until
// the canvas is near the viewport, loop() pauses off-screen, dragRot() gives inertia drag.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});

/* ---------- shared helpers ---------- */
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// A jeweller's light tent: dark surround with bright soft boxes, so polished metal gets crisp reflections.
function studioEnv(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: 0x4d3a2f, side: THREE.BackSide})));
  const box = (w, h, pos, k, tint = 0xfff1dc) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  box(14, 9, [0, 12, 2], 9); box(4, 12, [-11, 3, 4], 7); box(4, 12, [11, 4, -2], 5, 0xffe2c2);
  box(18, 11, [0, 3, 13], 2.1); box(16, 16, [0, -10, 2], 2.6, 0xffe0c0); box(3, 8, [6, 5, -11], 6);
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 30, cam = [0, 1.6, 6.2], look = [0, 0, 0], exposure = 1} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
  const s = new THREE.Scene(); s.environment = studioEnv(r);
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 100); c.position.set(...cam); c.lookAt(...look);
  const key = new THREE.DirectionalLight(0xfff3e0, 1.6); key.position.set(3, 6, 5); s.add(key);
  const rim = new THREE.DirectionalLight(0xffd0a8, 1.1); rim.position.set(-5, 2, -4); s.add(rim);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, look: new THREE.Vector3(...look)};
}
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
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0};
  el.addEventListener('pointerdown', e => { st.down = true; st.lx = e.clientX; st.ly = e.clientY; el.classList.add('grabbing'); });
  addEventListener('pointerup', () => { st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.lx = e.clientX; st.ly = e.clientY; st.v = dx * .009; st.rot += st.v; st.tilt = Math.max(-.45, Math.min(.45, st.tilt + dy * .005)); });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.06; if (e.key === 'ArrowRight') st.v = .06; });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.03, dt); st.tilt *= Math.pow(.2, dt); } };
  return st;
}
function shadowDisc(w, d, alpha) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: radialTex([[0, `rgba(40,12,16,${alpha})`], [.6, `rgba(40,12,16,${alpha * .35})`], [1, 'rgba(40,12,16,0)']]), transparent: true, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; return m;
}

/* ---------- sparks: additive points with gravity ---------- */
class Sparks {
  constructor(scene, n = 220, size = .07) {
    this.n = n; this.pos = new Float32Array(n * 3); this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.col = new Float32Array(n * 3); this.i = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({size, map: radialTex([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,214,140,.9)'], [1, 'rgba(255,150,40,0)']]), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true}));
    this.pts.frustumCulled = false; scene.add(this.pts);
  }
  burst(p, count, speed = 2.4) {
    for (let k = 0; k < count; k++) { const i = this.i = (this.i + 1) % this.n, a = Math.random() * 6.283, e = Math.acos(2 * Math.random() - 1), s = speed * (.25 + Math.random());
      this.pos.set([p.x, p.y, p.z], i * 3); this.vel.set([Math.sin(e) * Math.cos(a) * s, Math.abs(Math.cos(e)) * s * .9 + .4, Math.sin(e) * Math.sin(a) * s], i * 3); this.life[i] = .5 + Math.random() * .7; }
  }
  tick(dt) {
    for (let i = 0; i < this.n; i++) { const j = i * 3; if (this.life[i] <= 0) { this.col[j] = this.col[j + 1] = this.col[j + 2] = 0; continue; }
      this.life[i] -= dt; this.vel[j + 1] -= 4.2 * dt; this.pos[j] += this.vel[j] * dt; this.pos[j + 1] += this.vel[j + 1] * dt; this.pos[j + 2] += this.vel[j + 2] * dt;
      const k = Math.max(0, Math.min(1, this.life[i] * 2)); this.col[j] = k; this.col[j + 1] = k * .78; this.col[j + 2] = k * .42; }
    this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.color.needsUpdate = true;
  }
}

/* ---------- chain geometry ---------- */
class Oval extends THREE.Curve { // stadium outline: straight sides a, end radius r
  constructor(a, r) { super(); this.a = a; this.r = r; }
  getPoint(t, o = new THREE.Vector3()) {
    const {a, r} = this, arc = Math.PI * r; let d = t * (2 * a + 2 * arc);
    if (d < a) return o.set(-a / 2 + d, r, 0); d -= a;
    if (d < arc) { const n = Math.PI / 2 - d / r; return o.set(a / 2 + Math.cos(n) * r, Math.sin(n) * r, 0); } d -= arc;
    if (d < a) return o.set(a / 2 - d, -r, 0); d -= a;
    const n = -Math.PI / 2 - d / r; return o.set(-a / 2 + Math.cos(n) * r, Math.sin(n) * r, 0);
  }
}
const linkGeo = (a, r, w) => new THREE.TubeGeometry(new Oval(a, r), 44, w, 10, true);
const METALS = {
  yellow: {color: 0xf3c468, roughness: .17}, white: {color: 0xe9e6de, roughness: .13},
  rose: {color: 0xf0ac8c, roughness: .18}, solid: {color: 0xffbf4a, roughness: .09},
};
// each style: wire radius w and a repeating pattern of parts {a, r} or {bead}
const STYLES = {
  cable: {w: .017, pat: [{a: .06, r: .056}]},
  paperclip: {w: .0145, pat: [{a: .27, r: .05}]},
  figaro: {w: .0175, pat: [{a: .025, r: .056}, {a: .025, r: .056}, {a: .025, r: .056}, {a: .2, r: .056}]},
  satellite: {w: .011, pat: [{a: .04, r: .036}, {a: .04, r: .036}, {a: .04, r: .036}, {a: .04, r: .036}, {a: .04, r: .036}, {bead: .05}]},
};
function shapeGeo(kind) {
  const s = new THREE.Shape();
  if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .055 : .13; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); }
  else { s.moveTo(0, -.12); s.bezierCurveTo(-.2, .02, -.12, .16, 0, .06); s.bezierCurveTo(.12, .16, .2, .02, 0, -.12); }
  const g = new THREE.ExtrudeGeometry(s, {depth: .018, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 4, curveSegments: 24}); g.translate(0, 0, -.009); return g;
}
function initialTex(ch) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#cfc6b8'; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.stroke();
  x.fillStyle = '#5e5140'; x.font = 'italic 150px "Bodoni Moda", Didot, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 128, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

class Chain {
  constructor(scene) {
    this.g = new THREE.Group(); scene.add(this.g);
    this.mat = new THREE.MeshStandardMaterial({metalness: 1, envMapIntensity: 1.25});
    this.satin = new THREE.MeshStandardMaterial({metalness: 1, envMapIntensity: 1.3});
    this.gem = new THREE.MeshStandardMaterial({color: 0xffffff, metalness: 1, roughness: 0, flatShading: true, envMapIntensity: 2.2});
    const pts = []; const R = 1.5;
    for (let i = 0; i < 96; i++) { const t = i / 96 * Math.PI * 2, sn = Math.sin(t); pts.push(new THREE.Vector3(R * Math.cos(t), -.2 * sn - .1 * Math.max(0, sn) ** 3, R * .86 * sn)); }
    this.path = new THREE.CatmullRomCurve3(pts, true); this.len = this.path.getLength(); this.u0 = .25; // front of the loop
    this.parts = new THREE.Group(); this.g.add(this.parts); this.jump = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.g.add(this.jump);
    this.charm = new THREE.Group(); this.g.add(this.charm);
    this.cfg = {style: 'cable', metal: 'yellow', charm: 'disc', initial: 'K'}; this.gap = 0; this.build(this.cfg);
  }
  frame(u, roll) { // position + orientation along the loop
    const p = this.path.getPointAt(((u % 1) + 1) % 1), T = this.path.getTangentAt(((u % 1) + 1) % 1).normalize();
    const N = new THREE.Vector3(0, 1, 0).addScaledVector(T, -T.y).normalize(), B = new THREE.Vector3().crossVectors(T, N);
    const Y = N.clone().multiplyScalar(Math.cos(roll)).addScaledVector(B, Math.sin(roll)), Z = new THREE.Vector3().crossVectors(T, Y);
    return {p, N, B, m: new THREE.Matrix4().makeBasis(T, Y, Z).setPosition(p)};
  }
  build(cfg) {
    Object.assign(this.cfg, cfg); const {style, metal, charm, initial} = this.cfg, S = STYLES[style], M = METALS[metal];
    this.mat.color.setHex(M.color); this.mat.roughness = M.roughness; this.satin.color.setHex(M.color); this.satin.roughness = .42;
    this.parts.children.forEach(m => m.geometry.dispose()); this.parts.clear();
    // lay parts end to end, hooked by one wire diameter, then spread the remainder evenly
    const jr = this.jr = Math.max(.07, S.w * 4.2), jw = this.jw = S.w * 1.15, half = p => p.bead ?? (p.a / 2 + p.r);
    const seq = []; let c = 0, i = 0, prev = jr;
    for (;;) { const p = S.pat[i % S.pat.length], h = half(p), next = c + prev + h - 2 * S.w; if (next + h + jr - 2 * S.w > this.len) break; c = next; seq.push({p, c, k: i % S.pat.length}); prev = h; i++; }
    const scale = this.len / (c + prev + jr - 2 * S.w);
    const groups = new Map();
    seq.forEach((s, n) => { const f = this.frame(this.u0 + s.c * scale / this.len, n % 2 ? Math.PI / 4 : -Math.PI / 4); const key = s.p.bead ? 'b' : s.p.a + '_' + s.p.r; if (!groups.has(key)) groups.set(key, {p: s.p, ms: []}); groups.get(key).ms.push(f.m); });
    groups.forEach(({p, ms}) => { const geo = p.bead ? new THREE.SphereGeometry(p.bead, 28, 20) : linkGeo(p.a, p.r, S.w); const im = new THREE.InstancedMesh(geo, this.mat, ms.length); ms.forEach((m, k) => im.setMatrixAt(k, m)); im.frustumCulled = false; this.parts.add(im); });
    // jump ring sits at the front, plane facing out, opening on top
    const f = this.f0 = this.frame(this.u0, 0); this.jump.matrixAutoUpdate = false; this.jump.matrix.copy(f.m); this.setGap(this.gap);
    // charm hangs from the bottom of the jump ring
    this.charm.clear(); this.charm.matrixAutoUpdate = false;
    if (charm !== 'none') {
      const drop = jr + .05, bail = new THREE.Mesh(new THREE.TorusGeometry(.04, S.w * .8, 10, 28), this.mat); bail.position.y = -jr - .012; bail.rotation.y = Math.PI / 2; this.charm.add(bail);
      let body;
      if (charm === 'disc') { body = new THREE.Group(); const rim = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .022, 64, 1, true), this.mat); rim.rotation.x = Math.PI / 2;
        const face = new THREE.Mesh(new THREE.CircleGeometry(.14, 64), this.discFace(initial)); face.position.z = .011; const back = new THREE.Mesh(new THREE.CircleGeometry(.14, 64), this.satin); back.rotation.y = Math.PI; back.position.z = -.011;
        body.add(rim, face, back); body.position.y = -drop - .14; }
      else if (charm === 'star' || charm === 'heart') { body = new THREE.Mesh(shapeGeo(charm), this.satin); body.position.y = -drop - .135; }
      else { body = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(.05, .085, .03, 8), this.gem), bot = new THREE.Mesh(new THREE.ConeGeometry(.085, .08, 8), this.gem); top.rotation.x = Math.PI / 2; top.position.z = .03; bot.rotation.x = -Math.PI / 2; bot.position.z = -.025;
        const bez = new THREE.Mesh(new THREE.TorusGeometry(.092, .014, 12, 40), this.mat); body.add(top, bot, bez); body.position.y = -drop - .09; }
      this.charm.add(body); this.charm.matrix.copy(f.m);
    }
    this.charmY = charm === 'none' ? 0 : -(jr + .2);
  }
  discFace(ch) { if (!this._face || this._faceCh !== ch) { this._faceCh = ch; this._face = new THREE.MeshStandardMaterial({metalness: 1, roughness: .42, envMapIntensity: 1.3, map: initialTex(ch)}); } this._face.color.copy(this.mat.color); return this._face; }
  setGap(g) { this.gap = g; this.jump.geometry.dispose(); const geo = new THREE.TorusGeometry(this.jr, this.jw, 14, 64, Math.PI * 2 - g); geo.rotateZ(Math.PI / 2 + g / 2); this.jump.geometry = geo; }
  anchor(name) { // local-space points used for callouts and sparks
    const f = this.f0, v = f.p.clone();
    if (name === 'weld') v.addScaledVector(f.N, this.jr);
    else if (name === 'charm') v.addScaledVector(f.N, this.charmY);
    else return this.path.getPointAt((this.u0 + .8) % 1);
    return v;
  }
}

/* ---------- 1. hero: the welded bracelet, turning slowly ---------- */
lazy(document.getElementById('hero3d'), () => {
  const cv = document.getElementById('hero3d'), H = stage(cv, {fov: 30, cam: [0, 1.25, 6.1], look: [0, -.2, 0], exposure: 1.02});
  const rig = new THREE.Group(); H.s.add(rig); const chain = new Chain(rig); chain.g.rotation.x = .46;
  const tags = [...cv.parentElement.querySelectorAll('.tag')], d = dragRot(cv), v = new THREE.Vector3(), cam = new THREE.Vector3();
  let rx = 0, rz = 0;
  const draw = (dt, t) => {
    d.step(dt); rig.rotation.y = d.rot + (reduce ? -.25 : Math.sin(t * .32) * .5 - .1);
    rx = lerp(rx, mouse.y * .22 + d.tilt, .06); rz = lerp(rz, -mouse.x * .1, .06); rig.rotation.x = rx; rig.rotation.z = rz;
    rig.position.y = reduce ? 0 : Math.sin(t * .8) * .035; H.r.render(H.s, H.c);
    const w = cv.clientWidth, h = cv.clientHeight;
    tags.forEach(el => { v.copy(chain.anchor(el.dataset.a)); chain.g.localToWorld(v); cam.copy(v).applyMatrix4(H.c.matrixWorldInverse); const depth = -cam.z; v.project(H.c);
      el.style.transform = `translate3d(${((v.x * .5 + .5) * w).toFixed(1)}px,${((-v.y * .5 + .5) * h).toFixed(1)}px,0)`; el.style.opacity = sm(8.1, 7.4, depth).toFixed(2); });
  };
  loop(cv, draw); draw(0, 0);
  window.__hs3d = Object.assign(window.__hs3d || {}, {hero: () => { draw(0, 1.2); return cv.toDataURL('image/png'); }});
});

/* ---------- 2. configurator: the visitor's chain, welded on request ---------- */
lazy(document.getElementById('cfg3d'), () => {
  const cv = document.getElementById('cfg3d'), H = stage(cv, {fov: 26, cam: [0, 1.75, 6.1], look: [0, -.5, .35], exposure: 1.05});
  const rig = new THREE.Group(); H.s.add(rig); const chain = new Chain(rig); chain.setGap(.95);
  const sparks = new Sparks(rig, 240, .075), glow = new THREE.Sprite(new THREE.SpriteMaterial({map: radialTex([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,220,150,.8)'], [1, 'rgba(255,140,40,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0}));
  const flash = new THREE.PointLight(0xffd9a0, 0, 4); rig.add(glow, flash);
  const d = dragRot(cv); let weldT = -1, welded = false, rx = 0;
  const apply = cfg => { chain.build(cfg); if (welded || weldT >= 0) { welded = false; weldT = -1; } chain.setGap(.95); glow.material.opacity = 0; flash.intensity = 0; };
  addEventListener('hs:config', e => apply(e.detail));
  addEventListener('hs:weld', () => { if (weldT < 0 && !welded) weldT = 0; });
  if (window.__hsCfg) apply(window.__hsCfg);
  const draw = (dt, t) => {
    d.step(dt); rig.rotation.y = d.rot + (reduce ? 0 : Math.sin(t * .4) * .16); rx = lerp(rx, d.tilt + mouse.y * .12, .08); rig.rotation.x = rx;
    if (weldT >= 0) { const was = weldT; weldT += dt; const k = reduce ? 1 : sm(0, .55, weldT); chain.setGap(.95 * (1 - k));
      const p = chain.anchor('weld'); glow.position.copy(p); flash.position.copy(p);
      if (was < .5 && weldT >= .5 || reduce) { sparks.burst(p, reduce ? 0 : 150, 2.6); dispatchEvent(new CustomEvent('hs:welded')); welded = true; }
      const hot = weldT < .5 ? sm(.3, .5, weldT) * .5 : Math.exp(-(weldT - .5) * 4.5); glow.material.opacity = hot; glow.scale.setScalar(.25 + hot * 1.5); flash.intensity = hot * 26;
      if (weldT > 2.2 || reduce) { weldT = -1; glow.material.opacity = 0; flash.intensity = 0; chain.setGap(0); } }
    sparks.tick(dt); H.r.render(H.s, H.c);
  };
  loop(cv, draw); draw(0, 0);
  window.__hs3d = Object.assign(window.__hs3d || {}, {cfg: () => { draw(0, 0); return cv.toDataURL('image/png'); }});
});

/* ---------- 3. interlude: the weld in macro, driven by scroll ---------- */
lazy(document.getElementById('weld3d'), () => {
  const cv = document.getElementById('weld3d'), sec = cv.closest('section'), H = stage(cv, {fov: 28, cam: [0, .3, 7], look: [0, 0, 0], exposure: 1.08});
  const mat = new THREE.MeshStandardMaterial({color: 0xf3c468, metalness: 1, roughness: .16, envMapIntensity: 1.3});
  const rig = new THREE.Group(); H.s.add(rig);
  const ring = new THREE.Mesh(new THREE.BufferGeometry(), mat); rig.add(ring);
  const L = linkGeo(1.1, .95, .2); [-1, 1].forEach(sd => { const m = new THREE.Mesh(L, mat); m.position.x = sd * 2.02; m.rotation.x = Math.PI / 2 * .82; m.rotation.z = sd * .06; rig.add(m); });
  const seamMat = new THREE.MeshStandardMaterial({color: 0xf3c468, metalness: 1, roughness: .3, emissive: 0xff7a1a, emissiveIntensity: 0});
  const seam = new THREE.Mesh(new THREE.TorusGeometry(1, .2025, 20, 24, .5), seamMat); seam.rotation.z = Math.PI / 2 - .25; rig.add(seam);
  const sparks = new Sparks(rig, 320, .11), top = new THREE.Vector3(0, 1, 0);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({map: radialTex([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,225,160,.85)'], [1, 'rgba(255,120,30,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0})); glow.position.copy(top); rig.add(glow);
  const flash = new THREE.PointLight(0xffd29a, 0, 9); flash.position.set(0, 1.25, .4); rig.add(flash);
  const steps = [...sec.querySelectorAll('[data-step]')], clock = sec.querySelector('.wclock b'); let p = 0, lastGap = -1;
  const draw = (dt, t) => {
    const r = sec.getBoundingClientRect(), target = reduce ? 1 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    p = lerp(p, target, reduce ? 1 : .09);
    const gap = Math.round(1.1 * (1 - sm(.12, .5, p)) * 200) / 200;
    if (gap !== lastGap) { lastGap = gap; ring.geometry.dispose(); const g = new THREE.TorusGeometry(1, .2, 20, 96, Math.PI * 2 - gap); g.rotateZ(Math.PI / 2 + gap / 2); ring.geometry = g; }
    const arc = sm(.46, .52, p) * (1 - sm(.56, .66, p)), cool = sm(.52, .56, p) * (1 - sm(.6, .9, p));
    if (arc > .05 && !reduce) sparks.burst(top, Math.ceil(arc * 9), 3.4);
    seam.visible = gap < .02; seamMat.emissiveIntensity = cool * 3.2; glow.material.opacity = Math.max(arc, cool * .35); glow.scale.setScalar(.5 + arc * 1.7); flash.intensity = arc * 60 + cool * 8;
    rig.rotation.y = lerp(-.55, .5, p) + mouse.x * .12; rig.rotation.x = lerp(.28, -.06, p) + mouse.y * .08; rig.position.y = -.3; rig.scale.setScalar(lerp(.86, 1.06, sm(0, 1, p)));
    sparks.tick(dt); H.r.render(H.s, H.c);
    const k = p < .4 ? 0 : p < .68 ? 1 : 2; steps.forEach((el, i) => el.classList.toggle('on', i === k));
    if (clock) clock.textContent = Math.min(1, Math.max(0, (p - .2) / .45)).toFixed(2);
  };
  loop(cv, draw); draw(0, 0);
  window.__hs3d = Object.assign(window.__hs3d || {}, {weld: () => { draw(0, 0); return cv.toDataURL('image/png'); }});
});
