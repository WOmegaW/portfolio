/* Kart&Fun — концепт редизайна. Логика: i18n, рендер, калькулятор, форма, герой (WebGL / 2D). */
(function () {
  "use strict";
  const KF = window.KF;
  const L = (es, en, ru) => ({ es, en, ru });
  Object.assign(KF.ui, {
    "form.again": L("Nueva reserva", "New booking", "Новая бронь"),
    "sum.session": L("sesión", "session", "заезд"),
    "sum.sessions": L("sesiones", "sessions", "заездов"),
    "calc.hint": L("Añade pilotos para ver el precio.", "Add drivers to see the price.", "Добавьте пилотов, чтобы увидеть цену."),
    "close": L("Cerrar", "Close", "Закрыть"),
    "tour.hint": L("El tour se carga desde tourmkr.com al pulsar.", "The tour loads from tourmkr.com on click.", "Тур загружается с tourmkr.com по нажатию."),
    "vid.hint": L("YouTube (modo privacidad) al pulsar", "YouTube (privacy mode) on click", "YouTube (режим приватности) по нажатию")
  });

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const LANGS = ["es", "en", "ru"];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  let lang = store.get("kf-lang");
  if (LANGS.indexOf(lang) < 0) lang = "es";
  let loc = "malaga";
  const T = (o) => (o == null ? "" : typeof o === "string" || typeof o === "number" ? String(o) : o[lang] || o.es || "");
  const U = (k) => T(KF.ui[k]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = (n) => (Math.round(n * 100) / 100).toLocaleString(lang === "ru" ? "ru-RU" : lang === "en" ? "en-GB" : "es-ES") + " €";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const site = () => KF.sites[loc];
  const kartById = (id) => KF.karts.find((k) => k.id === id);

  /* ---------- Секции навигации ---------- */
  const NAV = [["circuitos", "nav.circuitos"], ["tarifas", "nav.tarifas"], ["karts", "nav.karts"], ["eventos", "nav.eventos"], ["escuela", "nav.escuela"], ["ranking", "nav.ranking"], ["media", "nav.media"], ["blog", "nav.blog"], ["faq", "nav.faq"], ["contacto", "nav.contacto"]];

  function renderNav() {
    $("#navMain").innerHTML = NAV.map((n) => `<a href="#${n[0]}">${esc(U(n[1]))}</a>`).join("");
    $("#mmenu").innerHTML = NAV.map((n) => `<a href="#${n[0]}">${esc(U(n[1]))}</a>`).join("") + `<a class="btn lime" href="#reserva" style="font-family:var(--body);font-size:1rem;border:0">${esc(U("nav.reserva"))}</a>`;
    $("#fNav").innerHTML = NAV.map((n) => `<li><a href="#${n[0]}">${esc(U(n[1]))}</a></li>`).join("") + `<li><a href="#reserva">${esc(U("nav.reserva"))}</a></li>`;
  }

  /* ---------- Видео-заглушки ---------- */
  function vthumb(id, title) {
    return `<button class="vthumb" type="button" data-yt="${id}" aria-label="${esc(U("btn.play"))}: ${esc(T(title))}"><span class="play"></span><span class="yt">${esc(U("vid.hint"))}</span></button>`;
  }
  function vcard(id, title, text) {
    return `<article class="video" data-reveal>${vthumb(id, title)}<div class="vbody"><h3>${esc(T(title))}</h3><p>${esc(T(text))}</p></div></article>`;
  }

  /* ---------- Статические data-i18n ---------- */
  function applyStatic() {
    document.documentElement.lang = lang;
    document.title = U("meta.title");
    $$("[data-i18n]").forEach((e) => { const v = U(e.dataset.i18n); if (v) e.textContent = v; });
    $$("[data-i18n-ph]").forEach((e) => e.setAttribute("placeholder", U(e.dataset.i18nPh)));
    $$("[data-i18n-aria]").forEach((e) => e.setAttribute("aria-label", U(e.dataset.i18nAria)));
    $$(".langs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false"));
    $("#mClose").setAttribute("aria-label", U("close"));
    $("#fCredit").textContent = KF.contact.legal.credit.name;
    $("#fCredit").href = KF.contact.legal.credit.url;
    $("#fCookies").href = KF.contact.legal.cookies;
    $("#fOrig").href = KF.contact.origin;
    $("#fSoc").innerHTML = KF.contact.social.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a></li>`).join("");
    const belt = $("#belt");
    const unit = `<span><i class="chk"></i>${esc(U("marquee"))}</span>`;
    belt.innerHTML = unit.repeat(8);
  }

  /* ---------- Переключатель трасс ---------- */
  function renderLocSwitch() {
    $$("[data-locswitch]").forEach((box) => {
      box.setAttribute("aria-label", U("track.switch"));
      box.innerHTML = Object.keys(KF.sites).map((id) => `<button type="button" data-loc="${id}" aria-pressed="${id === loc}">${esc(KF.sites[id].city)}</button>`).join("");
    });
  }
  function setLoc(id) {
    if (!KF.sites[id] || id === loc) return;
    loc = id;
    $$("[data-locswitch] button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.loc === loc ? "true" : "false"));
    renderCircuits(); renderTarifas(); renderCalcBody(); updateCalc(); renderBoard(); renderEventsPanel();
    const f = $("#bf [name=loc]"); if (f) f.value = loc;
    if (window.KFHero) window.KFHero.setTrack(loc);
    observeReveals();
  }

  /* ---------- Трассы ---------- */
  function renderCircuits() {
    const s = site();
    const img = loc === "malaga" ? "road" : "sunset";
    $("#circH").textContent = T(s.title);
    $("#circLead").textContent = T(s.lead);
    const extras = s.extras.map((x) => `<span class="chip">${esc(T(x))}</span>`).join("");
    $("#circPanel").innerHTML = `
      <div class="panel-photo" data-reveal>
        <img src="img/${img}-1600.webp" srcset="img/${img}-800.webp 800w, img/${img}-1600.webp 1600w" sizes="(max-width:960px) 100vw, 640px" alt="" loading="lazy">
        <div class="tag"><small>${esc(T(s.tag))}</small>${esc(s.name)}</div>
      </div>
      <div class="prose" data-reveal>
        <div class="spec-row">
          <div class="spec"><b>${s.length} ${esc(U("unit.m"))}</b><span>${esc(U("length"))}</span></div>
          <div class="spec"><b>${s.width} ${esc(U("unit.m"))}</b><span>${esc(U("width"))}</span></div>
          <div class="spec"><b>${s.laps}</b><span>${esc(U("lapsLabel"))}</span></div>
        </div>
        ${s.desc.map((p) => `<p>${esc(T(p))}</p>`).join("")}
        ${s.badge ? `<p><span class="demo-tag" style="background:var(--lime)">${esc(T(s.badge))}</span></p>` : ""}
        <p><b>${esc(T(s.address))}</b><br>${esc(T(s.near))}</p>
        ${s.note ? `<p style="color:var(--muted);font-size:.85rem">${esc(T(s.note))}</p>` : ""}
        <div class="chips">${extras}</div>
        <p style="color:var(--yellow);font-weight:600">${esc(T(KF.circuitsCommon.booking))}</p>
        <div class="hero-btns" style="margin-top:14px"><a class="btn lime" href="#reserva" data-book="${loc}">${esc(U("btn.bookNow"))}</a><a class="btn ghost" href="tel:${KF.contact.phoneTel}">${esc(U("btn.call"))} 951 13 69 18</a></div>
        ${s.whyDiff ? `<p class="lapsnote">${esc(T(s.whyDiff))}</p>` : ""}
      </div>`;
    if (loc === "malaga") {
      $("#circVideos").innerHTML = `<h3 class="h2" style="grid-column:1/-1;font-size:clamp(1.3rem,3.6vw,2.2rem);margin:20px 0 0">${esc(T(s.videosTitle))}</h3>` + s.videos.map((v) => vcard(v.id, v.title, v.text)).join("");
      $("#circWhy").innerHTML = s.why.map((w, i) => `<div class="card" data-reveal style="--d:${i * 0.08}s"><span class="n">0${i + 1}</span><h3>${esc(T(w.t))}</h3><p>${esc(T(w.p))}</p></div>`).join("");
    } else {
      $("#circVideos").innerHTML = vcard(s.sunset.video, s.sunset.t, s.sunset.p);
      const pad = s.paddock;
      $("#circWhy").innerHTML = `
        <div class="card" data-reveal style="grid-column:1/-1"><h3>${esc(T(pad.t))}</h3>${pad.p.map((p) => `<p style="margin-top:8px">${esc(T(p))}</p>`).join("")}</div>
        <div class="card" data-reveal><span class="n">01</span><h3>${esc(T(s.cta.t))}</h3><p>${esc(T(s.cta.p))}</p></div>
        <div class="card" data-reveal><span class="n">02</span><h3>${esc(T(KF.circuitsCommon.bookingEstepona))}</h3><p><a href="tel:${KF.contact.phoneTel}" style="color:var(--lime);font-weight:800;font-size:1.4rem;text-decoration:none">951 13 69 18</a></p></div>`;
    }
    $("#circExtra").innerHTML = "";
  }

  /* ---------- Тарифы ---------- */
  function renderTarifas() {
    const t = KF.tarifas;
    const s = site();
    $("#hoursCard").innerHTML = `<div class="hours-big"><b>${esc(T(t.hours))}</b><span>${esc(T(t.walkin))}</span></div><div class="hours-note">${esc(T(t.bookOnly))}</div>`;
    $("#tarSingle").innerHTML = `<div class="kgrid">${KF.karts.map((k) => {
      const ladder = k.prices.length > 1
        ? `<div class="ladder">${k.prices.map((p, i) => `<div><span>${esc(T(t.sessions[i]))}</span><b>${p}€</b></div>`).join("")}</div>`
        : `<p class="note">${esc(T(t.biplazaNote))}</p>`;
      return `<article class="kcard" style="--c:${k.color}" data-reveal><div class="cc">${k.cc}</div><h3>${esc(T(k.name))}</h3><p class="req">${esc(T(k.req))}</p><div class="from">${k.prices[0]}€ <small>${esc(T(t.perSession))} · ${esc(T(t.session))}</small></div>${ladder}<p class="note">${esc(T(t.sizeNote))}</p><button class="btn lime sm" type="button" data-prebook="${k.id}">${esc(U("btn.book"))}</button></article>`;
    }).join("")}</div>`;
    $("#tarGroup").innerHTML = `
      <p class="intro-group">${esc(T(t.groupsIntro))}</p>
      <h3 class="h2" style="font-size:clamp(1.3rem,3.6vw,2.2rem)">${esc(T(t.groupsTitle))}</h3>
      <div class="mgrid" style="margin-top:20px">${t.modes.map((m) => {
        const laps = s.groupLaps ? (m.final ? s.laps : s.laps) : 15;
        const lines = [T(t.practice), T(t.quali)];
        if (m.final) { lines.push(T(t.preLine(15))); lines.push(T(t.finalLine(15))); } else lines.push(T(t.raceLine(15)));
        return `<article class="mcard ${m.final ? "gp" : ""}" data-reveal><span class="flagc"></span><h3>${m.name}</h3><div class="cc">${m.cc}</div><div class="price">${m.price}€ <small>${esc(T(t.perPerson))}</small></div><p class="minp">${esc(T(t.groupMin))}</p><ul>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul><button class="btn lime sm" type="button" data-prebook-group="${m.id}">${esc(U("btn.book"))}</button></article>`;
      }).join("")}</div>
      <p class="lapsnote">${esc(T(t.lapsNote))}</p>`;
    $("#perks").innerHTML = t.perks.map((p, i) => `<div class="perk" data-reveal style="--d:${i * 0.07}s"><b>${esc(T(p.t))}</b><span>${esc(T(p.p))}</span></div>`).join("");
  }

  /* ---------- Калькулятор ---------- */
  const calc = {
    mode: "single",
    rows: { comp: { n: 0, s: 1 }, ext: { n: 2, s: 1 }, jun: { n: 0, s: 1 }, bip: { n: 0, s: 1 }, inf: { n: 0, s: 1 } },
    group: { mode: "mini270", people: 10 },
    cumple: { day: "week", n: { inf: 0, jun: 0, ext: 6, bip: 0 } }
  };
  const stepper = (k, f, v) => `<div class="step" data-k="${k}" data-f="${f}"><button type="button" data-act="-" aria-label="−">−</button><output>${v}</output><button type="button" data-act="+" aria-label="+">+</button></div>`;

  function renderCalcBody() {
    const c = KF.calc;
    $("#calcH").textContent = T(c.title);
    $("#calcSub").textContent = T(c.sub);
    $("#calcModes").innerHTML = Object.keys(c.modes).map((m) => `<button type="button" data-cmode="${m}" aria-pressed="${calc.mode === m}">${esc(T(c.modes[m]))}</button>`).join("");
    $("#totLabel").textContent = T(c.total);
    $("#calcBook").textContent = T(c.book);
    $("#totNote").textContent = T(c.note);
    const body = $("#calcBody");
    if (calc.mode === "single") {
      body.innerHTML = KF.karts.map((k) => {
        const r = calc.rows[k.id];
        const opts = (k.prices.length > 1 ? [1, 2, 3] : [1, 2, 3]).map((n) => `<option value="${n}" ${r.s === n ? "selected" : ""}>${n} ${esc(U(n === 1 ? "sum.session" : "sum.sessions"))}</option>`).join("");
        return `<div class="crow" data-row="${k.id}"><div class="nm"><b>${esc(T(k.name))} · ${k.cc}</b><span>${esc(T(k.req))}${k.prices.length === 1 ? " · " + esc(T(c.biplazaPer)) : ""}</span></div>${stepper(k.id, "n", r.n)}<select class="sm" data-k="${k.id}" aria-label="${esc(T(c.sessions))}">${opts}</select><div class="sub" data-sub="${k.id}">0 €</div></div>`;
      }).join("");
    } else if (calc.mode === "group") {
      const mo = KF.tarifas.modes.map((m) => `<option value="${m.id}" ${calc.group.mode === m.id ? "selected" : ""}>${m.name} ${m.cc} · ${m.price} €</option>`).join("");
      body.innerHTML = `<div class="cgrid"><div><label class="fl" for="gMode">${esc(T(c.format))}</label><select id="gMode">${mo}</select></div><div><label class="fl">${esc(T(c.people))}</label>${stepper("grp", "people", calc.group.people)}</div></div><ul class="ticks" id="gInfo"></ul>`;
    } else {
      const day = `<div class="seg" role="group">${["week", "sun"].map((d) => `<button type="button" data-cday="${d}" aria-pressed="${calc.cumple.day === d}">${esc(T(d === "week" ? c.dayWeek : c.daySun))}</button>`).join("")}</div>`;
      const rows = KF.birthday.rows.map((r) => `<div class="crow" data-row="${r.id}"><div class="nm"><b>${esc(T(r.name))}</b><span>${esc(T(r.h))}</span></div>${stepper(r.id, "kids", calc.cumple.n[r.id])}<span></span><div class="sub" data-sub="${r.id}">0 €</div></div>`).join("");
      const bip = `<div class="crow" data-row="bip"><div class="nm"><b>BIPLAZA</b><span>${esc(T(KF.birthday.biplaza.label))}</span></div>${stepper("bip", "kids", calc.cumple.n.bip)}<span></span><div class="sub" data-sub="bip">0 €</div></div>`;
      body.innerHTML = day + rows + bip;
    }
  }

  function computeCalc() {
    const c = KF.calc;
    const lines = []; let total = 0; let warn = ""; let people = 0;
    if (calc.mode === "single") {
      KF.karts.forEach((k) => {
        const r = calc.rows[k.id]; if (!r.n) return;
        const unit = k.prices.length > 1 ? k.prices[r.s - 1] : k.prices[0] * r.s;
        const sub = unit * r.n; total += sub; people += r.n;
        lines.push(`${r.n} × ${T(k.name)} (${r.s} ${U(r.s === 1 ? "sum.session" : "sum.sessions")}) — ${eur(sub)}`);
      });
    } else if (calc.mode === "group") {
      const m = KF.tarifas.modes.find((x) => x.id === calc.group.mode);
      const n = calc.group.people; total = m.price * n; people = n;
      lines.push(`${n} × ${m.name} ${m.cc} (${eur(m.price)} ${T(c.perPerson)})`);
      const s = site();
      lines.push(`${site().city}: ${s.laps}${m.final ? " + " + s.laps : ""} ${T(c.laps)}`);
      if (n < 10) warn = T(c.minWarn(10));
    } else {
      KF.birthday.rows.forEach((r) => {
        const n = calc.cumple.n[r.id]; if (!n) return;
        const unit = calc.cumple.day === "week" ? r.week : r.sun; total += unit * n; people += n;
        lines.push(`${n} × ${T(r.name)} — ${eur(unit * n)}`);
      });
      const nb = calc.cumple.n.bip;
      if (nb) { total += KF.birthday.biplaza.price * nb; people += nb; lines.push(`${nb} × BIPLAZA — ${eur(KF.birthday.biplaza.price * nb)}`); }
      if (people < 6) warn = T(c.minWarnKids);
    }
    if (!lines.length) lines.push(U("calc.hint"));
    return { total, lines, warn, people };
  }

  function updateCalc() {
    // in-place update
    $$("#calcBody .step").forEach((st) => {
      const k = st.dataset.k, f = st.dataset.f;
      let v;
      if (f === "n") v = calc.rows[k].n; else if (f === "people") v = calc.group.people; else v = calc.cumple.n[k];
      $("output", st).textContent = v;
    });
    if (calc.mode === "single") {
      KF.karts.forEach((k) => {
        const r = calc.rows[k.id]; const unit = k.prices.length > 1 ? k.prices[r.s - 1] : k.prices[0] * r.s;
        const e = $(`[data-sub="${k.id}"]`); if (e) e.textContent = eur(unit * r.n);
      });
    } else if (calc.mode === "cumple") {
      KF.birthday.rows.forEach((r) => { const e = $(`[data-sub="${r.id}"]`); if (e) e.textContent = eur((calc.cumple.day === "week" ? r.week : r.sun) * calc.cumple.n[r.id]); });
      const e = $('[data-sub="bip"]'); if (e) e.textContent = eur(KF.birthday.biplaza.price * calc.cumple.n.bip);
    } else {
      const m = KF.tarifas.modes.find((x) => x.id === calc.group.mode); const s = site(); const t = KF.tarifas;
      const info = $("#gInfo");
      if (info) {
        const items = [T(t.practice), T(t.quali), m.final ? T(t.preLine(s.laps)) : T(t.raceLine(s.laps))];
        if (m.final) items.push(T(t.finalLine(s.laps)));
        info.innerHTML = items.map((i) => `<li>${esc(i)}</li>`).join("") + `<li>${esc(T(t.groupMin))}</li>`;
      }
    }
    const r = computeCalc();
    $("#totVal").textContent = (Math.round(r.total * 100) / 100).toLocaleString(lang === "ru" ? "ru-RU" : lang === "en" ? "en-GB" : "es-ES");
    $("#totList").innerHTML = r.lines.map((l) => `<li>${esc(l)}</li>`).join("");
    $("#totWarn").textContent = r.warn;
    calc._last = r;
  }

  function bindCalc() {
    const box = $("#calc");
    box.addEventListener("click", (e) => {
      const m = e.target.closest("[data-cmode]");
      if (m) { calc.mode = m.dataset.cmode; renderCalcBody(); updateCalc(); return; }
      const d = e.target.closest("[data-cday]");
      if (d) { calc.cumple.day = d.dataset.cday; $$("[data-cday]").forEach((b) => b.setAttribute("aria-pressed", b === d)); updateCalc(); return; }
      const b = e.target.closest(".step button");
      if (b) {
        const st = b.parentElement, k = st.dataset.k, f = st.dataset.f, dlt = b.dataset.act === "+" ? 1 : -1;
        if (f === "n") calc.rows[k].n = Math.max(0, Math.min(30, calc.rows[k].n + dlt));
        else if (f === "people") calc.group.people = Math.max(1, Math.min(200, calc.group.people + dlt * (e.shiftKey ? 5 : 1)));
        else calc.cumple.n[k] = Math.max(0, Math.min(40, calc.cumple.n[k] + dlt));
        updateCalc();
      }
    });
    box.addEventListener("change", (e) => {
      if (e.target.id === "gMode") { calc.group.mode = e.target.value; updateCalc(); }
      else if (e.target.matches("select[data-k]")) { calc.rows[e.target.dataset.k].s = +e.target.value; updateCalc(); }
    });
    $("#calcBook").addEventListener("click", () => {
      const r = calc._last || computeCalc();
      const karts = {}; let type = "general";
      if (calc.mode === "single") KF.karts.forEach((k) => { karts[k.id] = calc.rows[k.id].n; });
      else if (calc.mode === "cumple") { type = "cumple"; Object.keys(calc.cumple.n).forEach((k) => { karts[k] = calc.cumple.n[k]; }); }
      else { const m = KF.tarifas.modes.find((x) => x.id === calc.group.mode); karts[m.cc === "420cc" ? "comp" : "ext"] = calc.group.people; }
      fillForm({ type, loc, karts, notes: r.lines.join("\n") + "\n≈ " + eur(r.total) });
      $("#reserva").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Карты, «почему», бренды ---------- */
  function renderFleet() {
    const f = KF.fleet;
    $("#fleetH").textContent = T(f.title);
    $("#fleetIntro").textContent = T(f.sub) + ". " + T(f.intro);
    $("#fleetTags").innerHTML = f.taglines.map((x) => `<span>${esc(T(x))}</span>`).join("");
    $("#fleetGrid").innerHTML = f.items.map((it, i) => `<article class="fcard" data-reveal style="--d:${i * 0.1}s"><div class="cc">${it.cc}</div><h3>${esc(T(it.name))}</h3><dl>${it.specs.map((s) => `<dt>${esc(T(s.k))}</dt><dd>${esc(T(s.v))}</dd>`).join("")}</dl><a class="btn ghost sm" style="margin-top:18px" href="#tarifas">${esc(T(f.more))}</a></article>`).join("");
    $("#whyH").textContent = T(KF.why.title);
    $("#whyGrid").innerHTML = KF.why.items.map((w, i) => `<div class="card" data-reveal style="--d:${i * 0.07}s"><span class="n">0${i + 1}</span><h3>${esc(T(w.t))}</h3><p>${esc(T(w.p))}</p></div>`).join("");
    $("#brands").innerHTML = `<h3>${esc(T(f.brandsTitle))}</h3><p>${esc(T(f.brandsSub))}</p>` + f.brands.map((b) => `<span class="brand">${esc(b)}</span>`).join("");
  }

  /* ---------- События ---------- */
  const evTabState = { tab: "cumple" };
  function renderEvents() {
    const e = KF.events;
    $("#evH").textContent = T(e.intro.t);
    $("#evLead").textContent = T(e.intro.p);
    const cards = [["despedidas", "🥂", "#evTabs", "despedidas"], ["cumple", "🎂", "#evTabs", "cumple"], ["team", "🏁", "#evTabs", "team"], ["escuela", "🎓", "#escuela", null], ["reserva", "📝", "#reserva", null], ["info", "ℹ️", "#karts", null]];
    $("#evGrid").innerHTML = cards.map((c, i) => `<a class="evc" data-reveal style="--d:${i * 0.06}s" href="${c[2] === "#evTabs" ? "#eventos" : c[2]}" ${c[3] ? `data-evtab="${c[3]}"` : ""}><span class="ic" aria-hidden="true">${c[1]}</span><h3>${esc(T(e.cards[c[0]].t))}</h3><p>${esc(T(e.cards[c[0]].p))}</p><span class="go">${esc(U("btn.details"))} →</span></a>`).join("");
    renderEventsPanel();
  }
  function renderEventsPanel() {
    const tab = evTabState.tab; const e = KF.events; const bd = KF.birthday;
    $$("#evTabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
    let h = "";
    if (tab === "cumple") {
      const priceRows = (key) => bd.rows.map((r) => `<tr><td>${esc(T(r.name))}<small>${esc(T(r.h))}</small></td><td class="pr">${r[key]},00 €</td><td>${esc(T(bd.perChild))}</td></tr>`).join("");
      h = `<h3 class="t">${esc(T(bd.title))}</h3><p class="lead" style="color:var(--yellow);font-weight:700">${esc(T(bd.sub))}</p>
      <div class="cols" style="margin-top:20px"><div class="prose"><p>${esc(T(bd.intro))}</p><h3>${esc(T(bd.stepsTitle))}</h3><ol class="steps">${bd.steps.map((s) => `<li><b>${esc(T(s.t))}</b>${esc(T(s.p))}</li>`).join("")}</ol></div>
      <div><div class="tbl-wrap"><table class="pricetab"><thead><tr><th colspan="3">${esc(T(bd.weekdays))}</th></tr></thead><tbody>${priceRows("week")}</tbody></table>
      <table class="pricetab"><thead><tr><th colspan="3">${esc(T(bd.sundays))}</th></tr></thead><tbody>${priceRows("sun")}</tbody></table>
      <table class="pricetab"><thead><tr><th colspan="3">${esc(T(bd.otherTitle))}</th></tr></thead><tbody><tr><td>BIPLAZA</td><td class="pr">${bd.biplaza.price},00 €</td><td>${esc(T(bd.biplaza.label))}</td></tr></tbody></table></div>
      <div class="card" style="margin-top:14px"><h3>${esc(T(bd.infoTitle))}</h3><ul class="ticks">${bd.info.map((i) => `<li>${esc(T(i))}</li>`).join("")}</ul></div>
      <div class="hero-btns"><button class="btn lime" type="button" data-evbook="cumple">${esc(T(bd.formTitle))}</button></div></div></div>`;
    } else if (tab === "despedidas") {
      const d = e.despedidas;
      h = `<h3 class="t">${esc(T(d.title))}</h3><p class="lead" style="color:var(--yellow);font-weight:700">${esc(T(d.lead))}</p><div class="prose" style="margin-top:14px">${d.p.map((p) => `<p>${esc(T(p))}</p>`).join("")}</div>
      <h3 class="t" style="font-size:1.3rem;margin-top:22px">${esc(T(d.formatsTitle))}</h3><div class="fmt">${d.formats.map((f) => `<div class="card"><h3>${esc(T(f.t))}</h3><ul class="ticks">${f.items.map((i) => `<li>${esc(T(i))}</li>`).join("")}</ul></div>`).join("")}</div>
      <div class="cols">${d.blocks.map((b) => `<div class="prose"><h3>${esc(T(b.t))}</h3>${(b.p || []).map((p) => `<p>${esc(T(p))}</p>`).join("")}${b.lead ? `<p>${esc(T(b.lead))}</p>` : ""}${b.list ? `<ul class="ticks">${b.list.map((i) => `<li>${esc(T(i))}</li>`).join("")}</ul>` : ""}</div>`).join("")}</div>
      <div class="hero-btns"><button class="btn lime" type="button" data-evbook="despedida">${esc(T(d.formTitle))}</button></div>`;
    } else {
      const d = e.team;
      h = `<h3 class="t">${esc(T(d.title))}</h3><p class="lead" style="color:var(--yellow);font-weight:700">${esc(T(d.lead))}</p>
      <div class="cols" style="margin-top:20px">${d.blocks.map((b) => `<div class="prose"><h3>${esc(T(b.t))}</h3>${(b.p || []).map((p) => `<p>${esc(T(p))}</p>`).join("")}${b.lead ? `<p>${esc(T(b.lead))}</p>` : ""}${b.list ? `<ul class="ticks">${b.list.map((i) => `<li>${esc(T(i))}</li>`).join("")}</ul>` : ""}</div>`).join("")}</div>
      <div class="hero-btns"><button class="btn lime" type="button" data-evbook="team">${esc(T(d.formTitle))}</button></div>`;
    }
    $("#evPanel").innerHTML = h;
  }

  /* ---------- Школа ---------- */
  function renderEscuela() {
    const s = KF.escuela;
    $("#escBody").innerHTML = `
      <div data-reveal><span class="eyebrow" data-i18n="sec.escuela">${esc(U("sec.escuela"))}</span><h2 class="h2">${esc(T(s.title))}</h2><span class="badge-year">${esc(T(s.years))}</span></div>
      <div class="cols"><div class="prose" data-reveal>${s.philosophy.map((p) => `<p>${esc(T(p))}</p>`).join("")}</div>
      <div class="prose" data-reveal><h3>${esc(T(s.welcomeTitle))}</h3>${s.welcome.map((p) => `<p>${esc(T(p))}</p>`).join("")}<h3>${esc(T(s.modesTitle))}</h3><ul class="ticks">${s.modes.map((m) => `<li>${esc(T(m))}</li>`).join("")}</ul><p style="color:var(--yellow);font-weight:600">${esc(T(s.modesNote))}</p></div></div>
      <h3 class="h2" style="font-size:clamp(1.2rem,3.4vw,2rem);margin:46px 0 20px" data-reveal>${esc(T(s.scheduleTitle))}</h3>
      <div class="sgrid">${s.groups.map((g, i) => `<article class="sc" data-reveal style="--d:${i * 0.06}s"><h3>${esc(T(g.g))}</h3><div class="p">${g.price} € <small>${esc(T(g.unit))}</small></div><div class="when">${esc(T(g.when))}</div>${g.extra ? `<div class="ex">${esc(T(g.extra))}</div>` : ""}<div class="ex">${esc(T(s.guarantee))}</div><a class="btn ghost sm" style="margin-top:10px" href="#reserva">${esc(U("nav.contacto"))}</a></article>`).join("")}</div>
      <div class="cols" style="margin-top:40px">${s.info.map((b) => `<div class="card" data-reveal><h3>${esc(T(b.t))}</h3><ul class="ticks">${b.items.map((i) => `<li>${esc(T(i))}</li>`).join("")}</ul></div>`).join("")}</div>
      <div class="photo-strip" data-reveal><img src="img/sunset-1600.webp" srcset="img/sunset-800.webp 800w, img/sunset-1600.webp 1600w" sizes="100vw" alt="" loading="lazy"><div><b style="font:800 1.2rem var(--display);text-transform:uppercase">Kart&amp;Fun Estepona</b></div></div>`;
  }

  /* ---------- Таблица времени (демо) ---------- */
  const rankState = { cls: "comp" };
  const fmtTime = (s) => { const m = Math.floor(s / 60); const r = s - m * 60; return `${m}:${r.toFixed(3).padStart(6, "0")}`; };
  function renderBoard() {
    const lb = KF.leaderboard;
    $("#rankNote").innerHTML = `<span class="demo-tag">${esc(T(lb.demo))}</span> ${esc(T(lb.note))}`;
    $("#rankTabs").innerHTML = lb.classes.map((c) => `<button type="button" role="tab" data-rank="${c.id}" aria-selected="${rankState.cls === c.id}">${esc(T(c.label))}</button>`).join("");
    const rows = lb.data[loc][rankState.cls];
    const best = rows[0][1], worst = rows[rows.length - 1][1];
    const cl = lb.classes.find((c) => c.id === rankState.cls);
    $("#board").innerHTML = `<table><thead><tr><th>${esc(T(lb.cols.pos))}</th><th>${esc(T(lb.cols.driver))}</th><th class="kt">${esc(T(lb.cols.kart))}</th><th>${esc(T(lb.cols.time))}</th><th>${esc(T(lb.cols.gap))}</th></tr></thead><tbody>${rows.map((r, i) => {
      const w = 100 - ((r[1] - best) / (worst - best + 0.001)) * 55;
      return `<tr><td class="pos">${i + 1}</td><td class="drv"><b>${esc(r[0])}</b><div class="bar2"><i data-w="${w.toFixed(1)}"></i></div></td><td class="kt">${esc(T(cl.label))}</td><td class="tm">${fmtTime(r[1])}</td><td class="gap">${i ? "+" + (r[1] - best).toFixed(3) : "—"}</td></tr>`;
    }).join("")}</tbody></table>`;
    requestAnimationFrame(() => requestAnimationFrame(() => $$("#board .bar2 i").forEach((i) => { i.style.width = i.dataset.w + "%"; })));
  }

  /* ---------- Медиа ---------- */
  const tourState = { which: "malaga" };
  function renderMedia() {
    const c = KF.collab;
    $("#collabH").textContent = T(c.title);
    $("#collabP").innerHTML = c.p.map((p) => `<p>${esc(T(p))}</p>`).join("");
    $("#collabVideos").innerHTML = c.videos.map((v) => vcard(v.id, v.t, v.p)).join("");
    $("#tourH").textContent = T(c.tourTitle);
    $("#tourP").textContent = T(c.tourP);
    $("#tourTabs").innerHTML = [["malaga", c.tourMalaga], ["estepona", c.tourEstepona]].map((x) => `<button type="button" role="tab" data-tour="${x[0]}" aria-selected="${tourState.which === x[0]}">${esc(T(x[1]))}</button>`).join("");
    $("#tourFrame").innerHTML = `<button class="btn lime" type="button" data-tourload="1">${esc(U("btn.openTour"))}</button><span class="yt" style="position:absolute;left:14px;bottom:10px;font:700 .72rem var(--display);color:var(--muted)">${esc(U("tour.hint"))}</span>`;
    $("#tourNote").textContent = T(c.tourNote);
    $("#socBox").innerHTML = `<div><h3>${esc(T(c.social.t))}</h3><p>${esc(T(c.social.p))}</p></div><div class="sl">${KF.contact.social.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join("")}</div>`;
  }

  /* ---------- Блог ---------- */
  function fmtDate(d) {
    return new Date(d + "T12:00:00").toLocaleDateString(lang === "ru" ? "ru-RU" : lang === "en" ? "en-GB" : "es-ES", { day: "numeric", month: "short", year: "numeric" });
  }
  function renderBlog() {
    const b = KF.blog;
    $("#blogH").textContent = T(b.title);
    $("#blogCat").textContent = T(b.category);
    $("#posts").innerHTML = b.posts.map((p, i) => `<button class="post" type="button" data-post="${p.id}" data-reveal style="--d:${i * 0.07}s"><span class="num">0${i + 1}</span><time datetime="${p.date}">${fmtDate(p.date)} · ${esc(T(b.author))}</time><h3>${esc(T(p.title))}</h3><p>${esc(T(p.excerpt))}</p><span class="more">${esc(T(b.read))} →</span></button>`).join("");
  }
  let lastFocus = null;
  function openPost(id) {
    const b = KF.blog; const p = b.posts.find((x) => x.id === id); if (!p) return;
    lastFocus = document.activeElement;
    const body = p.body.map((x) => {
      if (x.h) return `<h4>${esc(T(x.h))}</h4>`;
      if (x.p) return `<p>${esc(T(x.p))}</p>`;
      if (x.ul) return `<ul>${x.ul.map((i) => `<li>${esc(T(i))}</li>`).join("")}</ul>`;
      if (x.yt) return vthumb(x.yt, p.title);
      if (x.a) return `<p><a href="${x.a}" target="_blank" rel="noopener">${esc(T(x.l))}</a></p>`;
      return "";
    }).join("");
    $("#mBody").innerHTML = `<time style="font:700 .78rem var(--display);color:var(--yellow)">${fmtDate(p.date)} · ${esc(T(b.author))}</time><h3 id="mTitle">${esc(T(p.title))}</h3>${p.subtitle ? `<p class="sub">${esc(T(p.subtitle))}</p>` : ""}<div class="body">${body}</div>`;
    $("#modal").classList.add("open");
    document.body.style.overflow = "hidden";
    $("#mClose").focus();
  }
  function closeModal() {
    $("#modal").classList.remove("open");
    document.body.style.overflow = "";
    $("#mBody").innerHTML = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- FAQ ---------- */
  function renderFaq() {
    $("#faqH").textContent = T(KF.faq.title);
    $("#acc").innerHTML = KF.faq.items.map((it, i) => `<div class="acc-i" data-reveal><h3 style="font-size:inherit"><button class="acc-q" type="button" aria-expanded="false" aria-controls="fa${i}" id="fq${i}"><span>${esc(T(it.q))}</span><i aria-hidden="true"></i></button></h3><div class="acc-a" id="fa${i}" role="region" aria-labelledby="fq${i}"><div><p>${esc(T(it.a))}</p></div></div></div>`).join("");
  }

  /* ---------- Форма брони ---------- */
  let formSnapshot = null;
  function snapshotForm() {
    const f = $("#bf"); if (!f) return;
    formSnapshot = {};
    $$("input,select,textarea", f).forEach((e) => {
      if (!e.name) return;
      if (e.type === "radio") { if (e.checked) formSnapshot[e.name] = e.value; }
      else if (e.type === "checkbox") formSnapshot[e.name] = e.checked;
      else formSnapshot[e.name] = e.value;
    });
  }
  function restoreForm() {
    const f = $("#bf"); if (!f || !formSnapshot) return;
    Object.keys(formSnapshot).forEach((n) => {
      const v = formSnapshot[n];
      const els = $$(`[name="${n}"]`, f);
      els.forEach((e) => {
        if (e.type === "radio") e.checked = e.value === v;
        else if (e.type === "checkbox") e.checked = !!v;
        else e.value = v;
      });
      const ko = n.match(/^k_(\w+)$/); if (ko) { const o = $(`[data-kq="${ko[1]}"] output`, f); if (o) o.textContent = v; }
    });
  }
  function renderForm() {
    snapshotForm();
    const fm = KF.form, F = fm.f;
    $("#bookH").textContent = T(fm.title);
    $("#bookSub").textContent = T(fm.sub);
    const kq = KF.karts.map((k) => `<div class="r"><span>${esc(T(k.form))}</span><div class="step" data-kq="${k.id}"><button type="button" data-act="-" aria-label="−">−</button><output>0</output><input type="hidden" name="k_${k.id}" value="0"><button type="button" data-act="+" aria-label="+">+</button></div></div>`).join("");
    $("#formMount").innerHTML = `<form class="bf" id="bf" novalidate>
      <div><label class="fl" for="f-type">${esc(T(F.type))}</label><select id="f-type" name="type">${Object.keys(fm.types).map((t) => `<option value="${t}">${esc(T(fm.types[t]))}</option>`).join("")}</select></div>
      <div class="two">
        <div><label class="fl" for="f-name">${esc(T(F.name))} *</label><input id="f-name" name="name" type="text" autocomplete="name"><div class="err" data-err="name"></div></div>
        <div data-only="cumple"><label class="fl" for="f-child">${esc(T(F.child))} *</label><input id="f-child" name="child" type="text"><div class="err" data-err="child"></div></div>
        <div data-only="team"><label class="fl" for="f-comp">${esc(T(F.company))} *</label><input id="f-comp" name="company" type="text" autocomplete="organization"><div class="err" data-err="company"></div></div>
        <div><label class="fl" for="f-phone">${esc(T(F.phone))} *</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"><div class="err" data-err="phone"></div></div>
        <div><label class="fl" for="f-mail">${esc(T(F.email))} *</label><input id="f-mail" name="email" type="email" autocomplete="email"><div class="err" data-err="email"></div></div>
        <div><label class="fl" for="f-loc">${esc(T(F.place))} *</label><select id="f-loc" name="loc">${Object.keys(KF.sites).map((s) => `<option value="${s}">${esc(KF.sites[s].city)}</option>`).join("")}</select></div>
        <div><label class="fl" for="f-date">${esc(T(F.date))} *</label><input id="f-date" name="date" type="date"><div class="err" data-err="date"></div></div>
      </div>
      <div><span class="fl" id="celLbl">${esc(T(F.celebration))} *</span><div class="radios" role="radiogroup" aria-labelledby="celLbl"><label><input type="radio" name="cel" value="si">${esc(T(F.yes))}</label><label><input type="radio" name="cel" value="no" checked>${esc(T(F.no))}</label></div></div>
      <div><span class="fl">${esc(T(F.karts))} *</span><div class="kq">${kq}</div><div class="err" data-err="karts"></div></div>
      <div><label class="fl" for="f-notes">${esc(T(F.notes))}</label><textarea id="f-notes" name="notes" rows="3"></textarea></div>
      <div><span class="fl">${esc(T(F.privacy))} *</span><div class="priv" tabindex="0">${esc(T(fm.privacyText))}</div></div>
      <label class="chk-l"><input type="checkbox" name="privacy"><span>${esc(T(F.privacy))}</span></label><div class="err" data-err="privacy"></div>
      <p class="demo-note">${esc(T(fm.demoNote))}</p>
      <button class="btn lime" type="submit">${esc(T(F.send))}</button>
    </form>`;
    restoreForm();
    if (!formSnapshot) $("#f-loc").value = loc;
    toggleFormType();
    const side = KF.contact;
    $("#bookSide").innerHTML = `
      <div class="card"><h3>${esc(U("contact.res"))}</h3><a class="big" href="tel:${side.phoneTel}">${side.phone}</a><p style="margin-top:6px"><a href="tel:${side.phone2Tel}">${side.phone2}</a></p></div>
      <div class="card"><h3>E-mail</h3><a class="big" href="mailto:${side.email}">${side.email}</a></div>
      <div class="card"><h3>${esc(T(KF.tarifas.hoursTitle))}</h3><p>${esc(U("contact.hours"))}</p></div>`;
  }
  function toggleFormType() {
    const f = $("#bf"); if (!f) return;
    const ty = f.elements.type.value;
    $$("[data-only]", f).forEach((d) => { d.hidden = d.dataset.only !== ty; });
  }
  function fillForm(o) {
    const f = $("#bf"); if (!f) return;
    f.elements.type.value = o.type || "general";
    f.loc.value = o.loc || loc;
    toggleFormType();
    KF.karts.forEach((k) => {
      const n = (o.karts && o.karts[k.id]) || 0;
      f["k_" + k.id].value = n; $(`[data-kq="${k.id}"] output`, f).textContent = n;
    });
    if (o.notes != null) f.notes.value = o.notes;
    $$("#bf .err").forEach((e) => (e.textContent = ""));
  }
  function bindForm() {
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-kq] button");
      if (b) {
        const st = b.parentElement, id = st.dataset.kq, inp = $(`[name="k_${id}"]`);
        const v = Math.max(0, Math.min(60, (+inp.value || 0) + (b.dataset.act === "+" ? 1 : -1)));
        inp.value = v; $("output", st).textContent = v;
      }
    });
    document.addEventListener("change", (e) => { if (e.target.id === "f-type") toggleFormType(); });
    document.addEventListener("submit", (e) => {
      const f = e.target.closest("#bf");
      if (!f) return;
      e.preventDefault();
      const F = KF.form.f, req = T(F.required);
      const errs = {};
      const ty = f.elements.type.value;
      if (!f.elements["name"].value.trim()) errs.name = req;
      if (ty === "cumple" && !f.child.value.trim()) errs.child = req;
      if (ty === "team" && !f.company.value.trim()) errs.company = req;
      if ((f.phone.value.match(/\d/g) || []).length < 6) errs.phone = req;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim())) errs.email = req;
      if (ty !== "despedida" && !f.date.value) errs.date = req;
      if (KF.karts.every((k) => !+f["k_" + k.id].value)) errs.karts = req;
      if (!f.privacy.checked) errs.privacy = req;
      $$("[data-err]", f).forEach((d) => { d.textContent = errs[d.dataset.err] || ""; });
      $$("input,select,textarea", f).forEach((i) => i.classList.toggle("bad", !!errs[i.name]));
      const first = Object.keys(errs)[0];
      if (first) { const el = first === "karts" ? $(".kq", f) : $(`[name="${first}"]`, f); if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" }); if (el && el.focus && first !== "karts") el.focus({ preventScroll: true }); return; }
      const fm = KF.form;
      const kl = KF.karts.filter((k) => +f["k_" + k.id].value).map((k) => `${f["k_" + k.id].value} × ${T(k.name)}`).join(", ");
      const rows = [[T(F.name), f.elements["name"].value], [T(fm.types[ty]), ""], [T(F.place), KF.sites[f.loc.value].city], [T(F.date), f.date.value || "—"], [T(F.karts), kl], [T(F.phone), f.phone.value], [T(F.email), f.email.value]];
      if (ty === "cumple") rows.splice(1, 0, [T(F.child), f.child.value]);
      if (ty === "team") rows.splice(1, 0, [T(F.company), f.company.value]);
      $("#formMount").innerHTML = `<div class="thanks" role="status"><h3>${esc(T(fm.done))}</h3><p>${esc(T(fm.doneP))}</p><dl>${rows.map((r) => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl><p class="demo-note" style="color:#fff3b0;margin-top:14px">${esc(T(fm.demoNote))}</p><button class="btn ghost" type="button" id="formAgain" style="margin-top:14px">${esc(U("form.again"))}</button></div>`;
      formSnapshot = null;
    });
    document.addEventListener("click", (e) => {
      if (e.target.closest("#formAgain")) { renderForm(); }
    });
  }

  /* ---------- Контакты ---------- */
  function mapSvg(id) {
    const g = id === "malaga"
      ? '<path d="M0 70 L400 40 M0 150 L400 130 M60 0 L90 225 M200 0 L180 225 M310 0 L340 225" />'
      : '<path d="M0 60 Q150 30 400 90 M0 160 Q200 140 400 180 M100 0 Q120 110 80 225 M260 0 Q250 110 300 225" />';
    const tr = id === "malaga"
      ? "M150 90 L230 78 L262 112 L240 148 L186 142 L160 158 L128 130 Z"
      : "M120 100 Q130 66 190 70 Q246 72 270 104 Q282 140 238 150 Q206 156 190 134 Q170 118 148 140 Q112 150 120 100 Z";
    return `<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="225" fill="#0f1410"/><g stroke="#1e2a1a" stroke-width="10" fill="none">${g}</g><g stroke="#2c3b25" stroke-width="2" fill="none">${g}</g><path d="${tr}" fill="none" stroke="#1d2a14" stroke-width="16" stroke-linejoin="round"/><path d="${tr}" fill="none" stroke="#c6ff2e" stroke-width="2.5" stroke-dasharray="6 5" stroke-linejoin="round"/></svg>`;
  }
  function renderContact() {
    const c = KF.contact;
    $("#locs").innerHTML = Object.keys(KF.sites).map((id) => {
      const s = KF.sites[id]; const q = encodeURIComponent(s.coords);
      return `<article class="loc-card" data-reveal><div class="map" data-map="${id}">${mapSvg(id)}<span class="pin"></span><a class="btn ghost sm" style="background:rgba(11,12,14,.85)" href="https://www.google.com/maps?q=${q}" target="_blank" rel="noopener">${esc(U("btn.openMap"))}</a></div><div class="loc-body"><h3>${esc(s.name)}</h3><p>${esc(T(s.address))}</p><p>${esc(T(s.near))}</p><p class="co">${esc(U("contact.gps"))}: ${s.coords.replace(",", ", ")}</p><button class="btn ghost sm" type="button" data-loadmap="${id}" style="justify-self:start">${esc(U("btn.loadMap"))}</button></div></article>`;
    }).join("");
    $("#infoRow").innerHTML = `
      <div class="card" data-reveal><h3>${esc(U("contact.title"))}</h3><ul><li><a href="mailto:${c.email}">${c.email}</a></li><li><a href="tel:${c.phoneTel}">${c.phone}</a></li><li><a href="tel:${c.phone2Tel}">${c.phone2}</a></li><li style="color:#cdd1c4;font-size:.92rem;margin-top:6px">${esc(U("contact.hours"))}</li></ul></div>
      <div class="card" data-reveal><h3>${esc(U("contact.follow"))}</h3><ul>${c.social.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a></li>`).join("")}</ul></div>
      <div class="card" data-reveal><h3>${esc(U("contact.menu"))}</h3><ul><li><a href="#hero">${esc(U("nav.reserva") && "Kart&Fun")}</a></li><li><a href="#karts">${esc(U("contact.about"))}</a></li><li><a href="#reserva">${esc(U("contact.us"))}</a></li><li><a href="#blog">${esc(U("nav.blog"))}</a></li></ul></div>`;
  }

  /* ---------- Полный рендер ---------- */
  function renderAll() {
    applyStatic();
    renderNav();
    renderLocSwitch();
    renderCircuits();
    renderTarifas();
    renderCalcBody(); updateCalc();
    renderFleet();
    renderEvents();
    renderEscuela();
    renderBoard();
    renderMedia();
    renderBlog();
    renderFaq();
    renderForm();
    renderContact();
    heroText();
    hudUpdate(true);
    observeReveals();
  }
  function setLang(l) {
    if (l === lang || LANGS.indexOf(l) < 0) return;
    lang = l; store.set("kf-lang", l);
    renderAll();
  }

  /* ---------- Заголовок героя: кинетическая типографика ---------- */
  function heroText() {
    if ($("#h1a").childElementCount) return;
    const mk = (txt, row, base, cls) => { row.innerHTML = txt.split("").map((ch, i) => `<span class="ch ${ch === "&" ? "amp" : ""} ${cls || ""}" style="transition-delay:${base + i * 0.07}s">${ch === "&" ? "&amp;" : ch}</span>`).join(""); };
    mk("KART", $("#h1a"), 0.05);
    mk("&FUN", $("#h1b"), 0.35, "");
    $$("#h1b .ch:not(.amp)").forEach((c) => c.classList.add("h1-out"));
  }

  /* ---------- Reveal + счётчики ---------- */
  let io;
  function observeReveals() {
    if (!io) {
      io = new IntersectionObserver((ents) => {
        ents.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("in");
          if (en.target.dataset.count) countUp(en.target);
          io.unobserve(en.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    }
    $$("[data-reveal]:not(.in)").forEach((e) => io.observe(e));
    $$("[data-count]:not([data-done])").forEach((e) => io.observe(e));
  }
  function countUp(el) {
    el.dataset.done = "1";
    const target = +el.dataset.count, plus = el.dataset.plus ? "+" : "";
    if (reduceMotion) { el.textContent = target + plus; return; }
    const t0 = performance.now(), dur = 1500;
    (function tick(now) {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e) + (p === 1 ? plus : "");
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* ---------- Прокрутка: шапка, прогресс героя, параллакс ---------- */
  let sp = 0, lastY = 0, vel = 0;
  const heroEl = $("#hero");
  function scrollLoop() {
    const y = window.scrollY;
    vel += (y - lastY - vel) * 0.2; lastY = y;
    const range = Math.max(1, heroEl.offsetHeight - innerHeight);
    const p = Math.max(0, Math.min(1, y / range));
    if (Math.abs(p - sp) > 0.0005) { sp = p; document.documentElement.style.setProperty("--sp", p.toFixed(4)); }
    $("#top").classList.toggle("stuck", y > 40);
    $("#toTop").classList.toggle("show", y > 900);
    // бегущая строка
    belt.x -= 0.7 + Math.min(14, Math.abs(vel) * 0.35);
    const half = belt.el.scrollWidth / 2;
    if (half && -belt.x >= half) belt.x += half;
    belt.el.style.transform = `translate3d(${belt.x}px,0,0)`;
    // фоновые слова
    if (!reduceMotion) bgs.forEach((b) => {
      const r = b.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      b.style.setProperty("--bx", (-(r.top / innerHeight) * 140 + 40).toFixed(1) + "px");
    });
    requestAnimationFrame(scrollLoop);
  }
  const belt = { el: $("#belt"), x: 0 };
  const bgs = $$("[data-bx]");

  /* ---------- Стартовые огни ---------- */
  function startLights() {
    const box = $("#lights"), lamps = $$(".lamp", box);
    let done = false, timers = [];
    const finish = () => {
      if (done) return; done = true; timers.forEach(clearTimeout);
      box.classList.add("go", "done");
      document.body.classList.add("ready-go");
      setTimeout(() => { box.style.display = "none"; }, 900);
    };
    $(".skipbtn", box).addEventListener("click", finish);
    box.addEventListener("click", finish);
    const step = reduceMotion ? 0 : 340;
    lamps.forEach((l, i) => timers.push(setTimeout(() => l.classList.add("on"), 300 + i * step)));
    const tGo = 300 + lamps.length * step + (reduceMotion ? 150 : 650);
    timers.push(setTimeout(() => { lamps.forEach((l) => l.classList.remove("on")); box.classList.add("go"); }, tGo));
    timers.push(setTimeout(finish, tGo + (reduceMotion ? 150 : 650)));
  }

  /* ---------- HUD героя ---------- */
  const hud = { lap: 0, spd: 0 };
  function hudUpdate(force) {
    const s = site();
    $("#hudTrk").textContent = s.city.toUpperCase();
    if (force) { $("#hudLap").textContent = fmtLap(hud.lap); $("#hudSpd").textContent = Math.round(hud.spd); }
  }
  function fmtLap(s) { const m = Math.floor(s / 60); const r = s - m * 60; return `${m}:${r.toFixed(2).padStart(5, "0")}`; }
  function hudSet(lap, spd) {
    hud.lap = lap; hud.spd = spd;
    $("#hudLap").textContent = fmtLap(lap); $("#hudSpd").textContent = Math.round(spd);
  }

  /* ---------- Трассы героя ---------- */
  const SHAPES = {
    malaga: [[-34, -12], [-20, -26], [0, -24], [12, -12], [28, -22], [40, -6], [30, 10], [10, 6], [2, 20], [-16, 28], [-34, 18], [-42, 2]],
    estepona: [[-46, -6], [-38, -26], [-18, -34], [2, -22], [22, -32], [46, -24], [54, -4], [40, 10], [48, 28], [26, 38], [6, 28], [-12, 36], [-34, 32], [-50, 16]]
  };
  const KART_COLORS = [0xc6ff2e, 0xff3b3b, 0xffc933, 0x46b0ff, 0xff7ad9, 0xf2f4ee];

  function mouseState() {
    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener("pointermove", (e) => { m.tx = (e.clientX / innerWidth) * 2 - 1; m.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
    window.addEventListener("deviceorientation", (e) => { if (e.gamma != null) { m.tx = Math.max(-1, Math.min(1, e.gamma / 30)); m.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 40)); } }, { passive: true });
    return m;
  }

  /* ---------- Герой: Canvas 2D (запасной) ---------- */
  function hero2D(canvas, staticOnly) {
    const ctx = canvas.getContext("2d");
    const m = mouseState();
    let w = 0, h = 0, dpr = 1, cur = loc;
    const cache = {};
    function sample(name) {
      if (cache[name]) return cache[name];
      const P = SHAPES[name], n = P.length, pts = [];
      for (let i = 0; i < n; i++) {
        const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
        for (let k = 0; k < 24; k++) {
          const t = k / 24, t2 = t * t, t3 = t2 * t;
          pts.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
            0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
        }
      }
      return (cache[name] = pts);
    }
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      if (staticOnly) draw(0);
    }
    function draw(time) {
      m.x += (m.tx - m.x) * 0.05; m.y += (m.ty - m.y) * 0.05;
      cur = loc;
      const pts = sample(cur), n = pts.length;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const a = time * 0.00008 + m.x * 0.4 + sp * 1.2;
      const tilt = 0.46 - sp * 0.18 + m.y * 0.04;
      const sc = Math.min(w, h * 1.6) / (cur === "malaga" ? 120 : 140) * (1 + sp * 0.6);
      const ox = w * (w > 800 ? 0.66 : 0.5), oy = h * (w > 800 ? 0.52 : 0.72);
      const pr = (p) => { const x = p[0] * Math.cos(a) - p[1] * Math.sin(a), z = p[0] * Math.sin(a) + p[1] * Math.cos(a); return [ox + x * sc, oy + z * sc * tilt]; };
      const path = () => { ctx.beginPath(); pts.forEach((p, i) => { const q = pr(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); };
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.shadowColor = "rgba(198,255,46,.5)"; ctx.shadowBlur = 18;
      path(); ctx.strokeStyle = "#c6ff2e"; ctx.lineWidth = 15 * sc / 6 + 5; ctx.setLineDash([]); ctx.stroke();
      ctx.shadowBlur = 0;
      path(); ctx.strokeStyle = "#1b1d21"; ctx.lineWidth = 15 * sc / 6; ctx.stroke();
      path(); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.5; ctx.setLineDash([10, 12]); ctx.stroke(); ctx.setLineDash([]);
      const colors = ["#c6ff2e", "#ff3b3b", "#ffc933", "#46b0ff", "#ff7ad9", "#f2f4ee"];
      const spd = cur === "malaga" ? 1 : 0.85;
      for (let k = 0; k < 6; k++) {
        const base = staticOnly ? k * 0.15 : ((time * 0.00006 * spd * (1 + k * 0.03) + k * 0.15) % 1);
        const idx = Math.floor(base * n) % n;
        for (let tr = 6; tr >= 0; tr--) {
          const q = pr(pts[(idx - tr * 2 + n * 2) % n]);
          ctx.fillStyle = colors[k]; ctx.globalAlpha = tr === 0 ? 1 : 0.5 - tr * 0.07;
          ctx.beginPath(); ctx.arc(q[0], q[1], (tr === 0 ? 5.5 : 4 - tr * 0.4) * Math.max(0.8, sc / 8), 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (!staticOnly) {
        const lead = (time * 0.00006 * spd) % 1;
        hudSet(lead * 15 * (cur === "malaga" ? 1 : 1.17), 48 + Math.sin(time * 0.003) * 14);
      }
    }
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
    let vis = true;
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(heroEl);
    heroEl.classList.add("ready", "lite");
    window.KFHero = { setTrack() { if (staticOnly) draw(0); }, mode: "2d" };
    if (!staticOnly) (function loop(t) { if (vis && !document.hidden) draw(t); requestAnimationFrame(loop); })(0);
  }

  /* ---------- Герой: WebGL (three.js) ---------- */
  async function hero3D(THREE, canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0c0e, 0.0072);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 600);
    scene.add(new THREE.HemisphereLight(0x8fa0b0, 0x0a0a0c, 0.9));
    const sun = new THREE.DirectionalLight(0xfff2d8, 1.05); sun.position.set(40, 80, 30); scene.add(sun);
    const rim = new THREE.PointLight(0xc6ff2e, 1.2, 140); rim.position.set(0, 14, 0); scene.add(rim);

    const cv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; };
    const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; };
    const asphaltT = tex(cv(256, 256, (g, w, h) => {
      g.fillStyle = "#1c1e22"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { const v = 20 + Math.random() * 30; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
      g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(10, 0, 5, h); g.fillRect(w - 15, 0, 5, h);
      g.fillStyle = "rgba(198,255,46,.55)"; g.fillRect(w / 2 - 2, 0, 4, h * 0.5);
    }), true);
    asphaltT.wrapS = THREE.ClampToEdgeWrapping;
    const kerbT = tex(cv(32, 64, (g, w, h) => { g.fillStyle = "#c6ff2e"; g.fillRect(0, 0, w, h / 2); g.fillStyle = "#f2f4ee"; g.fillRect(0, h / 2, w, h / 2); }), true);
    kerbT.wrapS = THREE.ClampToEdgeWrapping;
    const checkT = tex(cv(128, 32, (g, w, h) => { const s = 16; for (let y = 0; y < h / s; y++) for (let x = 0; x < w / s; x++) { g.fillStyle = (x + y) % 2 ? "#f2f4ee" : "#0b0c0e"; g.fillRect(x * s, y * s, s, s); } }), false);
    const glowT = tex(cv(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,180,1)"); gr.addColorStop(0.25, "rgba(255,220,120,.5)"); gr.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), false);
    const trailT = tex(cv(16, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,.85)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), false);

    // земля
    const ground = new THREE.Mesh(new THREE.CircleGeometry(300, 48), new THREE.MeshStandardMaterial({ color: 0x0c0e11, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; scene.add(ground);
    const grid = new THREE.GridHelper(400, 80, 0x467e1d, 0x1c2a14); grid.material.transparent = true; grid.material.opacity = 0.28; grid.position.y = -0.02; scene.add(grid);

    const HW = 4.4, KW = 1.1;
    let track = null;
    function ribbon(sp, curve, o1, o2, y, vscale) {
      const N = sp.length - 1, pos = [], uv = [], idx = [];
      let acc = 0;
      for (let i = 0; i <= N; i++) {
        const p = sp[i], tg = curve.getTangentAt(Math.min(1, i / N));
        const nx = -tg.z, nz = tg.x;
        if (i) acc += p.distanceTo(sp[i - 1]);
        pos.push(p.x + nx * o1, y, p.z + nz * o1, p.x + nx * o2, y, p.z + nz * o2);
        uv.push(0, acc / vscale, 1, acc / vscale);
        if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    function buildTrack(name) {
      const S = name === "malaga" ? 1.1 : 1.05;
      const pts = SHAPES[name].map((p) => new THREE.Vector3(p[0] * S, 0, p[1] * S));
      const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
      const N = 520, sp = curve.getSpacedPoints(N), length = curve.getLength();
      const group = new THREE.Group();
      const road = new THREE.Mesh(ribbon(sp, curve, -HW, HW, 0.02, HW * 2), new THREE.MeshStandardMaterial({ map: asphaltT, roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide }));
      group.add(road);
      const km = new THREE.MeshStandardMaterial({ map: kerbT, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x223300, emissiveIntensity: 0.4 });
      group.add(new THREE.Mesh(ribbon(sp, curve, HW, HW + KW, 0.04, KW * 2), km));
      group.add(new THREE.Mesh(ribbon(sp, curve, -HW - KW, -HW, 0.04, KW * 2), km));
      // шины
      const tireGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.9, 10);
      const count = Math.floor(N / 5) * 2;
      const tires = new THREE.InstancedMesh(tireGeo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), count);
      const d = new THREE.Object3D(), col = new THREE.Color();
      let c = 0;
      for (let i = 0; i < N - 4 && c < count; i += 5) {
        const p = sp[i], tg = curve.getTangentAt(i / N), nx = -tg.z, nz = tg.x;
        [1, -1].forEach((sd) => { if (c >= count) return; const o = (HW + KW + 1.3) * sd; d.position.set(p.x + nx * o, 0.45, p.z + nz * o); d.updateMatrix(); tires.setMatrixAt(c, d.matrix); tires.setColorAt(c, col.set((i / 5 + (sd > 0 ? 1 : 0)) % 2 ? 0x1a1c20 : 0xe6e6e6)); c++; });
      }
      tires.count = c; tires.instanceMatrix.needsUpdate = true; if (tires.instanceColor) tires.instanceColor.needsUpdate = true;
      group.add(tires);
      // фонари
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.6 });
      const headMat = new THREE.MeshBasicMaterial({ color: 0xffeaa8 });
      for (let i = 0; i < 22; i++) {
        const t = i / 22, p = curve.getPointAt(t), tg = curve.getTangentAt(t), nx = -tg.z, nz = tg.x, sd = i % 2 ? 1 : -1, o = (HW + KW + 3.4) * sd;
        const px = p.x + nx * o, pz = p.z + nz * o;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 6), poleMat); pole.position.set(px, 3.5, pz); group.add(pole);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.5), headMat); head.position.set(px - nx * sd * 0.6, 7.1, pz - nz * sd * 0.6); group.add(head);
        const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 })); gl.scale.set(10, 10, 1); gl.position.copy(head.position); group.add(gl);
      }
      // старт/финиш
      const p0 = curve.getPointAt(0), t0 = curve.getTangentAt(0);
      const sf = new THREE.Group(); sf.position.set(p0.x, 0, p0.z); sf.rotation.y = Math.atan2(t0.x, t0.z);
      const line = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, 2.4), new THREE.MeshBasicMaterial({ map: checkT })); line.rotation.x = -Math.PI / 2; line.position.y = 0.07; sf.add(line);
      const postM = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.5 });
      [-1, 1].forEach((sd) => { const po = new THREE.Mesh(new THREE.BoxGeometry(0.7, 8, 0.7), postM); po.position.set(sd * (HW + KW + 0.8), 4, 0); sf.add(po); });
      const beam = new THREE.Mesh(new THREE.BoxGeometry((HW + KW + 0.8) * 2 + 0.7, 1.7, 0.7), new THREE.MeshStandardMaterial({ map: checkT, emissive: 0x333333 })); beam.position.set(0, 8, 0); sf.add(beam);
      const arcGlow = new THREE.Mesh(new THREE.BoxGeometry((HW + KW + 0.8) * 2 + 0.9, 0.18, 0.9), new THREE.MeshBasicMaterial({ color: 0xc6ff2e })); arcGlow.position.set(0, 7.0, 0); sf.add(arcGlow);
      group.add(sf);
      scene.add(group);
      return { group, curve, length };
    }
    function disposeTrack(t) {
      if (!t) return;
      scene.remove(t.group);
      t.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && !o.material.map) o.material.dispose(); else if (o.material) o.material.dispose(); });
    }

    // карты
    function makeKart(color) {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.25 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x0f1012, roughness: 0.8 });
      const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
      add(new THREE.BoxGeometry(1.3, 0.08, 2.5), dark, 0, 0.26, 0);
      add(new THREE.BoxGeometry(1.0, 0.34, 1.8), mat, 0, 0.5, -0.05);
      add(new THREE.BoxGeometry(0.8, 0.2, 0.9), mat, 0, 0.42, 1.35);
      [-1, 1].forEach((s) => add(new THREE.BoxGeometry(0.3, 0.32, 1.1), mat, s * 0.75, 0.46, 0.1));
      add(new THREE.BoxGeometry(1.1, 0.06, 0.4), mat, 0, 1.15, -1.2);
      [-1, 1].forEach((s) => add(new THREE.BoxGeometry(0.06, 0.5, 0.06), dark, s * 0.4, 0.9, -1.15));
      add(new THREE.BoxGeometry(0.7, 0.55, 0.3), dark, 0, 0.85, -0.45);
      add(new THREE.SphereGeometry(0.31, 14, 12), new THREE.MeshStandardMaterial({ color: color === 0xf2f4ee ? 0xc6ff2e : 0xf2f4ee, roughness: 0.3 }), 0, 1.2, -0.15);
      const wg = new THREE.CylinderGeometry(0.3, 0.3, 0.26, 12); wg.rotateZ(Math.PI / 2);
      [[-0.78, 0.3, 1.0], [0.78, 0.3, 1.0], [-0.8, 0.3, -0.95], [0.8, 0.3, -0.95]].forEach((p) => add(wg, dark, p[0], p[1], p[2]));
      const tr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: trailT, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
      tr.position.set(0, 0.12, -4.2); g.add(tr);
      g.scale.setScalar(2.1);
      return g;
    }
    const karts = KART_COLORS.map((c, i) => { const k = makeKart(c); scene.add(k); return { obj: k, off: i * 0.058, spd: 1 + (i % 3) * 0.03 - i * 0.012, lat: (i % 2 ? 1 : -1) * 1.4, ph: i * 1.3 }; });

    function setTrackInternal(name) {
      disposeTrack(track); track = buildTrack(name); curName = name;
      lapDur = 15 * (track.length / 360);
    }
    let curName = loc, lapDur = 15;
    setTrackInternal(curName);

    // размер
    const m = mouseState();
    function resize() {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (w > 800) camera.setViewOffset(w, h, -w * 0.12, 0, w, h);
      else camera.setViewOffset(w, h, 0, -h * 0.22, w, h);
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(canvas); resize();

    let vis = true; new IntersectionObserver((e) => { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(heroEl);
    const clock = new THREE.Clock();
    const pos = new THREE.Vector3(), tg = new THREE.Vector3(), tg2 = new THREE.Vector3(), nrm = new THREE.Vector3();
    const camPos = new THREE.Vector3(), look = new THREE.Vector3(), chasePos = new THREE.Vector3(), chaseLook = new THREE.Vector3();
    let spS = 0, hudT = 0, first = true;
    const ease = (x) => x * x * (3 - 2 * x);
    function frame() {
      const dt = Math.min(0.05, clock.getDelta()), time = clock.elapsedTime;
      m.x += (m.tx - m.x) * 0.05; m.y += (m.ty - m.y) * 0.05;
      spS += (sp - spS) * 0.08;
      const lapSpeed = 1 / lapDur;
      let leadT = 0, leadCurv = 0;
      karts.forEach((k, i) => {
        const t = (((time * lapSpeed * k.spd + k.off) % 1) + 1) % 1;
        track.curve.getPointAt(t, pos); track.curve.getTangentAt(t, tg);
        nrm.set(-tg.z, 0, tg.x);
        const lat = k.lat + Math.sin(time * 0.9 + k.ph) * 1.1;
        k.obj.position.set(pos.x + nrm.x * lat, 0.05, pos.z + nrm.z * lat);
        k.obj.rotation.y = Math.atan2(tg.x, tg.z) + Math.sin(time * 1.2 + k.ph) * 0.05;
        if (i === 0) { leadT = t; track.curve.getTangentAt((t + 0.012) % 1, tg2); leadCurv = Math.acos(Math.max(-1, Math.min(1, tg.dot(tg2)))); }
      });
      const lead = karts[0].obj;
      // камера: орбита → погоня
      const portrait = camera.aspect < 1;
      const R = portrait ? 150 : 108, a = time * 0.06 + m.x * 0.7 + 0.8;
      const H = 62 - spS * 14 - m.y * 6;
      camPos.set(Math.cos(a) * R * 0.95, H, Math.sin(a) * R * 0.78);
      look.set(0, 0, 0);
      track.curve.getTangentAt(leadT, tg);
      chasePos.set(lead.position.x - tg.x * 11 + m.x * 3, 5.6 - m.y * 1.2, lead.position.z - tg.z * 11 + m.x * 3 * tg.x);
      chaseLook.set(lead.position.x + tg.x * 14, 1.2, lead.position.z + tg.z * 14);
      const e = ease(Math.min(1, spS * 1.15));
      camera.position.lerpVectors(camPos, chasePos, e);
      look.lerpVectors(look, chaseLook, e);
      if (e > 0.5) { camera.position.y += Math.sin(time * 40) * 0.02 * e; }
      camera.lookAt(look);
      const fov = 50 + e * 22; if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
      rim.position.set(lead.position.x, 10, lead.position.z);
      renderer.render(scene, camera);
      hudT += dt;
      if (hudT > 0.08) { hudT = 0; hudSet(leadT * lapDur, 44 + (1 - Math.min(1, leadCurv * 14)) * 38 + Math.sin(time * 5) * 2.5); }
      if (first) { first = false; heroEl.classList.add("ready"); }
    }
    frame();
    (function loop() { if (vis && !document.hidden) frame(); requestAnimationFrame(loop); })();
    window.KFHero = { setTrack(n) { if (n !== curName) setTrackInternal(n); }, mode: "webgl", renderer };
  }

  async function initHero() {
    const canvas = $("#heroCanvas");
    const params = new URLSearchParams(location.search);
    const weak = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory && navigator.deviceMemory <= 2);
    if (reduceMotion || weak || params.get("lite") === "1") { hero2D(canvas, reduceMotion); return; }
    try {
      const THREE = await import("./vendor/three.module.min.js");
      await hero3D(THREE, canvas);
    } catch (err) {
      console.warn("WebGL недоступен, включён лёгкий режим:", err && err.message);
      try { window.KFHero = null; hero2D(canvas, false); } catch (e2) { heroEl.classList.add("ready"); }
    }
  }

  /* ---------- Глобальные события ---------- */
  function bindGlobal() {
    document.addEventListener("click", (e) => {
      const lb = e.target.closest(".langs button"); if (lb) { setLang(lb.dataset.lang); return; }
      const lc = e.target.closest("[data-loc]"); if (lc) { setLoc(lc.dataset.loc); return; }
      const tb = e.target.closest("#tarTabs button"); if (tb) {
        $$("#tarTabs button").forEach((b) => b.setAttribute("aria-selected", b === tb));
        $("#tarSingle").hidden = tb.dataset.tab !== "single"; $("#tarGroup").hidden = tb.dataset.tab !== "group"; observeReveals(); return;
      }
      const et = e.target.closest("#evTabs button"); if (et) { evTabState.tab = et.dataset.tab; renderEventsPanel(); return; }
      const ec = e.target.closest("[data-evtab]"); if (ec) { evTabState.tab = ec.dataset.evtab; renderEventsPanel(); return; }
      const eb = e.target.closest("[data-evbook]"); if (eb) { fillForm({ type: eb.dataset.evbook, loc, karts: {} }); $("#reserva").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); return; }
      const rt = e.target.closest("#rankTabs button"); if (rt) { rankState.cls = rt.dataset.rank; renderBoard(); return; }
      const tt = e.target.closest("#tourTabs button"); if (tt) { tourState.which = tt.dataset.tour; $$("#tourTabs button").forEach((b) => b.setAttribute("aria-selected", b === tt)); renderTourFrame(); return; }
      if (e.target.closest("[data-tourload]")) { loadTour(); return; }
      const yt = e.target.closest("[data-yt]"); if (yt) { loadYT(yt); return; }
      const pb = e.target.closest("[data-prebook]"); if (pb) { const k = {}; k[pb.dataset.prebook] = 1; fillForm({ type: "general", loc, karts: k }); $("#reserva").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); return; }
      const pg = e.target.closest("[data-prebook-group]"); if (pg) { const m = KF.tarifas.modes.find((x) => x.id === pg.dataset.prebookGroup); const k = {}; k[m.cc === "420cc" ? "comp" : "ext"] = 10; fillForm({ type: "general", loc, karts: k, notes: `${m.name} ${m.cc} · ${m.price} €/${T(KF.tarifas.perPerson).replace("/ ", "")}` }); $("#reserva").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); return; }
      const bk = e.target.closest("[data-book]"); if (bk) { const f = $("#bf"); if (f) f.loc.value = bk.dataset.book; return; }
      const po = e.target.closest("[data-post]"); if (po) { openPost(po.dataset.post); return; }
      const lm = e.target.closest("[data-loadmap]"); if (lm) { const id = lm.dataset.loadmap, s = KF.sites[id]; const box = $(`[data-map="${id}"]`); box.innerHTML = `<iframe title="${esc(s.name)}" loading="lazy" referrerpolicy="no-referrer" src="https://maps.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&t=m&z=14&ie=UTF8&iwloc=&output=embed"></iframe>`; lm.remove(); return; }
      const aq = e.target.closest(".acc-q"); if (aq) {
        const item = aq.closest(".acc-i"), open = !item.classList.contains("open");
        $$(".acc-i.open").forEach((i) => { i.classList.remove("open"); $(".acc-q", i).setAttribute("aria-expanded", "false"); });
        if (open) { item.classList.add("open"); aq.setAttribute("aria-expanded", "true"); }
        return;
      }
      const ck = e.target.closest("[data-cookie]"); if (ck) { store.set("kf-cookie", ck.dataset.cookie); $("#cookie").classList.remove("show"); return; }
      if (e.target.closest("#mClose") || e.target === $("#modal")) { closeModal(); return; }
      if (e.target.closest("#toTop")) { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); return; }
      const a = e.target.closest("#mmenu a"); if (a) { setMenu(false); }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { if ($("#modal").classList.contains("open")) closeModal(); else setMenu(false); }
      if (e.key === "Tab" && $("#modal").classList.contains("open")) {
        const f = $$("#modal button, #modal a, #modal [tabindex]").filter((x) => !x.disabled);
        if (!f.length) return; const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    $("#burger").addEventListener("click", () => setMenu($("#burger").getAttribute("aria-expanded") !== "true"));
    $("#nlForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = $("#nlMail").value.trim();
      $("#nlOk").textContent = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? U("newsletter.thanks") : U("nl.error");
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) $("#nlMail").value = "";
    });
    if (!store.get("kf-cookie")) { const showC = () => { $("#cookie").classList.add("show"); window.removeEventListener("scroll", onS); }; const onS = () => { if (scrollY > 700) showC(); }; window.addEventListener("scroll", onS, { passive: true }); }
    window.addEventListener("resize", () => { if (innerWidth >= 1300) setMenu(false); });
  }
  function setMenu(open) {
    $("#mmenu").classList.toggle("open", open);
    $("#burger").setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $("#mmenu").removeAttribute("hidden");
  }
  function loadYT(btn) {
    const id = btn.dataset.yt;
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    f.title = "YouTube"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    btn.replaceWith((() => { const d = document.createElement("div"); d.className = "vthumb"; d.appendChild(f); return d; })());
  }
  function renderTourFrame() {
    const c = KF.collab;
    $("#tourFrame").innerHTML = `<button class="btn lime" type="button" data-tourload="1">${esc(U("btn.openTour"))} — ${esc(T(tourState.which === "malaga" ? c.tourMalaga : c.tourEstepona))}</button><span style="position:absolute;left:14px;bottom:10px;font:700 .72rem var(--display);color:var(--muted)">${esc(U("tour.hint"))}</span>`;
  }
  function loadTour() {
    const f = document.createElement("iframe");
    f.src = KF.collab.tourUrl; f.title = "Virtual tour"; f.loading = "lazy"; f.allowFullscreen = true; f.referrerPolicy = "no-referrer";
    const box = $("#tourFrame"); box.innerHTML = ""; box.appendChild(f);
  }

  /* ---------- Старт ---------- */
  renderAll();
  bindGlobal(); bindCalc(); bindForm();
  startLights();
  requestAnimationFrame(scrollLoop);
  initHero();
})();
