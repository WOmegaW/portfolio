/* AIR//GAP — сообщение в аудиофайле (MP3) для пересылки через интернет и обратное чтение файла.
 * Диапазон — как выбран: слышимый 1–5 кГц (переживает любое пережатие) или почти неслышный 17–19 кГц
 * (MP3 192 кбит/с сохраняет его; ниже 96 кбит/с кодер срезает эти частоты — сообщение пропадает).
 * В файле две копии кадра: если одну испортит пережатие, приёмник возьмёт другую. */
(function (root) {
  'use strict';
  const M = root.AirModem;
  const SR = 48000, KBPS = { audible: 128, ultra: 192 }, COPIES = 2, LEAD = 0.4, PAUSE = 0.6, TAIL = 0.5;

  /** Звук файла: [тишина][кадр][пауза][кадр][тишина]. */
  function fileSamples(f, sr) {
    sr = sr || SR;
    const frame = M.synth({ band: f.band === 'ultra' ? 'ultra' : 'audible', speed: f.speed != null ? f.speed : 1, type: f.type, id: f.id, payload: f.payload }, sr);
    const step = frame.length + Math.round(PAUSE * sr), lead = Math.round(LEAD * sr);
    const out = new Float32Array(lead + step * COPIES + Math.round(TAIL * sr));
    for (let c = 0; c < COPIES; c++) out.set(frame, lead + c * step);
    return out;
  }

  /** Float32 → MP3 (lamejs, моно). Возвращает Blob audio/mpeg. */
  function encodeMp3(samples, sr, kbps) {
    if (!root.lamejs) throw new Error('lamejs not loaded');
    const enc = new root.lamejs.Mp3Encoder(1, sr || SR, kbps || KBPS.audible);
    const pcm = new Int16Array(samples.length);
    for (let i = 0; i < samples.length; i++) pcm[i] = Math.max(-32767, Math.min(32767, Math.round(samples[i] * 32767)));
    const parts = [], BLOCK = 1152 * 8;
    for (let i = 0; i < pcm.length; i += BLOCK) { const b = enc.encodeBuffer(pcm.subarray(i, i + BLOCK)); if (b.length) parts.push(new Uint8Array(b)); }
    const end = enc.flush(); if (end.length) parts.push(new Uint8Array(end));
    return new Blob(parts, { type: 'audio/mpeg' });
  }

  /** Ищет кадры в записи. Кусками, с паузами для интерфейса. → {frames, bad} (повторы одного кадра убраны). */
  async function decodeSamples(x, sr, onProgress) {
    const frames = [], bad = [], seen = new Set();
    const R = new M.Receiver(sr, {
      frame: f => { const k = f.type + ':' + f.id + ':' + f.payload.join(','); if (!seen.has(k)) { seen.add(k); frames.push(f); } },
      bad: b => bad.push(b)
    });
    const CH = 2048, SLICE = sr; // ~1 с звука за шаг
    for (let i = 0; i < x.length; i += SLICE) {
      const end = Math.min(x.length, i + SLICE);
      for (let j = i; j < end; j += CH) R.push(x.subarray(j, Math.min(end, j + CH)));
      if (onProgress) onProgress(end / x.length);
      await new Promise(r => setTimeout(r, 0));
    }
    R.push(new Float32Array(Math.round(sr * 0.5))); // дослушать хвост
    // если хоть одна копия цела — битые копии не важны
    return { frames, bad: frames.length ? [] : bad };
  }

  /** Файл (File/Blob) → моно Float32 в частоте AudioContext. */
  async function readFile(file, ctx) {
    const buf = await file.arrayBuffer();
    const audio = await new Promise((res, rej) => {
      const p = ctx.decodeAudioData(buf, res, rej);
      if (p && p.then) p.then(res, rej);
    });
    const n = audio.length, x = new Float32Array(n);
    for (let c = 0; c < audio.numberOfChannels; c++) { const d = audio.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / audio.numberOfChannels; }
    return { x, sr: audio.sampleRate, duration: audio.duration };
  }

  root.AirFile = { SR, KBPS, fileSamples, encodeMp3, decodeSamples, readFile };
})(typeof self !== 'undefined' ? self : this);
