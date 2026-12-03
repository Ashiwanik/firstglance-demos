// Soft Focus Lash & Brow: real-time 3D lash set on a sculpted closed-lid form.
// Every lash is its own tapered, curled tube; style, curl and length map morph strand by strand.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});
const SF = window.__sf = window.__sf || {cfg: {style: 'hybrid', curl: 'CC', map: 'natural'}, mapP: 0};

/* ---------- shared helpers ---------- */
// A beauty-dish light tent: high-key blush surround with large soft boxes (or a dim wine room when dark).
function softEnv(renderer, dark) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({color: dark ? 0x1c0d10 : 0x7d6660, side: THREE.BackSide})));
  const box = (w, h, pos, k, tint = 0xfff4ee) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  if (dark) { box(12, 7, [2, 11, 4], 5.5, 0xffe6dc); box(4, 12, [-11, 2, 2], 3.2, 0xff9fb4); box(5, 9, [10, 3, -5], 2.2, 0xffd9c8); box(14, 10, [0, -9, 4], .5, 0xffc8c0); }
  else { box(14, 9, [-3, 12, 4], 8); box(5, 12, [-11, 3, 5], 5, 0xffe4e8); box(4, 10, [11, 5, -3], 4.5, 0xfff0e2); box(16, 10, [0, 3, 13], 1.1); box(14, 12, [0, -10, 3], .9, 0xffd0c8); box(3, 9, [7, 6, 9], 5.5); }
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .04).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 28, cam = [0, .2, 8], look = [0, 0, 0], exposure = 1, dark = false} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
  const s = new THREE.Scene(); s.environment = softEnv(r, dark);
  const c = new THREE.PerspectiveCamera(fov, 1, .1, 100); c.position.set(...cam); c.lookAt(...look);
  const key = new THREE.DirectionalLight(0xfff6f0, dark ? 1.5 : 1.7); key.position.set(-3, 6, 4.5); s.add(key);
  const rim = new THREE.DirectionalLight(dark ? 0xff7f9c : 0xffb6c4, dark ? 1.6 : .9); rim.position.set(-5, 1.5, -3); s.add(rim);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  return {r, s, c, key, rim};
}
function lazy(el, init) {
  if (!el) return;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); try { init(); el.closest('.stage3d')?.classList.add('live'); } catch (err) { console.warn('3D unavailable', err); } } }, {rootMargin: '500px'});
  io.observe(el);
}
function loop(el, fn) {
  let vis = true, last = performance.now(), T = 0, once = false;
  new IntersectionObserver(es => vis = es[0].isIntersecting, {rootMargin: '120px'}).observe(el);
  (function f(now) { requestAnimationFrame(f); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if ((!vis || document.hidden) && once) return; once = true; T += dt; fn(dt, T); })(last);
}
function dragRot(el) {
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0};
  el.addEventListener('pointerdown', e => { st.down = true; st.lx = e.clientX; st.ly = e.clientY; el.classList.add('grabbing'); });
  addEventListener('pointerup', () => { st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointercancel', () => { st.down = false; el.classList.remove('grabbing'); });
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.lx = e.clientX; st.ly = e.clientY; st.v = dx * .008; st.rot += st.v; st.tilt = clamp(st.tilt + dy * .004, -.4, .4); });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') st.v = -.05; if (e.key === 'ArrowRight') st.v = .05; });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.04, dt); st.rot *= Math.pow(.55, dt); st.tilt *= Math.pow(.3, dt); } st.rot = clamp(st.rot, -1.25, 1.25); };
  return st;
}

/* ---------- the lid form ---------- */
const A = 1.75, B = .92, C = .78;                     // ellipsoid radii of the sculpted form
const lidY = s => -.2 - .17 * (1 - s * s);            // the lash line sags toward the middle, like a closed eye
function lidPoint(s, o) { const x = 1.38 * s, y = lidY(s); return o.set(x, y, C * Math.sqrt(Math.max(0, 1 - x * x / (A * A) - y * y / (B * B)))); }
function lidNormal(p, o) { return o.set(p.x / (A * A), p.y / (B * B), p.z / (C * C)).normalize(); }
class LineOnLid extends THREE.Curve {
  constructor(fy, lift = 0, span = 1) { super(); this.fy = fy; this.lift = lift; this.span = span; }
  getPoint(t, o = new THREE.Vector3()) { const s = (t * 2 - 1) * this.span, x = 1.38 * s, y = this.fy(s); const z = C * Math.sqrt(Math.max(0, 1 - x * x / (A * A) - y * y / (B * B))); const k = 1 + this.lift; return o.set(x * k, y * k, z * k); }
}
function buildLid(group, dark) {
  const geo = new THREE.SphereGeometry(1, 96, 64); geo.scale(A, B, C);
  const mat = new THREE.MeshPhysicalMaterial({color: dark ? 0xe6c0b8 : 0xecc3b9, roughness: .42, metalness: 0, clearcoat: .35, clearcoatRoughness: .55, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0xf7a9b6)});
  group.add(new THREE.Mesh(geo, mat));
  // the lash line itself and a faint upper crease, so the form reads as a resting lid
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new LineOnLid(lidY, -.004, 1.02), 90, .013, 8), new THREE.MeshStandardMaterial({color: 0x3b2320, roughness: .6})));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new LineOnLid(s => .2 + .2 * (1 - s * s), -.006, .86), 90, .011, 8), new THREE.MeshStandardMaterial({color: dark ? 0xc99c93 : 0xdcb4ab, roughness: .7})));
}

/* ---------- lashes ---------- */
const NR = 92, NS = 5, SEG = 8, RAD = 5, RING = RAD, VPS = (SEG + 1) * RING;
const CURL = {C: 52, CC: 74, D: 97};
const MAPF = {
  natural: u => .28 + .72 * Math.sin(Math.PI * Math.pow(u, .78)) * (1 - .12 * u),
  doll: u => .22 + .78 * Math.exp(-Math.pow((u - .5) / .23, 2)),
  cat: u => .12 + .88 * Math.pow(u, 1.35) * (1 - .55 * sm(.9, 1, u)),
};
export const MAPMM = {natural: [8, 9, 10, 11, 12, 11, 10], doll: [8, 10, 12, 13, 12, 10, 9], cat: [8, 9, 10, 11, 12, 13, 11]};
// target for one strand: [on, thickness, yaw, length multiplier]
function strandTarget(style, j, k) {
  if (style === 'classic') return k === 0 ? [1, .0125, 0, 1] : [0, .006, (k - 2) * .1, .9];
  if (style === 'hybrid') { if (k === 0) return [1, .0108, 0, 1]; if (k < 3 && j % 2 === 0) return [1, .0062, k === 1 ? -.17 : .17, .92]; return [0, .006, (k - 2) * .1, .9]; }
  if (style === 'volume') return [1, .0057, (k - 2) * .115, 1 - .045 * Math.abs(k - 2)];
  const spike = j % 7 === 3;                           // wispy: fine fans with closed spikes standing proud
  if (k === 0) return [1, spike ? .0122 : .0085, 0, spike ? 1.3 : .8];
  if (k < 3) return [1, .0058, (k === 1 ? -1 : 1) * (spike ? .035 : .15), spike ? 1.24 : .76];
  return [spike ? 1 : 0, .0056, (k === 3 ? -1 : 1) * .07, 1.18];
}
class LashSet {
  constructor() {
    const n = NR * NS; this.n = n;
    this.cur = new Float32Array(n * 5); this.tgt = new Float32Array(n * 5); // on, thick, yaw, len, curl
    this.rnd = new Float32Array(n * 3); this.roots = []; this.tips = new Float32Array(NR * 3);
    this.reveal = 1; this.patch = 0; this._lr = -1; this._lp = -1; this.dirty = true;
    const p = new THREE.Vector3(), nn = new THREE.Vector3();
    for (let j = 0; j < NR; j++) {
      const u = (j + .5) / NR + (Math.sin(j * 12.9898) * .5) / NR * .6, s = u * 2 - 1; lidPoint(s, p); lidNormal(p, nn);
      this.roots.push({u, s, p: p.clone(), n: nn.clone()});
      for (let k = 0; k < NS; k++) { const i = j * NS + k, h = x => { const v = Math.sin((i + 1) * x) * 43758.5453; return v - Math.floor(v); }; this.rnd[i * 3] = h(12.31); this.rnd[i * 3 + 1] = h(78.23); this.rnd[i * 3 + 2] = h(39.42); }
    }
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * VPS * 3); this.nor = new Float32Array(n * VPS * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < n; i++) for (let a = 0; a < SEG; a++) for (let q = 0; q < RAD; q++) { const b0 = i * VPS + a * RING, q1 = (q + 1) % RAD; idx.push(b0 + q, b0 + RING + q, b0 + q1, b0 + q1, b0 + RING + q, b0 + RING + q1); }
    g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
    this.mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({color: 0x0d0706, roughness: .42, metalness: 0, clearcoat: .35, clearcoatRoughness: .4}));
    this.mesh.frustumCulled = false;
  }
  set(cfg, instant) {
    const f = MAPF[cfg.map] || MAPF.natural, curl = (CURL[cfg.curl] || 74) * Math.PI / 180;
    for (let j = 0; j < NR; j++) { const u = this.roots[j].u;
      for (let k = 0; k < NS; k++) { const i = (j * NS + k), o = i * 5, t = strandTarget(cfg.style, j, k), r0 = this.rnd[i * 3], r1 = this.rnd[i * 3 + 1], r2 = this.rnd[i * 3 + 2];
        this.tgt[o] = t[0]; this.tgt[o + 1] = t[1]; this.tgt[o + 2] = t[2] + (r0 - .5) * .09;
        this.tgt[o + 3] = (.4 + .5 * f(u)) * t[3] * (.93 + r1 * .12); this.tgt[o + 4] = curl + (r2 - .5) * .2; } }
    if (instant) this.cur.set(this.tgt); this.dirty = true;
  }
  tick(dt) {
    let moving = false; const k = 1 - Math.pow(.0025, dt), c = this.cur, t = this.tgt;
    if (this.dirty) { for (let i = 0; i < c.length; i++) { const d = t[i] - c[i]; if (Math.abs(d) > 1e-4) { c[i] += d * k; moving = true; } else c[i] = t[i]; } if (!moving) this.dirty = false; }
    if (moving || this.reveal !== this._lr || this.patch !== this._lp || this._first !== 1) { this.build(); this._lr = this.reveal; this._lp = this.patch; this._first = 1; }
  }
  build() {
    const {pos, nor, cur, roots, tips} = this; let v = 0;
    for (let j = 0; j < NR; j++) { const R = roots[j], px = R.p.x, py = R.p.y, pz = R.p.z, nx = R.n.x, ny = R.n.y, nz = R.n.z, s = R.s;
      const vis = Math.max(clamp((this.reveal * 1.07 - R.u) / .06), this.patch * (j >= NR - 4 ? 1 : 0));
      // resting direction: out of the lid and downward; target: up and out (where the curl ends)
      let ax = nx * .9 + s * .35, ay = ny * .9 - .75, az = nz * .9, l = Math.hypot(ax, ay, az); ax /= l; ay /= l; az /= l;
      let tx = nx * .8 + s * .3, ty = ny * .8 + 1, tz = nz * .8; l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l;
      for (let k = 0; k < NS; k++) { const o = (j * NS + k) * 5, on = cur[o] * vis, w = cur[o + 1], yaw = cur[o + 2], L = cur[o + 3] * (.25 + .75 * on), curl = cur[o + 4];
        if (on < .004) { for (let a = 0; a <= SEG; a++) for (let q = 0; q < RAD; q++) { pos[v] = px; pos[v + 1] = py; pos[v + 2] = pz; nor[v] = nx; nor[v + 1] = ny; nor[v + 2] = nz; v += 3; } if (k === 0) { tips[j * 3] = px; tips[j * 3 + 1] = py; tips[j * 3 + 2] = pz; } continue; }
        // fan the strand around the surface normal
        const cy = Math.cos(yaw), sy = Math.sin(yaw), dn = nx * ax + ny * ay + nz * az;
        let dx = ax * cy + (ny * az - nz * ay) * sy + nx * dn * (1 - cy), dy = ay * cy + (nz * ax - nx * az) * sy + ny * dn * (1 - cy), dz = az * cy + (nx * ay - ny * ax) * sy + nz * dn * (1 - cy);
        // bend axis = d x t ; e = axis x d (in-plane direction the strand curls toward)
        let ux = dy * tz - dz * ty, uy = dz * tx - dx * tz, uz = dx * ty - dy * tx; l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
        const ex = uy * dz - uz * dy, ey = uz * dx - ux * dz, ez = ux * dy - uy * dx;
        let cx = px, cyy = py, cz = pz; const step = L / SEG;
        for (let a = 0; a <= SEG; a++) { const t = a / SEG, ang = curl * Math.pow(t, 1.25), ca = Math.cos(ang), sa = Math.sin(ang);
          const fx = dx * ca + ex * sa, fy = dy * ca + ey * sa, fz = dz * ca + ez * sa;               // forward
          const bx = uy * fz - uz * fy, by = uz * fx - ux * fz, bz = ux * fy - uy * fx;               // binormal
          if (a) { cx += fx * step; cyy += fy * step; cz += fz * step; }
          const r = w * 1.35 * on * (1 - Math.pow(t, 1.7)) * (1 - .2 * t) + .0005;
          for (let q = 0; q < RAD; q++) { const ph = q / RAD * 6.2832, cq = Math.cos(ph), sq = Math.sin(ph), qx = ux * cq + bx * sq, qy = uy * cq + by * sq, qz = uz * cq + bz * sq;
            pos[v] = cx + qx * r; pos[v + 1] = cyy + qy * r; pos[v + 2] = cz + qz * r; nor[v] = qx; nor[v + 1] = qy; nor[v + 2] = qz; v += 3; } }
        if (k === 0) { tips[j * 3] = cx; tips[j * 3 + 1] = cyy; tips[j * 3 + 2] = cz; } } }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
  tip(j, o) { return o.set(this.tips[j * 3], this.tips[j * 3 + 1], this.tips[j * 3 + 2]); }
}

/* ---------- isolation tweezers ---------- */
function buildTweezers() {
  const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({color: 0xe2b56c, metalness: 1, roughness: .24, emissive: 0x2a1a06});
  const arm = new THREE.CylinderGeometry(.034, .004, 2.9, 14, 1); arm.translate(0, 1.45, 0); arm.scale(1, 1, .34);
  for (const sgn of [-1, 1]) { const m = new THREE.Mesh(arm, gold); m.position.x = sgn * .006; m.rotation.z = -sgn * .0105; g.add(m); }
  const butt = new THREE.Mesh(new THREE.CylinderGeometry(.05, .046, .7, 16), gold); butt.scale.z = .4; butt.position.y = 2.75; g.add(butt);
  const D = new THREE.Vector3(), Y = new THREE.Vector3(0, -1, 0);
  g.aim = (tip, from) => { D.copy(tip).sub(from).normalize(); g.quaternion.setFromUnitVectors(Y, D); g.position.copy(tip); };
  return g;
}

/* ---------- callout tags (projected each frame) ---------- */
function tagger(stageEl, camera, group, anchors) {
  const tags = [...stageEl.querySelectorAll('.tag')], v = new THREE.Vector3();
  return () => { const w = stageEl.clientWidth, h = stageEl.clientHeight;
    tags.forEach(t => { const a = anchors[t.dataset.a]; if (!a) return; v.copy(typeof a === 'function' ? a() : a); group.localToWorld(v); v.project(camera);
      t.style.transform = `translate3d(${((v.x * .5 + .5) * w).toFixed(1)}px,${((-v.y * .5 + .5) * h).toFixed(1)}px,0)`; t.classList.add('set'); }); };
}

/* ---------- 1. hero ---------- */
lazy(document.getElementById('hero3d'), () => {
  const cv = document.getElementById('hero3d'), st = stage(cv, {cam: [0, .35, 8.6], fov: 27, exposure: 1.02});
  const g = new THREE.Group(); st.s.add(g); buildLid(g, false);
  const lash = new LashSet(); lash.set({style: 'hybrid', curl: 'CC', map: 'natural'}, true); g.add(lash.mesh);
  const tw = buildTweezers(); g.add(tw);
  const drag = dragRot(cv), tip = new THREE.Vector3(), from = new THREE.Vector3(), J = 70;
  const tags = tagger(cv.closest('.stage3d'), st.c, g, {line: () => lidPoint(-.52, tip.clone()), tip: () => lash.tip(46, tip.clone()), tw: () => g.worldToLocal(tw.localToWorld(new THREE.Vector3(0, 1.15, 0)))});
  lash.tick(0);
  loop(cv, (dt, T) => { drag.step(dt); lash.tick(dt);
    g.rotation.y = -.5 + drag.rot + (reduce ? 0 : Math.sin(T * .35) * .07 + mouse.x * .16);
    g.rotation.x = .2 + drag.tilt + (reduce ? 0 : Math.sin(T * .27) * .025 + mouse.y * .08);
    g.position.y = reduce ? 0 : Math.sin(T * .6) * .03;
    lash.tip(J, tip); from.set(tip.x + 1.5 + Math.sin(T * .8) * .012, tip.y + 1.35, tip.z + .55); tw.aim(tip, from);
    st.r.render(st.s, st.c); tags(); });
});

/* ---------- 2. configurator ---------- */
lazy(document.getElementById('cfg3d'), () => {
  const cv = document.getElementById('cfg3d'), st = stage(cv, {cam: [0, .3, 7.4], fov: 27, exposure: 1.02});
  const g = new THREE.Group(); st.s.add(g); buildLid(g, false);
  const lash = new LashSet(); lash.set(SF.cfg, true); g.add(lash.mesh); lash.tick(0);
  addEventListener('sf:config', e => lash.set(e.detail, reduce));
  const drag = dragRot(cv); let look = 0, lookT = 0;
  addEventListener('sf:config', () => { lookT = 1; });
  loop(cv, (dt, T) => { drag.step(dt); lash.tick(dt); lookT *= Math.pow(.2, dt); look += (lookT - look) * Math.min(1, dt * 5);
    g.rotation.y = -.34 + drag.rot + (reduce ? 0 : Math.sin(T * .4) * .09) - look * .12;
    g.rotation.x = .16 + drag.tilt + look * .05; g.scale.setScalar(1 + look * .025);
    st.r.render(st.s, st.c); });
});

/* ---------- 3. the map, driven by scroll ---------- */
lazy(document.getElementById('map3d'), () => {
  const cv = document.getElementById('map3d'), host = cv.closest('.stage3d'), st = stage(cv, {cam: [0, .3, 7.8], fov: 27, exposure: 1.05, dark: true});
  const g = new THREE.Group(); st.s.add(g); buildLid(g, true);
  const lash = new LashSet(); let cfg = {...SF.cfg}; lash.set(cfg, true); lash.reveal = 0; g.add(lash.mesh);
  const tw = buildTweezers(); g.add(tw);
  addEventListener('sf:config', e => { cfg = {...e.detail}; lash.set(cfg, true); marks(); });
  // millimetre marks along the lash line
  const box = host.querySelector('.mm'), spans = []; for (let i = 0; i < 7; i++) { const s = document.createElement('span'); box.appendChild(s); spans.push(s); }
  const marks = () => (MAPMM[cfg.map] || MAPMM.natural).forEach((m, i) => spans[i].textContent = m);
  marks();
  const tip = new THREE.Vector3(), from = new THREE.Vector3(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let p = reduce ? 1 : 0;
  loop(cv, (dt, T) => {
    p += ((reduce ? 1 : SF.mapP) - p) * Math.min(1, dt * 6);
    const place = sm(.6, .97, p), mm = reduce ? 1 : sm(.3, .4, p) * (1 - sm(.9, 1, p) * .55);
    lash.patch = reduce ? 0 : 1 - sm(.24, .34, p); lash.reveal = place; lash.tick(dt);
    g.rotation.y = -.42 + p * .5 + (reduce ? 0 : Math.sin(T * .4) * .04); g.rotation.x = .18;
    // tweezers: rest at the outer corner for the patch test, then follow the placing front
    const j = place > .001 ? Math.min(NR - 1, Math.floor(place * 1.07 * NR)) : NR - 2; const R = lash.roots[j];
    if (place > .001 && place < .995) { a.copy(R.p).addScaledVector(R.n, .3); a.y -= .22; } else lash.tip(NR - 2, a);
    if (lash.patch < .05 && place <= .001) a.copy(R.p).addScaledVector(R.n, .9).add(b.set(.5, .6, .3));
    tip.lerp(a, tip.lengthSq() ? Math.min(1, dt * 9) : 1); from.set(tip.x + 1.4, tip.y + 1.4, tip.z + .6); tw.aim(tip, from);
    tw.visible = p < .985 || reduce === false && place < .995; if (reduce) tw.visible = false;
    st.r.render(st.s, st.c);
    const w = host.clientWidth, h = host.clientHeight;
    spans.forEach((s, i) => { const u = (i + .5) / 7, ss = u * 2 - 1; lidPoint(ss, v); lidNormal(v, b); v.addScaledVector(b, .05); v.y += .34; g.localToWorld(v); v.project(st.c);
      s.style.transform = `translate3d(${((v.x * .5 + .5) * w).toFixed(1)}px,${((-v.y * .5 + .5) * h).toFixed(1)}px,0) translate(-50%,-50%)`; s.style.opacity = (mm * sm(i / 9, i / 9 + .3, sm(.3, .5, p) + (reduce ? 1 : 0))).toFixed(3); });
  });
});
