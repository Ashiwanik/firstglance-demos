// Long Exhale: real-time 3D. A product-photo still life (a half-unrolled natural-rubber mat on pale oak boards,
// cork blocks, a woven cotton strap with D-rings, a resting glass breath orb) for the hero and for "Build your practice",
// plus a moonlit-sea shader for the dusk interlude.
// stage() makes a lit renderer, lazy() starts it near the viewport, loop() pauses off-screen, tags() pins HTML callouts.
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// phones and small tablets get smaller shadow maps, textures and pixel ratio
const SMALL = matchMedia('(max-width: 820px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
const mouse = {x: 0, y: 0};
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, {passive: true});
const audio = () => window.__leAudio || {level: 0, playing: false};
const breath = which => (window.__leBreath ? window.__leBreath(which) : {v: .5, ph: 'in'});

/* ---------- helpers ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const radialTex = (stops, sx = 1) => canvasTex(256, 256, (x, w) => { x.translate(128, 128); x.scale(sx, 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, 127); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(-128 / sx, -128, 256 / sx, 256); });
// A seeded random so every visitor sees the same cork and the same boards.
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// tileable value noise (period px, py lattice cells)
function vnoise(seed) {
  const R = rng(seed), T = new Float32Array(256 * 256); for (let i = 0; i < T.length; i++) T[i] = R();
  return (x, y, px, py) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = ((ix % px) + px) % px, b = (a + 1) % px, c = ((iy % py) + py) % py, d = (c + 1) % py, v = (i, j) => T[(j & 255) * 256 + (i & 255)];
    return (v(a, c) * (1 - ux) + v(b, c) * ux) * (1 - uy) + (v(a, d) * (1 - ux) + v(b, d) * ux) * uy; };
}
const mkTex = (c, srgb, rep = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Height field (Float32 0..1) -> tangent-space normal map canvas
function normalCanvas(H, w, h, strength) {
  const c = cnv(w, h), x = c.getContext('2d'), out = x.createImageData(w, h), at = (i, j) => H[(((j + h) % h) * w + ((i + w) % w))];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (at(i + 1, j) - at(i - 1, j)) * strength, dy = (at(i, j + 1) - at(i, j - 1)) * strength, l = Math.hypot(dx, dy, 1), k = (j * w + i) * 4;
    out.data[k] = (-dx / l * .5 + .5) * 255; out.data[k + 1] = (dy / l * .5 + .5) * 255; out.data[k + 2] = (1 / l * .5 + .5) * 255; out.data[k + 3] = 255;
  }
  x.putImageData(out, 0, 0); return c;
}
function heightFromCanvas(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, H = new Float32Array(c.width * c.height); for (let i = 0; i < H.length; i++) H[i] = d[i * 4] / 255; return H; }

/* ---------- procedural cork: agglomerated granules of mixed size and tone, dark voids, a little sheen ---------- */
let CORK = null;
function corkMaps() {
  if (CORK) return CORK;
  const N = SMALL ? 512 : 768, R = rng(7), k = N / 512;
  const col = cnv(N, N), hgt = cnv(N, N), rgh = cnv(N, N), xc = col.getContext('2d'), xh = hgt.getContext('2d'), xr = rgh.getContext('2d');
  xc.fillStyle = '#9d7650'; xc.fillRect(0, 0, N, N); xh.fillStyle = '#3a3a3a'; xh.fillRect(0, 0, N, N); xr.fillStyle = '#e6e6e6'; xr.fillRect(0, 0, N, N);
  const blob = (x, y, r, fn) => { for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) { const cx = x + ox, cy = y + oy; if (cx < -r || cy < -r || cx > N + r || cy > N + r) continue; fn(cx, cy); } };
  // granules: irregular polygons, so they read as crushed bark rather than dots
  const poly = (x, cx, cy, r, e, a, sides, jit) => { x.beginPath(); for (let i = 0; i < sides; i++) { const t = a + i / sides * Math.PI * 2, rr = r * (1 - jit + jit * 2 * R()); const px = Math.cos(t) * rr, py = Math.sin(t) * rr * e; i ? x.lineTo(cx + px, cy + py) : x.moveTo(cx + px, cy + py); } x.closePath(); x.fill(); };
  const n = Math.round(9000 * k * k);
  for (let i = 0; i < n; i++) {
    const x = R() * N, y = R() * N, r = (1.6 + R() ** 1.6 * 5.4) * k, a = R() * Math.PI, e = .55 + R() * .45, t = R(), sides = 5 + (R() * 4 | 0);
    const L = t < .1 ? .42 + R() * .12 : .7 + R() * .3, warm = .92 + R() * .12;
    const rr = 196 * L * warm, gg = 150 * L, bb = 98 * L / warm, up = t < .1 ? 60 : 110 + R() * 140;
    blob(x, y, r, (cx, cy) => {
      xc.fillStyle = `rgb(${rr | 0},${gg | 0},${bb | 0})`; poly(xc, cx, cy, r, e, a, sides, .28);
      const R2 = rng(i * 13 + 1); xh.fillStyle = `rgb(${up | 0},${up | 0},${up | 0})`; poly(xh, cx, cy, r * .96, e, a, sides, .2);
      const g = t < .1 ? 250 : 175 + R2() * 70; xr.fillStyle = `rgb(${g | 0},${g | 0},${g | 0})`; poly(xr, cx, cy, r, e, a, sides, .2);
    });
  }
  // voids and fine dark specks between granules
  for (let i = 0; i < 4200 * k * k; i++) { const x = R() * N, y = R() * N, r = (.4 + R() * 1.3) * k; blob(x, y, r, (cx, cy) => { xc.fillStyle = `rgba(52,32,16,${.55 + R() * .4})`; xc.beginPath(); xc.arc(cx, cy, r, 0, 7); xc.fill(); xh.fillStyle = '#080808'; xh.beginPath(); xh.arc(cx, cy, r, 0, 7); xh.fill(); }); }
  // low-frequency tonal drift so tiles do not read as a pattern
  const V = vnoise(31), img = xc.getImageData(0, 0, N, N), d = img.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const m = .9 + .2 * V(i / N * 4, j / N * 4, 4, 4), q = (j * N + i) * 4; d[q] *= m; d[q + 1] *= m; d[q + 2] *= m; }
  xc.putImageData(img, 0, 0);
  CORK = {map: mkTex(col, true), rough: mkTex(rgh, false), normal: mkTex(normalCanvas(heightFromCanvas(hgt), N, N, 3.2 / k), false)};
  return CORK;
}
// natural rubber top: fine open-cell pebble (height), a little roughness variation
let PEB = null;
function pebbleMaps() {
  if (PEB) return PEB;
  const N = 256, V = vnoise(3), W = vnoise(4), H = new Float32Array(N * N), rc = cnv(N, N), rx = rc.getContext('2d'), ri = rx.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = V(i / 4, j / 4, N / 4, N / 4), b = V(i / 2, j / 2, N / 2, N / 2), c = W(i / 24, j / 24, N / 24, N / 24);
    const h = Math.pow(a, 1.6) * .65 + b * .25 + c * .1; H[j * N + i] = h;
    const r = 175 + (c - .5) * 60 + (1 - a) * 40, q = (j * N + i) * 4; ri.data[q] = ri.data[q + 1] = ri.data[q + 2] = r; ri.data[q + 3] = 255;
  }
  rx.putImageData(ri, 0, 0);
  PEB = {normal: mkTex(normalCanvas(H, N, N, 2.2), false), rough: mkTex(rc, false)};
  return PEB;
}
// mat colour map: soft mottling, faint wear where hands and feet go, and quiet etched alignment marks
function matTopTex(len, wid) {
  const w = SMALL ? 1024 : 2048, h = Math.round(w * wid / len) * 2, R = rng(11);
  return canvasTex(w, h, (x) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) { x.fillStyle = `rgba(0,0,0,${R() * .018})`; x.beginPath(); x.arc(R() * w, R() * h, 3 + R() * 16, 0, 7); x.fill(); }
    // wear: slightly lighter, smoother zones where hands and feet land
    [[.16, .3], [.16, .7], [.4, .34], [.4, .66]].forEach(([u, v]) => { const g = x.createRadialGradient(w * u, h * v, 0, w * u, h * v, h * .16); g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(0, 'rgba(0,0,0,.035)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    x.strokeStyle = 'rgba(0,0,0,.075)'; x.lineWidth = w / 900;
    x.beginPath(); x.moveTo(w * .04, h / 2); x.lineTo(w * .5, h / 2); x.stroke();
    [.12, .22, .34].forEach((u, i) => { x.beginPath(); x.moveTo(w * u, h * (i % 2 ? .24 : .18)); x.lineTo(w * u, h * (i % 2 ? .76 : .82)); x.stroke(); });
  });
}
// woven cotton webbing: a 2/1 twill with thread-level variation and two stitched borders
function strapMaps() {
  const W = 512, H = 64, R = rng(5), N = vnoise(9), hgt = new Float32Array(W * H), col = cnv(W, H), x = col.getContext('2d'), im = x.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const tw = ((i + j * 2) % 6) / 6, rib = .5 + .5 * Math.sin(tw * Math.PI * 2), thread = .5 + .5 * Math.cos(j / H * Math.PI * 2 * 16);
    const fib = N(i / 3, j / 1.5, W / 3, H / 1.5), edge = Math.min(j, H - 1 - j);
    let h = rib * .55 + thread * .3 + fib * .15; if (edge < 5) h = .35 + .4 * thread; if (edge === 6 || edge === 7) h = (i % 5 < 3) ? .9 : .3;
    hgt[j * W + i] = h;
    const L = .82 + h * .22 + (fib - .5) * .08, q = (j * W + i) * 4, stitch = (edge === 6 || edge === 7) && i % 5 < 3;
    const base = stitch ? [112, 104, 92] : [214, 204, 186];
    im.data[q] = base[0] * L; im.data[q + 1] = base[1] * L; im.data[q + 2] = base[2] * L; im.data[q + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return {map: mkTex(col, true), normal: mkTex(normalCanvas(hgt, W, H, 1.6), false)};
}
// pale oak boards, whitewashed: long grain, board-to-board tone, butt joints and hairline gaps
let OAK = null;
function oakMaps() {
  if (OAK) return OAK;
  const N = SMALL ? 512 : 1024, B = 5, bw = N / B, R = rng(21), G = vnoise(41), F = vnoise(43), K = vnoise(47);
  const joint = [...Array(B)].map(() => R() * N), tint = [...Array(B * 2)].map(() => (R() - .5)), col = cnv(N, N), rg = cnv(N, N);
  const xc = col.getContext('2d'), xr = rg.getContext('2d'), ic = xc.createImageData(N, N), ir = xr.createImageData(N, N), H = new Float32Array(N * N);
  for (let j = 0; j < N; j++) { const bi = Math.floor(j / bw);
    for (let i = 0; i < N; i++) {
      const seg = (i > joint[bi]) ? 1 : 0, tn = tint[bi * 2 + seg];
      const warp = F(i / N * 6, j / N * 12, 6, 12) * 6;
      const grain = G(i / N * 3, (j + warp) / N * 220, 3, 220), fine = G(i / N * 14, (j + warp * .5) / N * 700, 14, 700);
      const fleck = Math.pow(K(i / N * 90, j / N * 40, 90, 40), 8);
      let L = .9 + tn * .06 + (grain - .5) * .08 + (fine - .5) * .04 + fleck * .06;
      let h = .5 + (grain - .5) * .5 + (fine - .5) * .3;
      const gap = Math.min(j % bw, bw - (j % bw)), bj = Math.abs(i - joint[bi]);
      if (gap < 1.2) { L *= .8; h = .1; } else if (gap < 2.6) { L *= .96; h *= .85; }
      if (bj < 1) { L *= .84; h = .1; }
      const q = (j * N + i) * 4;
      ic.data[q] = 228 * L; ic.data[q + 1] = 213 * L; ic.data[q + 2] = 192 * L; ic.data[q + 3] = 255;
      const r = 150 + (grain - .5) * 50 + (gap < 1.4 ? 80 : 0); ir.data[q] = ir.data[q + 1] = ir.data[q + 2] = r; ir.data[q + 3] = 255;
      H[j * N + i] = h;
    } }
  xc.putImageData(ic, 0, 0); xr.putImageData(ir, 0, 0);
  OAK = {map: mkTex(col, true), rough: mkTex(rg, false), normal: mkTex(normalCanvas(H, N, N, 1.4), false), size: 8};
  return OAK;
}

// A quiet room for reflections and fill: one large window to the left, a pale ceiling, warm plaster walls, oak bounce.
function roomEnv(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({color: 0x847d72, side: THREE.BackSide})));
  const panel = (w, h, pos, i, tint = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(tint).multiplyScalar(i), side: THREE.DoubleSide})); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  panel(14, 11, [-18, 7, 5], 9, 0xf2f5ff);     // the window
  panel(3, 12, [-17.5, 7, -6], 3.2, 0xeef2fb);  // its second pane
  panel(24, 24, [0, 22, 0], 1.6, 0xf7f3ec);    // ceiling
  panel(40, 40, [0, -14, 0], .75, 0xd9cdb9);    // oak floor bounce
  panel(12, 9, [16, 4, -4], .9, 0xf4e6d6);      // warm plaster wall
  const p = new THREE.PMREMGenerator(renderer); const t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
function stage(canvas, {fov = 30, cam = [0, 6, 10], look = [0, 0, 0], exposure = 1, wideFov = 0} = {}) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, SMALL ? 1.5 : 1.75)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = exposure; r.setClearColor(0x000000, 0);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const s = new THREE.Scene(); s.environment = roomEnv(r);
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
// Side-view centre line: flat from x=-Lf to 0 (with the slight front curl and the lift a freshly unrolled mat keeps),
// then an inward spiral that starts at the bottom of the roll.
function matPath(Lf, Lr, t, r0) {
  const P = [], N = [], S = [];
  const lift = x => { const u = x + Lf; return .2 * Math.exp(-u / .38) + .028 * Math.exp(-Math.pow((x + .9) / 1.1, 2)) + .006 * Math.sin(x * 1.7); };
  const nF = 140; let s = 0, prev = null;
  for (let i = 0; i <= nF; i++) { const x = -Lf + Lf * Math.pow(i / nF, 1.35), y = t / 2 + lift(x), d = (lift(x + .01) - lift(x - .01)) / .02, l = Math.hypot(d, 1);
    if (prev) s += Math.hypot(x - prev[0], y - prev[1]); P.push([x, y]); N.push([-d / l, 1 / l]); S.push(s); prev = [x, y]; }
  let th = -Math.PI / 2; const cy = r0 + t / 2, gap = t * 1.06;
  while (s < Lf + Lr) { const r = r0 - gap * (th + Math.PI / 2) / (Math.PI * 2), d = .03 / Math.max(.2, r); th += d; s += r * d;
    const rr = r0 - gap * (th + Math.PI / 2) / (Math.PI * 2); P.push([rr * Math.cos(th), cy + rr * Math.sin(th)]); N.push([-Math.cos(th), -Math.sin(th)]); S.push(s); }
  return {P, N, S, L: s};
}
// Generic thick ribbon from per-point position, "up" normal and side vector. Groups: 0 = top face, 1 = underside + edges.
// The edges get a few rounded segments so the thickness catches light like a real cut edge.
function ribbonGeo(pts, ups, sides, S, W, t, L, edgeSeg = 3) {
  const pos = [], nor = [], uv = [], g0 = [], g1 = [];
  const n = pts.length;
  const off = (i, u, sd) => { const p = pts[i]; return [p.x + ups[i].x * u + sides[i].x * sd, p.y + ups[i].y * u + sides[i].y * sd, p.z + ups[i].z * u + sides[i].z * sd]; };
  const strip = (fn, normalFn, uvv, group) => { const b = pos.length / 3;
    for (let i = 0; i < n; i++) { const [a, c] = fn(i), [na, nc] = normalFn(i); pos.push(...a, ...c); nor.push(...na, ...nc); uv.push(S[i] / L, uvv[0], S[i] / L, uvv[1]); }
    for (let i = 0; i < n - 1; i++) { const a = b + i * 2, c = a + 1, d = a + 2, e = a + 3; group.push(a, c, d, c, e, d); } };
  const U = i => [ups[i].x, ups[i].y, ups[i].z], D = i => [-ups[i].x, -ups[i].y, -ups[i].z];
  strip(i => [off(i, t / 2, -W / 2), off(i, t / 2, W / 2)], i => [U(i), U(i)], [0, 1], g0);
  strip(i => [off(i, -t / 2, W / 2), off(i, -t / 2, -W / 2)], i => [D(i), D(i)], [1, 0], g1);
  // rounded side edges: a half-round from top to bottom on each side
  for (const sg of [-1, 1]) for (let k = 0; k < edgeSeg; k++) {
    const a0 = Math.PI / 2 - k / edgeSeg * Math.PI, a1 = Math.PI / 2 - (k + 1) / edgeSeg * Math.PI;
    const pt = (i, a) => off(i, Math.sin(a) * t / 2, sg * (W / 2 + Math.cos(a) * t * .35)), nm = (i, a) => { const u = ups[i], sd = sides[i], c = Math.cos(a) * sg, s2 = Math.sin(a); return [u.x * s2 + sd.x * c, u.y * s2 + sd.y * c, u.z * s2 + sd.z * c]; };
    if (sg > 0) strip(i => [pt(i, a0), pt(i, a1)], i => [nm(i, a0), nm(i, a1)], [0, .04], g1);
    else strip(i => [pt(i, a1), pt(i, a0)], i => [nm(i, a1), nm(i, a0)], [0, .04], g1);
  }
  const b = pos.length / 3, tg = new THREE.Vector3().subVectors(pts[0], pts[1]).normalize();
  [off(0, t / 2, -W / 2), off(0, t / 2, W / 2), off(0, -t / 2, W / 2), off(0, -t / 2, -W / 2)].forEach(p => { pos.push(...p); nor.push(tg.x, tg.y, tg.z); uv.push(0, 0); });
  g1.push(b, b + 2, b + 1, b, b + 3, b + 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex([...g0, ...g1]); geo.addGroup(0, g0.length, 0); geo.addGroup(g0.length, g1.length, 1);
  return geo;
}
// A properly bevelled box: grid lines packed into the bevel so the radius is round, not faceted.
function roundedBox(w, h, d, r, bs = 5, mid = 8) {
  const S = 2 * bs + mid, g = new THREE.BoxGeometry(1, 1, 1, S, S, S), p = g.attributes.position, nrm = g.attributes.normal, half = [w / 2, h / 2, d / 2];
  const remap = (u, hf) => { const t = (u + .5) * S; if (t <= bs) return -hf + r * (t / bs); if (t >= S - bs) return hf - r * ((S - t) / bs); return -hf + r + (hf - r) * 2 * ((t - bs) / mid); };
  const v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(remap(p.getX(i), half[0]), remap(p.getY(i), half[1]), remap(p.getZ(i), half[2]));
    c.set(Math.max(-half[0] + r, Math.min(half[0] - r, v.x)), Math.max(-half[1] + r, Math.min(half[1] - r, v.y)), Math.max(-half[2] + r, Math.min(half[2] - r, v.z)));
    const dl = v.clone().sub(c); if (dl.lengthSq() > 1e-10) { dl.normalize(); v.copy(c).addScaledVector(dl, r); nrm.setXYZ(i, dl.x, dl.y, dl.z); }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
// cork blocks: edges pressed slightly darker and smoother, as moulded cork is
function corkMaterial(cork, half) {
  const m = new THREE.MeshStandardMaterial({map: cork.map, roughnessMap: cork.rough, normalMap: cork.normal, normalScale: new THREE.Vector2(1.1, 1.1), roughness: .96, envMapIntensity: .8});
  m.onBeforeCompile = sh => {
    sh.uniforms.uHalf = {value: new THREE.Vector3(...half)};
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp; uniform vec3 uHalf;\nfloat edgeK(){vec3 d=uHalf-abs(vLp);float a=d.x,b=d.y,c=d.z;float mn=min(a,min(b,c)),mx=max(a,max(b,c));float md=a+b+c-mn-mx;return 1.-smoothstep(0.,.16,md);}')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat eK=edgeK(); diffuseColor.rgb*=1.-.26*eK;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=1.-.18*eK;');
  };
  return m;
}
// a D-ring: straight bar plus a half-ellipse, as a closed tube
function dRing(steel) {
  const pts = [[0, -.2], [0, 0], [0, .2]]; for (let a = 78; a >= -78; a -= 12) { const t = a * Math.PI / 180; pts.push([.3 * Math.cos(t), .22 * Math.sin(t)]); }
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal');
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, .021, 10, true), steel); m.castShadow = true; return m;
}

/* ---------- real glass: two refractions through the sphere, sampling a cube map captured from where the orb sits ---------- */
function glassMaterial(cube) {
  return new THREE.ShaderMaterial({
    uniforms: {uCube: {value: cube}, uC: {value: new THREE.Vector3()}, uR: {value: 1}, uTint: {value: new THREE.Color(1, 1, 1)}, uKey: {value: new THREE.Vector3(0, 1, 0)}},
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform samplerCube uCube; uniform vec3 uC, uKey, uTint; uniform float uR; varying vec3 vW;
    vec3 env(vec3 d){return textureCube(uCube,d).rgb;}
    void main(){
      vec3 V=normalize(vW-cameraPosition), N=normalize(vW-uC);
      float ci=max(dot(-V,N),0.), F=.04+.96*pow(1.-ci,5.);
      vec3 r=reflect(V,N);
      vec3 d1=refract(V,N,1./1.5); float L=2.*uR*max(dot(d1,-N),0.); vec3 N2=normalize(vW+d1*L-uC);
      vec3 d2=refract(d1,-N2,1.5); if(dot(d2,d2)<.01) d2=reflect(d1,-N2);
      vec3 absorb=exp(-(1.-uTint)*L*.55);
      vec3 col=env(d2)*absorb*(1.-F)+env(r)*F*1.15;
      float k=max(dot(r,uKey),0.); col+=vec3(1.,.97,.93)*(pow(k,1400.)*18.+pow(k,90.)*.35);
      col*=1.-.3*pow(1.-ci,2.5);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
}

/* ---------- the still life ---------- */
const MAT_W = 6.1, MAT_T = .055, MAT_LF = 9.6, MAT_LR = 8.7, MAT_X0 = 3.2;
// light from a window to the left: used by the real shadows and by the glass orb's shadow and caustic
const KEY = new THREE.Vector3(-9, 7.4, 6).normalize();
class StillLife {
  constructor(scene, {blocks = 2, mat = '#8e9c8b', orb = '#f3a774'} = {}) {
    this.root = new THREE.Group(); scene.add(this.root); this.g = new THREE.Group(); this.root.add(this.g); const g = this.g;
    const cork = corkMaps(), peb = pebbleMaps();
    // floor: pale oak boards that fade into the page, focus falling off with distance
    const oak = oakMaps(), FS = 28, rep = FS / oak.size;
    [oak.map, oak.rough, oak.normal].forEach(t => { t.repeat.set(rep, rep); t.needsUpdate = true; });
    const fade = radialTex([[0, '#fff'], [.3, '#fff'], [.55, '#8a8a8a'], [.8, '#000'], [1, '#000']], 1.3); fade.colorSpace = THREE.NoColorSpace;
    const floorM = new THREE.MeshStandardMaterial({map: oak.map, roughnessMap: oak.rough, normalMap: oak.normal, normalScale: new THREE.Vector2(.5, .5), roughness: .9, alphaMap: fade, transparent: true, depthWrite: false, envMapIntensity: .9});
    floorM.onBeforeCompile = sh => {
      sh.uniforms.uFocus = {value: 22}; sh.uniforms.uSpan = {value: 14};
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDist;').replace('#include <project_vertex>', '#include <project_vertex>\nvDist = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDist; uniform float uFocus, uSpan;')
        .replace('#include <map_fragment>', 'float dofB = clamp(abs(vDist - uFocus) / uSpan, 0., 1.) * 3.2;\nvec4 sampledDiffuseColor = texture2D( map, vMapUv, dofB );\ndiffuseColor *= sampledDiffuseColor;')
        .replace('#include <normal_fragment_maps>', 'vec3 mapN = texture2D( normalMap, vNormalMapUv, dofB ).xyz * 2.0 - 1.0; mapN.xy *= normalScale * (1. - dofB / 3.2); normal = normalize( tbn * mapN );');
    };
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(FS, FS), floorM); this.floor.rotation.x = -Math.PI / 2; this.floor.position.set(-1, 0, 0); this.floor.receiveShadow = true; this.root.add(this.floor);
    // an opaque copy of the boards that only the glass sees, so the orb refracts wood, not a void
    const fT = new THREE.Mesh(new THREE.PlaneGeometry(FS * 2, FS * 2), new THREE.MeshBasicMaterial({map: oak.map, color: 0xd8d2c8}));
    fT.material.map = oak.map.clone(); fT.material.map.repeat.set(rep * 2, rep * 2); fT.material.map.needsUpdate = true; fT.rotation.x = -Math.PI / 2; fT.position.set(-1, -.002, 0); fT.renderOrder = -2; fT.onBeforeRender = rr => { fT.material.colorWrite = rr.getRenderTarget() !== null; fT.material.depthWrite = fT.material.colorWrite; }; this.root.add(fT);
    // mat: natural rubber top over a cork underside
    const mp = matPath(MAT_LF, MAT_LR, MAT_T, .62), pts = mp.P.map(([x, y]) => new THREE.Vector3(x + MAT_X0, y, 0)), ups = mp.N.map(([x, y]) => new THREE.Vector3(x, y, 0)), sides = mp.P.map(() => new THREE.Vector3(0, 0, 1));
    const geo = ribbonGeo(pts, ups, sides, mp.S, MAT_W, MAT_T, mp.L);
    const pn = peb.normal.clone(), pr = peb.rough.clone(); [pn, pr].forEach(t => { t.repeat.set(54, 18); t.needsUpdate = true; });
    this.matTop = new THREE.MeshPhysicalMaterial({color: new THREE.Color(mat), map: matTopTex(MAT_LF + MAT_LR, MAT_W), normalMap: pn, normalScale: new THREE.Vector2(.55, .55), roughnessMap: pr, roughness: .95, sheen: .35, sheenRoughness: .8, sheenColor: new THREE.Color(0xf2efe8), envMapIntensity: .75});
    const ct = k => { const t = cork[k].clone(); t.repeat.set(16, 5.5); t.needsUpdate = true; return t; };
    const matUnder = new THREE.MeshStandardMaterial({map: ct('map'), roughnessMap: ct('rough'), normalMap: ct('normal'), normalScale: new THREE.Vector2(.8, .8), roughness: 1, color: 0xf0e6d8, envMapIntensity: .7});
    this.mat = new THREE.Mesh(geo, [this.matTop, matUnder]); this.mat.castShadow = true; this.mat.receiveShadow = true; g.add(this.mat);
    this.matC = new THREE.Color(mat); this.matT = this.matC.clone();
    // cork blocks: flat, upright, stacked
    const blockGeoFlat = roundedBox(2.2, .6, 1.5, .09), blockGeoUp = roundedBox(2.2, 1.5, .6, .09);
    const uvScale = (gg, s) => { const u = gg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * s, u.getY(i) * s * .7); };
    uvScale(blockGeoFlat, 1.25); uvScale(blockGeoUp, 1.25);
    const bmF = corkMaterial(cork, [1.1, .3, .75]), bmU = corkMaterial(cork, [1.1, .75, .3]);
    const B = (geom, mtl, x, y, z, ry) => { const m = new THREE.Mesh(geom, mtl); m.castShadow = m.receiveShadow = true; const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = ry; h.add(m); g.add(h); return {h, m, y, k: 1, t: 1}; };
    this.blocks = [B(blockGeoFlat, bmF, -3.4, MAT_T + .3, -.6, 0), B(blockGeoUp, bmU, -1.5, MAT_T + .75, -1.95, -.3), B(blockGeoFlat, bmF, -3.32, MAT_T + .905, -.62, .16)];
    this.nBlocks = blocks; this.blocks.forEach((b, i) => { b.k = b.t = i < blocks ? 1 : 0; });
    // cotton strap: D-rings at one end, lies loose on the mat, drapes over the flat block and settles again
    const e = MAT_T + .02, top = MAT_T + .6 + .016;
    const sc = new THREE.CatmullRomCurve3([[-6.55, e, 2.05], [-6.05, e, 1.82], [-5.55, e, 1.42], [-5.25, e, .98], [-5.06, e + .05, .55], [-4.86, top - .3, .18], [-4.62, top - .04, -.02], [-4.42, top, -.1], [-3.4, top + .003, -.5], [-2.46, top, -.9], [-2.28, top - .06, -.98], [-2.08, top - .32, -1.06], [-1.86, e + .06, -1.16], [-1.55, e, -1.2], [-1.05, e, -1.08], [-.6, e + .004, -.8], [-.35, e, -.42]].map(p => new THREE.Vector3(...p)), false, 'centripetal');
    const n = 260, sp = sc.getSpacedPoints(n), sP = [], sU = [], sS = [], sSd = []; let acc = 0;
    for (let i = 0; i <= n; i++) { const p = sp[i], tg = sc.getTangentAt(i / n), side = new THREE.Vector3(0, 1, 0).cross(tg).normalize(), up = tg.clone().cross(side).normalize(); if (up.y < 0) up.negate();
      // a little natural twist where the strap lies free on the mat
      const tw = Math.sin(i / n * 9.5) * .1 * (p.y < .1 ? 1 : 0); up.applyAxisAngle(tg, tw); side.applyAxisAngle(tg, tw);
      if (i) acc += p.distanceTo(sp[i - 1]); sP.push(p); sU.push(up); sSd.push(side); sS.push(acc); }
    const sm = strapMaps(); sm.map.repeat.set(acc / 1.6, 1); sm.normal.repeat.set(acc / 1.6, 1);
    const strapM = new THREE.MeshStandardMaterial({map: sm.map, normalMap: sm.normal, normalScale: new THREE.Vector2(.9, .9), roughness: .93, color: 0x6d7a72, envMapIntensity: .8});
    const strap = new THREE.Mesh(ribbonGeo(sP, sU, sSd, sS, .38, .03, acc, 2), [strapM, new THREE.MeshStandardMaterial({map: sm.map, roughness: .95, color: 0x56625b})]); strap.castShadow = true; strap.receiveShadow = true; g.add(strap); this.strap = strap;
    const steel = new THREE.MeshPhysicalMaterial({color: 0xcfd3d6, metalness: 1, roughness: .28, clearcoat: .3, envMapIntensity: 1.2});
    const t0 = sc.getTangentAt(0), ang = Math.atan2(-t0.z, t0.x);
    [0, 1].forEach(k => { const ring = dRing(steel), h = new THREE.Group(); h.add(ring); ring.rotation.x = -Math.PI / 2; ring.rotation.y = k ? .14 : 0;
      h.position.set(-6.6 - k * .05 + Math.cos(ang) * -.02, e + .022 + k * .03, 2.08 + k * .02); h.rotation.y = ang + Math.PI; g.add(h); });
    // the breath orb: real glass resting on the mat, a faint apricot body colour
    this.orbP = new THREE.Vector3(1.05, 0, 2.5);
    this.orbG = new THREE.Group(); this.orbG.position.set(this.orbP.x, MAT_T + 1, this.orbP.z); g.add(this.orbG);
    this.orbC = new THREE.Color(orb); this.orbT = this.orbC.clone();
    this.cubeRT = new THREE.WebGLCubeRenderTarget(SMALL ? 128 : 256, {type: THREE.HalfFloatType, generateMipmaps: false});
    this.cubeCam = new THREE.CubeCamera(.05, 200, this.cubeRT); scene.add(this.cubeCam); this.cubeN = 0;
    this.orbM = glassMaterial(this.cubeRT.texture);
    this.orb = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), this.orbM); this.orbG.add(this.orb);
    // the glass sphere's shadow: soft, light in the middle; the caustic: a bright focused spot inside it
    this.orbSh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(26,30,24,.12)'], [.42, 'rgba(26,30,24,.3)'], [.72, 'rgba(26,30,24,.16)'], [1, 'rgba(26,30,24,0)']]), transparent: true, depthWrite: false}));
    this.orbSh.rotation.x = -Math.PI / 2; g.add(this.orbSh);
    this.caus = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(255,248,232,1)'], [.18, 'rgba(255,236,206,.55)'], [.5, 'rgba(255,220,180,.12)'], [1, 'rgba(255,220,180,0)']]), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55}));
    this.caus.rotation.x = -Math.PI / 2; g.add(this.caus);
    this.contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(14,18,14,.55)'], [.4, 'rgba(14,18,14,.18)'], [1, 'rgba(14,18,14,0)']]), transparent: true, depthWrite: false}));
    this.contact.rotation.x = -Math.PI / 2; g.add(this.contact);
    // soft ambient occlusion under the whole set
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(22, 10), new THREE.MeshBasicMaterial({map: radialTex([[0, 'rgba(30,26,20,.22)'], [.55, 'rgba(30,26,20,.08)'], [1, 'rgba(30,26,20,0)']]), transparent: true, depthWrite: false}));
    ao.rotation.x = -Math.PI / 2; ao.position.set(-1.2, .003, 0); ao.renderOrder = 1; this.root.add(ao);
    // a pale room the glass sees beyond the boards
    const bd = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 16), new THREE.MeshBasicMaterial({color: 0xcfcbc2, side: THREE.BackSide, depthWrite: false, toneMapped: false}));
    bd.onBeforeRender = rr => { bd.material.colorWrite = rr.getRenderTarget() !== null; }; bd.renderOrder = -3; scene.add(bd);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(16, 13), new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 2.65, 2.75), depthWrite: false, toneMapped: false}));
    win.position.copy(KEY).multiplyScalar(60); win.lookAt(0, 0, 0); win.onBeforeRender = rr => { win.material.colorWrite = rr.getRenderTarget() !== null; }; win.renderOrder = -2; scene.add(win);
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(.7, 13.5), new THREE.MeshBasicMaterial({color: 0x6f6a62, depthWrite: false, toneMapped: false})); bar.position.copy(win.position).multiplyScalar(.995); bar.lookAt(0, 0, 0); bar.onBeforeRender = rr => { bar.material.colorWrite = rr.getRenderTarget() !== null; }; bar.renderOrder = -1; scene.add(bar);
    // anchors for callouts
    const A = (x, y, z, parent = g) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
    this.anchor = {block: A(-4.4, MAT_T + .62, -1.2), mat: A(-1.4, MAT_T, 2.6), orb: A(.72, .62, 0, this.orbG)};
    this.s = 1; this._q = new THREE.Quaternion(); this._l = new THREE.Vector3();
  }
  set({mat, orb, blocks}) {
    if (mat) this.matT.set(mat);
    if (orb) this.orbT.set(orb);
    if (blocks !== undefined) { this.nBlocks = blocks; this.blocks.forEach((b, i) => b.t = i < blocks ? 1 : 0); }
  }
  tick(dt, T, b) {
    const k = Math.min(1, dt * 2.2);
    this.matC.lerp(this.matT, k); this.matTop.color.copy(this.matC);
    this.orbC.lerp(this.orbT, k); this.orbM.uniforms.uTint.value.setRGB(1, 1, 1).lerp(this.orbC, .5); this.caus.material.color.setRGB(1, 1, 1).lerp(this.orbC, .35);
    // blocks ease in and out, like a breath: lower in from above, then settle
    this.blocks.forEach(bl => { bl.k += (bl.t - bl.k) * Math.min(1, dt * (reduce ? 60 : 2.6)); const v = bl.k, e = v * v * (3 - 2 * v); bl.h.visible = v > .01; bl.h.position.y = bl.y + (1 - e) * 1.6; bl.h.scale.setScalar(.6 + .4 * e); });
    // breath: 0 empty, 1 full. The orb swells on the in-breath and settles on the out-breath, resting on the mat.
    const lv = audio().playing ? (audio().level || 0) : 0, v = b.v;
    const s = .82 + v * .22 + lv * .02; this.s += (s - this.s) * Math.min(1, dt * 10);
    const R = this.s; this.orb.scale.setScalar(R); this.orbG.position.y = MAT_T + R;
    // light direction in the set's own frame (the set turns, the window does not)
    this.g.getWorldQuaternion(this._q); this._l.copy(KEY).applyQuaternion(this._q.invert());
    const lx = -this._l.x, lz = -this._l.z, hl = Math.hypot(lx, lz) || 1, dx = lx / hl, dz = lz / hl, cot = hl / this._l.y, ry = Math.atan2(-dz, dx);
    const ox = this.orbP.x, oz = this.orbP.z, y0 = MAT_T + .003;
    this.orbSh.position.set(ox + dx * R * cot * .95, y0, oz + dz * R * cot * .95); this.orbSh.rotation.z = ry; this.orbSh.scale.set(R * 2.1 * (1 + cot * .55), R * 2.05, 1);
    this.caus.position.set(ox + dx * R * cot * 1.05, y0 + .001, oz + dz * R * cot * 1.05); this.caus.rotation.z = ry; this.caus.scale.set(R * 1.15 * (1 + cot * .4), R * .8, 1);
    this.caus.material.opacity = .34 + v * .22 + lv * .1;
    this.contact.position.set(ox, y0 + .002, oz); this.contact.scale.setScalar(R * .9);
    this.orbG.getWorldPosition(this.orbM.uniforms.uC.value); this.orbM.uniforms.uR.value = R * this.root.scale.x; this.orbM.uniforms.uKey.value.copy(KEY);
  }
  // refresh what the glass sees: every few frames, without the orb itself
  cube(r, scene, every) {
    if (this.cubeN++ % every) return;
    this.orb.visible = false; this.cubeCam.position.copy(this.orbM.uniforms.uC.value); const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this.cubeCam.update(r, scene); r.shadowMap.autoUpdate = au; this.orb.visible = true;
  }
}
function lights(s) {
  s.add(new THREE.HemisphereLight(0xf3f1ec, 0xb9ad9c, .22));
  const key = new THREE.DirectionalLight(0xfff3e6, 2.7); key.position.copy(KEY).multiplyScalar(16); key.castShadow = true;
  const ms = SMALL ? 1024 : 2048; key.shadow.mapSize.set(ms, ms);
  Object.assign(key.shadow.camera, {left: -12, right: 12, top: 10, bottom: -10, near: 1, far: 50}); key.shadow.bias = -.0003; key.shadow.normalBias = .025; key.shadow.radius = SMALL ? 5 : 7; s.add(key);
  const fill = new THREE.DirectionalLight(0xe6edf7, .35); fill.position.set(10, 6, 8); s.add(fill);
}
function controls(canvas) {
  const st = {v: 0, rot: 0, tilt: 0, down: false, lx: 0, ly: 0};
  canvas.addEventListener('pointerdown', e => { st.down = true; st.lx = e.clientX; st.ly = e.clientY; canvas.classList.add('grabbing'); });
  const up = () => { if (!st.down) return; st.down = false; canvas.classList.remove('grabbing'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('pointermove', e => { if (!st.down) return; const dx = e.clientX - st.lx, dy = e.clientY - st.ly; st.lx = e.clientX; st.ly = e.clientY; st.v = dx * .006; st.rot += st.v; st.tilt = Math.max(-.12, Math.min(.16, st.tilt + dy * .0025)); });
  canvas.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { st.v = -.05; e.preventDefault(); } if (e.key === 'ArrowRight') { st.v = .05; e.preventDefault(); } });
  st.step = dt => { if (!st.down) { st.rot += st.v; st.v *= Math.pow(.04, dt); st.tilt *= Math.pow(.25, dt); } };
  return st;
}

/* ---------- hero: a 45 mm look from a little above table height ---------- */
lazy(document.getElementById('hero3d'), () => {
  const canvas = document.getElementById('hero3d'), {r, s, c, look} = stage(canvas, {fov: 27, wideFov: 34, cam: [9.6, 9.4, 19.6], look: [-1.2, .5, 0], exposure: 1.12});
  lights(s);
  const set = new StillLife(s, {blocks: 2, mat: '#8e9c8b', orb: '#f3a774'});
  const ctl = controls(canvas), pin = tags(canvas.parentElement, c, set.anchor), base = c.position.clone();
  window.__leHero = {set, ctl};
  loop(canvas, (dt, T) => {
    ctl.step(dt); set.root.rotation.y = -.18 + ctl.rot + (reduce ? 0 : Math.sin(T * .16) * .06); set.root.rotation.x = ctl.tilt * .5;
    set.tick(dt, T, breath('hero')); set.cube(r, s, SMALL ? 10 : 3);
    c.position.set(base.x + mouse.x * 1.1, base.y - mouse.y * .6, base.z); c.lookAt(look); r.render(s, c); pin();
  });
});

/* ---------- build your practice ---------- */
lazy(document.getElementById('cfg3d'), () => {
  const canvas = document.getElementById('cfg3d'), {r, s, c, look} = stage(canvas, {fov: 28, wideFov: 35, cam: [4.6, 14.5, 17.5], look: [-1.2, .5, .2], exposure: 1.12});
  lights(s);
  const d = window.__leCfg || {}; const set = new StillLife(s, d);
  const ctl = controls(canvas), base = c.position.clone(), ring = document.getElementById('ringAnchor'), v = new THREE.Vector3();
  addEventListener('le:cfg', e => set.set(e.detail));
  window.__leCfgSet = set;
  loop(canvas, (dt, T) => {
    ctl.step(dt); set.root.rotation.y = -.05 + ctl.rot + (reduce ? 0 : Math.sin(T * .14) * .05); set.root.rotation.x = ctl.tilt * .5;
    set.tick(dt, T, breath('cfg')); set.cube(r, s, SMALL ? 10 : 3);
    c.position.set(base.x + mouse.x * .5, base.y - mouse.y * .4, base.z); c.lookAt(look); r.render(s, c);
    if (ring) { set.orbG.getWorldPosition(v); v.project(c); ring.style.setProperty('--ox', ((v.x * .5 + .5) * 100).toFixed(2) + '%'); ring.style.setProperty('--oy', ((-v.y * .5 + .5) * 100).toFixed(2) + '%'); }
  });
});

/* ---------- dusk: a moonlit sea. Ray-marched horizon, multi-octave swell, fresnel, a glitter path; the breath lifts the
   moonlight on the in-breath and sends real ripples across the water on the out-breath ---------- */
const FRAG = `
precision highp float; varying vec2 vUv; uniform float uT, uIn, uOut, uPulse, uL, uHz; uniform vec2 uR, uMoon;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(1.7,9.2);a*=.5;}return v;}
const float F=1.55;
vec3 mdir(){return normalize(vec3(uMoon.x,uMoon.y-uHz,F));}
float breathe(){return clamp(uIn+uPulse*.15,0.,1.3);}
vec3 sky(vec3 d){
  float el=max(d.y,0.);
  vec3 c=mix(vec3(.016,.024,.032),vec3(.0022,.0042,.0085),smoothstep(0.,.42,el));
  c+=vec3(.026,.024,.024)*exp(-el*30.);                       // haze sitting on the horizon
  float a=max(dot(d,mdir()),0.);
  c+=vec3(.62,.6,.55)*(pow(a,1400.)*.35+pow(a,160.)*.035+pow(a,14.)*.008)*(1.+breathe()*.8+uL*.4); // moon halo, inner and outer
  return c;
}
float swell(vec2 p,float dist){
  float t=uT, h=0.;
  h+=sin(dot(p,vec2(.30,.95))*1.1+t*1.05)*.30;
  h+=sin(dot(p,vec2(-.62,.78))*1.9+t*1.45)*.17;
  h+=sin(dot(p,vec2(.86,.5))*3.3+t*2.05)*.09;
  float att=exp(-dist*.045);
  h+=(fbm(p*vec2(1.2,2.)+vec2(t*.22,t*.4))-.5)*.5*att;
  h+=(fbm(p*vec2(4.,6.)-vec2(t*.5,t*.9))-.5)*.16*att*att;
  // breath ripples: rings spreading from a point in the glitter path on the out-breath, a gentle swell on the in-breath
  vec3 m=mdir(); vec2 c=vec2(m.x/m.z*14.,14.); float r=length((p-c)*vec2(1.,1.));
  for(int i=0;i<3;i++){float fi=float(i); float R=uOut*13.-fi*2.6; if(R>0.){float env=exp(-pow((r-R)*.9,2.))*(1.-smoothstep(4.,13.,R))*(1.-fi*.25); h+=sin((r-R)*5.)*env*.22;}}
  h+=sin(r*2.2-uIn*6.)*exp(-r*.25)*uIn*(1.-uOut)*.07;
  return h;
}
void main(){
  float asp=uR.x/uR.y; vec2 p=(vUv-.5)*vec2(asp,1.); float px=1./uR.y;
  vec3 d=normalize(vec3(p.x,p.y-uHz,F)); vec3 col; vec3 md=mdir();
  if(d.y>0.0005){
    col=sky(d);
    // stars: sparse, fainter near the horizon and the moon
    vec2 g=p*vec2(140.); vec2 gi=floor(g); float s=h21(gi); vec2 sp=vec2(h21(gi+3.1),h21(gi+7.7));
    float star=step(.985,s)*smoothstep(1.4,0.,length(fract(g)-sp)*28.)*(s-.985)*60.;
    col+=vec3(.85,.88,.95)*star*smoothstep(0.,.18,d.y)*smoothstep(.0,.25,length(p-uMoon))*(.75+.25*sin(uT*1.7+s*90.));
    // the moon: limb darkening, faint maria, a crisp but antialiased edge
    float R=.036; vec2 q=(p-uMoon)/R; float rr=length(q);
    if(rr<1.2){
      float z=sqrt(max(0.,1.-rr*rr)); float limb=.38+.62*pow(z,.45);
      vec2 sq=q/(.6+.4*z);
      float mar=fbm(sq*2.2+vec2(3.1,1.7)); float alb=1.-.28*smoothstep(.48,.68,mar)-.07*fbm(sq*9.)+.05*smoothstep(.75,.9,fbm(sq*5.+7.));
      vec3 mc=vec3(1.,.955,.88)*alb*limb*.95*(1.+breathe()*.12);
      col=mix(col,mc,smoothstep(1.,1.-px*1.6/R,rr));
    }
  } else {
    float camH=1.6; float t=camH/max(-d.y,.0006); vec2 P=d.xz*t;
    float e=.04*(1.+t*.02);
    float h0=swell(P,t), hx=swell(P+vec2(e,0.),t), hz=swell(P+vec2(0.,e),t);
    vec3 n=normalize(vec3(-(hx-h0)/e*.55,1.,-(hz-h0)/e*.55));
    vec3 rd=reflect(d,n); rd.y=abs(rd.y);
    float fres=.02+.98*pow(1.-max(dot(-d,n),0.),5.);
    vec3 water=vec3(.0012,.0035,.005);
    col=mix(water,sky(rd),fres);
    // glitter: the moon seen in each facet, so the path breaks up naturally
    float a=max(dot(rd,md),0.);
    float glit=pow(a,2400.)*22.+pow(a,320.)*.7+pow(a,48.)*.012;
    col+=vec3(1.,.93,.8)*glit*(.8+breathe()*.6+uL*.9)*(.35+fres);
    // haze toward the horizon
    col=mix(col,vec3(.014,.02,.026),1.-exp(-t*.012));
  }
  col*=1.-.42*smoothstep(.45,1.25,length(p*vec2(.72,1.)));
  col+=(h21(vUv*uR+fract(uT*7.))-.5)*.0016;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.4545)),1.);
}`;
lazy(document.getElementById('dusk3d'), () => {
  const canvas = document.getElementById('dusk3d');
  const r = new THREE.WebGLRenderer({canvas, antialias: false, alpha: false}); r.setPixelRatio(Math.min(devicePixelRatio, SMALL ? 1 : 1.5));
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
