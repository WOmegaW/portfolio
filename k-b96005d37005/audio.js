/* Kart&Fun — процедурный звук мотора картинга (Web Audio API, без файлов).
   Один AudioContext, узлы создаются при первом включении (из клика). KF.audio.debug() — для тестов. */
(function () {
  "use strict";
  const KF = window.KF;
  const AC = window.AudioContext || window.webkitAudioContext;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const U = (k) => { const o = KF.ui[k]; const l = document.documentElement.lang; return o ? o[l] || o.es : ""; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- Движок: строится на любом (в т.ч. Offline) контексте ---------- */
  // r — «обороты» 0..1.15 (0.1 = холостой). set(r, when, tc) плавно тянет все параметры.
  // Звук = зацикленный буфер вспышек (неровные амплитуда/период, редкие пропуски) → сильная асимметричная перегрузка → резонансы корпуса/выхлопа.
  const BASE_HZ = 60;   // частота вспышек в буфере при playbackRate = 1
  function fireBuffer(ctx, N) {
    const sr = ctx.sampleRate, P = Math.round(sr / BASE_HZ), total = N * P, buf = ctx.createBuffer(1, total, sr), d = buf.getChannelData(0);
    const L = Math.round(P * 1.7);
    for (let i = 0; i < N; i++) {
      let amp = 0.55 + 0.45 * Math.random(); if (Math.random() < 0.07) amp *= 0.3;     // неровный цилиндр, редкий недобор
      const pos = i * P + Math.round((Math.random() - 0.5) * 0.18 * P), ph = Math.random() * 6.28;
      let lp = 0;
      for (let k = 0; k < L; k++) {
        const t = k / sr; lp += 0.45 * ((Math.random() * 2 - 1) - lp);
        const th = Math.sin(6.283 * 95 * t) * Math.exp(-t / 0.011) + 0.45 * Math.sin(6.283 * 190 * t + ph) * Math.exp(-t / 0.006);
        const v = th + 0.3 * th * th + 1.1 * lp * Math.exp(-t / 0.005) + (k < 3 ? (k === 0 ? 0.8 : -0.4) : 0);
        d[(pos + k) % total] += v * amp;
      }
    }
    let mean = 0, pk = 0; for (let i = 0; i < total; i++) mean += d[i]; mean /= total;
    for (let i = 0; i < total; i++) { d[i] -= mean; pk = Math.max(pk, Math.abs(d[i])); }
    for (let i = 0; i < total; i++) d[i] *= 0.9 / pk;
    return buf;
  }
  function build(ctx, dest) {
    const master = ctx.createGain(); master.gain.value = 0;
    const gate = ctx.createGain(); gate.gain.value = 1;          // «газ»: звук только при движении (управляется снаружи)
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 10; comp.attack.value = 0.003; comp.release.value = 0.15;
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -9; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.06;
    const trim = ctx.createGain(); trim.gain.value = 0.6;          // запас: пик на максимуме громкости ≈ −7 dBFS
    gate.connect(master); master.connect(comp); comp.connect(lim); lim.connect(trim); trim.connect(dest);

    // источники: два буфера вспышек разной длины (нет слышимого повтора), общий playbackRate = обороты
    const mix = ctx.createGain(); mix.gain.value = 1;
    const srcs = [[37, 0.6], [53, 0.5]].map((a) => {
      const s = ctx.createBufferSource(); s.buffer = fireBuffer(ctx, a[0]); s.loop = true;
      const g = ctx.createGain(); g.gain.value = a[1]; s.connect(g); g.connect(mix); s.start(); return s;
    });
    const rate = srcs[0].playbackRate;
    const slave = srcs[1].playbackRate;

    // низкий «гул/бочка» вспышек (параллельный путь до перегрузки)
    const boomLp = ctx.createBiquadFilter(); boomLp.type = "lowpass"; boomLp.frequency.value = 170; boomLp.Q.value = 0.9;
    const boomG = ctx.createGain(); boomG.gain.value = 0.8; mix.connect(boomLp); boomLp.connect(boomG);
    // рваный визг: только высокие импульсы вспышек
    const hiHp = ctx.createBiquadFilter(); hiHp.type = "highpass"; hiHp.frequency.value = 1500; hiHp.Q.value = 0.7;
    const hiG = ctx.createGain(); hiG.gain.value = 0; mix.connect(hiHp); hiHp.connect(hiG);

    // сильная асимметричная перегрузка
    const drive = ctx.createGain(); drive.gain.value = 2.6;
    const shaper = ctx.createWaveShaper();
    const n = 2048, curve = new Float32Array(n), off = Math.tanh(0.6);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = x > 0 ? Math.tanh(4.2 * x + 0.6) - off : Math.tanh(2.6 * x + 0.6) - off; }
    shaper.curve = curve; shaper.oversample = "2x";
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 55;
    const pk1 = ctx.createBiquadFilter(); pk1.type = "peaking"; pk1.Q.value = 2.2; pk1.gain.value = 9;     // корпус
    const pk2 = ctx.createBiquadFilter(); pk2.type = "peaking"; pk2.Q.value = 2; pk2.gain.value = 7;       // выхлоп
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.9;
    mix.connect(drive); drive.connect(shaper); shaper.connect(hp); hp.connect(pk1); pk1.connect(pk2); pk2.connect(lp);

    // шум: полоса «жужжания» + глухой выхлоп
    const len = Math.floor(ctx.sampleRate * 2), nb = ctx.createBuffer(1, len, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true;
    const nbp = ctx.createBiquadFilter(); nbp.type = "bandpass"; nbp.Q.value = 0.7;
    const nbG = ctx.createGain(); nbG.gain.value = 0.1;
    const nlp = ctx.createBiquadFilter(); nlp.type = "lowpass"; nlp.frequency.value = 420; nlp.Q.value = 0.6;
    const nlG = ctx.createGain(); nlG.gain.value = 0.3;
    ns.connect(nbp); nbp.connect(nbG); ns.connect(nlp); nlp.connect(nlG); ns.start();

    const amp = ctx.createGain(); amp.gain.value = 0.7;
    const out = ctx.createGain(); out.gain.value = 0.6;
    lp.connect(amp); boomG.connect(amp); hiG.connect(amp); nbG.connect(amp); nlG.connect(amp); amp.connect(out); out.connect(gate);

    // потрескивание при сбросе газа: короткие шумовые щелчки
    const crkBp = ctx.createBiquadFilter(); crkBp.type = "bandpass"; crkBp.frequency.value = 1400; crkBp.Q.value = 0.6;
    crkBp.connect(out);
    function crackle(when, count) {
      const t0 = when == null ? ctx.currentTime : when; let t = t0;
      for (let i = 0; i < (count || 5); i++) {
        t += 0.025 + Math.random() * 0.075;
        const s = ctx.createBufferSource(); s.buffer = nb;
        const g = ctx.createGain(), dur = 0.012 + Math.random() * 0.02;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35 + Math.random() * 0.45, t + 0.002); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        s.connect(g); g.connect(crkBp); s.start(t, Math.random() * 1.5, dur + 0.01); s.stop(t + dur + 0.02);
      }
    }

    function set(r, when, tc) {
      const t = when == null ? ctx.currentTime : when, k = tc == null ? 0.06 : tc;
      r = clamp(r, 0, 1.15);
      const rr = Math.min(r, 1), rate_ = (28 + 110 * r) / BASE_HZ;
      rate.setTargetAtTime(rate_, t, k); slave.setTargetAtTime(rate_ * 1.004, t, k);
      pk1.frequency.setTargetAtTime(120 + 130 * rr, t, k);
      pk2.frequency.setTargetAtTime(600 + 600 * rr, t, k);
      lp.frequency.setTargetAtTime(1400 + 3600 * rr, t, k);
      boomG.gain.setTargetAtTime(0.95 - 0.6 * rr, t, k);
      hiG.gain.setTargetAtTime(0.12 + 0.9 * rr * rr, t, k);
      nbp.frequency.setTargetAtTime(1800 + 3200 * rr, t, k);
      nbG.gain.setTargetAtTime(0.08 + 0.35 * rr, t, k);
      nlG.gain.setTargetAtTime(0.32 - 0.1 * rr, t, k);
      out.gain.setTargetAtTime(0.5 + 0.5 * rr, t, k);
    }
    set(0.1, ctx.currentTime, 0.001);
    return { master, gate, set, crackle, rate };
  }

  /* ---------- Состояние ---------- */
  let ctx = null, eng = null, want = store.get("kf-sound") === "1" && !reduceMotion;
  let running = false, suspendT = 0, raf = 0, hiddenPaused = false;
  let vol = parseInt(store.get("kf-vol"), 10); if (!(vol >= 0 && vol <= 100)) vol = 55;
  const volGain = () => (vol / 100) * 0.4;      // 55 -> 0.22
  let r = 0.1, gas = 0, shiftT0 = -9, frameDist = 0, mouseN = 0, scrollN = 0, lastY = window.scrollY, lastT = 0, lastSet = 0, effR = 0.1;
  let lastX = null, lastYm = null;
  let lastAct = -9, gateOn = false, crackled = true;
  const HOLD = 0.8;   // с без движения до затухания
  function poke() { lastAct = performance.now() / 1000; }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0.001, (now - (lastT || now)) / 1000)); lastT = now;
    const ms = frameDist / dt / 2000; frameDist = 0;
    mouseN += (Math.min(1, ms) - mouseN) * (1 - Math.exp(-dt / (ms > mouseN ? 0.08 : 0.35)));
    const y = window.scrollY, ss = Math.abs(y - lastY) / dt / 3000; lastY = y;
    scrollN += (Math.min(1, ss) - scrollN) * (1 - Math.exp(-dt / (ss > scrollN ? 0.08 : 0.4)));
    gas *= Math.exp(-dt / 0.38);
    const target = clamp(0.1 + 0.5 * mouseN + 0.55 * scrollN + 0.6 * gas, 0.1, 1.15);
    r += (target - r) * (1 - Math.exp(-dt / (target > r ? 0.16 : 1.1)));   // маховик
    const st = now / 1000 - shiftT0;
    const dip = st < 0 || st > 1 ? 0 : st < 0.07 ? st / 0.07 : Math.exp(-(st - 0.07) / 0.14);
    effR = r * (1 - 0.42 * dip);
    const act = now / 1000 - lastAct < HOLD;
    if (eng && ctx.state === "running") {
      if (act !== gateOn) {
        gateOn = act; eng.gate.gain.cancelScheduledValues(ctx.currentTime);
        eng.gate.gain.setTargetAtTime(act ? 1 : 0, ctx.currentTime, act ? 0.03 : 0.38);   // вверх ~0.1 c, вниз ~1.3 c (обороты падают вместе с громкостью)
      }
      if (target > 0.45) crackled = false;
      else if (!crackled && r > 0.5 && target < 0.3) { crackled = true; eng.crackle(ctx.currentTime, 3 + Math.round(r * 4)); }
    }
    if (now - lastSet > 33 && eng && ctx.state === "running") { lastSet = now; eng.set(effR, ctx.currentTime, 0.05); }
  }
  function startLoop() { if (!raf) { lastT = 0; lastY = window.scrollY; raf = requestAnimationFrame(frame); } }
  function stopLoop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  /* ---------- Включение / выключение ---------- */
  function start() {
    if (!AC) return;
    want = true; store.set("kf-sound", "1");
    clearTimeout(suspendT);
    try {
      if (!ctx) { ctx = new AC({ latencyHint: "interactive" }); eng = build(ctx, ctx.destination); eng.gate.gain.value = 0; }
      poke(); gateOn = false;
      const p = ctx.resume(); if (p && p.catch) p.catch(() => {});
      eng.master.gain.cancelScheduledValues(ctx.currentTime);
      eng.master.gain.setTargetAtTime(volGain(), ctx.currentTime, 0.03);
      running = true; hiddenPaused = false; startLoop();
    } catch (e) { running = false; }
    ui();
  }
  function stop() {
    want = false; running = false; store.set("kf-sound", "0");
    stopLoop();
    if (ctx) {
      eng.master.gain.cancelScheduledValues(ctx.currentTime);
      eng.master.gain.setTargetAtTime(0, ctx.currentTime, 0.13);
      clearTimeout(suspendT);
      suspendT = setTimeout(() => { if (!want && ctx.state === "running") ctx.suspend().catch(() => {}); }, 600);
    }
    ui();
  }
  function toggle() { if (running) stop(); else start(); }
  function setVol(v) {
    vol = clamp(Math.round(v), 0, 100); store.set("kf-vol", String(vol));
    if (ctx && running) eng.master.gain.setTargetAtTime(volGain(), ctx.currentTime, 0.05);
    $$("[data-vol]").forEach((i) => { if (+i.value !== vol) i.value = vol; });
  }
  // события-эффекты
  function shift() { if (running) shiftT0 = performance.now() / 1000; }
  function revGas(v) { if (running) { gas = Math.max(gas, v); poke(); } }
  function go() { if (running) { gas = 1; poke(); } }

  /* ---------- Интерфейс ---------- */
  function ui() {
    const label = U("snd.label"), state = U(running ? "snd.on" : "snd.off");
    $$("[data-snd]").forEach((b) => {
      b.setAttribute("aria-pressed", running ? "true" : "false");
      b.classList.toggle("pending", want && !running && !reduceMotion);
      if (b.classList.contains("sndbtn")) {
        b.setAttribute("aria-label", label); b.setAttribute("data-tip", label + ": " + state); b.removeAttribute("title");
      } else { const t = b.querySelector("[data-sndt]"); if (t) t.textContent = label + ": " + state; }
    });
    const w = $("#snd"); if (w) w.classList.toggle("on", running);
    $$("[data-vol]").forEach((i) => { i.setAttribute("aria-label", U("snd.vol")); i.value = vol; });
  }
  function refresh() {
    $$("[data-snd-menu]").forEach((box) => {
      if (!box.firstChild) {
        box.innerHTML = '<button class="btn ghost sm" type="button" data-snd aria-pressed="false"><span aria-hidden="true">🔊</span> <span data-sndt></span></button><input type="range" min="0" max="100" step="1" data-vol>';
      }
    });
    ui();
    const t = $("#sndInvT"); if (t) { t.textContent = U("snd.invite"); $("#sndInvY").textContent = U("snd.activate"); const x = $("#sndInvX"); x.setAttribute("aria-label", U("snd.dismiss")); x.title = U("snd.dismiss"); }
    const inv = $("#sndInv"); if (inv) inv.setAttribute("aria-label", U("snd.label"));
  }

  // приглашение
  let invShown = false;
  function showInvite() {
    const inv = $("#sndInv");
    if (invShown || !inv || running || want || store.get("kf-sound-inv") === "x" || store.get("kf-sound") === "1" || !AC) return;
    if (!document.body.classList.contains("ready-go")) { setTimeout(showInvite, 600); return; }
    invShown = true; inv.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => inv.classList.add("show")));
  }
  function hideInvite(remember) {
    const inv = $("#sndInv"); if (!inv) return;
    inv.classList.remove("show"); setTimeout(() => { inv.hidden = true; }, 400);
    if (remember) store.set("kf-sound-inv", "x");
    invShown = true;
  }

  /* ---------- События ---------- */
  const GAS_SEL = 'a[href="#reserva"], [data-prebook], [data-prebook-group], [data-evbook], #bf [type=submit]';
  function bind() {
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-snd]"); if (b) { toggle(); hideInvite(false); return; }
      const iv = e.target.closest("[data-sndinv]");
      if (iv) { if (iv.dataset.sndinv === "y") { start(); hideInvite(true); } else hideInvite(true); return; }
      if (e.target.closest(GAS_SEL)) revGas(1);
    });
    document.addEventListener("input", (e) => { const i = e.target.closest("[data-vol]"); if (i) setVol(+i.value); });
    document.addEventListener("pointerover", (e) => {
      const el = e.target.closest && e.target.closest(GAS_SEL);
      if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) revGas(0.65);
    });
    document.addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest(GAS_SEL)) revGas(1); });
    ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"].forEach((n) => document.addEventListener(n, poke, { passive: true, capture: true }));
    window.addEventListener("scroll", poke, { passive: true });
    document.addEventListener("pointermove", (e) => {
      poke();
      if (lastX !== null) frameDist += Math.hypot(e.clientX - lastX, e.clientY - lastYm);
      lastX = e.clientX; lastYm = e.clientY;
    }, { passive: true });
    document.addEventListener("pointerup", () => { lastX = null; });
    document.addEventListener("pointerleave", () => { lastX = null; });
    // переключение вкладок/слайдов = «передача»
    document.addEventListener("click", (e) => { if (e.target.closest("#tarTabs button, #evTabs button, #rankTabs button, [data-evtab]")) shift(); });
    // восстановление «вкл» только по первому жесту
    if (want) {
      const kick = (e) => {
        if (e.type === "keydown" && (e.key === "Tab" || e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta")) return;
        if (e.target.closest && e.target.closest("[data-snd],[data-sndinv]")) { off(); return; }   // свой обработчик
        off(); if (want && !running) start();
      };
      const evs = ["click", "keydown", "touchend"];
      const off = () => evs.forEach((n) => document.removeEventListener(n, kick, true));
      evs.forEach((n) => document.addEventListener(n, kick, true));
    }
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) { if (running && ctx.state === "running") { hiddenPaused = true; ctx.suspend().catch(() => {}); } }
      else if (hiddenPaused && running) { hiddenPaused = false; ctx.resume().catch(() => {}); }
    });
  }

  KF.audio = {
    refresh, shift, go, start, stop, toggle, setVol,
    gas: revGas,
    debug() {
      return {
        want, running, ctx: ctx ? ctx.state : null, rpm: +r.toFixed(3), effRpm: +effR.toFixed(3), gas: +gas.toFixed(3),
        mouse: +mouseN.toFixed(3), scroll: +scrollN.toFixed(3), vol, gain: eng ? +(eng.master.gain.value * eng.gate.gain.value).toFixed(4) : 0, gate: eng ? +eng.gate.gain.value.toFixed(3) : 0,
        freq: eng ? +(eng.rate.value * BASE_HZ).toFixed(1) : 0
      };
    },
    _build: build   // для офлайн-рендера в тестах
  };
  bind(); refresh();
  setTimeout(showInvite, 2600);
})();
