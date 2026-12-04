/* Kart&Fun — концепт редизайна. Логика: i18n, рендер, калькулятор, форма, фото-герой. */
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
    "hero.reelAlt": L("Collage de fotos de karting", "Collage of karting photos", "Коллаж фото картинга"),
    "tour.hint": L("Se abre en una pestaña nueva", "Opens in a new tab", "Откроется в новой вкладке"),
    "gal.eyebrow": L("Galería", "Gallery", "Галерея"),
    "gal.title": L("Pista, casco y adrenalina", "Track, helmet and adrenaline", "Трасса, шлем и адреналин"),
    "gal.sub": L("Así se vive una carrera en karts: salida, curvas, podio y risas.", "This is what a kart race feels like: the start, the corners, the podium and the laughs.", "Так выглядит гонка на картах: старт, повороты, подиум и смех."),
    "band.1": L("46 curvas. Cero frenos mentales.", "46 corners. Zero second thoughts.", "46 поворотов. Ни одного сомнения."),
    "band.2": L("De 5 a 99 años", "From age 5 to 99", "От 5 до 99 лет"),
    "band.3": L("Salida lanzada. Rueda a rueda.", "Rolling start. Wheel to wheel.", "Старт с ходу. Колесо к колесу."),
    "band.4": L("Tu equipo, tu carrera", "Your crew, your race", "Твоя команда, твоя гонка"),
    "credits.title": L("Créditos de fotos", "Photo credits", "Авторы фото"),
    "credits.note": L("Fotos con licencia Creative Commons / dominio público, usadas en este concepto. Pulsa el nombre para ver la fuente.", "Creative Commons / public-domain photos used in this concept. Click a name to see the source.", "Фото по лицензиям Creative Commons / общественное достояние. Нажмите на имя, чтобы открыть источник."),
    "vid.hint": L("Se abre en YouTube", "Opens on YouTube", "Откроется на YouTube")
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
  const PH = KF.ph;
  const PM = {}; (KF.photos || []).forEach((p) => { PM[p.f] = p; });
  const alt = (f) => esc(PM[f] ? T(PM[f].alt) : "");
  const pic = (f, sizes, extra, lazy) => `<img src="img/${f}-1600.webp" srcset="img/${f}-800.webp 800w, img/${f}-1600.webp 1600w" sizes="${sizes || "100vw"}" alt="${alt(f)}" ${lazy === false ? "" : 'loading="lazy" '}decoding="async" ${extra || ""}>`;
  const site = () => KF.sites[loc];
  const kartById = (id) => KF.karts.find((k) => k.id === id);

  /* ---------- Секции навигации ---------- */
  const NAV = [["circuitos", "nav.circuitos"], ["tarifas", "nav.tarifas"], ["karts", "nav.karts"], ["eventos", "nav.eventos"], ["escuela", "nav.escuela"], ["ranking", "nav.ranking"], ["media", "nav.media"], ["blog", "nav.blog"], ["faq", "nav.faq"], ["contacto", "nav.contacto"]];

  function renderNav() {
    $("#navMain").innerHTML = NAV.map((n) => `<a href="#${n[0]}">${esc(U(n[1]))}</a>`).join("");
    $("#mmenu").innerHTML = `<div class="snd-m" data-snd-menu></div>` + NAV.map((n) => `<a href="#${n[0]}">${esc(U(n[1]))}</a>`).join("") + `<a class="btn lime" href="#reserva" style="font-family:var(--body);font-size:1rem;border:0">${esc(U("nav.reserva"))}</a>`;
    $("#fNav").innerHTML = NAV.map((n) => `<li><a href="#${n[0]}">${esc(U(n[1]))}</a></li>`).join("") + `<li><a href="#reserva">${esc(U("nav.reserva"))}</a></li>`;
  }

  /* ---------- Видео-заглушки ---------- */
  function vthumb(id, title) {
    return `<a class="vthumb" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" aria-label="${esc(U("btn.play"))}: ${esc(T(title))} (${esc(U("vid.hint"))})"><img src="img/yt/${id}-640.webp" srcset="img/yt/${id}-640.webp 640w, img/yt/${id}.webp 1280w" sizes="(max-width:700px) 100vw, 420px" alt="${esc(T(title))}" loading="lazy" decoding="async"><span class="play"></span><span class="yt">${esc(U("vid.hint"))}</span></a>`;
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
    if (KF.audio) KF.audio.shift();
    $$("[data-locswitch] button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.loc === loc ? "true" : "false"));
    renderCircuits(); renderTarifas(); renderCalcBody(); updateCalc(); renderBoard(); renderEventsPanel();
    const f = $("#bf [name=loc]"); if (f) f.value = loc;
    observeReveals();
  }

  /* ---------- Трассы ---------- */
  function renderCircuits() {
    const s = site();
    const img = PH.circ[loc];
    $("#circH").textContent = T(s.title);
    $("#circLead").textContent = T(s.lead);
    const extras = s.extras.map((x) => `<span class="chip">${esc(T(x))}</span>`).join("");
    $("#circPanel").innerHTML = `
      <div class="panel-photo" data-reveal>
        ${pic(img, "(max-width:960px) 100vw, 640px")}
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
    $("#fleetGrid").innerHTML = f.items.map((it, i) => `<article class="fcard" data-reveal style="--d:${i * 0.1}s"><div class="fph">${pic(PH.fleet[i], "(max-width:900px) 100vw, 420px")}</div><div class="fbody"><div class="cc">${it.cc}</div><h3>${esc(T(it.name))}</h3><dl>${it.specs.map((s) => `<dt>${esc(T(s.k))}</dt><dd>${esc(T(s.v))}</dd>`).join("")}</dl><a class="btn ghost sm" style="margin-top:18px" href="#tarifas">${esc(T(f.more))}</a></div></article>`).join("");
    $("#kheroImg").innerHTML = PH.kHero.map((f) => pic(f, "(max-width:900px) 50vw, 600px")).join("");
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
    $("#evGrid").innerHTML = cards.map((c, i) => `<a class="evc" data-reveal style="--d:${i * 0.06}s" href="${c[2] === "#evTabs" ? "#eventos" : c[2]}" ${c[3] ? `data-evtab="${c[3]}"` : ""}><div class="evph">${pic(PH.ev[c[0]], "(max-width:700px) 100vw, 420px")}<span class="ic" aria-hidden="true">${c[1]}</span></div><div class="evb"><h3>${esc(T(e.cards[c[0]].t))}</h3><p>${esc(T(e.cards[c[0]].p))}</p><span class="go">${esc(U("btn.details"))} →</span></div></a>`).join("");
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
      <div class="trio" data-reveal>${PH.school.map((f) => `<figure>${pic(f, "(max-width:700px) 100vw, 420px")}</figure>`).join("")}</div>`;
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
  function renderMedia() {
    const c = KF.collab;
    $("#collabH").textContent = T(c.title);
    $("#collabP").innerHTML = c.p.map((p) => `<p>${esc(T(p))}</p>`).join("");
    $("#collabVideos").innerHTML = c.videos.map((v) => vcard(v.id, v.t, v.p)).join("");
    $("#tourH").textContent = T(c.tourTitle);
    $("#tourP").textContent = T(c.tourP);
    $("#tourCards").innerHTML = [["malaga", c.tourMalaga, PH.tour.malaga], ["estepona", c.tourEstepona, PH.tour.estepona]].map((x) => `<article class="tcard" data-reveal><a class="tph" href="${esc(c.tourUrl)}" target="_blank" rel="noopener" aria-label="${esc(U("btn.openTour"))}: ${esc(T(x[1]))} (${esc(U("tour.hint"))})">${pic(x[2], "(max-width:700px) 100vw, 600px")}<span class="ring360" aria-hidden="true"><svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="48" fill="none" stroke="rgba(198,255,46,.25)" stroke-width="3"/><path d="M52 4a48 48 0 0 1 48 48" fill="none" stroke="#c6ff2e" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="52" r="5" fill="#c6ff2e"/></svg><b>360°</b></span></a><div class="tbody"><h4>${esc(T(x[1]))}</h4><a class="btn lime" href="${esc(c.tourUrl)}" target="_blank" rel="noopener">${esc(U("btn.openTour"))} ↗</a><small>${esc(U("tour.hint"))}</small></div></article>`).join("");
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
    $("#posts").innerHTML = b.posts.map((p, i) => `<button class="post" type="button" data-post="${p.id}" data-reveal style="--d:${i * 0.07}s"><span class="pph">${pic(PH.blog[i], "(max-width:760px) 100vw, 420px")}</span><span class="pb"><span class="num">0${i + 1}</span><time datetime="${p.date}">${fmtDate(p.date)} · ${esc(T(b.author))}</time><h3>${esc(T(p.title))}</h3><p>${esc(T(p.excerpt))}</p><span class="more">${esc(T(b.read))} →</span></span></button>`).join("");
    renderExtras();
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

  /* ---------- Галерея, фото-полосы, авторы ---------- */
  function renderExtras() {
    $("#galEyebrow").textContent = U("gal.eyebrow");
    $("#galH").textContent = U("gal.title");
    $("#galSub").textContent = U("gal.sub");
    $("#galGrid").innerHTML = PH.gal.map((f, i) => `<figure class="g g${i + 1}" data-reveal style="--d:${(i % 4) * 0.06}s">${pic(f, i === 0 || i === 7 ? "(max-width:700px) 100vw, 50vw" : "(max-width:700px) 50vw, 25vw")}</figure>`).join("");
    $$("[data-band]").forEach((b) => {
      const n = +b.dataset.band, list = PH.band[n - 1];
      const card = (f, dup) => `<div class="rcard"${dup ? ' aria-hidden="true"' : ""}><img src="img/${f}-800.webp" srcset="img/${f}-800.webp 800w, img/${f}-1600.webp 1024w" sizes="(max-width:700px) 330px, 560px" alt="${dup ? "" : alt(f)}" loading="lazy" decoding="async"></div>`;
      b.innerHTML = `<div class="ribbon" data-ribbon="${n % 2 ? 1 : -1}">${list.map((f) => card(f)).join("")}${list.map((f) => card(f, true)).join("")}</div><div class="band-sh"></div><div class="band-t wrap"><b>${esc(U("band." + n))}</b></div>`;
    });
    $("#credits").innerHTML = `<h4>${esc(U("credits.title"))}</h4><p>${esc(U("credits.note"))}</p><ul>${(KF.photos || []).map((p) => `<li><a href="${esc(p.src)}" target="_blank" rel="noopener">${esc(p.title)}</a> — ${esc(p.author)} · ${esc(p.lic)}</li>`).join("")}</ul>`;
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
    observeReveals();
    if (KF.audio) KF.audio.refresh();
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
    if (!reduceMotion) {
      const hs = $("#heroSlides"); if (hs && y < innerHeight * 1.2) hs.style.transform = `translate3d(0,${(y * 0.28).toFixed(1)}px,0)`;
    }
    // ленты фото-полос: дрейф + сдвиг от прокрутки
    ribbons.forEach((r) => {
      const rect = r.el.parentElement.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > innerHeight + 50) return;
      const half = r.el.scrollWidth / 2; if (!half) return;
      if (!reduceMotion) r.x += r.dir * (0.45 + Math.min(8, Math.abs(vel) * 0.25));
      r.x = ((r.x % half) + half) % half;
      r.el.style.transform = `translate3d(${(-r.x).toFixed(1)}px,0,0)`;
    });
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
  const ribbons = $$("[data-ribbon]").map((el) => ({ el, dir: +el.dataset.ribbon, x: 0 }));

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
    const step = reduceMotion ? 0 : 130;
    lamps.forEach((l, i) => timers.push(setTimeout(() => l.classList.add("on"), 150 + i * step)));
    const tGo = 150 + lamps.length * step + (reduceMotion ? 100 : 250);
    timers.push(setTimeout(() => { lamps.forEach((l) => l.classList.remove("on")); box.classList.add("go"); if (KF.audio) KF.audio.go(); }, tGo));
    timers.push(setTimeout(finish, tGo + (reduceMotion ? 100 : 300)));
  }

  /* ---------- Герой: наклонные колонки-ленты кадров (каждое фото <= ~1x своего размера) ---------- */
  function initHero() {
    const dur = [74, 92, 66, 84, 78], durM = [34, 44, 38];
    const img = (f, first, hidden) => `<img src="img/${f}-800.webp" alt="${hidden ? "" : alt(f)}" ${first ? 'fetchpriority="high"' : ""} decoding="async">`;
    const html = PH.heroCols.map((col, ci) => {
      const mk = (copy) => col.map((tile, k) => {
        const a = Array.isArray(tile) ? tile : [tile];
        return `<div class="rtile" style="--xd:${((ci * 2 + k) * 1.3).toFixed(1)}s"${copy ? ' aria-hidden="true"' : ""}>${a.map((f, m) => img(f, ci < 3 && k === 0 && m === 0 && !copy, copy || m > 0)).join("")}</div>`;
      }).join("");
      return `<div class="reel-col"><div class="reel-track" style="--rd:${dur[ci % dur.length]}s;--rdm:${durM[ci % 3]}s">${mk(false)}${mk(true)}${mk(true)}</div></div>`;
    }).join("");
    $("#heroSlides").innerHTML = `<div class="hero-reel" role="img" aria-label="${esc(U("hero.reelAlt"))}">${html}</div>`;
    heroEl.classList.add("ready");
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
  /* ---------- Курсор-карт со следом шин (только мышь, без reduced-motion) ---------- */
  function initCursor() {
    if (reduceMotion || !matchMedia("(pointer:fine) and (hover:hover)").matches) return;
    const root = document.documentElement;
    const car = document.createElement("div");
    car.id = "kcCar"; car.setAttribute("aria-hidden", "true");
    car.innerHTML = '<svg viewBox="0 0 32 32"><g fill="#15171a" stroke="#000" stroke-width=".6"><rect x="3" y="3.5" width="6" height="8" rx="2"/><rect x="23" y="3.5" width="6" height="8" rx="2"/><rect x="2.4" y="19.5" width="7" height="9.5" rx="2.2"/><rect x="22.6" y="19.5" width="7" height="9.5" rx="2.2"/></g><rect x="9" y="7" width="14" height="2" rx="1" fill="#2b2f36"/><rect x="8" y="26" width="16" height="3.2" rx="1.2" fill="#2b2f36"/><path d="M16 1.5c2.6 0 4 1.8 4.6 4.2l1.2 7.3 2.2 2.6v7.2c0 2.2-1.4 3.4-3.2 3.4h-9.6c-1.8 0-3.2-1.2-3.2-3.4v-7.2l2.2-2.6 1.2-7.3C12 3.3 13.400 1.500 16 1.500z" fill="#a8f01a" stroke="#4d7a0c" stroke-width=".9"/><path d="M13 5.500h6l.6 5h-7.200z" fill="#d9ff6b"/><rect x="10.500" y="15" width="11" height="3.500" rx="1.200" fill="#4d7a0c"/><circle cx="16" cy="18.200" r="4.300" fill="#f2f4ee" stroke="#15171a" stroke-width="1"/><path d="M12.200 16.600c1.200-1.400 6.400-1.400 7.600 0v1.800c-2.400-.9-5.200-.9-7.600 0z" fill="#15171a"/><rect x="14.200" y="10.800" width="3.600" height="1.600" rx=".8" fill="#15171a"/></svg>';
    const cv = document.createElement("canvas");
    cv.id = "kcTrail"; cv.setAttribute("aria-hidden", "true");
    const ctx = cv.getContext("2d");
    let dpr = 1, W = 0, H = 0;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize(); addEventListener("resize", resize);
    document.body.append(cv, car);

    const LIFE = 1300, HALF = 7, BACK = 9;
    let tx = -100, ty = -100, x = -100, y = -100, px = -100, py = -100, ang = 0, tilt = 0, sc = 1;
    let started = false, hover = false, press = false, inText = false, away = true, lastT = 0;
    const pts = [];
    const TEXTSEL = "input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea,select";
    const HOVERSEL = "a,button,[role=button],[role=tab],label,summary,[data-post],input[type=checkbox],input[type=radio],input[type=range]";

    function sync() { car.classList.toggle("on", started && !away && !inText); }
    addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY; away = false;
      if (!started) { started = true; x = px = tx; y = py = ty; root.classList.add("kcur"); requestAnimationFrame(frame); }
      sync();
    }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const t = e.target; if (!t || !t.closest) return;
      inText = !!t.closest(TEXTSEL); hover = !inText && !!t.closest(HOVERSEL); sync();
    }, { passive: true });
    document.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") press = true; }, { passive: true });
    addEventListener("pointerup", () => { press = false; }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => { away = true; sync(); });
    document.documentElement.addEventListener("mouseenter", () => { away = false; sync(); });
    document.addEventListener("visibilitychange", () => { if (document.hidden) pts.length = 0; });

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden) return;
      x += (tx - x) * 0.24; y += (ty - y) * 0.24;
      const dx = x - px, dy = y - py, sp = Math.hypot(dx, dy);
      if (sp > 0.8) {
        const target = Math.atan2(dy, dx);
        let d = target - ang; d = Math.atan2(Math.sin(d), Math.cos(d));
        ang += d * Math.min(1, 0.1 + Math.min(sp, 12) * 0.012);
        px = x; py = y;
        const last = pts[pts.length - 1];
        if (!last || Math.hypot(x - last.x, y - last.y) > 2.5) pts.push({ x, y, a: ang, t: now });
      }
      tilt += ((hover ? -10 : 0) - tilt) * 0.2;
      sc += ((press ? 1.3 : hover ? 1.2 : 1) - sc) * 0.25;
      car.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${((ang * 180) / Math.PI + 90 + tilt).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      if (!pts.length) { if (lastT) { ctx.clearRect(0, 0, W, H); lastT = 0; } return; }
      lastT = now;
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      for (const pass of [0, 1]) for (const side of [-1, 1]) {
        let prev = null;
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i], nx = -Math.sin(p.a), ny = Math.cos(p.a);
          const cur = { x: p.x - Math.cos(p.a) * BACK + nx * HALF * side, y: p.y - Math.sin(p.a) * BACK + ny * HALF * side };
          if (prev) {
            const al = Math.max(0, 1 - (now - p.t) / LIFE);
            ctx.lineWidth = pass ? 2 : 4;
            ctx.strokeStyle = pass ? `rgba(6,7,8,${(al * al * 0.85).toFixed(3)})` : `rgba(200,210,190,${(al * al * 0.16).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(cur.x, cur.y); ctx.stroke();
          }
          prev = cur;
        }
      }
    }
  }

  /* ---------- Старт ---------- */
  renderAll();
  bindGlobal(); bindCalc(); bindForm();
  startLights();
  requestAnimationFrame(scrollLoop);
  initHero();
  initCursor();
})();
