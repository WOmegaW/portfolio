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
    if (i === wineIdx && glassApi && glassApi.ready) { glassApi.setColor(wines[i].color); return; }
    wineIdx = i;
    $$('#vsw button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    updateWines();
    if (glassApi) glassApi.setColor(wines[i].color);
    if (HAS_GSAP && !RM) gsap.fromTo('#wcard > *', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' });
  }

  /* ---------- 3D: студия, бокал, бутылка (Three.js) ---------- */
  var GL_OK = !!window.THREE && !/[?&]nogl/.test(location.search);
  function makeRenderer(canvas) {
    var T3 = THREE;
    var probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;
    var r = new T3.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = T3.SRGBColorSpace;
    r.toneMapping = T3.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    return r;
  }
  function gradTex(T3, kind) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d'), gr;
    if (kind === 'soft') { gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(0.55, '#c9c9c9'); gr.addColorStop(1, '#1a1a1a'); }
    else { gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#303030'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(0.78, '#2a2a2a'); gr.addColorStop(1, '#050505'); }
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    var t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t;
  }
  /* процедурная HDR-студия: софтбоксы, полосы, тёмные флаги */
  function buildStudio(T3) {
    var s = new T3.Scene(); s.background = new T3.Color(0.006, 0.004, 0.003);
    var add = function (w, h, pos, rgb, k, tex) {
      var mat = new T3.MeshBasicMaterial({ color: new T3.Color(rgb[0] * k, rgb[1] * k, rgb[2] * k), side: T3.DoubleSide });
      if (tex) mat.map = tex;
      var m = new T3.Mesh(new T3.PlaneGeometry(w, h), mat); m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 1.4, 0); s.add(m); return m;
    };
    add(4.5, 2.6, [0.8, 7.5, -0.6], [1, 0.95, 0.88], 9, gradTex(T3, 'soft'));   // верхний софтбокс
    add(1.1, 10, [-6.2, 1.6, 1.4], [0.92, 0.96, 1], 14);                      // левая полоса, холодная
    add(0.55, 10, [5.8, 1.6, 2.2], [1, 0.82, 0.62], 10);                      // правая узкая, тёплая
    add(0.35, 9, [-3.6, 1.6, -5.6], [1, 0.9, 0.8], 9);                        // контровая полоса
    add(11, 7, [0, 4.2, -7.5], [1, 0.74, 0.5], 3.2, gradTex(T3, 'grad'));     // задний мягкий свет — просвечивает вино
    var floor = new T3.Mesh(new T3.PlaneGeometry(40, 40), new T3.MeshBasicMaterial({ color: new T3.Color(0.035, 0.016, 0.009) }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.2; s.add(floor);       // тёплый стол
    [[-2.2, 4, 5.5, 1.2, 4], [3.2, 3.6, 5, 1.6, 4.5]].forEach(function (f) {       // тёмные флаги перед камерой
      var m = new T3.Mesh(new T3.PlaneGeometry(f[3], f[4]), new T3.MeshBasicMaterial({ color: 0x000000, side: T3.DoubleSide }));
      m.position.set(f[0], f[1], f[2]); m.lookAt(0, 1.4, 0); s.add(m);
    });
    return s;
  }
  function envFrom(renderer, T3, studio) {
    var pm = new T3.PMREMGenerator(renderer);
    var tex = pm.fromScene(studio, 0.0).texture; pm.dispose();
    return tex;
  }
  /* утолщение профиля по нормали внутрь */
  function offsetIn(pts, t) {
    return pts.map(function (p, i) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      var tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
      var nx = ty / l, ny = -tx / l; // наружу (профиль идёт снизу вверх)
      return new THREE.Vector2(Math.max(0.001, p.x - nx * t), p.y - ny * t);
    });
  }
  function smoothProfile(T3, ctrl, n) {
    var c = new T3.CatmullRomCurve3(ctrl.map(function (p) { return new T3.Vector3(p[0], p[1], 0); }), false, 'centripetal');
    return c.getPoints(n).map(function (p) { return new T3.Vector2(Math.max(p.x, 0.001), p.y); });
  }

  /* ---------- бокал ---------- */
  function initGlass() {
    var wrap = $('#glass'), canvas = $('#gl');
    var fail = function () { html.classList.add('nogl'); };
    if (!GL_OK) return fail();
    var T3 = THREE, renderer;
    try { renderer = makeRenderer(canvas); } catch (e) { return fail(); }
    if (!renderer) return fail();
    var scene = new T3.Scene();
    var cam = new T3.PerspectiveCamera(28, 1, 0.1, 60);
    var FOV = 28 * Math.PI / 180;

    var studio = buildStudio(T3);
    var env = envFrom(renderer, T3, studio);
    var crt = new T3.WebGLCubeRenderTarget(256, { type: T3.HalfFloatType, generateMipmaps: true, minFilter: T3.LinearMipmapLinearFilter });
    new T3.CubeCamera(0.1, 100, crt).update(renderer, studio);

    /* профиль Bordeaux: плоская база, тонкая ножка, яйцевидная чаша, чуть сходящаяся к кромке */
    var ctrl = [[0.001, 0], [0.3, 0], [0.43, 0.004], [0.468, 0.02], [0.46, 0.042], [0.38, 0.06], [0.22, 0.092], [0.11, 0.15], [0.062, 0.26], [0.047, 0.5], [0.044, 0.85], [0.05, 1.1], [0.085, 1.22], [0.19, 1.3], [0.33, 1.42], [0.47, 1.62], [0.56, 1.88], [0.6, 2.15], [0.595, 2.4], [0.55, 2.68], [0.5, 2.92], [0.485, 3.04]];
    var outer = smoothProfile(T3, ctrl, 420);
    var WALL = 0.026;
    var bowl = outer.filter(function (p) { return p.y >= 1.5; });
    var inner = offsetIn(bowl, WALL);
    var lip = [], tipO = outer[outer.length - 1], tipI = inner[inner.length - 1];
    for (var a = 0; a <= 8; a++) { var q = a / 8 * Math.PI; var cx = (tipO.x + tipI.x) / 2, rr = Math.abs(tipO.x - tipI.x) / 2; lip.push(new T3.Vector2(cx + Math.cos(q) * rr, tipO.y + Math.sin(q) * rr * 0.9)); }
    var floorY = 1.44;                                           // толстое дно чаши
    var bottom = [new T3.Vector2(0.001, floorY)];
    for (var b = 1; b <= 5; b++) { var u = b / 5; bottom.push(new T3.Vector2(inner[0].x * u, floorY + (inner[0].y - floorY) * Math.pow(u, 3))); }
    var shellPts = outer.concat(lip, inner.slice().reverse(), bottom.slice().reverse());
    var winePts = [new T3.Vector2(0.001, floorY + 0.006)].concat(bottom.slice(1).map(function (p) { return new T3.Vector2(Math.max(0.001, p.x - 0.004), p.y + 0.006); }), offsetIn(inner, 0.004).slice(1).filter(function (p) { return p.y < 3.0; }));
    winePts.push(new T3.Vector2(0.001, 3.0));
    var SEG = 128, LEVEL = 2.02, LOWL = 1.8, EMPTY = floorY + 0.05, JTOP = 4.7, JG = 52;
    /* таблица внутреннего радиуса по высоте: стенки для height-field */
    var RT_N = 160, RT_Y0 = 1.4, RT_Y1 = 3.06, RT = new Float32Array(RT_N + 1);
    (function () {
      var j = 0;
      for (var i = 0; i <= RT_N; i++) {
        var y = RT_Y0 + (RT_Y1 - RT_Y0) * i / RT_N;
        while (j < inner.length - 2 && inner[j + 1].y < y) j++;
        var a = inner[j], b = inner[j + 1];
        RT[i] = a.x + (b.x - a.x) * clamp((y - a.y) / ((b.y - a.y) || 1), 0, 1);
      }
    })();
    function rin(y) { var f = clamp((y - RT_Y0) / (RT_Y1 - RT_Y0), 0, 1) * RT_N, i = Math.min(RT_N - 1, f | 0); return RT[i] + (RT[i + 1] - RT[i]) * (f - i) - 0.004; }

    /* ---- шейдеры ---- */
    var shCommon = [
      'uniform samplerCube uEnv;uniform sampler2D uH;uniform float uLevel;uniform vec2 uSlosh;',
      'vec4 hs(vec2 p){return texture2D(uH,p*.694444+.5);}',
      'float hgt(vec2 p){vec4 t=hs(p);return uLevel+uSlosh.x*p.x+uSlosh.y*p.y+(t.b-.5)*.16;}',
      'vec3 E(vec3 d,float l){return textureCubeLodEXT(uEnv,d,l).rgb;}',
      'float F(float c,float f0){return f0+(1.-f0)*pow(1.-c,5.);}'
    ].join('\n');
    var vert = 'varying vec3 vW;varying vec3 vN;varying vec3 vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vL=position;gl_Position=projectionMatrix*viewMatrix*w;}';
    var wineFrag = shCommon + '\n' + [
      'uniform vec3 uC0;uniform vec3 uC1;uniform vec3 uC2;uniform float uP1;uniform float uP2;uniform float uFlat;',
      'uniform float uTime;uniform vec3 uJet;uniform float uBot;uniform float uCx;',
      'varying vec3 vW;varying vec3 vN;varying vec3 vL;',
      'float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
      'float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);',
      ' return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),',
      '            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}',
      /* доля нового вина в точке: колонна под струёй + заполнение снизу вверх, всё с шумом и расширяющейся кромкой */
      'float mixF(vec3 p,float u,float n){',
      ' if(uFlat>.5) return u;',
      ' float H=max(uLevel-uBot,.2); float d=clamp((uLevel-p.y)/H,0.,1.2);',
      ' float rr=length(p.xz-uJet.xy)+n*.22;',
      ' float head=smoothstep(0.,.3,u)*1.35-.12;',
      ' float w=.07+.28*d*d;',
      ' float pl=smoothstep(w,w*.35,rr)*smoothstep(head,head-.22,d+n*.14)*smoothstep(0.,.06,u);',
      ' float yb=mix(uBot-.3,uLevel+.22,smoothstep(.04,.92,u));',
      ' float e=.05+.14*u;',
      ' float bk=smoothstep(yb+e,yb-e,p.y+n*.17);',
      ' return clamp(max(max(pl,bk),smoothstep(.9,1.,u)),0.,1.);}',
      'vec3 wcol(vec3 p){',
      ' vec3 q=p*vec3(5.5,4.,5.5)+vec3(uTime*.25,-uTime*.6,uTime*.1);',
      ' float n=vn(q)*.62+vn(q*2.3+7.1)*.38-.5;',
      ' return mix(mix(uC0,uC1,mixF(p,uP1,n)),uC2,mixF(p,uP2,-n));}',
      'vec3 absorb(vec3 bl,float L,vec3 c){return bl*pow(c,vec3(clamp(L,.1,.8)/.66));}',
      'float bub(vec2 p){vec2 g=p*40.;vec2 i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453);',
      ' vec2 o=(vec2(fract(h*7.13),fract(h*3.71))-.5)*.55;float r=.2+.22*fract(h*13.7);float d=length(f-o);',
      ' return smoothstep(r,r*.6,d)*(.55+.45*smoothstep(r*.55,r,d));}',
      'void main(){',
      ' float pl=hgt(vW.xz); if(vW.y>pl) discard;',
      ' vec3 V=normalize(cameraPosition-vW); vec3 col;',
      ' if(gl_FrontFacing){',
      '  vec3 N=normalize(vN); float nd=clamp(dot(N,V),0.,1.);',
      '  vec3 C=wcol(vW);',
      '  float L=2.*length(vL.xz)*nd;',
      '  vec3 T=refract(-V,N,1./1.34); vec3 bl=E(normalize(vec3(T.x,abs(T.y)*.4+.32,T.z)),4.)*1.75+vec3(.04,.016,.01);',
      '  col=absorb(bl,L,C);',
      '  col*=1.-.55*pow(1.-nd,2.6);',
      '  float dp=pl-vW.y; float m=exp(-pow(dp/.018,2.));',
      '  col=mix(col,col*.5+C*.5*bl,m*.45); col+=m*vec3(.16,.07,.06)*pow(1.-nd,.6);',
      '  col+=E(reflect(-V,N),0.)*F(nd,.025);',
      ' } else {',
      '  vec3 ro=cameraPosition; vec3 rd=normalize(vW-ro); float t=(uLevel-ro.y)/rd.y; vec3 pp=ro+rd*t;',
      '  t=(hgt(pp.xz)-ro.y)/rd.y; pp=ro+rd*t;',
      '  vec4 tx=hs(pp.xz);',
      '  vec3 n=normalize(vec3(-(uSlosh.x+(tx.r-.5)*2.),1.,-(uSlosh.y+(tx.g-.5)*2.)));',
      '  float c=clamp(dot(n,-rd),0.,1.); float f=F(c,.02);',
      '  vec3 bl=E(normalize(vec3(rd.x*.6,.4,rd.z)),4.)*1.75+vec3(.04,.016,.01);',
      '  vec3 C=sqrt(wcol(pp)*wcol(vW));',
      '  float L=length(vW-pp);',
      '  col=absorb(bl,L*.9,C)*(1.-f)+E(reflect(rd,n),0.)*f;',
      '  float rimd=smoothstep(.5,.62,length(pp.xz-vec2(uCx,0.))); col*=1.-rimd*.3;',
      '  float fm=tx.a;',
      '  if(fm>.012){',
      '   float b=bub(pp.xz)*.85+bub(pp.xz*2.2+vec2(4.7,1.3))*.55;',
      '   float fa=clamp(fm*(.3+b*1.15)*1.3,0.,1.);',
      '   vec3 lit=E(n,3.)*1.2+.18;',
      '   vec3 fc=(C*2.6+vec3(.2,.085,.075))*lit+E(reflect(rd,n),1.)*.14*b;',
      '   col=mix(col,fc,fa*.88);',
      '  }',
      ' }',
      ' gl_FragColor=vec4(col,1.);',
      ' #include <tonemapping_fragment>',
      ' #include <encodings_fragment>',
      '}'
    ].join('\n');

    /* ---- height-field 64x64: волновое уравнение, стенки по профилю бокала ---- */
    var GN = 64, GD = 0.72, GDX = 2 * GD / GN, GNN = GN * GN;
    var gh = new Float32Array(GNN), gv = new Float32Array(GNN), gl = new Float32Array(GNN), gf = new Float32Array(GNN);
    var gmask = new Uint8Array(GNN), gd = new Float32Array(GNN), gmen = new Float32Array(GNN), gtex = new Uint8Array(GNN * 4);
    var gwall = new Int32Array(GNN), gwnx = new Float32Array(GNN), gwn = 0;
    var gcx = new Float32Array(GN), gcz = new Float32Array(GN);
    for (var gi = 0; gi < GN; gi++) { gcx[gi] = -GD + (gi + 0.5) * GDX; }
    for (var gk = 0; gk < GNN; gk++) { gtex[gk * 4] = 128; gtex[gk * 4 + 1] = 128; gtex[gk * 4 + 2] = 128; }
    var hTex = new T3.DataTexture(gtex, GN, GN, T3.RGBAFormat);
    hTex.magFilter = hTex.minFilter = T3.LinearFilter; hTex.generateMipmaps = false; hTex.needsUpdate = true;
    var MEN_A = 0.026, MEN_L = 0.04, WK = 0.3;      // мениск, (c·dt/dx)^2
    function maskUpdate(level, tilt) {
      var st = Math.sin(tilt), ct = Math.cos(tilt); gwn = 0;
      for (var j = 0; j < GN; j++) {
        var z = gcx[j];
        for (var i = 0; i < GN; i++) {
          var k = j * GN + i, x = gcx[i];
          var lx = x * ct - level * st, ly = x * st + level * ct;
          var d = rin(ly) - Math.sqrt(lx * lx + z * z);
          gd[k] = d;
          var on = d > -GDX * 0.55 ? 1 : 0;
          if (on && !gmask[k]) { gh[k] = 0; gv[k] = 0; }
          if (!on) { gh[k] = 0; gv[k] = 0; gf[k] = 0; }
          gmask[k] = on;
          gmen[k] = on ? MEN_A * Math.exp(-Math.max(d, 0) / MEN_L) : MEN_A;
          if (on && d < GDX * 1.3) { var cx = level * st / ct, ox = x - cx, rr = Math.sqrt(ox * ox + z * z) || 1; gwall[gwn] = k; gwnx[gwn++] = ox / rr; }
        }
      }
    }
    function waveStep(dt, damp) {
      var i, j, k, h, s, c;
      for (j = 0; j < GN; j++) for (i = 0; i < GN; i++) {
        k = j * GN + i; if (!gmask[k]) { gl[k] = 0; continue; }
        h = gh[k]; s = 0; c = 0;
        if (i > 0 && gmask[k - 1]) { s += gh[k - 1]; c++; }
        if (i < GN - 1 && gmask[k + 1]) { s += gh[k + 1]; c++; }
        if (j > 0 && gmask[k - GN]) { s += gh[k - GN]; c++; }
        if (j < GN - 1 && gmask[k + GN]) { s += gh[k + GN]; c++; }
        gl[k] = s - c * h;
      }
      var dm = Math.exp(-damp * dt);
      for (k = 0; k < GNN; k++) {
        if (!gmask[k]) continue;
        gv[k] = (gv[k] + WK * gl[k]) * dm;
        gh[k] += gv[k] + 0.07 * gl[k];
      }
    }
    /* поверхность -> текстура: R,G — наклон, B — высота, A — пена */
    function encodeTex() {
      var mean = 0, cnt = 0, k, i, j;
      for (k = 0; k < GNN; k++) if (gmask[k]) { mean += gh[k]; cnt++; }
      mean = cnt ? mean / cnt : 0;
      for (k = 0; k < GNN; k++) if (gmask[k]) gh[k] -= mean;
      for (j = 0; j < GN; j++) for (i = 0; i < GN; i++) {
        k = j * GN + i; var o = k * 4;
        if (!gmask[k]) { gtex[o] = 128; gtex[o + 1] = 128; gtex[o + 2] = clamp((MEN_A / 0.16 + 0.5) * 255, 0, 255); gtex[o + 3] = 0; continue; }
        var hc = gh[k] + gmen[k];
        var hl = (i > 0 && gmask[k - 1]) ? gh[k - 1] + gmen[k - 1] : hc, hr = (i < GN - 1 && gmask[k + 1]) ? gh[k + 1] + gmen[k + 1] : hc;
        var hu = (j > 0 && gmask[k - GN]) ? gh[k - GN] + gmen[k - GN] : hc, hd = (j < GN - 1 && gmask[k + GN]) ? gh[k + GN] + gmen[k + GN] : hc;
        var sx = (hr - hl) / (2 * GDX), sz = (hd - hu) / (2 * GDX);
        gtex[o] = clamp(sx * 0.5 + 0.5, 0, 1) * 255; gtex[o + 1] = clamp(sz * 0.5 + 0.5, 0, 1) * 255;
        gtex[o + 2] = clamp(hc / 0.16 + 0.5, 0, 1) * 255; gtex[o + 3] = clamp(gf[k], 0, 1) * 255;
      }
      hTex.needsUpdate = true;
    }
    function foamStep(dt, jx, jz, jk, rim) {
      var i, j, k, s, c, f;
      for (j = 0; j < GN; j++) for (i = 0; i < GN; i++) {
        k = j * GN + i; if (!gmask[k]) continue;
        f = gf[k]; s = 0; c = 0;
        if (i > 0 && gmask[k - 1]) { s += gf[k - 1]; c++; }
        if (i < GN - 1 && gmask[k + 1]) { s += gf[k + 1]; c++; }
        if (j > 0 && gmask[k - GN]) { s += gf[k - GN]; c++; }
        if (j < GN - 1 && gmask[k + GN]) { s += gf[k + GN]; c++; }
        if (c) f += (s / c - f) * Math.min(1, dt * 2.2);
        if (jk > 0.01) { var dx = gcx[i] - jx, dz = gcx[j] - jz, g = Math.exp(-(dx * dx + dz * dz) / 0.006); f += jk * 4.5 * g * dt; }
        if (rim > 0.01 && gd[k] < 0.07) f += rim * dt * 0.9 * Math.exp(-Math.max(gd[k], 0) / 0.03);
        f -= dt * (0.05 + 0.3 * f * f + 0.06 * (1 - f) * f);
        gf[k] = f < 0 ? 0 : (f > 1 ? 1 : f);
      }
    }
    function bump(x, z, amp, rad) {
      var r2 = rad * rad;
      for (var j = 0; j < GN; j++) for (var i = 0; i < GN; i++) {
        var k = j * GN + i; if (!gmask[k]) continue;
        var dx = gcx[i] - x, dz = gcx[j] - z, q = (dx * dx + dz * dz) / r2;
        if (q < 9) gh[k] += amp * Math.exp(-q);
      }
    }

    var cW = function () { return new T3.Color(wines[wineIdx].color); };
    var uSh = { uEnv: { value: crt.texture }, uH: { value: hTex }, uLevel: { value: LEVEL }, uSlosh: { value: new T3.Vector2(0, 0) } };
    var wineMat = new T3.ShaderMaterial({ vertexShader: vert, fragmentShader: wineFrag, side: T3.DoubleSide, uniforms: {
      uEnv: uSh.uEnv, uH: uSh.uH, uLevel: uSh.uLevel, uSlosh: uSh.uSlosh,
      uC0: { value: cW() }, uC1: { value: cW() }, uC2: { value: cW() }, uP1: { value: 1 }, uP2: { value: 1 }, uFlat: { value: 0 },
      uTime: { value: 0 }, uJet: { value: new T3.Vector3(0, 0, 0) }, uBot: { value: floorY }, uCx: { value: 0 }
    } });
    var glassMat = new T3.MeshPhysicalMaterial({
      color: 0x000000, metalness: 0, roughness: 0.035, ior: 1.5, envMap: env, envMapIntensity: 1.0, side: T3.DoubleSide,
      transparent: true, depthWrite: false, blending: T3.CustomBlending, blendEquation: T3.AddEquation,
      blendSrc: T3.OneFactor, blendDst: T3.OneFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor
    });
    var wine = new T3.Mesh(new T3.LatheGeometry(winePts, SEG), wineMat); wine.renderOrder = 1;
    var shell = new T3.Mesh(new T3.LatheGeometry(shellPts, SEG), glassMat); shell.renderOrder = 2;
    var pivot = new T3.Group(); pivot.add(wine); pivot.add(shell);
    scene.add(pivot);

    /* струя: тонкая трубка с шейдером — сужается, дышит (капиллярные узлы), извивается, дуга от бутылки сверху справа */
    var jetVert = [
      'uniform float uYa;uniform float uYb;uniform float uTime;uniform float uR;uniform float uHead;uniform float uTail;uniform float uK;uniform vec3 uJet;',
      'varying vec3 vW;varying vec3 vN;varying float vFade;',
      'void main(){',
      ' float v=position.y+.5; float y=mix(uYa,uYb,v); vec2 dir=normalize(position.xz+1e-5);',
      ' float hh=smoothstep(1.4,4.6,y);',
      ' float r=uR*mix(.55,1.,hh);',
      ' r*=1.+(.03+.07*(1.-hh))*sin(y*21.+uTime*27.)+.04*sin(y*9.+uTime*13.);',
      ' float hc=clamp((y-uHead)/.12,0.,1.); r*=sqrt(1.-(1.-hc)*(1.-hc));',
      ' float tc=clamp((uTail-y)/.8,0.,1.); r*=pow(tc,.55);',
      ' r*=uK;',
      ' float arc=pow(max(y-2.6,0.)/1.9,2.)*.62;',
      ' float sw=(sin(y*5.2+uTime*6.1)*.7+sin(y*11.3+uTime*9.)*.3)*(.005+.02*(1.-hh));',
      ' float sz=cos(y*4.1+uTime*5.3)*(.004+.012*(1.-hh));',
      ' vec3 w=vec3(uJet.x+arc+sw,y,uJet.y+sz)+vec3(dir.x,0.,dir.y)*r;',
      ' vW=w; vN=vec3(dir.x,0.,dir.y);',
      ' gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);',
      ' vFade=smoothstep(0.,.16,(1.-gl_Position.y/gl_Position.w)*.5);',
      '}'].join('\n');
    var jetFrag = shCommon + '\n' + [
      'uniform vec3 uCol;uniform float uMode;',
      'varying vec3 vW;varying vec3 vN;varying float vFade;',
      'void main(){',
      ' if(vW.y<hgt(vW.xz)) discard;',
      ' vec3 V=normalize(cameraPosition-vW); vec3 N=normalize(vN); float nd=clamp(dot(N,V),0.,1.);',
      ' vec3 R=E(reflect(-V,N),0.); float fr=F(nd,.03);',
      ' vec3 col; float a;',
      ' if(uMode<.5){',
      '  vec3 T=refract(-V,N,1./1.34); vec3 bl=E(normalize(vec3(T.x,abs(T.y)*.4+.32,T.z)),3.)*1.75+vec3(.04,.016,.01);',
      '  float L=.26+.5*nd;',
      '  col=bl*pow(uCol,vec3(L/.66))*.9+R*(fr*1.2+.04)+R*R*.5*pow(1.-nd,2.);',
      '  a=.86*smoothstep(0.,.2,nd+.05);',
      ' } else {',
      '  col=R*(fr*1.3+.05); a=clamp(.1+fr*1.1,0.,.7);',
      ' }',
      ' gl_FragColor=vec4(col,a*vFade);',
      ' #include <tonemapping_fragment>',
      ' #include <encodings_fragment>',
      '}'].join('\n');
    var jetGeo = new T3.CylinderGeometry(1, 1, 1, 14, 56, true);
    var jetU = {
      uYa: { value: 2 }, uYb: { value: 4.7 }, uTime: { value: 0 }, uR: { value: 0.036 }, uHead: { value: 5 }, uTail: { value: 99 }, uK: { value: 1 },
      uJet: wineMat.uniforms.uJet, uCol: { value: cW() }
    };
    function jetMat(mode, k) {
      var u = {}; for (var n in uSh) u[n] = uSh[n]; for (var m in jetU) u[m] = jetU[m];
      u.uMode = { value: mode }; u.uK = { value: k };
      return new T3.ShaderMaterial({ vertexShader: jetVert, fragmentShader: jetFrag, uniforms: u, transparent: true, depthWrite: false });
    }
    var jetCore = new T3.Mesh(jetGeo, jetMat(0, 1)), jetFilm = new T3.Mesh(jetGeo, jetMat(1, 1.45));
    jetCore.renderOrder = jetFilm.renderOrder = 1; jetCore.frustumCulled = jetFilm.frustumCulled = false;
    jetCore.visible = jetFilm.visible = false;
    scene.add(jetCore); scene.add(jetFilm);

    /* брызги: частицы с баллистикой */
    var NP = 150, pPos = new Float32Array(NP * 3), pVel = new Float32Array(NP * 3), pLife = new Float32Array(NP), pSz = new Float32Array(NP), pAl = new Float32Array(NP), pNext = 0;
    for (var pi = 0; pi < NP; pi++) pPos[pi * 3 + 1] = -20;
    var pGeo = new T3.BufferGeometry();
    pGeo.setAttribute('position', new T3.BufferAttribute(pPos, 3).setUsage(T3.DynamicDrawUsage));
    pGeo.setAttribute('aS', new T3.BufferAttribute(pSz, 1).setUsage(T3.DynamicDrawUsage));
    pGeo.setAttribute('aA', new T3.BufferAttribute(pAl, 1).setUsage(T3.DynamicDrawUsage));
    var pMat = new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPS: { value: 800 }, uCol: jetU.uCol },
      vertexShader: 'attribute float aS;attribute float aA;uniform float uPS;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vA=aA;gl_PointSize=max(1.5,aS*uPS/-mv.z);gl_Position=projectionMatrix*mv;}',
      fragmentShader: ['uniform vec3 uCol;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5||vA<.01)discard;',
        ' float a=smoothstep(.5,.34,d)*vA; vec3 col=pow(uCol,vec3(.5))*.6;',
        ' col*=.7+.6*smoothstep(.5,.0,length(c-vec2(.1,-.12)));',
        ' col+=vec3(1.,.9,.85)*smoothstep(.16,.0,length(c-vec2(-.14,-.16)))*.7;',
        ' gl_FragColor=vec4(col,a);',
        ' #include <tonemapping_fragment>', ' #include <encodings_fragment>', '}'].join('\n') });
    var pts = new T3.Points(pGeo, pMat); pts.frustumCulled = false; pts.renderOrder = 1; scene.add(pts);

    /* контактная тень и тёплый отсвет вина на столе */
    var floorVert = 'varying vec2 vP;void main(){vP=position.xy*vec2(1.,-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    var shadowMat = new T3.ShaderMaterial({ vertexShader: floorVert, transparent: true, depthWrite: false, uniforms: { uC: { value: new T3.Vector2(0, 0) } }, fragmentShader: [
      'uniform vec2 uC;varying vec2 vP;',
      'void main(){vec2 d=(vP-uC);float r=length(d/vec2(1.,.9));',
      ' float core=smoothstep(.62,.3,r); float soft=smoothstep(1.7,.2,r);',
      ' gl_FragColor=vec4(.02,.008,.004,clamp(core*.8+soft*.42,0.,.88));}'].join('\n') });
    var pool = new T3.ShaderMaterial({ vertexShader: floorVert, transparent: true, depthWrite: false, blending: T3.CustomBlending, blendEquation: T3.AddEquation, blendSrc: T3.OneFactor, blendDst: T3.OneFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor,
      uniforms: { uC: { value: new T3.Vector2(0, 0) }, uCol: { value: new T3.Vector3(0.5, 0.1, 0.1) } }, fragmentShader: [
        'uniform vec2 uC;uniform vec3 uCol;varying vec2 vP;',
        'void main(){vec2 d=(vP-uC-vec2(.75,.5))/vec2(.8,.5);float s=exp(-dot(d,d)*1.6);',
        ' vec2 e=(vP-uC)/vec2(2.,1.5);float f=smoothstep(1.,.2,length(e));gl_FragColor=vec4(uCol*s*f*.55,1.);}'].join('\n') });
    var floorG = new T3.PlaneGeometry(12, 12);
    var floor = new T3.Mesh(floorG, shadowMat); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.renderOrder = 0;
    var floor2 = new T3.Mesh(floorG, pool); floor2.rotation.x = -Math.PI / 2; floor2.position.y = -0.001; floor2.renderOrder = 3;
    scene.add(floor); scene.add(floor2);

    function fit() {
      var w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      var th = Math.tan(FOV / 2);
      var d = Math.max(4.5 / (2 * th), 3.0 / (cam.aspect * 2 * th));
      pMat.uniforms.uPS.value = renderer.domElement.height / (2 * th);
      var el = 0.2;
      cam.position.set(0, 1.72 + Math.sin(el) * d, Math.cos(el) * d);
      cam.lookAt(0, 1.72, 0);
      cam.updateProjectionMatrix();
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap); else window.addEventListener('resize', fit);

    /* состояние: пружина бокала, плеск (2 оси), налив */
    var S = { tilt: 0, vel: 0, target: 0, s: 0, sv: 0, sz: 0, szv: 0, drag: false, nx: 0, hover: false, gyro: null, t: 0 };
    var C0 = cW(), C1 = cW(), C2 = cW(), P1 = 1, P2 = 1;
    var PR = { t0: -99, L0: LEVEL, low: LOWL, empty: false, lvl: LEVEL, on: false };
    var J = { a: 1e9, b: 1e9, k: 0, x: 0, spill: 0, rim: 0, prevHit: 0, acc: 0 };
    var jcol = cW();
    var DUR = 2.9;
    var easeIO = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    function pourTo(hex, opts) {
      opts = opts || {};
      var nc = new T3.Color(hex);
      if (RM) {                                  // без налива: мягкая смена цвета
        C0.copy(C1); C1.copy(C2); P1 = P2; C2.copy(nc); P2 = 0; wineMat.uniforms.uFlat.value = 1;
        PR.t0 = S.t; PR.on = true; PR.flat = true; kick(1.0); return;
      }
      wineMat.uniforms.uFlat.value = 0; PR.flat = false;
      if (opts.empty) { C0.copy(nc); C1.copy(nc); C2.copy(nc); P1 = 1; P2 = 1; } else { C0.copy(C1); C1.copy(C2); C2.copy(nc); P1 = P2; }
      P2 = 0;
      var d = (!vis || document.hidden ? 0.5 : 0) + (opts.delay || 0);
      PR.t0 = S.t + d; PR.on = true; PR.L0 = opts.empty ? EMPTY : PR.lvl; PR.low = opts.empty ? EMPTY : Math.min(PR.lvl, LOWL);
      if (opts.empty) PR.lvl = EMPTY;
      if (J.a > 1e8) { J.a = PR.t0 + 0.1; J.b = J.a + 2.2; } else { J.b = Math.max(J.b, PR.t0 + 2.0); }
      kick(0.5);
    }
    function kick(a) { S.sv += (a || 1.6) * (Math.random() < 0.5 ? -1 : 1) * 0.6; S.szv += (a || 1.6) * 0.5 * (Math.random() - 0.5) * 2; bump((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 0.012 * Math.min(1.5, a || 1.6), 0.07); }
    var tmpC = new T3.Color();
    function jetUpdate(dt, lvl) {
      var a = S.t - J.a, b = S.t - J.b, head = 1e3, tail = 1e3, hit = 0, vis2 = false;
      if (J.a < 1e8 && a > 0) {
        head = JTOP - 0.5 * JG * a * a;
        tail = b > 0 ? JTOP - 0.5 * JG * b * b : 1e3;
        vis2 = tail > lvl - 0.1;
        if (b > 0 && tail < lvl - 0.1) { J.a = 1e9; vis2 = false; }
        if (head < lvl && tail > lvl) hit = Math.pow(clamp((tail - lvl) / 0.8, 0, 1), 0.55);
      }
      var kk = 1 - Math.exp(-dt * 14); J.k += (hit - J.k) * kk;
      jetCore.visible = jetFilm.visible = vis2 && !RM;
      if (jetCore.visible) {
        jetU.uYa.value = Math.max(head, lvl - 0.25); jetU.uYb.value = Math.min(JTOP, tail);
        jetU.uHead.value = head; jetU.uTail.value = tail; jetU.uTime.value = S.t;
        if (jetU.uYb.value <= jetU.uYa.value + 0.01) jetCore.visible = jetFilm.visible = false;
      }
      return hit;
    }
    function spawn(x, y, z, n, pw) {
      for (var q = 0; q < n; q++) {
        var k = pNext; pNext = (pNext + 1) % NP;
        var ang = Math.random() * 6.283, sp = (0.25 + Math.random() * 0.75) * pw, up = (1.3 + Math.random() * 2.3) * (0.7 + 0.5 * pw);
        pPos[k * 3] = x + Math.cos(ang) * 0.03; pPos[k * 3 + 1] = y + 0.01; pPos[k * 3 + 2] = z + Math.sin(ang) * 0.03;
        pVel[k * 3] = Math.cos(ang) * sp * 0.55; pVel[k * 3 + 1] = up; pVel[k * 3 + 2] = Math.sin(ang) * sp * 0.55;
        pLife[k] = 0.5 + Math.random() * 0.5; pSz[k] = 0.011 + Math.random() * 0.02;
      }
    }
    function partStep(dt, lvl, cx) {
      for (var k = 0; k < NP; k++) {
        if (pLife[k] <= 0) { pAl[k] = 0; continue; }
        pLife[k] -= dt; pVel[k * 3 + 1] -= 30 * dt;
        pPos[k * 3] += pVel[k * 3] * dt; pPos[k * 3 + 1] += pVel[k * 3 + 1] * dt; pPos[k * 3 + 2] += pVel[k * 3 + 2] * dt;
        var dx = pPos[k * 3] - cx, dz = pPos[k * 3 + 2];
        if (pPos[k * 3 + 1] < lvl && pVel[k * 3 + 1] < 0 || dx * dx + dz * dz > 0.3) { pLife[k] = 0; pAl[k] = 0; pPos[k * 3 + 1] = -20; continue; }
        pAl[k] = Math.min(1, pLife[k] * 6) * 0.95;
      }
      pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aA.needsUpdate = true; pGeo.attributes.aS.needsUpdate = true;
    }
    function step(dt) {
      S.t += dt;
      /* уровень: слив до остатка -> заполнение струёй (линейно + мягкие концы), сглаживание от рывков при повторе */
      var pt = S.t - PR.t0, want = LEVEL;
      if (PR.on && !PR.flat && pt >= 0) {
        var dr = easeIO(pt / 0.55);
        var rise = clamp((pt - 0.45) / 2.35, 0, 1); rise = rise * 0.65 + easeIO(rise) * 0.35;
        want = (PR.L0 + (PR.low - PR.L0) * dr) + (LEVEL - PR.low) * rise;
        if (pt > DUR + 0.3) PR.on = false;
      } else if (PR.on && !PR.flat && pt < 0) want = PR.lvl; else if (PR.flat && pt > 0.8) PR.on = false;
      PR.lvl += (want - PR.lvl) * (1 - Math.exp(-dt * 10));
      if (PR.flat) PR.lvl = LEVEL;
      /* цвет: прогресс замещения */
      var spd = PR.flat ? 1 / 0.7 : 1 / 2.55;
      if (PR.on) { P2 = PR.flat ? clamp(pt / 0.7, 0, 1) : clamp((pt - 0.3) * spd, 0, 1); } else P2 = 1;
      if (P1 < 1) P1 = Math.min(1, P1 + dt * spd * 1.1);
      /* струя */
      var lvlNow = PR.lvl - Math.abs(S.tilt) * 0.3;
      var hit = jetUpdate(dt, lvlNow);
      var jk = J.k;
      var tgt;
      if (S.drag) tgt = S.nx * 0.45;
      else if (S.gyro !== null) tgt = S.gyro * 0.45;
      else if (S.hover) tgt = S.nx * 0.12;
      else tgt = RM ? 0 : Math.sin(S.t * 0.7) * 0.06;
      tgt *= 1 - 0.65 * clamp(jk + (jetCore.visible ? 0.4 : 0), 0, 1);
      var acc = (tgt - S.tilt) * 55 - S.vel * 6.5;
      S.vel += acc * dt; S.tilt += S.vel * dt; S.tilt = clamp(S.tilt, -0.6, 0.6);
      /* плоскость поверхности: жидкость отстаёт от стакана и перелетает равновесие (2 оси, вязкое затухание) */
      var lacc = -S.s * 44 - S.sv * 2.6 - acc * 0.05 - S.vel * 0.12;
      S.sv += lacc * dt; S.s += S.sv * dt; S.s = clamp(S.s, -0.42, 0.42);
      var zacc = -S.sz * 52 - S.szv * 2.8 + Math.abs(acc) * 0.0006 * Math.sin(S.t * 3.1);
      S.szv += zacc * dt; S.sz += S.szv * dt; S.sz = clamp(S.sz, -0.3, 0.3);
      pivot.rotation.z = -S.tilt;
      var cxw = lvlNow * Math.tan(S.tilt);
      /* height-field */
      maskUpdate(lvlNow, S.tilt);
      var wf = RM ? 0.3 : 1, jx = 3.04 * Math.tan(S.tilt) * 0.86, jz = 0;
      J.x = jx;
      var n = Math.max(1, Math.min(4, Math.round(dt * 120)));
      var sdt = dt / n;
      for (var q = 0; q < n; q++) {
        for (var w = 0; w < gwn; w++) gv[gwall[w]] += -acc * lvlNow * gwnx[w] * 0.00006 * sdt * 60 * wf;
        if (jk > 0.02) {
          var i0 = Math.max(0, Math.floor((jx + GD) / GDX) - 5), i1 = Math.min(GN - 1, i0 + 10), j0 = Math.max(0, Math.floor((jz + GD) / GDX) - 5), j1 = Math.min(GN - 1, j0 + 10);
          var ph = 0.55 + 0.45 * Math.sin(S.t * 44);
          for (var jj = j0; jj <= j1; jj++) for (var ii = i0; ii <= i1; ii++) {
            var k = jj * GN + ii; if (!gmask[k]) continue;
            var dx = gcx[ii] - jx, dz = gcx[jj] - jz, g = Math.exp(-(dx * dx + dz * dz) / 0.0022) * jk;
            var targ = -0.032 * ph;
            gh[k] += (targ - gh[k]) * g * 0.35; gv[k] *= 1 - g * 0.15;
          }
        }
        waveStep(sdt, RM ? 6 : 1.7);
      }
      foamStep(dt, jx, jz, jk, jk * 0.6 + (PR.on ? 0.1 : 0));
      encodeTex();
      /* брызги */
      if (jk > 0.05 && !RM) {
        J.acc += dt * 95 * jk; var cnt = Math.floor(J.acc); J.acc -= cnt;
        if (cnt) spawn(jx, lvlNow + gh[Math.min(GNN - 1, Math.max(0, Math.round((jz + GD) / GDX) * GN + Math.round((jx + GD) / GDX)))], jz, cnt, 0.8 * jk);
        if (J.prevHit < 0.05) spawn(jx, lvlNow, jz, 26, 1.5);
      }
      J.prevHit = jk;
      partStep(dt, lvlNow + 0.005, cxw);
      var U = wineMat.uniforms;
      U.uSlosh.value.set(S.s, S.sz);
      U.uLevel.value = lvlNow;
      U.uTime.value = S.t;
      U.uP1.value = P1; U.uP2.value = P2;
      U.uC0.value.copy(C0); U.uC1.value.copy(C1); U.uC2.value.copy(C2);
      U.uJet.value.set(jx, jz, jk); U.uCx.value = cxw;
      jetU.uJet.value.set(jx, jz, jk);
      jcol.lerp(C2, 1 - Math.exp(-dt * 8)); jetU.uCol.value.copy(jcol);
      var sx = -Math.sin(S.tilt) * 0.5;
      shadowMat.uniforms.uC.value.set(sx, 0); pool.uniforms.uC.value.set(sx, 0);
      tmpC.copy(C2).lerp(C1, 1 - P2).lerp(C0, 0);
      pool.uniforms.uCol.value.set(Math.pow(tmpC.r, 0.32) * 0.7, Math.pow(tmpC.g, 0.32) * 0.5, Math.pow(tmpC.b, 0.32) * 0.5);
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
      ready: true,
      kick: function () { kick(1.8); },
      setColor: function (hex) { pourTo(hex); },
      intro: function () { S.tilt = -0.15; S.vel = 0; if (RM) kick(1.0); else pourTo(wines[wineIdx].color, { empty: true, delay: 0.25 }); },
      state: S, start: start
    };
    if (/[?&]dbg/.test(location.search)) window.__glass = { setColor: pourTo, kick: kick, S: S, stop: stop, step: function (dt) { step(dt); renderer.render(scene, cam); } };
    if (RM) { step(0.016); }
    start();
  }
  try { initGlass(); } catch (err) { html.classList.add('nogl'); if (window.console) console.error('glass', err); }

  /* ---------- бутылка (сцена «Ботелья») ---------- */
  var botApi = null;
  function labelCanvas() {
    var W = 1000, H = 1250, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    g.fillStyle = '#ece3d1'; g.fillRect(0, 0, W, H);
    for (var i = 0; i < 9000; i++) { g.fillStyle = 'rgba(' + (90 + Math.random() * 60 | 0) + ',70,40,' + (Math.random() * 0.05).toFixed(3) + ')'; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    g.strokeStyle = '#2a1e17'; g.lineWidth = 2; g.strokeRect(46, 46, W - 92, H - 92);
    g.lineWidth = 1; g.strokeRect(58, 58, W - 116, H - 116);
    g.textAlign = 'center'; g.fillStyle = '#1b1410';
    var sp = function (txt, x, y, font, ls) { g.font = font; if ('letterSpacing' in g) g.letterSpacing = ls + 'px'; g.fillText(txt, x + (ls ? ls / 2 : 0), y); if ('letterSpacing' in g) g.letterSpacing = '0px'; };
    sp('BODEGA', W / 2, 168, '500 34px Onest, sans-serif', 14);
    g.fillStyle = '#5b1626'; g.fillRect(W / 2 - 24, 202, 48, 2);
    g.fillStyle = '#1b1410';
    sp('Tajo Alto', W / 2, 398, 'italic 400 170px Spectral, Georgia, serif', 0);
    g.fillStyle = '#5b1626'; sp('TEMPRANILLO', W / 2, 520, '500 40px Onest, sans-serif', 12);
    g.fillStyle = '#1b1410'; g.fillRect(150, 590, W - 300, 1.5);
    sp('Ronda · Andalucía', W / 2, 676, 'italic 400 48px Spectral, Georgia, serif', 1);
    sp('2021', W / 2, 840, '400 150px Spectral, Georgia, serif', 4);
    g.fillRect(150, 900, W - 300, 1.5);
    sp('VINO DE MONTAÑA · 740 M', W / 2, 984, '500 27px Onest, sans-serif', 7);
    sp('14,0 % VOL · 750 ML', W / 2, 1040, '500 27px Onest, sans-serif', 7);
    g.fillStyle = 'rgba(27,20,16,.55)'; sp('concepto · empresa ficticia', W / 2, 1150, '400 22px Onest, sans-serif', 3);
    return c;
  }
  function initBottle() {
    var wrap = $('#botWrap'), canvas = $('#bot');
    if (!wrap || !canvas || !GL_OK) return null;
    var T3 = THREE, renderer;
    try { renderer = makeRenderer(canvas); } catch (e) { return null; }
    if (!renderer) return null;
    var scene = new T3.Scene(), cam = new T3.PerspectiveCamera(24, 1, 0.1, 60);
    var studio = buildStudio(T3), env = envFrom(renderer, T3, studio);
    var H = 3.1;
    var ctrl = [[0.001, 0], [0.3, 0], [0.352, 0.018], [0.376, 0.07], [0.378, 0.3], [0.378, 0.6], [0.378, 0.9], [0.378, 1.2], [0.378, 1.5], [0.378, 1.7], [0.368, 1.86], [0.33, 2.02], [0.25, 2.14], [0.16, 2.24], [0.112, 2.34], [0.098, 2.5], [0.096, 2.78], [0.104, 2.86], [0.1, 2.9], [0.001, 2.9]];
    var glassP = smoothProfile(T3, ctrl, 360);
    var gmat = new T3.MeshPhysicalMaterial({ color: 0x090706, metalness: 0, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.04, ior: 1.5, envMap: env, envMapIntensity: 1.9, side: T3.FrontSide });
    var bottle = new T3.Mesh(new T3.LatheGeometry(glassP, 128), gmat);
    /* капсула из фольги */
    var capP = smoothProfile(T3, [[0.103, 2.2], [0.101, 2.32], [0.1, 2.5], [0.101, 2.8], [0.108, 2.92], [0.108, 3.02], [0.098, 3.08], [0.001, 3.085]], 80);
    var cmat = new T3.MeshPhysicalMaterial({ color: 0x4a1220, metalness: 0.7, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2, envMap: env, envMapIntensity: 1.3, side: T3.DoubleSide });
    var capsule = new T3.Mesh(new T3.LatheGeometry(capP, 96), cmat);
    var grp = new T3.Group(); grp.add(bottle); grp.add(capsule);
    /* этикетка: холст с тонкой типографикой */
    var ltex = new T3.CanvasTexture(labelCanvas()); ltex.colorSpace = T3.SRGBColorSpace; ltex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); ltex.generateMipmaps = true; ltex.minFilter = T3.LinearMipmapLinearFilter;
    var redraw = function () { ltex.image = labelCanvas(); ltex.needsUpdate = true; };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('italic 400 100px Spectral'), document.fonts.load('400 100px Spectral'), document.fonts.load('500 30px Onest')]).then(redraw).catch(function () {});
    var lmat = new T3.MeshStandardMaterial({ map: ltex, roughness: 0.8, metalness: 0, envMap: env, envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: ltex, emissiveIntensity: 0.42 });
    var label = new T3.Mesh(new T3.CylinderGeometry(0.385, 0.385, 0.84, 96, 1, true, -0.84, 1.68), lmat);
    label.position.y = 0.92; grp.add(label);
    var back = new T3.Mesh(new T3.CylinderGeometry(0.385, 0.385, 0.5, 48, 1, true, Math.PI - 0.5, 1.0), new T3.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.82, envMap: env, envMapIntensity: 0.5 }));
    back.position.y = 1.05; grp.add(back);
    scene.add(grp);
    /* тень на столе */
    var sh = new T3.Mesh(new T3.PlaneGeometry(8, 8), new T3.ShaderMaterial({ transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vP;void main(){vP=position.xy*vec2(1.,-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vP;void main(){float r=length(vP/vec2(1.,.9));gl_FragColor=vec4(.02,.008,.004,clamp(smoothstep(.5,.3,r)*.85+smoothstep(1.6,.2,r)*.45,0.,.9));}' }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = -0.002; scene.add(sh);
    var FOV = 24 * Math.PI / 180;
    function fit() {
      var w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
      cam.aspect = w / h; var th = Math.tan(FOV / 2);
      var d = Math.max(3.35 / (2 * th), 1.0 / (cam.aspect * 2 * th));
      cam.position.set(0, 1.5 + Math.sin(0.1) * d, Math.cos(0.1) * d); cam.lookAt(0, 1.5, 0); cam.updateProjectionMatrix();
    }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap);
    var run = false, raf = 0, t0 = 0, ang = 0, active = false;
    function loop(now) {
      if (!run) return; raf = requestAnimationFrame(loop);
      var dt = Math.min(0.05, (now - t0) / 1000 || 0.016); t0 = now;
      ang += dt * (RM ? 0 : 0.24); grp.rotation.y = ang;
      renderer.render(scene, cam);
    }
    var api = {
      set: function (on) { active = on; if (on && !run && !document.hidden) { run = true; t0 = performance.now(); raf = requestAnimationFrame(loop); } if (!on) { run = false; cancelAnimationFrame(raf); } },
      render: function () { grp.rotation.y = ang; renderer.render(scene, cam); }
    };
    document.addEventListener('visibilitychange', function () { if (document.hidden) { run = false; cancelAnimationFrame(raf); } else if (active) api.set(true); });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); run = false; html.classList.add('nobot'); });
    wrap.classList.add('on');
    return api;
  }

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

  /* ---------- сцена «Терруар»: спуск по слоям, подъём — фото с параллаксом ---------- */
  function initTerroir() {
    if (NOMO) { botApi = initBottle(); if (!botApi) html.classList.add('nobot'); else botApi.render(); return; }
    var st = $$('.st'), up = $('#terUp'), ua = $$('.ua'), upCaps = $$('#terUp .cap');
    gsap.set(st.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(up, { clipPath: 'circle(0% at 50% 100%)' });
    gsap.set(ua.slice(1), { clipPath: 'inset(0% 0% 0% 100%)' });
    gsap.set('.uw', { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(upCaps, { autoAlpha: 0, y: 28 });
    gsap.set('#botWrap', { autoAlpha: 0, y: 70 });
    var botTried = false;
    var span = function () { return innerHeight * (MOBILE ? 6.4 : 8.6); };
    tlTer = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#terruno', start: 'top top', end: function () { return '+=' + span(); }, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: function (self) {
          lastT = tlTer.time(); setDepth(lastT);
          $('#terRuler').style.setProperty('--ry', (-lastT * 90) + 'px');
          $('#terBar').style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
          if (!botTried && lastT > 11) { botTried = true; botApi = initBottle(); if (!botApi) html.classList.add('nobot'); }
          if (botApi) botApi.set(lastT > 12.6);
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
    /* подъём: четыре кадра, шторка вбок, Ken Burns и контр-параллакс окна */
    var starts = [7, 9.5, 11.2, 12.7], ends = [10.4, 12.6, 14.3, 16];
    ua.forEach(function (el, i) {
      var ub = el.querySelector(':scope > .ub'), w = el.querySelector('.uw'), wi = el.querySelector('.uw .ub');
      if (i > 0) tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power2.inOut' }, starts[i]);
      var dir = i % 2 ? -1 : 1;
      tl.fromTo(ub, { scale: 1.18, xPercent: -2.5 * dir, yPercent: 1.5 }, { scale: 1.03, xPercent: 2.5 * dir, yPercent: -1.5, duration: ends[i] - starts[i] }, starts[i]);
      if (w) {
        tl.to(w, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.out' }, starts[i] + 0.55);
        tl.fromTo(wi, { scale: 1.25, yPercent: 7 }, { scale: 1.02, yPercent: -7, duration: ends[i] - starts[i] }, starts[i] + 0.4);
      }
    });
    var step = function (i, a, o) { tl.fromTo(upCaps[i], { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, a); if (o) tl.to(upCaps[i], { autoAlpha: 0, y: -22, duration: 0.4 }, o); };
    step(0, 8.1, 9.3); step(1, 10.1, 11.9); step(2, 11.8, 13.5); step(3, 13.4);
    tl.to('#botWrap', { autoAlpha: 1, y: 0, duration: 1.3, ease: 'power3.out' }, 13.3);
    tl.to({}, { duration: 1 }, 15.6);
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
