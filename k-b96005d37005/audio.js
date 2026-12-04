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
  function build(ctx, dest) {
    const master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 10; comp.attack.value = 0.003; comp.release.value = 0.15;
    master.connect(comp); comp.connect(dest);

    // тон: пила + квадрат с детюном + октава + суб
    const mix = ctx.createGain(); mix.gain.value = 0.6;
    const defs = [["sawtooth", 1, 0, 0.5], ["square", 1, 11, 0.32], ["sawtooth", 2, -9, 0.26], ["triangle", 0.5, 0, 0.18]];
    const oscs = defs.map((d) => {
      const o = ctx.createOscillator(); o.type = d[0]; o.detune.value = d[2];
      const g = ctx.createGain(); g.gain.value = d[3];
      o.connect(g); g.connect(mix); o.start();
      return { o, mult: d[1] };
    });
    // «дрожание» частоты (нестабильность зажигания, без вибрато-сирены)
    const wob = ctx.createOscillator(); wob.frequency.value = 3.1;
    const wobG = ctx.createGain(); wobG.gain.value = 9;
    wob.connect(wobG); oscs.forEach((x) => wobG.connect(x.o.detune)); wob.start();

    // дисторшн с асимметрией (чётные гармоники), затем ФВЧ убирает DC
    const shaper = ctx.createWaveShaper();
    const n = 1024, curve = new Float32Array(n), off = Math.tanh(0.35);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(3.4 * x + 0.35) - off; }
    shaper.curve = curve; shaper.oversample = "2x";
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 75;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 1.1;
    const pk = ctx.createBiquadFilter(); pk.type = "peaking"; pk.Q.value = 1.8; pk.gain.value = 8;
    mix.connect(shaper); shaper.connect(hp); hp.connect(lp); lp.connect(pk);

    // шум: «жужжание» (полоса) + глухой выхлоп
    const len = Math.floor(ctx.sampleRate * 2), nb = ctx.createBuffer(1, len, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true;
    const nbp = ctx.createBiquadFilter(); nbp.type = "bandpass"; nbp.Q.value = 0.8;
    const nbG = ctx.createGain(); nbG.gain.value = 0.1;
    const nlp = ctx.createBiquadFilter(); nlp.type = "lowpass"; nlp.frequency.value = 380; nlp.Q.value = 0.6;
    const nlG = ctx.createGain(); nlG.gain.value = 0.3;
    ns.connect(nbp); nbp.connect(nbG); ns.connect(nlp); nlp.connect(nlG); ns.start();

    // амплитудная пульсация: LFO на частоте вспышек + «чихание» на холостых
    const amp = ctx.createGain(); amp.gain.value = 0.68;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 40;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.3;
    lfo.connect(lfoG); lfoG.connect(amp.gain); lfo.start();
    const sp = ctx.createOscillator(); sp.type = "triangle"; sp.frequency.value = 8.5;
    const spG = ctx.createGain(); spG.gain.value = 0.1;
    sp.connect(spG); spG.connect(amp.gain); sp.start();

    const out = ctx.createGain(); out.gain.value = 0.6;
    pk.connect(amp); nbG.connect(amp); nlG.connect(amp); amp.connect(out); out.connect(master);

    function set(r, when, tc) {
      const t = when == null ? ctx.currentTime : when, k = tc == null ? 0.06 : tc;
      r = clamp(r, 0, 1.15);
      const f = 48 + 150 * r, rr = Math.min(r, 1);
      oscs.forEach((x) => x.o.frequency.setTargetAtTime(f * x.mult, t, k));
      lp.frequency.setTargetAtTime(900 + 2800 * rr, t, k);
      pk.frequency.setTargetAtTime(650 + 1500 * rr, t, k);
      nbp.frequency.setTargetAtTime(1500 + 2800 * rr, t, k);
      nbG.gain.setTargetAtTime(0.05 + 0.2 * rr, t, k);
      nlG.gain.setTargetAtTime(0.32 - 0.1 * rr, t, k);
      lfo.frequency.setTargetAtTime(f / 2, t, k);
      lfoG.gain.setTargetAtTime(0.26, t, k);
      spG.gain.setTargetAtTime((1 - rr) * 0.14, t, k);
      out.gain.setTargetAtTime(0.5 + 0.5 * rr, t, k);
    }
    set(0.1, ctx.currentTime, 0.001);
    return { master, set, osc: oscs[0].o };
  }

  /* ---------- Состояние ---------- */
  let ctx = null, eng = null, want = store.get("kf-sound") === "1" && !reduceMotion;
  let running = false, suspendT = 0, raf = 0, hiddenPaused = false;
  let vol = parseInt(store.get("kf-vol"), 10); if (!(vol >= 0 && vol <= 100)) vol = 55;
  const volGain = () => (vol / 100) * 0.4;      // 55 -> 0.22
  let r = 0.1, gas = 0, shiftT0 = -9, frameDist = 0, mouseN = 0, scrollN = 0, lastY = window.scrollY, lastT = 0, lastSet = 0, effR = 0.1;
  let lastX = null, lastYm = null;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0.001, (now - (lastT || now)) / 1000)); lastT = now;
    const ms = frameDist / dt / 2000; frameDist = 0;
    mouseN += (Math.min(1, ms) - mouseN) * (1 - Math.exp(-dt / (ms > mouseN ? 0.08 : 0.35)));
    const y = window.scrollY, ss = Math.abs(y - lastY) / dt / 3000; lastY = y;
    scrollN += (Math.min(1, ss) - scrollN) * (1 - Math.exp(-dt / (ss > scrollN ? 0.08 : 0.4)));
    gas *= Math.exp(-dt / 0.38);
    const target = clamp(0.1 + 0.5 * mouseN + 0.55 * scrollN + 0.6 * gas, 0.1, 1.15);
    r += (target - r) * (1 - Math.exp(-dt / (target > r ? 0.16 : 0.5)));   // маховик
    const st = now / 1000 - shiftT0;
    const dip = st < 0 || st > 1 ? 0 : st < 0.07 ? st / 0.07 : Math.exp(-(st - 0.07) / 0.14);
    effR = r * (1 - 0.42 * dip);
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
      if (!ctx) { ctx = new AC({ latencyHint: "interactive" }); eng = build(ctx, ctx.destination); }
      const p = ctx.resume(); if (p && p.catch) p.catch(() => {});
      eng.master.gain.cancelScheduledValues(ctx.currentTime);
      eng.master.gain.setTargetAtTime(volGain(), ctx.currentTime, 0.13);   // fade-in ~0.4 c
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
  function revGas(v) { if (running) gas = Math.max(gas, v); }
  function go() { if (running) { gas = 1; } }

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
    document.addEventListener("pointermove", (e) => {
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
        mouse: +mouseN.toFixed(3), scroll: +scrollN.toFixed(3), vol, gain: eng ? +eng.master.gain.value.toFixed(4) : 0,
        freq: eng ? +eng.osc.frequency.value.toFixed(1) : 0
      };
    },
    _build: build   // для офлайн-рендера в тестах
  };
  bind(); refresh();
  setTimeout(showInvite, 2600);
})();
