/* BEERLOG — интро: бочка, кран, пиво заливает экран, пена «расходится шторами». canvas 2D, без зависимостей.
   Все кадры — чистая функция времени T (воспроизводимо): window.__introT = секунды замораживает кадр (для тестов),
   window.__introRender(t) рисует кадр. BeerIntro.revealed — промис «заставка раскрылась» (на него ждёт app.js).
   ?intro=0 — выкл, ?intro=1 — принудительно полный показ; повторный заход в сессии — короткий (0.6 с). */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var mode = root.getAttribute('data-intro') || 'full';
  var el = doc.getElementById('intro');
  var resolveRev, revealed = new Promise(function (r) { resolveRev = r; });
  window.BeerIntro = { revealed: revealed, skip: function () { } };
  if (!el || mode === 'off') { if (el && el.parentNode) el.parentNode.removeChild(el); root.classList.remove('intro-on'); resolveRev(); return; }

  var cv = doc.getElementById('iCv'), ctx = cv.getContext('2d');
  var shake = doc.getElementById('iShake'), handle = doc.getElementById('iHandle'), noz = doc.getElementById('iNoz');
  var glow = doc.getElementById('iGlow'), skipBtn = doc.getElementById('iSkip');
  var done = false, revealedDone = false;
  function reveal() { if (!revealedDone) { revealedDone = true; resolveRev(); } }
  function unlock() {
    root.classList.remove('intro-on');
    window.removeEventListener('wheel', stop, { passive: false });
    window.removeEventListener('touchmove', stop, { passive: false });
    window.removeEventListener('keydown', onKey, true);
  }
  function finish(fast) {
    if (done) return; done = true;
    reveal(); unlock();
    el.classList.add(fast ? 'out' : 'gone');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, fast ? 320 : 0);
  }
  window.BeerIntro.skip = function () { finish(true); };

  /* ---- короткий режим ---- */
  if (mode === 'short') {
    reveal(); root.classList.remove('intro-on');
    requestAnimationFrame(function () { el.classList.add('out', 'slow'); });
    setTimeout(function () { finish(true); }, 700);
    return;
  }

  /* ---- блокировка прокрутки (без overflow:hidden — вёрстка не прыгает) ---- */
  function stop(e) { if (!done && e.cancelable) e.preventDefault(); }
  var KEYS = { 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 38: 1, 40: 1 };
  function onKey(e) {
    if (done) return;
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); finish(true); return; }
    if (KEYS[e.keyCode] && e.target === doc.body) e.preventDefault();
  }
  var frozen = typeof window.__introT === 'number';
  if (!frozen) {
    window.addEventListener('wheel', stop, { passive: false });
    window.addEventListener('touchmove', stop, { passive: false });
    window.addEventListener('keydown', onKey, true);
    el.addEventListener('click', function () { finish(true); });
  }
  var LBL = { ru: ['Пропустить', 'Наливаем…'], es: ['Saltar', 'Sirviendo…'], en: ['Skip', 'Pouring…'], uk: ['Пропустити', 'Наливаємо…'] }, lg = 'ru';
  try { var sl = localStorage.getItem('beerlog-lang') || (navigator.language || 'ru').slice(0, 2); if (LBL[sl]) lg = sl; } catch (e) { }
  skipBtn.textContent = LBL[lg][0]; skipBtn.setAttribute('lang', lg);

  /* ---- время ---- */
  var T_POUR = .9, T_FULL = 2.1, T_SPLIT = 2.3, T_END = 3.2, T_HOLD = 3.6;
  var W = 0, H = 0, dpr = 1, nx = 0, ny = 0;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = el.clientWidth || window.innerWidth; H = el.clientHeight || window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var sm = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var hs = function (i, s) { var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  var easeIO = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var backOut = function (t) { var c = 1.8; t = clamp(t, 0, 1) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
  var CR = '#FFF4DC', AM = '#E39A3B', GO = '#FFD27A';

  var S = {}; /* кадровое состояние */
  function ySurf(x) {
    var d = (x - nx) / 70;
    return S.base + S.amp * (Math.sin(x * .011 + S.T * 5) + .6 * Math.sin(x * .027 - S.T * 7.3)) - S.bump * Math.exp(-d * d) * Math.sin(S.T * 19);
  }
  function scene(T) {
    var i, x, y, a;
    /* угольки и пыль — только пока экран пуст */
    if (T < 2.25) {
      for (i = 0; i < 38; i++) {
        var sp = 18 + hs(i, 3) * 50, yy = H - ((T * sp + hs(i, 2) * H * 1.2) % (H * 1.1));
        var xx = hs(i, 1) * W + Math.sin(T * 1.3 + i) * 14;
        a = (.25 + .6 * hs(i, 4)) * (.6 + .4 * Math.sin(T * 5 + i * 2));
        ctx.globalAlpha = a * clamp(1 - (T - 1.6) / .6, 0, 1);
        ctx.fillStyle = i % 3 ? GO : AM;
        ctx.beginPath(); ctx.arc(xx, yy, .8 + hs(i, 5) * 2, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (T > T_POUR) {
      var x0 = -400, x1 = W + 400, st = 14, top = S.base - S.F;
      /* пиво */
      ctx.beginPath(); ctx.moveTo(x0, H + 20);
      for (x = x0; x <= x1; x += st) ctx.lineTo(x, ySurf(x));
      ctx.lineTo(x1, H + 20); ctx.closePath();
      var g = ctx.createLinearGradient(0, S.base - 10, 0, H);
      g.addColorStop(0, '#FFC95E'); g.addColorStop(.14, '#F5A83F'); g.addColorStop(.5, '#E39A3B'); g.addColorStop(1, '#8A4410');
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      for (i = 0; i < 6; i++) { /* световые полосы стекла */
        x = W * (i + .5) / 6 + Math.sin(T * .8 + i * 1.7) * 40;
        ctx.fillStyle = 'rgba(255,225,160,' + (.05 + .03 * Math.sin(T * 2 + i)) + ')';
        ctx.fillRect(x - 12 - 10 * hs(i, 6), S.base - 20, 24 + 20 * hs(i, 6), H);
      }
      var vg = ctx.createLinearGradient(0, 0, W, 0);
      vg.addColorStop(0, 'rgba(40,14,0,.38)'); vg.addColorStop(.25, 'rgba(40,14,0,0)'); vg.addColorStop(.75, 'rgba(40,14,0,0)'); vg.addColorStop(1, 'rgba(40,14,0,.38)');
      ctx.fillStyle = vg; ctx.fillRect(0, S.base - 20, W, H);
      /* пузырьки */
      var Ly = H + 40;
      for (i = 0; i < 44; i++) {
        var bx = hs(i, 7) * W + Math.sin(T * 2 + i) * 7, by = H + 20 - ((T * (70 + hs(i, 8) * 170) + hs(i, 9) * Ly) % Ly), br = 1.5 + hs(i, 10) * 5.5;
        if (by < ySurf(bx) + 10) continue;
        ctx.fillStyle = 'rgba(255,236,190,.14)'; ctx.strokeStyle = 'rgba(255,244,220,.6)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.2832); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(bx - br * .45, by - br * .5, Math.max(1, br * .3), Math.max(1, br * .3));
      }
      ctx.restore();
      /* пена */
      if (S.F > 1) {
        var F = S.F;
        ctx.beginPath(); ctx.moveTo(x0, ySurf(x0) + 8);
        for (x = x0; x <= x1; x += st) ctx.lineTo(x, ySurf(x) - F * (.62 + .1 * Math.sin(x * .02 + T * 2)));
        for (x = x1; x >= x0; x -= st) ctx.lineTo(x, ySurf(x) + 10);
        ctx.closePath();
        var fg = ctx.createLinearGradient(0, S.base - F, 0, S.base + 12);
        fg.addColorStop(0, CR); fg.addColorStop(.7, '#FCE9BF'); fg.addColorStop(1, '#F2C77E');
        ctx.fillStyle = fg; ctx.fill();
        var rr = clamp(F * .17, 5, 44), step = Math.max(10, rr * 1.15);
        for (var row = 0; row < 2; row++) {
          for (x = x0 + (row ? step / 2 : 0), i = 0; x < x1; x += step, i++) {
            var hh = hs(i + row * 99, 11), r = rr * (.65 + .6 * hh) * (row ? .9 : 1);
            var cy = ySurf(x) - F * (row ? .42 : .66) - r * .1 + Math.sin(T * 3 + i) * 1.5;
            ctx.fillStyle = row ? '#FFEFD0' : CR; ctx.strokeStyle = 'rgba(222,168,92,.45)'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(x, cy, r, 0, 6.2832); ctx.fill(); ctx.stroke();
          }
        }
      }
      /* струя */
      if (S.sw > .5 && S.sy1 > ny) {
        var len = S.sy1 - ny, N = 14, j, w0 = S.sw * .78, w1 = S.sw * 1.1;
        var sg = ctx.createLinearGradient(nx - S.sw, 0, nx + S.sw, 0);
        sg.addColorStop(0, '#B8691C'); sg.addColorStop(.35, GO); sg.addColorStop(.6, '#F5B04A'); sg.addColorStop(1, '#A85D18');
        ctx.beginPath();
        for (j = 0; j <= N; j++) { y = ny + len * j / N; ctx.lineTo(nx - (w0 + (w1 - w0) * j / N) / 2 + Math.sin(y * .06 - T * 40) * 1.3, y); }
        for (j = N; j >= 0; j--) { y = ny + len * j / N; ctx.lineTo(nx + (w0 + (w1 - w0) * j / N) / 2 + Math.sin(y * .06 - T * 40) * 1.3, y); }
        ctx.closePath(); ctx.fillStyle = sg; ctx.fill();
        ctx.fillStyle = 'rgba(255,248,225,.55)'; ctx.fillRect(nx - S.sw * .12 - 1, ny, Math.max(1.5, S.sw * .16), len);
        /* брызги */
        for (j = 0; j < 16; j++) {
          var ph = (T * 2.4 + j / 16) % 1, ang = (hs(j, 12) - .5) * 2, vx = ang * (80 + 160 * hs(j, 13)), vy = 120 + 220 * hs(j, 14);
          var dx = nx + vx * ph, dy = S.sy1 - vy * ph + 520 * ph * ph, dr = (1 + 3.2 * hs(j, 15)) * (1 - ph * .55);
          ctx.globalAlpha = 1 - ph * .8; ctx.fillStyle = j % 3 ? GO : CR;
          ctx.beginPath(); ctx.arc(dx, dy, dr, 0, 6.2832); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
    /* подпись и «процент загрузки» */
    var ta = sm((T - 1.8) / .25);
    if (ta > 0) {
      var fs = Math.min(W * .2, H * .2), sc = .9 + .1 * ta;
      ctx.save(); ctx.translate(W / 2, H * .5); ctx.scale(sc, sc); ctx.globalAlpha = ta;
      ctx.font = '700 ' + fs + 'px Oswald,Impact,"Arial Narrow",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if ('letterSpacing' in ctx) ctx.letterSpacing = (fs * .04) + 'px';
      ctx.shadowColor = 'rgba(70,25,0,.6)'; ctx.shadowBlur = fs * .18; ctx.shadowOffsetY = fs * .04;
      ctx.fillStyle = CR; ctx.fillText('BEERLOG', 0, 0);
      ctx.restore();
    }
    var ca = sm((T - 1.15) / .25) * (1 - sm((T - 2.0) / .25));
    if (ca > 0) {
      var p = clamp((T - T_POUR) / (T_FULL - T_POUR), 0, 1), pc = T >= T_FULL ? 100 : Math.min(99, Math.round(p * 100));
      ctx.save(); ctx.globalAlpha = ca; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var f2 = clamp(H * .03, 13, 24);
      ctx.font = '600 ' + f2 + 'px Oswald,Impact,sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = (f2 * .28) + 'px';
      ctx.fillStyle = T > 1.3 ? 'rgba(42,18,5,.92)' : 'rgba(243,234,223,.75)';
      ctx.fillText(LBL[lg][1].toUpperCase() + '  ' + pc + '%', W / 2, Math.min(H * .5 + Math.min(W * .2, H * .2) * .75, H - 90));
      ctx.restore();
    }
  }

  var cache = {};
  function frame(T) {
    var cx = W / 2, i, y;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    /* бочка */
    var pr = clamp((T - .35) / .5, 0, 1), sh = (.2 + 2.2 * pr) * (T < 2 ? 1 : 0);
    var sx = Math.sin(T * 61) * sh, sy = Math.cos(T * 53) * sh * .6;
    shake.style.transform = 'translate(' + sx.toFixed(2) + 'px,' + sy.toFixed(2) + 'px) rotate(' + (Math.sin(T * 47) * sh * .12).toFixed(3) + 'deg)';
    handle.style.transform = 'rotate(' + (-82 + 82 * backOut((T - .55) / .32)).toFixed(1) + 'deg)';
    shake.style.visibility = T > 2.12 ? 'hidden' : '';
    glow.style.opacity = (.55 + .25 * Math.sin(T * 3) + (T > 2 ? 0 : 0)) * (T > 1.9 ? clamp(1 - (T - 1.9) / .25, 0, 1) : 1);
    if (T < 2.12) { var r = noz.getBoundingClientRect(), rr = el.getBoundingClientRect(); nx = r.left - rr.left + r.width / 2; ny = r.top - rr.top + r.height / 2; }
    el.style.background = T > 2.12 ? 'transparent' : '';
    /* жидкость */
    var p = clamp((T - T_POUR) / (T_FULL - T_POUR), 0, 1), pop = sm((T - T_FULL) / .2) * (1 - sm((T - T_SPLIT) / .12));
    S.T = T; S.base = H * (1 - .78 * Math.pow(p, 1.6));
    S.F = H * .26 * Math.pow(clamp((T - 1.15) / .95, 0, 1), .85) + H * .05 * sm((T - 2.0) / .3);
    S.amp = H * .011 * (1 + pop * 2.2) + 2; S.bump = 0;
    var on = sm((T - .88) / .15);
    S.sw = clamp(W * .018, 9, 22) * on * (T > T_FULL ? clamp(1 - (T - T_FULL) / .12, 0, 1) : 1);
    if (T > T_POUR && S.base > ny) { S.bump = S.sw * .5 * Math.min(1, (S.base - ny) / 80 + .3); S.sy1 = ySurf(nx) - S.F * .15; } else S.sy1 = S.base > ny ? H : 0;
    if (T <= T_POUR) S.sy1 = H;
    /* раскрытие */
    if (T < T_SPLIT) { scene(T); }
    else {
      var sp = clamp((T - T_SPLIT) / (T_END - T_SPLIT), 0, 1), g = easeIO(sp) * (cx + 270), k = Math.min(1, sp * 3.5);
      /* золотой свет и сама «вывеска» под шторами */
      var fl = 1 - sm((T - T_SPLIT) / .7);
      var rg = ctx.createRadialGradient(cx, H * .45, 0, cx, H * .45, Math.max(W, H) * .6);
      rg.addColorStop(0, 'rgba(255,225,160,' + (.75 * fl) + ')'); rg.addColorStop(.4, 'rgba(227,154,59,' + (.35 * fl) + ')'); rg.addColorStop(1, 'rgba(227,154,59,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
      var edge = function (yy, side) {
        var o = side ? 5 : 0, b = 12 * Math.sin(yy * .012 + 1 + o) + 4 * Math.sin(yy * .031 + o * 2), d = 0, q;
        for (q = 0; q < 7; q++) { var yk = hs(q, 20 + o) * H, ln = 50 + hs(q, 30 + o) * 120, wd = 22 + hs(q, 40) * 26, z = (yy - yk) / wd; d += ln * Math.exp(-z * z); }
        return (b + d) * k;
      };
      var xl = [], xr = [], ys = [];
      for (y = -12; y <= H + 12; y += 10) { ys.push(y); xl.push(cx - g + edge(y, 0)); xr.push(cx + g - edge(y, 1)); }
      for (var side = 0; side < 2; side++) {
        ctx.save(); ctx.beginPath();
        if (!side) { ctx.moveTo(-1200, ys[0]); for (i = 0; i < ys.length; i++) ctx.lineTo(xl[i], ys[i]); ctx.lineTo(-1200, ys[ys.length - 1]); }
        else { ctx.moveTo(W + 1200, ys[0]); for (i = 0; i < ys.length; i++) ctx.lineTo(xr[i], ys[i]); ctx.lineTo(W + 1200, ys[ys.length - 1]); }
        ctx.closePath(); ctx.clip();
        ctx.translate(side ? g : -g, 0); scene(T); ctx.restore();
      }
      /* пенный ободок штор */
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (side = 0; side < 2; side++) {
        var xs = side ? xr : xl;
        ctx.beginPath(); for (i = 0; i < ys.length; i++) ctx.lineTo(xs[i], ys[i]);
        ctx.strokeStyle = 'rgba(255,210,122,' + (.35 * (1 - sp * .6)) + ')'; ctx.lineWidth = 30; ctx.stroke();
        ctx.strokeStyle = CR; ctx.lineWidth = 11; ctx.stroke();
        ctx.strokeStyle = 'rgba(227,154,59,.7)'; ctx.lineWidth = 2; ctx.stroke();
        for (i = 0; i < ys.length; i += 3) {
          var hb = hs(i + side * 50, 50), rb = 3 + hb * 6;
          ctx.fillStyle = CR; ctx.beginPath(); ctx.arc(xs[i] + (side ? -1 : 1) * (hb - .35) * 10, ys[i], rb, 0, 6.2832); ctx.fill();
        }
      }
      /* золотые брызги */
      var tt = T - T_SPLIT;
      for (i = 0; i < 80; i++) {
        var an = hs(i, 60) * 6.2832, v = 220 + hs(i, 61) * 900, life = .5 + hs(i, 62) * .7, u = tt / life;
        if (u <= 0 || u >= 1) continue;
        var px = cx + Math.cos(an) * v * tt * (.8 + .2 * (1 - u)), py = H * .45 + Math.sin(an) * v * tt * .7 + 600 * tt * tt * .5;
        ctx.globalAlpha = 1 - u; ctx.fillStyle = i % 2 ? GO : CR;
        ctx.beginPath(); ctx.arc(px, py, (1.5 + hs(i, 63) * 3.5) * (1 - u * .5), 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    skipBtn.style.opacity = T > T_SPLIT ? Math.max(0, 1 - (T - T_SPLIT) / .25) : '';
    if (T >= T_SPLIT) reveal();
  }

  size();
  window.addEventListener('resize', function () { size(); if (frozen) frame(window.__introT); });
  window.__introRender = function (t) { frame(t); };
  if (frozen) { frame(window.__introT); return; }

  /* ---- загрузка: честное «пиво налито» не раньше, чем готовы hero-картинка и шрифты (но не дольше ~3.6 с) ---- */
  var imgOK = false, fontsOK = false, himg = doc.querySelector('#heroBg img');
  if (!himg || (himg.complete && himg.naturalWidth)) imgOK = true;
  else { himg.addEventListener('load', function () { imgOK = true; }); himg.addEventListener('error', function () { imgOK = true; }); }
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { fontsOK = true; }); else fontsOK = true;

  var T = 0, real = 0, last = performance.now();
  (function loop(now) {
    if (done) return;
    var dt = clamp((now - last) / 1000, 0, .25); last = now; real += dt;
    T += dt;
    if (!(imgOK && fontsOK) && real < T_HOLD && T > 2.05) T = 2.05;
    if (T >= T_END) { frame(T_END); finish(false); return; }
    frame(T);
    requestAnimationFrame(loop);
  })(last);
})();
