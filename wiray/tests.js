/* WI·RAY — автотесты ядра. В браузере: tests.html; в Node: node wiray/tests.js */
(function (root) {
  'use strict';
  const W = typeof module === 'object' && module.exports ? require('./engine.js') : root.WiRay;

  // прогон сценария: калибровка в пустой квартире, затем sec секунд сценария
  function scenario(o) {
    const sim = W.createSim({ setup: o.setup || 'mesh', seed: o.seed || 3, glitch: o.glitch });
    sim.setScenario('empty');
    const det = W.createDetector({ geometry: sim.csi ? sim.geometry : null, rate: o.rate, sens: o.sens });
    const every = o.every || 1;
    let i = 0;
    const step = () => { const f = sim.step(); if (i++ % every === 0) det.push(f); };
    for (let k = 0; k < 9 * 20; k++) step();
    const calibrated = det.state !== 'cal';
    if (o.scen) sim.setScenario(o.scen);
    const r = { calibrated, n: 0, motion: 0, still: 0, empty: 0, zone: 0, err: [], two: 0, rates: [], sim, det };
    for (let k = 0; k < (o.sec || 60) * 20; k++) {
      step();
      if (k < 60 || (k % every)) continue;
      r.n++; r[det.state]++; if (det.zoneHit) r.zone++;
      const pk = det.peaks[0];
      if (pk && sim.people.length && sim.people.some(p => p.moving)) r.err.push(Math.min(...sim.people.map(p => Math.hypot(p.x - pk.x, p.y - pk.y))));
      if (det.peaks.length >= 2) r.two++;
      if (det.state === 'still') r.rates.push(det.breath.rate);
    }
    r.med = r.err.length ? W.median(r.err) : Infinity;
    return r;
  }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

  const TESTS = [
    ['Фильтр Хампеля убирает одиночный выброс RSSI', () => {
      const ok = W.hampel([-50, -51, -50, -50, -51, -50, -68]) === -50 && W.hampel([-50, -51, -50, -50, -51, -50, -52]) === -52;
      return [ok, ''];
    }],
    ['Стена ослабляет в 0,6 раза, дверь в 0,8, в одной комнате — 1', () => {
      const a = W.wallLoss(1, 1, 7, 1), d = W.wallLoss(4, 2.45, 6, 2.45), n = W.wallLoss(1, 1, 4, 4);
      return [Math.abs(a - 0.6) < 1e-9 && Math.abs(d - 0.8) < 1e-9 && n === 1, `${a} ${d} ${n}`];
    }],
    ['Симуляция воспроизводима при одинаковом зерне', () => {
      const a = W.createSim({ seed: 5 }), b = W.createSim({ seed: 5 });
      a.setScenario('walk'); b.setScenario('walk');
      let fa, fb; for (let i = 0; i < 100; i++) { fa = a.step(); fb = b.step(); }
      return [fa.links[3].amp[10] === fb.links[3].amp[10] && a.people[0].x === b.people[0].x, ''];
    }],
    ['CSI: пустая квартира, 3 × 60 с — ни одной ложной тревоги', () => {
      const rs = [3, 11, 21].map(seed => scenario({ seed, scen: 'empty' }));
      return [rs.every(r => r.calibrated && r.motion === 0 && r.still === 0), rs.map(r => `тревога ${r.motion}, «кто-то есть» ${r.still}`).join('; ')];
    }],
    ['CSI: человек ходит — движение в ≥ 85 % кадров', () => {
      const rs = [3, 11].map(seed => scenario({ seed, scen: 'walk' }));
      return [rs.every(r => r.motion / r.n >= 0.85), rs.map(r => pct(r.motion, r.n) + ' %').join(', ')];
    }],
    ['CSI: карта находит идущего человека, медиана ошибки < 0,9 м', () => {
      const rs = [3, 11, 21].map(seed => scenario({ seed, scen: 'walk' }));
      return [rs.every(r => r.med < 0.9), rs.map(r => r.med.toFixed(2) + ' м').join(', ')];
    }],
    ['CSI: движение за закрытой дверью → тревога в ≥ 80 % кадров', () => {
      const rs = [3, 11].map(seed => scenario({ seed, scen: 'behind' }));
      const ev = rs.every(r => r.det.events.some(e => e.type === 'zone'));
      return [ev && rs.every(r => r.zone / r.n >= 0.8 && r.med < 1.2), rs.map(r => `${pct(r.zone, r.n)} %, ошибка ${r.med.toFixed(2)} м`).join('; ')];
    }],
    ['CSI: ходьба по гостиной не поднимает тревогу «за дверью» (≤ 10 %)', () => {
      const rs = [3, 5, 11].map(seed => scenario({ seed, scen: 'walk' }));
      return [rs.every(r => r.zone / r.n <= 0.1), rs.map(r => pct(r.zone, r.n) + ' %').join(', ')];
    }],
    ['CSI: двое — на карте два пятна хотя бы иногда', () => {
      const r = scenario({ seed: 3, scen: 'two' });
      return [r.motion / r.n > 0.9 && r.two / r.n >= 0.15, `два пика в ${pct(r.two, r.n)} % кадров`];
    }],
    ['CSI: человек сидит — «кто-то есть» по дыханию, частота ±2 вдоха/мин', () => {
      const rs = [3, 11].map(seed => scenario({ seed, scen: 'still', sec: 70 }));
      const ok = rs.every(r => {
        const truth = r.sim.people[0].breath * 60, est = W.median(r.rates);
        r.note = `${pct(r.still, r.n)} % кадров, ${est.toFixed(1)} при истинных ${truth.toFixed(1)}`;
        return r.motion === 0 && r.still / r.n >= 0.5 && Math.abs(est - truth) <= 2;
      });
      return [ok, rs.map(r => r.note).join('; ')];
    }],
    ['CSI: 5 % битых пакетов отбрасываются, ложных тревог нет', () => {
      const r = scenario({ seed: 7, scen: 'empty', glitch: 0.05 });
      return [r.motion === 0 && r.det.rejected > 1000, `отброшено ${r.det.rejected}`];
    }],
    ['RSSI (ноутбук): пустая квартира — ложных тревог нет', () => {
      const rs = [3, 11, 21].map(seed => scenario({ setup: 'laptop', seed, scen: 'empty' }));
      return [rs.every(r => r.motion === 0), rs.map(r => r.motion).join(', ')];
    }],
    ['RSSI (ноутбук): ходьба видна, когда человек пересекает линию (≥ 20 % кадров)', () => {
      const rs = [3, 11].map(seed => scenario({ setup: 'laptop', seed, scen: 'walk' }));
      return [rs.every(r => r.motion / r.n >= 0.2), rs.map(r => pct(r.motion, r.n) + ' %').join(', ')];
    }],
    ['RSSI (ноутбук): за стеной почти не видно (≤ 10 %) — как и обещано в «пределах»', () => {
      const rs = [3, 11].map(seed => scenario({ setup: 'laptop', seed, scen: 'behind' }));
      return [rs.every(r => r.motion / r.n <= 0.1), rs.map(r => pct(r.motion, r.n) + ' %').join(', ')];
    }],
    ['RSSI 2 раза в секунду (Windows): калибровка по времени, движение всё равно видно', () => {
      const r = scenario({ setup: 'laptop', seed: 3, scen: 'walk', rate: 2, every: 10, sec: 90 });
      return [r.calibrated && r.motion > 0, `откалибровано: ${r.calibrated}, тревога в ${pct(r.motion, r.n)} %`];
    }],
    ['Томограф: идеальный отпечаток клетки даёт пик ровно в ней', () => {
      const sim = W.createSim({ setup: 'mesh' }), im = W.buildImager(sim.geometry);
      // y = отпечаток клетки (5, 3): считаем его через сам томограф с единичными векторами
      const L = sim.geometry.length, g0 = 12 * im.nx + 20, fp = new Float32Array(L);
      for (let q = 0; q < L; q++) { const e = new Float32Array(L); e[q] = 1; fp[q] = im.image(e)[g0]; }
      const out = im.image(fp); let best = 0; for (let g = 1; g < im.G; g++) if (out[g] > out[best]) best = g;
      return [best === g0 && out[g0] > 0.999, `пик в клетке ${best}, ожидалась ${g0}`];
    }],
    ['Кадры из JSON (обычные массивы, как от wiray.py) обрабатываются так же', () => {
      const sim = W.createSim({ setup: 'mesh', seed: 3 }); sim.setScenario('empty');
      const a = W.createDetector({ geometry: sim.geometry }), b = W.createDetector({ geometry: sim.geometry });
      for (let i = 0; i < 300; i++) { const f = sim.step(); a.push(f); b.push(JSON.parse(JSON.stringify({ t: f.t, links: f.links.map(l => ({ id: l.id, rssi: l.rssi, amp: Array.from(l.amp) })) }))); }
      return [a.state === b.state && Math.abs(a.score - b.score) < 1e-6, `${a.state}/${b.state}`];
    }]
  ];

  // «Моя квартира»: редактор плана и симуляция на своём плане (как у владельца: роутер и компьютер посередине)
  const MP = typeof module === 'object' && module.exports ? require('./myplan.js') : root.WiRayMyPlan;
  function minePlan(withEsp) { const p = MP.template(); return withEsp ? MP.suggestEsp(p) : p; }
  function mineRun(plan, scen, seed) {
    const sim = W.createSim({ plan, seed }); sim.setScenario('empty');
    const det = W.createDetector({ plan: sim.plan, geometry: sim.csi ? sim.geometry : null });
    for (let i = 0; i < 180; i++) det.push(sim.step());
    sim.setScenario(scen);
    const r = { n: 0, motion: 0, zone: 0, err: [] };
    for (let i = 0; i < 1200; i++) {
      det.push(sim.step()); if (i < 60) continue;
      r.n++; if (det.state === 'motion') r.motion++; if (det.zoneHit) r.zone++;
      const pk = det.peaks[0]; if (pk && sim.people.some(p => p.moving)) r.err.push(Math.min(...sim.people.map(p => Math.hypot(p.x - pk.x, p.y - pk.y))));
    }
    r.med = r.err.length ? W.median(r.err) : Infinity; return r;
  }
  TESTS.push(
    ['План: дверь вырезает проём в стене, стены ложатся ровно с шагом 25 см', () => {
      let p = { ...MP.template(), walls: [] };
      p = MP.addSegment(p, 1.02, 3.1, 6.9, 3.2, 'wall');
      p = MP.addSegment(p, 2.6, 3.05, 3.4, 3.0, 'door');
      const w = p.walls.filter(q => q.kind === 'wall').map(q => [q.x0, q.x1, q.y0].join('/')).sort(), d = p.walls.find(q => q.kind === 'door');
      return [w.join(' ') === '1/2.5/3 3.5/7/3' && d.x0 === 2.5 && d.x1 === 3.5, w.join(' ') + ' | ' + [d.x0, d.x1].join('–')];
    }],
    ['План: битые данные из памяти браузера не ломают страницу', () => {
      const p = MP.normalize({ w: 'abc', h: 999, walls: [{ x0: -5, y0: 1, x1: 'x', y1: 1 }, null].filter(Boolean), nodes: [{ id: 5 }, { id: 'esp1', kind: 'evil', x: 1e9, y: 2 }], zone: 'zzz' });
      return [p.w === 8 && p.h === 30 && p.nodes.some(n => n.kind === 'router') && p.nodes.some(n => n.kind === 'pc') && p.nodes.find(n => n.id === 'esp1').kind === 'esp' && p.zone === null, JSON.stringify(p).slice(0, 80)];
    }],
    ['План: пары живого сигнала находят свои точки, неизвестные — просятся на план', () => {
      const p = MP.addNode(MP.template(), 'ttyUSB0·ee:ff', 'esp', 1, 1), g = MP.linkGeometry(p, ['router-pc', 'ttyUSB0·ee:ff', 'COM4']);
      return [g.geo.length === 2 && g.missing.join() === 'COM4' && g.geo[1].b.x === 1, `${g.geo.length} на плане, нет: ${g.missing}`];
    }],
    ['Моя квартира, только роутер + компьютер рядом: тревог в пустой нет, ходьба видна редко (честно)', () => {
      const e = mineRun(minePlan(false), 'empty', 3), w = mineRun(minePlan(false), 'walk', 3);
      return [e.motion === 0 && w.motion / w.n < 0.5, `пусто: ${e.motion}, ходьба видна в ${pct(w.motion, w.n)} %`];
    }],
    ['Моя квартира + 6 датчиков: люди на плане (ошибка < 1,2 м), тревога за дверью ≥ 80 %', () => {
      const p = minePlan(true), e = mineRun(p, 'empty', 3), w = mineRun(p, 'walk', 3), b = mineRun(p, 'behind', 11);
      return [e.motion === 0 && w.motion / w.n > 0.9 && w.med < 1.2 && b.zone / b.n >= 0.8, `пусто ${e.motion}; ходьба ${pct(w.motion, w.n)} %, ошибка ${w.med.toFixed(2)} м; за дверью ${pct(b.zone, b.n)} %`];
    }]
  );

  function run(onRow) {
    const rows = [];
    for (const [name, fn] of TESTS) {
      const t0 = Date.now(); let ok = false, note = '';
      try { [ok, note] = fn(); } catch (e) { note = 'ошибка: ' + e.message; }
      const row = { name, status: ok ? 'pass' : 'fail', note, ms: Date.now() - t0 };
      rows.push(row); if (onRow) onRow(row);
    }
    return { rows, pass: rows.filter(r => r.status === 'pass').length, fail: rows.filter(r => r.status === 'fail').length, done: true };
  }

  // в браузере — по одному тесту за раз, чтобы страница не замирала
  function runAsync(onRow, done) {
    const rows = []; let i = 0;
    (function next() {
      if (i >= TESTS.length) { done({ rows, pass: rows.filter(r => r.status === 'pass').length, fail: rows.filter(r => r.status === 'fail').length, done: true }); return; }
      const [name, fn] = TESTS[i++], t0 = Date.now(); let ok = false, note = '';
      try { [ok, note] = fn(); } catch (e) { note = 'ошибка: ' + e.message; }
      const row = { name, status: ok ? 'pass' : 'fail', note, ms: Date.now() - t0 };
      rows.push(row); onRow(row); setTimeout(next, 30);
    })();
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { run, count: TESTS.length };
    if (require.main === module) {
      const r = run(row => console.log((row.status === 'pass' ? '✓ ' : '✗ ') + row.name + (row.note ? '  — ' + row.note : '') + `  (${row.ms} мс)`));
      console.log(`\n${r.pass} пройдено, ${r.fail} ошибок`); process.exit(r.fail ? 1 : 0);
    }
  } else root.WiRayTests = { run, runAsync, count: TESTS.length };
})(typeof self !== 'undefined' ? self : this);
