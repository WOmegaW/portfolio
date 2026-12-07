/* SALITRE Yacht Charter — контент сайта (вымышленная компания). Меняйте здесь цены, яхты, допы, маршруты, отзывы.
   Цены в евро без IVA. Тексты — ru / es / en. */
window.SALITRE = (function () {
  'use strict';

  const SITE = {
    phone: '+34 600 000 000',          /* вымышленный номер */
    wa: '34600000000',
    email: 'hola@salitre.example',
    address: 'Muelle Ribera, Puerto Banús · 29660 Marbella',
    iva: 0.21,                          /* IVA на чартер в Испании */
    apa: 0.30,                          /* APA — аванс на расходы недельного чартера */
    lastHour: 21                        /* к этому часу дневные выходы возвращаются в порт */
  };

  /* длительности: часы хода (для допов «за час»), дни (для «за день») */
  const DURATIONS = [
    { id: 'h2', hours: 2, days: 1 },
    { id: 'h4', hours: 4, days: 1 },
    { id: 'h8', hours: 8, days: 1 },
    { id: 'sunset', hours: 3, days: 1 },
    { id: 'week', hours: 56, days: 7 }
  ];

  /* закат в Марбелье по месяцам (местное время, примерно) */
  const SUNSET = ['18:20', '18:55', '19:25', '20:55', '21:20', '21:40', '21:40', '21:15', '20:30', '19:45', '18:15', '18:05'];

  const YACHTS = [
    {
      id: 'aurora', name: 'Aurora', type: 'motor', img: 'aurora', gallery: ['aurora', 'marina', 'sunset'],
      length: 34, guests: 12, cabins: 5, crew: 6, year: 2016, speed: 16, fuelH: 2, deposit: 10000,
      price: { h2: 3200, h4: 5200, h8: 8900, sunset: 4400, week: 54000 },
      tag: { ru: 'Флагман', uk: 'Флагман', es: 'Buque insignia', en: 'Flagship' },
      model: { ru: 'Суперяхта · 34 м', uk: 'Суперяхта · 34 м', es: 'Superyate · 34 m', en: 'Superyacht · 34 m' },
      desc: {
        ru: 'Белоснежная суперяхта с солнечной палубой, джакузи и салоном на двенадцать гостей. Тихий ход, шеф по запросу и капитан, который знает каждую бухту от Эстепоны до Кабопино.', uk: 'Сніжно-біла суперяхта із сонячною палубою, джакузі та салоном на дванадцятьох гостей. Тихий хід, шеф-кухар на запит і капітан, який знає кожну бухту від Естепони до Кабопіно.',
        es: 'Superyate blanco con solárium, jacuzzi y salón para doce invitados. Navegación silenciosa, chef bajo petición y un capitán que conoce cada cala de Estepona a Cabopino.',
        en: 'A snow-white superyacht with a sun deck, jacuzzi and a saloon for twelve. Whisper-quiet cruising, a chef on request and a captain who knows every cove from Estepona to Cabopino.'
      }
    },
    {
      id: 'noir', name: 'Noir', type: 'motor', img: 'noir', gallery: ['noir', 'marina', 'sunset'],
      length: 42, guests: 12, cabins: 6, crew: 9, year: 2019, speed: 15, fuelH: 2, deposit: 15000,
      price: { h2: 4600, h4: 7400, h8: 12500, sunset: 6200, week: 79000 },
      tag: { ru: 'Для недели', uk: 'Для тижня', es: 'Para semanas', en: 'Week-long' },
      model: { ru: 'Эксплорер · 42 м', uk: 'Експлорер · 42 м', es: 'Explorer · 42 m', en: 'Explorer · 42 m' },
      desc: {
        ru: 'Тёмный корпус, шесть кают и экипаж из девяти человек. Для тех, кто уходит на неделю: Гибралтар, Сотогранде, а дальше — куда позовёт ветер.', uk: 'Темний корпус, шість кают і екіпаж із дев’яти людей. Для тих, хто йде на тиждень: Гібралтар, Сотогранде, а далі — куди покличе вітер.',
        es: 'Casco oscuro, seis camarotes y nueve tripulantes. Para quien zarpa una semana: Gibraltar, Sotogrande y después adonde llame el viento.',
        en: 'A dark hull, six cabins and a crew of nine. Made for week-long escapes: Gibraltar, Sotogrande and wherever the wind calls next.'
      }
    },
    {
      id: 'brisa', name: 'Brisa', type: 'motor', img: 'brisa', gallery: ['brisa', 'beach', 'sunset'],
      length: 18, guests: 10, cabins: 3, crew: 2, year: 2021, speed: 28, fuelH: 2, deposit: 3000,
      price: { h2: 780, h4: 1350, h8: 2350, sunset: 1050, week: 13900 },
      tag: { ru: 'Хит сезона', uk: 'Хіт сезону', es: 'Favorito', en: 'Bestseller' },
      model: { ru: 'Флайбридж · 18 м', uk: 'Флайбридж · 18 м', es: 'Flybridge · 18 m', en: 'Flybridge · 18 m' },
      desc: {
        ru: 'Быстрый флайбридж для компании до десяти человек: верхняя палуба с диванами, платформа для купания и музыка. Лучший выбор для дня в бухтах.', uk: 'Швидкий флайбридж для компанії до десяти осіб: верхня палуба з диванами, платформа для купання та музика. Найкращий вибір для дня в бухтах.',
        es: 'Flybridge rápido para grupos de hasta diez: cubierta superior con sofás, plataforma de baño y música. La mejor opción para un día de calas.',
        en: 'A fast flybridge for up to ten: an upper deck with sofas, a swim platform and a sound system. The go-to choice for a day of coves.'
      }
    },
    {
      id: 'vela', name: 'Vela', type: 'sail', img: 'vela', gallery: ['vela', 'night', 'sunset'],
      length: 15, guests: 8, cabins: 3, crew: 1, year: 2018, speed: 9, fuelH: 8, deposit: 2000,
      price: { h2: 520, h4: 890, h8: 1500, sunset: 690, week: 8900 },
      tag: { ru: 'Под парусом', uk: 'Під вітрилами', es: 'A vela', en: 'Under sail' },
      model: { ru: 'Парусная яхта · 15 м', uk: 'Вітрильна яхта · 15 м', es: 'Velero · 15 m', en: 'Sailing yacht · 15 m' },
      desc: {
        ru: 'Тишина, ветер и плеск воды. Шкипер научит держать штурвал, а на закате поднимет паруса так, чтобы солнце садилось прямо за ними.', uk: 'Тиша, вітер і плескіт води. Шкіпер навчить тримати штурвал, а на заході підніме вітрила так, щоб сонце сідало просто за ними.',
        es: 'Silencio, viento y el sonido del agua. El patrón te enseña a llevar el timón y al atardecer iza las velas para que el sol se ponga detrás.',
        en: 'Silence, wind and the sound of water. The skipper lets you take the helm and at sunset trims the sails so the sun goes down right behind them.'
      }
    },
    {
      id: 'arena', name: 'Arena', type: 'cat', img: 'beach', gallery: ['beach', 'sunset', 'night'],
      length: 14, guests: 12, cabins: 4, crew: 2, year: 2022, speed: 10, fuelH: 4, deposit: 2500,
      price: { h2: 690, h4: 1180, h8: 1990, sunset: 920, week: 11500 },
      tag: { ru: 'Для семьи', uk: 'Для родини', es: 'En familia', en: 'For families' },
      model: { ru: 'Катамаран · 14 м', uk: 'Катамаран · 14 м', es: 'Catamarán · 14 m', en: 'Catamaran · 14 m' },
      desc: {
        ru: 'Устойчивый катамаран с сеткой-батутом на носу и огромным кокпитом. Детям не укачивает, взрослым — место для обеда в тени.', uk: 'Стійкий катамаран із сіткою-батутом на носі та величезним кокпітом. Дітей не заколисує, дорослим — місце для обіду в тіні.',
        es: 'Catamarán estable con red-trampolín en proa y una bañera enorme. Los niños no se marean y los mayores comen a la sombra.',
        en: 'A steady catamaran with a trampoline net at the bow and a huge cockpit. Kids stay seasick-free, grown-ups get lunch in the shade.'
      }
    },
    {
      id: 'rayo', name: 'Rayo', type: 'motor', img: 'rayo', gallery: ['rayo', 'sunset', 'beach'],
      length: 10, guests: 8, cabins: 1, crew: 1, year: 2023, speed: 38, fuelH: 1.5, deposit: 1000,
      price: { h2: 390, h4: 680, h8: 1150, sunset: 520, week: 6600 },
      tag: { ru: 'Скорость', uk: 'Швидкість', es: 'Velocidad', en: 'Speed' },
      model: { ru: 'Спортивный катер · 10 м', uk: 'Спортивний катер · 10 м', es: 'Lancha deportiva · 10 m', en: 'Sport boat · 10 m' },
      desc: {
        ru: 'Тридцать восемь узлов и брызги в лицо. Короткий выход к бухтам Марбельи, гидроцикл на буксире и обратно к ужину.', uk: 'Тридцять вісім вузлів і бризки в обличчя. Короткий вихід до бухт Марбельї, гідроцикл на буксирі й назад до вечері.',
        es: 'Treinta y ocho nudos y salpicaduras en la cara. Escapada corta a las calas de Marbella, moto de agua a remolque y de vuelta para cenar.',
        en: 'Thirty-eight knots and spray in your face. A quick run to Marbella’s coves, a jet ski in tow and back in time for dinner.'
      }
    }
  ];

  /* занятые дни — считаются от сегодняшней даты, чтобы демо не устаревало */
  (function () {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    YACHTS.forEach((y, i) => {
      let s = 1234 + i * 7919;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const busy = new Set();
      for (let k = 2; k < 200; k++) {
        if (r() < 0.12) { const run = 1 + Math.floor(r() * 3); for (let j = 0; j < run; j++) busy.add(key(new Date(t.getFullYear(), t.getMonth(), t.getDate() + k + j))); k += run; }
      }
      y.busy = [...busy];
    });
  })();

  const INCLUDED = [
    { id: 'skipper', ru: 'Шкипер или экипаж', uk: 'Шкіпер або екіпаж', es: 'Patrón o tripulación', en: 'Skipper or crew' },
    { id: 'fuel', ru: 'Топливо на {h} ч хода', uk: 'Пальне на {h} год ходу', es: 'Combustible para {h} h de navegación', en: 'Fuel for {h} h of cruising' },
    { id: 'drinks', ru: 'Вода, соки, лёд', uk: 'Вода, соки, лід', es: 'Agua, refrescos y hielo', en: 'Water, soft drinks, ice' },
    { id: 'towels', ru: 'Полотенца', uk: 'Рушники', es: 'Toallas', en: 'Towels' },
    { id: 'snorkel', ru: 'Маски и трубки', uk: 'Маски та трубки', es: 'Equipo de snorkel', en: 'Snorkel gear' },
    { id: 'sup', ru: 'Сап-борд', uk: 'Сап-борд', es: 'Tabla de paddle surf', en: 'Paddle board' }
  ];

  /* unit: charter — за выход, hour — за час, person — за гостя, day — за день */
  const EXTRAS = [
    { id: 'chef', unit: 'day', price: 350, icon: 'chef',
      ru: 'Шеф-повар на борту', uk: 'Шеф-кухар на борту', es: 'Chef a bordo', en: 'Chef on board',
      d: { ru: 'Обед или ужин из рыбы с рынка Марбельи.', uk: 'Обід або вечеря з риби з ринку Марбельї.', es: 'Comida o cena con pescado del mercado de Marbella.', en: 'Lunch or dinner with fish from Marbella’s market.' } },
    { id: 'jetski', unit: 'hour', price: 180, icon: 'jet',
      ru: 'Гидроцикл', uk: 'Гідроцикл', es: 'Moto de agua', en: 'Jet ski',
      d: { ru: 'Yamaha на буксире, инструктаж на борту.', uk: 'Yamaha на буксирі, інструктаж на борту.', es: 'Yamaha a remolque, instrucción a bordo.', en: 'Towed Yamaha, briefing on board.' } },
    { id: 'seabob', unit: 'hour', price: 150, icon: 'seabob',
      ru: 'SeaBob', uk: 'SeaBob', es: 'SeaBob', en: 'SeaBob',
      d: { ru: 'Подводный скутер — летать под водой.', uk: 'Підводний скутер — літати під водою.', es: 'Scooter submarino para volar bajo el agua.', en: 'An underwater scooter — fly beneath the surface.' } },
    { id: 'champagne', unit: 'person', price: 45, icon: 'glass',
      ru: 'Шампанское и фрукты', uk: 'Шампанське та фрукти', es: 'Champán y fruta', en: 'Champagne & fruit',
      d: { ru: 'Бутылка на двоих, клубника, черешня.', uk: 'Пляшка на двох, полуниця, черешні.', es: 'Una botella por pareja, fresas y cerezas.', en: 'A bottle per two, strawberries, cherries.' } },
    { id: 'transfer', unit: 'charter', price: 120, icon: 'car',
      ru: 'Частный трансфер', uk: 'Приватний трансфер', es: 'Traslado privado', en: 'Private transfer',
      d: { ru: 'Из отеля или виллы до трапа и обратно.', uk: 'Із готелю чи вілли до трапа й назад.', es: 'Del hotel o villa a la pasarela y vuelta.', en: 'From your hotel or villa to the gangway and back.' } },
    { id: 'photo', unit: 'charter', price: 390, icon: 'camera',
      ru: 'Фотограф и дрон', uk: 'Фотограф і дрон', es: 'Fotógrafo y dron', en: 'Photographer & drone',
      d: { ru: '60 обработанных кадров и видео с воздуха.', uk: '60 оброблених кадрів і відео з повітря.', es: '60 fotos editadas y vídeo aéreo.', en: '60 edited photos plus aerial video.' } },
    { id: 'dj', unit: 'hour', price: 120, icon: 'music',
      ru: 'DJ на борту', uk: 'DJ на борту', es: 'DJ a bordo', en: 'DJ on board',
      d: { ru: 'Сет под настроение — от лаунжа до хауса.', uk: 'Сет під настрій — від лаунжу до хаусу.', es: 'Sesión a medida: del lounge al house.', en: 'A set for the mood — lounge to house.' } },
    { id: 'kids', unit: 'charter', price: 40, icon: 'kids',
      ru: 'Детский набор', uk: 'Дитячий набір', es: 'Kit infantil', en: 'Kids’ kit',
      d: { ru: 'Жилеты по размеру, круги, игрушки для воды.', uk: 'Жилети за розміром, кола, іграшки для води.', es: 'Chalecos a medida, flotadores y juguetes.', en: 'Fitted life vests, rings and water toys.' } }
  ];

  /* маршруты; path — линия на SVG-карте (viewBox 1000×560), from Puerto Banús (600,236) */
  const ROUTES = [
    { id: 'bays', dur: 'h2', nm: 8,
      ru: 'Бухты Марбельи', uk: 'Бухти Марбельї', es: 'Calas de Marbella', en: 'Marbella bays',
      see: { ru: 'Золотая миля, пляж Puente Romano, купание у маяка Марбельи.', uk: 'Золота миля, пляж Puente Romano, купання біля маяка Марбельї.', es: 'La Milla de Oro, playa de Puente Romano y baño junto al faro de Marbella.', en: 'The Golden Mile, Puente Romano beach and a swim by Marbella lighthouse.' },
      path: 'M600 240 C640 270 690 262 730 236 C752 222 744 258 712 270 C672 284 626 272 600 240' },
    { id: 'dolphins', dur: 'h4', nm: 20,
      ru: 'Эстепона и дельфины', uk: 'Естепона й дельфіни', es: 'Estepona y delfines', en: 'Estepona & dolphins',
      see: { ru: 'Открытое море, стаи дельфинов, обед на якоре у старого города Эстепоны.', uk: 'Відкрите море, зграї дельфінів, обід на якорі біля старого міста Естепони.', es: 'Mar abierto, grupos de delfines y comida fondeados frente al casco antiguo de Estepona.', en: 'Open sea, dolphin pods and lunch at anchor off Estepona’s old town.' },
      path: 'M600 240 C560 330 470 360 400 330 C372 316 382 282 410 278 C470 300 540 300 600 240' },
    { id: 'cabopino', dur: 'h8', nm: 34,
      ru: 'Дюны Кабопино', uk: 'Дюни Кабопіно', es: 'Dunas de Cabopino', en: 'Cabopino dunes',
      see: { ru: 'Песчаные дюны, бирюзовая вода, ужин в порту Кабопино и путь домой вдоль огней.', uk: 'Піщані дюни, бірюзова вода, вечеря в порту Кабопіно та дорога додому вздовж вогнів.', es: 'Dunas de arena, agua turquesa, cena en el puerto de Cabopino y regreso entre luces.', en: 'Sand dunes, turquoise water, dinner in Cabopino harbour and a ride home past the lights.' },
      path: 'M600 240 C660 300 760 290 840 250 C868 236 886 222 878 214 C860 226 790 248 730 262 C670 276 630 262 600 240' },
    { id: 'sunset', dur: 'sunset', nm: 12,
      ru: 'Закатный круиз', uk: 'Круїз на заході сонця', es: 'Crucero al atardecer', en: 'Sunset cruise',
      see: { ru: 'Выход за два часа до заката, бокал на носу и вид на Сьерра-Бланку в розовом свете.', uk: 'Вихід за дві години до заходу сонця, келих на носі та вигляд на Сьєрра-Бланку в рожевому світлі.', es: 'Salida dos horas antes del ocaso, una copa en proa y Sierra Blanca en rosa.', en: 'Leave two hours before sunset, a glass at the bow and Sierra Blanca turning pink.' },
      path: 'M600 240 C600 330 560 430 640 450 C720 470 730 380 690 320 C664 282 626 262 600 240' },
    { id: 'gibraltar', dur: 'h8', nm: 52,
      ru: 'Сотогранде и Гибралтар', uk: 'Сотогранде й Гібралтар', es: 'Sotogrande y Gibraltar', en: 'Sotogrande & Gibraltar',
      see: { ru: 'Скала Гибралтара с моря, марина Сотогранде, дельфины в проливе.', uk: 'Скеля Гібралтару з моря, марина Сотогранде, дельфіни в протоці.', es: 'El Peñón desde el mar, la marina de Sotogrande y delfines en el Estrecho.', en: 'The Rock seen from the sea, Sotogrande marina and dolphins in the Strait.' },
      path: 'M600 240 C520 320 330 340 230 380 C170 404 140 440 128 478' }
  ];

  const PLACES = [
    { id: 'gib', x: 112, y: 486, name: 'Gibraltar', anchor: 'start', dx: 14, dy: 4 },
    { id: 'soto', x: 214, y: 356, name: 'Sotogrande', anchor: 'end', dx: -12, dy: -6 },
    { id: 'este', x: 398, y: 272, name: 'Estepona', anchor: 'middle', dx: 0, dy: -18 },
    { id: 'pb', x: 600, y: 236, name: 'Puerto Banús', anchor: 'middle', dx: 0, dy: -20, home: true },
    { id: 'mar', x: 728, y: 222, name: 'Marbella', anchor: 'middle', dx: 0, dy: -18 },
    { id: 'cab', x: 878, y: 208, name: 'Cabopino', anchor: 'middle', dx: 0, dy: -18 }
  ];

  const REVIEWS = [
    { name: 'Lucía M.', from: { ru: 'Мадрид', uk: 'Мадрид', es: 'Madrid', en: 'Madrid' }, yacht: 'Brisa', stars: 5,
      ru: 'Дельфины подошли к самому носу. Капитан Хави заглушил моторы, и мы минут десять просто смотрели. Дети до сих пор рассказывают.', uk: 'Дельфіни підпливли просто до носа. Капітан Хаві заглушив мотори, і ми хвилин десять просто дивилися. Діти досі розповідають.',
      es: 'Los delfines llegaron hasta la proa. El capitán Javi paró motores y estuvimos diez minutos solo mirando. Los niños aún lo cuentan.',
      en: 'Dolphins came right up to the bow. Captain Javi cut the engines and we just watched for ten minutes. The kids still talk about it.' },
    { name: 'Анна и Илья', from: { ru: 'Москва', uk: 'Москва', es: 'Moscú', en: 'Moscow' }, yacht: 'Vela', stars: 5,
      ru: 'Закат под парусом — лучшее, что было за отпуск. Тихо, только вода и ветер. Шампанское было холодным, шкипер — очень деликатным.', uk: 'Захід сонця під вітрилами — найкраще, що було у відпустці. Тихо, лише вода й вітер. Шампанське було холодним, а шкіпер — дуже делікатним.',
      es: 'El atardecer a vela fue lo mejor de las vacaciones. Silencio, solo agua y viento. El champán frío y el patrón muy discreto.',
      en: 'Sunset under sail was the best part of our holiday. Silence, just water and wind. Cold champagne and a very discreet skipper.' },
    { name: 'James T.', from: { ru: 'Лондон', uk: 'Лондон', es: 'Londres', en: 'London' }, yacht: 'Aurora', stars: 5,
      ru: 'Отмечали 40-летие друга. Шеф готовил дорадо прямо на борту, а дрон снял яхту так, будто это реклама. Всё — по одному сообщению в WhatsApp.', uk: 'Святкували 40-річчя друга. Шеф готував дорадо просто на борту, а дрон зняв яхту так, ніби це реклама. Усе — за одним повідомленням у WhatsApp.',
      es: 'Celebramos los 40 de un amigo. El chef hizo dorada a bordo y el dron grabó el yate como un anuncio. Todo con un solo WhatsApp.',
      en: 'We celebrated a friend’s 40th. The chef grilled sea bream on board and the drone shot the yacht like a commercial. All arranged with one WhatsApp.' },
    { name: 'Sophie & Marc', from: { ru: 'Лион', uk: 'Ліон', es: 'Lyon', en: 'Lyon' }, yacht: 'Arena', stars: 5,
      ru: 'С тремя детьми катамаран — спасение: не качает, сетка на носу, жилеты по размеру. Перенесли день из-за ветра бесплатно.', uk: 'З трьома дітьми катамаран — порятунок: не гойдає, сітка на носі, жилети за розміром. День через вітер перенесли безкоштовно.',
      es: 'Con tres niños el catamarán fue un acierto: no se mueve, red en proa, chalecos a medida. Cambiamos el día por el viento sin coste.',
      en: 'With three kids the catamaran was perfect: steady, a net at the bow, fitted vests. We moved the day for wind at no cost.' },
    { name: 'Dmitri K.', from: { ru: 'Дубай', uk: 'Дубай', es: 'Dubái', en: 'Dubai' }, yacht: 'Noir', stars: 5,
      ru: 'Неделя до Гибралтара и обратно. Экипаж помнил, кто какой кофе пьёт. APA потратили меньше половины — остаток вернули в тот же день.', uk: 'Тиждень до Гібралтару й назад. Екіпаж пам’ятав, хто яку каву п’є. З APA витратили менше половини — решту повернули того ж дня.',
      es: 'Una semana hasta Gibraltar y vuelta. La tripulación recordaba el café de cada uno. Del APA gastamos menos de la mitad y nos devolvieron el resto ese día.',
      en: 'A week to Gibraltar and back. The crew remembered everyone’s coffee. We used under half the APA and got the rest back the same day.' }
  ];

  const FAQ = [
    { q: { ru: 'Нужны ли права, чтобы арендовать яхту?', uk: 'Чи потрібні права, щоб орендувати яхту?', es: '¿Necesito licencia para alquilar?', en: 'Do I need a licence?' },
      a: { ru: 'Нет. Все наши яхты выходят со шкипером или экипажем — вы просто отдыхаете. Если хотите, капитан даст постоять за штурвалом.', uk: 'Ні. Усі наші яхти виходять зі шкіпером або екіпажем — ви просто відпочиваєте. Якщо хочете, капітан дозволить постояти за штурвалом.', es: 'No. Todos nuestros barcos salen con patrón o tripulación: tú solo disfrutas. Si quieres, el capitán te deja llevar el timón.', en: 'No. Every yacht sails with a skipper or crew — you simply relax. If you like, the captain will let you take the helm.' } },
    { q: { ru: 'Шкипер входит в цену?', uk: 'Шкіпер входить у ціну?', es: '¿El patrón está incluido?', en: 'Is the skipper included?' },
      a: { ru: 'Да, шкипер и экипаж уже в цене. Чаевые — по желанию, обычно 5–10%.', uk: 'Так, шкіпер та екіпаж уже в ціні. Чайові — за бажанням, зазвичай 5–10%.', es: 'Sí, patrón y tripulación están incluidos. La propina es opcional, normalmente un 5–10 %.', en: 'Yes, skipper and crew are included. Tips are optional, usually 5–10%.' } },
    { q: { ru: 'Что если плохая погода?', uk: 'Що, якщо погана погода?', es: '¿Y si hace mal tiempo?', en: 'What if the weather is bad?' },
      a: { ru: 'Капитан проверяет прогноз и подтверждает выход за 24 часа. Если море неспокойное — бесплатно переносим на другой день или возвращаем предоплату полностью.', uk: 'Капітан перевіряє прогноз і підтверджує вихід за 24 години. Якщо море неспокійне — безкоштовно переносимо на інший день або повністю повертаємо передоплату.', es: 'El capitán revisa la previsión y confirma la salida 24 h antes. Si el mar no acompaña, cambiamos la fecha gratis o devolvemos el anticipo íntegro.', en: 'The captain checks the forecast and confirms 24 h before. If the sea is rough, we reschedule for free or refund your prepayment in full.' } },
    { q: { ru: 'Условия отмены', uk: 'Умови скасування', es: 'Condiciones de cancelación', en: 'Cancellation terms' },
      a: { ru: 'Бесплатно — за 7 дней и раньше. За 7–3 дня возвращаем 50% предоплаты, позже 72 часов — предоплата не возвращается. Для недельного чартера — по договору MYBA.', uk: 'Безкоштовно — за 7 днів і раніше. За 7–3 дні повертаємо 50% передоплати, пізніше ніж за 72 години — передоплата не повертається. Для тижневого чартеру — за договором MYBA.', es: 'Gratis hasta 7 días antes. Entre 7 y 3 días devolvemos el 50 % del anticipo; con menos de 72 h no es reembolsable. Semanas: según contrato MYBA.', en: 'Free up to 7 days before. Between 7 and 3 days we refund 50% of the prepayment; within 72 h it is non-refundable. Weekly charters follow the MYBA contract.' } },
    { q: { ru: 'Можно с детьми?', uk: 'Можна з дітьми?', es: '¿Podemos ir con niños?', en: 'Can we bring children?' },
      a: { ru: 'Конечно. Жилеты для детей любого возраста есть на каждой яхте; для малышей советуем катамаран Arena — он почти не качается.', uk: 'Звісно. Жилети для дітей будь-якого віку є на кожній яхті; для малюків радимо катамаран Arena — він майже не гойдається.', es: 'Claro. Hay chalecos infantiles de todas las tallas en cada barco; para los más pequeños recomendamos el catamarán Arena, casi no se mueve.', en: 'Of course. Every yacht carries life vests in all kids’ sizes; for little ones we recommend the Arena catamaran — it barely rocks.' } },
    { q: { ru: 'А с собакой?', uk: 'А з собакою?', es: '¿Y con mascota?', en: 'And pets?' },
      a: { ru: 'Небольшие собаки — да, на Brisa, Vela и Arena. Напишите заранее, мы положим коврик и миску.', uk: 'Невеликі собаки — так, на Brisa, Vela та Arena. Напишіть заздалегідь, ми підготуємо килимок і миску.', es: 'Perros pequeños sí, en Brisa, Vela y Arena. Avísanos y prepararemos manta y cuenco.', en: 'Small dogs are welcome on Brisa, Vela and Arena. Let us know and we’ll bring a mat and a bowl.' } },
    { q: { ru: 'Что взять с собой?', uk: 'Що взяти з собою?', es: '¿Qué debo llevar?', en: 'What should I bring?' },
      a: { ru: 'Солнцезащитный крем, шляпу, лёгкую куртку на вечер и паспорт. На борту ходят босиком — обувь оставляем у трапа.', uk: 'Сонцезахисний крем, капелюх, легку куртку на вечір і паспорт. На борту ходять босоніж — взуття залишаємо біля трапа.', es: 'Crema solar, sombrero, una chaqueta ligera para la tarde y el pasaporte. A bordo se va descalzo: el calzado se queda en la pasarela.', en: 'Sunscreen, a hat, a light jacket for the evening and your passport. We go barefoot on board — shoes stay at the gangway.' } },
    { q: { ru: 'Зачем залог?', uk: 'Навіщо застава?', es: '¿Para qué es la fianza?', en: 'What is the deposit for?' },
      a: { ru: 'Залог блокируется на карте в день выхода и снимается после возвращения, если на борту всё в порядке. Сумма зависит от яхты — она указана в расчёте.', uk: 'Застава блокується на картці в день виходу й знімається після повернення, якщо на борту все гаразд. Сума залежить від яхти — вона вказана в розрахунку.', es: 'La fianza se bloquea en la tarjeta el día de salida y se libera al volver si todo está en orden. El importe depende del barco y aparece en el cálculo.', en: 'The deposit is held on your card on the day and released on return if all is well. The amount depends on the yacht and is shown in the quote.' } }
  ];

  return { SITE, DURATIONS, SUNSET, YACHTS, INCLUDED, EXTRAS, ROUTES, PLACES, REVIEWS, FAQ };
})();
