/* Самопроверка модема в браузере: синтез → «комната» (эхо) → шум → декодирование.
 * Результат: таблица на странице и window.__AIR_TESTS = {done, pass, fail, rows}. */
(function () {
  'use strict';
  const M = window.AirModem;
  let seed = 20261128;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const gauss = () => { const u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  function room(sig, sr, rt) {
    if (!rt) return sig;
    const taps = [[0, 1]];
    for (let i = 0; i < 60; i++) { const d = 0.002 + rnd() * rt; taps.push([Math.round(d * sr), (rnd() * 2 - 1) * 0.5 * Math.pow(10, -3 * d / rt)]); }
    const o = new Float32Array(sig.length + Math.round(rt * sr));
    for (const [d, g] of taps) for (let i = 0; i < sig.length; i++) o[i + d] += g * sig[i];
    return o;
  }
  function resample(x, ratio) {
    const n = Math.floor(x.length * ratio), o = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / ratio, k = Math.floor(t), f = t - k; o[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; }
    return o;
  }
  function textOf(len) { let t = ''; const w = ['Ключ', 'llave', 'key', 'Привет', '¡Hola!', '0xFF', 'воздух']; while (M.utf8(t).length < len) t += w[rnd() * w.length | 0] + ' '; return t.trim(); }

  /** Собирает поток: [тишина][кадры...][тишина] + шум с заданным SNR (по всей полосе 0…sr/2). */
  function scene(o) {
    const sr = o.sr || 48000, txSr = o.txSr || sr;
    const parts = o.frames.map(f => {
      let s = M.synth(f, txSr);
      s = room(s, txSr, o.rt);
      if (txSr !== sr || o.drift) s = resample(s, (sr / txSr) * (o.drift || 1));
      return s;
    });
    const gap = Math.round(sr * 0.35), lead = Math.round(sr * (0.2 + rnd() * 0.6));
    const n = lead + parts.reduce((a, p) => a + p.length + gap, 0) + sr / 2;
    const x = new Float32Array(n);
    let pos = lead, pw = 0, cnt = 0;
    const g = o.gain == null ? 0.3 : o.gain;
    for (const p of parts) { for (let i = 0; i < p.length; i++) { x[pos + i] = g * p[i]; pw += x[pos + i] * x[pos + i]; } cnt += p.length; pos += p.length + gap; }
    pw /= cnt;
    if (o.snr != null) { const ns = Math.sqrt(pw / Math.pow(10, o.snr / 10)); for (let i = 0; i < n; i++) x[i] += ns * gauss(); }
    if (o.burst) for (const [t, d, a] of o.burst) { const s0 = Math.round(t * sr); for (let i = 0; i < d * sr; i++) x[lead + s0 + i] += a * gauss(); }
    return { x, sr };
  }
  function decode({ x, sr }, chunk) {
    const got = [], bad = [];
    const R = new M.Receiver(sr, { frame: f => got.push(f), bad: b => bad.push(b) });
    let i = 0;
    while (i < x.length) { const c = typeof chunk === 'function' ? chunk() : (chunk || 128); R.push(x.subarray(i, i + c)); i += c; }
    return { got, bad };
  }

  const rows = [];
  window.__airT = { scene, decode, textOf };
  const cases = [];
  const add = (group, name, fn, info) => cases.push({ group, name, fn, info });
  const BN = { ultra: '17–19 кГц', audible: '1–5 кГц' }, SN = ['надёжно', 'нормально', 'быстро'];

  // 1. Базовые блоки
  add('Блоки', 'CRC-32("123456789") = CBF43926', () => M.crc32(M.utf8('123456789')) === 0xCBF43926);
  add('Блоки', 'Рид–Соломон: 300 случайных пакетов, ошибки ≤ 8 и стирания (2t+e ≤ 16)', () => {
    for (let t = 0; t < 300; t++) {
      const n = 1 + (rnd() * 220 | 0), msg = Array.from({ length: n }, () => rnd() * 256 | 0), enc = M.rsEncode(msg, 16);
      const ne = rnd() * 9 | 0, nera = rnd() * (16 - 2 * ne + 1) | 0;
      const pos = [...enc.keys()].sort(() => rnd() - 0.5), er = pos.slice(0, nera);
      for (const p of pos.slice(0, nera + ne)) enc[p] ^= 1 + (rnd() * 255 | 0);
      const r = M.rsDecode(enc, 16, er);
      if (r.data.join() !== msg.join()) return false;
    }
    return true;
  });
  add('Блоки', 'Рид–Соломон: 9 ошибок при 16 проверочных — отказ, а не «тихо неверно»', () => {
    let wrong = 0;
    for (let t = 0; t < 100; t++) {
      const msg = Array.from({ length: 40 }, () => rnd() * 256 | 0), enc = M.rsEncode(msg, 16);
      [...enc.keys()].sort(() => rnd() - 0.5).slice(0, 9).forEach(p => { enc[p] ^= 1 + (rnd() * 255 | 0); });
      try { const r = M.rsDecode(enc, 16); if (r.data.join() !== msg.join()) wrong++; } catch (e) { /* отказ — правильно */ }
    }
    return wrong <= 2; // теоретически возможна редкая ложная коррекция; дальше её ловит CRC-32
  });

  // 2. Матрица: диапазон × скорость × шум (с эхом комнаты, 48 и 44,1 кГц)
  for (const band of ['ultra', 'audible']) for (let speed = 0; speed < 3; speed++) for (const snr of [null, 0, -10, -15]) {
    const stress = snr === -15;
    add('Шум', `${BN[band]} · ${SN[speed]} · ${snr == null ? 'без шума' : 'SNR ' + snr + ' дБ'}`, () => {
      const txt = textOf(40), sr = (speed + (band === 'ultra' ? 0 : 1)) % 2 ? 44100 : 48000;
      const r = decode(scene({ sr, rt: 0.25, snr, frames: [{ band, speed, type: 0, id: 9, payload: M.utf8(txt) }] }));
      const ok = r.got.length === 1 && M.fromUtf8(r.got[0].payload) === txt;
      return { ok, note: ok ? `исправлено байт: ${r.got[0].fixed}, синхр. ${r.got[0].peak.toFixed(2)}` : `кадров ${r.got.length}, битых ${r.bad.length}` };
    }, stress);
  }

  // 3. Реальные условия
  add('Условия', 'Часы устройств расходятся на +100 ppm (быстро, 300 Б)', () => {
    const txt = textOf(300), r = decode(scene({ rt: 0.1, snr: 0, drift: 1.0001, frames: [{ band: 'ultra', speed: 2, type: 0, id: 1, payload: M.utf8(txt) }] }));
    return r.got.length === 1 && M.fromUtf8(r.got[0].payload) === txt;
  });
  add('Условия', 'Часы расходятся на −100 ppm (надёжно, 300 Б)', () => {
    const txt = textOf(300), r = decode(scene({ rt: 0.1, snr: 0, drift: 0.9999, frames: [{ band: 'audible', speed: 0, type: 0, id: 1, payload: M.utf8(txt) }] }));
    return r.got.length === 1 && M.fromUtf8(r.got[0].payload) === txt;
  });
  add('Условия', 'Передатчик 44,1 кГц → приёмник 48 кГц', () => {
    const txt = textOf(60), r = decode(scene({ sr: 48000, txSr: 44100, rt: 0.2, snr: 0, frames: [{ band: 'ultra', speed: 1, type: 0, id: 2, payload: M.utf8(txt) }] }));
    return r.got.length === 1 && M.fromUtf8(r.got[0].payload) === txt;
  });
  add('Условия', 'Очень тихий сигнал (−50 дБ) — уровень не важен', () => {
    const txt = textOf(30), r = decode(scene({ gain: 0.003, snr: 5, frames: [{ band: 'ultra', speed: 2, type: 0, id: 3, payload: M.utf8(txt) }] }));
    return r.got.length === 1 && M.fromUtf8(r.got[0].payload) === txt;
  });
  add('Условия', 'Помеха-«щелчок» 60 мс посреди данных — исправляется', () => {
    const txt = textOf(80), r = decode(scene({ snr: 10, burst: [[1.6, 0.06, 8]], frames: [{ band: 'ultra', speed: 1, type: 0, id: 4, payload: M.utf8(txt) }] }));
    return { ok: r.got.length === 1 && M.fromUtf8(r.got[0].payload) === txt && r.got[0].fixed > 0, note: r.got[0] ? 'исправлено байт: ' + r.got[0].fixed : '' };
  });
  add('Условия', 'Громкая помеха 1,2 с убивает пакет → «повторите», а не мусор', () => {
    const r = decode(scene({ snr: 10, burst: [[1.3, 1.2, 25]], frames: [{ band: 'ultra', speed: 1, type: 0, id: 5, payload: M.utf8(textOf(80)) }] }));
    return { ok: r.got.length === 0 && r.bad.length === 1 && r.bad[0].id === 5, note: `битых ${r.bad.length}, id ${r.bad[0] && r.bad[0].id}` };
  });
  add('Условия', '15 с только шума и «речи» — ни одного ложного пакета', () => {
    const sr = 48000, n = sr * 15, x = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) { const f0 = 140 + 60 * Math.sin(i / sr * 2.1); ph += 2 * Math.PI * f0 / sr; let v = 0; for (let h = 1; h < 25; h++) v += Math.sin(h * ph) / h; x[i] = 0.05 * v * (0.5 + 0.5 * Math.sin(i / sr * 9)) + 0.02 * gauss(); }
    const r = decode({ x, sr });
    return { ok: r.got.length === 0 && r.bad.length === 0, note: `кадров ${r.got.length}, битых ${r.bad.length}` };
  });
  add('Условия', 'Куски любого размера (1…3000 отсчётов)', () => {
    const txt = textOf(50), r = decode(scene({ snr: 0, rt: 0.2, frames: [{ band: 'audible', speed: 2, type: 0, id: 6, payload: M.utf8(txt) }] }), () => 1 + (rnd() * 3000 | 0));
    return r.got.length === 1 && M.fromUtf8(r.got[0].payload) === txt;
  });

  // 3б. Дальность: густое эхо комнаты (RT60), прямой звук слабее эха — как телефон в 3–4 м
  function farRoom(sig, sr, rt, drrDb) {
    const taps = [[0, 1]];
    let et = 0; const raw = [];
    for (let i = 0; i < 700; i++) { const d = 0.003 + rnd() * rt * 1.2, a = gauss() * Math.exp(-6.9 * d / rt); raw.push([Math.round(d * sr), a]); et += a * a; }
    const k = Math.pow(10, drrDb / 20) / Math.sqrt(et); // энергия эха = прямой звук × 10^(drr/10)
    for (const [d, a] of raw) taps.push([d, a * k]);
    const o = new Float32Array(sig.length + Math.round(rt * 1.3 * sr));
    for (const [d, a] of taps) for (let i = 0; i < sig.length; i++) o[i + d] += a * sig[i];
    return o;
  }
  function farCase(speed, rt, drr, snr) {
    const txt = textOf(30), sr = 48000;
    const sig = farRoom(M.synth({ band: 'audible', speed, type: 0, id: 31, payload: M.utf8(txt) }, sr), sr, rt, drr);
    let pw = 0; for (const v of sig) pw += v * v; pw /= sig.length;
    const lead = Math.round(sr * 0.5), x = new Float32Array(lead + sig.length + sr / 2), ns = Math.sqrt(pw / Math.pow(10, snr / 10));
    for (let i = 0; i < sig.length; i++) x[lead + i] = 0.2 * sig[i];
    for (let i = 0; i < x.length; i++) x[i] += 0.2 * ns * gauss();
    const r = decode({ x, sr });
    return { ok: r.got.length === 1 && M.fromUtf8(r.got[0].payload) === txt, note: r.got[0] ? `исправлено байт: ${r.got[0].fixed}, синхр. ${r.got[0].peak.toFixed(2)}` : `кадров 0, битых ${r.bad.length}` };
  }
  add('Дальность', '«Надёжно»: эхо 0,5 с, эхо на 6 дБ громче прямого звука, шум', () => farCase(0, 0.5, 6, 5));
  add('Дальность', '«Надёжно»: эхо 0,8 с (гулкая комната), эхо на 10 дБ громче', () => farCase(0, 0.8, 10, 10));
  add('Дальность', '«Нормально»: эхо 0,5 с, эхо вровень с прямым звуком', () => farCase(1, 0.5, 0, 10));
  add('Дальность', '«Быстро» в гулкой комнате — только вблизи', () => farCase(2, 0.8, 10, 10), true);

  // 4. Протокол
  add('Протокол', 'Подряд: текст → «принято» (ACK) → «повторите» (NACK)', () => {
    const txt = textOf(20), r = decode(scene({ snr: 0, rt: 0.2, frames: [
      { band: 'ultra', speed: 2, type: 0, id: 11, payload: M.utf8(txt) },
      { band: 'ultra', speed: 2, type: 4, id: 11 },
      { band: 'ultra', speed: 2, type: 3, id: 12 }] }));
    return r.got.length === 3 && M.fromUtf8(r.got[0].payload) === txt && r.got[1].type === 4 && r.got[1].id === 11 && r.got[2].type === 3 && r.got[2].id === 12;
  });
  add('Протокол', 'JSON 512 байт (максимум, 3 блока RS) — быстро', () => {
    let obj = { device: 'air-gap', items: [] }; while (JSON.stringify(obj).length < 500) obj.items.push({ id: obj.items.length, v: (rnd() * 1e6 | 0) });
    let s = JSON.stringify(obj); while (M.utf8(s).length > 512) { obj.items.pop(); s = JSON.stringify(obj); }
    const r = decode(scene({ snr: 0, rt: 0.15, frames: [{ band: 'ultra', speed: 2, type: 1, id: 13, payload: M.utf8(s) }] }));
    return r.got.length === 1 && r.got[0].type === 1 && M.fromUtf8(r.got[0].payload) === s;
  });
  add('Протокол', 'Ключ AES-256 (32 байта) — бит в бит', () => {
    const key = new Uint8Array(32); crypto.getRandomValues(key);
    const r = decode(scene({ snr: -5, rt: 0.25, frames: [{ band: 'audible', speed: 1, type: 2, id: 14, payload: key }] }));
    return r.got.length === 1 && r.got[0].type === 2 && r.got[0].payload.join() === key.join();
  });
  add('Протокол', 'Два диапазона одновременно не мешают друг другу', () => {
    const a = textOf(30), b = textOf(30), sr = 48000;
    const s1 = M.synth({ band: 'ultra', speed: 1, type: 0, id: 1, payload: M.utf8(a) }, sr), s2 = M.synth({ band: 'audible', speed: 1, type: 0, id: 2, payload: M.utf8(b) }, sr);
    const x = new Float32Array(Math.max(s1.length, s2.length) + sr);
    for (let i = 0; i < s1.length; i++) x[i + 4000] += 0.25 * s1[i];
    for (let i = 0; i < s2.length; i++) x[i + 9000] += 0.25 * s2[i];
    for (let i = 0; i < x.length; i++) x[i] += 0.01 * gauss();
    const r = decode({ x, sr }), t = r.got.map(g => M.fromUtf8(g.payload)).sort();
    return r.got.length === 2 && t.join('|') === [a, b].sort().join('|');
  });


  // 5. Файл для отправки через интернет (MP3)
  const F = window.AirFile;
  async function viaMp3(samples, kbps) {
    const blob = F.encodeMp3(samples, F.SR, kbps);
    const ctx = new OfflineAudioContext(1, 1, F.SR);
    const r = await F.readFile(blob, ctx);
    return { x: r.x, sr: r.sr, size: blob.size };
  }
  add('Файл', 'Текст → MP3 128 кбит/с → открыть файл → тот же текст', async () => {
    const txt = textOf(60), s = F.fileSamples({ type: 0, id: 21, payload: M.utf8(txt) });
    const m = await viaMp3(s, 128), r = await F.decodeSamples(m.x, m.sr);
    return { ok: r.frames.length === 1 && M.fromUtf8(r.frames[0].payload) === txt, note: `файл ${Math.round(m.size / 1024)} КБ, ${(s.length / F.SR).toFixed(1)} с` };
  });
  add('Файл', 'Ключ → MP3 64 кбит/с (пережатый файл) → бит в бит', async () => {
    const key = crypto.getRandomValues(new Uint8Array(32)), s = F.fileSamples({ type: 2, id: 22, payload: key });
    const m = await viaMp3(s, 64), r = await F.decodeSamples(m.x, m.sr);
    return { ok: r.frames.length === 1 && r.frames[0].type === 2 && r.frames[0].payload.join() === key.join(), note: `файл ${Math.round(m.size / 1024)} КБ` };
  });
  add('Файл', 'Как голосовое сообщение: 16 кГц, полоса до 7 кГц, шум', async () => {
    const txt = textOf(40), s = F.fileSamples({ type: 0, id: 23, payload: M.utf8(txt) });
    let lo = new Float32Array(s.length), a = 0;
    const k = 1 - Math.exp(-2 * Math.PI * 7000 / F.SR);
    for (let i = 0; i < s.length; i++) { a += k * (s[i] - a); lo[i] = a; }
    let x = resample(resample(lo, 16000 / F.SR), F.SR / 16000);
    x = x.map(v => 0.5 * v + 0.03 * gauss());
    const r = await F.decodeSamples(x, F.SR);
    return r.frames.length === 1 && M.fromUtf8(r.frames[0].payload) === txt;
  });
  add('Файл', 'Почти неслышный 17–19 кГц → MP3 192 кбит/с → тот же текст', async () => {
    const txt = textOf(50), s = F.fileSamples({ type: 0, id: 26, band: 'ultra', speed: 2, payload: M.utf8(txt) });
    const m = await viaMp3(s, F.KBPS.ultra), r = await F.decodeSamples(m.x, m.sr);
    return { ok: r.frames.length === 1 && r.frames[0].band === 'ultra' && M.fromUtf8(r.frames[0].payload) === txt, note: `файл ${Math.round(m.size / 1024)} КБ` };
  });
  add('Файл', 'Почти неслышный ключ, пережатый в MP3 128 кбит/с → бит в бит', async () => {
    const key = crypto.getRandomValues(new Uint8Array(32)), s = F.fileSamples({ type: 2, id: 27, band: 'ultra', speed: 1, payload: key });
    const m = await viaMp3(s, 128), r = await F.decodeSamples(m.x, m.sr);
    return r.frames.length === 1 && r.frames[0].payload.join() === key.join();
  });
  add('Файл', 'Одна копия в файле испорчена — берётся вторая', async () => {
    const txt = textOf(40), s = F.fileSamples({ type: 0, id: 24, payload: M.utf8(txt) });
    for (let i = Math.round(F.SR * 1.6); i < F.SR * 2.6; i++) s[i] += 20 * gauss();
    const r = await F.decodeSamples(s, F.SR);
    return { ok: r.frames.length === 1 && M.fromUtf8(r.frames[0].payload) === txt && r.bad.length === 0, note: `кадров ${r.frames.length}` };
  });
  add('Файл', 'Обе копии испорчены → «файл повреждён», а не мусор', async () => {
    const s = F.fileSamples({ type: 0, id: 25, payload: M.utf8(textOf(40)) }), half = s.length / 2;
    for (const c of [half * 0.3, half * 1.3]) for (let i = Math.round(c); i < c + 3 * F.SR; i++) s[i] += 20 * gauss();
    const r = await F.decodeSamples(s, F.SR);
    return { ok: r.frames.length === 0 && r.bad.length > 0, note: `кадров ${r.frames.length}, битых ${r.bad.length}` };
  });
  add('Файл', 'Обычная музыка/тишина → «в файле нет сообщения»', async () => {
    const x = new Float32Array(F.SR * 5); for (let i = 0; i < x.length; i++) x[i] = 0.2 * Math.sin(i * 2 * Math.PI * 440 / F.SR) + 0.01 * gauss();
    const r = await F.decodeSamples(x, F.SR);
    return r.frames.length === 0 && r.bad.length === 0;
  });

  async function runAll() {
    const tbody = document.getElementById('rows'), sum = document.getElementById('sum');
    let pass = 0, fail = 0, info = 0;
    for (const c of cases) {
      await new Promise(r => setTimeout(r, 0));
      const t0 = performance.now();
      let res;
      try { res = await c.fn(); } catch (e) { res = { ok: false, note: 'ошибка: ' + e.message }; }
      if (typeof res === 'boolean') res = { ok: res, note: '' };
      const ms = Math.round(performance.now() - t0);
      const status = res.ok ? 'pass' : c.info ? 'info' : 'fail';
      if (status === 'pass') pass++; else if (status === 'fail') fail++; else info++;
      rows.push({ group: c.group, name: c.name, status, note: res.note, ms });
      const tr = document.createElement('tr');
      tr.className = status;
      tr.innerHTML = `<td>${c.group}</td><td>${c.name}${c.info ? ' <small>(стресс, не обязателен)</small>' : ''}</td><td class="st">${status === 'pass' ? '✓' : status === 'fail' ? '✗' : '–'}</td><td>${res.note || ''}</td><td>${ms} мс</td>`;
      tbody.appendChild(tr);
      sum.textContent = `Проверено ${rows.length} из ${cases.length}…`;
    }
    sum.textContent = fail ? `✗ Ошибок: ${fail}. Пройдено: ${pass}.` : `✓ Все обязательные проверки пройдены: ${pass}` + (info ? ` (стресс-тестов не прошло: ${info})` : '');
    sum.className = fail ? 'fail' : 'pass';
    window.__AIR_TESTS = { done: true, pass, fail, info, rows };
  }
  window.addEventListener('load', () => setTimeout(runAll, 50));
})();
