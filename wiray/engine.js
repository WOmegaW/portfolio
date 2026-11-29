/* WI·RAY — ядро: физическая симуляция Wi-Fi в квартире и обработка сигнала.
 * Работает в браузере (window.WiRay) и в Node (require).
 *  • Симуляция: канал между узлами = прямой луч + отражения от стен (метод изображений)
 *    + рассеяние на мебели + рассеяние на людях; тень от тела в зоне Френеля;
 *    затухание в стенах и двери; дыхание (5 мм грудной клетки); шум, скачки АРУ, битые пакеты.
 *  • Обработка: CSI (52 поднесущие) или RSSI → дисперсия в окне 1–1,5 с → отношение к калибровке;
 *    томография по дисперсии (VRTI, Wilson & Patwari 2011) → карта возмущений;
 *    поиск дыхания по спектру (0,1–0,6 Гц) → «кто-то есть, но не двигается». */
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M; else root.WiRay = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const C = 299792458, F0 = 2.437e9, DF = 312500, LAMBDA = C / F0, RATE = 20;
  const SC = []; for (let k = -26; k <= 26; k++) if (k) SC.push(k);
  const K = SC.length;

  // ───────────── План квартиры (метры) ─────────────
  const PLAN = {
    w: 8, h: 5.6,
    rooms: [{ id: 'living', x0: 0, y0: 0, x1: 5, y1: 5.6 }, { id: 'bed', x0: 5, y0: 0, x1: 8, y1: 5.6 }],
    walls: [ // внутренние стены: amp — во сколько раз ослабляется амплитуда при проходе
      { x0: 5, y0: 0, x1: 5, y1: 2.0, amp: 0.6, kind: 'wall' },
      { x0: 5, y0: 2.0, x1: 5, y1: 2.9, amp: 0.8, kind: 'door' },
      { x0: 5, y0: 2.9, x1: 5, y1: 5.6, amp: 0.6, kind: 'wall' }
    ],
    door: { x: 5, y0: 2.0, y1: 2.9 },
    entrance: { x: 0, y0: 0.6, y1: 1.5 },
    furniture: [
      { id: 'sofa', x0: 0.4, y0: 4.5, x1: 2.6, y1: 5.3 },
      { id: 'table', x0: 2.2, y0: 2.1, x1: 3.4, y1: 3.1 },
      { id: 'tv', x0: 0.9, y0: 0.12, x1: 2.3, y1: 0.4 },
      { id: 'bed', x0: 6.0, y0: 3.4, x1: 7.8, y1: 5.4 },
      { id: 'wardrobe', x0: 6.9, y0: 0.12, x1: 7.88, y1: 1.4 }
    ],
    zone: { x0: 5.3, y0: 0, x1: 8, y1: 5.6 } // зона «за дверью» по умолчанию — спальня
  };
  PLAN.scatter = [[1.5, 4.9, 0.5], [2.8, 2.6, 0.3], [1.6, 0.26, 0.4], [6.9, 4.4, 0.6], [7.4, 0.8, 0.7], [4.6, 5.3, 0.2]];
  const AMP = { wall: 0.6, door: 0.8 };

  // Свой план владельца: {w, h, walls:[{x0,y0,x1,y1,kind:'wall'|'door'}], zone:{x0,y0,x1,y1}|null, nodes:[{id,kind,x,y}]}
  function makePlan(p) {
    const w = Math.max(2, Math.min(30, +p.w || 8)), h = Math.max(2, Math.min(30, +p.h || 6));
    const clamp = (v, m) => Math.max(0, Math.min(m, +v || 0));
    const walls = (p.walls || []).map(q => ({ x0: clamp(q.x0, w), y0: clamp(q.y0, h), x1: clamp(q.x1, w), y1: clamp(q.y1, h), kind: q.kind === 'door' ? 'door' : 'wall' }))
      .filter(q => Math.hypot(q.x1 - q.x0, q.y1 - q.y0) > 0.1).map(q => ({ ...q, amp: AMP[q.kind] }));
    const z = p.zone && Math.abs(p.zone.x1 - p.zone.x0) > 0.2 && Math.abs(p.zone.y1 - p.zone.y0) > 0.2
      ? { x0: Math.min(p.zone.x0, p.zone.x1), y0: Math.min(p.zone.y0, p.zone.y1), x1: Math.max(p.zone.x0, p.zone.x1), y1: Math.max(p.zone.y0, p.zone.y1) } : null;
    const nodes = (p.nodes || []).map(n => ({ id: String(n.id), kind: n.kind || 'esp', x: clamp(n.x, w), y: clamp(n.y, h) }));
    const r = rng(7 + Math.round(w * 13 + h * 7)), scatter = [];
    for (let i = 0; i < 6; i++) scatter.push([0.3 + r() * (w - 0.6), 0.3 + r() * (h - 0.6), 0.2 + r() * 0.5]); // мебель, которой мы не знаем
    return { custom: true, w, h, walls, zone: z, nodes, scatter, furniture: [] };
  }

  const SETUPS = {
    laptop: { csi: false, mesh: false, nodes: [
      { id: 'router', kind: 'router', x: 0.35, y: 0.35 },
      { id: 'pc', kind: 'pc', x: 4.4, y: 4.7 }] },
    mesh: { csi: true, mesh: true, nodes: [
      { id: 'router', kind: 'router', x: 0.35, y: 0.35 },
      { id: 'pc', kind: 'pc', x: 4.4, y: 4.7 },
      { id: 'e1', kind: 'esp', x: 3.0, y: 0.15 },
      { id: 'e2', kind: 'esp', x: 6.2, y: 0.15 },
      { id: 'e3', kind: 'esp', x: 7.85, y: 2.6 },
      { id: 'e4', kind: 'esp', x: 6.0, y: 5.45 },
      { id: 'e5', kind: 'esp', x: 2.6, y: 5.45 },
      { id: 'e6', kind: 'esp', x: 0.15, y: 3.0 }] }
  };

  // ───────────── Утилиты ─────────────
  function rng(seed) {
    let a = seed >>> 0 || 1;
    const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    u.g = () => { let x = 0; while (!x) x = u(); return Math.sqrt(-2 * Math.log(x)) * Math.cos(2 * Math.PI * u()); };
    return u;
  }
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const inZone = (z, x, y) => !!z && x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1;
  function roomAt(x, y, plan) {
    if (plan && plan.custom) return inZone(plan.zone, x, y) ? 'zone' : null;
    return x < PLAN.door.x ? 'living' : 'bed';
  }
  function segCross(ax, ay, bx, by, w) {
    const dx = bx - ax, dy = by - ay, ex = w.x1 - w.x0, ey = w.y1 - w.y0, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) return false;
    const t = ((w.x0 - ax) * ey - (w.y0 - ay) * ex) / den, u = ((w.x0 - ax) * dy - (w.y0 - ay) * dx) / den;
    return t > 0 && t < 1 && u >= 0 && u <= 1;
  }
  function wallLoss(ax, ay, bx, by, plan) {
    let a = 1;
    for (const w of (plan || PLAN).walls) if (segCross(ax, ay, bx, by, w)) a *= w.amp;
    return a;
  }
  function median(arr) { const s = Array.from(arr).sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; }
  function linksOf(setup) {
    const n = setup.nodes, out = [];
    if (!setup.mesh) return [{ id: n[0].id + '-' + n[1].id, a: n[0], b: n[1] }];
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) out.push({ id: n[i].id + '-' + n[j].id, a: n[i], b: n[j] });
    return out;
  }

  // ───────────── Симуляция ─────────────
  const SIGMA = Math.sqrt(0.8 / (4 * Math.PI)), SH_DB = 7, SH_W = 0.05, SNR_DB = 27;
  const kph = SC.map(s => 2 * Math.PI * (F0 + s * DF) / C);

  function staticPaths(a, b, plan) {
    const wl = (ax, ay, bx, by) => wallLoss(ax, ay, bx, by, plan);
    // отрезки: [точки], амплитуда; тень считается по каждому отрезку
    const paths = [];
    const d = dist(a.x, a.y, b.x, b.y);
    paths.push({ L: d, A: LAMBDA / (4 * Math.PI * d) * wl(a.x, a.y, b.x, b.y), segs: [[a.x, a.y, b.x, b.y]] });
    const mirrors = [['x', 0], ['x', plan.w], ['y', 0], ['y', plan.h]];
    for (const [ax, v] of mirrors) {
      const ix = ax === 'x' ? 2 * v - a.x : a.x, iy = ax === 'y' ? 2 * v - a.y : a.y;
      const L = dist(ix, iy, b.x, b.y), t = ax === 'x' ? (v - ix) / (b.x - ix) : (v - iy) / (b.y - iy);
      if (!(t > 0 && t < 1)) continue;
      const px = ix + (b.x - ix) * t, py = iy + (b.y - iy) * t;
      paths.push({ L, A: -0.45 * LAMBDA / (4 * Math.PI * L) * wl(a.x, a.y, px, py) * wl(px, py, b.x, b.y), segs: [[a.x, a.y, px, py], [px, py, b.x, b.y]] });
    }
    for (const [sx, sy, sg] of plan.scatter) {
      const d1 = Math.max(0.4, dist(a.x, a.y, sx, sy)), d2 = Math.max(0.4, dist(sx, sy, b.x, b.y));
      paths.push({ L: d1 + d2, A: Math.sqrt(sg / (4 * Math.PI)) * LAMBDA / (4 * Math.PI * d1 * d2) * wl(a.x, a.y, sx, sy) * wl(sx, sy, b.x, b.y), segs: [] });
    }
    for (const p of paths) { p.re = new Float64Array(K); p.im = new Float64Array(K); for (let k = 0; k < K; k++) { p.re[k] = p.A * Math.cos(-kph[k] * p.L); p.im[k] = p.A * Math.sin(-kph[k] * p.L); } }
    // мебель без тени складываем заранее
    const fixRe = new Float64Array(K), fixIm = new Float64Array(K), shad = [];
    for (const p of paths) if (p.segs.length) shad.push(p); else for (let k = 0; k < K; k++) { fixRe[k] += p.re[k]; fixIm[k] += p.im[k]; }
    return { shad, fixRe, fixIm, losA: paths[0].A };
  }

  function createSim(o) {
    o = o || {};
    const plan = o.plan ? (o.plan.custom ? o.plan : makePlan(o.plan)) : PLAN;
    const nodes = plan.custom ? plan.nodes.slice().sort((p, q) => (q.kind === 'router') - (p.kind === 'router')) : null;
    const setupId = plan.custom ? 'custom' : SETUPS[o.setup] ? o.setup : 'mesh';
    const setup = plan.custom ? { csi: nodes.length > 2, mesh: nodes.length > 2, nodes } : SETUPS[setupId], rnd = rng(o.seed || 7);
    const links = linksOf(setup).map(l => ({ ...l, ch: staticPaths(l.a, l.b, plan), gain: 0, rssiS: null }));
    const S = { t: 0, plan, setup: setupId, csi: setup.csi, nodes: setup.nodes, links, people: [], scenario: 'story', hold: 0, idle: 0, nextId: 1, glitch: o.glitch == null ? 0.01 : o.glitch };
    const re = new Float64Array(K), im = new Float64Array(K);

    function person(x, y, opt) {
      const p = { id: S.nextId++, x, y, tasks: [], speed: 0.75 + rnd() * 0.35, breath: 0.2 + rnd() * 0.1, ph: rnd() * 6.28, moving: false, sway: 0, ...opt };
      S.people.push(p); return p;
    }
    // точка в «комнате»: на своём плане 'bed' — зона тревоги, 'living' — всё остальное
    const inRoom = (room, m) => {
      m = m || 0.55;
      if (!plan.custom) { const r = PLAN.rooms.find(q => q.id === room); return [r.x0 + m + rnd() * (r.x1 - r.x0 - 2 * m), r.y0 + m + rnd() * (r.y1 - r.y0 - 2 * m)]; }
      for (let i = 0; i < 60; i++) {
        const x = m + rnd() * (plan.w - 2 * m), y = m + rnd() * (plan.h - 2 * m);
        if (!plan.zone || inZone(plan.zone, x, y) === (room === 'bed')) return [x, y];
      }
      return [plan.w / 2, plan.h / 2];
    };
    // путь в обход стен: если прямая упирается в стену — через ближайшую дверь
    function route(x0, y0, x1, y1) {
      if (!plan.walls.some(w => w.kind !== 'door' && segCross(x0, y0, x1, y1, w))) return [[x1, y1]];
      let best = null;
      for (const d of plan.walls) {
        if (d.kind !== 'door') continue;
        const cx = (d.x0 + d.x1) / 2, cy = (d.y0 + d.y1) / 2, len = Math.hypot(d.x1 - d.x0, d.y1 - d.y0), nx = -(d.y1 - d.y0) / len, ny = (d.x1 - d.x0) / len;
        const sd = Math.sign((x0 - cx) * nx + (y0 - cy) * ny) || 1, a = [cx + sd * nx * 0.45, cy + sd * ny * 0.45], b = [cx - sd * nx * 0.45, cy - sd * ny * 0.45];
        const cost = dist(x0, y0, a[0], a[1]) + dist(b[0], b[1], x1, y1);
        if (!best || cost < best.cost) best = { cost, pts: [a, b, [x1, y1]] };
      }
      return best ? best.pts : [[x1, y1]];
    }
    function go(p, x, y) {
      const last = p.tasks.length ? p.tasks.filter(t => t.go).pop() : null;
      for (const [px, py] of route(last ? last.x : p.x, last ? last.y : p.y, x, y)) p.tasks.push({ go: 1, x: px, y: py });
    }
    const wait = (p, s) => p.tasks.push({ wait: s });
    const ENTR = plan.custom ? inRoom('living') : [0.35, (PLAN.entrance.y0 + PLAN.entrance.y1) / 2];

    const DIRECTORS = {
      empty() { },
      walk(p) { if (!p) p = person(...inRoom('living')); const [x, y] = inRoom('living'); go(p, x, y); wait(p, rnd() * 1.5); },
      behind(p) { if (!p) p = person(...inRoom('bed')); const [x, y] = inRoom('bed'); go(p, x, y); wait(p, rnd() * 2); },
      two(p) {
        if (S.people.length < 2) { person(...inRoom('living')); person(...inRoom('bed')); return; }
        const room = plan.custom ? (inZone(plan.zone, p.x, p.y) ? 'bed' : 'living') : roomAt(p.x), [x, y] = inRoom(room); go(p, x, y); wait(p, rnd() * 2);
      },
      still(p) { if (!p) { p = person(...(plan.custom ? inRoom('living') : [1.5, 4.3]), { sitting: 1 }); } wait(p, 30); },
      manual(p) { if (p) wait(p, 30); },
      story(p) {
        if (!p) {
          if (S.idle < 6) return;
          p = person(...ENTR); S.idle = 0;
          for (let i = 0; i < 4; i++) { const [x, y] = inRoom('living'); go(p, x, y); wait(p, 0.5 + rnd() * 2); }
          for (let i = 0; i < 3; i++) { const [x, y] = inRoom('bed'); go(p, x, y); wait(p, 0.5 + rnd() * 1.5); }
          go(p, ...(plan.custom ? inRoom('bed') : [6.9, 4.3])); p.tasks.push({ wait: 28, lie: 1 });
          { const [x, y] = inRoom('bed'); go(p, x, y); }
          { const [x, y] = inRoom('living'); go(p, x, y); wait(p, 1); }
          go(p, ...ENTR); p.tasks.push({ leave: 1 });
        }
      }
    };

    function stepPeople(dt) {
      if (S.hold > 0) { S.hold -= dt; return; }
      const dir = DIRECTORS[S.scenario] || DIRECTORS.empty;
      if (!S.people.length) { S.idle += dt; dir(null); }
      for (const p of S.people.slice()) {
        if (!p.tasks.length) dir(p);
        const tk = p.tasks[0];
        p.moving = false;
        if (!tk) continue;
        if (tk.leave) { S.people.splice(S.people.indexOf(p), 1); S.idle = 0; continue; }
        if (tk.wait != null) { tk.wait -= dt; p.lying = !!tk.lie; if (tk.wait <= 0) { p.tasks.shift(); p.lying = false; } continue; }
        const d = dist(p.x, p.y, tk.x, tk.y), st = p.speed * dt;
        if (d <= st) { p.x = tk.x; p.y = tk.y; p.tasks.shift(); } else { p.x += (tk.x - p.x) / d * st; p.y += (tk.y - p.y) / d * st; p.moving = true; }
      }
    }

    function linkFrame(l, rssiOnly) {
      re.set(l.ch.fixRe); im.set(l.ch.fixIm);
      for (const p of l.ch.shad) {
        let sh = 1;
        for (const ps of S.people) for (const s of p.segs) {
          const dd = dist(s[0], s[1], ps.x, ps.y) + dist(ps.x, ps.y, s[2], s[3]) - dist(s[0], s[1], s[2], s[3]);
          if (dd < 0.4) sh *= Math.pow(10, -SH_DB * Math.exp(-dd / SH_W) / 20);
        }
        for (let k = 0; k < K; k++) { re[k] += p.re[k] * sh; im[k] += p.im[k] * sh; }
      }
      for (const ps of S.people) {
        const d1 = Math.max(0.4, dist(l.a.x, l.a.y, ps.x, ps.y)), d2 = Math.max(0.4, dist(ps.x, ps.y, l.b.x, l.b.y));
        const A = SIGMA * LAMBDA / (4 * Math.PI * d1 * d2) * wallLoss(l.a.x, l.a.y, ps.x, ps.y, plan) * wallLoss(ps.x, ps.y, l.b.x, l.b.y, plan) * (ps.lying ? 0.8 : 1);
        const L = d1 + d2 + 0.006 * Math.sin(2 * Math.PI * ps.breath * S.t + ps.ph);
        for (let k = 0; k < K; k++) { const ph = -kph[k] * L; re[k] += A * Math.cos(ph); im[k] += A * Math.sin(ph); }
      }
      const nz = l.ch.losA * Math.pow(10, -SNR_DB / 20) / Math.SQRT2;
      l.gain = 0.97 * l.gain + 0.03 * rnd.g() * 0.6;
      const g = Math.pow(10, (l.gain + rnd.g() * 0.4) / 20);
      if (rssiOnly) {
        let p = 0; for (let k = 0; k < K; k++) p += re[k] * re[k] + im[k] * im[k];
        let v = 10 * Math.log10(p / K) + 6 + rnd.g() * 0.9 + l.gain;
        if (rnd() < S.glitch * 0.5) v -= 6 + rnd() * 10;
        l.rssiS = l.rssiS == null ? v : 0.6 * l.rssiS + 0.4 * v; // драйвер усредняет
        return { id: l.id, rssi: Math.round(l.rssiS) };
      }
      const amp = new Float32Array(K), bad = rnd() < S.glitch;
      let p = 0;
      for (let k = 0; k < K; k++) {
        const r = re[k] + nz * rnd.g(), i = im[k] + nz * rnd.g();
        amp[k] = bad ? Math.hypot(r, i) * (0.2 + rnd() * 3) : g * Math.hypot(r, i);
        p += r * r + i * i;
      }
      return { id: l.id, rssi: Math.round(10 * Math.log10(p / K) + 6), amp };
    }

    S.step = function () {
      const dt = 1 / RATE;
      stepPeople(dt);
      S.t += dt;
      return { t: S.t, links: links.map(l => linkFrame(l, !S.csi)) };
    };
    S.setScenario = function (name, keep) {
      S.scenario = DIRECTORS[name] ? name : 'story';
      if (!keep) { S.people.length = 0; S.idle = 6; }
      else for (const p of S.people) p.tasks.length = 0;
    };
    S.goTo = function (x, y) {
      x = Math.max(0.3, Math.min(plan.w - 0.3, x)); y = Math.max(0.3, Math.min(plan.h - 0.3, y));
      S.scenario = 'manual';
      let p = S.people[0];
      if (!p) p = person(...ENTR);
      S.people.length = 0; S.people.push(p);
      p.tasks.length = 0; p.lying = false; go(p, x, y); wait(p, 60);
    };
    S.geometry = links.map(l => ({ id: l.id, a: { x: l.a.x, y: l.a.y }, b: { x: l.b.x, y: l.b.y } }));
    return S;
  }

  // ───────────── Томография по дисперсии ─────────────
  // Для каждой клетки плана заранее считаем «отпечаток»: насколько сильно человек в этой клетке
  // раскачивает каждую пару (тень в эллипсе Френеля + рассеяние ~ d/(d1·d2) с учётом стен).
  // Карта = нормированная корреляция измеренных возмущений пар с отпечатком клетки.
  const CELL = 0.25;
  function buildImager(geo, opt) {
    opt = opt || {};
    const plan = opt.plan || PLAN, NX = Math.ceil(plan.w / CELL), NY = Math.ceil(plan.h / CELL) + (plan === PLAN ? 1 : 0);
    const wallLossP = (ax, ay, bx, by) => wallLoss(ax, ay, bx, by, plan);
    const G = NX * NY, L = geo.length, lw = opt.lw || 0.1, beta = opt.beta == null ? 1 : opt.beta;
    const M = new Float32Array(G * L), nrm = new Float32Array(G);
    geo.forEach((l, r) => {
      const d = dist(l.a.x, l.a.y, l.b.x, l.b.y), lab = wallLossP(l.a.x, l.a.y, l.b.x, l.b.y);
      for (let g = 0; g < G; g++) {
        const x = (g % NX + 0.5) * CELL, y = (Math.floor(g / NX) + 0.5) * CELL;
        const d1 = Math.max(0.4, dist(l.a.x, l.a.y, x, y)), d2 = Math.max(0.4, dist(x, y, l.b.x, l.b.y));
        const sc = d / (d1 * d2) * wallLossP(l.a.x, l.a.y, x, y) * wallLossP(x, y, l.b.x, l.b.y) / lab;
        M[g * L + r] = Math.exp(-(d1 + d2 - d) / lw) + beta * sc;
      }
    });
    for (let g = 0; g < G; g++) { let s = 0; for (let r = 0; r < L; r++) s += M[g * L + r] ** 2; nrm[g] = Math.sqrt(s); }
    return {
      G, L, nx: NX, ny: NY, cell: CELL, plan,
      // y — возмущения пар (≥0); результат 0…1: 1 — идеальное совпадение с отпечатком клетки
      image(y, out) {
        out = out || new Float32Array(G);
        let yy = 0; for (let q = 0; q < L; q++) yy += y[q] * y[q];
        yy = Math.sqrt(yy);
        if (!yy) { out.fill(0); return out; }
        for (let g = 0; g < G; g++) { let s = 0; const o = g * L; for (let q = 0; q < L; q++) s += M[o + q] * y[q]; out[g] = s / (nrm[g] * yy); }
        return out;
      }
    };
  }

  // ───────────── Фильтр Хампеля (выбросы RSSI) ─────────────
  function hampel(arr, nsig) {
    const m = median(arr), mad = median(arr.map(v => Math.abs(v - m))) * 1.4826, x = arr[arr.length - 1];
    return Math.abs(x - m) > (nsig || 3) * Math.max(mad, 1) ? m : x;
  }

  // ───────────── Детектор ─────────────
  const BN = 128, BLO = 3, BHI = 15, RLO = 20, RHI = 60; // дыхание: 5 Гц, 25,6 с, 0,12–0,59 Гц
  const btab = (() => { const t = []; for (let b = BLO; b <= RHI; b++) { const c = new Float32Array(BN), s = new Float32Array(BN); for (let n = 0; n < BN; n++) { c[n] = Math.cos(2 * Math.PI * b * n / BN); s[n] = Math.sin(2 * Math.PI * b * n / BN); } t.push([c, s]); } return t; })();

  function createDetector(o) {
    o = o || {};
    const rate = o.rate || RATE, BDEC = Math.max(1, Math.round(rate / 5)), WARM = 1.6;
    let calSec = o.calSec || 6;
    const D = {
      t: 0, n: 0, links: [], byId: new Map(), geo: o.geometry || null, plan: o.plan || PLAN, imager: null, img: null, imgS: null,
      state: 'cal', score: 0, sens: o.sens || 1, zone: o.zone || (o.plan || PLAN).zone, cal: 0, calStart: null, lastBreath: 0,
      holdUntil: 0, emptySince: 0, breath: { rate: 0, conf: 0, link: null, fill: 0 }, peaks: [], zoneHit: false, csi: null, rejected: 0, events: []
    };
    if (D.geo && D.geo.length >= 3) { D.imager = buildImager(D.geo, { ...(o.imager || {}), plan: D.plan }); D.img = new Float32Array(D.imager.G); D.imgS = new Float32Array(D.imager.G); }

    function addLink(f) {
      const g = D.geo && D.geo.find(x => x.id === f.id);
      const K2 = f.amp ? f.amp.length : 0, W = Math.max(5, Math.round((f.amp ? 1 : 1.5) * rate));
      const L = { id: f.id, a: g && g.a, b: g && g.b, K: K2, W, win: new Float32Array(W * Math.max(1, K2)), wi: 0, wn: 0, rej: 0, dAvg: 0, s: 0, s0: 0, cal: [], r: 1,
        mean: K2 ? new Float32Array(K2) : null, dev: K2 ? new Float32Array(K2) : null, raw: [], rssi: null, rwin: [],
        bacc: K2 ? new Float32Array(K2 >> 1) : null, bk: 0, bring: K2 ? new Float32Array(BN * (K2 >> 1)) : null, bi: 0, bn: 0, bconf: 0, brate: 0 };
      D.links.push(L); D.byId.set(f.id, L);
      if (D.geo) D.links.sort((p, q) => D.geo.findIndex(x => x.id === p.id) - D.geo.findIndex(x => x.id === q.id));
      return L;
    }

    function pushCSI(L, amp) {
      const Kk = L.K, v = new Float32Array(Kk);
      // амплитуда, нормированная на среднюю по поднесущим (убирает АРУ); ×100 — в процентах
      let cm = 0; for (let k = 0; k < Kk; k++) cm += amp[k];
      cm = Kk / (cm || 1e-12); for (let k = 0; k < Kk; k++) v[k] = 100 * amp[k] * cm;
      if (L.n0) { // битый пакет — резкий скачок сразу по всем поднесущим относительно среднего
        let d = 0; for (let k = 0; k < Kk; k++) d += Math.abs(v[k] - L.mean[k]); d /= Kk;
        if (L.wn >= L.W && d > 4 * L.dAvg + 12 && L.rej < 5) { D.rejected++; L.rej++; return; }
        L.rej = 0; L.dAvg = L.dAvg ? 0.95 * L.dAvg + 0.05 * d : d;
      }
      L.win.set(v, L.wi * Kk); L.wi = (L.wi + 1) % L.W; if (L.wn < L.W) L.wn++;
      let s = 0;
      for (let k = 0; k < Kk; k++) {
        let m = 0, q = 0; for (let w = 0; w < L.wn; w++) { const x = L.win[w * Kk + k]; m += x; q += x * x; }
        m /= L.wn; s += Math.sqrt(Math.max(0, q / L.wn - m * m));
        L.mean[k] = L.n0 ? 0.985 * L.mean[k] + 0.015 * v[k] : v[k]; L.dev[k] = v[k] - L.mean[k];
      }
      L.n0 = 1; L.s = s / Kk;
      // дыхание: прореживание до 5 Гц, каждая вторая поднесущая
      const H = Kk >> 1;
      for (let k = 0; k < H; k++) L.bacc[k] += v[2 * k];
      if (++L.bk === BDEC) { for (let k = 0; k < H; k++) { L.bring[L.bi * H + k] = L.bacc[k] / BDEC; L.bacc[k] = 0; } L.bk = 0; L.bi = (L.bi + 1) % BN; if (L.bn < BN) L.bn++; }
    }
    function pushRSSI(L, rssi) {
      L.raw.push(rssi); if (L.raw.length > 7) L.raw.shift();
      const x = L.raw.length >= 5 ? hampel(L.raw) : rssi;
      L.rssi = x; L.rwin.push(x); if (L.rwin.length > L.W) L.rwin.shift();
      L.wn = L.rwin.length;
      const m = L.rwin.reduce((a, b) => a + b, 0) / L.wn;
      L.s = Math.sqrt(L.rwin.reduce((a, b) => a + (b - m) * (b - m), 0) / L.wn);
    }

    function breathe(L) {
      const H = L.K >> 1; if (!H || L.bn < BN) return;
      const spec = new Float64Array(btab.length), x = new Float64Array(BN);
      for (let k = 0; k < H; k++) {
        let sx = 0, sxy = 0, tot = 0;
        for (let n = 0; n < BN; n++) { x[n] = L.bring[((L.bi + n) % BN) * H + k]; sx += x[n]; sxy += x[n] * (n - (BN - 1) / 2); }
        const m = sx / BN, sl = sxy / (BN * (BN * BN - 1) / 12);
        for (let n = 0; n < BN; n++) { x[n] -= m + sl * (n - (BN - 1) / 2); x[n] *= 0.5 - 0.5 * Math.cos(2 * Math.PI * n / (BN - 1)); tot += x[n] * x[n]; }
        if (tot <= 0) continue;
        for (let b = 0; b < btab.length; b++) { const [c, s] = btab[b]; let a = 0, q = 0; for (let n = 0; n < BN; n++) { a += x[n] * c[n]; q += x[n] * s[n]; } spec[b] += (a * a + q * q) / tot; }
      }
      let ref = 0; for (let b = RLO - BLO; b <= RHI - BLO; b++) ref += spec[b]; ref /= (RHI - RLO + 1);
      let pk = 0, pb = 0; for (let b = 0; b <= BHI - BLO; b++) if (spec[b] > pk) { pk = spec[b]; pb = b; }
      L.bconf = ref > 0 ? pk / ref : 0;
      const y0 = spec[Math.max(0, pb - 1)], y1 = spec[pb], y2 = spec[pb + 1], den = y0 - 2 * y1 + y2;
      const off = den < 0 ? Math.max(-0.5, Math.min(0.5, 0.5 * (y0 - y2) / den)) : 0;
      L.brate = (pb + BLO + off) * (rate / BDEC) / BN * 60;
    }

    function setBase(L) {
      const m = median(L.cal), sd = Math.sqrt(L.cal.reduce((a, b) => a + (b - m) * (b - m), 0) / Math.max(1, L.cal.length));
      L.s0 = m; L.den = Math.max(0.1 * m + 3 * sd, D.csi ? 0.2 : 0.25); L.cal = [];
    }
    const TH = { csi: 1.6, rssi: 2.5, breath: 4.5, img: 0.55 };

    D.push = function (f) {
      D.t = f.t; D.n++;
      for (const lf of f.links) {
        const L = D.byId.get(lf.id) || addLink(lf);
        if (lf.amp && L.K === lf.amp.length) { D.csi = true; pushCSI(L, lf.amp); } else if (lf.rssi != null) { if (D.csi == null) D.csi = false; if (!L.K) pushRSSI(L, lf.rssi); }
        L.rssiLast = lf.rssi;
      }
      const ready = D.links.length && D.links.every(L => L.wn >= L.W);
      if (D.state === 'cal') {
        if (D.calStart == null) D.calStart = D.t;
        if (D.t - D.calStart > WARM && ready) { for (const L of D.links) L.cal.push(L.s); D.cal++; }
        if (D.t - D.calStart >= WARM + calSec && D.cal >= 3) {
          for (const L of D.links) setBase(L);
          D.state = 'empty'; D.emptySince = D.t; D.log('empty');
        }
        return D;
      }
      for (const L of D.links) {
        if (!L.s0) { L.cal = [L.s]; setBase(L); }
        L.r = (L.s - L.s0) / L.den; // «во сколько раз сильнее обычного шума пары»
      }
      // одна шумная пара не поднимает тревогу: при многих парах берём 2-ю…4-ю по силе
      const rs = D.links.map(L => L.r).sort((a, b) => b - a), top = rs.length >= 5 ? rs.slice(1, 4) : rs.slice(0, 1);
      const raw = top.reduce((a, b) => a + b, 0) / top.length;
      D.score = 0.7 * D.score + 0.3 * raw;
      const thr = (D.csi ? TH.csi : TH.rssi) / D.sens;

      if (D.csi && D.t - D.lastBreath >= 2) {
        D.lastBreath = D.t;
        let best = null; for (const L of D.links) { breathe(L); if (!best || L.bconf > best.bconf) best = L; }
        if (best) D.breath = { rate: best.brate, conf: best.bconf, link: best.id };
      }
      const b0 = D.links[0];
      D.breath.fill = b0 && b0.K ? b0.bn / BN : 0;

      const prev = D.state;
      if (D.score > thr) { D.state = 'motion'; D.holdUntil = D.t + 1.5; }
      else if (D.t < D.holdUntil) D.state = 'motion';
      else if (D.csi && D.breath.conf > TH.breath / Math.sqrt(D.sens)) D.state = 'still';
      else D.state = 'empty';
      // дыхание ищем только в спокойных 25 с: движение сбрасывает накопленное окно
      if (D.state === 'motion') { D.breath.conf = 0; for (const L of D.links) { L.bn = 0; L.bconf = 0; } }
      if (D.state === 'empty' && prev !== 'empty') D.emptySince = D.t;
      // медленная подстройка «пустой комнаты» (дрейф, сдвинутая мебель)
      if (D.state === 'empty' && D.t - D.emptySince > 10) for (const L of D.links) L.s0 += (L.s - L.s0) * 0.0015;

      D.level = Math.max(0, Math.min(1, D.score / (thr * 2.5)));
      if (D.imager) {
        const y = D.links.map(L => Math.sqrt(Math.max(0, L.r - 0.5)));
        D.imager.image(y, D.img);
        const a = D.state === 'motion' ? 0.35 : 0.08; // карта гаснет, когда движение прекратилось
        for (let g = 0; g < D.imager.G; g++) D.imgS[g] += ((D.state === 'motion' ? D.img[g] : 0) - D.imgS[g]) * a;
        D.peaks = D.state === 'motion' ? findPeaks(D.imgS, D.imager, TH.img) : [];
      }
      const z = D.zone, pk = D.peaks[0];
      const inZ = D.state === 'motion' && D.imager && !!z && D.peaks.some(p => inZone(z, p.x, p.y));
      // дребезг: тревога после 0,4 с подряд в зоне, отбой — после 1,2 с без неё
      D.zoneT = inZ ? Math.max(0, D.zoneT || 0) + (D.t - (D.lastT || D.t)) : Math.min(0, D.zoneT || 0) - (D.t - (D.lastT || D.t));
      const hit = D.zoneHit ? D.zoneT > -1.2 : D.zoneT >= 0.4;
      D.lastT = D.t;
      if (hit && !D.zoneHit) D.log('zone', pk && roomAt(pk.x, pk.y, D.plan));
      D.zoneHit = hit;
      if (D.state !== prev) D.log(D.state, D.state === 'motion' && pk ? roomAt(pk.x, pk.y, D.plan) : D.state === 'still' ? Math.round(D.breath.rate) : null);
      return D;
    };
    D.log = function (type, arg) { D.events.unshift({ t: D.t, type, arg }); if (D.events.length > 60) D.events.pop(); };
    D.calibrate = function (sec) {
      D.state = 'cal'; D.cal = 0; if (sec) calSec = sec; D.calStart = null; D.score = 0; D.holdUntil = 0;
      for (const L of D.links) { L.cal = []; L.bn = 0; L.bconf = 0; }
      D.breath = { rate: 0, conf: 0, link: null, fill: 0 }; D.peaks = []; if (D.imgS) D.imgS.fill(0);
    };
    D.calProgress = () => D.state !== 'cal' ? 1 : D.calStart == null ? 0 : Math.max(0, Math.min(1, (D.t - D.calStart - WARM) / calSec));
    return D;
  }

  function findPeaks(img, im, thr) {
    let mx = 0; for (let g = 0; g < im.G; g++) if (img[g] > mx) mx = img[g];
    if (mx < thr) return [];
    const out = [];
    for (let j = 0; j < im.ny; j++) for (let i = 0; i < im.nx; i++) {
      const g = j * im.nx + i, v = img[g];
      if (v < Math.max(thr, mx * 0.9)) continue;
      let ok = true;
      for (let dj = -1; dj <= 1 && ok; dj++) for (let di = -1; di <= 1; di++) {
        const ii = i + di, jj = j + dj; if ((di || dj) && ii >= 0 && jj >= 0 && ii < im.nx && jj < im.ny && img[jj * im.nx + ii] > v) { ok = false; break; }
      }
      const x = (i + 0.5) * im.cell, y = (j + 0.5) * im.cell;
      // вплотную к наружной стене человек не стоит — такие пики считаем боковыми лепестками
      if (ok && x > 0.3 && y > 0.3 && x < im.plan.w - 0.3 && y < im.plan.h - 0.3) out.push({ x, y, v });
    }
    out.sort((a, b) => b.v - a.v);
    const sel = [];
    for (const p of out) if (sel.length < 2 && sel.every(q => dist(p.x, p.y, q.x, q.y) > 1.4)) sel.push(p);
    return sel;
  }

  return { RATE, K, SC, LAMBDA, PLAN, SETUPS, rng, roomAt, makePlan, inZone, wallLoss, linksOf, createSim, createDetector, buildImager, hampel, median };
});
