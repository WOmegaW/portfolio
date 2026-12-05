/* Bodega Tajo Alto — логика, тексты ES/RU/EN, WebGL-бокал, скролл-сцены (концепт, компания вымышлена) */
(function () {
  'use strict';
  var D = window.BODEGA_DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var html = document.documentElement;
  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var RM = mq('(prefers-reduced-motion: reduce)');
  var FINE = mq('(hover:hover) and (pointer:fine)');
  var TOUCH = mq('(hover:none)');
  var MOBILE = mq('(max-width:860px)');
  var HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  var NOMO = RM || !HAS_GSAP;
  if (NOMO) html.classList.add('rm');
  if (FINE && !NOMO) html.classList.add('has-cur');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (HAS_GSAP) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var LANGS = ['es', 'ru', 'en'];
  var TAGS = { es: 'es-ES', ru: 'ru-RU', en: 'en-GB' };

  /* ---------- тексты: ключ → [ES, RU, EN] ---------- */
  var I = {
    'skip': ['Saltar al contenido', 'Перейти к содержимому', 'Skip to content'],
    'nav.terr': ['Terruño', 'Терруар', 'Terroir'],
    'nav.vinos': ['Vinos', 'Вина', 'Wines'],
    'nav.cos': ['Cosecha', 'Урожай', 'Harvest'],
    'nav.bod': ['Bodega', 'Погреб', 'Cellar'],
    'nav.cata': ['Reservar cata', 'Забронировать', 'Book a tasting'],
    'menu.open': ['Abrir menú', 'Открыть меню', 'Open menu'],
    'menu.close': ['Cerrar menú', 'Закрыть меню', 'Close menu'],
    'menu.foot': ['Ronda · Andalucía · Concepto, empresa ficticia', 'Ронда · Андалусия · Концепт, компания вымышлена', 'Ronda · Andalusia · Concept, the company is fictional'],
    'lang.l': ['Idioma', 'Язык', 'Language'],
    'hero.eye': ['Ronda · Andalucía · 740 m', 'Ронда · Андалусия · 740 м', 'Ronda · Andalusia · 740 m'],
    'hero.lead': ['Vino de montaña, escrito en el tajo.', 'Горное вино, написанное в ущелье.', 'Mountain wine, written into the gorge.'],
    'hero.var': ['Variedad', 'Сорт', 'Variety'],
    'hero.pb': ['botella', 'бутылка', 'bottle'],
    'hero.drag': ['Arrastra la copa', 'Потяните бокал', 'Drag the glass'],
    'hero.gyro': ['Activar inclinación', 'Включить наклон', 'Enable tilt'],
    'hero.gyroon': ['Inclinación activa', 'Наклон включён', 'Tilt is on'],
    'hero.gl': ['Copa de vino interactiva: arrastra para inclinarla', 'Интерактивный бокал: потяните, чтобы наклонить', 'Interactive wine glass: drag to tilt it'],
    'mq.a1': ['Ronda · Serranía', 'Ронда · Серранья', 'Ronda · Serranía'],
    'mq.a2': ['740 m de altitud', '740 м над морем', '740 m altitude'],
    'mq.a3': ['Vendimia nocturna', 'Ночной сбор', 'Night harvest'],
    'mq.a4': ['Vino de tajo', 'Вино ущелья', 'Gorge wine'],
    'mq.b1': ['Del suelo a la copa', 'От земли к бокалу', 'From soil to glass'],
    'mq.b2': ['Pizarra y cal', 'Сланец и известняк', 'Slate and chalk'],
    'mq.b3': ['Viña vieja', 'Старая лоза', 'Old vines'],
    'mq.b4': ['Sin prisa', 'Без спешки', 'No hurry'],
    'mq.c1': ['Vendimia de noche', 'Ночной сбор', 'Night harvest'],
    'mq.c2': ['A mano', 'Вручную', 'By hand'],
    'mq.c3': ['Cajas de quince kilos', 'Ящики по пятнадцать кило', 'Fifteen-kilo crates'],
    'mq.c4': ['Una añada, una montaña', 'Один урожай, одна гора', 'One vintage, one mountain'],
    'man.k': ['Manifiesto', 'Манифест', 'Manifesto'],
    'man.t': [
      'Hacemos vino donde la roca se abre: en el *tajo* de Ronda, a 740 metros. Cada racimo conoce la *pizarra*, la cal y el viento de la sierra. No corregimos la montaña: la *escuchamos*, y la embotellamos sin prisa.',
      'Мы делаем вино там, где раскрывается скала: в *ущелье* Ронды, на высоте 740 метров. Каждая гроздь знает *сланец*, известняк и ветер сьерры. Мы не исправляем гору, мы *слушаем* её и разливаем в бутылки без спешки.',
      'We make wine where the rock splits open: in the *gorge* of Ronda, at 740 metres. Every bunch knows the *slate*, the chalk and the wind of the sierra. We do not correct the mountain: we *listen* to it, and bottle it without hurry.'],
    'st.1': ['metros sobre el mar', 'метров над уровнем моря', 'metres above sea level'],
    'st.2': ['años la cepa más vieja', 'лет самой старой лозе', 'years the oldest vine'],
    'st.3': ['hectáreas de viña', 'гектаров виноградника', 'hectares of vineyard'],
    'st.4': ['botellas al año', 'бутылок в год', 'bottles a year'],
    'ter.al': ['Terruño: del suelo a la copa', 'Терруар: от земли к бокалу', 'Terroir: from soil to glass'],
    'ter.h': ['Del suelo a la copa', 'От земли к бокалу', 'From soil to glass'],
    'ter.dep': ['Profundidad · metros', 'Глубина · метры', 'Depth · metres'],
    'ter.alt': ['Altitud · metros', 'Высота · метры', 'Altitude · metres'],
    'ter.ls': ['Capa', 'Слой', 'Layer'],
    'ter.asc': ['Ascenso', 'Подъём', 'Ascent'],
    'ter.st': [
      [['Humus', 'Cuarenta centímetros de vida: lombrices, raíces finas y las hojas de ayer.'], ['Arcilla roja', 'Guarda el agua del invierno y la devuelve en agosto, gota a gota.'], ['Cal blanca', 'Aquí la raíz sufre, y por eso el vino gana tensión y mineralidad.'], ['Pizarra', 'A dieciocho metros la raíz encuentra el agua que nunca falla.']],
      [['Гумус', 'Сорок сантиметров жизни: черви, тонкие корни и вчерашние листья.'], ['Красная глина', 'Хранит зимнюю воду и отдаёт её в августе, капля за каплей.'], ['Белый известняк', 'Здесь корню трудно, и потому вино обретает напряжение и минеральность.'], ['Сланец', 'На глубине восемнадцати метров корень находит воду, которая не подводит.']],
      [['Humus', 'Forty centimetres of life: earthworms, fine roots and yesterday’s leaves.'], ['Red clay', 'It keeps the winter water and gives it back in August, drop by drop.'], ['White chalk', 'Here the root struggles, and that is why the wine gains tension and minerality.'], ['Slate', 'Eighteen metres down the root finds water that never fails.']]],
    'ter.sp': [
      [['Raíz', 'Ocho metros de raíz para un solo racimo.'], ['Cepa', 'Madera retorcida de treinta y ocho inviernos.'], ['Racimo', 'Uva pequeña, piel gruesa, azúcar de montaña.'], ['Botella', 'Y dos años después, el tajo cabe en una botella.']],
      [['Корень', 'Восемь метров корня ради одной грозди.'], ['Лоза', 'Скрученная древесина тридцати восьми зим.'], ['Гроздь', 'Мелкая ягода, толстая кожица, горный сахар.'], ['Бутылка', 'А через два года ущелье умещается в бутылку.']],
      [['Root', 'Eight metres of root for a single bunch.'], ['Vine', 'Twisted wood from thirty-eight winters.'], ['Bunch', 'Small berries, thick skins, mountain sugar.'], ['Bottle', 'And two years later the gorge fits in a bottle.']]],
    'vin.k': ['Los vinos', 'Наши вина', 'The wines'],
    'vin.h': ['Tres uvas, una montaña', 'Три сорта, одна гора', 'Three grapes, one mountain'],
    'vin.p': ['Cada uva pide su ladera. Elige una variedad: la copa de arriba cambia de color, de notas y de precio.', 'Каждому сорту нужен свой склон. Выберите сорт: бокал наверху меняет цвет, ноты и цену.', 'Every grape asks for its own slope. Pick a variety: the glass above changes colour, notes and price.'],
    'vin.see': ['Ver en la copa', 'Показать в бокале', 'Show in the glass'],
    'vin.abv': ['Alcohol', 'Крепость', 'ABV'],
    'vin.year': ['Añada', 'Урожай', 'Vintage'],
    'vin.oak': ['Barrica', 'Бочка', 'Oak'],
    'vin.mo': ['meses', 'мес.', 'months'],
    'mos.1': ['Servir a 16 °C', 'Подавать при 16 °C', 'Serve at 16 °C'],
    'mos.2': ['Botella 75 cl', 'Бутылка 0,75 л', 'Bottle 75 cl'],
    'mos.t': ['Cajas de 6, envío a toda Europa', 'Коробки по 6, доставка по всей Европе', 'Cases of 6, shipped across Europe'],
    'mos.s': ['Embalaje sin plástico', 'Упаковка без пластика', 'Plastic-free packaging'],
    'mos.3': ['Decantar 30 min', 'Декантировать 30 мин', 'Decant 30 min'],
    'mos.4': ['Copa grande', 'Большой бокал', 'A large glass'],
    'mos.5': ['Con uvas maduras', 'Со спелой гроздью', 'With ripe grapes'],
    'cos.k': ['Año de cosecha', 'Год урожая', 'The vintage year'],
    'cos.h': ['Doce meses, una añada', 'Двенадцать месяцев, один урожай', 'Twelve months, one vintage'],
    'cos.of': ['/ 12 · desliza', '/ 12 · листайте', '/ 12 · scroll'],
    'cel.k': ['Bodega', 'Погреб', 'Cellar'],
    'cel.h': ['Calado de piedra', 'Каменный погреб', 'Stone cellar'],
    'cel.p': ['Bajo el tajo, a 14 °C todo el año, trescientas veinte barricas esperan su turno. Arriba, el puente; abajo, el silencio.', 'Под ущельем, при 14 °C круглый год, триста двадцать бочек ждут своей очереди. Наверху мост, внизу тишина.', 'Beneath the gorge, at 14 °C all year, three hundred and twenty barrels wait their turn. The bridge above, silence below.'],
    'cel.1': ['Barricas francesas', 'Французские бочки', 'French barrels'],
    'cel.2': ['El Tajo de Ronda', 'Ущелье Ронды', 'The Ronda gorge'],
    'cel.3': ['Pueblos blancos', 'Белые городки', 'White towns'],
    'cel.4': ['Cata en la bodega', 'Дегустация в погребе', 'Tasting in the cellar'],
    'cel.n1': ['barricas en el calado', 'бочек в погребе', 'barrels in the cellar'],
    'cel.n2': ['°C todo el año', '°C круглый год', '°C all year'],
    'cata.k': ['Cata en la bodega', 'Дегустация в бодеге', 'Tasting at the winery'],
    'cata.h': ['Reserva tu cata', 'Забронируйте дегустацию', 'Book your tasting'],
    'cata.p': ['Visita al calado, tres vinos y tapas de la sierra. Grupos de hasta doce personas.', 'Экскурсия по погребу, три вина и закуски сьерры. Группы до двенадцати человек.', 'A cellar visit, three wines and mountain tapas. Groups of up to twelve.'],
    'cata.f1': ['de visita', 'экскурсия', 'visit'],
    'cata.f2': ['por persona', 'с человека', 'per person'],
    'cata.f3': ['vinos y tapas', 'вина и закуски', 'wines and tapas'],
    'f.h': ['Tu visita', 'Ваш визит', 'Your visit'],
    'f.name': ['Nombre', 'Имя', 'Name'],
    'f.date': ['Fecha', 'Дата', 'Date'],
    'f.guests': ['Invitados', 'Гостей', 'Guests'],
    'f.less': ['Menos invitados', 'Меньше гостей', 'Fewer guests'],
    'f.more': ['Más invitados', 'Больше гостей', 'More guests'],
    'f.lang': ['Idioma de la visita', 'Язык экскурсии', 'Visit language'],
    'f.send': ['Reservar', 'Забронировать', 'Book'],
    'f.note': ['Concepto: el formulario no envía datos.', 'Концепт: форма не отправляет данные.', 'Concept: the form does not send any data.'],
    'f.e.name': ['Escribe tu nombre (mín. 2 letras)', 'Укажите имя (от 2 букв)', 'Enter your name (2+ letters)'],
    'f.e.date': ['Elige una fecha de hoy en adelante', 'Выберите дату не раньше сегодняшней', 'Choose a date from today onwards'],
    'f.e.guests': ['De 1 a 12 invitados', 'От 1 до 12 гостей', 'From 1 to 12 guests'],
    'ok.h': ['¡Te esperamos!', 'Ждём вас!', 'We look forward to it!'],
    'ok.p': ['Reserva recibida: {n} · {d} · {l}. Te confirmaremos pronto. (Concepto: no se ha enviado nada.)', 'Бронь принята: {n} · {d} · {l}. Скоро подтвердим. (Концепт: ничего не отправлено.)', 'Booking received: {n} · {d} · {l}. We will confirm shortly. (Concept: nothing was sent.)'],
    'ok.again': ['Nueva reserva', 'Новая бронь', 'New booking'],
    'ft.h1': ['Bodega', 'Бодега', 'Winery'],
    'ft.p': ['Vinos de montaña de Ronda, hechos a mano en viñas de pizarra y cal.', 'Горные вина Ронды, сделанные вручную на сланце и известняке.', 'Mountain wines from Ronda, made by hand on slate and chalk.'],
    'ft.h2': ['Secciones', 'Разделы', 'Sections'],
    'ft.h3': ['Dónde', 'Где', 'Where'],
    'ft.h4': ['Aviso', 'Примечание', 'Notice'],
    'cr.a': ['Fotos', 'Фото', 'Photos']
  };
  /* alt у фото */
  var ALT = {
    'vineyard-dusk': ['Viñedo al atardecer en la sierra de Ronda', 'Виноградник на закате в горах Ронды', 'Vineyard at dusk in the Ronda mountains'],
    'wine-splash': ['Copa de vino tinto con un salpicón', 'Бокал красного вина с всплеском', 'Glass of red wine with a splash'],
    'vineyard-hills': ['Viñas en ladera con luz dorada', 'Виноградники на склоне в золотом свете', 'Vines on a hillside in golden light'],
    'grapes-crate': ['Caja de racimos recién vendimiados', 'Ящик свежесобранных гроздей', 'A crate of freshly picked bunches'],
    'soil': ['Tierra seca de viñedo bajo un cielo claro', 'Сухая земля виноградника под светлым небом', 'Dry vineyard soil under a pale sky'],
    'soil2': ['Capa de tierra caliza y arcilla clara', 'Слой известняковой почвы и светлой глины', 'A layer of chalky soil and pale clay'],
    'soil-hand': ['Manos sosteniendo tierra oscura', 'Руки, держащие тёмную землю', 'Hands holding dark soil'],
    'soil3': ['Roca de pizarra oscura bajo el viñedo', 'Тёмный сланец под виноградником', 'Dark slate rock beneath the vineyard'],
    'vineyard-sunset': ['Hileras de viñas al amanecer', 'Ряды лозы на рассвете', 'Rows of vines at sunrise'],
    'wine-pour': ['Vino tinto sirviéndose en una copa', 'Красное вино наливают в бокал', 'Red wine being poured into a glass'],
    'wine-bottle': ['Botella y copa de tinto sobre una mesa de madera', 'Бутылка и бокал красного на деревянном столе', 'A bottle and a glass of red on a wooden table'],
    'tasting-hand': ['Mano sosteniendo una copa de tinto', 'Рука с бокалом красного вина', 'A hand holding a glass of red wine'],
    'wine-dark': ['Copa de tinto con uvas y hojas de parra', 'Бокал красного с виноградом и листьями лозы', 'A glass of red with grapes and vine leaves'],
    'barrels': ['Hilera de barricas de roble en el calado', 'Ряд дубовых бочек в погребе', 'A row of oak barrels in the cellar'],
    'ronda-bridge': ['El Tajo y el Puente Nuevo de Ronda', 'Ущелье и Новый мост в Ронде', 'The gorge and the Puente Nuevo in Ronda'],
    'andalusia': ['Pueblo blanco andaluz entre olivares', 'Белый андалусийский городок среди олив', 'A white Andalusian town among olive groves'],
    'tasting-toast': ['Brindis con copas de tinto entre amigos', 'Тост бокалами красного среди друзей', 'Friends toasting with glasses of red'],
    'vineyard-glass': ['Copa de vino sobre un muro frente a hileras de viñas', 'Бокал вина на парапете перед рядами лозы', 'A glass of wine on a wall before rows of vines'],
    'harvest-cut': ['Manos cortando un racimo de uva en la cepa', 'Руки срезают гроздь с лозы', 'Hands cutting a bunch of grapes from the vine'],
    'grapes-hand': ['Manos con un racimo de uva azul', 'Руки с гроздью синего винограда', 'Hands holding a bunch of blue grapes'],
    'harvest-gloves': ['Vendimiador con guantes entre las hojas', 'Сборщик в перчатках среди листьев', 'A picker in gloves among the leaves']
  };
  var META = {
    title: ['Bodega Tajo Alto · Vino de montaña en Ronda, Andalucía', 'Bodega Tajo Alto · Горное вино из Ронды, Андалусия', 'Bodega Tajo Alto · Mountain wine from Ronda, Andalusia'],
    desc: ['Bodega Tajo Alto: vinos de montaña de Ronda, Andalucía. Tempranillo, Garnacha y Syrah de viñas a 740 m. Catas en el calado. Concepto, empresa ficticia.', 'Bodega Tajo Alto: горные вина Ронды, Андалусия. Tempranillo, Garnacha и Syrah с виноградников на высоте 740 м. Дегустации в погребе. Концепт, компания вымышлена.', 'Bodega Tajo Alto: mountain wines from Ronda, Andalusia. Tempranillo, Garnacha and Syrah from vineyards at 740 m. Cellar tastings. Concept, the company is fictional.'],
    ogt: ['Bodega Tajo Alto · Ronda, Andalucía', 'Bodega Tajo Alto · Ронда, Андалусия', 'Bodega Tajo Alto · Ronda, Andalusia'],
    ogd: ['Del suelo a la copa: tres uvas, una montaña. Concepto de sitio web, empresa ficticia.', 'От земли к бокалу: три сорта, одна гора. Концепт сайта, компания вымышлена.', 'From soil to glass: three grapes, one mountain. A website concept, the company is fictional.'],
    loc: ['es_ES', 'ru_RU', 'en_GB']
  };

  var lang = 'es', li = 0;
  try { var sv = localStorage.getItem('tajo-lang'); if (sv && LANGS.indexOf(sv) > -1) lang = sv; } catch (e) {}
  li = LANGS.indexOf(lang);
  var tx = function (k) { var v = I[k]; return v ? v[li] : k; };
  var wineIdx = 0;
  var lenis = null;
  var tlTer = null, manTween = null;

  /* ---------- динамическая разметка ---------- */
  function imgTag(id, sizes, extra, eager) {
    var f = id.replace(/[0-9]$/, '');
    return '<img src="img/' + f + '-800.webp" srcset="img/' + f + '-800.webp 800w, img/' + f + '-1600.webp 1600w" sizes="' + sizes + '" alt="' + (ALT[id] ? ALT[id][li] : '') + '" data-alt="' + id + '"' + (eager ? '' : ' loading="lazy"') + ' decoding="async" ' + (extra || '') + '>';
  }
  var wines = D.wines;
  var swEl = $('#vsw');
  wines.forEach(function (w, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); b.setAttribute('data-mag', '');
    b.innerHTML = '<i style="--c:' + w.color + '"></i>' + w.name;
    b.addEventListener('click', function () { setWine(i); });
    swEl.appendChild(b);
  });
  var cardsEl = $('#cards');
  var cardRefs = wines.map(function (w, i) {
    var c = document.createElement('article');
    c.className = 'card';
    c.innerHTML = '<div class="ph">' + imgTag(w.img, '(max-width:860px) 100vw, 34vw') + '</div><span class="num" aria-hidden="true">0' + (i + 1) + '</span>' +
      '<div class="in"><p class="tg"></p><h3>' + w.name + '</h3><ul class="chips"></ul><p class="wdesc"></p>' +
      '<dl><div><dt data-i="vin.abv"></dt><dd>' + w.abv + ' %</dd></div><div><dt data-i="vin.year"></dt><dd>' + w.year + '</dd></div><div><dt data-i="vin.oak"></dt><dd class="oak"></dd></div></dl>' +
      '<div class="row"><span class="pr">' + w.price + ' €<small data-i="hero.pb"></small></span><button type="button" class="btn" data-mag data-i="vin.see"></button></div></div>';
    c.querySelector('.btn').addEventListener('click', function () {
      setWine(i);
      if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: NOMO ? 'auto' : 'smooth' });
    });
    cardsEl.appendChild(c);
    return { el: c, tg: $('.tg', c), notes: $('.chips', c), desc: $('.wdesc', c), oak: $('.oak', c) };
  });
  var cosTrack = $('#cosTrack');
  var moRefs = D.harvest.map(function (m, i) {
    var el = document.createElement('article');
    el.className = 'mo';
    el.innerHTML = '<div class="ph">' + imgTag(m.img, '(max-width:860px) 78vw, 30vw') + '<span class="no" aria-hidden="true">' + (i < 9 ? '0' : '') + (i + 1) + '</span></div><div class="tx"><p class="mn"></p><h3></h3><p class="md"></p></div>';
    cosTrack.appendChild(el);
    return { mn: $('.mn', el), h: $('h3', el), d: $('.md', el) };
  });
  $('#credNames').textContent = D.credits.join(', ');

  /* ---------- язык ---------- */
  var lastOk = null;
  var errKeys = {};
  function setText(el, s) { if (s.indexOf('<') > -1) el.innerHTML = s; else el.textContent = s; }
  function updateWines() {
    var w = wines[wineIdx];
    $('#wName').textContent = w.name;
    $('#wPrice').textContent = w.price + ' €';
    $('#wDesc').textContent = w.desc[lang];
    var ul = $('#wNotes'); ul.innerHTML = '';
    w.notes[lang].forEach(function (n) { var l = document.createElement('li'); l.textContent = n; ul.appendChild(l); });
    wines.forEach(function (x, i) {
      var r = cardRefs[i];
      r.tg.textContent = x.tag[lang];
      r.desc.textContent = x.desc[lang];
      r.notes.innerHTML = '';
      x.notes[lang].forEach(function (n) { var l = document.createElement('li'); l.textContent = n; r.notes.appendChild(l); });
      r.oak.textContent = x.months + ' ' + tx('vin.mo');
      r.el.classList.toggle('sel', i === wineIdx);
    });
    D.harvest.forEach(function (m, i) {
      moRefs[i].mn.textContent = m.n[lang];
      moRefs[i].h.textContent = m.t[lang];
      moRefs[i].d.textContent = m.d[lang];
    });
  }
  function buildStrata() {
    $$('[data-st]').forEach(function (c) {
      var i = +c.getAttribute('data-st'), s = tx('ter.st')[i], d = D.strata[i];
      c.innerHTML = '<p class="k">' + tx('ter.ls') + ' ' + (i + 1) + ' · ' + d.from + '–' + d.to + ' m</p><h3>' + s[0] + '</h3><p>' + s[1] + '</p>';
    });
    $$('[data-step]').forEach(function (c) {
      var i = +c.getAttribute('data-step'), s = tx('ter.sp')[i];
      c.innerHTML = '<p class="k">' + tx('ter.asc') + ' · 0' + (i + 1) + '</p><h3>' + s[0] + '</h3><p>' + s[1] + '</p>';
    });
  }
  function buildMan() {
    var p = $('#manP'); if (!p) return;
    p.textContent = '';
    var ws = [];
    tx('man.t').split(/(\*[^*]+\*|\s+)/).forEach(function (tok) {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { p.appendChild(document.createTextNode(' ')); return; }
      var hl = tok.charAt(0) === '*';
      var s = document.createElement('span'); s.className = 'w' + (hl ? ' hl' : ''); s.textContent = hl ? tok.slice(1, -1) : tok;
      p.appendChild(s); ws.push(s);
    });
    if (manTween) { if (manTween.scrollTrigger) manTween.scrollTrigger.kill(); manTween.kill(); manTween = null; }
    if (!NOMO) {
      manTween = gsap.to(ws, { opacity: 1, stagger: 0.12, duration: 0.4, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 55%', scrub: true } });
    }
  }
  function fmtDate(v) {
    var d = new Date(v + 'T12:00:00');
    return isNaN(d) ? v : d.toLocaleDateString(TAGS[lang], { day: 'numeric', month: 'long', year: 'numeric' });
  }
  var LNAME = { es: 'Español', ru: 'Русский', en: 'English' };
  function renderOk() {
    if (!lastOk) return;
    var gs = lastOk.n + ' ' + ({ es: lastOk.n === 1 ? 'persona' : 'personas', ru: (lastOk.n === 1 ? 'гость' : lastOk.n < 5 ? 'гостя' : 'гостей'), en: lastOk.n === 1 ? 'guest' : 'guests' })[lang];
    $('#okP').textContent = tx('ok.p').replace('{n}', lastOk.name + ', ' + gs).replace('{d}', fmtDate(lastOk.date)).replace('{l}', LNAME[lastOk.lang]);
  }
  function applyLang(l) {
    if (LANGS.indexOf(l) < 0) l = 'es';
    lang = l; li = LANGS.indexOf(l);
    try { localStorage.setItem('tajo-lang', l); } catch (e) {}
    html.lang = l;
    document.title = META.title[li];
    var set = function (sel, attr, v) { var m = $(sel); if (m) m.setAttribute(attr, v); };
    set('meta[name=description]', 'content', META.desc[li]);
    set('meta[property="og:title"]', 'content', META.ogt[li]);
    set('meta[property="og:description"]', 'content', META.ogd[li]);
    set('meta[property="og:locale"]', 'content', META.loc[li]);
    $$('[data-i]').forEach(function (el) { var v = I[el.getAttribute('data-i')]; if (v && typeof v[li] === 'string') setText(el, v[li]); });
    $$('[data-ia]').forEach(function (el) { el.getAttribute('data-ia').split(',').forEach(function (p) { var kv = p.split(':'); if (I[kv[1]]) el.setAttribute(kv[0], I[kv[1]][li]); }); });
    $$('img[data-alt]').forEach(function (im) { var a = ALT[im.getAttribute('data-alt')]; if (a) im.alt = a[li]; });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false'); });
    var bg = $('#burger'); if (bg) bg.setAttribute('aria-label', tx($('#menu').classList.contains('open') ? 'menu.close' : 'menu.open'));
    updateWines(); buildStrata(); buildMan(); setDepth(lastT);
    for (var k in errKeys) setErr(k, errKeys[k]);
    renderOk();
    var radios = $$('input[name=vlang]'); // подпись языка визита не меняем, только по умолчанию
    if (!formTouched) radios.forEach(function (r) { r.checked = r.value === l; });
    if (HAS_GSAP) setTimeout(function () { ScrollTrigger.refresh(); }, 80);
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); }); });

  /* ---------- выбор сорта ---------- */
  var glassApi = null;
  function setWine(i) {
    if (i === wineIdx && glassApi && glassApi.ready) { if (glassApi) glassApi.kick(); return; }
    wineIdx = i;
    $$('#vsw button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    updateWines();
    if (glassApi) glassApi.setColor(wines[i].color);
    if (HAS_GSAP && !RM) gsap.fromTo('#wcard > *', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' });
  }

  /* ---------- WebGL-бокал ---------- */
  function initGlass() {
    var wrap = $('#glass'), canvas = $('#gl');
    var fail = function () { html.classList.add('nogl'); };
    if (!window.THREE || /[?&]nogl/.test(location.search)) return fail();
    var T3 = THREE, renderer;
    try {
      if (T3.ColorManagement) T3.ColorManagement.enabled = false;
      var probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return fail();
      renderer = new T3.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return fail(); }
    renderer.setClearColor(0x000000, 0);
    var scene = new T3.Scene();
    var cam = new T3.PerspectiveCamera(28, 1, 0.1, 60);
    var FOV = 28 * Math.PI / 180;

    /* профиль бокала */
    var ctrl = [[0.001, 0], [0.62, 0], [0.64, 0.035], [0.6, 0.075], [0.36, 0.1], [0.13, 0.15], [0.062, 0.24], [0.052, 0.5], [0.05, 0.9], [0.07, 1.02], [0.22, 1.12], [0.46, 1.28], [0.63, 1.55], [0.71, 1.9], [0.72, 2.2], [0.66, 2.58], [0.585, 2.92], [0.57, 3.0]];
    var outer = new T3.SplineCurve(ctrl.map(function (p) { return new T3.Vector2(p[0], p[1]); })).getPoints(260).map(function (p) { return new T3.Vector2(Math.max(p.x, 0.001), p.y); });
    var bowl = outer.filter(function (p) { return p.y >= 1.05; });
    var inner = bowl.map(function (p) { return new T3.Vector2(Math.max(p.x - 0.034, 0.001), p.y); });
    var shellPts = outer.concat(inner.slice().reverse());
    shellPts.push(new T3.Vector2(0.001, inner[0].y));
    var winePts = [new T3.Vector2(0.001, inner[0].y + 0.004)].concat(inner.filter(function (p) { return p.y < 2.95; }).map(function (p) { return new T3.Vector2(Math.max(p.x - 0.006, 0.001), p.y); }));
    winePts.push(new T3.Vector2(0.001, 2.95));
    var SEG = 84;

    var vert = 'varying vec3 vW;varying vec3 vN;varying vec3 vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vL=position;gl_Position=projectionMatrix*viewMatrix*w;}';
    var wineFrag = [
      'uniform vec3 uColor;uniform float uLevel;uniform float uTime;uniform float uAmp;uniform vec2 uSlosh;',
      'varying vec3 vW;varying vec3 vN;varying vec3 vL;',
      'float hgt(vec2 p){float w=sin(p.x*7.+uTime*5.)*sin(p.y*6.-uTime*4.2)+.6*sin((p.x+p.y)*11.+uTime*7.)+.4*sin(length(p)*16.-uTime*6.);return uLevel+dot(uSlosh,p)+uAmp*.03*w;}',
      'void main(){',
      ' float pl=hgt(vW.xz); if(vW.y>pl) discard;',
      ' vec3 V=normalize(cameraPosition-vW); vec3 N=normalize(vN); vec3 col; float a=1.;',
      ' if(gl_FrontFacing){',
      '  float nd=clamp(abs(dot(N,V)),0.,1.); float edge=pow(1.-nd,1.5);',
      '  col=uColor*mix(1.5,.42,edge);',
      '  float dp=pl-vW.y; col=mix(col,uColor*2.2+vec3(.14,.03,.05),(1.-smoothstep(0.,.13,dp))*.6);',
      '  col*=mix(.7,1.,smoothstep(1.0,2.3,vW.y));',
      '  vec3 H=normalize(normalize(vec3(-.5,.8,.7))+V); col+=pow(max(dot(N,H),0.),70.)*.55; a=.97;',
      ' } else {',
      '  vec3 ro=cameraPosition; vec3 rd=normalize(vW-ro); float t=(uLevel-ro.y)/rd.y; vec3 pp=ro+rd*t;',
      '  float e=.01; float h0=hgt(pp.xz); vec3 n=normalize(vec3(-(hgt(pp.xz+vec2(e,0.))-h0)/e,1.,-(hgt(pp.xz+vec2(0.,e))-h0)/e));',
      '  float f=pow(1.-clamp(dot(n,-rd),0.,1.),3.);',
      '  col=uColor*.95+vec3(.03,.0,.015); col=mix(col,vec3(.95,.8,.7),f*.4);',
      '  vec3 H=normalize(normalize(vec3(-.4,.9,.5))-rd); col+=pow(max(dot(n,H),0.),90.)*.9;',
      ' }',
      ' gl_FragColor=vec4(col,a);}'
    ].join('\n');
    var glassFrag = [
      'varying vec3 vW;varying vec3 vN;varying vec3 vL;',
      'void main(){vec3 V=normalize(cameraPosition-vW);vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;',
      ' float nd=clamp(dot(N,V),0.,1.);float fr=pow(1.-nd,3.);vec3 r=reflect(-V,N);',
      ' float h1=.55*smoothstep(.2,.0,abs(r.x-.5))*smoothstep(-.3,.3,r.y);',
      ' float h2=.3*smoothstep(.16,.0,abs(r.x+.72));',
      ' float h3=.35*smoothstep(.2,.0,abs(r.y-.78))*smoothstep(.0,.4,r.z);',
      ' float rim=smoothstep(2.955,3.0,vL.y)*.9;',
      ' float a=clamp(fr*.5+(h1+h2+h3)*.7+rim+.035,0.,.92);',
      ' vec3 c=vec3(.97,.92,.86)*(fr*.9+h1+h2+h3+rim)+vec3(.8,.85,.9)*.05;',
      ' gl_FragColor=vec4(c,a);}'
    ].join('\n');
    var floorFrag = [
      'uniform vec2 uC;varying vec2 vP;',
      'void main(){float s=smoothstep(1.05,.15,length((vP-uC)/vec2(1.,.82)));float g=smoothstep(1.9,.1,length(vP));',
      ' vec3 col=mix(vec3(.72,.34,.18),vec3(.04,.02,.015),s);float a=max(.24*g,.62*s);gl_FragColor=vec4(col,a);}'
    ].join('\n');

    var wineMat = new T3.ShaderMaterial({ vertexShader: vert, fragmentShader: wineFrag, side: T3.DoubleSide, transparent: true, uniforms: { uColor: { value: new T3.Color(wines[wineIdx].color) }, uLevel: { value: 1.95 }, uTime: { value: 0 }, uAmp: { value: 0 }, uSlosh: { value: new T3.Vector2(0, 0) } } });
    var glassMat = new T3.ShaderMaterial({ vertexShader: vert, fragmentShader: glassFrag, side: T3.DoubleSide, transparent: true, depthWrite: false });
    var wine = new T3.Mesh(new T3.LatheGeometry(winePts, SEG), wineMat); wine.renderOrder = 1;
    var shell = new T3.Mesh(new T3.LatheGeometry(shellPts, SEG), glassMat); shell.renderOrder = 2;
    var pivot = new T3.Group(); pivot.add(wine); pivot.add(shell);
    scene.add(pivot);
    var floorMat = new T3.ShaderMaterial({ vertexShader: 'varying vec2 vP;void main(){vP=position.xy*vec2(1.,-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: floorFrag, transparent: true, depthWrite: false, uniforms: { uC: { value: new T3.Vector2(0, 0) } } });
    var floor = new T3.Mesh(new T3.PlaneGeometry(12, 12), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.renderOrder = 0;
    scene.add(floor);

    function fit() {
      var w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      var th = Math.tan(FOV / 2);
      var d = Math.max(3.95 / (2 * th), 3.0 / (cam.aspect * 2 * th));
      var el = 0.2;
      cam.position.set(0, 1.5 + Math.sin(el) * d, Math.cos(el) * d);
      cam.lookAt(0, 1.5, 0);
      cam.updateProjectionMatrix();
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap); else window.addEventListener('resize', fit);

    /* состояние: пружина бокала + плеск */
    var S = { tilt: 0, vel: 0, target: 0, s: 0, sv: 0, amp: 0, drag: false, nx: 0, hover: false, gyro: null, t: 0 };
    var cur = new T3.Color(wines[wineIdx].color), tgt = new T3.Color(wines[wineIdx].color);
    function kick(a) { S.sv += (a || 1.6); S.amp = Math.min(1, S.amp + 0.8); }
    function step(dt) {
      S.t += dt;
      var target;
      if (S.drag) target = S.nx * 0.45;
      else if (S.gyro !== null) target = S.gyro * 0.45;
      else if (S.hover) target = S.nx * 0.12;
      else target = RM ? 0 : Math.sin(S.t * 0.7) * 0.06;
      var acc = (target - S.tilt) * 55 - S.vel * 6.5;
      S.vel += acc * dt; S.tilt += S.vel * dt;
      S.tilt = clamp(S.tilt, -0.6, 0.6);
      var lacc = -S.s * 40 - S.sv * 2.4 - acc * 0.045 - S.vel * 0.12;
      S.sv += lacc * dt; S.s += S.sv * dt; S.s = clamp(S.s, -0.4, 0.4);
      S.amp = clamp(S.amp + (Math.abs(acc) * 0.0009 + Math.abs(S.sv) * 0.01) * dt * 60 * 0.3, 0, 1) * Math.exp(-dt * 1.4);
      pivot.rotation.z = -S.tilt;
      wineMat.uniforms.uSlosh.value.set(S.s, Math.sin(S.t * 1.3) * 0.01 * (0.3 + S.amp));
      wineMat.uniforms.uAmp.value = S.amp + (RM ? 0 : 0.12);
      wineMat.uniforms.uLevel.value = 1.95 - Math.abs(S.tilt) * 0.3;
      wineMat.uniforms.uTime.value = S.t;
      floorMat.uniforms.uC.value.set(-Math.sin(S.tilt) * 0.5, 0);
      cur.lerp(tgt, 1 - Math.exp(-dt * 4));
      wineMat.uniforms.uColor.value.copy(cur);
    }
    var running = false, vis = true, raf = 0, last = 0;
    function loop(now) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      step(dt); renderer.render(scene, cam);
    }
    function start() { if (running || !vis || document.hidden) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; vis ? start() : stop(); }, { threshold: 0 }).observe(wrap);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); fail(); });

    /* управление */
    function nxOf(e) { var r = wrap.getBoundingClientRect(); return clamp(((e.clientX - r.left) / r.width - 0.5) / 0.4, -1, 1); }
    wrap.addEventListener('pointerdown', function (e) { S.drag = true; S.nx = nxOf(e); try { wrap.setPointerCapture(e.pointerId); } catch (x) {} });
    wrap.addEventListener('pointermove', function (e) { S.nx = nxOf(e); if (e.pointerType === 'mouse' && !S.drag) S.hover = true; });
    wrap.addEventListener('pointerleave', function () { S.hover = false; });
    var endDrag = function () { S.drag = false; };
    wrap.addEventListener('pointerup', endDrag); wrap.addEventListener('pointercancel', endDrag);
    wrap.addEventListener('lostpointercapture', endDrag);

    var gb = $('#gyro');
    if (gb && TOUCH && 'DeviceOrientationEvent' in window) gb.hidden = false;
    function onOri(e) { if (e.gamma == null) return; S.gyro = clamp(e.gamma / 35, -1, 1); }
    function enableGyro() { window.addEventListener('deviceorientation', onOri); gb.setAttribute('data-i', 'hero.gyroon'); gb.textContent = tx('hero.gyroon'); gb.setAttribute('aria-pressed', 'true'); }
    if (gb) gb.addEventListener('click', function () {
      var DO = window.DeviceOrientationEvent;
      if (DO && typeof DO.requestPermission === 'function') DO.requestPermission().then(function (r) { if (r === 'granted') enableGyro(); }).catch(function () {});
      else enableGyro();
    });

    glassApi = {
      ready: true, kick: kick,
      setColor: function (hex) { tgt.set(hex); kick(1.8); },
      intro: function () { S.tilt = -0.5; S.vel = 0; kick(1.2); },
      state: S, start: start
    };
    if (RM) { step(0.016); }
    start();
  }
  try { initGlass(); } catch (err) { html.classList.add('nogl'); if (window.console) console.error('glass', err); }

  /* ---------- маркизы ---------- */
  var mqs = [];
  function mqLayout() {
    mqs.forEach(function (m) {
      m.t.innerHTML = m.base;
      m.w0 = m.t.scrollWidth || 1;
      var n = 1;
      while (m.t.scrollWidth < window.innerWidth * 2 + m.w0 && n < 12) { m.t.innerHTML += m.base; n++; }
    });
  }
  $$('.mq').forEach(function (el) {
    var t = $('.mq-t', el);
    var m = { el: el, t: t, base: t.innerHTML, sp: parseFloat(el.getAttribute('data-sp')) || 1, x: 0, w0: 1, vis: true };
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { m.vis = en[0].isIntersecting; }).observe(el);
    mqs.push(m);
  });

  /* ---------- счётчики ---------- */
  function fmtNum(n, sep) { var s = String(Math.round(n)); return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; }
  function counters() {
    $$('[data-n]').forEach(function (el) {
      var end = +el.getAttribute('data-n'), sep = el.hasAttribute('data-sep');
      if (NOMO) { el.textContent = fmtNum(end, sep); return; }
      var o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { gsap.to(o, { v: end, duration: 2.2, ease: 'power2.out', onUpdate: function () { el.textContent = fmtNum(o.v, sep); } }); } });
    });
  }

  /* ---------- глубина ---------- */
  var lastT = 0;
  function setDepth(t) {
    var n = $('#depN'), l = $('#depL'); if (!n) return;
    var desc = t < 7.4;
    var v = desc ? clamp(t / 6.5, 0, 1) * 18 : clamp((t - 8) / 5, 0, 1) * 740;
    n.textContent = desc ? v.toFixed(1).replace('.', lang === 'en' ? '.' : ',') : fmtNum(v);
    l.textContent = tx(desc ? 'ter.dep' : 'ter.alt');
  }

  /* ---------- сцена «Терруар» ---------- */
  function initTerroir() {
    var svgNS = 'http://www.w3.org/2000/svg';
    // листья: оборачиваем в группы, чтобы масштабировать от основания
    $$('#leaves use').forEach(function (u) {
      var g = document.createElementNS(svgNS, 'g'); g.setAttribute('transform', u.getAttribute('transform')); u.removeAttribute('transform');
      u.parentNode.insertBefore(g, u); g.appendChild(u); u.setAttribute('class', 'lf');
    });
    // гроздь
    var cl = $('#cluster'), rows = [4, 5, 4, 3, 2, 1], hs = '';
    hs += '<path class="ln" d="M520 340v14" stroke-width="5"/>';
    rows.forEach(function (n, j) { for (var i = 0; i < n; i++) { var cx = 520 + (i - (n - 1) / 2) * 29, cy = 366 + j * 24; hs += '<g class="gr"><circle cx="' + cx + '" cy="' + cy + '" r="15.5" fill="url(#gb)" stroke="#1a0510" stroke-width=".6"/><circle cx="' + (cx - 5) + '" cy="' + (cy - 6) + '" r="3.2" fill="#fff" opacity=".35"/></g>'; } });
    cl.innerHTML = hs;
    if (NOMO) return;

    var st = $$('.st'), up = $('#terUp');
    gsap.set(st.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(up, { clipPath: 'circle(0% at 50% 100%)' });
    var paths = $$('#roots path, #trunk, #canes path');
    paths.forEach(function (p) { p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; });
    var upCaps = $$('#terUp .cap');
    gsap.set(upCaps, { autoAlpha: 0, y: 36 });
    gsap.set('.lf', { scale: 0, transformOrigin: '50% 100%' });
    gsap.set('.gr', { scale: 0, transformOrigin: '50% 50%' });
    gsap.set('#bottle', { y: 160 + 560 });

    var span = function () { return innerHeight * (MOBILE ? 6.4 : 8.6); };
    tlTer = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#terruno', start: 'top top', end: function () { return '+=' + span(); }, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: function (self) {
          lastT = tlTer.time(); setDepth(lastT);
          $('#terRuler').style.setProperty('--ry', (-lastT * 90) + 'px');
          $('#terBar').style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
        }
      }
    });
    var tl = tlTer;
        tl.fromTo(st[0].querySelector('img'), { yPercent: 6 }, { yPercent: -6, duration: 1.4 }, 0);
    [1, 2, 3].forEach(function (i) {
      var t0 = i * 2 - 1;
      tl.to(st[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power1.inOut' }, t0);
      tl.fromTo(st[i].querySelector('img'), { yPercent: 7 }, { yPercent: -7, duration: 2 }, t0);
      tl.from(st[i].querySelector('.cap'), { autoAlpha: 0, y: 36, duration: 0.6 }, t0 + 0.7);
    });
    tl.to('.ter-h, .ter-ruler', { autoAlpha: 0, duration: 0.6 }, 7);
    tl.to(up, { clipPath: 'circle(150% at 50% 100%)', duration: 1.4, ease: 'power1.inOut' }, 7);
    tl.fromTo('#terUp > img', { scale: 1.2 }, { scale: 1, duration: 8 }, 7);
    var step = function (i, a, o) { tl.fromTo(upCaps[i], { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.5 }, a); if (o) tl.to(upCaps[i], { autoAlpha: 0, y: -24, duration: 0.4 }, o); };
    step(0, 8.3, 9.5);
    tl.to('#roots path', { strokeDashoffset: 0, stagger: 0.12, duration: 0.7 }, 8.3);
    tl.to('#trunk', { strokeDashoffset: 0, duration: 1.3 }, 9);
    step(1, 10, 11.2);
    tl.to('#canes path', { strokeDashoffset: 0, stagger: 0.25, duration: 0.8 }, 10.2);
    tl.to('.lf', { scale: 1, stagger: 0.1, duration: 0.6, ease: 'back.out(1.7)' }, 10.6);
    step(2, 11.7, 12.7);
    tl.to('.gr', { scale: 1, stagger: { each: 0.06, from: 'start' }, duration: 0.5, ease: 'back.out(2)' }, 11.9);
    step(3, 13.2);
    tl.to('#bottle', { y: 160, duration: 1.4, ease: 'power2.out' }, 13.2);
    tl.to({}, { duration: 1 }, 14.6);
  }

  /* ---------- горизонтальная лента «Год урожая» ---------- */
  function initHarvest() {
    if (NOMO) return;
    var view = $('#cosView'), track = $('#cosTrack');
    var dist = function () { return Math.max(0, track.scrollWidth - view.clientWidth); };
    var nEl = $('#cosN'), bar = $('#cosBar');
    gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: '#cosecha', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: function (s) { bar.style.transform = 'scaleX(' + s.progress.toFixed(4) + ')'; var n = Math.min(12, Math.round(s.progress * 11) + 1); nEl.textContent = (n < 10 ? '0' : '') + n; }
      }
    });
  }

  /* ---------- общая анимация ---------- */
  function initMotion() {
    // маски заголовков
    $$('.mask').forEach(function (m) {
      gsap.from($('span', m), { yPercent: 112, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: m, start: 'top 90%' } });
    });
    $$('.k, .vin-head p, .cel-head p, .cata-l p, .facts li, .form > *').forEach(function (el) {
      if (el.closest('.ter') || el.closest('.hero')) return;
      gsap.from(el, { opacity: 0, y: 28, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
    });
    $$('.card, .tile, .stat, .cata-ph, .man-media > *').forEach(function (el) {
      gsap.from(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 94%' }, clearProps: 'clipPath' });
    });
    // параллакс картинок
    $$('img[data-par]').forEach(function (im) {
      var p = +im.getAttribute('data-par');
      gsap.set(im, { scale: 1.25 });
      gsap.fromTo(im, { yPercent: -p }, { yPercent: p, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.cata-bg img').forEach(function (im) {
      gsap.fromTo(im, { yPercent: -8, scale: 1.2 }, { yPercent: 8, scale: 1.2, ease: 'none', scrollTrigger: { trigger: '#cata', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.big', { yPercent: 25 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    // hero: параллакс при прокрутке
    gsap.to('.hero-bg img', { yPercent: 14, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-h1', { yPercent: -24, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // лёгкий наклон карточек при наведении (десктоп)
  }

  /* ---------- hero: появление ---------- */
  function splitHero() {
    $$('[data-split]').forEach(function (el) {
      var s = el.textContent; el.textContent = '';
      for (var i = 0; i < s.length; i++) { var c = document.createElement('span'); c.className = 'ch'; c.textContent = s.charAt(i); el.appendChild(c); }
    });
  }
  function heroIntro() {
    if (NOMO) return;
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.hero-h1 .ch', { yPercent: 115, rotate: 9, duration: 1.3, stagger: 0.07 }, 0);
    tl.from('.hero-panel > *', { opacity: 0, y: 26, duration: 0.9, stagger: 0.09, ease: 'power3.out' }, 0.25);
    tl.from('.glass-wrap', { opacity: 0, scale: 0.92, duration: 1.2, ease: 'power3.out' }, 0.1);
    tl.from('.nav', { yPercent: -100, duration: 0.9 }, 0.3);
    tl.from('.hero .mq', { yPercent: 100, duration: 0.9 }, 0.5);
    if (glassApi) setTimeout(function () { glassApi.intro(); }, 200);
  }

  /* ---------- прелоадер ---------- */
  function runPre(done) {
    var pre = $('#pre');
    if (!pre) return done();
    if (NOMO) { pre.parentNode.removeChild(pre); return done(); }
    document.body.style.overflow = 'hidden';
    var n = { v: 0 }, bar = $('.pbar i', pre), pp = $('.pp', pre);
    var animDone = false, loaded = document.readyState === 'complete', opened = false;
    var open = function () {
      if (opened || !animDone || !loaded) return; opened = true;
      var tl = gsap.timeline({ onComplete: function () { pre.parentNode.removeChild(pre); document.body.style.overflow = ''; if (lenis) lenis.start(); ScrollTrigger.refresh(); } });
      tl.to('.pc', { opacity: 0, scale: 1.08, duration: 0.45, ease: 'power2.in' });
      tl.to('.pl', { xPercent: -101, duration: 1, ease: 'power4.inOut' }, 0.3);
      tl.to('.pr', { xPercent: 101, duration: 1, ease: 'power4.inOut' }, 0.3);
      tl.add(done, 0.55);
    };
    gsap.to(n, { v: 100, duration: 1.7, ease: 'power1.inOut', onUpdate: function () { bar.style.width = n.v + '%'; pp.textContent = Math.round(n.v) + ' %'; }, onComplete: function () { animDone = true; open(); } });
    if (!loaded) window.addEventListener('load', function () { loaded = true; open(); });
    setTimeout(function () { animDone = true; loaded = true; open(); }, 4500);
  }

  /* ---------- Lenis, курсор, меню ---------- */
  function initLenis() {
    if (NOMO || !window.Lenis) return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  function initTicker() {
    // маркизы + скорость прокрутки
    var prev = performance.now();
    var pg = $('#prog');
    var onScroll = function () { var h = html.scrollHeight - innerHeight; pg.style.transform = 'scaleX(' + (h > 0 ? clamp(window.pageYOffset / h, 0, 1) : 0).toFixed(4) + ')'; };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (NOMO) return;
    var tick = function () {
      var now = performance.now(), dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      var v = Math.abs(ScrollTrigger.getVelocity ? ScrollTrigger.getVelocity() : 0);
      mqs.forEach(function (m) {
        if (!m.vis) return;
        var dir = m.sp < 0 ? -1 : 1;
        m.x += dir * (Math.abs(m.sp) * 48 + Math.min(v, 4000) * 0.14) * dt;
        var off = ((m.x % m.w0) + m.w0) % m.w0;
        m.t.style.transform = 'translate3d(' + (-off) + 'px,0,0)';
      });
    };
    gsap.ticker.add(tick);
  }
  function initCursor() {
    if (!(FINE && !NOMO)) return;
    var c1 = $('#cur'), c2 = $('#cur2'), x = -100, y = -100, cx = x, cy = y, shown = false;
    window.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; if (!shown) { shown = true; cx = x; cy = y; } });
    gsap.ticker.add(function () {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      c1.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      c2.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    });
    document.addEventListener('mouseover', function (e) { var t = e.target.closest && e.target.closest('a,button,[data-mag],input,label,.glass-wrap'); c2.classList.toggle('on', !!t && !t.closest('.glass-wrap')); });
    $$('[data-mag]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) { var r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4, ease: 'power3.out' }); });
      el.addEventListener('mouseleave', function () { gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.4)' }); });
    });
  }
  function initMenu() {
    var bg = $('#burger'), menu = $('#menu');
    var set = function (open) {
      menu.classList.toggle('open', open);
      bg.setAttribute('aria-expanded', open ? 'true' : 'false');
      bg.setAttribute('aria-label', tx(open ? 'menu.close' : 'menu.open'));
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (lenis) open ? lenis.stop() : lenis.start();
      else document.body.style.overflow = open ? 'hidden' : '';
      if (open) { var a = $('a', menu); if (a) setTimeout(function () { a.focus(); }, 80); }
    };
    bg.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); bg.focus(); } });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    // якоря
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) { if (id === '#top') { e.preventDefault(); goTo(0); } return; }
        var t = $(id); if (!t) return;
        e.preventDefault();
        setTimeout(function () { goTo(t); }, menu.classList.contains('open') ? 60 : 0);
      });
    });
  }
  function goTo(t) {
    if (lenis) lenis.scrollTo(t, { duration: 1.8, easing: function (x) { return 1 - Math.pow(1 - x, 4); } });
    else if (t === 0) window.scrollTo(0, 0); else t.scrollIntoView({ behavior: NOMO ? 'auto' : 'smooth' });
    if (t !== 0 && t.id) { try { history.replaceState(null, '', '#' + t.id); } catch (e) {} }
  }

  /* ---------- форма ---------- */
  var formTouched = false;
  var form = $('#form');
  function setErr(id, key) {
    var map = { fName: ['eName', 'f.e.name'], fDate: ['eDate', 'f.e.date'], fGuests: ['eGuests', 'f.e.guests'] };
    var inp = $('#' + id), er = $('#' + map[id][0]);
    if (key) { errKeys[id] = key; er.textContent = tx(key); inp.setAttribute('aria-invalid', 'true'); }
    else { delete errKeys[id]; er.textContent = ''; inp.removeAttribute('aria-invalid'); }
  }
  function todayStr() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  var fDate = $('#fDate'); fDate.min = todayStr();
  var fG = $('#fGuests');
  $('#gMinus').addEventListener('click', function () { fG.value = clamp((parseInt(fG.value, 10) || 2) - 1, 1, 12); setErr('fGuests'); });
  $('#gPlus').addEventListener('click', function () { fG.value = clamp((parseInt(fG.value, 10) || 0) + 1, 1, 12); setErr('fGuests'); });
  $$('input[name=vlang]').forEach(function (r) { r.addEventListener('change', function () { formTouched = true; }); });
  ['fName', 'fDate', 'fGuests'].forEach(function (id) { $('#' + id).addEventListener('input', function () { setErr(id); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#fName').value.trim(), date = fDate.value, g = parseInt(fG.value, 10), ok = true, first = null;
    if (name.length < 2) { setErr('fName', 'f.e.name'); ok = false; first = first || $('#fName'); } else setErr('fName');
    if (!date || date < todayStr()) { setErr('fDate', 'f.e.date'); ok = false; first = first || fDate; } else setErr('fDate');
    if (!(g >= 1 && g <= 12)) { setErr('fGuests', 'f.e.guests'); ok = false; first = first || fG; } else setErr('fGuests');
    if (!ok) { first.focus(); return; }
    lastOk = { name: name, date: date, n: g, lang: ($('input[name=vlang]:checked') || {}).value || lang };
    renderOk();
    form.classList.add('done');
    $('#ok').focus();
    if (HAS_GSAP) ScrollTrigger.refresh();
  });
  $('#okAgain').addEventListener('click', function () {
    form.reset(); form.classList.remove('done'); lastOk = null; formTouched = false; fG.value = 2;
    $$('input[name=vlang]').forEach(function (r) { r.checked = r.value === lang; });
    $('#fName').focus(); if (HAS_GSAP) ScrollTrigger.refresh();
  });

  /* ---------- запуск ---------- */
  mqLayout();
  splitHero();
  applyLang(lang);
  counters();
  initLenis();
  initTicker();
  initMenu();
  initCursor();
  if (!NOMO) {
    initMotion();
    initTerroir();
    initHarvest();
    ScrollTrigger.sort();
  } else { initTerroir(); }
  var refresh = function () { mqLayout(); if (HAS_GSAP) ScrollTrigger.refresh(); };
  window.addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(mqLayout, 200); });
  runPre(heroIntro);

  window.__bodega = { setWine: setWine, applyLang: applyLang, glass: function () { return glassApi; }, wineIdx: function () { return wineIdx; }, tl: function () { return tlTer; } };
})();
