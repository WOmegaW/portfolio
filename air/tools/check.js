/* Полная проверка air/ в Chromium (Playwright):
 *   1) tests.html — автотесты кодера/декодера (шум, эхо, скорости);
 *   2) «живой» приём: WAV с тремя кадрами подаётся как микрофон → сообщения появляются в чате;
 *   3) десктоп 1440×900 и iPhone 13: нет горизонтальной прокрутки и ошибок в консоли.
 * Запуск из корня репозитория:  python3 -m http.server 8765 &  затем  node air/tools/check.js */
const { chromium, devices } = require('playwright');
const M = require('../modem.js');
const fs = require('fs'), os = require('os'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/air/';

function wav(file) {
  const sr = 48000, parts = [], sil = s => new Float32Array(Math.round(s * sr));
  parts.push(sil(1.5), M.synth({ band: 'audible', speed: 1, type: 0, id: 42, payload: M.utf8('Привет из воздуха!') }, sr), sil(3.5),
    M.synth({ band: 'ultra', speed: 2, type: 2, id: 43, payload: Uint8Array.from({ length: 32 }, (_, i) => i * 7 & 255) }, sr), sil(3.5),
    M.synth({ band: 'ultra', speed: 1, type: 1, id: 44, payload: M.utf8('{"cmd":"unlock","door":3}') }, sr), sil(20));
  const n = parts.reduce((a, p) => a + p.length, 0), b = Buffer.alloc(44 + n * 2);
  let o = 44;
  for (const p of parts) for (const v of p) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, 0.5 * v + (Math.random() - 0.5) * 0.004)) * 32767), o); o += 2; }
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  fs.writeFileSync(file, b);
}

(async () => {
  const file = path.join(os.tmpdir(), 'air-mic.wav'); wav(file);
  const br = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + file] });
  let fail = 0;
  const check = (ok, msg) => { console.log((ok ? '✓ ' : '✗ ') + msg); if (!ok) fail++; };

  const tp = await br.newPage();
  await tp.goto(BASE + 'tests.html');
  await tp.waitForFunction(() => window.__AIR_TESTS && window.__AIR_TESTS.done, null, { timeout: 300000 });
  const r = await tp.evaluate(() => window.__AIR_TESTS);
  r.rows.filter(x => x.status !== 'pass').forEach(x => console.log('   ', x.status, x.name, x.note || ''));
  check(r.fail === 0, `автотесты модема: ${r.pass} пройдено, ${r.fail} ошибок, стресс не прошли: ${r.info}`);

  for (const [name, opt] of [['десктоп 1440×900', { viewport: { width: 1440, height: 900 } }], ['iPhone 13', devices['iPhone 13']]]) {
    const c = await br.newContext({ ...opt, permissions: ['microphone'], locale: 'ru-RU' });
    // пособие для новичка: открывается само, листается до конца, больше не появляется, «?» открывает снова
    {
      const tc = await br.newContext({ ...opt, locale: 'ru-RU' }), t = await tc.newPage(), terr = [];
      t.on('pageerror', e => terr.push(e.message));
      await t.goto(BASE);
      const shown = await t.waitForSelector('.tour-card', { timeout: 5000 }).then(() => true, () => false);
      let steps = 0, offscreen = [];
      while (shown && await t.isVisible('.tour') && steps < 15) {
        await t.waitForTimeout(700);
        const box = await t.evaluate(() => { const r = document.querySelector('.tour-card').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight, document.querySelector('.tour-n').textContent]; });
        if (box[0] < 0 || box[1] < 0 || box[2] > box[4] + 1 || box[3] > box[5] + 1) offscreen.push(box[6]);
        if (steps === 3) await t.screenshot({ path: path.join(os.tmpdir(), `air-tour-${name.startsWith('iPhone') ? 'iphone' : 'desk'}.png`) });
        await t.click('.tour [data-a="next"]'); steps++;
      }
      check(shown && steps === 9 && !offscreen.length, `${name}: пособие открылось само, 9 шагов, карточка в пределах экрана ${offscreen.join(',')}`);
      await t.reload(); await t.waitForTimeout(1200);
      check(!(await t.isVisible('.tour')), `${name}: при повторном заходе пособие не мешает`);
      await t.click('#helpB'); await t.click('.lang button[data-lang="en"]'); await t.waitForTimeout(300);
      check(await t.isVisible('.tour-card') && (await t.textContent('#tourT')).startsWith('Hi!'), `${name}: кнопка «?» открывает пособие, язык переключается`);
      await t.keyboard.press('Escape');
      check(!(await t.isVisible('.tour')) && !terr.length, `${name}: Esc закрывает, ошибок нет ${terr.join(' ')}`);
      await tc.close();
    }
    await c.addInitScript(() => { try { localStorage.setItem('air.tour', '1'); } catch (e) { /* */ } });
    const p = await c.newPage(), errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE);
    await p.waitForTimeout(400);
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: нет горизонтальной прокрутки`);
    await p.click('#listen');
    const got = await p.waitForFunction(() => document.querySelectorAll('.msg.in').length >= 3, null, { timeout: 30000 }).then(() => true, () => false);
    const text = await p.textContent('#log');
    check(got && text.includes('Привет из воздуха!'), `${name}: принят текст из «микрофона»`);
    check((await p.textContent('#keyGot')).startsWith('00 07 0E 15'), `${name}: принят криптоключ`);
    check((await p.textContent('#jsonOut')).includes('"unlock"'), `${name}: принят JSON`);
    await p.fill('#chatIn', 'тест'); await p.click('#chatB'); await p.waitForTimeout(800);
    check(/%/.test(await p.textContent('#txv')), `${name}: передача идёт`);
    // MP3: сделать файл на одной странице → открыть его на другой
    await p.fill('#chatIn', 'Через интернет, файлом ✓');
    await p.click('#mkMp3');
    await p.waitForSelector('#fSave', { timeout: 20000 });
    const mp3 = await p.evaluate(async () => { const r = await fetch(document.querySelector('#fSave').href); return Array.from(new Uint8Array(await r.arrayBuffer())); });
    const fname = await p.getAttribute('#fSave', 'download');
    check(mp3.length > 10000 && /^airgap-text-\d{4}\.mp3$/.test(fname), `${name}: MP3 создан ${fname} (${Math.round(mp3.length / 1024)} КБ)`);
    const q = await c.newPage();
    q.on('pageerror', e => errs.push(e.message));
    await q.goto(BASE);
    await q.setInputFiles('#openF', { name: fname, mimeType: 'audio/mpeg', buffer: Buffer.from(mp3) });
    await q.waitForSelector('#fileRes.ok', { timeout: 30000 }).catch(() => {});
    check((await q.textContent('#log')).includes('Через интернет, файлом ✓'), `${name}: файл открыт, сообщение прочитано`);
    await q.setInputFiles('#openF', { name: 'bad.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from(mp3.map((v, i) => i > 3000 && i % 7 === 0 ? v ^ 0x55 : v)) });
    await q.waitForSelector('#fileRes.err, #fileRes.warn, #fileRes.ok', { timeout: 30000 }).catch(() => {});
    check(await q.isVisible('#fAsk'), `${name}: испорченный файл → кнопка «Попросить прислать заново» (${await q.textContent('#fileRes')})`);
    // почти неслышный MP3
    await p.click('#band button[data-v="ultra"]');
    await p.fill('#chatIn', 'Неслышно, файлом');
    await p.click('#mkMp3');
    await p.waitForFunction(() => /ultra/.test((document.querySelector('#fSave') || {}).download || ''), null, { timeout: 20000 });
    const ultra = await p.evaluate(async () => { const r = await fetch(document.querySelector('#fSave').href); return Array.from(new Uint8Array(await r.arrayBuffer())); });
    await q.setInputFiles('#openF', { name: 'airgap-ultra.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from(ultra) });
    await q.waitForSelector('#fileRes.ok', { timeout: 30000 }).catch(() => {});
    const ulog = await q.textContent('#log');
    check(ulog.includes('Неслышно, файлом') && /17–19/.test(ulog), `${name}: почти неслышный MP3 (${Math.round(ultra.length / 1024)} КБ) открыт и прочитан`);
    await p.click('#band button[data-v="audible"]');
    await q.close();
    for (const l of ['es', 'en', 'ru']) await p.click(`.lang button[data-lang="${l}"]`);
    check(errs.length === 0, `${name}: нет ошибок в консоли ${errs.join(' ')}`);
    await c.close();
  }
  await br.close();
  console.log(fail ? `\nОШИБОК: ${fail}` : '\nВсё хорошо.');
  process.exit(fail ? 1 : 0);
})();
