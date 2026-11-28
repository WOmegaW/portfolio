/* AIR//GAP — акустический модем.
 * Модуляция: 16-MFSK с чередованием двух банков тонов (чётные/нечётные частоты) —
 * эхо предыдущего символа попадает в «чужой» банк и не мешает решению.
 * Синхронизация: линейный чирп + согласованный фильтр (корреляция через FFT).
 * Кадр: [чирп][пауза][заголовок 4 Б + RS(6)][данные + CRC-32, блоки RS(+16), перемежение].
 * Работает и в браузере (window.AirModem), и в Node (module.exports). Без зависимостей. */
(function (root) {
  'use strict';

  // ───────────────────────── GF(256) и Рида–Соломона ─────────────────────────
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (function () {
    let x = 1;
    for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  const gmul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  const gdiv = (a, b) => { if (b === 0) throw new Error('rs: div0'); return a === 0 ? 0 : EXP[(LOG[a] + 255 - LOG[b]) % 255]; };
  const gpow = (a, p) => { let e = (LOG[a] * p) % 255; if (e < 0) e += 255; return EXP[e]; };
  const ginv = a => EXP[255 - LOG[a]];

  const pScale = (p, x) => p.map(c => gmul(c, x));
  function pAdd(p, q) {
    const n = Math.max(p.length, q.length), r = new Array(n).fill(0);
    for (let i = 0; i < p.length; i++) r[i + n - p.length] = p[i];
    for (let i = 0; i < q.length; i++) r[i + n - q.length] ^= q[i];
    return r;
  }
  function pMul(p, q) {
    const r = new Array(p.length + q.length - 1).fill(0);
    for (let j = 0; j < q.length; j++) for (let i = 0; i < p.length; i++) r[i + j] ^= gmul(p[i], q[j]);
    return r;
  }
  function pEval(p, x) { let y = p[0]; for (let i = 1; i < p.length; i++) y = gmul(y, x) ^ p[i]; return y; }
  function pDiv(a, d) {
    const out = a.slice();
    for (let i = 0; i < a.length - (d.length - 1); i++) {
      const c = out[i];
      if (c !== 0) for (let j = 1; j < d.length; j++) if (d[j] !== 0) out[i + j] ^= gmul(d[j], c);
    }
    const sep = out.length - (d.length - 1);
    return [out.slice(0, sep), out.slice(sep)];
  }
  const GEN = {};
  function generator(n) {
    if (GEN[n]) return GEN[n];
    let g = [1];
    for (let i = 0; i < n; i++) g = pMul(g, [1, gpow(2, i)]);
    return (GEN[n] = g);
  }
  function rsEncode(msg, nsym) {
    const g = generator(nsym), out = new Array(msg.length + nsym).fill(0);
    for (let i = 0; i < msg.length; i++) out[i] = msg[i];
    for (let i = 0; i < msg.length; i++) {
      const c = out[i];
      if (c !== 0) for (let j = 1; j < g.length; j++) out[i + j] ^= gmul(g[j], c);
    }
    for (let i = 0; i < msg.length; i++) out[i] = msg[i];
    return out;
  }
  function syndromes(msg, nsym) {
    const s = new Array(nsym + 1).fill(0);
    for (let i = 0; i < nsym; i++) s[i + 1] = pEval(msg, gpow(2, i));
    return s;
  }
  function forney(synd, pos, n) {
    const f = synd.slice(1);
    for (const p of pos) {
      const x = gpow(2, n - 1 - p);
      for (let j = 0; j < f.length - 1; j++) f[j] = gmul(f[j], x) ^ f[j + 1];
    }
    return f;
  }
  function errorLocator(synd, nsym, eraseCount) {
    let loc = [1], old = [1];
    const shift = synd.length > nsym ? synd.length - nsym : 0;
    for (let i = 0; i < nsym - eraseCount; i++) {
      const K = i + shift;
      let delta = synd[K];
      for (let j = 1; j < loc.length; j++) delta ^= gmul(loc[loc.length - 1 - j], synd[K - j] || 0);
      old = old.concat([0]);
      if (delta !== 0) {
        if (old.length > loc.length) { const nl = pScale(old, delta); old = pScale(loc, ginv(delta)); loc = nl; }
        loc = pAdd(loc, pScale(old, delta));
      }
    }
    while (loc.length && loc[0] === 0) loc.shift();
    if ((loc.length - 1) * 2 + eraseCount > nsym) throw new Error('rs: too many errors');
    return loc;
  }
  function findErrors(locRev, n) {
    const errs = locRev.length - 1, pos = [];
    for (let i = 0; i < n; i++) if (pEval(locRev, gpow(2, i)) === 0) pos.push(n - 1 - i);
    if (pos.length !== errs) throw new Error('rs: chien');
    return pos;
  }
  function correctErrata(msg, synd, errPos) {
    const coef = errPos.map(p => msg.length - 1 - p);
    let loc = [1];
    for (const c of coef) loc = pMul(loc, pAdd([1], [gpow(2, c), 0]));
    const nsym = loc.length - 1;
    const ev = pDiv(pMul(synd.slice().reverse(), loc), [1].concat(new Array(nsym + 1).fill(0)))[1].reverse();
    const X = coef.map(c => gpow(2, c));
    const E = new Array(msg.length).fill(0);
    const evRev = ev.slice().reverse();
    for (let i = 0; i < X.length; i++) {
      const Xi = X[i], Xinv = ginv(Xi);
      let prime = 1;
      for (let j = 0; j < X.length; j++) if (j !== i) prime = gmul(prime, 1 ^ gmul(Xinv, X[j]));
      if (prime === 0) throw new Error('rs: magnitude');
      E[errPos[i]] = gdiv(gmul(Xi, pEval(evRev, Xinv)), prime);
    }
    return pAdd(msg, E);
  }
  /** Исправляет ошибки и стирания. Возвращает {data, fixed} или бросает исключение. */
  function rsDecode(input, nsym, erase) {
    erase = erase || [];
    if (erase.length > nsym) throw new Error('rs: too many erasures');
    const msg = Array.from(input);
    for (const p of erase) msg[p] = 0;
    let synd = syndromes(msg, nsym);
    let out = msg;
    if (synd.some(v => v)) {
      const loc = errorLocator(forney(synd, erase, msg.length), nsym, erase.length);
      const errPos = findErrors(loc.slice().reverse(), msg.length);
      out = correctErrata(msg, synd, erase.concat(errPos));
      synd = syndromes(out, nsym);
      if (synd.some(v => v)) throw new Error('rs: uncorrectable');
    }
    let fixed = 0;
    for (let i = 0; i < out.length; i++) if (out[i] !== input[i]) fixed++;
    return { data: out.slice(0, out.length - nsym), fixed };
  }

  // ───────────────────────── CRC-32 ─────────────────────────
  const CRC_T = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_T[n] = c >>> 0; }
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_T[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  // ───────────────────────── FFT (радикс-2) ─────────────────────────
  const FFTS = {};
  function fftFor(n) {
    if (FFTS[n]) return FFTS[n];
    const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), rev = new Uint32Array(n);
    for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
    const bits = Math.log2(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; }
    function run(re, im, inv) {
      for (let i = 0; i < n; i++) {
        const j = rev[i];
        if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
      }
      const sg = inv ? 1 : -1;
      for (let size = 2; size <= n; size <<= 1) {
        const half = size >> 1, step = n / size;
        for (let i = 0; i < n; i += size) {
          for (let j = i, k = 0; j < i + half; j++, k += step) {
            const l = j + half, c = cos[k], s = sg * sin[k];
            const tr = re[l] * c - im[l] * s, ti = re[l] * s + im[l] * c;
            re[l] = re[j] - tr; im[l] = im[j] - ti; re[j] += tr; im[j] += ti;
          }
        }
      }
    }
    return (FFTS[n] = run);
  }

  // ───────────────────────── Параметры ─────────────────────────
  const NT = 32; // тонов всего: 16 значений × 2 банка
  const BANDS = {
    ultra:   { id: 'ultra',   f0: 17000, df: 62.5, lo: 16600, hi: 19300, th: 0.3 },  // 17000–18937 Гц
    audible: { id: 'audible', f0: 1000,  df: 125,  lo: 800,   hi: 5300, th: 0.25 }    // 1000–4875 Гц
  };
  // W — окно анализа (тоны ортогональны: df кратно 1/W), G — защитный интервал от эха.
  const SPEEDS = [
    { id: 'slow',   W: 0.032, G: 0.064 }, // длинная пауза: эхо комнаты успевает стихнуть — для дальности
    { id: 'normal', W: 0.016, G: 0.024 }, // та же скорость, но пауза от эха длиннее
    { id: 'fast',   W: 0.016, G: 0.004 }
  ];
  // Заголовок «надёжного» кадра тоже надёжный; приёмник узнаёт это по свипу сверху вниз.
  const hdrSpeed = sp => sp === 0 ? 0 : 1;
  const RAMP = 0.0015, CHIRP = 0.12, GAP = 0.02;
  const HDR_NSYM = 6, NSYM = 16, MAXLEN = 512, AMP = 0.85;
  const HDR_SYMS = (4 + HDR_NSYM) * 2;
  const TYPES = { text: 0, json: 1, key: 2, nack: 3, ack: 4 };
  const symT = s => s.W + s.G;
  const bandTop = b => b.f0 + (NT - 1) * b.df;
  const toneFreq = (b, v, s) => b.f0 + (2 * v + (s & 1)) * b.df;

  function blockSizes(total) {
    const nb = Math.ceil(total / (255 - NSYM)), base = Math.floor(total / nb), extra = total % nb;
    return Array.from({ length: nb }, (_, i) => base + (i < extra ? 1 : 0));
  }
  function interleave(blocks) {
    const out = [], max = Math.max(...blocks.map(b => b.length));
    for (let i = 0; i < max; i++) for (const b of blocks) if (i < b.length) out.push(b[i]);
    return out;
  }
  function deinterleave(arr, lens) {
    const blocks = lens.map(() => []), max = Math.max(...lens);
    let k = 0;
    for (let i = 0; i < max; i++) for (let b = 0; b < lens.length; b++) if (i < lens[b]) blocks[b].push(arr[k++]);
    return blocks;
  }
  const encLength = len => len ? len + 4 + blockSizes(len + 4).length * NSYM : 0;

  /** Длительность кадра в секундах. */
  function frameDuration(len, speed) {
    return CHIRP + GAP + HDR_SYMS * symT(SPEEDS[hdrSpeed(speed)]) + encLength(len) * 2 * symT(SPEEDS[speed]) + 0.03;
  }

  function chirpSamples(band, sr, down) {
    const n = Math.round(CHIRP * sr), f1 = down ? bandTop(band) : band.f0, f2 = down ? band.f0 : bandTop(band), taper = Math.round(0.005 * sr);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let env = 1;
      if (i < taper) env = 0.5 - 0.5 * Math.cos(Math.PI * i / taper);
      else if (i > n - taper) env = 0.5 - 0.5 * Math.cos(Math.PI * (n - i) / taper);
      out[i] = env * Math.sin(2 * Math.PI * (f1 * t + (f2 - f1) * t * t / (2 * CHIRP)));
    }
    return out;
  }

  function frameBytes(o) {
    const payload = o.payload || [];
    const len = payload.length;
    if (len > MAXLEN) throw new Error('payload too long');
    const hdr = rsEncode([(o.type << 4) | ((o.speed & 3) << 2) | 1, (o.id || 0) & 255, len >> 8, len & 255], HDR_NSYM);
    let body = [];
    if (len) {
      const crc = crc32(payload);
      const data = Array.from(payload).concat([crc >>> 24 & 255, crc >>> 16 & 255, crc >>> 8 & 255, crc & 255]);
      let off = 0;
      body = interleave(blockSizes(data.length).map(s => { const b = rsEncode(data.slice(off, off + s), NSYM); off += s; return b; }));
    }
    return { hdr, body };
  }
  const nibbles = bytes => { const o = []; for (const b of bytes) o.push(b >> 4, b & 15); return o; };

  /** Синтез кадра: {band:'ultra'|'audible', speed:0..2, type, id, payload:Uint8Array} → Float32Array. */
  function synth(o, sr) {
    const band = BANDS[o.band], sh = SPEEDS[hdrSpeed(o.speed)], sp = SPEEDS[o.speed];
    const { hdr, body } = frameBytes(o);
    const syms = nibbles(hdr).concat(nibbles(body));
    const out = new Float32Array(Math.ceil(frameDuration(body.length ? o.payload.length : 0, o.speed) * sr) + 8);
    const ch = chirpSamples(band, sr, o.speed === 0);
    for (let i = 0; i < ch.length; i++) out[i] = AMP * ch[i];
    const r = Math.round(RAMP * sr);
    syms.forEach((v, s) => {
      const hdrPart = s < HDR_SYMS, spd = hdrPart ? sh : sp;
      const t0 = CHIRP + GAP + (hdrPart ? s * symT(sh) : HDR_SYMS * symT(sh) + (s - HDR_SYMS) * symT(sp));
      const start = Math.round(t0 * sr), n = Math.round(symT(spd) * sr);
      const w = 2 * Math.PI * toneFreq(band, v, s) / sr;
      for (let k = 0; k < n; k++) {
        let env = 1;
        if (k < r) env = 0.5 - 0.5 * Math.cos(Math.PI * k / r);
        else if (k >= n - r) env = 0.5 - 0.5 * Math.cos(Math.PI * (n - k) / r);
        out[start + k] += AMP * env * Math.sin(w * k);
      }
    });
    return out;
  }

  // ───────────────────────── Приёмник ─────────────────────────
  function biquad(type, f, sr) {
    const w = 2 * Math.PI * Math.min(f, sr * 0.49) / sr, c = Math.cos(w), a = Math.sin(w) / (2 * Math.SQRT1_2);
    let b0, b1;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; } else { b0 = (1 + c) / 2; b1 = -(1 + c); }
    const a0 = 1 + a;
    return { b0: b0 / a0, b1: b1 / a0, b2: b0 / a0, a1: -2 * c / a0, a2: (1 - a) / a0, x1: 0, x2: 0, y1: 0, y2: 0 };
  }
  const BAD_TH = 0.42, BAD_SNR = 200; // слабее — вероятно ложная синхронизация, молчим
  const CFAR_TH = 25, NORM_MIN = 0.11;

  function tryRS(bytes, conf, nsym, ks) {
    const order = conf.map((c, i) => i).sort((a, b) => conf[a] - conf[b]);
    for (const k of ks) {
      if (k > bytes.length) continue;
      try { return rsDecode(bytes, nsym, order.slice(0, k)); } catch (e) { /* следующая попытка */ }
    }
    return null;
  }

  class Channel {
    constructor(bandId, sr, ev) {
      const b = (this.band = BANDS[bandId]);
      this.sr = sr; this.ev = ev;
      this.flt = [biquad('hp', b.lo, sr), biquad('hp', b.lo, sr), biquad('lp', b.hi, sr), biquad('lp', b.hi, sr)];
      this.L = Math.round(CHIRP * sr); this.hop = 4096;
      let N = 1; while (N < this.L + this.hop) N <<= 1;
      this.N = N; this.fft = fftFor(N);
      // два образца свипа: вверх — обычный заголовок, вниз — «надёжный» (hs = скорость заголовка)
      this.tpl = [false, true].map(down => {
        const t = chirpSamples(b, sr, down), cre = new Float64Array(N), cim = new Float64Array(N);
        let ec = 0;
        for (let i = 0; i < this.L; i++) { cre[i] = t[i]; ec += t[i] * t[i]; }
        this.fft(cre, cim, false);
        return { cre, cim, ec, hs: down ? 0 : 1, hist: [] };
      });
      this.re = new Float64Array(N); this.im = new Float64Array(N);
      this.pr = new Float64Array(N); this.pi = new Float64Array(N);
      this.buf = new Float32Array(1 << 17); this.base = 0; this.len = 0;
      this.level = -120; this.sync = 0;
      this.coef = {};
      this.reset();
    }
    get end() { return this.base + this.len; }
    reset() { this.base += this.len; this.len = 0; this.corrPos = this.base; this.state = 'search'; this.cand = null; this.frame = null; }
    toSearch(pos) { this.state = 'search'; this.frame = null; this.cand = null; this.corrPos = Math.max(this.corrPos, pos); }
    push(chunk) {
      if (this.len + chunk.length > this.buf.length) {
        const keep = Math.min(this.corrPos, this.frame ? this.frame.pos : Infinity, this.end) - this.base;
        if (keep > 0) { this.buf.copyWithin(0, keep, this.len); this.len -= keep; this.base += keep; }
        if (this.len + chunk.length > this.buf.length) {
          const nb = new Float32Array(Math.max(this.buf.length * 2, this.len + chunk.length));
          nb.set(this.buf.subarray(0, this.len)); this.buf = nb;
        }
      }
      let e = 0;
      const f = this.flt;
      for (let i = 0; i < chunk.length; i++) {
        let x = chunk[i];
        for (let k = 0; k < 4; k++) {
          const q = f[k], y = q.b0 * x + q.b1 * q.x1 + q.b2 * q.x2 - q.a1 * q.y1 - q.a2 * q.y2;
          q.x2 = q.x1; q.x1 = x; q.y2 = q.y1; q.y1 = y; x = y;
        }
        this.buf[this.len + i] = x; e += x * x;
      }
      this.len += chunk.length;
      const db = 10 * Math.log10(e / Math.max(1, chunk.length) + 1e-14);
      this.level = db > this.level ? db : this.level * 0.85 + db * 0.15;
      this.run();
    }
    run() {
      for (let guard = 0; guard < 1000; guard++) {
        if (this.state === 'search') {
          if (this.end - this.corrPos < this.hop + this.L) return;
          this.correlate();
        } else if (!this.decodeStep()) return;
      }
    }
    correlate() {
      // Согласованный фильтр с огибающей (аналитический сигнал) + порог относительно фона (CFAR):
      // эхо комнаты не «съедает» порог, как при нормировке на всю энергию окна.
      const { N, L, hop, re, im } = this, off = this.corrPos - this.base, buf = this.buf;
      re.fill(0); im.fill(0);
      for (let i = 0; i < hop + L - 1; i++) re[i] = buf[off + i];
      this.fft(re, im, false);
      const half = N >> 1, inv = 1 / (N * N), { pr, pi } = this;
      let e0 = 0;
      for (let k = 0; k < L; k++) e0 += buf[off + k] * buf[off + k];
      let mx = 0;
      for (const T of this.tpl) {
        for (let i = 0; i < N; i++) {
          if (i > half) { pr[i] = 0; pi[i] = 0; continue; }
          const a = re[i], b = im[i], c = T.cre[i], d = T.cim[i], k = i && i < half ? 2 : 1;
          pr[i] = k * (a * c + b * d); pi[i] = k * (b * c - a * d);
        }
        this.fft(pr, pi, true);
        const h = T.hist, sorted = h.slice().sort((x, y) => x - y);
        let ref = sorted[sorted.length >> 1];
        if (!h.length) { // самый первый кусок: фон — медиана этого же куска (пик свипа на неё почти не влияет)
          const smp = [];
          for (let n = 0; n < hop; n += 16) smp.push((pr[n] * pr[n] + pi[n] * pi[n]) * inv);
          smp.sort((x, y) => x - y); ref = smp[smp.length >> 1];
        }
        const noise = Math.max(ref, T.ec * L * 1e-14);
        let e = e0, sum = 0;
        for (let n = 0; n < hop; n++) {
          const e2 = (pr[n] * pr[n] + pi[n] * pi[n]) * inv;
          sum += e2;
          const norm = Math.sqrt(e2 / (T.ec * (Math.max(e, 0) + L * 1e-10)));
          const snr = e2 / noise;
          if (norm > mx) mx = norm;
          if (snr > CFAR_TH && norm > NORM_MIN && (!this.cand || snr > this.cand.snr)) this.cand = { v: norm, snr, pos: this.corrPos + n, hs: T.hs };
          const a = buf[off + n + L], b = buf[off + n];
          e += a * a - b * b;
        }
        h.push(sum / hop); if (h.length > 10) h.shift();
      }
      this.sync = Math.max(Math.min(1, mx), this.sync * 0.8);
      this.corrPos += hop;
      if (this.cand && this.corrPos > this.cand.pos + L) { // ждём весь свип: частичное совпадение в начале слабее пика
        const c = this.cand; this.cand = null;
        this.frame = { pos: c.pos, peak: c.v, snr: c.snr, hs: c.hs, sy: [], cf: [], E: [], a: {}, an: {}, total: HDR_SYMS };
        this.state = 'header';
        this.ev.sync && this.ev.sync({ band: this.band.id, peak: c.v, snr: c.snr, hs: c.hs });
      }
    }
    symStart(s) {
      const f = this.frame, sh = SPEEDS[f.hs];
      const t = CHIRP + GAP + (s < HDR_SYMS ? s * symT(sh) : HDR_SYMS * symT(sh) + (s - HDR_SYMS) * symT(SPEEDS[f.speed]));
      return f.pos + Math.round(t * this.sr);
    }
    /** Энергия 16 тонов текущего банка (Гёрцель). null — данных пока нет. */
    symbol(s) {
      const spd = SPEEDS[s < HDR_SYMS ? this.frame.hs : this.frame.speed], sr = this.sr;
      const a = this.symStart(s) + Math.round((spd.G - RAMP) * sr) - this.base, wn = Math.round(spd.W * sr);
      if (a + wn > this.len) return null;
      const key = spd.id + (s & 1);
      let co = this.coef[key];
      if (!co) {
        co = this.coef[key] = new Float64Array(16);
        for (let v = 0; v < 16; v++) co[v] = 2 * Math.cos(2 * Math.PI * toneFreq(this.band, v, s) / sr);
      }
      const buf = this.buf, st = Math.max(0, a), f = this.frame, p = new Float64Array(16);
      for (let v = 0; v < 16; v++) {
        const c = co[v];
        let s1 = 0, s2 = 0;
        for (let i = st; i < a + wn; i++) { const s0 = buf[i] + c * s1 - s2; s2 = s1; s1 = s0; }
        p[v] = Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2);
      }
      // Вычитание эха: в тех же частотах (тот же банк) ещё звенит символ s−2. Доля «звона» a
      // приёмник оценивает сам по ходу кадра (сколько энергии осталось в частоте прошлого символа).
      const prev = s >= 2 ? f.E[s - 2] : null, ak = spd.id;
      const aa = root.AIR_NO_EC ? 0 : (f.a[ak] || 0);
      let best = -Infinity, bv = 0, second = -Infinity;
      for (let v = 0; v < 16; v++) {
        const m = prev ? p[v] - aa * prev[v] : p[v];
        if (m > best) { second = best; best = m; bv = v; } else if (m > second) second = m;
      }
      if (prev) {
        let u = 0; for (let v = 1; v < 16; v++) if (prev[v] > prev[u]) u = v;
        if (u !== bv && prev[u] > 0) {
          const r = Math.min(0.95, p[u] / prev[u]);
          f.a[ak] = f.an[ak] ? 0.8 * aa + 0.2 * r : r; f.an[ak] = (f.an[ak] || 0) + 1;
        }
      }
      f.E[s] = p;
      return { v: bv, c: best / Math.max(second, best * 1e-3, 1e-20) };
    }
    decodeStep() {
      const f = this.frame, s = f.sy.length;
      if (s >= f.total) { this.finish(); return true; }
      const r = this.symbol(s);
      if (!r) return false;
      f.sy.push(r.v); f.cf.push(r.c);
      if (s + 1 === HDR_SYMS) this.header();
      this.ev.progress && this.ev.progress({ band: this.band.id, done: f.sy.length, total: f.total });
      return true;
    }
    bytesFrom(from, to) {
      const f = this.frame, b = [], c = [];
      for (let i = from; i < to; i += 2) { b.push((f.sy[i] << 4) | f.sy[i + 1]); c.push(Math.min(f.cf[i], f.cf[i + 1])); }
      return [b, c];
    }
    header() {
      const f = this.frame, [b, c] = this.bytesFrom(0, HDR_SYMS);
      const r = tryRS(b, c, HDR_NSYM, [0, 2, 4]);
      const h = r && r.data;
      const ok = h && (h[0] & 3) === 1 && (h[0] >> 4) <= 4 && ((h[0] >> 2) & 3) <= 2 && ((h[2] << 8) | h[3]) <= MAXLEN && hdrSpeed((h[0] >> 2) & 3) === f.hs;
      if (!ok) {
        if (f.peak >= BAD_TH || (f.snr >= BAD_SNR && f.peak >= 0.18)) this.ev.bad && this.ev.bad({ band: this.band.id, id: null, reason: 'header', peak: f.peak, speed: f.hs });
        this.toSearch(f.pos + this.L); return;
      }
      f.type = h[0] >> 4; f.speed = (h[0] >> 2) & 3; f.id = h[1]; f.length = (h[2] << 8) | h[3];
      f.fixed = r.fixed;
      f.total = HDR_SYMS + encLength(f.length) * 2;
    }
    finish() {
      const f = this.frame;
      if (this.state === 'search' || !f) return;
      const out = { band: this.band.id, type: f.type, id: f.id, speed: f.speed, peak: f.peak, fixed: f.fixed, payload: new Uint8Array(0) };
      let good = true;
      if (f.length) {
        const [b, c] = this.bytesFrom(HDR_SYMS, f.total);
        const sizes = blockSizes(f.length + 4), lens = sizes.map(x => x + NSYM);
        const bb = deinterleave(b, lens), cc = deinterleave(c, lens), data = [];
        for (let i = 0; i < bb.length && good; i++) {
          const r = tryRS(bb[i], cc[i], NSYM, [0, 4, 8, 12]);
          if (!r) good = false; else { data.push(...r.data); out.fixed += r.fixed; }
        }
        if (good) {
          const p = data.slice(0, f.length), k = data.slice(f.length);
          const crc = ((k[0] << 24) | (k[1] << 16) | (k[2] << 8) | k[3]) >>> 0;
          if (crc32(p) !== crc) good = false; else out.payload = Uint8Array.from(p);
        }
      }
      this.toSearch(this.symStart(f.total));
      if (good) this.ev.frame && this.ev.frame(out);
      else this.ev.bad && this.ev.bad({ band: out.band, id: f.id, type: f.type, reason: 'payload', peak: f.peak, speed: f.speed });
    }
  }

  /** Приёмник на оба диапазона сразу: push(Float32Array) кусками любого размера. */
  class Receiver {
    constructor(sr, ev, bands) {
      this.sr = sr;
      this.ch = (bands || ['ultra', 'audible']).map(b => new Channel(b, sr, ev));
    }
    push(chunk) { for (const c of this.ch) c.push(chunk); }
    reset() { for (const c of this.ch) c.reset(); }
    channel(id) { return this.ch.find(c => c.band.id === id); }
  }

  const api = {
    BANDS, SPEEDS, TYPES, MAXLEN, NSYM, HDR_SYMS,
    synth, frameDuration, Receiver,
    bitrate: speed => 4 / symT(SPEEDS[speed]),
    rsEncode, rsDecode, crc32,
    utf8: s => new TextEncoder().encode(s),
    fromUtf8: b => new TextDecoder().decode(b)
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AirModem = api;
})(typeof self !== 'undefined' ? self : this);
