/* Хронос — логика сайта. Концепт, компания вымышлена. */
(function () {
  'use strict';
  var D = window.WM_DATA, root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  function f1(n) { return Math.round(n * 10) / 10; }
  function spiral(cx, cy, r0, r1, turns, n) {
    var d = '', i, a, r;
    for (i = 0; i <= n; i++) { a = i / n * turns * Math.PI * 2; r = r0 + (r1 - r0) * i / n; d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * r) + ' ' + f1(cy + Math.sin(a) * r); }
    return d;
  }

  /* ---------- i18n ---------- */
  var EN = {
    'nav.services': 'Services', 'nav.process': 'Process', 'nav.works': 'Our work', 'nav.vintage': 'Vintage', 'nav.master': 'The master', 'nav.contact': 'Contact',
    'hero.eye': 'Watchmaker’s workshop · Málaga · since 1987', 'hero.h1a': 'Time demands', 'hero.h1b': 'patience',
    'hero.lead': 'We repair and restore mechanical watches in the heart of Málaga, by the hands of a single master. We also sell vetted vintage pieces with a warranty, shipped across Spain and the EU.',
    'hero.time': 'Workshop time · Málaga',
    'lg.1': 'Winding crown', 'lg.2': 'Mainspring barrel', 'lg.3': 'Centre wheel', 'lg.4': 'Third wheel', 'lg.5': 'Fourth (seconds) wheel', 'lg.6': 'Escape wheel', 'lg.7': 'Pallet fork', 'lg.8': 'Balance wheel', 'lg.9': 'Hairspring', 'lg.10': 'Ruby jewels', 'lg.11': 'Bridge screws', 'lg.12': 'Hands',
    'hero.cta1': 'Get a valuation', 'hero.cta2': 'Vintage watches',
    'st.1': 'years at the master’s bench', 'st.2': 'movements brought back to life', 'st.3': 'months warranty on repairs',
    'sv.eye': 'Services & prices', 'sv.h': 'To repair is to understand the movement',
    'sv.p': 'Prices are approximate. We name the exact cost and timeline after diagnosis, which is free.',
    'sv.note': 'Diagnosis is free when you leave the watch with us for repair.',
    'pr.eye': 'How we work', 'pr.h': 'Four steps, no surprises',
    'ba.eye': 'Before & after', 'ba.h': 'What remains after the master', 'ba.p': 'Drag the handle or touch the photo to see the difference.', 'ba.before': 'Before', 'ba.after': 'After',
    'vt.eye': 'In stock', 'vt.h': 'Vintage watches with a story', 'vt.p': 'Every piece has been fully serviced in our workshop and is sold with a warranty under the rules in force in Spain.',
    'vt.all': 'All', 'vt.chrono': 'Chronographs', 'vt.classic': 'Classics', 'vt.auto': 'Automatic',
    'ms.eye': 'The master & the workshop', 'ms.h': 'One bench, one pair of hands',
    'ms.p1': 'Alexander Rein trained at a factory in Leningrad and spent twenty years in a Swiss service centre. At Chronos, in Málaga, he built a workshop where every movement has its own file and its own story.',
    'ms.p2': 'We never swap a movement wholesale and never “refresh” antiques. We keep original parts and document every intervention.',
    'ms.v1': 'Original', 'ms.v1d': 'native parts whenever possible', 'ms.v2': 'Timing', 'ms.v2d': 'rate checked in six positions', 'ms.v3': 'Honesty', 'ms.v3d': 'the price is named before work starts', 'ms.sig': 'watchmaker, founder',
    'ct.eye': 'Valuation request', 'ct.h': 'Show us your watch', 'ct.p': 'Leave a request and we will call within a working day and advise how best to bring the watch in.',
    'ct.adr': 'Address', 'ct.adrv': 'Calle Granada 42, 29015 Málaga', 'ct.hrs': 'Opening hours', 'ct.hrsv': 'Mon–Fri 10:00–14:00 &amp; 17:00–20:00, Sat&nbsp;10:00–14:00', 'ct.tel': 'Phone', 'ct.mail': 'E-mail',
    'ct.route': 'Get directions', 'ct.mapnote': 'Sketch map of central Málaga, not to scale. The address is fictional.', 'al.map': 'Sketch map of central Málaga showing the workshop at Calle Granada 42',
    'fm.name': 'Name', 'fm.tel': 'Phone', 'fm.err': 'Please fill in this field', 'fm.type': 'What do you need', 'fm.msg': 'Tell us about the watch', 'fm.ph': 'Make, year, what is wrong',
    'fm.o1': 'Movement repair', 'fm.o2': 'Full service', 'fm.o3': 'Crystal, strap, case', 'fm.o4': 'Restoration', 'fm.o5': 'Buy a vintage watch',
    'fm.send': 'Send request', 'fm.fine': 'Demo form: nothing is sent anywhere.',
    'th.h': 'Thank you, request received', 'th.p': 'We will call within a working day. This is a demo site: no data was sent.', 'th.again': 'Send another',
    'ft.c': 'Concept, the company is fictional',
    'm.title': 'Chronos — watchmaker’s workshop in Málaga: repair and restoration of mechanical watches',
    'm.desc': 'Chronos is a watchmaker’s workshop in Málaga, Spain: repair, service and restoration of mechanical watches, vintage watches in stock. Concept, the company is fictional.',
    'from': 'from ', 'ask': 'Enquire', 'burger': 'Menu', 'slider': 'Before and after comparison', 'skip': 'Skip intro', 'skip.t': 'Skip', 'logo': 'CHRONOS',
    'al.nav': 'Menu', 'al.hero': 'Chronos', 'al.mov': 'Movement cross-section, top view', 'al.chips': 'Filter', 'al.tabs': 'Our work', 'al.logo': 'Chronos',
    'interest': 'Interested in: ', 'after': 'after', 'cur': 'en-US'
  };
  var ES = {
    'nav.services': 'Servicios', 'nav.process': 'Proceso', 'nav.works': 'Trabajos', 'nav.vintage': 'Vintage', 'nav.master': 'El maestro', 'nav.contact': 'Contacto',
    'hero.eye': 'Taller de relojería · Málaga · desde 1987', 'hero.h1a': 'El tiempo exige', 'hero.h1b': 'paciencia',
    'hero.lead': 'Reparamos y restauramos relojes mecánicos en el centro de Málaga, en manos de un único maestro relojero. También vendemos relojes vintage revisados, con garantía y envío a toda España y la UE.',
    'hero.time': 'Hora del taller · Málaga',
    'lg.1': 'Corona de cuerda', 'lg.2': 'Barrilete con muelle', 'lg.3': 'Rueda central', 'lg.4': 'Rueda intermedia', 'lg.5': 'Rueda de segundos', 'lg.6': 'Rueda de escape', 'lg.7': 'Áncora', 'lg.8': 'Volante', 'lg.9': 'Espiral', 'lg.10': 'Rubíes', 'lg.11': 'Tornillos del puente', 'lg.12': 'Agujas',
    'hero.cta1': 'Valorar mi reloj', 'hero.cta2': 'Relojes vintage',
    'st.1': 'años en el banco del maestro', 'st.2': 'calibres devueltos a la vida', 'st.3': 'meses de garantía en reparaciones',
    'sv.eye': 'Servicios y precios', 'sv.h': 'Reparar es entender el mecanismo',
    'sv.p': 'Los precios son orientativos. Indicamos el coste exacto y el plazo tras el diagnóstico, que es gratuito.',
    'sv.note': 'El diagnóstico es gratuito si nos deja el reloj para repararlo.',
    'pr.eye': 'Cómo trabajamos', 'pr.h': 'Cuatro pasos, sin sorpresas',
    'ba.eye': 'Antes y después', 'ba.h': 'Lo que queda tras el maestro', 'ba.p': 'Arrastre el control o toque la foto para ver la diferencia.', 'ba.before': 'Antes', 'ba.after': 'Después',
    'vt.eye': 'En stock', 'vt.h': 'Relojes vintage con historia', 'vt.p': 'Cada pieza ha pasado una revisión completa en nuestro taller y se vende con garantía conforme a la normativa vigente en España.',
    'vt.all': 'Todos', 'vt.chrono': 'Cronógrafos', 'vt.classic': 'Clásicos', 'vt.auto': 'Automáticos',
    'ms.eye': 'El maestro y el taller', 'ms.h': 'Un banco, un par de manos',
    'ms.p1': 'Alexander Rein se formó en una fábrica de Leningrado y trabajó veinte años en un servicio técnico suizo. En Chronos, en Málaga, montó un taller donde cada mecanismo tiene su propia ficha y su propia historia.',
    'ms.p2': 'Nunca cambiamos un mecanismo entero ni «renovamos» las antigüedades. Conservamos las piezas originales y documentamos cada intervención.',
    'ms.v1': 'Original', 'ms.v1d': 'piezas originales siempre que es posible', 'ms.v2': 'Marcha', 'ms.v2d': 'precisión comprobada en seis posiciones', 'ms.v3': 'Honestidad', 'ms.v3d': 'el precio se acuerda antes de empezar', 'ms.sig': 'relojero y fundador',
    'ct.eye': 'Solicitud de valoración', 'ct.h': 'Enséñenos su reloj', 'ct.p': 'Déjenos su solicitud y le llamaremos en un día laborable para indicarle la mejor forma de traer el reloj.',
    'ct.adr': 'Dirección', 'ct.adrv': 'Calle Granada 42, 29015 Málaga', 'ct.hrs': 'Horario', 'ct.hrsv': 'Lun–Vie 10:00–14:00 y 17:00–20:00, Sáb&nbsp;10:00–14:00', 'ct.tel': 'Teléfono', 'ct.mail': 'E-mail',
    'ct.route': 'Cómo llegar', 'ct.mapnote': 'Esquema del centro de Málaga, sin escala. La dirección es ficticia.', 'al.map': 'Esquema del centro de Málaga con el taller en Calle Granada 42',
    'fm.name': 'Nombre', 'fm.tel': 'Teléfono', 'fm.err': 'Rellene este campo', 'fm.type': '¿Qué necesita?', 'fm.msg': 'Cuéntenos sobre el reloj', 'fm.ph': 'Marca, año, qué le ocurre',
    'fm.o1': 'Reparación del mecanismo', 'fm.o2': 'Revisión completa', 'fm.o3': 'Cristal, correa, caja', 'fm.o4': 'Restauración', 'fm.o5': 'Comprar un reloj vintage',
    'fm.send': 'Enviar solicitud', 'fm.fine': 'Formulario de demostración: no se envía ningún dato.',
    'th.h': 'Gracias, solicitud recibida', 'th.p': 'Le llamaremos en un día laborable. Este es un sitio de demostración: no se ha enviado ningún dato.', 'th.again': 'Enviar otra',
    'ft.c': 'Concepto: la empresa es ficticia',
    'm.title': 'Chronos — relojería en Málaga: reparación y restauración de relojes mecánicos',
    'm.desc': 'Relojería Chronos en Málaga: reparación, revisión y restauración de relojes mecánicos, con relojes vintage en stock. Concepto, la empresa es ficticia.',
    'from': 'desde ', 'ask': 'Consultar', 'burger': 'Menú', 'slider': 'Comparación antes y después', 'skip': 'Omitir introducción', 'skip.t': 'Omitir', 'logo': 'CHRONOS',
    'al.nav': 'Menú principal', 'al.hero': 'Chronos', 'al.mov': 'Corte del mecanismo, vista desde arriba', 'al.chips': 'Filtro', 'al.tabs': 'Trabajos', 'al.logo': 'Chronos',
    'interest': 'Me interesa: ', 'after': 'después', 'cur': 'es-ES'
  };
  var UK = {
    'nav.services': 'Послуги', 'nav.process': 'Як працюємо', 'nav.works': 'Роботи', 'nav.vintage': 'Вінтаж', 'nav.master': 'Майстер', 'nav.contact': 'Контакти',
    'hero.eye': 'Годинникова майстерня · Малага · з 1987', 'hero.h1a': 'Час вимагає', 'hero.h1b': 'терпіння',
    'hero.lead': 'Ремонтуємо та реставруємо механічні годинники в центрі Малаги руками одного майстра. Продаємо перевірені вінтажні моделі з гарантією та надсилаємо по Іспанії та ЄС.',
    'hero.time': 'Час майстерні · Малага',
    'lg.1': 'Заводна головка', 'lg.2': 'Барабан із пружиною', 'lg.3': 'Центральне колесо', 'lg.4': 'Третє колесо', 'lg.5': 'Секундне колесо', 'lg.6': 'Ходове колесо', 'lg.7': 'Анкерна вилка', 'lg.8': 'Баланс', 'lg.9': 'Волосок', 'lg.10': 'Рубінові камені', 'lg.11': 'Гвинти містка', 'lg.12': 'Стрілки',
    'hero.cta1': 'Оцінити годинник', 'hero.cta2': 'Вінтажні годинники',
    'st.1': 'років за столом майстра', 'st.2': 'механізмів повернено до життя', 'st.3': 'місяців гарантії на ремонт',
    'sv.eye': 'Послуги та ціни', 'sv.h': 'Лагодити — означає розуміти механізм',
    'sv.p': 'Ціни орієнтовні. Точну вартість і строк називаємо після діагностики, вона безкоштовна.',
    'sv.note': 'Діагностика безкоштовна, якщо ви залишаєте годинник на ремонт.',
    'pr.eye': 'Як ми працюємо', 'pr.h': 'Чотири кроки без сюрпризів',
    'ba.eye': 'До і після', 'ba.h': 'Що залишається після майстра', 'ba.p': 'Потягніть повзунок або торкніться фотографії, щоб побачити різницю.', 'ba.before': 'До', 'ba.after': 'Після',
    'vt.eye': 'В наявності', 'vt.h': 'Вінтажні годинники з історією', 'vt.p': 'Кожна модель пройшла повне чищення в нашій майстерні та продається з гарантією за чинними в Іспанії правилами.',
    'vt.all': 'Усі', 'vt.chrono': 'Хронографи', 'vt.classic': 'Класика', 'vt.auto': 'Автопідзавод',
    'ms.eye': 'Майстер і майстерня', 'ms.h': 'Один стіл, одна пара рук',
    'ms.p1': 'Олександр Рейн навчався на заводі в Ленінграді й двадцять років працював у швейцарському сервісі. У «Хроносі», в Малазі, він створив майстерню, де кожен механізм має свою картку і свою історію.',
    'ms.p2': 'Ми не міняємо механізм цілком і не «оновлюємо» старовину. Зберігаємо оригінальні деталі та документуємо кожне втручання.',
    'ms.v1': 'Оригінал', 'ms.v1d': 'рідні деталі, коли це можливо', 'ms.v2': 'Стенд', 'ms.v2d': 'перевірка ходу в шести положеннях', 'ms.v3': 'Чесність', 'ms.v3d': 'ціну названо до початку роботи', 'ms.sig': 'годинникар, засновник',
    'ct.eye': 'Заявка на оцінку', 'ct.h': 'Покажіть нам свій годинник', 'ct.p': 'Залиште заявку — передзвонимо протягом робочого дня й підкажемо, як краще привезти годинник.',
    'ct.adr': 'Адреса', 'ct.adrv': 'Calle Granada 42, 29015 Málaga', 'ct.hrs': 'Години роботи', 'ct.hrsv': 'Пн–Пт 10:00–14:00 і 17:00–20:00, Сб&nbsp;10:00–14:00', 'ct.tel': 'Телефон', 'ct.mail': 'E-mail',
    'ct.route': 'Як дістатися', 'ct.mapnote': 'Схема центру Малаги, не в масштабі. Адресу вигадано.', 'al.map': 'Схема центру Малаги: майстерня на Calle Granada 42',
    'fm.name': 'Ім’я', 'fm.tel': 'Телефон', 'fm.err': 'Заповніть поле', 'fm.type': 'Що потрібно зробити', 'fm.msg': 'Розкажіть про годинник', 'fm.ph': 'Марка, рік, що сталося',
    'fm.o1': 'Ремонт механізму', 'fm.o2': 'Чищення та змащування', 'fm.o3': 'Скло, ремінець, корпус', 'fm.o4': 'Реставрація', 'fm.o5': 'Купити вінтажний годинник',
    'fm.send': 'Надіслати заявку', 'fm.fine': 'Демо-форма: дані нікуди не надсилаються.',
    'th.h': 'Дякуємо, заявку прийнято', 'th.p': 'Ми передзвонимо протягом робочого дня. Це демо-сайт: дані не надсилалися.', 'th.again': 'Надіслати ще',
    'ft.c': 'Концепт, компанію вигадано',
    'm.title': 'Хронос — годинникова майстерня в Малазі: ремонт і реставрація механічних годинників',
    'm.desc': 'Хронос — майстерня годинникаря в Малазі (Іспанія): ремонт, чищення та реставрація механічних годинників, вінтажні годинники в наявності. Концепт, компанію вигадано.',
    'from': 'від ', 'ask': 'Дізнатися', 'burger': 'Меню', 'slider': 'Порівняння до і після', 'skip': 'Пропустити вступ', 'skip.t': 'Пропустити', 'logo': 'ХРОНОС',
    'al.nav': 'Меню', 'al.hero': 'Хронос', 'al.mov': 'Розріз механізму, вигляд зверху', 'al.chips': 'Фільтр', 'al.tabs': 'Роботи', 'al.logo': 'Хронос', 'al.intro': 'Вступ',
    'interest': 'Цікавить: ', 'after': 'після', 'cur': 'uk-UA'
  };
  var RU = { 'from': 'от ', 'ask': 'Узнать', 'burger': 'Меню', 'slider': 'Сравнение до и после', 'skip': 'Пропустить вступление',
    'interest': 'Интересуют: ', 'after': 'после', 'cur': 'ru-RU',
    'm.title': document.title, 'm.desc': $('meta[name=description]').content };
  $$('[data-i]').forEach(function (el) { var k = el.getAttribute('data-i'); if (!(k in RU)) RU[k] = el.innerHTML; });
  $$('[data-al]').forEach(function (el) { var k = el.getAttribute('data-al'); if (!(k in RU)) RU[k] = el.getAttribute('aria-label'); });
  var ph = $('[data-i-ph]'); RU['fm.ph'] = ph.getAttribute('placeholder');
  var DICT = { ru: RU, en: EN, es: ES, uk: UK }, LANGS = ['ru', 'en', 'es', 'uk'];
  var lang = 'ru';
  try { var sv = localStorage.getItem('wm-lang'); if (LANGS.indexOf(sv) > -1) lang = sv; else if (/^uk\b/i.test(navigator.language || '')) lang = 'uk'; } catch (e) {}
  function t(k) { var d = DICT[lang]; return d[k] != null ? d[k] : RU[k]; }

  function applyLang() {
    root.lang = lang;
    $$('[data-i]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i')); });
    ph.setAttribute('placeholder', t('fm.ph'));
    document.title = t('m.title'); $('meta[name=description]').content = t('m.desc');
    $$('[data-al]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-al'))); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang); });
    renderAll();
  }

  /* ---------- render ---------- */
  var fmt = function (n) { return new Intl.NumberFormat(t('cur'), { useGrouping: 'always' }).format(n).replace(/[\s\u00a0\u202f]/g, '\u00a0') + '\u00a0€'; };
  var filter = 'all', baIdx = 0;
  function picture(img, alt, sizes, lazy, w, h) {
    return '<picture><source type="image/webp" srcset="img/' + img + '-800.webp 800w, img/' + img + '-1600.webp 1600w" sizes="' + sizes + '"><img src="img/' + img + '-800.webp" alt="' + alt + '" width="' + w + '" height="' + h + '"' + (lazy ? ' loading="lazy"' : '') + '></picture>';
  }
  /* ---------- свои иконки: 48x48, линия 2px, квадратные окончания ---------- */
  function ip(d, c) { return '<path class="dr' + (c ? ' ' + c : '') + '" pathLength="1" d="' + d + '"/>'; }
  var NSV = '<svg viewBox="0 0 48 48" aria-hidden="true">';
  var ICONS = {
    screwdriver: function () { return NSV + '<g transform="rotate(-45 24 24)">' + ip('M2 19h15v10H2z') + ip('M6 19v10M10 19v10', 'r') + ip('M17 24h18') + ip('M35 21l9 3-9 3z') + '</g></svg>'; },
    gear: function () {
      var d = '', n = 8, i, a, h = '', k, hl, cx;
      for (i = 0; i < n; i++) { a = i * Math.PI / 4; [[14, -.2], [19, -.1], [19, .1], [14, .2]].forEach(function (p, j) { d += (i + j === 0 ? 'M' : 'L') + f1(24 + Math.cos(a + p[1] * 2) * p[0]) + ' ' + f1(24 + Math.sin(a + p[1] * 2) * p[0]); }); }
      for (k = -4; k <= 4; k += 4) { hl = Math.sqrt(64 - k * k) * .7071; cx = 24 + k * .7071; h += 'M' + f1(cx - hl) + ' ' + f1(cx + hl) + 'L' + f1(cx + hl) + ' ' + f1(cx - hl); }
      return NSV + ip(d + 'Z') + '<circle class="dr" pathLength="1" cx="24" cy="24" r="8"/>' + ip(h, 'r') + '</svg>';
    },
    crown: function () { return NSV + ip('M5 6v36') + ip('M5 18h11v12H5') + ip('M16 24h8') + ip('M24 12h14v24H24z') + ip('M29 17v14M33 17v14', 'r') + '</svg>'; },
    tweezers: function () { return NSV + '<g transform="rotate(38 24 24)">' + ip('M22 45L15 4') + ip('M26 45L33 4') + ip('M22 45h4') + ip('M15 4h5M33 4h-5') + ip('M18.5 27h11', 'r') + '</g></svg>'; },
    loupe: function () { return NSV + '<circle class="dr" pathLength="1" cx="20" cy="20" r="13"/>' + ip('M28 32l4-4 11 11-4 4z') + ip('M14 20h12M20 14v12', 'r') + '</svg>'; },
    balance: function () { return NSV + '<circle class="dr" pathLength="1" cx="24" cy="24" r="17"/>' + ip('M7 24h34') + ip(spiral(24, 24, 2, 11, 2.5, 40), 'r') + '<circle class="rf" cx="24" cy="24" r="2.5"/></svg>'; },
    stamp: function () { return NSV + ip('M7 7h34v34H7z') + ip('M14 25l7 7 13-15', 'r') + '</svg>'; }
  };
  var SV_IC = ['balance', 'gear', 'crown', 'tweezers'], ST_IC = ['loupe', 'screwdriver', 'tweezers', 'stamp'];
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  function renderServices() {
    $('#svc').innerHTML = D.services.map(function (s, i) {
      var x = s[lang];
      return '<article class="sv rv" style="--d:' + i + '"><span class="ic">' + ICONS[SV_IC[i]]() + '</span><span class="n">' + s.n + '</span><div class="tx"><h3>' + x.t + '</h3><p>' + x.d + '</p></div><div class="meta"><span>' + x.time + '</span><b>' + t('from') + fmt(s.price) + '</b></div></article>';
    }).join('');
    $('#steps').innerHTML = D.steps.map(function (s, i) {
      var x = s[lang];
      return '<div class="st rv" style="--d:' + i + '"><span class="ic">' + ICONS[ST_IC[i]]() + '</span><span class="num">' + p2(i + 1) + '</span><h3>' + x.t + '</h3><p>' + x.d + '</p></div>';
    }).join('');
    observeReveal();
  }
  function renderCatalog() {
    $('#cat').innerHTML = D.catalog.map(function (c, i) {
      var x = c[lang];
      return '<article class="it rv" data-type="' + c.type + '" style="--d:' + (i % 3) + '"><div class="fr"><div class="dim"><span>80 mm</span></div><div class="dimv"><span>100 mm</span></div><div class="ph">' + picture(c.img, x.n, '(max-width:620px) 92vw, (max-width:1020px) 45vw, 380px', true, 800, 1000) + '<i></i><span class="yr">' + c.year + '</span></div></div><div class="no">№ ' + p2(i + 1) + '</div><h3>' + x.n + '</h3><p>' + x.d + '</p><div class="row"><b>' + fmt(c.price) + '</b><a href="#contact" data-buy="' + c.id + '">' + t('ask') + '</a></div></article>';
    }).join('');
    $$('#cat .it').forEach(function (el) { el.classList.toggle('hide', filter !== 'all' && el.dataset.type !== filter); });
    $$('#cat [data-buy]').forEach(function (a) {
      a.addEventListener('click', function () {
        var c = D.catalog.filter(function (z) { return z.id == a.dataset.buy; })[0];
        $('#f-type').value = 'buy';
        $('#f-msg').value = t('interest') + c[lang].n + ', ' + c.year;
        resetForm();
      });
    });
    observeReveal();
  }
  function renderBA(setImgs) {
    var b = D.ba[baIdx], x = b[lang];
    if (setImgs !== false) {
      var set = function (id) { var im = $(id); im.src = 'img/' + b.img + '-1600.webp'; im.srcset = 'img/' + b.img + '-800.webp 800w, img/' + b.img + '-1600.webp 1600w'; im.sizes = '(max-width:1020px) 94vw, 780px'; im.alt = ''; };
      set('#ba-a'); set('#ba-b');
    }
    $('#ba-a').alt = x.t + ' — ' + t('after');
    $('#ba-n').textContent = '0' + (baIdx + 1) + ' / 0' + D.ba.length;
    $('#ba-t').textContent = x.t; $('#ba-d').textContent = x.d;
    $('#ba-tabs').innerHTML = D.ba.map(function (z, i) {
      return '<button type="button" data-k="' + i + '" aria-pressed="' + (i === baIdx) + '" aria-label="' + z[lang].t + '"><img src="img/' + z.img + '-800.webp" alt="" width="62" height="62" loading="lazy"></button>';
    }).join('');
  }
  function renderAll() { renderServices(); renderCatalog(); renderBA(false); }

  /* ---------- reveal ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;
  function observeReveal() {
    $$('.rv:not(.in)').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
  }

  /* ---------- чертёж механизма ---------- */
  var mov = $('#mov'), movbox = $('#movbox'), di = 0;
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  /* линия, которая прорисовывается (pathLength=1 + stroke-dashoffset) */
  function dr(tag, attrs, parent, step) {
    attrs.pathLength = 1; attrs['class'] = 'dr mv-l ' + (attrs['class'] || '');
    attrs.style = '--d:' + (di += (step == null ? 1 : step));
    return el(tag, attrs, parent);
  }
  function gearD(cx, cy, ro, n, depth, rot) {
    var rr = ro - depth, st = Math.PI * 2 / n, d = '', i, pts, a;
    for (i = 0; i < n; i++) {
      a = (rot || 0) + i * st;
      pts = [[rr, -.3], [ro, -.15], [ro, .15], [rr, .3]];
      d += pts.map(function (p, j) { return (i + j === 0 ? 'M' : 'L') + f1(cx + Math.cos(a + p[1] * st) * p[0]) + ' ' + f1(cy + Math.sin(a + p[1] * st) * p[0]); }).join('');
    }
    return d + 'Z';
  }
  function spokes(cx, cy, r0, r1, n, rot) {
    var d = '', i, a; for (i = 0; i < n; i++) { a = (rot || 0) + i * Math.PI * 2 / n; d += 'M' + f1(cx + Math.cos(a) * r0) + ' ' + f1(cy + Math.sin(a) * r0) + 'L' + f1(cx + Math.cos(a) * r1) + ' ' + f1(cy + Math.sin(a) * r1); }
    return d;
  }
  var K = 260;
  var P = { B: [171, 349], T: [302, 333], F: [362, 355], E: [409, 333], Fk: [446, 318], Bal: [368, 192] };
  function buildMovement() {
    var defs = el('defs', {}, mov), pat = el('pattern', { id: 'hch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#141414', 'stroke-width': 1.3 }, pat);
    var g = el('g', {}, mov), i, a, d;
    /* корпус в разрезе: штриховка */
    el('path', { d: 'M' + (K + 246) + ' ' + K + 'A246 246 0 1 0 ' + (K - 246) + ' ' + K + 'A246 246 0 1 0 ' + (K + 246) + ' ' + K + 'ZM' + (K + 238) + ' ' + K + 'A238 238 0 1 1 ' + (K - 238) + ' ' + K + 'A238 238 0 1 1 ' + (K + 238) + ' ' + K + 'Z', 'fill-rule': 'evenodd', fill: 'url(#hch)', stroke: 'none' }, g);
    dr('circle', { cx: K, cy: K, r: 246, 'class': 'mv-b' }, g);
    dr('circle', { cx: K, cy: K, r: 238 }, g);
    d = '';
    for (i = 0; i < 60; i++) { a = i * Math.PI / 30; var r2 = i % 5 === 0 ? 212 : 220; d += 'M' + f1(K + Math.sin(a) * 229) + ' ' + f1(K - Math.cos(a) * 229) + 'L' + f1(K + Math.sin(a) * r2) + ' ' + f1(K - Math.cos(a) * r2); }
    dr('path', { d: d, 'class': 'mv-t' }, g);
    dr('circle', { cx: K, cy: K, r: 205, 'class': 'mv-t' }, g, 2);
    /* заводная головка и стержень */
    dr('path', { d: 'M506 242h24v36h-24z', 'class': 'mv-f' }, g);
    dr('path', { d: 'M512 242v36M518 242v36M524 242v36', 'class': 'mv-t' }, g, 0);
    dr('path', { d: 'M456 255H506M456 265H506' }, g, 0);
    dr('circle', { cx: 440, cy: 260, r: 16 }, g);
    dr('path', { d: gearD(440, 260, 16, 10, 4), 'class': 'mv-t' }, g, 0);
    /* штриховка стенки барабана */
    var B = P.B;
    el('path', { d: 'M' + (B[0] + 66) + ' ' + B[1] + 'A66 66 0 1 0 ' + (B[0] - 66) + ' ' + B[1] + 'A66 66 0 1 0 ' + (B[0] + 66) + ' ' + B[1] + 'ZM' + (B[0] + 58) + ' ' + B[1] + 'A58 58 0 1 1 ' + (B[0] - 58) + ' ' + B[1] + 'A58 58 0 1 1 ' + (B[0] + 58) + ' ' + B[1] + 'Z', 'fill-rule': 'evenodd', fill: 'url(#hch)', stroke: 'none', 'class': 'spin', style: '--s:240s' }, g);
    /* колёсная передача */
    function wheel(c, ro, n, depth, spd, rev, extra) {
      var w = el('g', { 'class': 'spin' + (rev ? ' rev' : ''), style: '--s:' + spd + 's' }, g);
      dr('path', { d: gearD(c[0], c[1], ro, n, depth, .3) }, w, 3);
      extra(w);
      return w;
    }
    wheel(B, 76, 44, 5, 240, false, function (w) {
      dr('circle', { cx: B[0], cy: B[1], r: 66, 'class': 'mv-t' }, w, 0);
      dr('circle', { cx: B[0], cy: B[1], r: 58, 'class': 'mv-t' }, w, 0);
      dr('path', { d: spiral(B[0], B[1], 12, 52, 3.4, 90), 'class': 'mv-t' }, w, 3);
      dr('circle', { cx: B[0], cy: B[1], r: 10, 'class': 'mv-f' }, w, 0);
    });
    wheel([K, K], 50, 28, 4.5, 120, true, function (w) {
      dr('circle', { cx: K, cy: K, r: 38, 'class': 'mv-t' }, w, 0);
      dr('path', { d: spokes(K, K, 12, 38, 4, .4) }, w, 0);
    });
    wheel(P.T, 34, 20, 3.5, 60, false, function (w) {
      dr('circle', { cx: P.T[0], cy: P.T[1], r: 24, 'class': 'mv-t' }, w, 0);
      dr('path', { d: spokes(P.T[0], P.T[1], 8, 24, 3, 1) }, w, 0);
    });
    wheel(P.F, 30, 18, 3.5, 30, true, function (w) {
      dr('circle', { cx: P.F[0], cy: P.F[1], r: 20, 'class': 'mv-t' }, w, 0);
      dr('path', { d: spokes(P.F[0], P.F[1], 6, 20, 3, .2) }, w, 0);
    });
    wheel(P.E, 22, 15, 5, 14, false, function (w) {
      dr('circle', { cx: P.E[0], cy: P.E[1], r: 13, 'class': 'mv-t' }, w, 0);
    });
    /* анкерная вилка */
    var Fk = P.Fk;
    dr('path', { d: 'M436 322L370 216L379 211L451 314Z', 'class': 'mv-f' }, g, 3);
    dr('path', { d: 'M446 318L431.5 324.8M446 318L417.2 310.4M431.5 324.8l-3 5M417.2 310.4l-5-1', 'class': 'mv-b' }, g, 1);
    /* баланс и волосок */
    var Bl = P.Bal, bw = el('g', { 'class': 'osc' }, g);
    dr('circle', { cx: Bl[0], cy: Bl[1], r: 62, 'class': 'mv-b mv-f' }, bw, 3);
    dr('circle', { cx: Bl[0], cy: Bl[1], r: 54 }, bw, 0);
    dr('path', { d: spokes(Bl[0], Bl[1], 8, 54, 4, .3) }, bw, 0);
    dr('path', { d: spiral(Bl[0], Bl[1], 9, 44, 6.5, 130), 'class': 'mv-r mv-t' }, bw, 3);
    for (i = 0; i < 6; i++) { a = i * Math.PI / 3 + .2; el('circle', { cx: f1(Bl[0] + Math.cos(a) * 58), cy: f1(Bl[1] + Math.sin(a) * 58), r: 3, fill: '#141414' }, bw); }
    /* винты моста */
    [[150, 150], [235, 80], [440, 215], [275, 455]].forEach(function (p) {
      dr('circle', { cx: p[0], cy: p[1], r: 8, 'class': 'mv-f' }, g, 1);
      dr('path', { d: 'M' + (p[0] - 5) + ' ' + (p[1] + 5) + 'L' + (p[0] + 5) + ' ' + (p[1] - 5), 'class': 'mv-t' }, g, 0);
    });
    /* камни */
    [[K, K], P.T, P.F, P.E, P.Fk, P.Bal, P.B].forEach(function (p, j) {
      el('circle', { cx: p[0], cy: p[1], r: j === 5 ? 8 : 6.5, 'class': 'mv-rf', 'fill-opacity': 1 }, g);
    });
    /* линия разреза A—A */
    el('path', { d: 'M-30 ' + K + 'H500', 'class': 'cut' }, g);
    el('path', { d: 'M-24 ' + K + 'V240M-24 240l-6 9M-24 240l6 9M548 226V250M548 226l-6 9M548 226l6 9', 'class': 'cut', style: 'stroke-dasharray:none' }, g);
    var cm = el('text', { x: -24, y: 222, 'class': 'cut-m' }, g); cm.textContent = 'A';
    cm = el('text', { x: 548, y: 206, 'class': 'cut-m' }, g); cm.textContent = 'A';
    /* стрелки: живое время */
    var hg = el('g', { transform: 'translate(' + K + ' ' + K + ')' }, g);
    hHour = el('g', {}, hg); minH = el('g', {}, hg); secH = el('g', {}, hg);
    dr('path', { d: 'M-6 24L-6 -64L0 -90L6 -64L6 24Z', 'class': 'mv-f mv-b' }, hHour, 4);
    dr('path', { d: 'M-4.5 24L-4.5 -128L0 -184L4.5 -128L4.5 24Z', 'class': 'mv-f mv-b' }, minH, 2);
    dr('path', { d: 'M0 44V-206', 'class': 'mv-r mv-b', style: '--d:' + di }, secH, 0);
    el('circle', { cx: 0, cy: 36, r: 7, 'class': 'mv-rf' }, secH);
    el('circle', { r: 10, 'class': 'mv-l mv-f' }, hg); el('circle', { r: 4, fill: '#e8392b' }, hg);
    /* выноски 1–12 */
    var CO = [
      [1, -20, [516, 243]], [2, 165, [B[0] - 62, B[1] - 20]], [3, 230, [K + 50 * Math.cos(3.49), K + 50 * Math.sin(3.49)]],
      [4, 85, [P.T[0] - 6, P.T[1] + 33]], [5, 60, [P.F[0] + 10, P.F[1] + 28]], [6, 38, [P.E[0] + 17, P.E[1] + 14]],
      [7, 18, [449, 320]], [8, -50, [P.Bal[0] + 37, P.Bal[1] - 44]], [9, -85, [358, 164]],
      [10, 118, [P.T[0], P.T[1]]], [11, -105, [235, 80]], [12, 195, [K, K]]
    ];
    CO.forEach(function (c) {
      var an = c[1] * Math.PI / 180, cx = K + Math.cos(an) * 268, cy = K + Math.sin(an) * 268, tx = c[2][0], ty = c[2][1];
      var L = Math.sqrt(Math.pow(tx - cx, 2) + Math.pow(ty - cy, 2)), ux = (tx - cx) / L, uy = (ty - cy) / L;
      dr('path', { d: 'M' + f1(cx + ux * 15) + ' ' + f1(cy + uy * 15) + 'L' + f1(tx) + ' ' + f1(ty), 'class': 'mv-t' }, g, 1);
      el('circle', { cx: f1(tx), cy: f1(ty), r: 3.4, fill: '#e8392b', stroke: '#141414', 'stroke-width': 1 }, g);
      var co = el('g', { 'class': 'co', 'data-n': c[0], style: '--d:' + c[0] }, g);
      el('circle', { cx: f1(cx), cy: f1(cy), r: 15 }, co);
      var tt = el('text', { x: f1(cx), y: f1(cy) + 1, 'class': 'mv-n' }, co); tt.textContent = c[0];
    });
  }
  var hHour, minH, secH, lastSec = -1, dtime = $('#dtime'), rafId = 0, movVisible = true;
  buildMovement();
  /* время мастерской: Europe/Madrid (если Intl недоступен — местное) */
  var tzf = null;
  try { tzf = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric' }); } catch (e) {}
  function clock(n) {
    if (tzf) {
      var o = {}; tzf.formatToParts(n).forEach(function (x) { o[x.type] = +x.value; });
      return [o.hour % 24, o.minute, o.second];
    }
    return [n.getHours(), n.getMinutes(), n.getSeconds()];
  }
  function tick() {
    var n = new Date(), ms = n.getMilliseconds(), c = clock(n), s = c[2], m = c[1], h = c[0] % 12;
    var sf = reduced ? s : s + ms / 1000, mf = m + sf / 60, hf = h + mf / 60;
    secH.setAttribute('transform', 'rotate(' + (sf * 6).toFixed(2) + ')');
    minH.setAttribute('transform', 'rotate(' + (mf * 6).toFixed(2) + ')');
    hHour.setAttribute('transform', 'rotate(' + (hf * 30).toFixed(2) + ')');
    if (s !== lastSec) { lastSec = s; var p = function (x) { return (x < 10 ? '0' : '') + x; }; dtime.innerHTML = p(c[0]) + '<i>:</i>' + p(m) + '<i>:</i>' + p(s); }
    if (!reduced && movVisible) rafId = requestAnimationFrame(tick);
  }
  tick();
  if (reduced) setInterval(tick, 1000);
  else if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !movVisible) { movVisible = true; rafId = requestAnimationFrame(tick); }
      else if (!v) { movVisible = false; cancelAnimationFrame(rafId); }
      movbox.classList.toggle('paused', !v);
    }).observe(movbox);
  }
  /* линии чертежа начинают рисоваться, когда сайт показан (после входа) */
  function whenReady(fn) {
    if (root.classList.contains('ready')) return fn();
    var mo = new MutationObserver(function () { if (root.classList.contains('ready')) { mo.disconnect(); fn(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  whenReady(function () { setTimeout(function () { movbox.classList.add('in'); }, 150); });
  /* выноски <-> легенда */
  ['mouseover', 'mouseout'].forEach(function (ev) {
    var on = ev === 'mouseover';
    $('#legend').addEventListener(ev, function (e) { var li = e.target.closest('li'); if (li) { var c = $('.co[data-n="' + li.dataset.n + '"]', mov); if (c) c.classList.toggle('hot', on); } });
    mov.addEventListener(ev, function (e) { var c = e.target.closest('.co'); if (c) { var l = $('#legend li[data-n="' + c.getAttribute('data-n') + '"]'); if (l) l.classList.toggle('hot', on); } });
  });

  /* ---------- menu ---------- */
  var burger = $('#burger');
  function menu(open) { root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); }
  burger.addEventListener('click', function () { menu(!root.classList.contains('menu-open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  matchMedia('(min-width:821px)').addEventListener('change', function (e) { if (e.matches) menu(false); });

  /* ---------- language ---------- */
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { lang = b.dataset.lang; try { localStorage.setItem('wm-lang', lang); } catch (e) {} applyLang(); });
  });

  /* ---------- before / after ---------- */
  var ba = $('#ba'), bh = $('#ba-h'), pos = 50;
  function setPos(p) {
    pos = Math.max(0, Math.min(100, p));
    ba.style.setProperty('--p', pos + '%');
    ba.style.setProperty('--px', (ba.clientWidth * pos / 100) + 'px');
    bh.setAttribute('aria-valuenow', Math.round(pos));
  }
  function fromEvent(e) { var r = ba.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100); }
  var dragging = false;
  ba.addEventListener('pointerdown', function (e) { dragging = true; try { ba.setPointerCapture(e.pointerId); } catch (x) {} fromEvent(e); });
  ba.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { ba.addEventListener(n, function () { dragging = false; }); });
  bh.addEventListener('keydown', function (e) {
    var k = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -100, End: 100 }[e.key];
    if (k) { e.preventDefault(); setPos(e.key === 'Home' ? 0 : e.key === 'End' ? 100 : pos + k); }
  });
  window.addEventListener('resize', function () { setPos(pos); });
  $('#ba-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    baIdx = +b.dataset.k; renderBA(); setPos(50);
  });
  setPos(50); 
  (function hint() {
    if (reduced || !io) return;
    var done = false;
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting || done) return; done = true; o.disconnect();
      var t0 = performance.now();
      (function f(now) {
        var k = (now - t0) / 2200; if (k >= 1 || dragging) return setPos(dragging ? pos : 50);
        setPos(50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k)); requestAnimationFrame(f);
      })(t0);
    }, { threshold: .5 }).observe(ba);
  })();

  /* ---------- catalog filter ---------- */
  $('#chips').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.f;
    $$('#chips button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    var items = $$('#cat .it');
    items.forEach(function (i) { i.classList.add('fade'); });
    setTimeout(function () {
      items.forEach(function (i) { i.classList.toggle('hide', filter !== 'all' && i.dataset.type !== filter); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { items.forEach(function (i) { i.classList.remove('fade'); }); }); });
    }, reduced ? 0 : 260);
  });

  /* ---------- form ---------- */
  var form = $('#form'), thanks = $('#thanks');
  function resetForm() { thanks.classList.remove('show'); form.style.display = ''; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    [['#f-name', function (v) { return v.trim().length > 1; }], ['#f-tel', function (v) { return v.replace(/\D/g, '').length >= 6; }]].forEach(function (c) {
      var inp = $(c[0]), good = c[1](inp.value); inp.parentNode.classList.toggle('err', !good); inp.setAttribute('aria-invalid', !good);
      if (!good && ok) { inp.focus(); ok = false; }
    });
    if (!ok) return;
    form.style.display = 'none'; thanks.classList.add('show'); thanks.focus();
    form.reset();
  });
  $$('#form input').forEach(function (i) { i.addEventListener('input', function () { i.parentNode.classList.remove('err'); i.removeAttribute('aria-invalid'); }); });
  $('#again').addEventListener('click', function () { resetForm(); $('#f-name').focus(); });

  /* ---------- start ---------- */
  if (lang !== 'ru') applyLang(); else renderAll();
  $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang); });
  renderBA(true);
  observeReveal();
})();
