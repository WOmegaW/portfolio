/* BEERLOG — логика, моушн, переводы RU/UK/ES/EN. Без сборщиков. Контент — в data.js, графика WebGL — в gl.js (window.BeerGL, необязательна). */
(function () {
  'use strict';
  var D = window.BEERLOG;
  if (!D) return;
  var doc = document, root = doc.documentElement;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rmQuery = matchMedia('(prefers-reduced-motion: reduce)');
  var RM = rmQuery.matches;
  var FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var vw = window.innerWidth, vh = window.innerHeight;
  /* интро (intro.js): hero-анимации стартуют после раскрытия заставки */
  var revealed = (window.BeerIntro && window.BeerIntro.revealed) || Promise.resolve();

  /* ---------- переводы ---------- */
  var T = {
    ru: {
      'bar.unit': 'L',
      'doc.desc': 'BEERLOG — спорт-бар в Малаге: матчи на 14 экранах, бокс, PlayStation, VIP-комната и кухня к матчу. Концепт, компания вымышлена.',
      'doc.title': 'BEERLOG — спорт-бар в Малаге', 'nav.back': 'Портфолио', 'nav.backal': 'Назад к портфолио', 'nav.al': 'Разделы', 'lang.al': 'Язык',
      'nav.match': 'Матчи', 'nav.bar': 'Бар', 'nav.vip': 'VIP', 'nav.kitchen': 'Кухня', 'nav.plan': 'План', 'nav.events': 'Афиша', 'nav.book': 'Бронь',
      'hero.kick': 'Спорт-бар · Малага', 'hero.lead': 'Матчи на 14 экранах, бокс и UFC в прямом эфире, свежее пиво с 24 кранов, PlayStation и своя VIP-комната. Приходите болеть как дома, только громче.',
      'hero.cta1': 'Забронировать стол', 'hero.cta2': 'Афиша', 'hero.st1': 'экранов', 'hero.st2': 'кранов', 'hero.st3': 'мест',
      'mq.1': 'Матчи', 'mq.2': 'Бокс', 'mq.3': 'PlayStation', 'mq.4': 'VIP', 'mq.5': 'Кухня',
      'md.tag': 'Matchday', 'md.title': 'Матч в прямом эфире', 'md.lead': 'Табло в зале считает так же, как на поле. Идёт матч вечера: гол, и весь бар встаёт.', 'md.live': 'В эфире', 'md.ht': 'Перерыв', 'md.comp': 'Матч вечера', 'md.goal': 'Гол!', 'md.goalw': 'Гол', 'md.ft': 'Конец', 'md.next': 'Следующий матч',
      'scr.football': 'Футбол', 'scr.football.d': 'Главный экран 4 м и ещё 8 по залу', 'scr.boxing': 'Бокс', 'scr.boxing.d': 'Титульные бои, звук комментатора', 'scr.ufc': 'UFC', 'scr.ufc.d': 'Ночные карды, кухня до 2:00', 'scr.n': 'экранов', 'scr.live': 'В эфире',
      'bar.tag': 'Бар', 'bar.title': 'Свежее с 24 кранов', 'bar.lead': 'Крафт, лагер и сидр наливаем по-настоящему: холодный бокал, плотная пена. Листайте вниз, и кружка наполнится.', 'bar.mug': 'Кружка пива наполняется при прокрутке',
      'bar.s0': 'Откройте кран', 'bar.s1': 'Наливаем…', 'bar.s2': 'Налито! Холодное, как надо',
      'vip.tag': 'VIP-комната', 'vip.title': 'Закрытая комната для своих', 'vip.lead': 'Фиолетовый неон, глубокие диваны и свой экран. Играйте, смотрите матч или просто сидите с кальяном, пока официант носит заказ.',
      'vip.l1': 'Кальян', 'vip.l1d': 'Микс на выбор, замена углей включена', 'vip.l2d': 'Два геймпада, FIFA, UFC, Mortal Kombat', 'vip.l3': 'Отдельный экран', 'vip.l3d': 'Свой матч, свой звук, 85 дюймов', 'vip.l4': 'Минимальный заказ', 'vip.l4d': '80 € на вечер, депозит не нужен',
      'vip.cta': 'Забронировать VIP', 'vip.b': 'до', 'vip.bs': 'гостей',
      'k.tag': 'Кухня', 'k.title': 'Еда к матчу', 'k.lead': 'Бургеры, крылья и тапас, которые удобно есть одной рукой. Кухня открыта на весь матч и работает ночью.', 'k.min': 'мин', 'k.cta': 'Заказать вместе со столом',
      'pl.tag': 'План зала', 'pl.title': 'Выберите своё место', 'pl.lead': 'Нажмите на зону, чтобы увидеть, как она выглядит и сколько в ней мест. Наведите курсор или коснитесь пальцем.', 'pl.al': 'Интерактивный план зала', 'pl.book': 'Забронировать зону', 'pl.book.k': 'Посмотреть меню кухни',
      'z.store': 'Склад · WC', 'z.change': 'Служебная', 'z.door': 'Вход',
      'ev.tag': 'Афиша', 'ev.title': 'Ближайшие матчи и бои', 'ev.lead': 'Тяните ленту или листайте стрелками. Нажмите «Забронировать», и событие подставится в форму.', 'ev.prev': 'Назад', 'ev.next': 'Вперёд', 'ev.al': 'Лента событий', 'ev.book': 'Забронировать',
      'ev.k.football': 'Футбол', 'ev.k.boxing': 'Бокс', 'ev.k.ufc': 'UFC', 'ev.k.ps': 'PS5',
      'f.tag': 'Бронь', 'f.title': 'Займите свой стол', 'f.lead': 'Заполните форму, и мы покажем номер вашего стола. Это демо: ничего никуда не отправляется.',
      'f.i1': '<b>Открыто</b> каждый день 12:00–02:00', 'f.i2': '<b>Малага</b>, центр, рядом с набережной', 'f.i3': 'Бронь держим <b>15 минут</b> после начала матча',
      'f.name': 'Имя', 'f.name.ph': 'Анна', 'f.contact': 'Телефон или почта', 'f.contact.ph': '+34 600 000 000', 'f.date': 'Дата', 'f.time': 'Время', 'f.guests': 'Гостей', 'f.minus': 'Меньше', 'f.plus': 'Больше',
      'f.event': 'Событие', 'f.event.none': 'Без матча, просто посидеть', 'f.zone': 'Зона', 'f.msg': 'Комментарий', 'f.msg.ph': 'День рождения, детское кресло, ближе к экрану…',
      'f.send': 'Забронировать', 'f.note': 'Демо-сайт: данные остаются в вашем браузере.',
      'e.name': 'Введите имя (от 2 букв)', 'e.contact': 'Введите телефон или почту', 'e.date': 'Выберите дату не раньше сегодняшней', 'e.time': 'Выберите время', 'e.timepast': 'Это время уже прошло, выберите позже', 'e.guests': 'Максимум гостей в этой зоне: {n}',
      'tk.small': 'Бронь принята · демо', 'tk.t.hall': 'Стол', 'tk.t.bar': 'Место у стойки', 'tk.t.vip': 'VIP-диван', 'tk.t.cabinet': 'Кабинет',
      'tk.name': 'Гость', 'tk.when': 'Когда', 'tk.guests': 'Гостей', 'tk.zone': 'Зона', 'tk.event': 'Событие', 'tk.note': 'Это демо: письмо не отправлено, а столик не занят. В настоящем баре вы бы получили подтверждение в мессенджер.', 'tk.stamp': 'Забронировано', 'tk.code': 'Код брони', 'tk.again': 'Ещё одна бронь',
      'ft.tag': 'Спорт-бар в Малаге. Матчи, бокс, PlayStation, VIP и кухня к матчу.', 'ft.addr.h': 'Адрес', 'ft.addr': 'Calle de la Cerveza, 7<br>29015 Малага, Испания<br>+34 600 000 000', 'ft.hours.h': 'Часы', 'ft.hours': 'Пн–Чт 12:00–01:00<br>Пт–Вс 12:00–03:00<br>В дни матчей — до конца матча',
      'ft.demo': 'Концепт, компания вымышлена.', 'ft.back': '← Портфолио'
    },
    uk: {
      'bar.unit': 'л',
      'doc.desc': 'BEERLOG — спортбар у Малазі: матчі на 14 екранах, бокс, PlayStation, VIP-кімната і кухня до матчу. Концепт, компанія вигадана.',
      'doc.title': 'BEERLOG — спортбар у Малазі', 'nav.back': 'Портфоліо', 'nav.backal': 'Назад до портфоліо', 'nav.al': 'Розділи', 'lang.al': 'Мова',
      'nav.match': 'Матчі', 'nav.bar': 'Бар', 'nav.vip': 'VIP', 'nav.kitchen': 'Кухня', 'nav.plan': 'План', 'nav.events': 'Афіша', 'nav.book': 'Бронь',
      'hero.kick': 'Спортбар · Малага', 'hero.lead': 'Матчі на 14 екранах, бокс і UFC в прямому ефірі, свіже пиво з 24 кранів, PlayStation і своя VIP-кімната. Приходьте вболівати як удома, тільки голосніше.',
      'hero.cta1': 'Забронювати стіл', 'hero.cta2': 'Афіша', 'hero.st1': 'екранів', 'hero.st2': 'кранів', 'hero.st3': 'місць',
      'mq.1': 'Матчі', 'mq.2': 'Бокс', 'mq.3': 'PlayStation', 'mq.4': 'VIP', 'mq.5': 'Кухня',
      'md.tag': 'Matchday', 'md.title': 'Матч у прямому ефірі', 'md.lead': 'Табло в залі рахує так само, як на полі. Іде матч вечора: гол, і весь бар схоплюється.', 'md.live': 'В ефірі', 'md.ht': 'Перерва', 'md.comp': 'Матч вечора', 'md.goal': 'Гол!', 'md.goalw': 'Гол', 'md.ft': 'Кінець', 'md.next': 'Наступний матч',
      'scr.football': 'Футбол', 'scr.football.d': 'Головний екран 4 м і ще 8 по залу', 'scr.boxing': 'Бокс', 'scr.boxing.d': 'Титульні бої, звук коментатора', 'scr.ufc': 'UFC', 'scr.ufc.d': 'Нічні карти, кухня до 2:00', 'scr.n': 'екранів', 'scr.live': 'В ефірі',
      'bar.tag': 'Бар', 'bar.title': 'Свіже з 24 кранів', 'bar.lead': 'Крафт, лагер і сидр наливаємо по-справжньому: холодний келих, щільна піна. Гортайте вниз, і кухоль наповниться.', 'bar.mug': 'Кухоль пива наповнюється під час прокрутки',
      'bar.s0': 'Відкрийте кран', 'bar.s1': 'Наливаємо…', 'bar.s2': 'Налито! Холодне, як треба',
      'vip.tag': 'VIP-кімната', 'vip.title': 'Закрита кімната для своїх', 'vip.lead': 'Фіолетовий неон, глибокі дивани і свій екран. Грайте, дивіться матч або просто сидіть із кальяном, поки офіціант носить замовлення.',
      'vip.l1': 'Кальян', 'vip.l1d': 'Мікс на вибір, заміна вугілля включена', 'vip.l2d': 'Два геймпади, FIFA, UFC, Mortal Kombat', 'vip.l3': 'Окремий екран', 'vip.l3d': 'Свій матч, свій звук, 85 дюймів', 'vip.l4': 'Мінімальне замовлення', 'vip.l4d': '80 € на вечір, депозит не потрібен',
      'vip.cta': 'Забронювати VIP', 'vip.b': 'до', 'vip.bs': 'гостей',
      'k.tag': 'Кухня', 'k.title': 'Їжа до матчу', 'k.lead': 'Бургери, крильця й тапас, які зручно їсти однією рукою. Кухня відкрита на весь матч і працює вночі.', 'k.min': 'хв', 'k.cta': 'Замовити разом зі столом',
      'pl.tag': 'План залу', 'pl.title': 'Оберіть своє місце', 'pl.lead': 'Натисніть на зону, щоб побачити, як вона виглядає і скільки в ній місць. Наведіть курсор або торкніться пальцем.', 'pl.al': 'Інтерактивний план залу', 'pl.book': 'Забронювати зону', 'pl.book.k': 'Переглянути меню кухні',
      'z.store': 'Склад · WC', 'z.change': 'Службова', 'z.door': 'Вхід',
      'ev.tag': 'Афіша', 'ev.title': 'Найближчі матчі та бої', 'ev.lead': 'Тягніть стрічку або гортайте стрілками. Натисніть «Забронювати», і подія підставиться у форму.', 'ev.prev': 'Назад', 'ev.next': 'Вперед', 'ev.al': 'Стрічка подій', 'ev.book': 'Забронювати',
      'ev.k.football': 'Футбол', 'ev.k.boxing': 'Бокс', 'ev.k.ufc': 'UFC', 'ev.k.ps': 'PS5',
      'f.tag': 'Бронь', 'f.title': 'Займіть свій стіл', 'f.lead': 'Заповніть форму, і ми покажемо номер вашого столу. Це демо: нічого нікуди не надсилається.',
      'f.i1': '<b>Відчинено</b> щодня 12:00–02:00', 'f.i2': '<b>Малага</b>, центр, поруч із набережною', 'f.i3': 'Бронь тримаємо <b>15 хвилин</b> після початку матчу',
      'f.name': 'Ім’я', 'f.name.ph': 'Анна', 'f.contact': 'Телефон або пошта', 'f.contact.ph': '+34 600 000 000', 'f.date': 'Дата', 'f.time': 'Час', 'f.guests': 'Гостей', 'f.minus': 'Менше', 'f.plus': 'Більше',
      'f.event': 'Подія', 'f.event.none': 'Без матчу, просто посидіти', 'f.zone': 'Зона', 'f.msg': 'Коментар', 'f.msg.ph': 'День народження, дитяче крісло, ближче до екрана…',
      'f.send': 'Забронювати', 'f.note': 'Демо-сайт: дані залишаються у вашому браузері.',
      'e.name': 'Введіть ім’я (від 2 літер)', 'e.contact': 'Введіть телефон або пошту', 'e.date': 'Оберіть дату не раніше сьогоднішньої', 'e.time': 'Оберіть час', 'e.timepast': 'Цей час уже минув, оберіть пізніший', 'e.guests': 'Максимум гостей у цій зоні: {n}',
      'tk.small': 'Бронь прийнято · демо', 'tk.t.hall': 'Стіл', 'tk.t.bar': 'Місце біля стійки', 'tk.t.vip': 'VIP-диван', 'tk.t.cabinet': 'Кабінет',
      'tk.name': 'Гість', 'tk.when': 'Коли', 'tk.guests': 'Гостей', 'tk.zone': 'Зона', 'tk.event': 'Подія', 'tk.note': 'Це демо: лист не надіслано, а столик не зайнято. У справжньому барі ви отримали б підтвердження в месенджер.', 'tk.stamp': 'Заброньовано', 'tk.code': 'Код броні', 'tk.again': 'Ще одна бронь',
      'ft.tag': 'Спортбар у Малазі. Матчі, бокс, PlayStation, VIP і кухня до матчу.', 'ft.addr.h': 'Адреса', 'ft.addr': 'Calle de la Cerveza, 7<br>29015 Малага, Іспанія<br>+34 600 000 000', 'ft.hours.h': 'Години', 'ft.hours': 'Пн–Чт 12:00–01:00<br>Пт–Нд 12:00–03:00<br>У дні матчів — до кінця матчу',
      'ft.demo': 'Концепт, компанія вигадана.', 'ft.back': '← Портфоліо'
    },
    es: {
      'bar.unit': 'L',
      'doc.desc': 'BEERLOG — bar deportivo en Málaga: partidos en 14 pantallas, boxeo, PlayStation, sala VIP y cocina de partido. Concepto: la empresa es ficticia.',
      'doc.title': 'BEERLOG — bar deportivo en Málaga', 'nav.back': 'Portafolio', 'nav.backal': 'Volver al portafolio', 'nav.al': 'Secciones', 'lang.al': 'Idioma',
      'nav.match': 'Partidos', 'nav.bar': 'Bar', 'nav.vip': 'VIP', 'nav.kitchen': 'Cocina', 'nav.plan': 'Plano', 'nav.events': 'Agenda', 'nav.book': 'Reservar',
      'hero.kick': 'Bar deportivo · Málaga', 'hero.lead': 'Partidos en 14 pantallas, boxeo y UFC en directo, cerveza fresca de 24 grifos, PlayStation y sala VIP propia. Venga a animar como en casa, pero más fuerte.',
      'hero.cta1': 'Reservar mesa', 'hero.cta2': 'Agenda', 'hero.st1': 'pantallas', 'hero.st2': 'grifos', 'hero.st3': 'plazas',
      'mq.1': 'Partidos', 'mq.2': 'Boxeo', 'mq.3': 'PlayStation', 'mq.4': 'VIP', 'mq.5': 'Cocina',
      'md.tag': 'Matchday', 'md.title': 'Partido en directo', 'md.lead': 'El marcador de la sala cuenta como en el campo. Se juega el partido de la noche: gol, y todo el bar se levanta.', 'md.live': 'En directo', 'md.ht': 'Descanso', 'md.comp': 'Partido de la noche', 'md.goal': '¡Gol!', 'md.goalw': 'Gol', 'md.ft': 'Final', 'md.next': 'Próximo partido',
      'scr.football': 'Fútbol', 'scr.football.d': 'Pantalla principal de 4 m y 8 más en sala', 'scr.boxing': 'Boxeo', 'scr.boxing.d': 'Combates por el título, comentarios en sala', 'scr.ufc': 'UFC', 'scr.ufc.d': 'Carteles nocturnos, cocina hasta las 2:00', 'scr.n': 'pantallas', 'scr.live': 'En directo',
      'bar.tag': 'Bar', 'bar.title': 'Fresca de 24 grifos', 'bar.lead': 'Servimos craft, lager y sidra como se debe: copa fría y espuma densa. Baje y la jarra se llenará.', 'bar.mug': 'La jarra de cerveza se llena al hacer scroll',
      'bar.s0': 'Abra el grifo', 'bar.s1': 'Sirviendo…', 'bar.s2': '¡Servida! Fría, como debe ser',
      'vip.tag': 'Sala VIP', 'vip.title': 'Sala privada para los suyos', 'vip.lead': 'Neón violeta, sofás profundos y pantalla propia. Juegue, vea el partido o disfrute de la cachimba mientras el camarero trae el pedido.',
      'vip.l1': 'Cachimba', 'vip.l1d': 'Mezcla a elegir, cambio de carbón incluido', 'vip.l2d': 'Dos mandos, FIFA, UFC, Mortal Kombat', 'vip.l3': 'Pantalla propia', 'vip.l3d': 'Su partido, su sonido, 85 pulgadas', 'vip.l4': 'Consumo mínimo', 'vip.l4d': '80 € por noche, sin depósito',
      'vip.cta': 'Reservar VIP', 'vip.b': 'hasta', 'vip.bs': 'invitados',
      'k.tag': 'Cocina', 'k.title': 'Comida de partido', 'k.lead': 'Hamburguesas, alitas y tapas fáciles de comer con una mano. Cocina abierta todo el partido y de madrugada.', 'k.min': 'min', 'k.cta': 'Pedir junto con la mesa',
      'pl.tag': 'Plano de la sala', 'pl.title': 'Elija su sitio', 'pl.lead': 'Pulse una zona para ver cómo es y cuántas plazas tiene. Pase el ratón o toque con el dedo.', 'pl.al': 'Plano interactivo de la sala', 'pl.book': 'Reservar la zona', 'pl.book.k': 'Ver la carta de cocina',
      'z.store': 'Almacén · WC', 'z.change': 'Personal', 'z.door': 'Entrada',
      'ev.tag': 'Agenda', 'ev.title': 'Próximos partidos y combates', 'ev.lead': 'Arrastre la cinta o use las flechas. Pulse «Reservar» y el evento pasa al formulario.', 'ev.prev': 'Anterior', 'ev.next': 'Siguiente', 'ev.al': 'Cinta de eventos', 'ev.book': 'Reservar',
      'ev.k.football': 'Fútbol', 'ev.k.boxing': 'Boxeo', 'ev.k.ufc': 'UFC', 'ev.k.ps': 'PS5',
      'f.tag': 'Reserva', 'f.title': 'Ocupe su mesa', 'f.lead': 'Rellene el formulario y le mostraremos el número de su mesa. Es una demo: no se envía nada.',
      'f.i1': '<b>Abierto</b> todos los días 12:00–02:00', 'f.i2': '<b>Málaga</b>, centro, junto al paseo marítimo', 'f.i3': 'Guardamos la mesa <b>15 minutos</b> tras el inicio del partido',
      'f.name': 'Nombre', 'f.name.ph': 'Ana', 'f.contact': 'Teléfono o correo', 'f.contact.ph': '+34 600 000 000', 'f.date': 'Fecha', 'f.time': 'Hora', 'f.guests': 'Personas', 'f.minus': 'Menos', 'f.plus': 'Más',
      'f.event': 'Evento', 'f.event.none': 'Sin partido, solo pasar el rato', 'f.zone': 'Zona', 'f.msg': 'Comentario', 'f.msg.ph': 'Cumpleaños, trona, cerca de la pantalla…',
      'f.send': 'Reservar', 'f.note': 'Sitio de demostración: los datos se quedan en su navegador.',
      'e.name': 'Escriba su nombre (mín. 2 letras)', 'e.contact': 'Escriba un teléfono o correo', 'e.date': 'Elija una fecha desde hoy', 'e.time': 'Elija la hora', 'e.timepast': 'Esa hora ya ha pasado, elija otra más tarde', 'e.guests': 'En esta zona caben como máximo {n} personas',
      'tk.small': 'Reserva recibida · demo', 'tk.t.hall': 'Mesa', 'tk.t.bar': 'Sitio en la barra', 'tk.t.vip': 'Sofá VIP', 'tk.t.cabinet': 'Despacho',
      'tk.name': 'Cliente', 'tk.when': 'Cuándo', 'tk.guests': 'Personas', 'tk.zone': 'Zona', 'tk.event': 'Evento', 'tk.note': 'Es una demo: no se ha enviado nada ni se ha ocupado ninguna mesa. En un bar real recibiría la confirmación por mensaje.', 'tk.stamp': 'Reservado', 'tk.code': 'Código', 'tk.again': 'Otra reserva',
      'ft.tag': 'Bar deportivo en Málaga. Partidos, boxeo, PlayStation, VIP y cocina de partido.', 'ft.addr.h': 'Dirección', 'ft.addr': 'Calle de la Cerveza, 7<br>29015 Málaga, España<br>+34 600 000 000', 'ft.hours.h': 'Horario', 'ft.hours': 'Lun–Jue 12:00–01:00<br>Vie–Dom 12:00–03:00<br>Días de partido: hasta el final',
      'ft.demo': 'Concepto: la empresa es ficticia.', 'ft.back': '← Portafolio'
    },
    en: {
      'bar.unit': 'L',
      'doc.desc': 'BEERLOG — sports bar in Málaga: matches on 14 screens, boxing, PlayStation, a VIP room and matchday kitchen. Concept: the company is fictional.',
      'doc.title': 'BEERLOG — sports bar in Málaga', 'nav.back': 'Portfolio', 'nav.backal': 'Back to portfolio', 'nav.al': 'Sections', 'lang.al': 'Language',
      'nav.match': 'Matches', 'nav.bar': 'Bar', 'nav.vip': 'VIP', 'nav.kitchen': 'Kitchen', 'nav.plan': 'Floor plan', 'nav.events': 'Events', 'nav.book': 'Book',
      'hero.kick': 'Sports bar · Málaga', 'hero.lead': '14 screens of live matches, boxing and UFC, fresh beer from 24 taps, PlayStation and a VIP room of your own. Come and cheer like at home, only louder.',
      'hero.cta1': 'Book a table', 'hero.cta2': 'Events', 'hero.st1': 'screens', 'hero.st2': 'taps', 'hero.st3': 'seats',
      'mq.1': 'Matches', 'mq.2': 'Boxing', 'mq.3': 'PlayStation', 'mq.4': 'VIP', 'mq.5': 'Kitchen',
      'md.tag': 'Matchday', 'md.title': 'Live match', 'md.lead': 'The scoreboard keeps time like the pitch does. The match of the night is on: a goal, and the whole bar is on its feet.', 'md.live': 'Live', 'md.ht': 'Half-time', 'md.comp': 'Match of the night', 'md.goal': 'Goal!', 'md.goalw': 'Goal', 'md.ft': 'Full time', 'md.next': 'Next match',
      'scr.football': 'Football', 'scr.football.d': '4 m main screen and 8 more around the room', 'scr.boxing': 'Boxing', 'scr.boxing.d': 'Title fights, commentary in the room', 'scr.ufc': 'UFC', 'scr.ufc.d': 'Late cards, kitchen open until 2:00', 'scr.n': 'screens', 'scr.live': 'Live',
      'bar.tag': 'Bar', 'bar.title': 'Fresh from 24 taps', 'bar.lead': 'Craft, lager and cider poured properly: a cold glass and a thick head. Scroll down and the mug fills up.', 'bar.mug': 'A beer mug fills up as you scroll',
      'bar.s0': 'Open the tap', 'bar.s1': 'Pouring…', 'bar.s2': 'Poured! Ice cold, just right',
      'vip.tag': 'VIP room', 'vip.title': 'A private room for your crew', 'vip.lead': 'Violet neon, deep sofas and a screen of your own. Play, watch the match or just relax with a hookah while the waiter brings the order.',
      'vip.l1': 'Hookah', 'vip.l1d': 'Mix of your choice, coal changes included', 'vip.l2d': 'Two pads, FIFA, UFC, Mortal Kombat', 'vip.l3': 'Private screen', 'vip.l3d': 'Your match, your sound, 85 inches', 'vip.l4': 'Minimum spend', 'vip.l4d': '€80 per evening, no deposit',
      'vip.cta': 'Book the VIP', 'vip.b': 'up to', 'vip.bs': 'guests',
      'k.tag': 'Kitchen', 'k.title': 'Matchday food', 'k.lead': 'Burgers, wings and tapas you can eat one-handed. The kitchen stays open all match and late into the night.', 'k.min': 'min', 'k.cta': 'Order with your table',
      'pl.tag': 'Floor plan', 'pl.title': 'Pick your spot', 'pl.lead': 'Tap a zone to see how it looks and how many seats it has. Hover with the mouse or touch with a finger.', 'pl.al': 'Interactive floor plan', 'pl.book': 'Book this zone', 'pl.book.k': 'See the kitchen menu',
      'z.store': 'Storage · WC', 'z.change': 'Staff', 'z.door': 'Entrance',
      'ev.tag': 'Events', 'ev.title': 'Upcoming matches and fights', 'ev.lead': 'Drag the ribbon or use the arrows. Press “Book” and the event drops into the form.', 'ev.prev': 'Previous', 'ev.next': 'Next', 'ev.al': 'Events ribbon', 'ev.book': 'Book',
      'ev.k.football': 'Football', 'ev.k.boxing': 'Boxing', 'ev.k.ufc': 'UFC', 'ev.k.ps': 'PS5',
      'f.tag': 'Booking', 'f.title': 'Take your table', 'f.lead': 'Fill in the form and we will show your table number. It is a demo: nothing is sent anywhere.',
      'f.i1': '<b>Open</b> every day 12:00–02:00', 'f.i2': '<b>Málaga</b>, city centre, near the seafront', 'f.i3': 'We hold your table for <b>15 minutes</b> after kick-off',
      'f.name': 'Name', 'f.name.ph': 'Anna', 'f.contact': 'Phone or email', 'f.contact.ph': '+34 600 000 000', 'f.date': 'Date', 'f.time': 'Time', 'f.guests': 'Guests', 'f.minus': 'Fewer', 'f.plus': 'More',
      'f.event': 'Event', 'f.event.none': 'No match, just hanging out', 'f.zone': 'Zone', 'f.msg': 'Comment', 'f.msg.ph': 'Birthday, high chair, closer to the screen…',
      'f.send': 'Book now', 'f.note': 'Demo site: your data stays in your browser.',
      'e.name': 'Enter your name (2+ letters)', 'e.contact': 'Enter a phone or email', 'e.date': 'Pick a date from today on', 'e.time': 'Pick a time', 'e.timepast': 'That time has already passed, pick a later one', 'e.guests': 'This zone seats {n} guests at most',
      'tk.small': 'Booking received · demo', 'tk.t.hall': 'Table', 'tk.t.bar': 'Bar seat', 'tk.t.vip': 'VIP sofa', 'tk.t.cabinet': 'Office',
      'tk.name': 'Guest', 'tk.when': 'When', 'tk.guests': 'Guests', 'tk.zone': 'Zone', 'tk.event': 'Event', 'tk.note': 'This is a demo: nothing was sent and no table was taken. In a real bar you would get a confirmation by message.', 'tk.stamp': 'Booked', 'tk.code': 'Booking code', 'tk.again': 'Another booking',
      'ft.tag': 'Sports bar in Málaga. Matches, boxing, PlayStation, VIP and matchday kitchen.', 'ft.addr.h': 'Address', 'ft.addr': 'Calle de la Cerveza, 7<br>29015 Málaga, Spain<br>+34 600 000 000', 'ft.hours.h': 'Hours', 'ft.hours': 'Mon–Thu 12:00–01:00<br>Fri–Sun 12:00–03:00<br>Match days: until the final whistle',
      'ft.demo': 'Concept: the company is fictional.', 'ft.back': '← Portfolio'
    }
  };
  var LOC = { ru: 'ru-RU', es: 'es-ES', en: 'en-GB', uk: 'uk-UA' };
  var lang = 'ru';
  try {
    var saved = localStorage.getItem('beerlog-lang');
    var nl = (navigator.language || 'ru').slice(0, 2);
    lang = T[saved] ? saved : (T[nl] ? nl : 'ru');
  } catch (e) { }
  var t = function (k) { var v = T[lang][k]; return v == null ? (T.ru[k] == null ? k : T.ru[k]) : v; };
  var L = function (o) { return o[lang] || o.ru; };

  /* ---------- GL (необязательно) ---------- */
  var glOK = false;
  function gl(fn, a, b, c) {
    if (!glOK || typeof BeerGL === 'undefined' || typeof BeerGL[fn] !== 'function') return;
    try { BeerGL[fn](a, b, c); } catch (e) { }
  }
  function initGL() {
    try {
      if (typeof BeerGL !== 'undefined' && typeof BeerGL.init === 'function') {
        glOK = !!BeerGL.init({ embers: $('#gl-embers'), smoke: $('#gl-smoke') });
      }
    } catch (e) { glOK = false; }
    if (!glOK) {
      root.classList.add('no-gl');
      if (!RM) {
        var box = $('#csparks'), h = '';
        for (var i = 0; i < 30; i++) {
          h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;--s:' + (2 + Math.random() * 3).toFixed(1) + 'px;--x:' + ((Math.random() - .5) * 160).toFixed(0) + 'px;--d:' + (7 + Math.random() * 9).toFixed(1) + 's;--dl:-' + (Math.random() * 14).toFixed(1) + 's"></i>';
        }
        box.innerHTML = h;
      }
    } else { gl('setReducedMotion', RM); }
  }

  /* ---------- общие помощники ---------- */
  var io = null;
  function observe(el) {
    if (!io) { el.classList.add('in'); return; }
    mkObserve(el);
  }
  function mkObserve(el) {
    /* у .mk clip-path обнуляет область пересечения, поэтому следим за родителем */
    var tg = el.classList.contains('mk') ? el.parentElement : el;
    (tg._rv = tg._rv || []).push(el);
    io.observe(tg);
  }
  function initIO() {
    if (!('IntersectionObserver' in window)) { $$('[data-io],[data-reveal],[data-split]').forEach(function (e) { e.classList.add('in'); }); return; }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); (e.target._rv || []).forEach(function (m) { m.classList.add('in'); }); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -7% 0px' });
    $$('[data-io],[data-reveal],[data-split]').forEach(function (e) { mkObserve(e); });
  }
  function splitEl(el, text) {
    var h = '', n = 0;
    text.split('|').forEach(function (line, li) {
      if (li) h += '<br>';
      line.split(' ').forEach(function (w) {
        var cs = '';
        Array.from(w).forEach(function (ch) { cs += '<span class="c" style="--i:' + (n++) + '" aria-hidden="true">' + esc(ch) + '</span>'; });
        h += '<span class="w">' + cs + '</span>';
      });
    });
    el.setAttribute('aria-label', text.replace(/\|/g, ' '));
    el.innerHTML = h;
    if (el.closest('.in')) {
      var cs2 = $$('.c', el);
      cs2.forEach(function (c) { c.classList.add('pre'); });
      void el.offsetWidth;
      requestAnimationFrame(function () { cs2.forEach(function (c) { c.classList.remove('pre'); }); });
    }
  }
  function countTo(el, to, dur, delay) {
    var dec = +el.getAttribute('data-dec') || 0;
    var fmt = function (v) { return dec ? v.toFixed(dec).replace('.', lang === 'en' ? '.' : ',') : String(Math.round(v)); };
    if (RM) { el.textContent = fmt(to); return; }
    var from = +el._v || 0;
    el._tok = (el._tok || 0) + 1; var tok = el._tok;
    setTimeout(function () {
      var t0 = performance.now();
      (function step(now) {
        if (tok !== el._tok) return;
        var p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
        el._v = lerp(from, to, e); el.textContent = fmt(el._v);
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    }, delay || 0);
  }
  function initCounters() {
    if (!('IntersectionObserver' in window)) { $$('[data-count]').forEach(function (e) { e.textContent = e.getAttribute('data-count'); }); return; }
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; cio.unobserve(el);
        var isHero = !!el.closest('.hero');
        if (isHero) revealed.then(function () { countTo(el, +el.getAttribute('data-count'), 1600, 1900); });
        else countTo(el, +el.getAttribute('data-count'), 1600, 150);
      });
    }, { threshold: .4 });
    $$('[data-count]').forEach(function (e) { cio.observe(e); });
  }
  function cropBg(el, imgAspect, fx, fy, rw) {
    var W = el.offsetWidth, H = el.offsetHeight;
    if (!W || !H) return;
    var S = Math.max(W / rw, H * imgAspect), Sh = S / imgAspect;
    var px = S - W > 1 ? clamp((fx * S - W / 2) / (S - W), 0, 1) : .5;
    var py = Sh - H > 1 ? clamp((fy * Sh - H / 2) / (Sh - H), 0, 1) : .5;
    el.style.backgroundSize = S.toFixed(0) + 'px auto';
    el.style.backgroundPosition = (px * 100).toFixed(1) + '% ' + (py * 100).toFixed(1) + '%';
  }
  var IMG_W3 = 1600 / 604;
  function scrollToEl(el, offset) {
    var hb = doc.getElementById('hdr'), hh = hb ? hb.offsetHeight : 56;
    var y = el.getBoundingClientRect().top + window.pageYOffset - (offset == null ? hh + 8 : Math.max(offset, hh + 8));
    window.scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' });
  }

  /* ---------- hero: неоновые буквы, бегущая строка ---------- */
  function buildNeon() {
    var h = '', word = 'BEERLOG', fp = [9, 7.3, 13, 19, 6.1, 17, 11];
    for (var i = 0; i < word.length; i++) h += '<span class="l" aria-hidden="true" style="--d:' + (0.35 + i * 0.2 + (i === 3 ? .12 : 0)).toFixed(2) + 's;--fp:' + fp[i] + 's">' + word[i] + '</span>';
    $('#neon').innerHTML = h;
  }
  var mqEl = $('#mq'), mqX = 0, mqHalf = 0;
  function buildMarquee() {
    var set = '';
    for (var i = 1; i <= 5; i++) set += '<span>' + esc(t('mq.' + i)) + '</span>';
    mqEl.innerHTML = set + set + set + set;
    mqHalf = mqEl.scrollWidth / 2;
    if (RM) mqEl.style.transform = 'none';
  }

  /* ---------- Matchday: симуляция ---------- */
  var M = { ti: 0, min: 62, h: 1, a: 1, goals: {}, phase: 'live', pause: 0, log: [{ m: 23, s: 0, h: 1, a: 0 }, { m: 48, s: 1, h: 1, a: 1 }] };
  var boardEl = $('#board');
  function planGoals(from, n) {
    var g = {}, k = 0, guard = 0;
    while (k < n && guard++ < 50) {
      var m = from + 1 + Math.floor(Math.random() * (88 - from));
      if (g[m] == null) { g[m] = Math.random() < .5 ? 0 : 1; k++; }
    }
    return g;
  }
  function renderTeams() {
    var tm = D.teams[M.ti];
    [['H', 0], ['A', 1]].forEach(function (p) {
      var x = tm[p[1]], nm = L(x);
      $('#n' + p[0]).textContent = nm;
      var c = $('#c' + p[0]); c.textContent = nm.slice(0, 2); c.style.setProperty('--cc', x.c);
    });
    $('#bComp').textContent = t('md.comp');
  }
  function renderClock() {
    $('#bClock').textContent = M.phase === 'ft' ? t('md.ft') : M.min + "'";
    $('#tlFill').style.transform = 'scaleX(' + clamp(M.min / 90, 0, 1) + ')';
  }
  function renderLog() {
    var tm = D.teams[M.ti], ul = $('#evlog'), h = '';
    M.log.slice(-3).reverse().forEach(function (e) {
      h += '<li><b>' + e.m + "'</b><i></i><span>" + esc(t('md.goalw')) + ' · ' + esc(L(tm[e.s])) + '</span><em>' + e.h + ' : ' + e.a + '</em></li>';
    });
    ul.innerHTML = h;
  }
  function renderMarks() {
    var tl = $('#tl'); $$('.tl-m', tl).forEach(function (m) { m.remove(); });
    M.log.forEach(function (e) { var d = doc.createElement('i'); d.className = 'tl-m'; d.style.left = (e.m / 90 * 100) + '%'; tl.appendChild(d); });
  }
  function pulseEl(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  var pulseGL = 0;
  function goal(side) {
    if (side === 0) M.h++; else M.a++;
    M.log.push({ m: M.min, s: side, h: M.h, a: M.a });
    $('#sH').textContent = M.h; $('#sA').textContent = M.a;
    var sc = side === 0 ? $('#sH') : $('#sA');
    var tm = side === 0 ? $('#tH') : $('#tA');
    if (!RM) { pulseEl(sc, 'pop'); pulseEl(tm, 'sc-up'); var b = $('#goalB'); b.textContent = t('md.goal'); pulseEl(b, 'go'); pulseGL = 1; }
    renderLog(); renderMarks();
  }
  function startMatch() {
    M.ti = (M.ti + 1) % D.teams.length; M.min = 0; M.h = 0; M.a = 0; M.phase = 'live'; M.log = [];
    M.goals = planGoals(3, 3 + Math.floor(Math.random() * 2));
    $('#sH').textContent = 0; $('#sA').textContent = 0;
    renderTeams(); renderLog(); renderMarks(); renderClock();
  }
  function tick() {
    if (doc.hidden) return;
    if (M.phase === 'ft') { if (--M.pause <= 0) startMatch(); return; }
    M.min++;
    if (M.goals[M.min] != null) goal(M.goals[M.min]);
    if (M.min >= 90) { M.phase = 'ft'; M.pause = 8; }
    renderClock();
  }
  function initMatch() {
    M.goals = planGoals(M.min, 2);
    $('#sH').textContent = M.h; $('#sA').textContent = M.a;
    renderTeams(); renderLog(); renderMarks(); renderClock();
    setInterval(tick, 1000);
  }
  function renderScreens() {
    var h = '';
    D.screens.forEach(function (s) {
      h += '<article class="scr" data-reveal><div class="scr-bg" style="background-image:url(img/wide3-3200.webp)" data-s="' + s.id + '"></div><span class="lv"><i></i>' + esc(t('scr.live')) + '</span><div><h3>' + esc(t('scr.' + s.id)) + '</h3><p>' + esc(t('scr.' + s.id + '.d')) + '</p></div><div class="num">' + s.n + '<small>' + esc(t('scr.n')) + '</small></div></article>';
    });
    var box = $('#screens'); box.innerHTML = h;
    $$('.scr', box).forEach(function (e, i) { e.style.setProperty('--rd', (i * 120) + 'ms'); observe(e); });
    cropAll();
  }
  function cropAll() {
    $$('.scr-bg').forEach(function (el) {
      var s = D.screens.filter(function (x) { return x.id === el.getAttribute('data-s'); })[0];
      if (s) cropBg(el, IMG_W3, s.fx, s.fy, s.rw);
    });
    $$('.ec-img .bg[data-ev]').forEach(function (el) {
      var e = D.events.filter(function (x) { return x.id === el.getAttribute('data-ev'); })[0];
      if (e && e.k !== 'ps') cropBg(el, IMG_W3, e.fx, e.fy, e.rw);
    });
  }

  /* ---------- Бар: кружка и меню ---------- */
  var mug = { liq: $('#liq'), foam: $('#foam'), dome: $('#dome'), drips: $$('#drips .drip'), stream: $('#stream'), L: $('#mugL'), S: $('#mugS'), U: $('#mugU'), p: 0, last: -1 };
  function buildBubbles() {
    var h = '';
    for (var i = 0; i < 18; i++) {
      var cy = 230 + Math.random() * 10;
      h += '<circle class="bub" cx="' + (66 + Math.random() * 98).toFixed(0) + '" cy="' + cy.toFixed(0) + '" r="' + (1.4 + Math.random() * 2.8).toFixed(1) + '" fill="#FFE3A3" style="--dur:' + (2.6 + Math.random() * 3.4).toFixed(1) + 's;--del:-' + (Math.random() * 6).toFixed(1) + 's;--bx:' + ((Math.random() - .5) * 14).toFixed(0) + 'px;--by:-' + (cy - 4).toFixed(0) + 'px"/>';
    }
    $('#bubs').innerHTML = h;
  }
  function setMug(p) {
    p = clamp(p, 0, 1);
    if (Math.abs(p - mug.last) < .0015) return;
    mug.last = p;
    var Y = 300 - p * 212;
    var f = clamp((p - .03) * 2.2, 0, 1);
    var d = smooth((p - .9) / .1);
    var d2 = smooth((p - .93) / .07);
    mug.liq.setAttribute('transform', 'translate(0,' + Y.toFixed(1) + ')');
    mug.foam.setAttribute('transform', 'translate(0,' + (Y + 2).toFixed(1) + ') scale(1,' + f.toFixed(3) + ')');
    mug.dome.setAttribute('transform', 'translate(0,44) scale(1,' + d.toFixed(3) + ')');
    mug.drips.forEach(function (dr, i) { dr.style.transform = 'scaleY(' + (d2 * (.55 + i * .22 > 1 ? 1 : .55 + i * .22)).toFixed(3) + ')'; });
    var on = p > .008 && p < .985;
    var top = Y - 45 * f;
    mug.stream.setAttribute('height', on ? Math.max(0, top - 22).toFixed(1) : 0);
    mug.stream.setAttribute('opacity', on ? 1 : 0);
    var l = (p * 0.5).toFixed(2); if (lang !== 'en') l = l.replace('.', ',');
    mug.L.textContent = l;
    mug.S.textContent = p < .02 ? t('bar.s0') : p < .985 ? t('bar.s1') : t('bar.s2');
  }
  var activeCat = 'all';
  function fmtP(p) { if (lang === 'uk') return new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(p) + '\u00A0€'; return new Intl.NumberFormat(LOC[lang], { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(p); }
  function renderChips() {
    var h = '';
    D.cats.forEach(function (c) { h += '<button class="chip mag" type="button" data-c="' + c.id + '" aria-pressed="' + (c.id === activeCat) + '">' + esc(L(c)) + '</button>'; });
    $('#chips').innerHTML = h;
  }
  function renderMenu() {
    var h = '', i = 0;
    D.menu.forEach(function (m) {
      if (activeCat !== 'all' && m.c !== activeCat) return;
      h += '<li class="mi" style="--i:' + (i++) + '"><h4>' + esc(L(m.n)) + '</h4><p>' + esc(L(m.d)) + '</p><span class="pr">' + fmtP(m.p) + '</span></li>';
    });
    $('#menu').innerHTML = h;
  }
  function initMenu() {
    renderChips(); renderMenu();
    $('#chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      var c = b.getAttribute('data-c'); if (c === activeCat) return;
      activeCat = c;
      $$('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var m = $('#menu');
      if (RM) { renderMenu(); return; }
      m.classList.add('out');
      setTimeout(function () { renderMenu(); m.classList.remove('out'); }, 200);
    });
  }

  /* ---------- Кухня ---------- */
  function flameSvg(on) { return '<svg viewBox="0 0 12 16" fill="currentColor" class="' + (on ? '' : 'off') + '"><path d="M6 0c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg>'; }
  function renderDishes() {
    var h = '';
    D.dishes.forEach(function (d, i) {
      h += '<article class="dish" data-reveal style="--rd:' + ((i % 2) * 90 + Math.floor(i / 2) * 60) + 'ms"><span class="no">0' + (i + 1) + '</span><h3>' + esc(L(d.n)) + '</h3><p>' + esc(L(d.d)) + '</p><div class="meta"><span class="pr">' + fmtP(d.p) + '</span><span class="mn"><span class="flames">' + flameSvg(d.hot > 0) + flameSvg(d.hot > 1) + '</span>' + d.min + ' ' + esc(t('k.min')) + '</span></div></article>';
    });
    var box = $('#dishes'); box.innerHTML = h;
    $$('.dish', box).forEach(function (e) {
      observe(e);
      if (FINE) e.addEventListener('pointermove', function (ev) { var r = e.getBoundingClientRect(); e.style.setProperty('--mx', ((ev.clientX - r.left) / r.width * 100) + '%'); e.style.setProperty('--my', ((ev.clientY - r.top) / r.height * 100) + '%'); });
    });
  }

  /* ---------- План зала ---------- */
  var zoneId = 'hall', zimgs = {};
  function zoneById(id) { return D.zones.filter(function (z) { return z.id === id; })[0]; }
  function renderZoneLabels() {
    $$('[data-zl]').forEach(function (el) {
      var k = el.getAttribute('data-zl'), z = zoneById(k);
      el.textContent = z ? L(z.n) : t('z.' + k);
    });
    var h = '';
    D.zones.forEach(function (z, i) { h += '<button type="button" data-z="' + z.id + '" class="' + (z.id === zoneId ? 'on' : '') + '"><b>' + (['1', '2', '3', '4', '5'][['hall', 'bar', 'vip', 'cabinet', 'kitchen'].indexOf(z.id)]) + '</b>' + esc(L(z.n)) + '</button>'; });
    $('#legend').innerHTML = h;
    var cb = '';
    D.zones.forEach(function (z, i) { if (z.id !== 'kitchen') cb += '<div class="cb' + (z.id === 'vip' ? ' v' : '') + '"><span>' + esc(L(z.n)) + '</span><span class="cb-t"><i style="--w:' + (z.cap / 90).toFixed(3) + ';--k:' + i + '"></i></span><span>' + z.cap + '</span></div>'; });
    $('#capbars').innerHTML = cb;
  }
  function renderZone(anim) {
    var z = zoneById(zoneId), info = $('#zinfo');
    info.classList.toggle('zvip', z.id === 'vip');
    $('#zName').textContent = L(z.n); $('#zDesc').textContent = L(z.d); $('#zLbl').textContent = L(z.s);
    $('#zFeat').innerHTML = L(z.f).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    var bk = $('#zBook span');
    bk.textContent = z.book ? t('pl.book') : t('pl.book.k');
    countTo($('#zNum'), z.cap, 900, 0);
    $$('.zone').forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-z') === z.id); g.setAttribute('aria-pressed', g.getAttribute('data-z') === z.id); g.setAttribute('aria-label', L(zoneById(g.getAttribute('data-z')).n) + ', ' + zoneById(g.getAttribute('data-z')).cap + ' ' + L(zoneById(g.getAttribute('data-z')).s)); });
    $$('#legend button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-z') === z.id); });
    if (anim) {
      ['zName', 'zDesc', 'zFeat'].forEach(function (id) { var e = $('#' + id); e.classList.remove('zin-anim'); void e.offsetWidth; e.classList.add('zin-anim'); });
    }
  }
  function showZoneImg(id) {
    var zph = $('#zph'), cur = $('.cur', zph);
    if (cur && cur.getAttribute('data-z') === id) return;
    $$('.old', zph).forEach(function (x) { x.classList.remove('old'); });
    if (cur) { cur.classList.remove('cur'); cur.classList.add('old'); }
    var img = zimgs[id];
    if (!img) {
      img = zimgs[id] = doc.createElement('img');
      img.src = 'img/' + zoneById(id).img + '-z.webp'; img.alt = ''; img.decoding = 'async'; img.setAttribute('data-z', id);
      zph.appendChild(img);
    }
    img.classList.remove('old'); img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; img.classList.add('cur');
  }
  function setZone(id, anim) {
    if (id === zoneId && anim) return;
    zoneId = id; renderZone(anim); showZoneImg(id);
  }
  function initPlan() {
    $$('.zone').forEach(function (g) {
      var id = g.getAttribute('data-z');
      g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') setZone(id, true); });
      g.addEventListener('click', function () { setZone(id, true); });
      g.addEventListener('focus', function () { setZone(id, true); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setZone(id, true); } });
    });
    $('#legend').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setZone(b.getAttribute('data-z'), true); });
    $('#zBook').addEventListener('click', function () {
      var z = zoneById(zoneId);
      if (!z.book) { scrollToEl($('#kitchen')); return; }
      pickZone(z.id); clearEvent(); goBook();
    });
  }

  /* ---------- Афиша ---------- */
  var rib = $('#ribbon'), evProg = $('#evProg'), evDays = [];
  function evDate(e) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + e.day); return d; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function renderEvents() {
    var h = '', wf = new Intl.DateTimeFormat(LOC[lang], { weekday: 'short' }), mf = new Intl.DateTimeFormat(LOC[lang], { month: 'short' });
    D.events.forEach(function (e) {
      var d = evDate(e);
      h += '<article class="ec' + (e.k === 'ps' ? ' ps' : '') + '"><div class="ec-img"><div class="bg" data-ev="' + e.id + '"' + (e.k === 'ps' ? ' style="background-image:url(img/vip-1600.webp);background-size:cover;background-position:50% 40%"' : ' style="background-image:url(img/wide3-3200.webp)"') + '></div><div class="ec-date"><b>' + String(d.getDate()).padStart(2, '0') + '</b><span>' + esc(mf.format(d).replace('.', '')) + '</span></div><span class="ec-k">' + esc(t('ev.k.' + e.k)) + '</span></div><div class="ec-b"><div class="ec-time">' + esc(wf.format(d).replace('.', '')).toUpperCase() + ' · ' + e.t + '</div><h3>' + esc(L(e.ti)) + '</h3><p>' + esc(L(e.d)) + '</p><button class="btn btn-ghost btn-sm mag" type="button" data-ev="' + e.id + '">' + esc(t('ev.book')) + '</button></div></article>';
    });
    rib.innerHTML = h;
    cropAll(); ribUpdate();
  }
  var ribRaf = 0;
  function ribUpdate() {
    if (ribRaf) return; ribRaf = requestAnimationFrame(function () {
      ribRaf = 0;
      var max = rib.scrollWidth - rib.clientWidth, l = rib.scrollLeft;
      var pl = parseFloat(getComputedStyle(rib).paddingLeft) || 0;
      $('#evPrev').disabled = l <= pl + 4; $('#evNext').disabled = l > max - 4;
      evProg.style.transform = 'scaleX(' + clamp((l + rib.clientWidth) / rib.scrollWidth, .05, 1).toFixed(3) + ')';
      var mid = vw / 2;
      $$('.ec', rib).forEach(function (c) {
        var r = c.getBoundingClientRect();
        if (r.right < -100 || r.left > vw + 100) return;
        var off = (r.left + r.width / 2 - mid) * -.07;
        c.firstChild.firstChild.style.transform = 'translate3d(' + clamp(off, -34, 34).toFixed(1) + 'px,0,0)';
      });
    });
  }
  function initEvents() {
    rib.addEventListener('scroll', ribUpdate, { passive: true });
    $('#evPrev').addEventListener('click', function () { rib.scrollBy({ left: -rib.clientWidth * .8, behavior: RM ? 'auto' : 'smooth' }); });
    $('#evNext').addEventListener('click', function () { rib.scrollBy({ left: rib.clientWidth * .8, behavior: RM ? 'auto' : 'smooth' }); });
    var drag = null;
    rib.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; drag = { x: e.clientX, l: rib.scrollLeft, m: false }; });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.m && Math.abs(dx) > 6) { drag.m = true; rib.classList.add('drag'); }
      if (drag.m) rib.scrollLeft = drag.l - dx;
    });
    window.addEventListener('pointerup', function () { if (drag) { drag = null; rib.classList.remove('drag'); } });
    rib.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') rib.scrollBy({ left: 300, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') rib.scrollBy({ left: -300, behavior: 'smooth' });
    });
    rib.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-ev]'); if (!b) return;
      var ev = D.events.filter(function (x) { return x.id === b.getAttribute('data-ev'); })[0];
      $('#fEvent').value = ev.id; applyEvent(ev); goBook();
    });
  }

  /* ---------- Бронь ---------- */
  var booking = null, guests = 4;
  var ZONES_FORM = ['hall', 'bar', 'vip', 'cabinet'];
  function renderForm() {
    var zsel = ($('input[name=zone]:checked') || {}).value || 'hall';
    $('#zonePills').innerHTML = ZONES_FORM.map(function (id) { return '<label><input type="radio" name="zone" value="' + id + '"' + (id === zsel ? ' checked' : '') + '><span>' + esc(L(zoneById(id).n)) + '</span></label>'; }).join('');
    var ev = $('#fEvent').value, wf = new Intl.DateTimeFormat(LOC[lang], { weekday: 'short', day: '2-digit', month: 'short' });
    $('#fEvent').innerHTML = '<option value="">' + esc(t('f.event.none')) + '</option>' + D.events.map(function (e) { return '<option value="' + e.id + '">' + esc(wf.format(evDate(e)).replace(/\./g, '') + ' · ' + L(e.ti) + ' · ' + e.t) + '</option>'; }).join('');
    $('#fEvent').value = ev;
  }
  function initForm() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var fd = $('#fDate'); fd.min = iso(today);
    var tm = new Date(today); tm.setDate(tm.getDate() + 1); fd.value = iso(tm);
    $('#fTime').innerHTML = '<option value="">—</option>' + D.times.map(function (x) { return '<option>' + x + '</option>'; }).join('');
    $('#fTime').value = '20:00';
    renderForm(); setGuests(4);
    $('#gMinus').addEventListener('click', function () { setGuests(guests - 1); });
    $('#gPlus').addEventListener('click', function () { setGuests(guests + 1); });
    $('#fEvent').addEventListener('change', function () {
      var ev = D.events.filter(function (x) { return x.id === this.value; }, this)[0];
      if (ev) applyEvent(ev);
    });
    $$('#form .in-c').forEach(function (i) { i.addEventListener('input', function () { i.closest('.fld').classList.remove('bad'); }); });
    $('#form').addEventListener('change', function (e) { if (e.target.name === 'zone') $('#fdGuests').classList.remove('bad'); });
    $('#form').addEventListener('submit', function (e) { e.preventDefault(); submitForm(); });
    $('#vipBook').addEventListener('click', function () { pickZone('vip'); clearEvent(); goBook(); });
  }
  function setGuests(n) { guests = clamp(n, 1, 90); $('#gOut').textContent = guests; $('#fdGuests').classList.remove('bad'); }
  function pickZone(id) { var r = $('input[name=zone][value=' + id + ']'); if (r) r.checked = true; }
  function clearEvent() { $('#fEvent').value = ''; }
  function applyEvent(ev) {
    $('#fDate').value = iso(evDate(ev)); $('#fTime').value = ev.t; pickZone(ev.z);
    flash($('#fdDate')); flash($('#fdTime')); flash($('#fdEvent')); flash($('#fdZone'));
  }
  function flash(el) { if (RM) return; el.animate([{ boxShadow: '0 0 0 0 rgba(227,154,59,.0)' }, { boxShadow: '0 0 0 6px rgba(227,154,59,.45)' }, { boxShadow: '0 0 0 0 rgba(227,154,59,0)' }], { duration: 1200, easing: 'ease-out' }); }
  function goBook() {
    if ($('#form').hidden) resetBooking();
    scrollToEl($('#book'), 70);
    setTimeout(function () { var n = $('#fName'); if (n && FINE) n.focus({ preventScroll: true }); }, 700);
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function submitForm() {
    var v = { name: $('#fName').value.trim(), contact: $('#fContact').value.trim(), date: $('#fDate').value, time: $('#fTime').value, zone: $('input[name=zone]:checked').value, ev: $('#fEvent').value, msg: $('#fMsg').value.trim() };
    var bad = [];
    var chk = function (id, ok) { var f = $('#' + id); f.classList.toggle('bad', !ok); if (!ok) bad.push(f); };
    chk('fdName', Array.from(v.name).length >= 2);
    var digits = v.contact.replace(/\D/g, '');
    chk('fdContact', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.contact) || (/^[+\d][\d\s().-]*$/.test(v.contact) && digits.length >= 7));
    chk('fdDate', !!v.date && v.date >= $('#fDate').min);
    var nowD = new Date(), pastT = false;
    if (v.time && v.date === iso(nowD)) { var hm = v.time.split(':'), mins = +hm[0] * 60 + +hm[1]; if (mins >= 12 * 60 && mins <= nowD.getHours() * 60 + nowD.getMinutes()) pastT = true; }
    $('#fdTime .er').textContent = t(pastT ? 'e.timepast' : 'e.time');
    chk('fdTime', !!v.time && !pastT);
    var cap = zoneById(v.zone).cap, okG = guests <= cap;
    chk('fdGuests', okG);
    $('#erGuests').textContent = t('e.guests').replace('{n}', cap);
    if (bad.length) { bad[0].querySelector('input,select,button').focus({ preventScroll: false }); return; }
    var h = hash(v.name + v.date + v.time + v.zone);
    var tbl = v.zone === 'hall' ? 1 + h % 18 : v.zone === 'bar' ? 1 + h % 12 : v.zone === 'vip' ? 1 + h % 3 : 1;
    booking = { v: v, guests: guests, h: h, tbl: tbl, code: 'BL-' + (1000 + h % 9000) };
    renderTicket(); $('#form').hidden = true; $('#ticketBox').hidden = false;
    pulseGL = 1; scrollToEl($('#book'), 70);
  }
  function qr(h) {
    var n = 11, s = h || 1, out = '';
    var rnd = function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    var fin = function (x, y) { return (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7); };
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var on;
      if (fin(x, y)) { var rx = x > 7 ? x - 8 : x, ry = y > 7 ? y - 8 : y; on = !(rx === 1 && ry === 1); } else on = rnd() > .5;
      if (on) out += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>';
    }
    return '<svg viewBox="0 0 11 11" fill="currentColor" aria-hidden="true">' + out + '</svg>';
  }
  function renderTicket() {
    if (!booking) return;
    var b = booking, v = b.v, z = zoneById(v.zone), d = new Date(v.date + 'T12:00:00');
    var df = new Intl.DateTimeFormat(LOC[lang], { weekday: 'long', day: 'numeric', month: 'long' });
    var ev = D.events.filter(function (x) { return x.id === v.ev; })[0];
    var rows = '<dt>' + esc(t('tk.name')) + '</dt><dd>' + esc(v.name) + '</dd><dt>' + esc(t('tk.when')) + '</dt><dd>' + esc(df.format(d)) + ', ' + esc(v.time) + '</dd><dt>' + esc(t('tk.guests')) + '</dt><dd>' + b.guests + '</dd><dt>' + esc(t('tk.zone')) + '</dt><dd>' + esc(L(z.n)) + '</dd>' + (ev ? '<dt>' + esc(t('tk.event')) + '</dt><dd>' + esc(L(ev.ti)) + '</dd>' : '');
    $('#ticketBox').innerHTML = '<div class="ticket"><div class="tk-main"><span class="stamp">' + esc(t('tk.stamp')) + '</span><small>' + esc(t('tk.small')) + '</small><h3>' + esc(t('tk.t.' + v.zone)) + ' № ' + b.tbl + '</h3><dl>' + rows + '</dl><p>' + esc(t('tk.note')) + '</p></div><div class="tk-stub">' + qr(b.h) + '<small>' + esc(t('tk.code')) + '</small><b>' + b.code + '</b></div></div><button class="btn btn-ghost again mag" type="button" id="again">' + esc(t('tk.again')) + '</button>';
    $('#again').addEventListener('click', function () { resetBooking(); clearForm(); });
  }
  function resetBooking() {
    $('#ticketBox').hidden = true; $('#form').hidden = false; booking = null;
    $$('#form .fld.bad').forEach(function (f) { f.classList.toggle('bad', false); });
  }
  function clearForm() {
    $('#fName').value = ''; $('#fContact').value = ''; $('#fMsg').value = ''; clearEvent();
    var tm = new Date(); tm.setHours(0, 0, 0, 0); tm.setDate(tm.getDate() + 1); $('#fDate').value = iso(tm); $('#fTime').value = '20:00';
    pickZone('hall'); setGuests(4);
  }

  /* ---------- язык ---------- */
  function applyLang(l, noSave) {
    lang = l; root.lang = l; doc.title = t('doc.title');
    var md = $('meta[name=description]'); if (md) md.setAttribute('content', t('doc.desc'));
    if (!noSave) { try { localStorage.setItem('beerlog-lang', l); } catch (e) { } }
    $$('#lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-l') === l ? 'true' : 'false'); });
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (el.hasAttribute('data-split')) splitEl(el, t(k)); else el.textContent = t(k);
    });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
    $$('[data-i18n-al]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-al'))); });
    buildMarquee(); renderTeams(); renderLog(); renderClock(); renderScreens();
    renderChips(); renderMenu(); renderDishes();
    renderZoneLabels(); renderZone(false);
    renderEvents(); renderForm(); mug.last = -1; setMug(mugP);
    if (booking) renderTicket();
    var md = $('#bClock'); if (md) renderClock();
  }

  /* ---------- главный цикл: плавный скролл, параллакс, курсор ---------- */
  var sy = window.pageYOffset, svel = 0, mugP = 0, intensity = .6, lastP = -1, mx = -999, my = -999, cx = -999, cy = -999, firstMove = false;
  var spot = $('#spot'), prog = $('#prog'), hdr = $('#hdr'), heroBg = $('#heroBg'), barSec = $('#bar'), mugStick = $('#mugStick');
  var pars = $$('[data-par]'), docH = 1, lastT = performance.now(), running = true;
  function measure() { vw = window.innerWidth; vh = window.innerHeight; docH = Math.max(1, root.scrollHeight - vh); }
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - lastT) / 1000 || .016); lastT = now;
    var target = window.pageYOffset, prev = sy;
    sy = RM ? target : sy + (target - sy) * (1 - Math.exp(-dt * 10));
    if (Math.abs(target - sy) < .05) sy = target;
    svel = (sy - prev) / dt;
    var p = clamp(sy / docH, 0, 1);
    prog.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (Math.abs(p - lastP) > .0003) { lastP = p; gl('setScroll', p); }
    hdr.classList.toggle('solid', target > 30);
    // hero
    if (target < vh * 1.3 && !RM) heroBg.style.transform = 'translate3d(0,' + (sy * .28).toFixed(1) + 'px,0)';
    // параллакс
    if (!RM) pars.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var k = +el.getAttribute('data-par') || .1;
      el.style.transform = 'translate3d(0,' + (-(r.top + r.height / 2 - vh / 2) * k).toFixed(1) + 'px,0)';
    });
    // кружка
    var br = barSec.getBoundingClientRect();
    if (br.bottom > -50 && br.top < vh + 50) {
      var mp;
      if (vw > 1100) mp = (vh * .72 - br.top) / Math.max(1, br.height - vh * .3);
      else { var mr = mugStick.getBoundingClientRect(); mp = (vh * .88 - mr.top) / (vh * .55); }
      mugP = lerp(mugP, clamp(mp, 0, 1), RM ? 1 : 1 - Math.exp(-dt * 7));
      setMug(mugP);
    }
    // бегущая строка
    if (!RM && mqHalf) {
      mqX -= (70 + Math.abs(svel) * .35) * dt;
      if (mqX <= -mqHalf) mqX += mqHalf;
      mqEl.style.transform = 'translate3d(' + mqX.toFixed(1) + 'px,0,0)';
    }
    // прожектор
    if (FINE && !RM && firstMove) {
      cx = lerp(cx, mx, 1 - Math.exp(-dt * 12)); cy = lerp(cy, my, 1 - Math.exp(-dt * 12));
      spot.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    }
    // интенсивность света
    pulseGL = Math.max(0, pulseGL - dt * .6);
    var base = target < vh * .8 ? .85 : .55, it = clamp(base + pulseGL * (1 - base), 0, 1);
    if (Math.abs(it - intensity) > .01) { intensity = it; gl('setIntensity', it); }
  }

  /* ---------- события, указатель, навигация ---------- */
  function initPointer() {
    var down = 0;
    var send = function (x, y) { gl('setPointer', x / vw, y / vh, down); };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') {
        mx = e.clientX; my = e.clientY;
        if (!firstMove && FINE && !RM) { firstMove = true; cx = mx; cy = my; spot.classList.add('on'); }
      }
      send(e.clientX, e.clientY);
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) { down = 1; send(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('pointerup', function (e) { down = 0; send(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('touchstart', function (e) { var t0 = e.touches[0]; if (t0) { down = 1; send(t0.clientX, t0.clientY); } }, { passive: true });
    window.addEventListener('touchmove', function (e) { var t0 = e.touches[0]; if (t0) send(t0.clientX, t0.clientY); }, { passive: true });
    window.addEventListener('touchend', function () { down = 0; }, { passive: true });
    doc.addEventListener('mouseleave', function () { spot.classList.remove('on'); firstMove = false; });
  }
  function initMagnets() {
    if (!FINE) return;
    doc.addEventListener('pointermove', function (e) {
      if (RM || e.pointerType !== 'mouse') return;
      var m = e.target.closest ? e.target.closest('.mag') : null;
      if (m) {
        var r = m.getBoundingClientRect();
        m.style.transform = 'translate3d(' + ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .34).toFixed(1) + 'px,0)';
        m._mag = 1;
      }
    }, { passive: true });
    doc.addEventListener('pointerout', function (e) { var m = e.target.closest ? e.target.closest('.mag') : null; if (m && !m.contains(e.relatedTarget)) { m.style.transform = ''; m._mag = 0; } }, { passive: true });
  }
  function initNav() {
    doc.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute('href').slice(1), el = id === 'top' ? null : doc.getElementById(id);
      e.preventDefault();
      if (id === 'top') window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
      else if (el) { if (id === 'book') goBook(); else scrollToEl(el, 56); }
    });
    var links = $$('#nav a'), secs = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    if ('IntersectionObserver' in window) {
      var nio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var i = secs.indexOf(e.target);
          links.forEach(function (l, j) { l.classList.toggle('on', j === i); });
          var nv = $('#nav');
          if (i >= 0 && nv.scrollWidth > nv.clientWidth + 2) nv.scrollTo({ left: links[i].offsetLeft - (nv.clientWidth - links[i].offsetWidth) / 2, behavior: 'smooth' });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      secs.concat([doc.getElementById('top'), doc.getElementById('book')]).forEach(function (s) { if (s) nio.observe(s); });
    }
    $('#lang').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) applyLang(b.getAttribute('data-l')); });
  }
  var rzT = 0;
  function onResize() {
    clearTimeout(rzT);
    rzT = setTimeout(function () { measure(); buildMarquee(); cropAll(); gl('resize'); ribUpdate(); mug.last = -1; }, 120);
  }

  /* ---------- старт ---------- */
  function setRM(v) { RM = v; root.classList.toggle('rm', v); gl('setReducedMotion', v); }
  function boot() {
    root.classList.toggle('rm', RM);
    buildNeon(); initIO(); buildBubbles();
    initMatch(); initMenu(); initPlan(); initEvents(); initForm();
    applyLang(lang, true);
    setZone('hall', false); showZoneImg('hall');
    initCounters(); initPointer(); initMagnets(); initNav();
    initGL();
    measure();
    var go = function () { revealed.then(function () { root.classList.add('ready'); }); };
    if (doc.fonts && doc.fonts.ready) { Promise.race([doc.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })]).then(go); } else go();
    window.addEventListener('resize', onResize);
    window.addEventListener('load', function () { measure(); buildMarquee(); cropAll(); gl('resize'); });
    if (rmQuery.addEventListener) rmQuery.addEventListener('change', function (e) { setRM(e.matches); });
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { running = false; gl('pause'); }
      else { running = true; lastT = performance.now(); gl('resume'); requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
