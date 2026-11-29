/* Полная проверка wiray/ в Chromium (Playwright):
 *   1) tests.html — автотесты ядра;  2) python3 -m unittest — программа wiray.py;
 *   3) демо на десктопе 1440×900 и iPhone 13: калибровка, движение, дверь, касание плана, языки, нет прокрутки вбок и ошибок;
 *   4) живой режим: wiray.py --replay (запись CSI из симуляции) → страница подключается, калибруется и видит движение.
 * Запуск из корня репозитория:  python3 -m http.server 8765 &  затем  node wiray/tools/check.js */
const { chromium, devices } = require('playwright');
const { spawn, spawnSync } = require('child_process');
const W = require('../engine.js');
const fs = require('fs'), os = require('os'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/wiray/';
const ROOT = path.join(__dirname, '..');

let fail = 0;
const check = (ok, msg) => { console.log((ok ? '✓ ' : '✗ ') + msg); if (!ok) fail++; };

function recording(file) {
  // 6 пар роутер↔датчик: 25 с пусто (обратный отсчёт + калибровка), затем 30 с ходьбы
  const sim = W.createSim({ setup: 'mesh', seed: 9 }); sim.setScenario('empty');
  const keep = new Set(['router-pc', 'router-e1', 'router-e2', 'router-e3', 'router-e4', 'router-e5']);
  const out = [];
  for (let i = 0; i < 55 * 20; i++) {
    if (i === 25 * 20) sim.setScenario('walk');
    const f = sim.step();
    out.push(JSON.stringify({ links: f.links.filter(l => keep.has(l.id)).map(l => ({ id: l.id, rssi: l.rssi, amp: Array.from(l.amp, v => +(v * 1e4).toFixed(2)) })) }));
  }
  fs.writeFileSync(file, out.join('\n') + '\n');
}

(async () => {
  const py = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', path.join(ROOT, 'sensor')], { encoding: 'utf8' });
  check(py.status === 0, 'wiray.py: ' + (py.stderr.trim().split('\n').pop() || 'нет вывода'));

  const br = await chromium.launch();
  const tp = await br.newPage();
  await tp.goto(BASE + 'tests.html');
  await tp.waitForFunction(() => window.__WIRAY_TESTS && window.__WIRAY_TESTS.done, null, { timeout: 180000 });
  const r = await tp.evaluate(() => window.__WIRAY_TESTS);
  r.rows.filter(x => x.status !== 'pass').forEach(x => console.log('   ✗', x.name, x.note));
  check(r.fail === 0 && r.pass === require('../tests.js').count, `автотесты ядра в браузере: ${r.pass} пройдено, ${r.fail} ошибок`);
  await tp.close();

  for (const [name, opt] of [['десктоп 1440×900', { viewport: { width: 1440, height: 900 } }], ['iPhone 13', devices['iPhone 13']]]) {
    const c = await br.newContext({ ...opt, locale: 'ru-RU' }), p = await c.newPage(), errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE);
    await p.waitForTimeout(600);
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: нет горизонтальной прокрутки`);
    check(await p.isVisible('#ov') && (await p.textContent('#stBig')) === 'Калибровка', `${name}: сначала калибровка`);
    // сюжет: человек входит через ~8 с после калибровки
    const moved = await p.waitForFunction(() => window.__wiray.det.state === 'motion', null, { timeout: 30000 }).then(() => true, () => false);
    check(moved && (await p.textContent('#stBig')) === 'Движение' && !(await p.isVisible('#ov')), `${name}: «Сюжет» — человек вошёл, движение обнаружено`);
    // за дверью
    await p.click('#scen [data-v="behind"]');
    const door = await p.waitForFunction(() => document.querySelector('#doorCard').dataset.on === '1', null, { timeout: 15000 }).then(() => true, () => false);
    check(door && (await p.textContent('#doorBig')) === 'Движение!' && (await p.textContent('#log')).includes('за дверью'), `${name}: движение за закрытой дверью — тревога и запись в журнале`);
    // касание плана: человек идёт в левый нижний угол гостиной
    await p.click('#truth');
    const box = await p.locator('#plan').boundingBox();
    await p.mouse.click(box.x + box.width * (1.6 / 8.6), box.y + box.height * (4.3 / 6.2)); // +0,3 м — поле вокруг плана
    await p.waitForTimeout(9000);
    const st = await p.evaluate(() => { const S = window.__wiray, q = S.sim.people[0]; return { scen: S.sim.scenario, x: q.x, y: q.y }; });
    check(st.scen === 'manual' && Math.hypot(st.x - 1.3, st.y - 4.0) < 0.2, `${name}: касание плана — человек дошёл до точки (${st.x.toFixed(1)}; ${st.y.toFixed(1)})`);
    await p.screenshot({ path: path.join(os.tmpdir(), name.startsWith('iPhone') ? 'wiray-iphone.png' : 'wiray-desk.png') });
    // сидит — дыхание (нужно ~25 с спектра)
    await p.click('#scen [data-v="still"]');
    const still = await p.waitForFunction(() => window.__wiray.det.state === 'still', null, { timeout: 45000 }).then(() => true, () => false);
    check(still && /\d+ раз\/мин/.test(await p.textContent('#bVal')), `${name}: сидящий человек найден по дыханию (${await p.textContent('#bVal')})`);
    // ноутбук + роутер: RSSI, дверь «не видно»
    await p.click('#setup [data-v="laptop"]');
    await p.waitForFunction(() => window.__wiray.det.state !== 'cal', null, { timeout: 15000 });
    check((await p.textContent('#doorBig')) === 'Не видно' && (await p.textContent('#wfT')).startsWith('RSSI'), `${name}: режим «ноутбук + роутер» — RSSI, про дверь честно «не видно»`);
    await p.click('#setup [data-v="mesh"]');
    // «Моя квартира»: редактор — стена, дверь с проёмом, 6 датчиков, «Готово» → примерка на своём плане
    await p.click('#demoCtl .editB');
    const at = async (x, y) => { await p.locator('#plan').scrollIntoViewIfNeeded(); const b = await p.locator('#plan').boundingBox(); return [b.x + b.width * (x + 0.3) / 8.6, b.y + b.height * (y + 0.3) / 5.6]; };
    const drag = async (tool, a, b) => { await p.click(`#edTools [data-v="${tool}"]`); const A = await at(...a), B = await at(...b); await p.mouse.move(...A); await p.mouse.down(); await p.mouse.move(...B, { steps: 6 }); await p.mouse.up(); };
    await drag('wall', [0, 2.5], [4, 2.5]);
    await drag('door', [1.5, 2.5], [2.4, 2.5]);
    await p.click('#edSuggest');
    await drag('move', [3.25, 3], [3.5, 3.5]);
    const pl = await p.evaluate(() => window.__wiray.plan);
    const walls = pl.walls.map(w => `${w.kind}:${w.x0},${w.y0}-${w.x1},${w.y1}`);
    check(walls.includes('door:1.5,2.5-2.5,2.5') && walls.includes('wall:0,2.5-1.5,2.5') && pl.nodes.filter(n => n.kind === 'esp').length === 6 && pl.nodes.find(n => n.kind === 'pc').y === 3.5,
      `${name}: редактор — стена, дверь с проёмом, 6 датчиков, компьютер перетащен`);
    check(!(await p.isVisible('#ov')), `${name}: в редакторе план не закрыт плашкой калибровки`);
    await p.click('#edDone');
    const mine = await p.waitForFunction(() => { const S = window.__wiray; return S.setup === 'mine' && S.sim.csi && S.det.state !== 'cal'; }, null, { timeout: 15000 }).then(() => true, () => false);
    check(mine && (await p.textContent('#planNote')).startsWith('Примерка'), `${name}: «Готово» — примерка на своём плане с датчиками`);
    await p.reload(); await p.waitForTimeout(800);
    check(await p.evaluate(() => window.__wiray.plan.walls.length === 6 && window.__wiray.setup === 'mine'), `${name}: свой план сохранился после перезагрузки`);
    // языки
    await p.click('.lang [data-lang="es"]');
    check((await p.textContent('#how h2')) === 'Cómo funciona' && (await p.textContent('#stBig')) !== '', `${name}: испанский`);
    await p.click('.lang [data-lang="en"]');
    check((await p.textContent('#how h2')) === 'How it works', `${name}: английский`);
    await p.click('.lang [data-lang="ru"]');
    check((await p.textContent('#how h2')) === 'Как это работает' && (await p.textContent('#how .cell h3')) === 'Сигнал приходит десятком путей', `${name}: обратно на русский — тексты разделов вернулись`);
    // «Свой компьютер» без программы
    await p.click('#src [data-v="live"]');
    await p.waitForTimeout(1500);
    check((await p.textContent('#ovT')) === 'Нет связи с программой', `${name}: «Свой компьютер» без программы — понятное сообщение`);
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: после всех переключений прокрутки вбок нет`);
    const real = errs.filter(e => !/localhost:8787/.test(e));
    check(!real.length, `${name}: ошибок в консоли нет ${real.join(' | ')}`);
    await c.close();
  }

  // живой режим через настоящую программу
  const rec = path.join(os.tmpdir(), 'wiray-rec.jsonl'); recording(rec);
  const proc = spawn('python3', [path.join(ROOT, 'sensor', 'wiray.py'), '--replay', rec, '--no-browser'], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; proc.stdout.on('data', d => { out += d; }); proc.stderr.on('data', d => { out += d; });
  await new Promise(res => setTimeout(res, 1500));
  try {
    const c = await br.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU' }), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('http://localhost:8787/');
    const on = await p.waitForFunction(() => window.__wiray.live.on, null, { timeout: 8000 }).then(() => true, () => false);
    check(on && (await p.getAttribute('#src [data-v="live"]', 'aria-pressed')) === 'true', 'живой режим: страница с программы сама включила «Свой компьютер» и подключилась');
    check((await p.textContent('#ovT')).startsWith('Выйдите из комнаты'), 'живой режим: обратный отсчёт «выйдите из комнаты»');
    const cal = await p.waitForFunction(() => window.__wiray.det && window.__wiray.det.state === 'empty', null, { timeout: 30000 }).then(() => true, () => false);
    check(cal, 'живой режим: калибровка прошла, «никого»');
    const mot = await p.waitForFunction(() => window.__wiray.det.state === 'motion', null, { timeout: 40000 }).then(() => true, () => false);
    check(mot && (await p.textContent('#connT')).startsWith('CSI'), `живой режим: движение из записи CSI обнаружено (${await p.textContent('#connT')})`);
    await p.selectOption('#doorSel', 'router-e3'); await p.waitForTimeout(400);
    check((await p.textContent('#doorSub')).includes('router-e3'), 'живой режим: можно выбрать пару «за дверью»');
    await p.screenshot({ path: path.join(os.tmpdir(), 'wiray-live.png') });
    // датчики от программы → на свой план: появляется карта
    check(!(await p.isHidden('#planNote')) && (await p.textContent('#planNote')).includes('датчики, которых нет на плане'), 'живой режим: подсказывает поставить датчики на план');
    await p.click('#liveCtl .editB');
    const chips = await p.locator('#edLinkList button').count();
    for (let i = 0; i < chips; i++) await p.locator('#edLinkList button').first().click();
    await p.click('#edDone');
    const map = await p.waitForFunction(() => window.__wiray.det.imager && window.__wiray.liveGeo && !window.__wiray.liveGeo.missing.length, null, { timeout: 5000 }).then(() => true, () => false);
    check(chips === 5 && map && (await p.textContent('#ovT')).startsWith('Выйдите из комнаты'), `живой режим: ${chips} датчиков поставлены на план — карта включилась, новая калибровка`);
    check(!errs.length, `живой режим: ошибок нет ${errs.join(' | ')}`);
    // страница с сайта (другой адрес) тоже подключается к программе
    const p2 = await c.newPage();
    await p2.goto(BASE);
    await p2.click('#src [data-v="live"]');
    const on2 = await p2.waitForFunction(() => window.__wiray.live.on, null, { timeout: 8000 }).then(() => true, () => false);
    check(on2, 'страница с сайта подключается к программе на ws://localhost:8787');
    await c.close();
  } finally {
    proc.kill();
  }
  if (fail) console.log(out);
  await br.close();
  console.log(fail ? `\n${fail} проверок не прошли` : '\nВсе проверки пройдены');
  process.exit(fail ? 1 : 0);
})();
