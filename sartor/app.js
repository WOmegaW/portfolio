/* Sartor & Vell — фото-сайт с motion-дизайном: киноплёнка из 6 глав, лупа, горячие точки, процесс, галерея, запись.
   i18n ES/RU/EN/UK. Концепт, компания вымышлена. */
(function () {
  'use strict';
  var D = window.SARTOR_DATA, P = D.P;
  var html = document.documentElement;
  var PARAMS = location.search;
  /* телефоны часто сообщают «уменьшить движение» из-за экономии заряда: сайт - это анимация, поэтому настройка учитывается только по явному ?calm=1 */
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && /[?&]calm=1/.test(location.search));
  var FINE = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  var N = D.chapters.length, LAST = N - 1;
  var HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  if (RM) html.classList.add('rm');
  if (FINE) html.classList.add('fine');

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
  var UIX = {
    es: { n_proc: 'Proceso', n_gal: 'Galería', proc_k: 'Del patrón al último botón', proc_h: 'Cinco pasos, un solo traje', proc_p: 'Sigue deslizando: el taller se mueve de lado, como la tela bajo la aguja.',
      step: 'Paso', gal_k: 'Galería', gal_h: 'Del taller a la calle', gal_p: 'Pasa el cursor y verás el tejido a 2,5×; pulsa una imagen para abrirla.', gal_pm: 'Toca una imagen para abrirla.',
      hint_d: '← → capítulos · lupa 2,5×', hint_m: 'Desliza · toca los puntos', hs_close: 'Cerrar', hs_open: 'Detalle', fig: 'Fig.', mf2: 'Concepto' },
    ru: { n_proc: 'Процесс', n_gal: 'Галерея', proc_k: 'От лекал до последней пуговицы', proc_h: 'Пять шагов — один костюм', proc_p: 'Листайте дальше: мастерская движется вбок, как ткань под иглой.',
      step: 'Шаг', gal_k: 'Галерея', gal_h: 'Из мастерской — на улицу', gal_p: 'Наведите курсор — увидите ткань в 2,5×; нажмите на кадр, чтобы открыть.', gal_pm: 'Нажмите на кадр, чтобы открыть.',
      hint_d: '← → главы · лупа 2,5×', hint_m: 'Листайте · нажимайте на точки', hs_close: 'Закрыть', hs_open: 'Деталь', fig: 'Рис.', mf2: 'Концепт' },
    en: { n_proc: 'Process', n_gal: 'Gallery', proc_k: 'From pattern to last button', proc_h: 'Five steps, one suit', proc_p: 'Keep scrolling: the workshop moves sideways, like cloth under the needle.',
      step: 'Step', gal_k: 'Gallery', gal_h: 'From the workshop to the street', gal_p: 'Hover for a 2.5× look at the cloth; click a frame to open it.', gal_pm: 'Tap a frame to open it.',
      hint_d: '← → chapters · 2.5× loupe', hint_m: 'Swipe · tap the points', hs_close: 'Close', hs_open: 'Detail', fig: 'Fig.', mf2: 'Concept' },
    uk: { n_proc: 'Процес', n_gal: 'Галерея', proc_k: 'Від лекал до останнього ґудзика', proc_h: 'П’ять кроків — один костюм', proc_p: 'Гортайте далі: майстерня рухається вбік, як тканина під голкою.',
      step: 'Крок', gal_k: 'Галерея', gal_h: 'Із майстерні — на вулицю', gal_p: 'Наведіть курсор — побачите тканину в 2,5×; натисніть на кадр, щоб відкрити.', gal_pm: 'Натисніть на кадр, щоб відкрити.',
      hint_d: '← → глави · лупа 2,5×', hint_m: 'Гортайте · натискайте на точки', hs_close: 'Закрити', hs_open: 'Деталь', fig: 'Рис.', mf2: 'Концепт' }
  };
  Object.keys(UIX).forEach(function (l) { for (var k in UIX[l]) UI[l][k] = UIX[l][k]; });
  var LOC = { es: 'es-ES', ru: 'ru-RU', en: 'en-GB', uk: 'uk-UA' };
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

  /* ---------- фото-хелперы ---------- */
  function lqSrc(n) { return 'photo/' + n + '-lqip.webp'; }
  function hiSrc(n) { return 'photo/' + n + (P[n][6] ? '-3840.webp' : '-2560.webp'); }
  function setPhoto(img, n, sizes, wide) {
    var p = P[n];
    img.dataset.hi = hiSrc(n); img.dataset.ar = (p[0] / p[1]).toFixed(4);
    if (sizes) img.sizes = sizes;
    /* всегда отдаём все размеры: браузер сам берёт нужный под экран и плотность пикселей */
    img.srcset = 'photo/' + n + '-1280.webp ' + p[2] + 'w, photo/' + n + '-2560.webp ' + p[0] + 'w' + (p[6] ? ', photo/' + n + '-3840.webp ' + p[6] + 'w' : '');
    img.src = 'photo/' + n + '-1280.webp';
  }

  /* ---------- состояние ---------- */
  var film = qs('#film'), chsHost = qs('#chs'), copyEl = qs('#copy');
  var chs = [], cur = 0, prog = 0, locked = false, started = false;
  var W = 0, H = 0, wide = true;
  var mx = 0, my = 0, sm = { x: 0, y: 0 };
  var lenis = null, filmST = null, procST = null;
  var curCard = null;
  var MOBILE = window.matchMedia && matchMedia('(max-width: 700px)').matches;
  var KIND = ['iris', 'shutter', 'circle', 'diag', 'blinds', 'box'];

  /* ---------- сборка глав ---------- */
  function smoothPath(pts) {
    if (pts.length < 2) return '';
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += 'C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ',' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ',' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  function buildChapters() {
    D.chapters.forEach(function (c, i) {
      var p = P[c.ph];
      var el = document.createElement('div');
      var full = /^ch-/.test(c.ph);
      el.className = 'ch' + (full ? ' full' : ''); el.style.zIndex = i;
      el.innerHTML =
        '<div class="ch-bg" style="background-image:url(' + lqSrc(c.ph) + ')"></div>' +
        '<div class="ch-fr" data-lens><div class="kc"><div class="kb">' +
        '<div class="lq" style="background-image:url(' + lqSrc(c.ph) + ')"></div>' +
        '<img class="ph" alt="" decoding="async">' +
        '<svg class="st" aria-hidden="true"><defs><mask id="stm' + i + '" maskUnits="userSpaceOnUse"><path class="stm" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></mask></defs>' +
        '<path class="stp" mask="url(#stm' + i + ')"/><circle class="stn" r="3.6" cx="-20" cy="-20"/></svg>' +
        '<div class="hs"></div></div></div><i class="edge"></i><div class="cap"></div></div>';
      chsHost.appendChild(el);
      var o = {
        i: i, el: el, bg: qs('.ch-bg', el), fr: qs('.ch-fr', el), kb: qs('.kb', el), img: qs('img.ph', el),
        svg: qs('svg.st', el), mp: qs('.stm', el), sp: qs('.stp', el), sn: qs('.stn', el), hsl: qs('.hs', el), cap: qs('.cap', el),
        full: full, ar: p[0] / p[1], r: 0, skip: false, vis: false, loaded: false, len: 1, stitch: 0, intro: 0, hp: [], fw: 0, fh: 0, fx: .5, fy: .5, rf: 0
      };
      o.img.addEventListener('load', function () { o.img.classList.add('on'); });
      o.cap.textContent = '';
      c.hs.forEach(function (h, k) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'hp';
        b.innerHTML = '<i></i><i></i><b></b>';
        b.addEventListener('click', function (e) { e.stopPropagation(); openCard(i, k, b); });
        o.hsl.appendChild(b); o.hp.push(b);
      });
      o.fr.addEventListener('click', function (e) { if (!e.target.closest('.hp')) closeCard(); });
      chs.push(o);
    });
  }
  /* ---------- живое видео в сценах (Wan 2.2) ---------- */
  var VIDS = {}, vidsReady = false;
  function loadVidManifest() {
    if (RM || !window.fetch) return;
    fetch('photo/videos.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (m) { VIDS = m || {}; vidsReady = true; syncVideo(); }).catch(function () {});
  }
  /* видео привязано к прокрутке: вниз - кадры вперёд, вверх - назад; само не играет и не перезапускается */
  function syncVideo() {
    if (!vidsReady || RM) return;
    chs.forEach(function (o, i) {
      var name = D.chapters[i].ph, file = VIDS[name];
      if (!file || o.vid || Math.abs(i - cur) > 1) return;
      var v = document.createElement('video');
      v.className = 'vd'; v.muted = true; v.loop = false; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.preload = 'auto'; v.src = 'photo/' + file;
      v.style.objectPosition = (o.fx * 100) + '% ' + (o.fy * 100) + '%';
      v.addEventListener('loadedmetadata', function () {
        /* телефоны не буферизуют видео без play: тихо запускаем и сразу ставим на паузу, чтобы кадры были готовы к прокрутке */
        var pr = v.play(); if (pr && pr.then) pr.then(function () { v.pause(); }).catch(function () {});
      });
      v.addEventListener('loadeddata', function () { v.classList.add('on'); });
      o.img.insertAdjacentElement('afterend', v); o.vid = v; o.vt = null;
    });
  }
  function scrubVideo(o, lp) {
    var v = o.vid;
    if (!v || !v.duration) return;
    var target = lp * (v.duration - .04);
    o.vt = o.vt == null ? target : o.vt + (target - o.vt) * .22;
    if (!v.seeking && Math.abs(v.currentTime - o.vt) > .008) v.currentTime = o.vt;
  }
  function ensureImg(i) {
    if (i < 0 || i > LAST) return;
    var o = chs[i]; if (o.loaded) return; o.loaded = true;
    setPhoto(o.img, D.chapters[i].ph, o.fw ? o.fw + 'px' : '50vw', wide && !MOBILE);
    if (o.img.complete && o.img.naturalWidth) o.img.classList.add('on');
  }

  /* ---------- раскладка ---------- */
  function coverMap(fw, fh, ar, ox, oy, u, v) {
    var iw, ih;
    if (fw / fh > ar) { iw = fw; ih = fw / ar; } else { ih = fh; iw = fh * ar; }
    return [(fw - iw) * ox + u * iw, (fh - ih) * oy + v * ih];
  }
  function layout() {
    W = film.clientWidth; H = film.clientHeight;
    wide = W >= 820 && W / H >= 1.1;
    html.classList.toggle('wide', wide);
    chs.forEach(function (o, i) {
      var c = D.chapters[i], p = P[c.ph], ar = o.ar, fw, fh, fx, fy, ox = .5, oy = .5;
      if (o.full) {
        fx = 0; fy = 0; fw = W; fh = H; ox = p[3]; oy = p[4];
      } else if (wide) {
        var padR = Math.max(18, W * .03) + 68, top = Math.max(76, H * .1), availH = H - top - Math.max(56, H * .075);
        if (ar < 1) {
          fh = availH; fw = fh * ar;
          var maxW = W - padR - W * .46; if (fw > maxW) { fw = maxW; fh = fw / ar; }
        } else {
          var left = Math.max(W * .4, 560); fw = W - padR - left; fh = fw / ar;
          if (fh > availH) { fh = availH; fw = fh * ar; }
        }
        fx = W - padR - fw; fy = top + (availH - fh) / 2;
      } else {
        fx = 0; fw = W;
        if (ar < 1) { fy = 0; fh = H; ox = p[3]; oy = p[4]; }
        else { fy = Math.round(parseFloat(getComputedStyle(html).getPropertyValue('--nav')) || 56) + 2; fh = Math.round(H * .5); ox = p[3]; oy = p[4]; }
      }
      o.fw = fw; o.fh = fh; o.fx = ox; o.fy = oy; o.wide = wide;
      var s = o.fr.style;
      s.left = fx + 'px'; s.top = fy + 'px'; s.width = fw + 'px'; s.height = fh + 'px';
      o.img.style.objectPosition = (ox * 100) + '% ' + (oy * 100) + '%';
      o.img.dataset.fx = ox; o.img.dataset.fy = oy;
      if (o.loaded) o.img.sizes = wide ? Math.round(fw) + 'px' : '100vw';
      o.svg.setAttribute('viewBox', '0 0 ' + fw.toFixed(0) + ' ' + fh.toFixed(0));
      var pts = c.stitch.map(function (q) { var m = coverMap(fw, fh, ar, ox, oy, q[0], q[1]); return m; });
      var d = smoothPath(pts);
      o.sp.setAttribute('d', d); o.mp.setAttribute('d', d);
      try { o.len = o.mp.getTotalLength() || 1; } catch (e) { o.len = 1; }
      o.mp.style.strokeDasharray = o.len + ' ' + (o.len + 2);
      o.fh2 = fh;
      c.hs.forEach(function (h, k) {
        var m = coverMap(fw, fh, ar, ox, oy, h.x, h.y), b = o.hp[k];
        b.style.left = m[0].toFixed(1) + 'px'; b.style.top = m[1].toFixed(1) + 'px';
        b.style.display = (m[0] < 26 || m[0] > fw - 26 || m[1] < 26 || m[1] > fh - 26) ? 'none' : '';
      });
      o.cap.style.display = (wide && !o.full) ? '' : 'none';
    });
    if (curCard) positionCard();
  }

  /* ---------- переходы ---------- */
  function clipFor(kind, r) {
    if (r >= 1) return 'none';
    switch (kind) {
      case 'iris': return 'circle(' + (r * 76).toFixed(2) + '% at 50% 50%)';
      case 'shutter': return 'inset(' + ((1 - r) * 100).toFixed(2) + '% 0 0 0)';
      case 'circle': return 'circle(' + (r * 90).toFixed(2) + '% at 72% 42%)';
      case 'diag': var a = r * 150; return 'polygon(0 0,' + a.toFixed(1) + '% 0,' + (a - 50).toFixed(1) + '% 100%,0 100%)';
      case 'blinds':
        var pts = ['0% 100%'], n = 7, wd = 100 / n;
        for (var i = 0; i < n; i++) {
          var h = clamp(r * 1.7 - i * .1, 0, 1) * 100, x0 = i * wd, x1 = (i + 1) * wd;
          pts.push(x0.toFixed(2) + '% ' + (100 - h).toFixed(2) + '%', x1.toFixed(2) + '% ' + (100 - h).toFixed(2) + '%');
        }
        pts.push('100% 100%'); return 'polygon(' + pts.join(',') + ')';
      default: var q = (1 - r) * 50; return 'inset(' + q.toFixed(2) + '% ' + q.toFixed(2) + '% ' + q.toFixed(2) + '% ' + q.toFixed(2) + '%)';
    }
  }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  var DROP = { 1: 1, 2: 1, 3: 1 }; /* главы-одежда: рубашка, жилет, пиджак */
  function applyR(o) {
    var r = o.r;
    if (DROP[o.i] && !RM) {
      /* одежда «надевается»: чистое плавное появление, без просвечивания и цветных ореолов */
      o.el.style.clipPath = o.el.style.webkitClipPath = 'none';
      o.el.style.opacity = r >= 1 ? '' : easeOut(clamp(r * 1.15, 0, 1)).toFixed(3);
      o.el.style.mixBlendMode = '';
      o.kb.style.filter = '';
    } else o.el.style.clipPath = o.el.style.webkitClipPath = RM ? 'none' : clipFor(KIND[o.i % KIND.length], r);
    var rf = clamp((r - .2) / .8, 0, 1); o.rf = rf;
    o.fr.style.clipPath = o.fr.style.webkitClipPath = (RM || rf >= 1) ? 'none' : 'inset(0 0 ' + ((1 - easeOut(rf)) * 100).toFixed(2) + '% 0)';
    o.fr.style.opacity = RM ? 1 : clamp(rf * 3, 0, 1);
  }
  function updVis() {
    var top = 0;
    for (var j = 0; j < N; j++) if (chs[j].r >= 1 && !chs[j].skip) top = j;
    chs.forEach(function (o, j) {
      var v = !o.skip && o.r > 0 && j >= top;
      if (j === top && chs[top].r < 1) v = true;
      if (v !== o.vis) { o.vis = v; o.el.style.visibility = v ? 'visible' : 'hidden'; }
    });
  }
  var caT = null;
  function caPulse(dir) {
    return; /* цветное расщепление и вспышка при переходе отключены: выглядели как грязное наложение */
    if (RM || MOBILE || !HAS_GSAP) return;
    var fr = qs('#ca-r'), fb = qs('#ca-b'), o = { v: 0 };
    if (caT) caT.kill();
    chsHost.style.filter = 'url(#ca)';
    caT = gsap.timeline({ onComplete: function () { chsHost.style.filter = ''; fr.setAttribute('dx', 0); fb.setAttribute('dx', 0); } })
      .to(o, { v: 1, duration: .45, ease: 'power2.out', onUpdate: set }).to(o, { v: 0, duration: .75, ease: 'power2.inOut', onUpdate: set });
    function set() { var d = o.v * 6 * (dir || 1); fr.setAttribute('dx', d); fb.setAttribute('dx', -d); }
    gsap.fromTo('#leak', { opacity: 0 }, { opacity: .7, duration: .5, yoyo: true, repeat: 1, ease: 'sine.inOut' });
  }

  /* goto: цель n. Анимирует слои. */
  function goTo(n, first) {
    n = clamp(n, 0, LAST);
    var prev = cur;
    if (n === prev && !first) return;
    cur = n;
    closeCard();
    chs.forEach(function (o, i) { o.el.classList.toggle('on', i === n); });
    ensureImg(n); ensureImg(n + 1); ensureImg(n - 1);
    var fwd = n > prev || first;
    if (RM || !HAS_GSAP) {
      chs.forEach(function (o, i) { o.skip = false; o.r = i <= n ? 1 : 0; applyR(o); });
      updVis(); afterIn(n, prev, true); return;
    }
    if (fwd) {
      var t = chs[n]; t.skip = false;
      for (var j = prev + 1; j < n; j++) { chs[j].skip = true; chs[j].r = 1; }
      for (var k = 0; k < n; k++) if (!chs[k].skip && chs[k].r < 1 && k !== prev) { gsap.killTweensOf(chs[k]); chs[k].r = 1; applyR(chs[k]); }
      if (t.r >= 1) t.r = 0;
      gsap.killTweensOf(t);
      gsap.to(t, { r: 1, duration: first ? 1.9 : 1.1, ease: 'power2.inOut', onUpdate: function () { applyR(t); updVis(); }, onComplete: function () { for (var q = 0; q < n; q++) chs[q].skip = chs[q].skip; updVis(); } });
      if (!first) caPulse(1);
    } else {
      chs[n].skip = false;
      if (chs[n].r < 1) { gsap.killTweensOf(chs[n]); gsap.to(chs[n], { r: 1, duration: .6, onUpdate: function () { applyR(chs[n]); updVis(); } }); }
      for (var m = n + 1; m < N; m++) {
        var u = chs[m]; u.skip = false;
        if (u.r > 0) { gsap.killTweensOf(u); gsap.to(u, { r: 0, duration: m === prev ? 1.15 : .5, ease: 'power3.inOut', onUpdate: (function (u) { return function () { applyR(u); updVis(); }; })(u) }); }
      }
      caPulse(-1);
    }
    updVis();
    afterIn(n, prev, false);
  }
  function afterIn(n, prev, instant) {
    var c = chs[n];
    c.intro = instant ? 1 : 0;
    if (!instant) gsap.to(c, { intro: 1, duration: 2.2, delay: .5, ease: 'power2.out' });
    syncVideo();
    var onRight = D.chapters[n].side === 'r';
    copyEl.classList.toggle('r', onRight); film.classList.toggle('side-r', onRight);
    swapCopy(n, instant);
    chs.forEach(function (o, i) {
      o.hp.forEach(function (b) { b.classList.remove('show', 'act'); });
    });
    var delay = instant ? 0 : 1.5;
    c.hp.forEach(function (b, k) { setTimeout(function () { if (cur === n) b.classList.add('show'); }, delay * 1000 + k * 160); });
    qs('#live').textContent = D.chapters[n][lang].k + ' — ' + D.chapters[n][lang].h;
    railBtns.forEach(function (b, i) { if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    qs('#hint').classList.toggle('off', n > 0);
  }

  /* ---------- кинетический текст ---------- */
  var cNum = qs('#c-num'), cK = qs('#c-k'), cH = qs('#c-h'), cP = qs('#c-p'), cSt = qs('#c-st'), cSv = qs('#c-sv'), cSl = qs('#c-sl');
  var copyTl = null, shown = -1;
  function splitChars(el, text) {
    el.textContent = ''; el.setAttribute('aria-label', text);
    var frag = document.createDocumentFragment(), words = text.split(' ');
    words.forEach(function (w, wi) {
      var sp = document.createElement('span'); sp.className = 'w'; sp.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < w.length; i++) { var c = document.createElement('span'); c.className = 'c'; c.textContent = w[i]; sp.appendChild(c); }
      frag.appendChild(sp); if (wi < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.appendChild(frag);
    return qsa('.c', el);
  }
  function splitLines(el, text) {
    el.textContent = '';
    var words = text.split(' '), spans = [];
    words.forEach(function (w, i) { var s = document.createElement('span'); s.textContent = w + (i < words.length - 1 ? ' ' : ''); el.appendChild(s); spans.push(s); });
    var lines = [], lastTop = null;
    spans.forEach(function (s) { var t = s.offsetTop; if (lastTop === null || Math.abs(t - lastTop) > 4) { lines.push([]); lastTop = t; } lines[lines.length - 1].push(s.textContent); });
    el.textContent = ''; el.setAttribute('aria-label', text);
    return lines.map(function (ws) { var l = document.createElement('span'); l.className = 'ln'; l.setAttribute('aria-hidden', 'true'); var i = document.createElement('span'); i.className = 'li'; i.textContent = ws.join('').trim(); l.appendChild(i); el.appendChild(l); return i; });
  }
  function statParts(c) {
    var v = c.stat[0]; if (lang === 'ru' || lang === 'uk') v = v.replace(/ h$/, ' ч');
    var m = /^(\D*)(\d+)(.*)$/.exec(v);
    return m ? { pre: m[1], n: +m[2], suf: m[3], raw: v } : { raw: v };
  }
  function fillCopy(i) {
    var c = D.chapters[i], t = c[lang], sp = statParts(c);
    cNum.textContent = c.n; cK.textContent = t.k;
    var chars = splitChars(cH, t.h), lines = splitLines(cP, t.p);
    cSv.textContent = sp.raw; cSl.textContent = c.stat[1][lang];
    shown = i;
    return { chars: chars, lines: lines, sp: sp };
  }
  function swapCopy(i, instant) {
    if (copyTl) copyTl.kill();
    if (instant || !HAS_GSAP) { fillCopy(i); return; }
    var wait = shown < 0 ? 0 : .42;
    copyTl = gsap.timeline();
    if (shown >= 0) {
      copyTl.to(qsa('.c', cH).concat(qsa('.li', cP)), { yPercent: -120, opacity: 0, duration: .4, ease: 'power2.in', stagger: { amount: .12 } }, 0)
        .to([cNum, cK, cSt], { opacity: 0, duration: .3 }, 0);
    }
    copyTl.add(function () {
      var f = fillCopy(i);
      gsap.set(f.chars, { yPercent: 125, rotate: 7 }); gsap.set(f.lines, { yPercent: 115 });
      gsap.set([cK, cSt], { opacity: 1 }); gsap.set(cNum, { opacity: 1 });
      cK.style.setProperty('--kl', 0); cSt.style.setProperty('--sl', 0);
      var numTxt = cNum.textContent; cNum.innerHTML = '<span class="c" style="display:inline-block">' + numTxt + '</span>';
      var tl = gsap.timeline();
      tl.fromTo(qs('.c', cNum), { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: 'expo.out' }, 0)
        .fromTo(cK, { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: .8, ease: 'power3.out' }, .05)
        .to(cK, { '--kl': 1, duration: .9, ease: 'power3.inOut' }, .05)
        .to(f.chars, { yPercent: 0, rotate: 0, duration: 1, ease: 'expo.out', stagger: { amount: Math.min(.55, f.chars.length * .018) } }, .15)
        .to(f.lines, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: .09 }, .4)
        .fromTo(cSt, { opacity: 0 }, { opacity: 1, duration: .6 }, .75)
        .to(cSt, { '--sl': 1, duration: 1, ease: 'power3.inOut' }, .75);
      if (f.sp.n != null) {
        var o = { v: 0 }; cSv.textContent = f.sp.pre + '0' + f.sp.suf;
        tl.to(o, { v: f.sp.n, duration: 1.6, ease: 'power2.out', onUpdate: function () { cSv.textContent = f.sp.pre + Math.round(o.v) + f.sp.suf; } }, .8);
      }
    }, wait);
  }

  /* ---------- карточка горячей точки ---------- */
  var hsc = qs('#hsc'), hln = qs('#hln'), curBtn = null;
  function openCard(ci, k, btn) {
    var h = D.chapters[ci].hs[k], u = UI[lang];
    if (curBtn === btn) { closeCard(); return; }
    if (curBtn) curBtn.classList.remove('act');
    curBtn = btn; btn.classList.add('act'); curCard = { ci: ci, k: k };
    qs('#hk').textContent = u.hs_open + ' · ' + (k + 1) + '/' + D.chapters[ci].hs.length;
    qs('#hh').textContent = h.t[lang]; qs('#hpp').textContent = h.d[lang];
    qs('#hsx').setAttribute('aria-label', u.hs_close);
    hsc.classList.add('on'); film.classList.add('hsopen');
    if (wide && W < 1250) copyEl.style.opacity = .12; else if (!wide) copyEl.style.opacity = 0;
    positionCard();
    if (HAS_GSAP && !RM) {
      gsap.killTweensOf(hsc);
      gsap.fromTo(hsc, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .7, ease: 'expo.out' });
      gsap.fromTo(qsa('#hk,#hh,#hpp'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .07, delay: .12, ease: 'power3.out' });
      gsap.fromTo(hln, { scaleX: 0 }, { scaleX: 1, duration: .6, ease: 'power3.out' });
    } else hsc.style.clipPath = 'none';
  }
  function positionCard() {
    if (!curBtn) return;
    if (!wide) { hln.style.display = 'none'; hsc.style.left = ''; hsc.style.top = ''; return; }
    var fr = film.getBoundingClientRect(), b = curBtn.getBoundingClientRect();
    var px = b.left + b.width / 2 - fr.left, py = b.top + b.height / 2 - fr.top;
    var cw = hsc.offsetWidth, ch = hsc.offsetHeight, gap = 54;
    var left = px > W * .5 ? px - gap - cw : px + gap;
    if (left < 8) left = px + gap; if (left + cw > W - 70) left = px - gap - cw;
    var top = clamp(py - ch / 2, 76, H - ch - 24);
    hsc.style.left = left + 'px'; hsc.style.top = top + 'px';
    var ex = left > px ? left : left + cw, ey = clamp(py, top + 20, top + ch - 20);
    var x0 = px + (left > px ? 9 : -9), dx = ex - x0, dy = ey - py, len = Math.hypot(dx, dy);
    hln.style.display = 'block'; hln.style.left = x0 + 'px'; hln.style.top = py + 'px'; hln.style.width = len + 'px';
    hln.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
  }
  function closeCard() {
    if (!curBtn && !curCard) return;
    if (curBtn) curBtn.classList.remove('act');
    curBtn = null; curCard = null;
    hsc.classList.remove('on'); hln.style.display = 'none'; film.classList.remove('hsopen');
    hsc.style.clipPath = 'inset(0 0 100% 0)'; copyEl.style.opacity = '';
  }

  /* ---------- рейка ---------- */
  var railBtns = [];
  function buildRail() {
    var rail = qs('#rail');
    D.chapters.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.innerHTML = '<span class="lb"></span><span class="d"></span>';
      b.addEventListener('click', function () { seek(i); });
      rail.appendChild(b); railBtns.push(b);
    });
  }

  /* ---------- прокрутка ---------- */
  function seek(i) {
    i = clamp(i, 0, LAST);
    if (!filmST) { goTo(i); return; }
    var y = filmST.start + ((i + .5) / N) * (filmST.end - filmST.start);
    if (i === cur && Math.abs((lenis ? lenis.scroll : scrollY) - y) < 40) return;
    locked = true; goTo(i);
    if (lenis) lenis.scrollTo(y, { duration: Math.abs(i - cur) > 1 ? 1.6 : 1.2, lock: true, onComplete: function () { locked = false; } });
    else { window.scrollTo(0, y); setTimeout(function () { locked = false; }, 80); }
  }
  function onProg(p) {
    prog = p;
    if (locked) return;
    var g = p * N, idx = cur;
    if (g >= cur + 1.03) idx = clamp(Math.floor(g - .03), 0, LAST);
    else if (g < cur - .03) idx = clamp(Math.floor(g + .03), 0, LAST);
    if (idx !== cur) goTo(idx);
  }
  function initScroll() {
    if (!HAS_GSAP) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (!RM && window.Lenis) {
      lenis = new Lenis({ lerp: .09, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    filmST = ScrollTrigger.create({
      trigger: film, start: 'top top', end: function () { return '+=' + Math.round(N * (wide ? .9 : .8) * innerHeight); },
      pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: function (s) { onProg(s.progress); }
    });
    initProcess();
  }

  /* ---------- процесс ---------- */
  var psPanels = [];
  function buildProcess() {
    var pt = qs('#pt'), pl = qs('#pl2');
    D.process.forEach(function (s, i) {
      var d = document.createElement('div'); d.className = 'ps';
      d.innerHTML = '<div class="ph" data-lens><img alt="" loading="lazy" decoding="async"></div><div class="tx"><div class="no tn">0' + (i + 1) + '</div><h3></h3><p></p></div>';
      var img = qs('img', d), p = P[s.ph];
      setPhoto(img, s.ph, '(max-width:700px) 80vw, 460px', !MOBILE);
      img.style.objectPosition = '50% ' + (p[4] * 100) + '%';
      img.dataset.fx = .5; img.dataset.fy = p[4];
      pt.appendChild(d); psPanels.push(d);
      var tick = document.createElement('i'); tick.style.left = ((i + 1) / D.process.length * 100) + '%'; pl.appendChild(tick);
    });
  }
  function initProcess() {
    if (RM) return;
    var pt = qs('#pt'), sec = qs('#proceso'), pf = qs('#pf');
    function dist() { return Math.max(0, pt.scrollWidth - sec.clientWidth + 10); }
    procST = ScrollTrigger.create({
      trigger: sec, start: 'top top', end: function () { return '+=' + (dist() * 1.05); }, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: function (s) { gsap.set(pt, { x: -dist() * s.progress }); pf.style.transform = 'scaleX(' + s.progress.toFixed(4) + ')'; }
    });
  }
  function procParallax() {
    if (RM || !procST) return;
    var sec = qs('#proceso'), r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    psPanels.forEach(function (d) {
      var b = d.getBoundingClientRect(), c = (b.left + b.width / 2) - innerWidth / 2;
      qs('img', d).style.transform = 'translate3d(' + clamp(-c * .06, -50, 50).toFixed(1) + 'px,0,0)';
    });
  }

  /* ---------- пылинки в луче света ---------- */
  var dustCv = qs('#dust'), dustCx = dustCv && dustCv.getContext && dustCv.getContext('2d'), dust = [], dustW = 0, dustH = 0, dustT = 0;
  function initDust() {
    if (!dustCx || RM) return;
    var count = MOBILE ? 36 : 90;
    for (var i = 0; i < count; i++) dust.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, ph: Math.random() * 6.28, v: .004 + Math.random() * .012 });
  }
  function sizeDust() {
    if (!dustCx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    dustW = film.clientWidth; dustH = film.clientHeight;
    dustCv.width = Math.round(dustW * dpr); dustCv.height = Math.round(dustH * dpr);
    dustCx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawDust(now) {
    if (!dustCx || RM || !dust.length) return;
    var dt = Math.min(now - dustT, 60) / 1000; dustT = now;
    dustCx.clearRect(0, 0, dustW, dustH);
    var beam = wide ? .5 : .5;
    for (var i = 0; i < dust.length; i++) {
      var d = dust[i];
      d.y -= d.v * d.z * dt * 8; d.x += Math.sin(now / 2400 + d.ph) * .00018;
      if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); }
      var inBeam = 1 - clamp(Math.abs(d.x - beam) / .32, 0, 1), a = (.16 + .5 * inBeam) * d.z;
      dustCx.globalAlpha = a; dustCx.fillStyle = '#f4dfae';
      dustCx.beginPath(); dustCx.arc(d.x * dustW - sm.x * 14 * d.z, d.y * dustH, .6 + d.z * 1.5, 0, 6.283); dustCx.fill();
    }
    dustCx.globalAlpha = 1;
  }

  /* ---------- цикл: Кен Бёрнс, параллакс, строчка, курсор/лупа ---------- */
  var pg = qs('#pg'), nav = qs('#nav'), rf = qs('#rf');
  var pX = -100, pY = -100, rX = -100, rY = -100, lensOn = false, lensEl = null, lensImg = null, lensSrc = '', cr = qs('#cr'), cd = qs('#cd'), curW = qs('#cur');
  /* свет и цветокоррекция меняются по ходу прокрутки: сепия, насыщенность, яркость, оттенок */
  var GRADE = [[.04, .9, 1.0, -6], [.16, .86, .96, 0], [.2, .9, .94, 4], [.1, .84, .96, -2], [.14, .9, .95, 2], [.1, 1.0, .92, -4], [.18, 1.05, .95, 4], [.2, .92, .96, 0]];
  var AMB = [[120, 160, 255, .13], [255, 205, 150, .11], [255, 170, 90, .13], [200, 205, 225, .09], [255, 190, 120, .11], [255, 170, 80, .15], [255, 200, 100, .17], [255, 215, 150, .13]];
  var ambEl = qs('#amb'), lastLiving = 0;
  function mixArr(a, b, t) { return a.map(function (v, k) { return v + (b[k] - v) * t; }); }
  function living(now) {
    if (RM || now - lastLiving < 40) return;
    lastLiving = now;
    var f = clamp(prog * N - .5, 0, N - 1), i0 = Math.floor(f), i1 = Math.min(N - 1, i0 + 1), t = f - i0;
    var g = mixArr(GRADE[i0], GRADE[i1], t), a = mixArr(AMB[i0], AMB[i1], t);
    film.style.setProperty('--grade', 'sepia(' + g[0].toFixed(3) + ') saturate(' + g[1].toFixed(3) + ') contrast(1.06) brightness(' + g[2].toFixed(3) + ') hue-rotate(' + g[3].toFixed(1) + 'deg)');
    var flick = (cur === 5 || cur === 6) ? 1 + .22 * Math.sin(now / 410) * Math.sin(now / 1130) : 1 + .06 * Math.sin(now / 1900);
    var bx = 50 + Math.sin(f * 1.35 + now / 5200) * 30;
    ambEl.style.background = 'radial-gradient(60% 85% at ' + bx.toFixed(1) + '% -8%,rgba(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ',' + (a[3] * flick).toFixed(3) + '),transparent 72%)';
  }
  function tick() {
    sm.x += (mx - sm.x) * .07; sm.y += (my - sm.y) * .07;
    var now = performance.now();
    var inFilm = filmST && scrollY < filmST.end + H;
    if (inFilm) {
      drawDust(now);
      living(now);
      chs.forEach(function (o, i) {
        if (!o.vis) return;
        var lp = clamp(prog * N - i, 0, 1), dir = i % 2 ? 1 : -1;
        var enter = RM ? 0 : 1 - easeOut(clamp(o.r, 0, 1));
        var drop = DROP[i] && !RM && o.r < 1;
        var s = RM ? 1 : (1.04 + .09 * lp + (drop ? (1 - easeOutBack(clamp(o.r, 0, 1))) * .1 : enter * .3));
        var bob = (o.full && !RM) ? Math.sin(now / 1700 + i * 1.3) * .45 : 0;
        var dropY = drop ? -(1 - easeOutBack(clamp(o.r, 0, 1))) * 30 : 0;
        var tx = RM ? 0 : (dir * (lp - .5) * 2.6 - sm.x * 1.4), ty = RM ? 0 : (-(lp - .5) * 1.6 - sm.y * 1.0 + bob + dropY);
        scrubVideo(o, lp);
        o.kb.style.transform = 'translate3d(' + tx.toFixed(2) + '%,' + ty.toFixed(2) + '%,0) scale(' + s.toFixed(4) + ')';
        if (!RM) {
          o.fr.style.transform = wide ? 'rotateY(' + (sm.x * 2.6).toFixed(2) + 'deg) rotateX(' + (-sm.y * 1.8).toFixed(2) + 'deg) translate3d(' + (-sm.x * 6).toFixed(1) + 'px,' + (-sm.y * 4).toFixed(1) + 'px,0)' : 'translate3d(' + (-sm.x * 5).toFixed(1) + 'px,' + (-sm.y * 4).toFixed(1) + 'px,0)';
          o.bg.style.transform = 'translate3d(' + (sm.x * -22).toFixed(1) + 'px,' + (sm.y * -14).toFixed(1) + 'px,0) scale(' + (1.08 + enter * .14).toFixed(3) + ')';
        }
        var st = Math.max(o.intro * .2, clamp((lp - .02) / .9, 0, 1));
        if (RM) st = 1;
        o.stitch += (st - o.stitch) * .12;
        var dl = o.len * (1 - o.stitch);
        o.mp.style.strokeDashoffset = dl.toFixed(1);
        try { var pt = o.mp.getPointAtLength(o.len * o.stitch); o.sn.setAttribute('cx', pt.x.toFixed(1)); o.sn.setAttribute('cy', pt.y.toFixed(1)); o.sn.style.opacity = (o.stitch > .995 || o.stitch < .01) ? 0 : 1; } catch (e) {}
      });
      if (!RM) copyEl.style.transform = 'translate3d(' + (-sm.x * 5).toFixed(1) + 'px,' + (-sm.y * 3).toFixed(1) + 'px,0)';
      rf.style.transform = 'scaleY(' + clamp((prog * N - .5) / (N - 1), 0, 1).toFixed(4) + ')';
    }
    var sy = window.scrollY, mh = document.documentElement.scrollHeight - innerHeight;
    pg.style.transform = 'scaleX(' + (mh > 0 ? clamp(sy / mh, 0, 1) : 0).toFixed(4) + ')';
    nav.classList.toggle('sc', sy > 40);
    procParallax();
    /* курсор */
    if (FINE) {
      rX += (pX - rX) * .2; rY += (pY - rY) * .2;
      cd.style.transform = 'translate3d(' + pX + 'px,' + pY + 'px,0)';
      cr.style.transform = 'translate3d(' + (lensOn ? pX : rX).toFixed(1) + 'px,' + (lensOn ? pY : rY).toFixed(1) + 'px,0)';
      if (lensOn && lensImg) updateLens();
    }
  }
  function updateLens() {
    var r = lensImg.getBoundingClientRect(); if (!r.width) return;
    var ar = +lensImg.dataset.ar, ox = +(lensImg.dataset.fx || .5), oy = +(lensImg.dataset.fy || .5);
    var iw, ih; if (r.width / r.height > ar) { iw = r.width; ih = r.width / ar; } else { ih = r.height; iw = r.height * ar; }
    var ix = r.left + (r.width - iw) * ox, iy = r.top + (r.height - ih) * oy, Z = 2.5, L = 176;
    var u = (pX - ix) / iw, v = (pY - iy) / ih;
    cr.style.backgroundSize = (iw * Z).toFixed(0) + 'px ' + (ih * Z).toFixed(0) + 'px';
    cr.style.backgroundPosition = (L / 2 - u * iw * Z).toFixed(1) + 'px ' + (L / 2 - v * ih * Z).toFixed(1) + 'px';
  }
  function setLens(el) {
    var img = el ? qs('img', el) : null;
    if (img && !(img.complete && img.naturalWidth)) img = null;
    if (img && el.closest('.ch') && !el.closest('.ch.on')) img = null;
    if (img === lensImg && !!img === lensOn) return;
    lensImg = img; lensOn = !!img;
    if (lensOn) {
      var src = img.dataset.hi || img.currentSrc;
      if (src !== lensSrc) { lensSrc = src; cr.style.backgroundImage = 'url(' + src + ')'; }
      cr.style.filter = 'sepia(.16) saturate(.86) contrast(1.06) brightness(.94)';
      cr.classList.add('ls'); cr.classList.remove('lk'); cd.style.opacity = 0;
    } else { cr.classList.remove('ls'); cr.style.backgroundSize = '0 0'; cr.style.filter = ''; cd.style.opacity = ''; }
  }
  function initCursor() {
    if (!FINE) return;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      pX = e.clientX; pY = e.clientY; html.classList.add('cm');
      mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2;
      var t = e.target;
      if (!t || !t.closest) return;
      var field = t.closest('input,textarea,select');
      cr.classList.toggle('tx', !!field);
      var ui = t.closest('a,button,.hp,.hsc,.rail,#lbx,label');
      var lensHost = (!ui || ui.closest('[data-lens]')) && !t.closest('.hp,.hsc,.rail') ? t.closest('[data-lens]') : null;
      if (lensHost) { setLens(lensHost); if (!lensOn) cr.classList.toggle('lk', !!ui); }
      else { setLens(null); cr.classList.toggle('lk', !!ui); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { html.classList.remove('cm'); setLens(null); });
    document.addEventListener('mouseenter', function () { html.classList.add('cm'); });
  }
  /* магнитные кнопки */
  function initMagnet() {
    if (!FINE || !HAS_GSAP) return;
    qsa('.mag').forEach(function (el) {
      var qx = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3' }), qy = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3' });
      window.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), rad = Math.max(r.width, r.height) * .8 + 20;
        if (d < rad) { qx(dx * .3); qy(dy * .3); } else { qx(0); qy(0); }
      }, { passive: true });
    });
  }
  /* свайп, клавиши, гироскоп */
  function initInput() {
    var sx = 0, sy = 0, st = 0;
    film.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
    film.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 700) seek(cur + (dx < 0 ? 1 : -1));
      askGyro();
    }, { passive: true });
    window.addEventListener('keydown', function (e) {
      var tg = (e.target && e.target.tagName) || '';
      if (e.key === 'Escape') { closeCard(); closeLb(); return; }
      if (/INPUT|TEXTAREA|SELECT/.test(tg) || qs('#lb.on')) return;
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && filmST && scrollY > filmST.start - H * .4 && scrollY < filmST.end + H * .2) {
        seek(cur + (e.key === 'ArrowRight' ? 1 : -1));
        if (scrollY < filmST.start || scrollY > filmST.end) e.preventDefault();
      }
    });
    window.addEventListener('pointerdown', function () { askGyro(); }, { once: true });
  }
  var gyro = false;
  function askGyro() {
    if (gyro || FINE || RM || !window.DeviceOrientationEvent) return;
    gyro = true;
    var go = function () { window.addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; mx = clamp(e.gamma / 25, -1, 1); my = clamp(((e.beta || 50) - 50) / 25, -1, 1); }, { passive: true }); };
    if (typeof DeviceOrientationEvent.requestPermission === 'function') { DeviceOrientationEvent.requestPermission().then(function (s) { if (s === 'granted') go(); }).catch(function () {}); }
    else go();
  }

  /* ---------- услуги, галерея, лайтбокс ---------- */
  function buildSections() {
    var sel = qs('#f-svc');
    D.services.forEach(function (s) { var o = document.createElement('option'); o.value = s.id; sel.appendChild(o); });
    var sv = qs('#svc');
    D.services.forEach(function (s) {
      var a = document.createElement('article'); a.className = 'card rv' + (s.feat ? ' feat' : '');
      a.innerHTML = '<h3></h3><p></p><div class="pr"><b class="tn"></b><span></span></div>'; sv.appendChild(a);
      a.addEventListener('pointermove', function (e) { var r = a.getBoundingClientRect(); a.style.setProperty('--mx', (e.clientX - r.left) + 'px'); a.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });
    var g = qs('#gal');
    D.gallery.forEach(function (it, i) {
      var f = document.createElement('figure'); f.className = 'gt t' + (i + 1); f.setAttribute('data-lens', '');
      f.style.gridColumn = it.c.replace('/', ' / '); f.style.gridRow = it.r.replace('/', ' / ');
      var im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
      var p = P[it.ph]; setPhoto(im, it.ph, '(max-width:700px) 50vw, 40vw', !MOBILE);
      im.width = Math.round(p[0] / 2); im.height = Math.round(p[1] / 2);
      im.style.objectPosition = (p[3] * 100) + '% ' + (p[4] * 100) + '%'; im.dataset.fx = p[3]; im.dataset.fy = p[4];
      var cp = document.createElement('figcaption'), bt = document.createElement('button'); bt.type = 'button';
      f.appendChild(im); f.appendChild(cp); f.appendChild(bt);
      bt.addEventListener('click', function () { openLb(i, bt); });
      g.appendChild(f);
    });
    var bi = qs('.bph img'), bp = P['shirt-hangers']; setPhoto(bi, 'shirt-hangers', '300px', false);
    bi.style.objectPosition = (bp[3] * 100) + '% ' + (bp[4] * 100) + '%'; bi.dataset.fx = bp[3]; bi.dataset.fy = bp[4];
    var d = qs('#f-date'), t = new Date(); d.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  }
  var lbFrom = null, lbI = qs('#lbi');
  function openLb(i, from) {
    var it = D.gallery[i], p = P[it.ph]; lbFrom = from;
    lbI.src = hiSrc(it.ph); lbI.dataset.hi = hiSrc(it.ph); lbI.dataset.ar = (p[0] / p[1]).toFixed(4); lbI.dataset.fx = .5; lbI.dataset.fy = .5; lbI.alt = it[lang];
    qs('#lbc').textContent = it[lang] + ' · AI render';
    qs('#lb').classList.add('on'); qs('#lbx').focus(); setLens(null);
    if (lenis) lenis.stop();
    if (HAS_GSAP && !RM) gsap.fromTo('#lb figure', { clipPath: 'inset(0 0 100% 0)', scale: 1.04 }, { clipPath: 'inset(0 0 0% 0)', scale: 1, duration: .9, ease: 'expo.out' });
  }
  function closeLb() {
    var lb = qs('#lb'); if (!lb.classList.contains('on')) return;
    lb.classList.remove('on'); setLens(null); if (lenis) lenis.start(); if (lbFrom) lbFrom.focus();
  }

  /* ---------- язык ---------- */
  function applyLang(l) {
    lang = UI[l] ? l : 'en';
    try { localStorage.setItem('sv_lang', lang); } catch (e) {}
    var u = UI[lang];
    html.lang = lang;
    qsa('[data-i]').forEach(function (el) { var k = el.getAttribute('data-i'); if (u[k] != null) el.textContent = k === 'hint' ? (FINE ? u.hint_d : u.hint_m) : u[k]; });
    if (!FINE) qsa('[data-i=gal_p]').forEach(function (el) { el.textContent = u.gal_pm; });
    document.title = u.title;
    var md = qs('meta[name=description]'); if (md) md.content = u.desc;
    var ot = qs('meta[property="og:title"]'); if (ot) ot.content = u.title;
    qsa('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
    qs('.lang').setAttribute('aria-label', u.aria_lang);
    qs('#burger').setAttribute('aria-label', u.aria_menu);
    qs('#rail').setAttribute('aria-label', u.aria_ch);
    railBtns.forEach(function (b, i) { var t = D.chapters[i][lang].k; b.firstChild.textContent = t; b.setAttribute('aria-label', (i + 1) + '/' + N + ' · ' + t); });
    chs.forEach(function (o, i) {
      var c = D.chapters[i]; o.img.alt = c[lang].k + ' — ' + c[lang].h;
      o.cap.textContent = u.fig + ' ' + c.n + ' · AI render';
      o.hp.forEach(function (b, k) { b.setAttribute('aria-label', c.hs[k].t[lang]); });
    });
    qsa('#proceso .ps').forEach(function (d, i) { var t = D.process[i][lang]; qs('h3', d).textContent = t.t; qs('p', d).textContent = t.d; qs('img', d).alt = t.t; });
    qsa('#gal .gt').forEach(function (f, i) { var t = D.gallery[i][lang]; qs('figcaption', f).textContent = t; qs('img', f).alt = t; qs('button', f).setAttribute('aria-label', t); });
    qs('#lbx').setAttribute('aria-label', u.hs_close); qs('#lb').setAttribute('aria-label', u.gal_k);
    qs('.bph img').alt = '';
    if (started) { swapCopyStatic(); }
    var nf = new Intl.NumberFormat(LOC[lang], { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    qsa('#svc .card').forEach(function (a, i) {
      var s = D.services[i], t = s[lang];
      qs('h3', a).textContent = t.t; qs('p', a).textContent = t.d;
      qs('b', a).textContent = u.from + ' ' + nf.format(s.price);
      qs('.pr span', a).textContent = '≈ ' + s.weeks + ' ' + u.wk;
    });
    qsa('#f-svc option').forEach(function (o, i) { o.textContent = D.services[i][lang].t; });
    var ok = qs('#ok'); if (!ok.hidden) qs('#ok-p').textContent = u.ok_p.replace('{n}', qs('#f-name').value.trim());
    ['name', 'contact'].forEach(function (k) { var e = qs('#e-' + k); if (e.textContent) e.textContent = u['e_' + k]; });
    if (curCard) { var h = D.chapters[curCard.ci].hs[curCard.k]; qs('#hh').textContent = h.t[lang]; qs('#hpp').textContent = h.d[lang]; qs('#hk').textContent = u.hs_open + ' · ' + (curCard.k + 1) + '/' + D.chapters[curCard.ci].hs.length; }
    if (HAS_GSAP && window.ScrollTrigger) ScrollTrigger.refresh();
  }
  function swapCopyStatic() {
    if (copyTl) copyTl.kill();
    var f = fillCopy(cur);
    if (HAS_GSAP) gsap.set(qsa('.c', cH).concat(qsa('.li', cP)), { clearProps: 'all' });
    qs('#c-num').textContent = D.chapters[cur].n;
    qs('#live').textContent = D.chapters[cur][lang].k + ' — ' + D.chapters[cur][lang].h;
  }

  /* ---------- форма ---------- */
  function initForm() {
    var form = qs('#form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var u = UI[lang], name = qs('#f-name'), ct = qs('#f-contact'), ok = true;
      var v = ct.value.trim(), digits = v.replace(/[^\d]/g, '');
      var mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), telOk = /^[+\d][\d\s().-]{6,}$/.test(v) && digits.length >= 7;
      [[name, name.value.trim().length >= 2, 'name'], [ct, mailOk || telOk, 'contact']].forEach(function (x) {
        x[0].setAttribute('aria-invalid', String(!x[1])); qs('#e-' + x[2]).textContent = x[1] ? '' : u['e_' + x[2]]; if (!x[1]) ok = false;
      });
      if (!ok) { (name.getAttribute('aria-invalid') === 'true' ? name : ct).focus(); return; }
      var box = qs('#ok'); qs('#ok-p').textContent = u.ok_p.replace('{n}', name.value.trim()); box.hidden = false; box.focus({ preventScroll: true });
      if (HAS_GSAP && !RM) gsap.fromTo(box, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .9, ease: 'expo.out' });
    });
    ['f-name', 'f-contact'].forEach(function (id) { qs('#' + id).addEventListener('input', function () { this.setAttribute('aria-invalid', 'false'); qs('#e-' + id.slice(2)).textContent = ''; }); });
  }

  /* ---------- reveal на скролле ---------- */
  function initReveal() {
    var els = qsa('.rv'), gts = qsa('.gt');
    if (!('IntersectionObserver' in window) || RM) { els.forEach(function (e) { e.classList.add('in'); }); gts.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { var d = (+x.target.dataset.d || 0); setTimeout(function () { x.target.classList.add('in'); }, d); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(function (e, i) { e.dataset.d = (i % 3) * 90; io.observe(e); });
    var galIo = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; galIo.disconnect();
      gts.forEach(function (e, i) { setTimeout(function () { e.classList.add('in'); }, i * 110); });
    }, { rootMargin: '0px 0px -12% 0px', threshold: .02 });
    galIo.observe(qs('#gal'));
  }

  /* ---------- меню, ссылки ---------- */
  function initNav() {
    var burger = qs('#burger'), menu = qs('#menu');
    function tog(on) { burger.setAttribute('aria-expanded', String(on)); menu.classList.toggle('on', on); menu.setAttribute('aria-hidden', String(!on)); if (lenis) { on ? lenis.stop() : lenis.start(); } }
    burger.addEventListener('click', function () { tog(burger.getAttribute('aria-expanded') !== 'true'); });
    qsa('.lang button').forEach(function (b) { b.addEventListener('click', function () { applyLang(b.dataset.l); }); });
    qsa('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var t = qs(id); if (!t) return; e.preventDefault(); tog(false);
        var y = id === '#film' ? 0 : t.getBoundingClientRect().top + scrollY;
        if (id === '#proceso' && procST) y = procST.start;
        if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else window.scrollTo(0, y);
      });
    });
    qs('#lbx').addEventListener('click', closeLb);
    qs('#lb').addEventListener('click', function (e) { if (e.target.id === 'lb') closeLb(); });
    qs('#hsx').addEventListener('click', closeCard);
  }

  /* ---------- старт ---------- */
  var resizeT = 0;
  function begin() {
    started = true;
    var pre = qs('#pre');
    html.classList.remove('ld');
    goTo(0, true);
    if (HAS_GSAP && !RM) {
      gsap.fromTo(pre, { clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'power3.inOut', onComplete: function () { pre.classList.add('gone'); } });
    } else pre.classList.add('gone');
    if (!HAS_GSAP) { chs[0].r = 1; applyR(chs[0]); updVis(); }
  }
  function init() {
    html.classList.add('ld');
    buildChapters(); buildRail(); buildProcess(); buildSections();
    applyLang(lang);
    layout(); initDust(); sizeDust(); loadVidManifest();
    ensureImg(0);
    initNav(); initForm(); initReveal(); initCursor(); initInput(); initScroll(); initMagnet();
    if (HAS_GSAP) gsap.ticker.add(tick); else (function f() { tick(); requestAnimationFrame(f); })();
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { layout(); sizeDust(); if (started) swapCopyStatic(); if (HAS_GSAP && window.ScrollTrigger) ScrollTrigger.refresh(); }, 180);
    });
    var img0 = chs[0].img, ready = false;
    function go() { if (ready) return; ready = true; layout(); begin(); }
    var fontsP = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    var imgP = new Promise(function (res) { if (img0.complete && img0.naturalWidth) res(); else { img0.addEventListener('load', res); img0.addEventListener('error', res); } });
    Promise.all([fontsP, imgP]).then(function () { setTimeout(go, RM ? 0 : 500); });
    setTimeout(go, 3800);
    /* ленивая подгрузка остальных кадров */
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 1200); };
    idle(function () { for (var i = 1; i < N; i++) (function (i) { setTimeout(function () { ensureImg(i); }, i * 400); })(i); });
    window.SARTOR = { go: function (i) { seek(i); }, get index() { return cur; }, get progress() { return prog; } };
  }
  init();
})();
