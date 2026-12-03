// Хронос — вход «лист чертежа». Без зависимостей.
// Контракт: startIntro({container, onDone, reduced}) -> {skip()}
// onDone вызывается ровно один раз; DOM контейнера очищается.
// Анимируются только transform / opacity / stroke-dashoffset (WAAPI), без filter.
/* eslint-disable no-use-before-define */

const PAPER = '#ece8dd';
const PAPER_DARK = '#d8d3c4';
const INK = '#141414';
const RED = '#e8392b';
const MONO = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";
const FADE_MS = 380;
const T_LIFT = 2350;      // начало подъёма листа
const T_LIFT_DUR = 640;
const T_FILL = 2150;      // счётчик доходит до 100 %

const TAU = Math.PI * 2;
const D2R = Math.PI / 180;
const f1 = (n) => (Math.round(n * 10) / 10).toString();

/* ---------- геометрия ---------- */
const invf = (a) => Math.tan(a) - a;

// эвольвентное зубчатое колесо, p — угол центра одного из зубьев
function gearD(cx, cy, N, Rp, p) {
  const m = (Rp * 2) / N;
  const Ro = Rp + m, Rr = Rp - 1.2 * m, Rb = Rp * Math.cos(20 * D2R);
  const inv20 = invf(20 * D2R);
  const th = (r) => {
    const rr = Math.max(r, Rb);
    return Math.PI / (2 * N) + inv20 - invf(Math.acos(Rb / rr));
  };
  const pt = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const S = 4;
  let d = '';
  for (let k = 0; k < N; k++) {
    const phi = p + (k * TAU) / N;
    for (let i = 0; i <= S; i++) {
      const r = Rr + ((Ro - Rr) * i) / S;
      const [x, y] = pt(r, phi - th(r));
      d += (k === 0 && i === 0 ? 'M' : i === 0 ? `A${f1(Rr)} ${f1(Rr)} 0 0 1 ` : 'L') + f1(x) + ' ' + f1(y);
    }
    for (let i = S; i >= 0; i--) {
      const r = Rr + ((Ro - Rr) * i) / S;
      const [x, y] = pt(r, phi + th(r));
      d += 'L' + f1(x) + ' ' + f1(y);
    }
  }
  const [x0, y0] = pt(Rr, p - th(Rr));
  return d + `A${f1(Rr)} ${f1(Rr)} 0 0 1 ${f1(x0)} ${f1(y0)}Z`;
}
const circD = (cx, cy, r) => `M${f1(cx + r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0`;
function gearInner(cx, cy, Rp, spokes, rot) {
  const hub = Math.max(7, Rp * 0.17), rim = Rp * 0.72;
  let d = circD(cx, cy, hub) + circD(cx, cy, rim);
  for (let i = 0; i < spokes; i++) {
    const a = rot + (i * TAU) / spokes;
    d += `M${f1(cx + hub * Math.cos(a))} ${f1(cy + hub * Math.sin(a))}L${f1(cx + rim * Math.cos(a))} ${f1(cy + rim * Math.sin(a))}`;
  }
  return d;
}
function stadium(x1, y1, x2, y2, r) {
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * r, ny = Math.cos(a) * r;
  return `M${f1(x1 + nx)} ${f1(y1 + ny)}L${f1(x2 + nx)} ${f1(y2 + ny)}A${r} ${r} 0 0 0 ${f1(x2 - nx)} ${f1(y2 - ny)}L${f1(x1 - nx)} ${f1(y1 - ny)}A${r} ${r} 0 0 0 ${f1(x1 + nx)} ${f1(y1 + ny)}Z`;
}
function spiral(cx, cy, r0, r1, turns) {
  let d = '';
  const n = 110;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = t * turns * TAU, r = r0 + (r1 - r0) * t;
    d += (i ? 'L' : 'M') + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a));
  }
  return d;
}
const polar = (cx, cy, r, deg) => [cx + r * Math.cos(deg * D2R), cy + r * Math.sin(deg * D2R)];

// фаза второго колеса, чтобы зубья сцеплялись с первым
function meshPhase(p1, N1, R1, N2, R2, beta) {
  const t1 = TAU / N1, t2 = TAU / N2, P = R1 * t1;
  const d1 = ((((p1 - beta + t1 / 2) % t1) + t1) % t1) - t1 / 2;
  return beta + Math.PI - (d1 * R1 + P / 2) / R2;
}

/* ---------- сборка чертежа ---------- */
function buildDrawing(k) {
  const CX = 500, CY = 468;
  const sw = 1.5 * k, swT = 2.5 * k, swH = 1 * k;
  const specs = [];
  const el = (tag, attrs, spec, inner) => {
    let a = '';
    for (const key in attrs) a += ` ${key}="${attrs[key]}"`;
    if (spec) { specs.push(spec); a += ` data-i="${specs.length - 1}"`; }
    return `<${tag}${a}>${inner || ''}</${tag}>`;
  };
  // линия, прорисовываемая dashoffset; s — старт, d — длительность
  const draw = (d, s, dur, extra) => el('path', Object.assign({
    d, fill: 'none', stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round', pathLength: 1000,
    style: 'stroke-dasharray:1000;stroke-dashoffset:1000',
  }, extra || {}), { t: 'draw', s, d: dur });
  const fade = (tag, attrs, s, dur, inner) => el(tag, Object.assign({ style: 'opacity:0' }, attrs), { t: 'fade', s, d: dur }, inner);
  const group = (inner, ox, oy, spec) => el('g', { style: `transform-origin:${f1(ox)}px ${f1(oy)}px;will-change:transform` }, spec, inner);

  let out = '';

  // --- ось-линии
  out += fade('path', {
    d: `M40 ${CY}H960M${CX} 40V940`, fill: 'none', stroke: INK, 'stroke-width': swH, 'stroke-dasharray': '30 7 4 7', 'stroke-opacity': '.5',
  }, 150, 500);

  // --- корпус
  out += draw(circD(CX, CY, 370), 0, 760, { 'stroke-width': swT });
  out += draw(circD(CX, CY, 352), 60, 760);
  out += draw(circD(CX, CY, 322), 140, 760);
  let hatch = '', ticks = '';
  for (let i = 0; i < 120; i++) {
    const a = i * 3, [x1, y1] = polar(CX, CY, 354, a), [x2, y2] = polar(CX, CY, 368, a + 3.4);
    hatch += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
  }
  for (let i = 0; i < 60; i++) {
    const [x1, y1] = polar(CX, CY, 322, i * 6), [x2, y2] = polar(CX, CY, i % 5 ? 331 : 340, i * 6);
    ticks += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
  }
  out += draw(hatch, 330, 800, { 'stroke-width': swH });
  out += draw(ticks, 260, 760, { 'stroke-width': swH });
  // заводная головка
  const cr = `M${CX + 366} ${CY - 24}H${CX + 424}V${CY + 24}H${CX + 366}` + [0, 1, 2, 3].map((i) => `M${CX + 384 + i * 11} ${CY - 24}V${CY + 24}`).join('');
  out += draw(cr, 420, 520);

  // --- колёса (позиции — от центра)
  const [Ax, Ay] = [CX - 80, CY + 20];
  const pA = 0.3;
  const [Bx, By] = polar(Ax, Ay, 216, -35);
  const pB = meshPhase(pA, 34, 136, 20, 80, -35 * D2R);
  const [Cx, Cy] = polar(Bx, By, 128, -100);
  const pC = meshPhase(pB, 20, 80, 12, 48, -100 * D2R);
  const [Dx, Dy] = polar(Ax, Ay, 200, 90);
  const pD = meshPhase(pA, 34, 136, 16, 64, Math.PI / 2);
  const [Ex, Ey] = [CX - 235, CY - 125];
  const [Kx, Ky] = [CX + 140, CY + 140]; // баланс

  const gears = [
    { x: Ax, y: Ay, N: 34, R: 136, p: pA, sp: 5, ex: [-64, 14], er: -26, s: 300 },
    { x: Bx, y: By, N: 20, R: 80, p: pB, sp: 4, ex: [60, -50], er: 32, s: 440 },
    { x: Cx, y: Cy, N: 12, R: 48, p: pC, sp: 3, ex: [20, -66], er: -40, s: 540 },
    { x: Dx, y: Dy, N: 16, R: 64, p: pD, sp: 4, ex: [-30, 62], er: 34, s: 500 },
    { x: Ex, y: Ey, N: 15, R: 50, p: 0.2, sp: 4, ex: [-58, -26], er: 28, s: 640 },
  ];
  gears.forEach((g) => {
    const inner = draw(gearD(g.x, g.y, g.N, g.R, g.p), g.s, 760, { 'stroke-width': swT * 0.8 }) +
      draw(gearInner(g.x, g.y, g.R, g.sp, g.p + 0.4), g.s + 220, 600);
    out += group(inner, g.x, g.y, {
      t: 'xf', s: 0, hold: 1100, d: 560, from: `translate(${g.ex[0]}px,${g.ex[1]}px) rotate(${g.er}deg)`, to: 'translate(0px,0px) rotate(0deg)',
    });
  });

  // --- баланс с волоском (красный акцент)
  {
    const rimD = circD(Kx, Ky, 104) + circD(Kx, Ky, 95);
    let sp = '';
    for (let i = 0; i < 3; i++) {
      const [x1, y1] = polar(Kx, Ky, 14, i * 120 + 20), [x2, y2] = polar(Kx, Ky, 95, i * 120 + 20);
      sp += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
    }
    sp += circD(Kx, Ky, 9);
    const inner = draw(rimD, 760, 640, { stroke: RED, 'stroke-width': swT * 0.8 }) +
      draw(sp, 900, 560, { stroke: RED }) +
      draw(spiral(Kx, Ky, 14, 62, 4.5), 960, 800, { stroke: RED, 'stroke-width': swH * 1.3 });
    out += group(el('g', { id: 'wmi-bal', style: `transform-origin:${f1(Kx)}px ${f1(Ky)}px` }, null, inner), Kx, Ky, {
      t: 'xf', s: 0, hold: 1100, d: 560, from: 'translate(52px,50px) rotate(-60deg)', to: 'translate(0px,0px) rotate(0deg)',
    });
  }

  // --- мостики и винты
  {
    const [Sx, Sy] = [CX + 230, CY - 60];
    let br = draw(stadium(Ax, Ay, Dx, Dy, 34), 820, 640) +
      draw(stadium(Bx, By, Cx, Cy, 30), 880, 600) +
      draw(stadium(Kx, Ky, Sx, Sy, 28), 940, 600);
    let sc = '';
    [[Ax, Ay], [Dx, Dy], [Bx, By], [Cx, Cy], [Kx, Ky], [Sx, Sy]].forEach(([x, y], i) => {
      const a = i * 0.9, dx = 8 * Math.cos(a), dy = 8 * Math.sin(a);
      sc += circD(x, y, 12) + `M${f1(x - dx)} ${f1(y - dy)}L${f1(x + dx)} ${f1(y + dy)}`;
    });
    br += draw(sc, 1000, 520, { 'stroke-width': sw * 0.9 });
    out += group(br, CX, CY, { t: 'xf', s: 0, hold: 1150, d: 520, from: 'translate(0px,-96px)', to: 'translate(0px,0px)' });
  }

  // --- выноски 1–12 (после сборки)
  const RING = 434, BR = 15 * k;
  const leads = [
    // [якорь x,y], угол бейджа
    [polar(CX, CY, 346, -135), -135],                 // 1 корпус
    [[CX + 410, CY - 22], -22],                       // 2 заводная головка
    [[Ax - 104, Ay - 30], 193],                       // 3 колесо A
    [[Bx + 62, By - 22], -50],                        // 4 колесо B
    [[Cx + 8, Cy - 46], -78],                         // 5 колесо C
    [[Dx - 44, Dy + 38], 125],                        // 6 колесо D
    [[Ex - 40, Ey - 28], -158],                       // 7 колесо E
    [[Kx + 14, Ky + 104], 62],                        // 8 баланс (красный)
    [[Kx + 62, Ky - 6], 12],                          // 9 волосок
    [[Ax - 6, Ay + 70], 158],                         // 10 мостик
    [[Cx - 6, Cy - 26], -112],                        // 11 мостик 2 / винт
    [[CX + 230, CY - 60], 28],                        // 12 кронштейн баланса
  ];
  let badges = '';
  leads.forEach(([[ax, ay], ang], i) => {
    const [bx, by] = polar(CX, CY, RING, ang);
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    const d = circD(ax, ay, 3.2 * k) + `M${f1(ax + ux * 3.2 * k)} ${f1(ay + uy * 3.2 * k)}L${f1(bx - ux * BR)} ${f1(by - uy * BR)}`;
    const red = i === 7;
    const t0 = 1500 + i * 55;
    out += draw(d, t0, 380, { 'stroke-width': swH * 1.1, stroke: red ? RED : INK });
    badges += fade('g', {}, t0 + 330, 200,
      `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(BR)}" fill="${red ? RED : PAPER}" stroke="${red ? RED : INK}" stroke-width="${sw}"/>` +
      `<text x="${f1(bx)}" y="${f1(by)}" dy=".35em" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="${f1(15 * k)}" fill="${red ? PAPER : INK}">${i + 1}</text>`);
  });
  out += badges;

  // --- размерные линии
  const fs = 17 * k;
  const halo = `font-family="${MONO}" font-size="${f1(fs)}" text-anchor="middle" paint-order="stroke" stroke="${PAPER}" stroke-width="${f1(7 * k)}" stroke-linejoin="round"`;
  const ar = 11 * k;
  const dimH = (x1, x2, y, ext1, ext2, col, s) => {
    let d = `M${f1(x1)} ${f1(y)}H${f1(x2)}M${f1(x1 + ar)} ${f1(y - ar * 0.36)}L${f1(x1)} ${f1(y)}L${f1(x1 + ar)} ${f1(y + ar * 0.36)}` +
      `M${f1(x2 - ar)} ${f1(y - ar * 0.36)}L${f1(x2)} ${f1(y)}L${f1(x2 - ar)} ${f1(y + ar * 0.36)}`;
    if (ext1 != null) d += `M${f1(x1)} ${f1(ext1)}V${f1(y + 8 * k)}M${f1(x2)} ${f1(ext1)}V${f1(y + 8 * k)}`;
    return draw(d, s, 520, { stroke: col, 'stroke-width': swH * 1.1 });
  };
  out += dimH(CX - 370, CX + 370, CY + 494, CY + 376, null, INK, 2050);
  out += fade('text', { x: CX, y: CY + 494 - 9 * k, fill: INK, 'font-weight': 700 }, 2200, 260, 'Ø 37.00 mm').replace('<text', `<text ${halo}`);
  out += dimH(Ax - 136, Ax + 136, Ay + 30, null, null, INK, 1900);
  out += fade('text', { x: Ax, y: Ay + 30 - 8 * k, fill: INK }, 2060, 240, 'Ø 27.20').replace('<text', `<text ${halo}`);
  out += dimH(Kx - 104, Kx + 104, Ky + 22, null, null, RED, 2000);
  out += fade('text', { x: Kx, y: Ky + 22 - 8 * k, fill: RED, 'font-weight': 700 }, 2150, 240, 'Ø 9.80').replace('<text', `<text ${halo}`);

  return { svg: out, specs };
}

/* ---------- запуск ---------- */
export function startIntro({ container, onDone, reduced }) {
  let state = 0; // 0 идёт, 1 затухает, 2 готово
  const timers = [];
  const anims = [];
  const root = container.parentElement || container;
  const rootBg = root.style.background;
  let raf = 0;

  function cleanup() {
    cancelAnimationFrame(raf);
    try { anims.forEach((a) => { try { a.cancel(); } catch (e) { /* noop */ } }); } catch (e) { /* noop */ }
    try { container.innerHTML = ''; } catch (e) { /* noop */ }
  }
  function fin() {
    if (state === 2) return;
    state = 2;
    timers.forEach(clearTimeout);
    try { root.style.opacity = '0'; } catch (e) { /* noop */ }
    cleanup();
    try { root.style.background = rootBg; } catch (e) { /* noop */ }
    try { onDone && onDone(); } catch (e) { console.error(e); }
  }
  function end(ms) {
    if (state) return;
    state = 1;
    timers.forEach(clearTimeout);
    timers.length = 0;
    if (ms > 0 && root.animate) {
      let cur = 1;
      try { cur = parseFloat(getComputedStyle(root).opacity); if (isNaN(cur)) cur = 1; } catch (e) { /* noop */ }
      try {
        const a = root.animate([{ opacity: cur }, { opacity: 0 }], { duration: ms, fill: 'forwards', easing: 'ease' });
        a.onfinish = fin;
        anims.push(a);
      } catch (e) { /* noop */ }
      timers.push(setTimeout(fin, ms + 300));
    } else {
      try { root.style.opacity = '0'; } catch (e) { /* noop */ }
      timers.push(setTimeout(fin, 30));
    }
  }

  const api = { skip() { end(350); } };
  if (reduced) { end(0); return api; }

  try {
    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;
    const s = Math.min(W, H) / 1000;
    const k = Math.max(1, 0.68 / s);
    const portrait = H > W * 1.05;
    const d = buildDrawing(k);
    const cap = Math.round(11 * Math.min(1.25, Math.max(0.95, 1 / (k * 0.9) + 0.35)) * 10) / 10;
    const grid = (a, b) => `linear-gradient(rgba(20,20,20,${a}) 1px,transparent 1px),linear-gradient(90deg,rgba(20,20,20,${a}) 1px,transparent 1px)`;

    // Родителю убираем тёмный фон: под листом остаётся светлая подложка
    root.style.background = 'transparent';
    container.style.position = 'absolute';
    container.style.overflow = 'hidden';
    container.innerHTML = `
<div style="position:absolute;inset:0;background:${PAPER_DARK};background-image:${grid('.1')};background-size:10px 10px"></div>
<div class="wmi-sheet" style="position:absolute;inset:0;background-color:${PAPER};background-image:${grid('.17')},${grid('.07')};background-size:50px 50px,50px 50px,10px 10px,10px 10px;box-shadow:0 4px 0 ${RED},0 9px 0 ${INK};will-change:transform">
  <div style="position:absolute;inset:14px;border:1px solid ${INK};pointer-events:none"></div>
  <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" style="position:absolute;left:0;top:0;width:100%;height:100%;display:block" aria-hidden="true">${d.svg}</svg>
  <div class="wmi-cnt" style="position:absolute;right:${portrait ? 24 : 36}px;top:${portrait ? 24 : 30}px;text-align:right;font:500 ${cap}px/1.5 ${MONO};letter-spacing:.06em;color:${INK};text-transform:uppercase;pointer-events:none;opacity:0">
    <div>Чертёж №0417</div><div class="wmi-pct" style="color:${RED};font-weight:700">собирается 0%</div>
  </div>
  <div class="wmi-cap" style="position:absolute;left:${portrait ? 24 : 36}px;bottom:${portrait ? 22 : 30}px;font:500 ${cap}px/1.55 ${MONO};letter-spacing:.06em;color:${INK};text-transform:uppercase;pointer-events:none;opacity:0">
    <div>Разрез A–A · масштаб 1:1</div><div style="opacity:.6">Калибр ХР-1 · лист 1/1</div>
  </div>
</div>`;

    const sheet = container.querySelector('.wmi-sheet');
    const cnt = container.querySelector('.wmi-cnt');
    const capEl = container.querySelector('.wmi-cap');
    const pct = container.querySelector('.wmi-pct');
    const nodes = Array.from(container.querySelectorAll('[data-i]'));
    const bal = container.querySelector('#wmi-bal');

    // прогрев: два кадра, чтобы слои растеризовались до старта анимаций
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (state) return;
      if (!container.animate) { timers.push(setTimeout(() => end(FADE_MS), 2600)); return; }
      const run = (node, kf, opt) => { try { const a = node.animate(kf, Object.assign({ fill: 'both' }, opt)); anims.push(a); return a; } catch (e) { return null; } };
      const EASE = 'cubic-bezier(.5,0,.2,1)';
      nodes.forEach((n) => {
        const sp = d.specs[+n.getAttribute('data-i')];
        if (sp.t === 'draw') run(n, [{ strokeDashoffset: 1000 }, { strokeDashoffset: 0 }], { delay: sp.s, duration: sp.d, easing: EASE });
        else if (sp.t === 'fade') run(n, [{ opacity: 0 }, { opacity: 1 }], { delay: sp.s, duration: sp.d, easing: 'ease-out' });
        else if (sp.t === 'xf') {
          const tot = sp.hold + sp.d, o = sp.hold / tot;
          run(n, [
            { transform: sp.from, offset: 0 },
            { transform: sp.from, offset: o, easing: 'cubic-bezier(.3,0,.1,1)' },
            { transform: sp.to, offset: 1 },
          ], { duration: tot });
        }
      });
      run(cnt, [{ opacity: 0 }, { opacity: 1 }], { delay: 100, duration: 300 });
      run(capEl, [{ opacity: 0 }, { opacity: 1 }], { delay: 250, duration: 300 });
      // баланс «тикает» после сборки
      if (bal) run(bal, [{ transform: 'rotate(-26deg)' }, { transform: 'rotate(26deg)' }], { delay: 1700, duration: 360, iterations: 8, direction: 'alternate', easing: 'ease-in-out' });
      // лист уезжает вверх, как шторка
      run(sheet, [
        { transform: 'translate3d(0,0,0)' },
        { transform: 'translate3d(0,-106%,0)' },
      ], { delay: T_LIFT, duration: T_LIFT_DUR, easing: 'cubic-bezier(.72,0,.2,1)' });

      // счётчик
      const t0 = performance.now();
      let last = -1;
      const tick = (now) => {
        if (state) return;
        const p = Math.min(100, Math.floor(((now - t0) / T_FILL) * 100));
        if (p !== last) {
          last = p;
          pct.textContent = p >= 100 ? 'собран' : `собирается ${p}%`;
        }
        if (p < 100) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      timers.push(setTimeout(() => end(FADE_MS), T_LIFT + T_LIFT_DUR - 40));
    }));
    timers.push(setTimeout(() => end(FADE_MS), 9000)); // страховка
  } catch (e) {
    console.error(e);
    end(0);
  }
  return api;
}
