/* Sartor & Vell — i18n ES/RU/EN/UK, закреплённая секция, рейка, услуги, форма (демо).
   Публичный контракт для scene.js: см. window.SARTOR ниже. Концепт, компания вымышлена. */
(function () {
  'use strict';
  var D = window.SARTOR_DATA;
  var html = document.documentElement;
  var PARAMS = location.search;
  var NOGL = /[?&]nogl/.test(PARAMS);
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = window.matchMedia && matchMedia('(max-width: 600px), (pointer: coarse) and (max-width: 900px)').matches;
  function qs(s) { return document.querySelector(s); }
  function qsa(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  var N = D.chapters.length, LAST = N - 1;
  if (RM) html.classList.add('rm');

  /* ---------- UI-строки ---------- */
  var UI = {
    es: { skip: 'Ir a servicios', n_film: 'Oficio', n_svc: 'Servicios', n_book: 'Cita', mf: 'Concepto · empresa ficticia', hint: 'Desliza',
      svc_k: 'Servicios y precios', svc_h: 'Cada pieza, a su medida', svc_p: 'Precios de partida en euros. Telas y forros se eligen en la primera cita y pueden modificar el importe final.', svc_note: 'Plazo orientativo desde la primera prueba. Concepto: los precios no son reales.',
      from: 'desde', wk: 'sem.', bk_k: 'Cita de prueba', bk_h: 'Reserva tu primera prueba', bk_p: 'Una hora, sin compromiso. Tomamos medidas, enseñamos las telas y hablamos de cómo vas a llevar el traje.',
      f_name: 'Nombre', f_contact: 'Teléfono o email', f_svc: 'Qué te interesa', f_date: 'Fecha preferida', f_msg: 'Comentarios', f_send: 'Reservar prueba',
      e_name: 'Escribe tu nombre.', e_contact: 'Indica un email o un teléfono válido.', ok_h: 'Solicitud recibida',
      ok_p: 'Gracias, {n}. Te escribiremos para confirmar la cita. (Demo: no se ha enviado nada.)', f_addr: 'Calle del Prado, Madrid', f_demo: 'Demo: el formulario no envía datos.',
      aria_menu: 'Menú', aria_ch: 'Capítulos', aria_lang: 'Idioma',
      title: 'Sartor & Vell · Sastrería a medida', desc: 'Sartor & Vell: sastrería a medida con entretela completa, camisas, chalecos y trajes cosidos a mano. Concepto, empresa ficticia.' },
    ru: { skip: 'К услугам', n_film: 'Ремесло', n_svc: 'Услуги', n_book: 'Запись', mf: 'Концепт · компания вымышлена', hint: 'Листайте',
      svc_k: 'Услуги и цены', svc_h: 'Каждая вещь — по вашей мерке', svc_p: 'Цены указаны от, в евро. Ткани и подкладку выбираем на первой встрече — от этого может измениться итоговая сумма.', svc_note: 'Срок ориентировочный, считается от первой примерки. Концепт: цены не настоящие.',
      from: 'от', wk: 'нед.', bk_k: 'Запись на примерку', bk_h: 'Запишитесь на первую примерку', bk_p: 'Один час, ни к чему не обязывает. Снимем мерки, покажем ткани и обсудим, как вы будете носить костюм.',
      f_name: 'Имя', f_contact: 'Телефон или email', f_svc: 'Что вас интересует', f_date: 'Желаемая дата', f_msg: 'Комментарий', f_send: 'Записаться',
      e_name: 'Укажите имя.', e_contact: 'Укажите корректный email или телефон.', ok_h: 'Заявка принята',
      ok_p: 'Спасибо, {n}. Мы напишем вам, чтобы подтвердить время. (Демо: ничего не отправлено.)', f_addr: 'Calle del Prado, Мадрид', f_demo: 'Демо: форма ничего не отправляет.',
      aria_menu: 'Меню', aria_ch: 'Главы', aria_lang: 'Язык',
      title: 'Sartor & Vell · Ателье костюмов на заказ', desc: 'Sartor & Vell: ателье мужских костюмов на заказ — полный каркас, рубашки, жилеты и костюмы ручной работы. Концепт, компания вымышлена.' },
    en: { skip: 'Skip to services', n_film: 'Craft', n_svc: 'Services', n_book: 'Book', mf: 'Concept · fictional company', hint: 'Scroll',
      svc_k: 'Services and prices', svc_h: 'Every piece, cut to you', svc_p: 'Starting prices in euros. Cloth and lining are chosen at the first visit and may change the final amount.', svc_note: 'Lead time is approximate, counted from the first fitting. Concept: prices are not real.',
      from: 'from', wk: 'wk', bk_k: 'Fitting appointment', bk_h: 'Book your first fitting', bk_p: 'One hour, no obligation. We take your measurements, show the cloths, and talk about how you will wear the suit.',
      f_name: 'Name', f_contact: 'Phone or email', f_svc: 'What interests you', f_date: 'Preferred date', f_msg: 'Notes', f_send: 'Book a fitting',
      e_name: 'Please enter your name.', e_contact: 'Enter a valid email or phone number.', ok_h: 'Request received',
      ok_p: 'Thank you, {n}. We will write to confirm your appointment. (Demo: nothing was sent.)', f_addr: 'Calle del Prado, Madrid', f_demo: 'Demo: the form does not send any data.',
      aria_menu: 'Menu', aria_ch: 'Chapters', aria_lang: 'Language',
      title: 'Sartor & Vell · Bespoke tailoring', desc: 'Sartor & Vell: bespoke tailoring with full canvas construction — shirts, waistcoats and suits sewn by hand. Concept, the company is fictional.' },
    uk: { skip: 'До послуг', n_film: 'Ремесло', n_svc: 'Послуги', n_book: 'Запис', mf: 'Концепт · компанія вигадана', hint: 'Гортайте',
      svc_k: 'Послуги та ціни', svc_h: 'Кожна річ — за вашою міркою', svc_p: 'Ціни вказано від, в євро. Тканини та підкладку обираємо на першій зустрічі — від цього може змінитися підсумкова сума.', svc_note: 'Термін орієнтовний, рахується від першого приміряння. Концепт: ціни не справжні.',
      from: 'від', wk: 'тиж.', bk_k: 'Запис на приміряння', bk_h: 'Запишіться на перше приміряння', bk_p: 'Одна година, ні до чого не зобов’язує. Знімемо мірки, покажемо тканини й обговоримо, як ви носитимете костюм.',
      f_name: 'Ім’я', f_contact: 'Телефон або email', f_svc: 'Що вас цікавить', f_date: 'Бажана дата', f_msg: 'Коментар', f_send: 'Записатися',
      e_name: 'Вкажіть ім’я.', e_contact: 'Вкажіть коректний email або телефон.', ok_h: 'Заявку прийнято',
      ok_p: 'Дякуємо, {n}. Ми напишемо вам, щоб підтвердити час. (Демо: нічого не надіслано.)', f_addr: 'Calle del Prado, Мадрид', f_demo: 'Демо: форма нічого не надсилає.',
      aria_menu: 'Меню', aria_ch: 'Глави', aria_lang: 'Мова',
      title: 'Sartor & Vell · Ательє костюмів на замовлення', desc: 'Sartor & Vell: ательє чоловічих костюмів на замовлення — повний каркас, сорочки, жилети й костюми ручної роботи. Концепт, компанія вигадана.' }
  };
  var LOC = { es: 'es-ES', ru: 'ru-RU', en: 'en-GB', uk: 'uk-UA' };
  var LANGS = ['es', 'ru', 'en', 'uk'];

  function detect() {
    var m = /[?&]lang=(es|ru|en|uk)/.exec(PARAMS);
    if (m) return m[1];
    try { var s = localStorage.getItem('sv_lang'); if (s && UI[s]) return s; } catch (e) {}
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var c = String(list[i]).toLowerCase().slice(0, 2);
      if (c === 'be') return 'ru';
      if (UI[c]) return c;
    }
    return 'en';
  }
  var lang = detect();

  /* ---------- состояние / контракт ---------- */
  var st = { p: 0, g: 0, idx: 0, manual: false, st: null };
  var subs = [];
  var lenis = null;
  var SARTOR = window.SARTOR = {
    /* главы: id, index, img (имя без суффикса), n, title/kicker/text/stat текущего языка (обновляются при смене языка) */
    chapters: D.chapters.map(function (c, i) { return { id: c.id, index: i, img: c.img, n: c.n }; }),
    canvas: qs('#stage'),
    progress: 0,   /* 0..1 по всей закреплённой секции (сырой, без сглаживания) */
    g: 0,          /* позиция в главах 0..5 (целые = центр главы) */
    index: 0,      /* текущая глава 0..5 (round(g)) */
    lang: lang,
    mobile: mobile, reducedMotion: RM, nogl: NOGL,
    /* подписка: cb(progress, index, g). Вызывается сразу и далее при каждом изменении. Возвращает функцию отписки. */
    onProgress: function (cb) { subs.push(cb); try { cb(st.p, st.idx, st.g); } catch (e) { console.error(e); } return function () { subs = subs.filter(function (f) { return f !== cb; }); }; },
    seek: function (i) { seek(clamp(i | 0, 0, LAST)); },
    set: function (p) { if (p == null) { st.manual = false; return; } st.manual = true; update(clamp(p, 0, 1)); },  /* отладка: ручной прогресс; set(null) вернуть скролл */
    noteReady: function () { html.classList.add('gl'); }  /* scene.js вызывает, когда кадр нарисован: прячет CSS-фолбэк */
  };
  function fillChapterMeta() {
    D.chapters.forEach(function (c, i) {
      var o = SARTOR.chapters[i], t = c[lang];
      o.kicker = t.k; o.title = t.h; o.text = t.p; o.stat = [c.stat[0], c.stat[1][lang]];
    });
  }

  /* ---------- DOM ---------- */
  var fbWrap = qs('#fb'), fbImgs = [], railBtns = [];
  function build() {
    D.chapters.forEach(function (c) {
      var im = new Image();
      im.alt = ''; im.decoding = 'async'; im.loading = 'eager';
      im.sizes = '100vw';
      im.srcset = 'img/' + c.img + '-800.webp 800w, img/' + c.img + '-1600.webp 1600w';
      im.src = 'img/' + c.img + '-1600.webp';
      im.addEventListener('error', function () { im.classList.add('err'); });
      fbWrap.appendChild(im); fbImgs.push(im);
    });
    var rail = qs('#rail');
    D.chapters.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<span class="lb"></span><span class="d"></span>';
      b.addEventListener('click', function () { seek(i); });
      rail.appendChild(b); railBtns.push(b);
    });
    var sel = qs('#f-svc');
    D.services.forEach(function (s) { var o = document.createElement('option'); o.value = s.id; sel.appendChild(o); });
    var ul = qs('#steps');
    D.steps.forEach(function () { var li = document.createElement('li'); li.className = 'rv'; li.innerHTML = '<h3></h3><p></p>'; ul.appendChild(li); });
    var sv = qs('#svc');
    D.services.forEach(function (s) { var a = document.createElement('article'); a.className = 'card rv' + (s.feat ? ' feat' : ''); a.innerHTML = '<h3></h3><p></p><div class="pr"><b class="tn"></b><span></span></div>'; sv.appendChild(a); });
    var d = qs('#f-date'); var t = new Date(); d.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  }

  /* ---------- язык ---------- */
  var shownIdx = -1;
  function fillCopy(i) {
    var c = D.chapters[i], t = c[lang];
    qs('#c-num').textContent = c.n;
    qs('#c-k').textContent = t.k;
    var h = qs('#c-h'); h.textContent = t.h;
    qs('#c-p').textContent = t.p;
    qs('#c-sv').textContent = (lang === 'ru' || lang === 'uk') ? c.stat[0].replace(/ h$/, ' ч') : c.stat[0];
    qs('#c-sl').textContent = c.stat[1][lang];
    shownIdx = i;
    railBtns.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function applyLang(l) {
    lang = UI[l] ? l : 'en'; SARTOR.lang = lang;
    try { localStorage.setItem('sv_lang', lang); } catch (e) {}
    var u = UI[lang];
    html.lang = lang;
    qsa('[data-i]').forEach(function (el) { var k = el.getAttribute('data-i'); if (u[k] != null) el.textContent = u[k]; });
    document.title = u.title;
    var md = qs('meta[name=description]'); if (md) md.content = u.desc;
    var ot = qs('meta[property="og:title"]'); if (ot) ot.content = u.title;
    qsa('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
    qs('.lang').setAttribute('aria-label', u.aria_lang);
    qs('#burger').setAttribute('aria-label', u.aria_menu);
    qs('#rail').setAttribute('aria-label', u.aria_ch);
    fillChapterMeta();
    railBtns.forEach(function (b, i) { var t = D.chapters[i][lang].k; b.firstChild.textContent = t; b.setAttribute('aria-label', (i + 1) + '/' + N + ' · ' + t); });
    fillCopy(st.idx);
    var nf = new Intl.NumberFormat(LOC[lang], { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    qsa('#svc .card').forEach(function (a, i) {
      var s = D.services[i], t = s[lang];
      a.querySelector('h3').textContent = t.t; a.querySelector('p').textContent = t.d;
      a.querySelector('b').textContent = u.from + ' ' + nf.format(s.price);
      a.querySelector('.pr span').textContent = '≈ ' + s.weeks + ' ' + u.wk;
    });
    qsa('#f-svc option').forEach(function (o, i) { o.textContent = D.services[i][lang].t; });
    qsa('#steps li').forEach(function (li, i) { var t = D.steps[i][lang]; li.querySelector('h3').textContent = t.t; li.querySelector('p').textContent = t.d; });
    var ok = qs('#ok'); if (!ok.hidden) qs('#ok-p').textContent = u.ok_p.replace('{n}', qs('#f-name').value.trim());
    ['name', 'contact'].forEach(function (k) { var e = qs('#e-' + k); if (e.textContent) e.textContent = u['e_' + k]; });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    emit();
  }

  /* ---------- прогресс ---------- */
  var hint = qs('#hint'), copyEl = qs('#copy'), swapT = 0;
  function emit() {
    for (var i = 0; i < subs.length; i++) { try { subs[i](st.p, st.idx, st.g); } catch (e) { console.error(e); } }
    try { window.dispatchEvent(new CustomEvent('sartor:progress', { detail: { progress: st.p, index: st.idx, g: st.g } })); } catch (e) {}
  }
  function update(p) {
    st.p = p; st.g = p * LAST;
    var idx = clamp(Math.round(st.g), 0, LAST);
    SARTOR.progress = p; SARTOR.g = st.g;
    if (idx !== st.idx) {
      st.idx = idx; SARTOR.index = idx;
      clearTimeout(swapT);
      if (RM) fillCopy(idx);
      else { copyEl.classList.add('out'); swapT = setTimeout(function () { fillCopy(st.idx); copyEl.classList.remove('out'); }, 230); }
      try { window.dispatchEvent(new CustomEvent('sartor:chapter', { detail: { index: idx } })); } catch (e) {}
    }
    hint.classList.toggle('off', p > .02);
    emit();
  }

  /* CSS-фолбэк: кроссфейд с плато у центра главы + мягкий дрейф */
  var fg = 0;
  function fbRender(force) {
    fg += (st.g - fg) * (RM ? 1 : .14);
    if (Math.abs(st.g - fg) < .0005) fg = st.g;
    for (var i = 0; i < fbImgs.length; i++) {
      var d = Math.abs(fg - i);
      var o = clamp(1 - (d - .22) / .56, 0, 1);
      var im = fbImgs[i];
      im.style.opacity = o.toFixed(3);
      if (!RM) im.style.transform = 'scale(' + (1.04 + (fg - i) * .025).toFixed(4) + ') translate3d(' + ((fg - i) * -1.2).toFixed(2) + '%,0,0)';
    }
  }

  function seek(i) {
    if (st.manual) { update(i / LAST); return; }
    if (st.st) {
      var y = st.st.start + (i / LAST) * (st.st.end - st.st.start);
      if (lenis) lenis.scrollTo(y, { duration: RM ? 0 : 1.5 }); else window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
    } else update(i / LAST);
  }

  function initScroll() {
    if (!window.gsap || !window.ScrollTrigger) { fbRender(true); return; }
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    /* 600vh всего: 100vh пин + 500vh ход (моб. 520vh: 420vh ход) */
    var travel = mobile ? 4.2 : 5;
    st.st = ScrollTrigger.create({
      trigger: '#film', start: 'top top', end: function () { return '+=' + Math.round(travel * window.innerHeight); },
      pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: function (self) { if (!st.manual) update(self.progress); }
    });
    if (!RM && window.Lenis) {
      lenis = new Lenis({ lerp: .09, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    gsap.ticker.add(function () { fbRender(); });
  }

  /* ---------- форма (демо) ---------- */
  function initForm() {
    var f = qs('#form');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var u = UI[lang], ok = true;
      var n = qs('#f-name'), c = qs('#f-contact');
      var cv = c.value.trim(), digits = cv.replace(/\D/g, '');
      var nOk = n.value.trim().length > 1;
      var cOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cv) || digits.length >= 7;
      n.setAttribute('aria-invalid', String(!nOk)); qs('#e-name').textContent = nOk ? '' : u.e_name;
      c.setAttribute('aria-invalid', String(!cOk)); qs('#e-contact').textContent = cOk ? '' : u.e_contact;
      if (!nOk) { n.focus(); ok = false; } else if (!cOk) { c.focus(); ok = false; }
      if (!ok) return;
      var box = qs('#ok'); qs('#ok-p').textContent = u.ok_p.replace('{n}', n.value.trim());
      box.hidden = false; box.focus();
      /* демо: данные никуда не отправляются */
    });
  }
  function initMenu() {
    var b = qs('#burger'), m = qs('#menu');
    function set(on) { b.setAttribute('aria-expanded', String(on)); m.classList.toggle('on', on); m.setAttribute('aria-hidden', String(!on)); if (lenis) { on ? lenis.stop() : lenis.start(); } else document.body.style.overflow = on ? 'hidden' : ''; }
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    qsa('#menu a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }
  function initAnchors() {
    qsa('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var t = qs(id); if (!t) return; e.preventDefault();
        if (id === '#film') { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); return; }
        var y = t.getBoundingClientRect().top + window.pageYOffset - 60;
        /* после пина ScrollTrigger сдвигает контент на pin-spacer — rect уже учитывает */
        if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
      });
    });
  }
  function initReveal() {
    var els = qsa('.rv');
    if (!('IntersectionObserver' in window) || RM) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e, i) { e.style.transitionDelay = ((i % 3) * 80) + 'ms'; io.observe(e); });
  }

  /* ---------- запуск ---------- */
  function boot() {
    build();
    qsa('.lang button').forEach(function (b) { b.addEventListener('click', function () { applyLang(b.dataset.l); }); });
    applyLang(lang);
    initForm(); initMenu(); initReveal();
    window.addEventListener('scroll', function () { qs('#nav').classList.toggle('sc', window.pageYOffset > 40); }, { passive: true });
    if (RM && window.gsap && window.ScrollTrigger) { initScroll(); } else initScroll();
    initAnchors();
    fillCopy(0);
    if (!window.gsap) { window.addEventListener('scroll', function () { fbRender(); }, { passive: true }); }
    fbRender(true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
    window.addEventListener('load', function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
    /* WebGL-сцена: подключается, если data.js: scene:true и нет ?nogl */
    if (D.scene && !NOGL) {
      var s = document.createElement('script'); s.src = 'scene.js?v=3'; s.async = false;
      s.onerror = function () { html.classList.remove('gl'); };
      document.body.appendChild(s);
    }
    SARTOR.ready = true;
    try { window.dispatchEvent(new CustomEvent('sartor:ready')); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
