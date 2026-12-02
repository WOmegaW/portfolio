/* ABYSSAL — логика, моушн, переводы RU/ES/EN. Без сборщиков. Контент — в data.js, графика WebGL — в gl.js (window.AbyssGL). */
(function () {
  'use strict';
  var D = window.ABYSS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };

  /* ---------- переводы ---------- */
  var I18N = {
    ru: {
      'nav.back': 'Портфолио', 'nav.backal': 'Назад к портфолио', 'nav.apply': 'Заявка', 'lang.al': 'Язык',
      'tele.a1': 'Волна', 'tele.v1': '0,6 м', 'tele.a2': 'Ветер', 'tele.v2': '4 уз', 'tele.a3': 'Вода', 'tele.v3': '18 °C', 'tele.a4': 'Видимость', 'tele.v4': '30 м',
      'hud.m': 'м', 'hud.atm': 'атм',
      'hero.kick': 'Глубоководные экспедиции', 'hero.cap': 'Поверхность · 0 м',
      'hero.lead': 'Спускаемся туда, где заканчивается свет: обитаемый батискаф, три кресла в экипаже и 11 000 метров воды над головой.',
      'hero.cta1': 'Заказать погружение', 'hero.cta2': 'Начать спуск',
      'hero.st1': 'погружений', 'hero.st2': 'экспедиций', 'hero.st3': 'рекорд глубины',
      'tk.1': 'Погружения|Экспедиции|Батискаф ABY-11|Научные миссии|11 000 метров|Малага · Азоры · Тихий океан',
      'tk.2': 'Свет угасает|200 метров|Сумеречная зона|Синий в чёрный',
      'tk.3': 'Течение|Тишина|Давление растёт|Ещё глубже',
      'tk.4': 'Дно океана|11 000 м|Ждём вас|ABYSSAL',
      's1.tag': '200 м · Сумеречная зона', 's1.title': 'Сумеречная|зона',
      's1.lead': 'Здесь заканчивается солнце. Первые миссии учебные: вы привыкаете к воде, давлению и тишине, прежде чем спуститься в настоящую темноту.',
      's1.t1': 'света исчезает', 's1.t2': 'температура воды', 's1.t3': 'давление на 200 м',
      's2.tag': '1000 м · Полночная зона', 's2.title': 'Полночная|зона',
      's2.lead': 'Солнечный свет сюда не доходит никогда. Единственные огни здесь собственные: три из четырёх обитателей зоны светятся сами. Выключаем прожекторы, и океан оживает.',
      's2.c1': 'Осьминог Дамбо', 's2.c2': 'Кашалот', 's2.f1': 'видов светятся', 's2.f2': 'lux солнечного света', 's2.f3': 'атм давления',
      's2.hint': 'Ведите курсором или пальцем: существа тянутся к свету',
      's3.tag': '4000 м · Батискаф', 's3.title': 'ABY-11',
      's3.lead': 'Титановая сфера, три кресла и прожекторы на 120 000 люмен. Собран вручную в Малаге, каждый шов проверен рентгеном.',
      's4.tag': '6000 м · Экспедиции', 's4.title': 'Куда|нырнуть',
      's4.lead': 'Шесть маршрутов на 2027 год. Места ограничены: на борту всего три кресла, и каждое для вас.',
      'hz.prev': 'Предыдущая экспедиция', 'hz.next': 'Следующая экспедиция',
      'card.from': 'за место', 'card.apply': 'Заявка', 'card.days': 'дн.', 'card.depth': 'глубина',
      's5.tag': '11 000 м · Бездна', 's5.title': 'Ваше|погружение',
      's5.lead': 'Оставьте заявку: куратор свяжется в течение суток, подберёт экспедицию и расскажет о подготовке.',
      'f.name': 'Имя', 'f.name.ph': 'Анна Иванова', 'f.mail': 'Почта', 'f.mail.ph': 'name@mail.com',
      'f.exp': 'Экспедиция', 'f.seats': 'Мест', 'f.minus': 'Меньше', 'f.plus': 'Больше',
      'f.date': 'Желаемый месяц', 'f.msg': 'Пожелания', 'f.msg.ph': 'Опыт, особые пожелания…',
      'f.consent': 'Согласен на обработку данных (демо: данные никуда не отправляются)',
      'f.total': 'Итого', 'f.send': 'Отправить заявку',
      'e.name': 'Введите имя (от 2 букв)', 'e.mail': 'Проверьте адрес почты', 'e.consent': 'Нужно ваше согласие',
      'ok.t': 'Заявка принята', 'ok.p': 'Это демо-сайт: письмо не отправлено. В настоящей экспедиции куратор написал бы вам в течение суток.', 'ok.again': 'Ещё одна заявка', 'ok.code': 'Номер заявки',
      'foot.tag': 'Глубоководные экспедиции в обитаемом батискафе.', 'foot.base': 'База',
      'foot.addr': 'Порт Малаги, мол 2<br>29016 Малага, Испания', 'foot.contact': 'Контакты',
      'foot.demo': 'Концепт, компания вымышлена.', 'foot.back': '← Портфолио',
      'zone.0': 'Поверхность', 'zone.1': 'Сумеречная зона', 'zone.2': 'Полночная зона', 'zone.3': 'Батискаф', 'zone.4': 'Экспедиции', 'zone.5': 'Бездна',
      'doc.title': 'ABYSSAL — глубоководные экспедиции'
    },
    es: {
      'nav.back': 'Portafolio', 'nav.backal': 'Volver al portafolio', 'nav.apply': 'Reservar', 'lang.al': 'Idioma',
      'tele.a1': 'Oleaje', 'tele.v1': '0,6 m', 'tele.a2': 'Viento', 'tele.v2': '4 nudos', 'tele.a3': 'Agua', 'tele.v3': '18 °C', 'tele.a4': 'Visibilidad', 'tele.v4': '30 m',
      'hud.m': 'm', 'hud.atm': 'atm',
      'hero.kick': 'Expediciones a las profundidades', 'hero.cap': 'Superficie · 0 m',
      'hero.lead': 'Descendemos hasta donde termina la luz: un batiscafo tripulado, tres asientos y 11 000 metros de agua sobre su cabeza.',
      'hero.cta1': 'Reservar inmersión', 'hero.cta2': 'Empezar el descenso',
      'hero.st1': 'inmersiones', 'hero.st2': 'expediciones', 'hero.st3': 'récord de profundidad',
      'tk.1': 'Inmersiones|Expediciones|Batiscafo ABY-11|Misiones científicas|11 000 metros|Málaga · Azores · Pacífico',
      'tk.2': 'La luz se apaga|200 metros|Zona crepuscular|Del azul al negro',
      'tk.3': 'Corriente|Silencio|La presión crece|Más profundo',
      'tk.4': 'Fondo del océano|11 000 m|Le esperamos|ABYSSAL',
      's1.tag': '200 m · Zona crepuscular', 's1.title': 'Zona|crepuscular',
      's1.lead': 'Aquí se acaba el sol. Las primeras misiones son de aprendizaje: se acostumbra al agua, a la presión y al silencio antes de entrar en la oscuridad de verdad.',
      's1.t1': 'de luz desaparece', 's1.t2': 'temperatura del agua', 's1.t3': 'presión a 200 m',
      's2.tag': '1000 m · Zona de medianoche', 's2.title': 'Zona de|medianoche',
      's2.lead': 'La luz del sol nunca llega hasta aquí. Las únicas luces son propias: tres de cada cuatro habitantes brillan solos. Apagamos los focos y el océano cobra vida.',
      's2.c1': 'Pulpo Dumbo', 's2.c2': 'Cachalote', 's2.f1': 'especies brillan', 's2.f2': 'lux de luz solar', 's2.f3': 'atm de presión',
      's2.hint': 'Mueva el cursor o el dedo: las criaturas buscan la luz',
      's3.tag': '4000 m · Batiscafo', 's3.title': 'ABY-11',
      's3.lead': 'Esfera de titanio, tres asientos y focos de 120 000 lúmenes. Montado a mano en Málaga, cada soldadura revisada con rayos X.',
      's4.tag': '6000 m · Expediciones', 's4.title': 'Dónde|sumergirse',
      's4.lead': 'Seis rutas para 2027. Plazas limitadas: a bordo solo hay tres asientos, y cada uno es para usted.',
      'hz.prev': 'Expedición anterior', 'hz.next': 'Expedición siguiente',
      'card.from': 'por plaza', 'card.apply': 'Reservar', 'card.days': 'días', 'card.depth': 'profundidad',
      's5.tag': '11 000 m · Abismo', 's5.title': 'Su|inmersión',
      's5.lead': 'Deje su solicitud: un asesor le contactará en 24 horas, elegirá la expedición y le explicará la preparación.',
      'f.name': 'Nombre', 'f.name.ph': 'Ana García', 'f.mail': 'Correo', 'f.mail.ph': 'nombre@correo.com',
      'f.exp': 'Expedición', 'f.seats': 'Plazas', 'f.minus': 'Menos', 'f.plus': 'Más',
      'f.date': 'Mes deseado', 'f.msg': 'Comentarios', 'f.msg.ph': 'Experiencia, deseos especiales…',
      'f.consent': 'Acepto el tratamiento de datos (demo: no se envía nada)',
      'f.total': 'Total', 'f.send': 'Enviar solicitud',
      'e.name': 'Escriba su nombre (mín. 2 letras)', 'e.mail': 'Revise el correo', 'e.consent': 'Necesitamos su consentimiento',
      'ok.t': 'Solicitud recibida', 'ok.p': 'Es un sitio de demostración: no se ha enviado nada. En una expedición real, un asesor le escribiría en 24 horas.', 'ok.again': 'Otra solicitud', 'ok.code': 'Número de solicitud',
      'foot.tag': 'Expediciones a las profundidades en batiscafo tripulado.', 'foot.base': 'Base',
      'foot.addr': 'Puerto de Málaga, muelle 2<br>29016 Málaga, España', 'foot.contact': 'Contacto',
      'foot.demo': 'Concepto: la empresa es ficticia.', 'foot.back': '← Portafolio',
      'zone.0': 'Superficie', 'zone.1': 'Zona crepuscular', 'zone.2': 'Zona de medianoche', 'zone.3': 'Batiscafo', 'zone.4': 'Expediciones', 'zone.5': 'Abismo',
      'doc.title': 'ABYSSAL — expediciones a las profundidades'
    },
    en: {
      'nav.back': 'Portfolio', 'nav.backal': 'Back to portfolio', 'nav.apply': 'Book', 'lang.al': 'Language',
      'tele.a1': 'Swell', 'tele.v1': '0.6 m', 'tele.a2': 'Wind', 'tele.v2': '4 kn', 'tele.a3': 'Water', 'tele.v3': '18 °C', 'tele.a4': 'Visibility', 'tele.v4': '30 m',
      'hud.m': 'm', 'hud.atm': 'atm',
      'hero.kick': 'Deep-sea expeditions', 'hero.cap': 'Surface · 0 m',
      'hero.lead': 'We descend to where the light ends: a crewed submersible, three seats and 11,000 metres of water above your head.',
      'hero.cta1': 'Book a dive', 'hero.cta2': 'Start descending',
      'hero.st1': 'dives', 'hero.st2': 'expeditions', 'hero.st3': 'depth record',
      'tk.1': 'Dives|Expeditions|Submersible ABY-11|Science missions|11,000 metres|Malaga · Azores · Pacific',
      'tk.2': 'The light fades|200 metres|Twilight zone|Blue into black',
      'tk.3': 'Current|Silence|Pressure rising|Deeper still',
      'tk.4': 'Ocean floor|11,000 m|We await you|ABYSSAL',
      's1.tag': '200 m · Twilight zone', 's1.title': 'Twilight|zone',
      's1.lead': 'The sun ends here. The first missions are training dives: you get used to the water, the pressure and the silence before entering real darkness.',
      's1.t1': 'of light gone', 's1.t2': 'water temperature', 's1.t3': 'pressure at 200 m',
      's2.tag': '1000 m · Midnight zone', 's2.title': 'Midnight|zone',
      's2.lead': 'Sunlight never reaches this far. The only lights are living ones: three in four creatures here glow on their own. We switch off the floodlights and the ocean comes alive.',
      's2.c1': 'Dumbo octopus', 's2.c2': 'Sperm whale', 's2.f1': 'species glow', 's2.f2': 'lux of sunlight', 's2.f3': 'atm pressure',
      's2.hint': 'Move the cursor or your finger: the creatures reach for the light',
      's3.tag': '4000 m · Submersible', 's3.title': 'ABY-11',
      's3.lead': 'A titanium sphere, three seats and 120,000-lumen floodlights. Hand-built in Malaga, every weld X-rayed.',
      's4.tag': '6000 m · Expeditions', 's4.title': 'Where to|dive',
      's4.lead': 'Six routes for 2027. Places are limited: there are only three seats aboard, and each one is for you.',
      'hz.prev': 'Previous expedition', 'hz.next': 'Next expedition',
      'card.from': 'per seat', 'card.apply': 'Book', 'card.days': 'days', 'card.depth': 'depth',
      's5.tag': '11,000 m · Abyss', 's5.title': 'Your|dive',
      's5.lead': 'Send a request: a curator will reply within 24 hours, pick the expedition and walk you through the preparation.',
      'f.name': 'Name', 'f.name.ph': 'Anna Smith', 'f.mail': 'Email', 'f.mail.ph': 'name@mail.com',
      'f.exp': 'Expedition', 'f.seats': 'Seats', 'f.minus': 'Fewer', 'f.plus': 'More',
      'f.date': 'Preferred month', 'f.msg': 'Notes', 'f.msg.ph': 'Experience, special requests…',
      'f.consent': 'I agree to data processing (demo: nothing is sent)',
      'f.total': 'Total', 'f.send': 'Send request',
      'e.name': 'Enter your name (2+ letters)', 'e.mail': 'Check the email address', 'e.consent': 'Your consent is required',
      'ok.t': 'Request received', 'ok.p': 'This is a demo site: nothing was sent. On a real expedition a curator would write to you within 24 hours.', 'ok.again': 'Another request', 'ok.code': 'Request number',
      'foot.tag': 'Deep-sea expeditions in a crewed submersible.', 'foot.base': 'Base',
      'foot.addr': 'Port of Malaga, pier 2<br>29016 Malaga, Spain', 'foot.contact': 'Contact',
      'foot.demo': 'Concept: the company is fictional.', 'foot.back': '← Portfolio',
      'zone.0': 'Surface', 'zone.1': 'Twilight zone', 'zone.2': 'Midnight zone', 'zone.3': 'Submersible', 'zone.4': 'Expeditions', 'zone.5': 'Abyss',
      'doc.title': 'ABYSSAL — deep-sea expeditions'
    }
  };
  var LOCALE = { ru: 'ru-RU', es: 'es-ES', en: 'en-GB' };
  var lang = 'en';
  try {
    var st = localStorage.getItem('abyss-lang');
    if (st && I18N[st]) lang = st;
    else { var nl = (navigator.language || 'en').slice(0, 2); if (I18N[nl]) lang = nl; }
  } catch (e) {}
  var T = function (k) { var v = I18N[lang][k]; return v == null ? k : v; };
  var L = function (o) { return o[lang] || o.en; };
  var money = function (v) { try { return new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency: D.currency, maximumFractionDigits: 0 }).format(v); } catch (e) { return '€' + fmt(v); } };
  var monthName = function (ym) {
    var p = ym.split('-'); var s = new Intl.DateTimeFormat(LOCALE[lang], { month: 'long', year: 'numeric' }).format(new Date(+p[0], +p[1] - 1, 15));
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  var seatsText = function (n) {
    if (lang === 'ru') return n + (n === 1 ? ' место' : n < 5 ? ' места' : ' мест');
    if (lang === 'es') return n + (n === 1 ? ' plaza' : ' plazas');
    return n + (n === 1 ? ' seat left' : ' seats left');
  };

  /* ---------- окружение ---------- */
  var rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var RM = rmq.matches;
  var desk = function () { return window.innerWidth > 900; };
  var finePtr = window.matchMedia('(pointer:fine)').matches;
  var vw = window.innerWidth, vh = window.innerHeight;

  /* ---------- WebGL (gl.js) ---------- */
  var GL = (typeof AbyssGL !== 'undefined') ? AbyssGL : null;
  var glOK = false;
  try { glOK = !!(GL && GL.init({ water: $('#gl-water'), deep: $('#gl-deep') })); } catch (e) { glOK = false; }
  document.body.classList.add(glOK ? 'glok' : 'nogl');
  var glCall = function (fn, a, b, c) { if (glOK) { try { GL[fn](a, b, c); } catch (e) {} } };
  glCall('setReducedMotion', RM);
  rmq.addEventListener && rmq.addEventListener('change', function (e) { RM = e.matches; glCall('setReducedMotion', RM); });
  document.addEventListener('visibilitychange', function () { glCall(document.hidden ? 'pause' : 'resume'); });

  /* ---------- текст: побуквенное раскрытие ---------- */
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var charsHTML = function (word, idx) { return '<span class="w">' + word.split('').map(function (c) { return '<span class="ch"><i style="--i:' + (idx.n++) + '">' + esc(c) + '</i></span>'; }).join('') + '</span>'; };
  function splitText(el, text) {
    var idx = { n: 0 };
    el.setAttribute('aria-label', text.replace(/\|/g, ' '));
    el.innerHTML = text.split('|').map(function (line) {
      return '<span class="ln" aria-hidden="true">' + line.split(' ').map(function (w) { return charsHTML(w, idx); }).join(' ') + '</span>';
    }).join('');
  }
  function splitHero() {
    var idx = { n: 0 };
    $$('#mega .ln').forEach(function (ln) { ln.setAttribute('aria-hidden', 'true'); ln.innerHTML = charsHTML(ln.getAttribute('data-w'), idx); });
  }

  /* ---------- статика, привязанная к языку ---------- */
  var binds = [];
  var bind = function (el, fn) { binds.push([el, fn]); el.textContent = fn(); };
  var mk = function (tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  var img = function (name, sizes, lazy) {
    var i = new Image(); i.src = 'img/' + name + '.webp'; i.srcset = 'img/' + name + '.webp 800w, img/' + name + '-l.webp 1600w'; i.sizes = sizes; i.alt = ''; i.decoding = 'async';
    if (lazy) i.loading = 'lazy'; return i;
  };

  /* миссии 200 м */
  var mgrid = $('#mgrid'), pars = [];
  var mPar = [-0.05, 0.09, -0.1, 0.05];
  D.missions.forEach(function (m, i) {
    var c = mk('article', 'mcard mask m' + (i + 1)); c.style.setProperty('--d', (i * 120) + 'ms');
    c.setAttribute('data-par', mPar[i % 4]);
    c.appendChild(img(m.img, '(max-width:900px) 90vw, 40vw', true));
    var t = mk('div', 'in-t', c);
    mk('span', 'tag', t).textContent = m.tag + ' · 200 M';
    bind(mk('h3', '', t), function () { return L(m.name); });
    bind(mk('p', '', t), function () { return L(m.text); });
    var meta = mk('div', 'meta', t);
    bind(mk('span', 'chip am', meta), function () { return m.depth + ' ' + T('hud.m'); });
    bind(mk('span', 'chip', meta), function () { return m.hours + ' ' + (lang === 'ru' ? 'ч' : 'h'); });
    mgrid.insertBefore(c, mgrid.firstChild ? mgrid.lastElementChild : null);
  });
  /* порядок в сетке: карточки, затем плитка со статистикой уже в разметке */

  /* характеристики батискафа */
  var specsEl = $('#specs'), specDone = [], specNodes = [];
  D.specs.forEach(function (s, i) {
    var c = mk('div', 'spec', specsEl);
    mk('span', 'n', c).textContent = '0' + s.n;
    var b = mk('b', '', c); var v = mk('span', 'v', b); v.textContent = '0'; var u = mk('small', '', b);
    bind(u, function () { return L(s.unit); });
    var l = mk('span', 'l', c); bind(l, function () { return L(s.label); });
    specNodes.push({ el: c, v: v, val: s.value, n: s.n });
  });
  function revealSpec(i) {
    if (specDone[i]) return; specDone[i] = true;
    var s = specNodes[i]; s.el.classList.add('on');
    var bd = $('.bd[data-b="' + s.n + '"]'); bd && bd.classList.add('on');
    countTo(s.v, s.val, 1500);
  }

  /* экспедиции 6000 м */
  var hzt = $('#hzt'), cards = [];
  D.expeditions.forEach(function (x, i) {
    var c = mk('article', 'xcard', hzt); c.dataset.id = x.id;
    var ph = mk('div', 'ph', c); ph.appendChild(img(x.img, '(max-width:900px) 85vw, 36vw', true));
    var tr = mk('div', 'top-r', c);
    var dp = mk('div', 'dp', tr); dp.appendChild(document.createTextNode(fmt(x.depth)));
    var sm = mk('small', '', dp); bind(sm, function () { return T('hud.m') + ' · ' + L(x.place); });
    bind(mk('span', 'chip am', tr), function () { return seatsText(x.seats); });
    var bd = mk('div', 'body', c);
    bind(mk('h3', '', bd), function () { return L(x.name); });
    bind(mk('p', '', bd), function () { return L(x.text); });
    var meta = mk('div', 'meta', bd); meta.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    bind(mk('span', 'chip', meta), function () { return x.days + ' ' + T('card.days'); });
    bind(mk('span', 'chip', meta), function () { return monthName(x.date); });
    var ft = mk('div', 'foot', bd);
    var pr = mk('div', 'price', ft); var pv = mk('span', '', pr); pv.textContent = money(x.price);
    binds.push([pv, function () { return money(x.price); }]);
    var ps = mk('small', '', pr); bind(ps, function () { return T('card.from'); });
    var btn = mk('button', 'btn amb', ft); btn.type = 'button'; btn.setAttribute('data-mag', '');
    bind(btn, function () { return T('card.apply'); });
    btn.addEventListener('click', function () { chooseExp(x.id); goTo($('#apply'), true); });
    cards.push({ el: c, img: $('img', ph) });
  });
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  $('.hz-ui .cnt small').textContent = '/ ' + pad2(cards.length);

  /* ---------- применение языка ---------- */
  function applyLang(first) {
    document.documentElement.lang = lang;
    document.title = T('doc.title');
    $$('[data-i]').forEach(function (el) {
      var v = T(el.getAttribute('data-i'));
      if (el.hasAttribute('data-split')) splitText(el, v);
      else el.innerHTML = v;
    });
    $$('[data-i-ph]').forEach(function (el) { el.placeholder = T(el.getAttribute('data-i-ph')); });
    $$('[data-i-al]').forEach(function (el) { el.setAttribute('aria-label', T(el.getAttribute('data-i-al'))); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    binds.forEach(function (b) { b[0].textContent = b[1](); });
    buildSelects();
    renderTotal(); renderErrors();
    buildMarquees();
    if (!first) {
      $$('[data-split]').forEach(function (el) { if (revealed.has(el)) el.classList.add('in'); });
      relayout();
    }
    lastDepthTxt = ''; lastZone = -1;
  }
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      lang = b.dataset.lang; try { localStorage.setItem('abyss-lang', lang); } catch (e) {}
      applyLang(false);
    });
  });

  /* ---------- бегущие строки ---------- */
  var mqs = [];
  function buildMarquees() {
    mqs = $$('[data-mq]').map(function (el) {
      var items = T(el.dataset.mq).split('|'), big = el.classList.contains('mq-big');
      el.textContent = '';
      var tr = mk('div', 'mq-t', el);
      var setHTML = function () { return items.map(function (t, k) { return '<span' + (big && k % 2 === 0 ? ' class="f"' : '') + '>' + esc(t) + '</span>'; }).join(''); };
      tr.innerHTML = setHTML();
      var w1 = tr.scrollWidth || 1;
      var copies = Math.max(2, Math.ceil((window.innerWidth * 2) / w1) + 1);
      var html = ''; for (var i = 0; i < copies; i++) html += setHTML();
      tr.innerHTML = html;
      return { el: el, tr: tr, w1: w1, x: 0, dir: +el.dataset.dir || -1, speed: +el.dataset.speed || 50, vis: true };
    });
  }
  if ('IntersectionObserver' in window) {
    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { mqs.forEach(function (m) { if (m.el === e.target) m.vis = e.isIntersecting; }); });
    }, { rootMargin: '100px' });
    var mqObserve = function () { mqs.forEach(function (m) { mio.observe(m.el); }); };
  }

  /* ---------- счётчики ---------- */
  function countTo(el, to, dur, pre, suf) {
    pre = pre || ''; suf = suf || '';
    if (RM || to === 0) { el.textContent = pre + fmt(to) + suf; return; }
    var t0 = performance.now();
    (function step(t) {
      var p = clamp((t - t0) / dur, 0, 1), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = pre + fmt(to * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- reveal ---------- */
  var revealed = new Set();
  var rio = null;
  function observeReveal() {
    var els = $$('[data-reveal], .mask, [data-split], #mega, [data-count]');
    if (!('IntersectionObserver' in window) || RM) { els.forEach(show); return; }
    var cb = function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); o.unobserve(e.target); } }); };
    var io1 = new IntersectionObserver(cb, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    var io0 = new IntersectionObserver(cb, { threshold: 0, rootMargin: '0px 0px -10% 0px' }); // у масок clip-path: площадь пересечения почти нулевая
    els.forEach(function (el) { (el.classList.contains('mask') ? io0 : io1).observe(el); });
  }
  function show(el) {
    revealed.add(el); el.classList.add('in');
    if (el.hasAttribute('data-count')) countTo(el, +el.dataset.count, 1800, el.dataset.pre, el.dataset.suf);
  }

  /* ---------- форма ---------- */
  var fExp = $('#f-exp'), fDate = $('#f-date'), seatsV = $('#st-v'), seats = 1, errState = {};
  function expById(id) { for (var i = 0; i < D.expeditions.length; i++) if (D.expeditions[i].id === id) return D.expeditions[i]; return D.expeditions[0]; }
  function buildSelects() {
    var cur = fExp.value || D.expeditions[0].id; fExp.innerHTML = '';
    D.expeditions.forEach(function (x) { var o = mk('option', '', fExp); o.value = x.id; o.textContent = L(x.name) + ' — ' + money(x.price); });
    fExp.value = cur;
    var cd = fDate.value || expById(cur).date; fDate.innerHTML = '';
    for (var m = 1; m <= 12; m++) { var ym = '2027-' + pad2(m); var o = mk('option', '', fDate); o.value = ym; o.textContent = monthName(ym); }
    fDate.value = cd;
  }
  function chooseExp(id) { fExp.value = id; fDate.value = expById(id).date; clampSeats(); renderTotal(); }
  function clampSeats() { var mx = expById(fExp.value).seats; seats = clamp(seats, 1, mx); seatsV.textContent = seats; }
  function renderTotal() { $('#tot').textContent = money(expById(fExp.value).price * seats); }
  fExp.addEventListener('change', function () { fDate.value = expById(fExp.value).date; clampSeats(); renderTotal(); });
  $('#st-m').addEventListener('click', function () { seats--; clampSeats(); renderTotal(); });
  $('#st-p').addEventListener('click', function () { seats++; clampSeats(); renderTotal(); });
  function renderErrors() { $$('.err').forEach(function (e) { var k = e.dataset.err; e.textContent = errState[k] ? T('e.' + k) : ''; }); }
  function setBad(k, on) {
    errState[k] = on;
    var inp = k === 'name' ? $('#f-name') : k === 'mail' ? $('#f-mail') : $('#f-ok');
    inp.closest('.fld').classList.toggle('bad', on); inp.setAttribute('aria-invalid', on ? 'true' : 'false');
    renderErrors();
  }
  ['name', 'mail', 'ok'].forEach(function (id) {
    var el = $('#f-' + id); var k = id === 'ok' ? 'consent' : id;
    el.addEventListener(id === 'ok' ? 'change' : 'input', function () { if (errState[k]) setBad(k, false); });
  });
  var form = $('#form'), okBox = $('#ok');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    var n = $('#f-name').value.trim(); var ml = $('#f-mail').value.trim();
    var vN = n.length >= 2, vM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ml), vC = $('#f-ok').checked;
    setBad('name', !vN); setBad('mail', !vM); setBad('consent', !vC);
    if (!vN) bad.push($('#f-name')); else if (!vM) bad.push($('#f-mail')); else if (!vC) bad.push($('#f-ok'));
    if (bad.length) { bad[0].focus(); return; }
    $('#okc').textContent = T('ok.code') + ' ABY-' + String(Math.floor(1000 + Math.random() * 9000));
    form.hidden = true; okBox.classList.add('show'); okBox.focus();
  });
  $('#again').addEventListener('click', function () {
    form.reset(); seats = 1; buildSelects(); clampSeats(); renderTotal();
    okBox.classList.remove('show'); form.hidden = false; $('#f-name').focus();
  });

  /* ---------- раскладка и измерения ---------- */
  var secs = ['s0', 's1', 's2', 's3', 's4', 's5'].map(function (id) { return document.getElementById(id); });
  var tops = [], docH = 1, maxScroll = 1, hzDist = 0, hzTop = 0, hzH = 1, bTop = 0, bH = 1, parList = [];
  var rail = $('#hud .rail'), railB = $('#hud .rail b'), railH = 1, ticks = [];
  var absTop = function (el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  function layout() {
    vw = window.innerWidth; vh = window.innerHeight;
    var d = desk();
    // горизонтальная секция
    if (d) {
      hzDist = Math.max(0, hzt.scrollWidth - vw);
      var want = Math.round(hzDist + vh * 1.05);
      if (Math.abs((secs[4].offsetHeight) - want) > 1) secs[4].style.height = want + 'px';
    } else { secs[4].style.height = ''; hzt.style.transform = ''; hzDist = 0; }
    tops = secs.map(function (s) { return s.offsetTop; });
    docH = document.documentElement.scrollHeight; maxScroll = Math.max(1, docH - vh);
    hzTop = tops[4]; hzH = secs[4].offsetHeight; bTop = tops[3]; bH = secs[3].offsetHeight;
    parList = $$('[data-par]').map(function (el) {
      var o = { el: el, s: parseFloat(el.dataset.par), top: absTop(el), h: el.offsetHeight };
      // у вложенных в position:absolute элементов считаем по родителю
      if (el.tagName === 'IMG') { var p = el.parentElement; o.top = absTop(p); o.h = p.offsetHeight; }
      return o;
    });
    railH = rail.clientHeight || 1;
    // деления шкалы
    ticks.forEach(function (t) { t.el.style.top = (clamp(tops[t.i] / maxScroll, 0, 1) * 100) + '%'; });
    glCall('resize');
  }
  function relayout() { requestAnimationFrame(function () { buildMarquees(); mqObserve && mqObserve(); layout(); }); }
  // деления шкалы (один раз)
  D.zones.forEach(function (z, i) {
    var t = mk('div', 'tk', rail); var s = mk('span', '', t); s.textContent = fmt(z.depth) + ' m';
    ticks.push({ el: t, i: i });
  });
  var debT;
  window.addEventListener('resize', function () { clearTimeout(debT); debT = setTimeout(relayout, 160); });
  if ('ResizeObserver' in window) {
    var lastDocH = 0;
    new ResizeObserver(function () { var h = document.documentElement.scrollHeight; if (Math.abs(h - lastDocH) > 2) { lastDocH = h; layout(); } }).observe(document.body);
  }

  /* ---------- цвет фона по глубине ---------- */
  var stops = [
    [0, [14, 138, 168], [8, 64, 92]], [200, [10, 106, 136], [5, 45, 69]], [1000, [5, 58, 85], [2, 24, 39]],
    [4000, [3, 31, 49], [1, 11, 20]], [6000, [2, 21, 33], [1, 7, 16]], [11000, [1, 8, 14], [0, 2, 4]]
  ];
  var bgEl = $('#bg'), lastBg = -1;
  function paintBg(depth) {
    if (Math.abs(depth - lastBg) < 8) return; lastBg = depth;
    var i = 0; while (i < stops.length - 2 && depth > stops[i + 1][0]) i++;
    var a = stops[i], b = stops[i + 1], t = clamp((depth - a[0]) / (b[0] - a[0]), 0, 1);
    var mix = function (x, y) { return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(lerp(x[k], y[k], t)); }).join(',') + ')'; };
    bgEl.style.setProperty('--c1', mix(a[1], b[1])); bgEl.style.setProperty('--c2', mix(a[2], b[2]));
    document.body.style.setProperty('--fbo', clamp(1 - depth / 1500, 0, 1).toFixed(2));
  }
  function depthAt(y) {
    if (y <= tops[0]) return 0;
    for (var i = 0; i < D.zones.length - 1; i++) {
      if (y < tops[i + 1]) return lerp(D.zones[i].depth, D.zones[i + 1].depth, (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
    }
    return D.zones[D.zones.length - 1].depth;
  }

  /* ---------- указатель, курсор, магниты ---------- */
  var cur = $('#cursor'), cx = -999, cy = -999, tx = -999, ty = -999, ptr = { x: .5, y: .5, down: 0, want: 0, has: false };
  var deepSec = secs[2];
  function onPtr(e) {
    ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.has = true;
    if (e.pointerType === 'mouse' && finePtr && !RM) { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); }
  }
  window.addEventListener('pointermove', onPtr, { passive: true });
  window.addEventListener('pointerdown', function (e) { onPtr(e); ptr.want = 1; }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { ptr.want = 0; }, { passive: true }); });
  document.addEventListener('pointerleave', function () { cur.classList.remove('on'); });
  document.addEventListener('pointerover', function (e) {
    if (!finePtr) return; cur.classList.toggle('big', !!e.target.closest('a,button,[data-mag],input,select,textarea,label'));
  });
  if (finePtr && !RM) {
    $$('[data-mag]').forEach(function (el) {
      el.style.transition = 'transform .45s cubic-bezier(.16,1,.3,1),background .3s,color .3s,border-color .3s,box-shadow .3s';
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate3d(' + ((e.clientX - r.left - r.width / 2) * .3) + 'px,' + ((e.clientY - r.top - r.height / 2) * .42) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- переходы по якорям ---------- */
  function goTo(el, smooth) {
    var y = absTop(el) - (el.id === 'apply' ? vh * .16 : 0);
    if (el.id === 's0') y = 0;
    window.scrollTo({ top: Math.max(0, y), behavior: (RM || smooth === false) ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1); var t = id && document.getElementById(id);
      if (t) { e.preventDefault(); goTo(t, true); }
    });
  });

  /* ---------- горизонтальная лента: стрелки ---------- */
  var hzIdx = 0, hzScroll = $('#hzs');
  function cardTx(i) { return clamp(cards[i].el.offsetLeft - parseFloat(getComputedStyle(hzt).paddingLeft), 0, hzDist); }
  function goCard(i) {
    i = clamp(i, 0, cards.length - 1);
    if (desk()) {
      var p = hzDist ? cardTx(i) / hzDist : 0;
      window.scrollTo({ top: hzTop + p * (hzH - vh), behavior: RM ? 'auto' : 'smooth' });
    } else {
      hzScroll.scrollTo({ left: cards[i].el.offsetLeft - 20, behavior: RM ? 'auto' : 'smooth' });
    }
  }
  $('#hzp').addEventListener('click', function () { goCard(hzIdx - 1); });
  $('#hzx').addEventListener('click', function () { goCard(hzIdx + 1); });
  hzScroll.addEventListener('scroll', function () {
    if (desk()) { hzScroll.scrollLeft = 0; return; }
    var best = 0, bd = 1e9; cards.forEach(function (c, i) { var d = Math.abs(c.el.offsetLeft - 20 - hzScroll.scrollLeft); if (d < bd) { bd = d; best = i; } });
    setHz(best, hzScroll.scrollLeft / Math.max(1, hzScroll.scrollWidth - hzScroll.clientWidth));
  }, { passive: true });
  hzt.addEventListener('focusin', function (e) {
    if (!desk()) return; var c = e.target.closest('.xcard'); if (!c) return;
    var i = cards.findIndex(function (k) { return k.el === c; }); if (i >= 0) goCard(i);
  });
  var hzN = $('#hzn'), hzB = $('#hzb');
  function setHz(i, p) {
    if (i !== hzIdx || !hzN.textContent) { hzIdx = i; hzN.textContent = pad2(i + 1); }
    hzB.style.transform = 'scaleX(' + clamp(p, 0, 1).toFixed(4) + ')';
  }

  /* ---------- главный цикл ---------- */
  var sy = window.scrollY, prevSy = sy, lastT = performance.now(), lastDepthTxt = '', lastZone = -1;
  var dvEl = $('#dv'), dvm = $('#dvm'), znEl = $('#zn'), znm = $('#znm'), prm = $('#prm'), progI = $('#prog i');
  var barI = $('.b-bar i'), lamp = $('#lamp'), draws = $$('.dr').map(function (p) { var d = p.dataset.d.split(','); return { el: p, s: +d[0], e: +d[1], v: -1 }; });
  var bathyOn = false;
  function frame(now) {
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    var target = window.scrollY; sy = RM ? target : lerp(sy, target, 1 - Math.pow(0.0009, dt)); if (Math.abs(target - sy) < .1) sy = target;
    var vel = sy - prevSy; prevSy = sy;

    // прогресс и глубина
    var p = clamp(sy / maxScroll, 0, 1);
    progI.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var depth = depthAt(sy);
    paintBg(depth);
    var txt = fmt(depth);
    if (txt !== lastDepthTxt) {
      lastDepthTxt = txt; dvEl.textContent = txt;
      dvm.textContent = txt + ' ' + T('hud.m'); prm.textContent = '≈ ' + fmt(1 + depth / 10) + ' ' + T('hud.atm');
    }
    railB.style.transform = 'translate3d(0,' + (p * railH).toFixed(1) + 'px,0)';
    var zi = 0; for (var i = 0; i < tops.length; i++) if (sy + vh * .45 >= tops[i]) zi = i;
    if (zi !== lastZone) {
      lastZone = zi; var zt = T('zone.' + zi);
      znEl.innerHTML = '<i>0' + (zi + 1) + '</i> · ' + zt; znm.textContent = zt;
      ticks.forEach(function (t) { t.el.classList.toggle('on', t.i <= zi); });
    }

    // WebGL
    if (glOK) {
      GL.setScroll(p);
      if (ptr.has) {
        var r = deepSec.getBoundingClientRect(), inDeep = r.bottom > 0 && r.top < vh;
        if (inDeep) GL.setPointer(clamp((ptr.cx - r.left) / r.width, 0, 1), clamp((ptr.cy - r.top) / r.height, 0, 1), ptr.want);
        else GL.setPointer(ptr.cx / vw, ptr.cy / vh, ptr.want);
      }
    }

    // курсор-фонарь
    if (finePtr && !RM) { cx = lerp(cx, tx, .2); cy = lerp(cy, ty, .2); cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; }

    // параллакс
    if (!RM) {
      for (var k = 0; k < parList.length; k++) {
        var o = parList[k], off = (o.top + o.h / 2) - (sy + vh / 2);
        if (off > vh * 1.3 || off < -vh * 1.3 - o.h) continue;
        o.el.style.transform = 'translate3d(0,' + (off * o.s).toFixed(1) + 'px,0)';
      }
    }

    // бегущие строки
    if (!RM) {
      for (var m = 0; m < mqs.length; m++) {
        var q = mqs[m]; if (!q.vis) continue;
        q.x += q.dir * q.speed * dt + vel * q.dir * .22;
        if (q.x <= -q.w1) q.x += q.w1; else if (q.x > 0) q.x -= q.w1;
        q.tr.style.transform = 'translate3d(' + q.x.toFixed(1) + 'px,0,0)';
      }
    }

    // батискаф
    var bp = clamp((sy - bTop) / Math.max(1, bH - vh), 0, 1);
    if (sy > bTop - vh && sy < bTop + bH) {
      if (RM) bp = 1;
      draws.forEach(function (d) {
        var v = 1 - ease(clamp((bp - d.s) / (d.e - d.s), 0, 1)); v = Math.round(v * 1000) / 1000;
        if (v !== d.v) { d.v = v; d.el.style.strokeDashoffset = v; }
      });
      barI.style.transform = 'scaleX(' + bp.toFixed(4) + ')';
      lamp.style.opacity = clamp((bp - .86) / .1, 0, 1) * (.55 + .45 * Math.sin(now / 420));
      for (var s = 0; s < specNodes.length; s++) if (bp > .2 + s * .115) revealSpec(s);
    }

    // горизонтальная лента (десктоп)
    if (desk() && hzDist > 0) {
      var hp = clamp((sy - hzTop) / Math.max(1, hzH - vh), 0, 1), txx = -hp * hzDist;
      hzt.style.transform = 'translate3d(' + txx.toFixed(1) + 'px,0,0)';
      if (sy > hzTop - vh && sy < hzTop + hzH) {
        var bi = 0, bdist = 1e9;
        for (var c = 0; c < cards.length; c++) {
          var cel = cards[c].el, cl = cel.offsetLeft + txx, cc = cl + cel.offsetWidth / 2 - vw / 2;
          cards[c].img.style.transform = 'translate3d(' + clamp(-cc * .1, -64, 64).toFixed(1) + 'px,0,0)';
          var dd = Math.abs(cardTxCache[c] - (-txx)); if (dd < bdist) { bdist = dd; bi = c; }
        }
        setHz(bi, hp);
      }
    }
    requestAnimationFrame(frame);
  }
  var cardTxCache = [];
  var _layout = layout;
  layout = function () { _layout(); cardTxCache = cards.map(function (_, i) { return desk() ? cardTx(i) : 0; }); };

  /* ---------- запуск ---------- */
  splitHero();
  applyLang(true);
  mqObserve && mqObserve();
  buildSelects(); clampSeats(); renderTotal();
  layout();
  sy = prevSy = window.scrollY;
  var go = function () { layout(); observeReveal(); requestAnimationFrame(frame); };
  var started = false, start = function () { if (started) return; started = true; go(); };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { relayout(); start(); }); setTimeout(start, 1200); } else start();
  window.addEventListener('load', relayout);
})();
