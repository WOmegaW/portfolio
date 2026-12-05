/* Vado Rods — логика сайта. Концепт, компания вымышлена.
   Части: 1) тексты ES/RU/EN  2) интерфейс (каталог, подбор, форма, меню)  3) кинопролёт (GSAP + Three.js) */
(function () {
  'use strict';
  var D = window.RODS_DATA, html = document.documentElement;
  var qs = function (s, r) { return (r || document).querySelector(s); };
  var qsa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var RM = mq('(prefers-reduced-motion: reduce)');
  var PARAMS = location.search;
  var LANGS = ['es', 'ru', 'en'];
  var lang = 'es';
  try { var sv = localStorage.getItem('vado-lang'); if (sv && LANGS.indexOf(sv) > -1) lang = sv; } catch (e) {}
  if (RM) html.classList.add('rm');
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var sstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- 1. тексты ---------- */
  var T = {
    es: {
      skip: 'Saltar al catálogo', n_cat: 'Catálogo', n_tech: 'Tecnología', n_pick: 'Elige tu caña', n_ord: 'Pedido', mf: 'Concepto · empresa ficticia',
      hud1: 'Río Ésera · 42,6° N', hud2: 'Cámara lenta ×0,1', af: 'AF · 0,8 m', brand2: 'Cañas de carbono · Pirineos', scr: 'Desliza',
      cat_k: '01 — Catálogo', cat_h: 'Seis cañas, <em>un río</em>', cat_p: 'Carbono 40T, montaje a mano. Elige por pez y toca la ficha para ver los datos.',
      tech_k: '02 — Tecnología', tech_h: 'Macro: <em>lo que no se ve</em>', tech_p: 'Cuatro detalles que deciden si la caña desaparece en tu mano.',
      pick_k: '03 — Elige tu caña', pick_h: 'Tres respuestas, <em>una caña</em>', pick_p: 'El resultado cambia al instante, sin enviar nada.',
      q_fish: '¿Qué pez?', q_water: '¿Dónde pescas?', q_bud: 'Presupuesto',
      ord_k: '04 — Pedido', ord_h: 'Tu caña, <em>en tres semanas</em>', ord_p: 'Déjanos tus datos y el taller te escribe con plazos y medidas. No es una compra: es un concepto.',
      ord_l1: 'Envío gratis a la península', ord_l2: '30 días para devolverla', ord_l3: 'Garantía de por vida en el tubo',
      f_n: 'Nombre', f_e: 'Correo', f_m: 'Modelo', f_q: 'Cantidad', f_t: 'Mensaje (opcional)', f_c: 'Acepto que este formulario es una demostración y no se envía a nadie.', f_s: 'Reservar mi caña',
      ft_a: 'Taller', ft_ap: 'Benasque, Huesca (ficticio). Lunes a viernes, 9–17 h. No hay tienda real: este sitio es una demostración de diseño.', ft_b: 'Créditos', ft_bp: 'Fotos:',
      a_home: 'Vado Rods, inicio', a_nav: 'Principal', a_langg: 'Idioma', a_menu: 'Menú', a_flight: 'Vuelo de cámara por el río', a_frames: 'Fotogramas', a_fltg: 'Filtro por pez', a_form: 'Pedido',
      all: 'Todos', fish: { trout: 'Trucha', barbel: 'Barbo', pike: 'Lucio', bass: 'Black-bass' }, water: { river: 'Río', lake: 'Lago / embalse' },
      models: function (n) { return n + (n === 1 ? ' modelo' : ' modelos'); },
      lbl_len: 'Longitud', lbl_cls: 'Clase', lbl_w: 'Peso', lbl_sec: 'Tramos', unit_w: ' g', for_: 'Para', ask: 'Pedir esta caña', open: 'Ver ficha', frame: 'Fotograma',
      best: 'Mejor para ti', match: 'Afinidad', alt: 'También:', none: 'Sube un poco el presupuesto: no hay caña por debajo de 320 €.',
      why_f: 'Pensada para ', why_w: ', cómoda en ', why_b: '; entra en tu presupuesto.', why_o: '; queda ', why_o2: ' € por encima.',
      e_n: 'Escribe tu nombre (mín. 2 letras).', e_e: 'Revisa el correo: falta @ o dominio.', e_m: 'Elige un modelo.', e_q: 'Entre 1 y 5.', e_c: 'Marca la casilla para continuar.',
      ok_h: 'Gracias, ', ok_p: function (m, q, no) { return 'Reserva simulada n.º ' + no + ': ' + q + ' × ' + m + '. En un sitio real recibirías un correo; aquí no se ha enviado nada.'; }
    },
    ru: {
      skip: 'К каталогу', n_cat: 'Каталог', n_tech: 'Технология', n_pick: 'Подбор', n_ord: 'Заказ', mf: 'Концепт · компания вымышлена',
      hud1: 'Река Эсера · 42,6° с. ш.', hud2: 'Замедление ×0,1', af: 'AF · 0,8 м', brand2: 'Карбоновые удилища · Пиренеи', scr: 'Листайте',
      cat_k: '01 — Каталог', cat_h: 'Шесть удилищ, <em>одна река</em>', cat_p: 'Карбон 40T, ручная сборка. Выберите по рыбе и коснитесь карточки — откроются данные.',
      tech_k: '02 — Технология', tech_h: 'Макро: <em>то, чего не видно</em>', tech_p: 'Четыре детали решают, растворится ли удилище в вашей руке.',
      pick_k: '03 — Подбор удилища', pick_h: 'Три ответа, <em>одно удилище</em>', pick_p: 'Результат меняется сразу, ничего никуда не отправляется.',
      q_fish: 'Какая рыба?', q_water: 'Где ловите?', q_bud: 'Бюджет',
      ord_k: '04 — Заказ', ord_h: 'Ваше удилище — <em>через три недели</em>', ord_p: 'Оставьте данные, и мастерская напишет со сроками и размерами. Это не покупка, а концепт.',
      ord_l1: 'Бесплатная доставка по полуострову', ord_l2: '30 дней на возврат', ord_l3: 'Пожизненная гарантия на бланк',
      f_n: 'Имя', f_e: 'Почта', f_m: 'Модель', f_q: 'Количество', f_t: 'Сообщение (необязательно)', f_c: 'Согласен(на): форма — демонстрация, она никому не отправляется.', f_s: 'Забронировать удилище',
      ft_a: 'Мастерская', ft_ap: 'Бенаске, Уэска (вымышлено). Пн–пт, 9–17. Настоящего магазина нет: сайт — демонстрация дизайна.', ft_b: 'Авторы', ft_bp: 'Фото:',
      a_home: 'Vado Rods, на главную', a_nav: 'Основное меню', a_langg: 'Язык', a_menu: 'Меню', a_flight: 'Пролёт камеры над рекой', a_frames: 'Кадры', a_fltg: 'Фильтр по рыбе', a_form: 'Заказ',
      all: 'Все', fish: { trout: 'Форель', barbel: 'Усач', pike: 'Щука', bass: 'Чёрный окунь' }, water: { river: 'Река', lake: 'Озеро / водохранилище' },
      models: function (n) { return n + (n === 1 ? ' модель' : (n < 5 ? ' модели' : ' моделей')); },
      lbl_len: 'Длина', lbl_cls: 'Класс', lbl_w: 'Вес', lbl_sec: 'Колен', unit_w: ' г', for_: 'Для', ask: 'Заказать', open: 'Данные', frame: 'Кадр',
      best: 'Лучший выбор', match: 'Совпадение', alt: 'Ещё:', none: 'Поднимите бюджет: удилищ дешевле 320 € нет.',
      why_f: 'Создано для: ', why_w: '; удобно на воде: ', why_b: '; укладывается в бюджет.', why_o: '; дороже бюджета на ', why_o2: ' €.',
      e_n: 'Введите имя (минимум 2 буквы).', e_e: 'Проверьте почту: нет @ или домена.', e_m: 'Выберите модель.', e_q: 'От 1 до 5.', e_c: 'Поставьте галочку, чтобы продолжить.',
      ok_h: 'Спасибо, ', ok_p: function (m, q, no) { return 'Условная бронь № ' + no + ': ' + q + ' × ' + m + '. На настоящем сайте пришло бы письмо; здесь ничего не отправлено.'; }
    },
    en: {
      skip: 'Skip to catalogue', n_cat: 'Catalogue', n_tech: 'Technology', n_pick: 'Find your rod', n_ord: 'Order', mf: 'Concept · fictional company',
      hud1: 'Río Ésera · 42.6° N', hud2: 'Slow motion ×0.1', af: 'AF · 0.8 m', brand2: 'Carbon rods · Pyrenees', scr: 'Scroll',
      cat_k: '01 — Catalogue', cat_h: 'Six rods, <em>one river</em>', cat_p: 'Carbon 40T, assembled by hand. Filter by fish and tap a card for the specs.',
      tech_k: '02 — Technology', tech_h: 'Macro: <em>what you cannot see</em>', tech_p: 'Four details that decide whether the rod disappears in your hand.',
      pick_k: '03 — Find your rod', pick_h: 'Three answers, <em>one rod</em>', pick_p: 'The result updates instantly. Nothing is sent anywhere.',
      q_fish: 'Which fish?', q_water: 'Where do you fish?', q_bud: 'Budget',
      ord_k: '04 — Order', ord_h: 'Your rod, <em>in three weeks</em>', ord_p: 'Leave your details and the workshop will write back with lead times and sizes. Not a purchase: a concept.',
      ord_l1: 'Free shipping across the peninsula', ord_l2: '30 days to return it', ord_l3: 'Lifetime warranty on the blank',
      f_n: 'Name', f_e: 'Email', f_m: 'Model', f_q: 'Quantity', f_t: 'Message (optional)', f_c: 'I understand this form is a demo and is not sent to anyone.', f_s: 'Reserve my rod',
      ft_a: 'Workshop', ft_ap: 'Benasque, Huesca (fictional). Mon–Fri, 9–17. There is no real shop: this site is a design demo.', ft_b: 'Credits', ft_bp: 'Photos:',
      a_home: 'Vado Rods, home', a_nav: 'Main', a_langg: 'Language', a_menu: 'Menu', a_flight: 'Camera flight over the river', a_frames: 'Frames', a_fltg: 'Filter by fish', a_form: 'Order',
      all: 'All', fish: { trout: 'Trout', barbel: 'Barbel', pike: 'Pike', bass: 'Black bass' }, water: { river: 'River', lake: 'Lake / reservoir' },
      models: function (n) { return n + (n === 1 ? ' model' : ' models'); },
      lbl_len: 'Length', lbl_cls: 'Class', lbl_w: 'Weight', lbl_sec: 'Pieces', unit_w: ' g', for_: 'For', ask: 'Order this rod', open: 'Specs', frame: 'Frame',
      best: 'Best for you', match: 'Match', alt: 'Also:', none: 'Raise the budget a little: no rod costs under €320.',
      why_f: 'Built for ', why_w: ', at home on ', why_b: '; fits your budget.', why_o: '; sits ', why_o2: ' € above it.',
      e_n: 'Enter your name (2+ letters).', e_e: 'Check the email: missing @ or domain.', e_m: 'Choose a model.', e_q: 'Between 1 and 5.', e_c: 'Tick the box to continue.',
      ok_h: 'Thank you, ', ok_p: function (m, q, no) { return 'Simulated reservation no. ' + no + ': ' + q + ' × ' + m + '. A real site would email you; nothing was sent here.'; }
    }
  };
  var L = function () { return T[lang]; };
  var eur = function (n) { return n + ' €'; };

  /* ---------- 2. интерфейс ---------- */
  var filter = 'all', pickState = { fish: 'trout', water: 'river', bud: 500 }, cardOpen = null;
  var lenis = null, GL = null;

  function rodName(r) { return 'Vado ' + r.name; }
  function fishList(r) { return r.fish.map(function (f) { return L().fish[f]; }); }

  function renderCatalog() {
    var t = L(), flt = qs('#flt'), grid = qs('#grid');
    flt.innerHTML = '';
    ['all', 'trout', 'barbel', 'pike', 'bass'].forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', f === filter ? 'true' : 'false');
      b.textContent = f === 'all' ? t.all : t.fish[f]; b.dataset.f = f;
      b.addEventListener('click', function () { filter = f; renderCatalog(); });
      flt.appendChild(b);
    });
    var cnt = document.createElement('span'); cnt.className = 'cnt tn'; cnt.id = 'cnt'; flt.appendChild(cnt);
    grid.innerHTML = '';
    var n = 0;
    D.rods.forEach(function (r, i) {
      var show = filter === 'all' || r.fish.indexOf(filter) > -1;
      var c = document.createElement('article'); c.className = 'card'; c.hidden = !show; if (show) n++;
      c.innerHTML =
        '<img src="img/' + r.img + '-800.webp" srcset="img/' + r.img + '-800.webp 800w, img/' + r.img + '-1600.webp 1600w" sizes="(max-width:1000px) 100vw, 34vw" alt="' + rodName(r) + ' ' + r.len + '" loading="lazy" style="object-position:' + r.pos + '">' +
        '<div class="top"><span>0' + (i + 1) + ' · ' + r.type[lang] + '</span><b>' + r.cls + '</b></div>' +
        '<div class="bt"><div><h3>' + r.name + '</h3><div class="sub tn">' + r.len + ' · ' + r.w + t.unit_w + '</div></div><div class="pr tn">' + eur(r.price) + '</div></div>' +
        '<div class="rv"><p>' + r.desc[lang] + '</p>' +
        '<div class="sp tn"><div><small>' + t.lbl_len + '</small><b>' + r.len + '</b></div><div><small>' + t.lbl_cls + '</small><b>' + r.cls + '</b></div><div><small>' + t.lbl_w + '</small><b>' + r.w + t.unit_w + '</b></div><div><small>' + t.lbl_sec + '</small><b>' + r.sec + '</b></div></div>' +
        '<div class="fs"><span>' + t.for_ + ':</span>' + fishList(r).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
        '<button class="btn am go" type="button" data-id="' + r.id + '">' + t.ask + ' · ' + eur(r.price) + '</button></div>' +
        '<button class="tg" type="button" aria-expanded="false" aria-label="' + t.open + ': ' + rodName(r) + '"></button>';
      var tg = qs('.tg', c);
      tg.addEventListener('click', function () {
        var isOpen = c.classList.contains('open');
        qsa('.card.open').forEach(function (x) { x.classList.remove('open'); qs('.tg', x).setAttribute('aria-expanded', 'false'); });
        if (!isOpen) { c.classList.add('open'); tg.setAttribute('aria-expanded', 'true'); }
      });
      qs('.go', c).addEventListener('click', function () { orderModel(r.id); });
      grid.appendChild(c);
    });
    qs('#cnt').textContent = t.models(n);
    if (window.gsap && !RM) gsap.from(qsa('.card:not([hidden])'), { opacity: 0, y: 24, duration: .6, stagger: .06, ease: 'power2.out', clearProps: 'all' });
  }

  function orderModel(id) {
    var sel = qs('#f-m'); sel.value = id;
    goTo('#order');
    setTimeout(function () { try { qs('#f-n').focus({ preventScroll: true }); } catch (e) {} }, 700);
  }

  function renderTech() {
    var box = qs('#tg4'); box.innerHTML = '';
    D.tech.forEach(function (x, i) {
      var c = document.createElement('article'); c.className = 'tc4';
      c.innerHTML = '<img src="img/' + x.img + '-800.webp" srcset="img/' + x.img + '-800.webp 800w, img/' + x.img + '-1600.webp 1600w" sizes="(max-width:1000px) 100vw, 40vw" alt="' + x.h[lang] + '" loading="lazy" style="object-position:' + x.pos + '"><span class="n tn">0' + (i + 1) + ' / 04</span><div class="in"><div class="bg tn">' + x.big + '</div><h3>' + x.h[lang] + '</h3><p>' + x.p[lang] + '</p></div>';
      box.appendChild(c);
    });
    var st = { es: [['40T', 'Carbono unidireccional'], ['98 g', 'La Ésera 9\'6"'], ['11', 'Anillos SiC'], ['∞', 'Garantía del tubo']], ru: [['40T', 'Однонаправленный карбон'], ['98 г', 'Эсера 9\'6"'], ['11', 'Колец SiC'], ['∞', 'Гарантия на бланк']], en: [['40T', 'Unidirectional carbon'], ['98 g', 'The Ésera 9\'6"'], ['11', 'SiC guides'], ['∞', 'Blank warranty']] }[lang];
    qs('#stats').innerHTML = st.map(function (s) { return '<div><b class="tn">' + s[0] + '</b><small>' + s[1] + '</small></div>'; }).join('');
  }

  function renderPick() {
    var t = L(), qf = qs('#qf'), qw = qs('#qw');
    function radios(box, name, items, cur) {
      box.innerHTML = '';
      Object.keys(items).forEach(function (k) {
        var l = document.createElement('label');
        l.innerHTML = '<input type="radio" name="' + name + '" value="' + k + '"' + (k === cur ? ' checked' : '') + '><span>' + items[k] + '</span>';
        qs('input', l).addEventListener('change', function () { pickState[name] = k; calc(); });
        box.appendChild(l);
      });
    }
    var qb = qs('#qb'); if (!qb.dataset.bound) { qb.dataset.bound = '1'; qb.addEventListener('input', function () { pickState.bud = +qb.value; calc(); }); }
    radios(qf, 'fish', t.fish, pickState.fish);
    radios(qw, 'water', t.water, pickState.water);
    var sel = qs('#f-m'), cur = sel.value;
    sel.innerHTML = '<option value="">—</option>' + D.rods.map(function (r) { return '<option value="' + r.id + '">' + rodName(r) + ' · ' + r.len + ' · ' + eur(r.price) + '</option>'; }).join('');
    sel.value = cur;
    calc();
  }

  function score(r) {
    var s = 0;
    if (r.fish.indexOf(pickState.fish) > -1) s += 5;
    if (r.water.indexOf(pickState.water) > -1) s += 3;
    var over = r.price - pickState.bud;
    if (over <= 0) s += 2 - Math.min(1.5, (-over) / 250); else s -= Math.min(5, over / 40);
    return s;
  }
  function calc() {
    var t = L(), b = pickState.bud;
    qs('#qbo').textContent = eur(b);
    var sc = D.rods.map(function (r) { return { r: r, s: score(r) }; }).sort(function (a, b2) { return b2.s - a.s; });
    var top = sc[0].r, alt = sc[1].r, pct = Math.round(clamp(sc[0].s / 10, 0.05, 1) * 100);
    var over = top.price - b;
    var why = t.why_f + t.fish[pickState.fish].toLowerCase() + t.why_w + t.water[pickState.water].toLowerCase() + (over <= 0 ? t.why_b : t.why_o + over + t.why_o2);
    var box = qs('#rs');
    box.innerHTML = '<img src="img/' + top.img + '-1600.webp" alt="" style="object-position:' + top.pos + '"><div class="in">' +
      '<div class="mt">' + t.best + '<i><b style="width:' + pct + '%"></b></i><span class="tn">' + t.match + ' ' + pct + ' %</span></div>' +
      '<h3>' + rodName(top) + ' <span class="tn" style="font-size:.4em;color:var(--amb)">' + top.len + '</span></h3>' +
      '<p class="why">' + why + ' ' + top.desc[lang] + '</p>' +
      '<div class="alt tn">' + top.w + t.unit_w + ' · ' + top.cls + ' · ' + top.sec + ' ' + t.lbl_sec.toLowerCase() + ' · ' + eur(top.price) + '</div>' +
      '<div class="row"><button class="btn am" type="button" id="rs-go">' + t.ask + '</button><span class="alt">' + t.alt + ' ' + rodName(alt) + ' (' + eur(alt.price) + ')</span></div></div>';
    qs('#rs-go').addEventListener('click', function () { orderModel(top.id); });
  }

  function initForm() {
    var form = qs('#form'), ok = qs('#ok');
    var f = { n: qs('#f-n'), e: qs('#f-e'), m: qs('#f-m'), q: qs('#f-q'), c: qs('#f-c') };
    function err(k, msg) { var el = qs('#e-' + k); el.textContent = msg || ''; if (f[k]) f[k].setAttribute('aria-invalid', msg ? 'true' : 'false'); return !msg; }
    function check() {
      var t = L(), v = true;
      v = err('n', f.n.value.trim().length < 2 ? t.e_n : '') && v;
      v = err('e', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.e.value.trim()) ? '' : t.e_e) && v;
      v = err('m', f.m.value ? '' : t.e_m) && v;
      var q = +f.q.value; v = err('q', q >= 1 && q <= 5 && q === Math.round(q) ? '' : t.e_q) && v;
      v = err('c', f.c.checked ? '' : t.e_c) && v;
      return v;
    }
    ['n', 'e', 'm', 'q', 'c'].forEach(function (k) { f[k].addEventListener('change', function () { if (form.dataset.tried) check(); }); f[k].addEventListener('input', function () { if (form.dataset.tried) check(); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); form.dataset.tried = '1';
      if (!check()) { var bad = qs('[aria-invalid=true]', form); if (bad) bad.focus(); return; }
      var t = L(), r = D.rods.filter(function (x) { return x.id === f.m.value; })[0];
      var no = 'VR-' + (1000 + Math.floor(Math.random() * 9000));
      qs('#ok-h').textContent = t.ok_h + f.n.value.trim().split(' ')[0] + '.';
      qs('#ok-p').textContent = t.ok_p(rodName(r) + ' ' + r.len, +f.q.value, no);
      form.style.display = 'none'; ok.classList.add('show'); ok.focus();
    });
  }

  function initMenu() {
    var b = qs('#burger'), m = qs('#menu');
    function set(o) {
      b.setAttribute('aria-expanded', o ? 'true' : 'false'); m.classList.toggle('open', o); m.setAttribute('aria-hidden', o ? 'false' : 'true');
      if (lenis) { o ? lenis.stop() : lenis.start(); }
      document.body.style.overflow = o ? 'hidden' : '';
      qsa('a', m).forEach(function (a) { a.tabIndex = o ? 0 : -1; });
    }
    set(false);
    b.addEventListener('click', function () { set(!m.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('open')) { set(false); b.focus(); } });
    qsa('a', m).forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); set(false); setTimeout(function () { goTo(a.getAttribute('href')); }, 50); }); });
    qsa('.links a, .logo, .skip').forEach(function (a) { a.addEventListener('click', function (e) { var h = a.getAttribute('href'); if (h && h.charAt(0) === '#') { e.preventDefault(); goTo(h); } }); });
  }

  function goTo(sel) {
    var el = qs(sel); if (!el) return;
    var y = sel === '#flight' ? 0 : el.getBoundingClientRect().top + window.pageYOffset - 58;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
    history.replaceState(null, '', sel);
  }

  function marquees() {
    var rows = {
      a: ['Carbono 40T', '9\'6" · 98 g', 'Montaje a mano', 'Benasque · Pirineos', 'Trucha · Barbo · Lucio'],
      b: ['Vado Rods', 'Agua fría', 'Carbono', 'Silencio'],
      c: ['Mosca', 'Spinning', 'Casting', 'Pirineos']
    };
    qsa('[data-mq]').forEach(function (el) {
      var set = rows[el.dataset.mq], h = '';
      for (var i = 0; i < 4; i++) set.forEach(function (s) { h += '<span>' + s + '</span>'; });
      el.innerHTML = h;
      if (window.gsap && !RM) {
        var dir = el.dataset.mq === 'b' ? 1 : -1, w = el.scrollWidth / 4;
        gsap.fromTo(el, { x: dir < 0 ? 0 : -w }, { x: dir < 0 ? -w : 0, duration: el.dataset.mq === 'a' ? 28 : 46, ease: 'none', repeat: -1 });
      }
    });
  }

  function applyLang(l) {
    lang = l; var t = T[l];
    html.lang = l;
    try { localStorage.setItem('vado-lang', l); } catch (e) {}
    qsa('[data-i]').forEach(function (el) { var v = t[el.dataset.i]; if (typeof v === 'string') el.innerHTML = v; });
    qsa('[data-ia]').forEach(function (el) { var v = t['a_' + el.dataset.ia]; if (v) el.setAttribute('aria-label', v); });
    qsa('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === l ? 'true' : 'false'); });
    var meta = { es: ['Vado Rods · Cañas de carbono de los Pirineos', 'Vado Rods: cañas de pesca de carbono 40T hechas a mano en los Pirineos. Mosca, spinning y casting. Concepto, empresa ficticia.'],
      ru: ['Vado Rods · Карбоновые удилища Пиренеев', 'Vado Rods: карбоновые удилища 40T ручной сборки из Пиренеев. Нахлыст, спиннинг, кастинг. Концепт, компания вымышлена.'],
      en: ['Vado Rods · Carbon fishing rods from the Pyrenees', 'Vado Rods: hand-built 40T carbon fishing rods from the Pyrenees. Fly, spinning and casting. Concept, the company is fictional.'] }[l];
    document.title = meta[0];
    qs('meta[name=description]').setAttribute('content', meta[1]);
    qs('meta[property="og:title"]').setAttribute('content', meta[0]);
    renderCatalog(); renderTech(); renderPick();
    if (GL && GL.relang) GL.relang();
    qsa('#cr').forEach(function (c) {
      c.innerHTML = D.credits.map(function (x) { return '<a href="https://unsplash.com/photos/' + x[1] + '" rel="noopener">' + x[0] + '</a>'; }).join(', ');
    });
  }

  /* ---------- 3. кинопролёт ---------- */
  var Flight = (function () {
    var N = 7, GMAX = 6.7;
    var stage = qs('#stage'), flightEl = qs('#flight'), fbEl = qs('#fb'), capsEl = qs('#caps'), railEl = qs('#rail');
    var glOK = !RM && !/[?&]nogl/.test(PARAMS) && !!window.THREE;
    var mobile = mq('(max-width:760px)') || mq('(pointer:coarse)');
    var st = { G: 0, Gt: 0, Gp: 0, vel: 0, st: null };
    var capEls = [], fbImgs = [], roEl = qs('#ro'), brandEl = qs('#brand'), afEl = qs('#af'), tcEl = qs('#tc'), frnEl = qs('#frn'), scrEl = qs('#scr');
    var railBtns = [];
    var inView = true, ready = false;
    var api = {};

    /* DOM: кадры-фолбэк, подписи, рейка */
    function buildDom() {
      D.flight.forEach(function (s, i) {
        var im = new Image(); im.src = 'img/' + s.img + '-1600.webp'; im.alt = s.alt[lang]; im.decoding = 'async';
        if (i > 0) im.loading = 'lazy';
        fbEl.appendChild(im); fbImgs.push(im);
        if (i < N - 1) {
          var c = document.createElement('div'); c.className = 'cap';
          c.setAttribute('role', 'group');
          c.innerHTML = '<span class="k tn"></span>' + (i === 0 ? '<h1></h1>' : '<h2></h2>') + '<p></p>';
          capsEl.appendChild(c); capEls.push(c);
        }
        var b = document.createElement('button'); b.type = 'button';
        b.innerHTML = '<i></i><span class="tn">0' + (i + 1) + '</span>';
        b.addEventListener('click', function () { api.seek(i + 0.04); });
        railEl.appendChild(b); railBtns.push(b);
      });
      api.relang();
    }
    api.relang = function () {
      D.flight.forEach(function (s, i) {
        fbImgs[i].alt = s.alt[lang];
        if (capEls[i]) {
          qs('.k', capEls[i]).textContent = '0' + (i + 1) + ' — ' + s.k[lang];
          qs('h1,h2', capEls[i]).textContent = s.t[lang];
          qs('p', capEls[i]).textContent = s.p[lang];
          capEls[i].setAttribute('aria-label', s.k[lang]);
        }
        railBtns[i].setAttribute('aria-label', L().frame + ' ' + (i + 1) + ': ' + s.k[lang]);
      });
      lastRo = -1;
    };
    var lastRo = -1;

    /* HUD: подписи, счётчики, таймкод — по G */
    var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
    function hud(G) {
      var secs = G * 6.5, fr = Math.floor((secs % 1) * 24), s = Math.floor(secs) % 60, m = Math.floor(secs / 60);
      tcEl.textContent = '00:' + pad2(m) + ':' + pad2(s) + ':' + pad2(fr);
      var idx = clamp(Math.round(G - 0.03), 0, N - 1);
      frnEl.textContent = pad2(idx + 1) + ' / 07';
      var ao = 0;
      capEls.forEach(function (c, i) {
        var d = G - i - 0.04, a = sstep(.52, .3, Math.abs(d));
        if (RM) a = (i === idx) ? 1 : 0;
        c.style.opacity = a.toFixed(3);
        c.style.visibility = a < .01 ? 'hidden' : 'visible';
        if (!RM) {
          c.style.transform = 'translate3d(' + (-d * 90).toFixed(1) + 'px,0,0)';
          c.style.filter = (a < .96 && a > .01) ? 'blur(' + ((1 - a) * 7).toFixed(1) + 'px)' : 'none';
        }
        if (i === idx) ao = a;
      });
      /* счётчик справа */
      var r = D.flight[idx].r;
      if (r && idx < N - 1) {
        var d2 = G - idx - 0.04, a2 = sstep(.52, .3, Math.abs(d2)), tt = clamp((G - idx + 0.3) / 0.65, 0, 1);
        if (RM) { a2 = 1; tt = 1; }
        if (lastRo !== idx) { qs('#rol').textContent = r.l[lang]; lastRo = idx; }
        qs('#rov').textContent = r.v.replace(/\d+/g, function (n) { return Math.round(+n * (0.2 + 0.8 * tt)); });
        roEl.style.opacity = a2.toFixed(3);
        roEl.style.transform = RM ? '' : 'translate3d(' + (-d2 * 140).toFixed(1) + 'px,0,0)';
      } else roEl.style.opacity = 0;
      /* финал: «Vado Rods» наезжает */
      var ba = sstep(5.78, 6.05, G) * (1 - sstep(6.38, 6.66, G));
      var sc = 1 + Math.pow(Math.max(0, G - 6.0), 2.1) * 30;
      if (RM) { ba = G > 5.5 ? 1 : 0; sc = 1; }
      brandEl.style.opacity = ba.toFixed(3);
      brandEl.style.transform = 'scale(' + sc.toFixed(3) + ')';
      brandEl.style.filter = RM ? 'none' : 'blur(' + (sstep(6.3, 6.66, G) * 6 + (1 - sstep(5.78, 6.05, G)) * 8).toFixed(1) + 'px)';
      /* AF-метка в кадрах с фокусом */
      afEl.style.opacity = (Math.abs(G - 3.0) < .45 || Math.abs(G - 2.55) < .1) ? '.95' : '0';
      scrEl.style.opacity = G < .12 ? 1 : 0;
      railBtns.forEach(function (b, i) {
        var f = clamp(G - i + 0.3, 0, 1);
        qs('i', b).style.width = (f * 100).toFixed(1) + '%';
        b.classList.toggle('on', i === idx);
        if (i === idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }

    /* фолбэк без WebGL: кроссфейд по G */
    var TRN = [0, 1, 2, 3, 4, 5];
    function fbUpdate(G) {
      var k = clamp(Math.floor(G), 0, N - 2), p = clamp((G - k - .2) / .65, 0, 1), m = sstep(0, 1, p);
      fbImgs.forEach(function (im, i) {
        var o = i === k ? 1 - m : (i === k + 1 ? m : 0);
        if (G >= N - 1) o = i === N - 1 ? 1 : 0;
        im.style.opacity = o.toFixed(3);
        var u = G - i;
        im.style.transform = RM ? '' : 'scale(' + (1.04 + clamp(u * .03, -.05, .08)).toFixed(4) + ') translate3d(' + (-u * 1.2).toFixed(2) + '%,0,0)';
      });
      stage.style.setProperty('--fade', sstep(6.3, 6.7, G));
    }

    /* ---------- Three.js ---------- */
    var G3 = null;
    var VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    var FS1 = [
      'precision highp float;varying vec2 vUv;',
      'uniform sampler2D uA,uB;uniform vec2 uRes,uDir;',
      'uniform float uAspA,uAspB,uTime,uE,uMode,uMB,uZB,uWaterA,uWaterB,uVel;uniform int uTaps;',
      'uniform vec4 uCamA,uCamB;uniform vec3 uFocA,uFocB;',
      'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
      'vec2 toImg(vec2 uv,float asp,vec4 cam,float depth){float ra=uRes.x/uRes.y;vec2 s=ra>asp?vec2(1.,asp/ra):vec2(ra/asp,1.);float z=cam.x*(1.+cam.w*(depth-.5));return (uv-.5)*s/z+.5+cam.yz*(1.+1.6*(depth-.5));}',
      'vec3 sceneCol(sampler2D t,float asp,vec2 uv,vec4 cam,vec3 foc,vec2 mv,float water,float zb){',
      '  float wm=water*smoothstep(.6,.0,uv.y);',
      '  vec2 rip=vec2(vn(vec2(uv.x*9.+uTime*.35,uv.y*16.-uTime*.8))-.5,vn(vec2(uv.x*14.-uTime*.3,uv.y*13.+uTime*.6))-.5);',
      '  uv+=rip*wm*vec2(.006,.01);',
      '  vec2 p0=toImg(uv,asp,cam,.5);',
      '  vec3 s0=texture2D(t,p0,3.5).rgb;float lum=dot(s0,vec3(.3,.59,.11));',
      '  float depth=clamp(.62*(1.-p0.y)+.38*(1.-lum),0.,1.);',
      '  float r=foc.x+foc.y*abs(depth-foc.z);',
      '  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));',
      '  float bias=clamp(log2(1.+r*uRes.y*.09+length(mv)*uRes.x*.05),0.,3.);',
      '  vec3 acc=vec3(0.);float ws=0.;float nT=float(uTaps);',
      '  for(int i=0;i<24;i++){if(i>=uTaps)break;',
      '    float fi=(float(i)+ign)/nT;float a=float(i)*2.39996+ign*6.2832;',
      '    vec2 o=mv*(fi-.5)+(uv-.5)*zb*(fi-.5)+vec2(cos(a),sin(a))*sqrt(fi)*r*vec2(uRes.y/uRes.x,1.);',
      '    vec3 c=texture2D(t,toImg(uv+o,asp,cam,depth),bias).rgb;',
      '    float l=dot(c,vec3(.3,.59,.11));',
      '    float w=1.+3.*smoothstep(.7,.98,l)*smoothstep(.006,.03,r);',
      '    acc+=c*w;ws+=w;}',
      '  return acc/ws;}',
      'void main(){',
      '  vec2 uv=vUv;float e=uE;float m;vec2 uvA=uv,uvB=uv;vec2 dirN=uDir;',
      '  vec2 mv=dirN*uMB+vec2(0.,uVel);',
      '  if(uMode<.5){',
      '    float c=dot(uv-.5,dirN)+.5;float eA=e,eB=1.-pow(1.-e,1.35);',
      '    float sn=sin(3.14159*e);float w=(.03+uMB*.55)*sn;',
      '    m=smoothstep(1.-eB-w,1.-eA+w,c);',
      '    float seam=1.-mix(eA,eB,.5);float band=exp(-pow((c-seam)/.14,2.))*sn;',
      '    vec2 ds=vec2(vn(uv*vec2(9.,22.)+uTime*.5)-.5,vn(uv*vec2(14.,17.)-uTime*.4)-.5)*.06*band;',
      '    uvA=uv+dirN*eA+ds;uvB=uv-dirN*(1.-eB)+ds;',
      '    if(e<=0.)m=0.;if(e>=1.)m=1.;',
      '  }else{',
      '    float n=vn(uv*vec2(3.,5.)+uTime*.2);float k=sin(3.14159*e);',
      '    m=smoothstep(.36,.64,e+(n-.5)*.6*k);if(e<=0.)m=0.;if(e>=1.)m=1.;',
      '  }',
      '  vec3 cA=vec3(0.),cB=vec3(0.);',
      '  if(m<.999)cA=sceneCol(uA,uAspA,uvA,uCamA,uFocA,mv,uWaterA,uZB*(uMode>.5?e:0.));',
      '  if(m>.001)cB=sceneCol(uB,uAspB,uvB,uCamB,uFocB,mv,uWaterB,uZB*(uMode>.5?-(1.-e)*.6:0.));',
      '  gl_FragColor=vec4(mix(cA,cB,m),1.);}'
    ].join('\n');
    var FS2 = [
      'precision highp float;varying vec2 vUv;',
      'uniform sampler2D uTex;uniform vec2 uRes;',
      'uniform float uTime,uFog,uDrops,uDT,uFade,uCA,uShake,uG,uGrain;',
      'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
      'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}',
      /* слой капель: xy — нормаль, z — маска, w — след */
      'vec4 dl(vec2 p,float t,float sc,float seed,float slide,float dens){',
      '  vec2 g=p*sc;vec2 id=floor(g);vec2 f=fract(g)-.5;',
      '  float h=hash(id+seed),h2=hash(id*1.37+seed+9.1),h3=hash(id*.71+seed+4.3);',
      '  float act=step(1.-dens,h3);',
      '  float life=fract(t*slide*(.4+h)+h2);',
      '  float yy=max(.34-.68*life*life*(1.+.9*h),-.34);',
      '  float xx=(h-.5)*.42+sin(life*14.+h*6.)*.03*life;',
      '  float r=.07+.06*h2;',
      '  vec2 d=f-vec2(xx,yy);float dm=length(d*vec2(1.,.92));',
      '  float mask=smoothstep(r,r*.7,dm)*act;vec2 nr=d/r*mask;',
      '  float tr=0.;float len=.34-yy;',
      '  if(f.y>yy&&len>.01){float k=f.y-yy;tr=smoothstep(r*.4,r*.08,abs(f.x-xx))*(1.-smoothstep(0.,len,k))*act*.6;}',
      '  return vec4(nr,mask,tr);}',
      'void main(){',
      '  vec2 uv=vUv;float asp=uRes.x/uRes.y;float t=uTime;',
      /* ручная камера */
      '  vec2 sh=vec2(sin(t*1.31)+.6*sin(t*2.73+1.),cos(t*1.07)+.5*sin(t*3.11+2.))*.0011*uShake;',
      '  float rot=(sin(t*.87)+.5*sin(t*2.1))*.0016*uShake;',
      '  vec2 q=uv-.5;q.x*=asp;float cr=cos(rot),sr=sin(rot);q=vec2(cr*q.x-sr*q.y,sr*q.x+cr*q.y);q.x/=asp;',
      '  uv=q/1.018+.5+sh;',
      /* капли на линзе */
      '  vec2 p=uv*vec2(asp,1.);float nx=0.;vec2 nrm=vec2(0.);float mask=0.,trail=0.;',
      '  if(uDrops>.01){',
      '    vec4 d1=dl(p*.85+.3,uDT,4.2,1.,.9,uDrops*.55),d2=dl(p+7.3,uDT,8.5,5.,1.2,uDrops*.7),d3=dl(p*1.3+2.1,uDT*.0,17.,9.,0.,uDrops*.5);',
      '    nrm=d1.xy*d1.z+d2.xy*d2.z*.8+d3.xy*d3.z*.6;mask=max(d1.z,max(d2.z*.8,d3.z*.6));trail=max(d1.w,d2.w);',
      '  }',
      '  vec2 uvr=uv-nrm*.045-vec2(0.,trail*.004);',
      '  float bias=uDrops*(trail*2.2+(1.-mask)*.25*step(.01,trail));',
      '  vec2 cd=uvr-.5;float ca=uCA*(.25+dot(cd,cd)*4.);',
      '  vec3 col=vec3(texture2D(uTex,uvr+cd*ca,bias).r,texture2D(uTex,uvr,bias).g,texture2D(uTex,uvr-cd*ca,bias).b);',
      '  col+=mask*.05;',
      /* свечение */
      '  vec3 gl=texture2D(uTex,uvr,4.2).rgb;col+=max(gl-.52,0.)*vec3(.5,.46,.38);',
      /* туман */
      '  vec2 fp=vec2(uv.x*asp*1.4+uG*.55+t*.025,uv.y*2.6-t*.01);',
      '  float f=fbm(fp)*.7+fbm(fp*2.1+vec2(t*.04,3.))*.3;',
      '  float fm=uFog*smoothstep(1.05,.0,uv.y)*smoothstep(.25,.75,f+.18);',
      '  col=mix(col,vec3(.72,.79,.78),fm*.42);',
      /* грейд: холодное утро */
      '  float lum=dot(col,vec3(.3,.59,.11));',
      '  col=mix(vec3(lum),col,.86);',
      '  col*=vec3(.96,1.0,1.03);',
      '  col+=vec3(.012,.018,.022)*(1.-lum);',
      '  col+=vec3(.07,.04,-.012)*smoothstep(.55,1.,lum);',
      '  col=mix(col,smoothstep(0.,1.,col),.35);',
      '  col=max(col,vec3(.055,.065,.075));',
      /* кадр: виньетка и подложка под текст */
      '  vec2 vq=vUv-.5;float vg=smoothstep(.95,.25,length(vq*vec2(1.1,1.25)));col*=mix(.42,1.,vg);',
      '  col*=1.-.55*smoothstep(.5,0.,vUv.y)*(1.-uFade);col*=1.-.25*smoothstep(.82,1.,vUv.y);',
      /* зерно */
      '  float gr=hash(gl_FragCoord.xy+fract(t*7.13)*113.)+hash(gl_FragCoord.yx*1.7+fract(t*3.7)*57.)-1.;',
      '  col+=gr*uGrain*(.4+.9*(1.-lum));',
      '  col=mix(col,vec3(.078,.094,.106),uFade);',
      '  gl_FragColor=vec4(col,1.);}'
    ].join('\n');

    var SC = [
      /* z, zv, cx, cy, vx, vy, vertigo(per u), water, blur, aperture, fd0, fd1 */
      { z: 1.0, zv: .05, cx: 0, cy: .06, vx: .012, vy: -.012, vg: .05, w: .5, b: .0015, ap: .012, f0: .3, f1: .3 },
      { z: 1.22, zv: .06, cx: 0, cy: .0, vx: .015, vy: 0, vg: .07, w: .9, b: .0015, ap: .02, f0: .55, f1: .55 },
      { z: 1.28, zv: .05, cx: 0, cy: -.02, vx: .015, vy: 0, vg: .0, w: .6, b: .001, ap: .02, f0: .5, f1: .5 },
      { z: 1.15, zv: .05, cx: 0, cy: .02, vx: .01, vy: 0, vg: .0, w: .0, b: .002, ap: .055, f0: .85, f1: .25 },
      { z: 1.28, zv: .05, cx: 0, cy: 0, vx: 0, vy: .015, vg: 0, w: .0, b: .001, ap: .02, f0: .5, f1: .5 },
      { z: 1.25, zv: .06, cx: 0, cy: 0, vx: .012, vy: -.01, vg: 0, w: .0, b: .0015, ap: .03, f0: .5, f1: .6 },
      { z: 1.12, zv: .05, cx: 0, cy: -.05, vx: .008, vy: 0, vg: 0, w: .3, b: 0, ap: 0, f0: .5, f1: .5 }
    ];
    var TR = [
      { mode: 0, dir: [1, .06], mb: .12, fa: 0, zb: 0 },
      { mode: 0, dir: [1, -.12], mb: .12, fa: 0, zb: 0 },
      { mode: 1, dir: [0, 0], mb: 0, fa: .028, zb: .55 },
      { mode: 0, dir: [1, .14], mb: .12, fa: .0, zb: 0 },
      { mode: 0, dir: [.18, 1], mb: .13, fa: 0, zb: 0 },
      { mode: 1, dir: [0, 0], mb: 0, fa: .02, zb: -.5 }
    ];
    var FOG = [.55, .3, .25, .1, .1, .2, .7];
    var fogAt = function (G) { var i = clamp(Math.floor(G), 0, N - 2), f = G - i; return mix(FOG[i], FOG[i + 1], sstep(0, 1, clamp(f, 0, 1))); };
    var whip = function (p) { return p < .5 ? 8 * p * p * p * p : 1 - 8 * Math.pow(1 - p, 4); };
    var ease = function (p) { return p * p * (3 - 2 * p); };

    function camOf(i, G, ex) {
      var s = SC[i], u = G - i;
      return new THREE.Vector4(s.z + s.zv * u + (ex.zoom || 0), s.cx + s.vx * u + (ex.ox || 0), s.cy + s.vy * u + (ex.oy || 0), s.vg * u);
    }

    function initGL() {
      var canvas = qs('#gl'), renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
      } catch (e) { return false; }
      if (!renderer.getContext()) return false;
      var dprMax = mobile ? 1.5 : 2;
      var dprQ = /[?&]dpr=([\d.]+)/.exec(PARAMS);
      var dpr = dprQ ? +dprQ[1] : Math.min(window.devicePixelRatio || 1, dprMax);
      var fixq = !!dprQ;
      var taps = mobile ? 12 : 16;
      var ims = (window.innerWidth < 760 || dpr * window.innerWidth < 900) ? '800' : '1600';
      var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      var geo = new THREE.PlaneGeometry(2, 2);
      var rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false });
      var blank = new THREE.DataTexture(new Uint8Array([20, 24, 27, 255]), 1, 1);
      blank.needsUpdate = true;
      var U1 = {
        uA: { value: blank }, uB: { value: blank }, uRes: { value: new THREE.Vector2(1, 1) }, uDir: { value: new THREE.Vector2(1, 0) },
        uAspA: { value: 1.5 }, uAspB: { value: 1.5 }, uTime: { value: 0 }, uE: { value: 0 }, uMode: { value: 0 }, uMB: { value: 0 }, uZB: { value: 0 },
        uWaterA: { value: 0 }, uWaterB: { value: 0 }, uVel: { value: 0 }, uTaps: { value: taps },
        uCamA: { value: new THREE.Vector4(1, 0, 0, 0) }, uCamB: { value: new THREE.Vector4(1, 0, 0, 0) },
        uFocA: { value: new THREE.Vector3() }, uFocB: { value: new THREE.Vector3() }
      };
      var U2 = {
        uTex: { value: rt.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uFog: { value: 0 }, uDrops: { value: 0 }, uDT: { value: 0 },
        uFade: { value: 0 }, uCA: { value: 0 }, uShake: { value: 1 }, uG: { value: 0 }, uGrain: { value: .055 }
      };
      var m1 = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS1, uniforms: U1, depthTest: false, depthWrite: false });
      var m2 = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS2, uniforms: U2, depthTest: false, depthWrite: false });
      var sc1 = new THREE.Scene(), sc2 = new THREE.Scene();
      sc1.add(new THREE.Mesh(geo, m1)); sc2.add(new THREE.Mesh(geo, m2));
      var errs = false;
      renderer.debug.checkShaderErrors = true;

      /* текстуры */
      var texs = [], loaded = 0;
      function onLoad() { loaded++; if (preP) preP(loaded / N); }
      var preP = null;
      var loader = new THREE.TextureLoader();
      D.flight.forEach(function (s, i) {
        loader.load('img/' + s.img + '-' + ims + '.webp', function (t) {
          t.anisotropy = 4; texs[i] = t; t.userData = { asp: t.image.width / t.image.height }; onLoad();
        }, undefined, function () { onLoad(); });
      });

      function resize() {
        var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
        renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
        var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
        rt.setSize(pw, ph);
        U1.uRes.value.set(pw, ph); U2.uRes.value.set(pw, ph);
        spray.resize(w, h);
      }

      /* частицы брызг: 2D-canvas поверх */
      var spray = (function () {
        var cv = qs('#spray'), cx = cv.getContext('2d'), P = [], W = 1, H = 1, last = 0, spr;
        spr = document.createElement('canvas'); spr.width = spr.height = 32;
        var sx = spr.getContext('2d'), gr = sx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gr.addColorStop(0, 'rgba(235,245,242,1)'); gr.addColorStop(.35, 'rgba(235,245,242,.55)'); gr.addColorStop(1, 'rgba(235,245,242,0)');
        sx.fillStyle = gr; sx.fillRect(0, 0, 32, 32);
        function emit(n, x, y, spread, up, kind) {
          for (var i = 0; i < n; i++) {
            var a = -Math.PI / 2 + (Math.random() - .5) * spread;
            var v = up * (.35 + Math.random() * .9);
            P.push({ x: x + (Math.random() - .5) * W * .12, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.2 + Math.random() * 3.2 * (kind ? .6 : 1), life: 0, max: kind ? 3 + Math.random() * 4 : .9 + Math.random() * 1.2, kind: kind, g: kind ? -5 : 900 });
          }
        }
        return {
          resize: function (w, h) { W = w; H = h; var d = Math.min(dpr, 1.5); cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); },
          burst: function (kind) { if (P.length > 500) return; if (kind === 0) emit(mobile ? 10 : 18, W * (.42 + Math.random() * .16), H * .66, 1.5, H * .75, 0); else emit(mobile ? 14 : 26, W * (.1 + Math.random() * .8), H * (.55 + Math.random() * .35), 2.4, 18, 1); },
          draw: function (t, vxs, G) {
            var dt = Math.min(.05, t - last); last = t;
            cx.clearRect(0, 0, W, H);
            /* ветер от движения камеры: всё сносит против панорамы */
            var wind = -vxs * W * .6;
            cx.globalCompositeOperation = 'lighter';
            for (var i = P.length - 1; i >= 0; i--) {
              var p = P[i]; p.life += dt;
              if (p.life > p.max) { P.splice(i, 1); continue; }
              p.vy += p.g * dt; p.vx += (wind - p.vx) * dt * (p.kind ? 1.4 : .5);
              p.x += p.vx * dt; p.y += p.vy * dt;
              var a = (1 - p.life / p.max); a = a * a * (p.kind ? .35 : .85);
              var len = Math.hypot(p.vx, p.vy) * .02;
              cx.globalAlpha = a;
              if (!p.kind && len > 3) {
                cx.strokeStyle = 'rgba(235,245,242,1)'; cx.lineWidth = p.r * .7; cx.lineCap = 'round';
                cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .02, p.y - p.vy * .02); cx.stroke();
              } else cx.drawImage(spr, p.x - p.r * (p.kind ? 5 : 2), p.y - p.r * (p.kind ? 5 : 2), p.r * (p.kind ? 10 : 4), p.r * (p.kind ? 10 : 4));
            }
            cx.globalAlpha = 1;
          }
        };
      })();

      var T0 = performance.now(), lastT = T0, frames = 0, ema = 16, cool = 0, lastBurst = -1, nextMist = 0;

      function render(now) {
        var t = (now - T0) / 1000, dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
        var G = st.G;
        /* сглаживание скролла: ощущение инерции камеры */
        if (!G3.freeze) { var k = 1 - Math.exp(-dt * 7); var nG = G + (st.Gt - G) * k; st.vel = (nG - G) / Math.max(dt, .001); G = st.G = nG; }
        var kk = clamp(Math.floor(G), 0, N - 2), p = clamp((G - kk - .2) / .65, 0, 1);
        var e = TR[kk].mode ? ease(p) : whip(p);
        var tr = TR[kk], A = kk, B = kk + 1;
        U1.uA.value = texs[A] || blank; U1.uB.value = texs[B] || blank;
        U1.uAspA.value = texs[A] ? texs[A].userData.asp : 1.5; U1.uAspB.value = texs[B] ? texs[B].userData.asp : 1.5;
        var dolA = tr.mode ? e * e * 0.55 : 0, dolB = tr.mode ? (1 - e) * (1 - e) * 0.3 * (tr.zb < 0 ? -1 : 1) : 0;
        if (tr.zb < 0) { dolA = e * e * .35; dolB = 0.25 * (1 - e) * (1 - e); }
        U1.uCamA.value.copy(camOf(A, G, { zoom: dolA + (tr.mode ? 0 : .06 * Math.sin(Math.PI * p)) }));
        U1.uCamB.value.copy(camOf(B, G, { zoom: dolB + (tr.mode ? 0 : .06 * Math.sin(Math.PI * p)) }));
        function foc(i, extra, G2) {
          var s = SC[i], u = G2 - i, f = clamp(u + .5, 0, 1);
          return new THREE.Vector3(s.b + extra, s.ap, mix(s.f0, s.f1, ease(f)));
        }
        U1.uFocA.value.copy(foc(A, tr.fa * Math.pow(e, 1.5), G));
        U1.uFocB.value.copy(foc(B, tr.fa * Math.pow(1 - e, 1.5), G));
        U1.uDir.value.set(tr.dir[0], tr.dir[1]);
        var l1 = Math.abs(tr.dir[0]) + Math.abs(tr.dir[1]);
        if (l1 > 0) U1.uDir.value.multiplyScalar(1 / l1);
        U1.uE.value = p <= 0 ? 0 : (p >= 1 ? 1 : e);
        U1.uMode.value = tr.mode;
        var burst = 4 * e * (1 - e) * (tr.mode ? 0 : 1);
        U1.uMB.value = tr.mb * burst + Math.min(.04, Math.abs(st.vel) * .006);
        U1.uZB.value = tr.zb * (tr.mode ? 1 : 0) * 4 * p * (1 - p);
        U1.uVel.value = clamp(st.vel * .004, -.02, .02) * (tr.mode ? 1 : 0);
        U1.uWaterA.value = SC[A].w * (1 + 1.6 * burst); U1.uWaterB.value = SC[B].w * (1 + 1.6 * burst);
        U1.uTime.value = t; U2.uTime.value = t;
        /* пост */
        U2.uG.value = G;
        U2.uFog.value = fogAt(G) * 1.1;
        var dr = sstep(.45, .95, G) * (1 - sstep(2.1, 3.0, G));
        U2.uDrops.value = dr; U2.uDT.value = G * 1.6 + t * .03;
        U2.uFade.value = sstep(6.38, 6.7, G);
        U2.uCA.value = .0025 + .02 * burst + Math.min(.01, Math.abs(st.vel) * .003);
        U2.uShake.value = 1 + 1.5 * burst;
        U2.uGrain.value = .05;
        renderer.setRenderTarget(rt); renderer.render(sc1, camera);
        renderer.setRenderTarget(null); renderer.render(sc2, camera);
        /* брызги */
        var gi = Math.floor(G * 4);
        if (G < 1.5 && gi !== lastBurst) { if (lastBurst >= 0 && G > .05) spray.burst(0); lastBurst = gi; }
                spray.draw(t, st.vel * .002, G);
        /* адаптивное качество */
        frames++; ema = ema * .93 + dt * 1000 * .07;
        if (!fixq && frames > 40 && frames > cool && ema > 30 && dpr > (mobile ? .75 : 1)) { dpr = Math.max(mobile ? .75 : 1, dpr - .25); resize(); cool = frames + 40; }
      }

      resize();
      G3 = { renderer: renderer, render: render, resize: resize, freeze: false, wait: function (cb) { preP = cb; if (loaded >= N) cb(1); }, count: function () { return loaded; }, setErr: function () { return errs; } };
      return true;
    }

    /* ScrollTrigger + Lenis */
    function initScroll() {
      var unit = mobile ? .78 : .86;
      st.st = ScrollTrigger.create({
        trigger: flightEl, start: 'top top', end: function () { return '+=' + Math.round(GMAX * unit * window.innerHeight); },
        pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: function (self) { st.Gt = self.progress * GMAX; }
      });
      ScrollTrigger.config({ ignoreMobileResize: true });
    }
    api.seek = function (g) {
      if (st.st) {
        var y = st.st.start + (g / GMAX) * (st.st.end - st.st.start);
        if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
      } else staticFrame(Math.round(g));
    };

    /* без анимации (prefers-reduced-motion): авто-кроссфейд кадров */
    var sIdx = 0, sTimer = null;
    function staticFrame(i) {
      sIdx = (i + N) % N;
      fbImgs.forEach(function (im, j) { im.style.transition = 'opacity .9s'; im.style.opacity = j === sIdx ? 1 : 0; im.style.transform = ''; });
      hud(sIdx < N - 1 ? sIdx + 0.04 : 5.9);
      stage.style.setProperty('--fade', 0);
      if (sIdx === N - 1) { brandEl.style.transform = 'none'; }
    }

    api.G3 = function () { return G3; };
    api.state = st;
    api.setG = function (g) { st.G = st.Gt = g; if (G3) G3.freeze = true; };
    api.init = function (done) {
      buildDom();
      html.classList.toggle('mobile', mobile);
      var useGL = glOK && initGL();
      if (useGL) html.classList.add('gl');
      var onVis = function () {
        if (!inView || document.hidden) return;
        if (useGL) G3.render(performance.now());
        hud(st.G);
      };
      if (RM) {
        staticFrame(0);
        sTimer = setInterval(function () { if (!document.hidden) staticFrame(sIdx + 1); }, 4800);
        railBtns.forEach(function (b, i) { b.addEventListener('click', function () { clearInterval(sTimer); staticFrame(i); }); });
        done(); return;
      }
      initScroll();
      if (useGL) {
        window.addEventListener('resize', function () { G3.resize(); });
        window.addEventListener('orientationchange', function () { setTimeout(function () { G3.resize(); ScrollTrigger.refresh(); }, 300); });
        G3.wait(function (f) { if (f >= 1) done(); });
        setTimeout(done, 9000);
        gsap.ticker.add(function () { onVis(); });
        if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { rootMargin: '10%' }).observe(flightEl);
        qs('#gl').addEventListener('webglcontextlost', function (e) { e.preventDefault(); html.classList.remove('gl'); useGL = false; });
        qs('#gl').addEventListener('webglcontextrestored', function () { html.classList.add('gl'); });
      } else {
        /* WebGL недоступен: простой кроссфейд по скроллу */
        gsap.ticker.add(function () {
          if (!inView) return;
          st.G += (st.Gt - st.G) * .15; fbUpdate(st.G); hud(st.G);
        });
        if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { rootMargin: '10%' }).observe(flightEl);
        var imgs = fbImgs.filter(function (x) { return !x.complete; }), left = imgs.length;
        if (!left) done(); else imgs.forEach(function (x) { x.addEventListener('load', function () { if (--left <= 0) done(); }); x.addEventListener('error', function () { if (--left <= 0) done(); }); });
        setTimeout(done, 5000);
      }
    };
    return api;
  })();

  /* ---------- запуск ---------- */
  function boot() {
    var done = false;
    var pre = qs('#pre');
    function finish() {
      if (done) return; done = true;
      pre.classList.add('off'); pre.setAttribute('aria-hidden', 'true');
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }
    /* прелоадер: таймкод */
    var pc = 0, ti = setInterval(function () { pc++; var f = pc % 24, s = Math.floor(pc / 24); qs('#prec').textContent = 'REC 00:00:0' + Math.min(9, s) + ':' + (f < 10 ? '0' : '') + f; qs('#prebar').style.width = Math.min(95, pc * 4) + '%'; }, 42);
    var fin = function () { clearInterval(ti); qs('#prebar').style.width = '100%'; setTimeout(finish, 250); };

    if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    applyLang(lang);
    marquees();
    initForm(); initMenu();
    qsa('.lang button').forEach(function (b) { b.addEventListener('click', function () { applyLang(b.dataset.l); }); });
    window.addEventListener('scroll', function () { qs('#nav').classList.toggle('sc', window.pageYOffset > 40); }, { passive: true });

    if (!RM && window.Lenis && window.gsap) {
      lenis = new Lenis({ lerp: .09, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    GL = Flight;
    try { Flight.init(fin); } catch (err) { if (window.console) console.error('flight', err); html.classList.remove('gl'); fin(); }
    setTimeout(fin, 10000);
    if (/[?&]dbg/.test(PARAMS)) window.__rods = { setG: Flight.setG, state: Flight.state, fin: fin };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
