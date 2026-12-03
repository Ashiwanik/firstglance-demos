/* Pop Atelier: the playful layer. Intro inflate-and-pop, confetti, a cursor balloon on a string,
   a scroll balloon that rises with the page, helium balloons you can pop, bobbing footer letters, tab touches. */
(function () {
  "use strict";
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var COLS = ['#ff2e88', '#9b5cff', '#7ee0b5', '#ffd84a', '#ff9a62', '#2346ff'];
  var D = document, root = D.documentElement;
  var BAL = '<path d="M50 4C24 4 8 26 8 50c0 27 21 49 37 55l-3 6c-1 2 0 3 2 3h12c2 0 3-1 2-3l-3-6c16-6 37-28 37-55C92 26 76 4 50 4z" fill="currentColor"/><path d="M50 4C24 4 8 26 8 50c0 27 21 49 37 55l-3 6c-1 2 0 3 2 3h12c2 0 3-1 2-3l-3-6c16-6 37-28 37-55C92 26 76 4 50 4z" fill="url(#paShade)"/><ellipse cx="31" cy="30" rx="8" ry="15" fill="#fff" opacity=".6" transform="rotate(-28 31 30)"/><ellipse cx="44" cy="17" rx="3" ry="2.4" fill="#fff" opacity=".8"/>';
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="paShade" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs></svg>';
  D.body.insertAdjacentHTML('afterbegin', DEFS);
  var svg = function (cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 100 126" aria-hidden="true">' + BAL + '</svg>'; };

  /* confetti on a fixed overlay */
  var cv = D.createElement('canvas'); cv.id = 'paConf'; D.body.appendChild(cv);
  var cx = cv.getContext('2d'), P = [], running = false, dpr = Math.min(2, devicePixelRatio || 1);
  function size() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; } size(); addEventListener('resize', size);
  function burst(x, y, n, spread, cols) {
    if (window.agPop) window.agPop(n >= 40);
    if (window.agPop) window.agPop(n >= 40);
    if (window.agPop) window.agPop(n >= 40);
    if (window.agPop) window.agPop(n >= 40);
    if (window.agPop) window.agPop(n >= 40);
    if (reduce) return; cols = cols || COLS;
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (2 + Math.random() * 7) * (spread || 1); P.push({x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3.5, r: Math.random() * 6.283, vr: (Math.random() - .5) * .4, w: 5 + Math.random() * 6, h: 3 + Math.random() * 3, c: cols[i % cols.length], l: 1, k: Math.random() < .25}); }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i]; p.vy += .26; p.vx *= .984; p.vy *= .984; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.l -= .008;
      if (p.l <= 0 || p.y > innerHeight + 30) { P.splice(i, 1); continue; }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.globalAlpha = Math.min(1, p.l * 2); cx.fillStyle = p.c;
      if (p.k) { cx.beginPath(); cx.arc(0, 0, p.h * .8, 0, 6.283); cx.fill(); } else { cx.scale(1, Math.cos(p.r * 3)); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      cx.restore();
    }
    if (P.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  window.paBurst = burst;
  var buzz = function () { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };

  /* 1. intro: a balloon inflates, wobbles, pops into confetti (once per visit) */
  var seen = false; try { seen = !!sessionStorage.getItem('paIntro'); sessionStorage.setItem('paIntro', '1'); } catch (e) {}
  var intro = D.getElementById('paIntro');
  if (intro) {
    if (reduce || seen) { intro.remove(); root.classList.remove('pa-intro'); }
    else {
      var done = function () {
        if (intro.dataset.d) return; intro.dataset.d = 1;
        var b = intro.querySelector('svg').getBoundingClientRect(); intro.classList.add('pop'); buzz();
        burst(b.left + b.width / 2, b.top + b.height * .4, 150, 1.5);
        setTimeout(function () { intro.classList.add('out'); root.classList.remove('pa-intro'); }, 160);
        setTimeout(function () { intro.remove(); }, 900);
      };
      intro.addEventListener('click', done); setTimeout(done, 1700);
    }
  }

  /* 2. cursor balloon on a string (mouse only) */
  if (fine && !reduce) {
    var cb = D.createElement('div'); cb.id = 'paCur'; cb.innerHTML = svg(); D.body.appendChild(cb);
    var sc = D.createElement('canvas'); sc.id = 'paStr'; D.body.appendChild(sc); var sx = sc.getContext('2d');
    var ssize = function () { sc.width = innerWidth * dpr; sc.height = innerHeight * dpr; }; ssize(); addEventListener('resize', ssize);
    var mx = -200, my = -200, bx = -200, by = -260, vx = 0, vy = 0, hide = true, popped = 0, fr = 0, dark = false, moved = false;
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; if (!moved) { bx = mx + 10; by = my - 50; moved = true; }
      var t = e.target; hide = !!(t.closest && t.closest('canvas,input,textarea,select,video,iframe,a,button,label,.btn,[role=button]'));
    }, {passive: true});
    D.addEventListener('mouseleave', function () { hide = true; });
    addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || hide || popped) return;
      popped = 1; cb.classList.add('p'); buzz(); burst(bx, by, 40, .8, dark ? ['#ff3d8b', '#ffd84a', '#fff'] : COLS);
      setTimeout(function () { popped = 0; cb.classList.remove('p'); bx = mx + 10; by = my + 10; }, 900);
    });
    (function loop() {
      var tx = mx + 12, ty = my - 52;
      vx += (tx - bx) * .045; vy += (ty - by) * .045 - .05; vx *= .84; vy *= .84; bx += vx; by += vy;
      if (++fr % 12 === 0 && moved) { var el = D.elementFromPoint(mx, my); dark = !!(el && el.closest && el.closest('.night,.build,.film,footer,.mbar')); cb.classList.toggle('dk', dark); }
      var show = moved && !hide && !popped;
      cb.style.opacity = show ? 1 : 0; sc.style.opacity = show ? 1 : 0;
      cb.style.transform = 'translate(' + (bx - 11) + 'px,' + (by - 15) + 'px) rotate(' + (-vx * 2.4).toFixed(2) + 'deg)';
      sx.setTransform(dpr, 0, 0, dpr, 0, 0); sx.clearRect(0, 0, innerWidth, innerHeight);
      if (show) { sx.strokeStyle = dark ? 'rgba(255,255,255,.55)' : 'rgba(16,18,43,.45)'; sx.lineWidth = 1; sx.beginPath(); sx.moveTo(bx - vx * .3, by + 13); sx.quadraticCurveTo((bx + mx) / 2 - vx * 2 + 6, (by + my) / 2 + 8, mx, my); sx.stroke(); }
      requestAnimationFrame(loop);
    })();
  }

  /* 3. scroll balloon: rises up a string on the right as you read; tap to float back to the top */
  var rise = D.createElement('button'); rise.type = 'button'; rise.id = 'paRise'; rise.setAttribute('aria-label', 'Back to top');
  rise.innerHTML = '<i></i>' + svg(); D.body.appendChild(rise);
  var rs = function () {
    var max = root.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
    rise.style.setProperty('--p', p.toFixed(4)); rise.classList.toggle('on', scrollY > 500); rise.classList.toggle('top', p > .985);
  };
  addEventListener('scroll', rs, {passive: true}); addEventListener('resize', rs); rs();
  rise.addEventListener('click', function () { var b = rise.querySelector('svg').getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 2, 30, .6); scrollTo({top: 0, behavior: reduce ? 'auto' : 'smooth'}); });

  /* 4. helium balloons drifting up behind the final call to action: tap to pop */
  var end = D.querySelector('.end');
  if (end) {
    var sky = D.createElement('div'); sky.className = 'pa-sky'; sky.setAttribute('aria-hidden', 'true'); end.prepend(sky);
    var kinds = ['b', 'w', 'b', 'c', 'w', 'b', 'c'];
    kinds.forEach(function (k, i) {
      var b = D.createElement('span'); b.className = 'hb ' + k;
      b.style.cssText = '--x:' + (6 + i * 13.5 + (i % 2 ? 3 : -2)) + '%;--s:' + (.65 + ((i * 37) % 10) / 22).toFixed(2) + ';--d:' + (15 + (i * 7) % 9) + 's;--dl:-' + ((i * 5.3) % 14).toFixed(1) + 's';
      b.innerHTML = svg() + '<i></i>';
      b.addEventListener('pointerdown', function (e) {
        e.preventDefault(); if (b.classList.contains('p')) return; var r = b.querySelector('svg').getBoundingClientRect();
        b.classList.add('p'); buzz(); burst(r.left + r.width / 2, r.top + r.height / 2, 50, 1, k === 'b' ? ['#9b5cff', '#c4a5ff', '#fff'] : k === 'w' ? ['#ff2e88', '#fff', '#7ee0b5'] : ['#ffd84a', '#ff9a62', '#fff']);
        setTimeout(function () { b.classList.remove('p'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; b.style.setProperty('--dl', '0s'); }, 700);
      });
      sky.appendChild(b);
    });
  }

  /* 5. footer wordmark letters bob like balloons on a breeze */
  var big = D.querySelector('footer .big');
  if (big) {
    (function wrap(n) { [].slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 3) { var f = D.createDocumentFragment(); c.textContent.split('').forEach(function (ch) { var s = D.createElement('span'); s.className = 'lt'; s.textContent = ch; if (ch === ' ') s.style.whiteSpace = 'pre'; f.appendChild(s); }); n.replaceChild(f, c); } else if (c.nodeType === 1) wrap(c); }); })(big);
    [].slice.call(big.querySelectorAll('.lt')).forEach(function (s, i) { s.style.setProperty('--i', i); s.addEventListener('pointerenter', function () { s.classList.remove('up'); void s.offsetWidth; s.classList.add('up'); }); });
  }

  /* 6. pops in the hero bounce the counter and buzz phones */
  addEventListener('pop3d:pop', function () { buzz(); var c = D.getElementById('pops'); if (c) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } });

  /* 7. tab touches */
  var title = D.title;
  D.addEventListener('visibilitychange', function () { D.title = D.hidden ? '🎈 Still inflated. Come back?' : title; });
})();
