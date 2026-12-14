// ALBA — интерфейс: языки, прокрутка → сцена, «Состав», коллекция, курсор, анимации.
const doc = document.documentElement;
doc.classList.add('anim');
const RM = doc.classList.contains('rm');
const HAS_GL = doc.classList.contains('gl');
const FINE = doc.classList.contains('fine');
const $ = (s, r = document) => r.querySelector(s);
const $all = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------------- тексты ----------------
const T = {
  es: {
    'nav.notes': 'Notas', 'nav.compose': 'Compón', 'nav.coll': 'Colección', 'nav.atelier': 'Taller', bag: 'Muestras',
    'hero.sub': 'Casa de perfumes de Marbella. Hechos al amanecer.',
    'hero.drag': 'Arrastra para girar el frasco', 'hero.dragT': 'Desliza de lado para girar el frasco', 'hero.cta': 'Descubrir las notas',
    'hero.hint': 'Gira el frasco', 'picks.icon': 'Los más queridos', 'picks.note': 'Con esta nota', 'pick.add': 'Añadir', 'pick.added': 'Añadido',
    'buy.t': 'Colección', 'buy.from': 'desde {p} €', 'mix.match': 'Se parece a {name} — {price} €', 'mix.matchAdd': 'Añadir',
    'dot.0': 'Inicio', 'dot.1': 'El frasco', 'dot.2': 'Azahar', 'dot.3': 'Mar', 'dot.4': 'Madera', 'dot.5': 'Compón', 'dot.6': 'Colección', 'dot.7': 'Taller', 'dots': 'Secciones de la página',
    'c1.k': 'El frasco', 'c1.t': 'Doce milímetros de vidrio, ámbar dentro',
    'c1.p': 'Tallamos cada frasco en vidrio macizo y lo llenamos a mano. Pesa como un canto de playa y guarda la luz de las seis de la mañana.',
    'c1.m1': 'Vidrio', 'c1.m2': 'Peso', 'c1.m3': 'Volumen',
    'c2.k': 'Nota de salida', 'c2.t': 'Azahar del casco antiguo',
    'c2.p': 'En abril los naranjos de la plaza de los Naranjos florecen a la vez. Recogemos la flor antes de que salga el sol, cuando todavía huele a noche.',
    'c3.k': 'Nota de corazón', 'c3.t': 'Sal, espuma y piedra mojada',
    'c3.p': 'El Mediterráneo a las siete: quieto, fresco, mineral. Un acorde salino que se queda en la piel como después de un baño.',
    'c4.k': 'Nota de fondo', 'c4.t': 'Cedro, jara y un hilo de humo',
    'c4.p': 'Sierra Blanca al atardecer. Madera seca, resina de jara caliente y el humo lejano de una chimenea. Dura hasta la mañana siguiente.',
    'mix.k': 'Laboratorio', 'mix.t': 'Compón tu esencia', 'mix.legend': 'Notas',
    'mix.p': 'Mueve las notas: el color del frasco, la nube de partículas y el nombre cambian contigo.',
    'n.citrus': 'Cítricos', 'n.flor': 'Flor', 'n.wood': 'Madera', 'n.sea': 'Mar',
    'mix.cta': 'Reservar muestra de 2 ml', 'mix.done': 'Muestra reservada', 'mix.note': 'Demostración: no se envía ningún pedido.',
    'mix.toast': 'Muestra reservada: {name}. Te esperamos en el taller.',
    'mix.desc': 'Abre con {a}, late con {b} y se queda en {c}.',
    'ph.citrus': 'bergamota y piel de limón', 'ph.flor': 'azahar recién abierto', 'ph.wood': 'cedro y jara', 'ph.sea': 'sal y piedra mojada',
    'coll.t': 'La colección', 'coll.p': 'Seis extractos de 50 ml en vidrio macizo. Tapones de latón, alabastro, ónice y vidrio ahumado.',
    'coll.add': 'Añadir', 'coll.added': 'Añadido', 'coll.toast': '{name} está en tu bolsa.',
    'at.k': 'El taller', 'at.t': 'Cuarenta metros cuadrados en el casco antiguo',
    'at.p': 'Somos dos perfumistas y un soplador de vidrio. Hacemos 300 frascos al mes y numeramos cada uno a mano.',
    'at.f1': 'frascos al mes', 'at.f2': 'semanas de reposo', 'at.f3': 'en la bodega',
    'at.s1t': 'Recogida al alba', 'at.s1p': 'Flores y hojas antes de las siete, cuando el aceite esencial está más concentrado.',
    'at.s2t': 'Seis semanas de reposo', 'at.s2p': 'El extracto madura en vidrio ámbar, a oscuras, a 16 °C.',
    'at.s3t': 'Llenado a mano', 'at.s3p': 'Cada frasco lleva el número de lote y la firma de quien lo llenó.',
    'f.tag': 'Perfumes de autor hechos en Marbella.', 'f.visit': 'Visítanos', 'f.addr': 'Casco Antiguo, Marbella', 'f.hours': 'De martes a sábado, 10:00–14:00 y 17:00–20:30',
    'f.write': 'Escríbenos',
    'f.concept': 'Proyecto conceptual para portafolio. ALBA es una marca ficticia: los perfumes, los precios y el taller no existen.',
    'f.tech': 'Escena 3D: three.js (MIT). Tipografías: Forum y Geologica.',
    'nav.aria': 'Secciones', 'lang.aria': 'Idioma', 'doc.title': 'ALBA — Casa de perfumes, Marbella',
    'doc.desc': 'ALBA, casa de perfumes de autor en Marbella: frasco de vidrio en 3D, notas de azahar, mar y cedro, compón tu propia esencia. Proyecto conceptual.',
  },
  ru: {
    'nav.notes': 'Ноты', 'nav.compose': 'Состав', 'nav.coll': 'Коллекция', 'nav.atelier': 'Мастерская', bag: 'Пробники',
    'hero.sub': 'Парфюмерный дом из Марбельи. Ароматы, рождённые на рассвете.',
    'hero.drag': 'Потяните, чтобы повернуть флакон', 'hero.dragT': 'Проведите вбок, чтобы повернуть флакон', 'hero.cta': 'Открыть ноты',
    'hero.hint': 'Поверните флакон', 'picks.icon': 'Самые любимые', 'picks.note': 'С этой нотой', 'pick.add': 'Добавить', 'pick.added': 'Добавлено',
    'buy.t': 'Коллекция', 'buy.from': 'от {p} €', 'mix.match': 'Похоже на {name} — {price} €', 'mix.matchAdd': 'Добавить',
    'dot.0': 'Начало', 'dot.1': 'Флакон', 'dot.2': 'Цветы апельсина', 'dot.3': 'Море', 'dot.4': 'Дерево', 'dot.5': 'Состав', 'dot.6': 'Коллекция', 'dot.7': 'Мастерская', 'dots': 'Разделы страницы',
    'c1.k': 'Флакон', 'c1.t': 'Двенадцать миллиметров стекла и янтарь внутри',
    'c1.p': 'Каждый флакон мы вытачиваем из цельного стекла и наполняем вручную. Он тяжёлый, как морская галька, и держит свет шести утра.',
    'c1.m1': 'Стекло', 'c1.m2': 'Вес', 'c1.m3': 'Объём',
    'c2.k': 'Верхняя нота', 'c2.t': 'Цветы апельсина из старого города',
    'c2.p': 'В апреле апельсиновые деревья на площади Наранхос зацветают разом. Мы собираем цветы до восхода, пока они ещё пахнут ночью.',
    'c3.k': 'Нота сердца', 'c3.t': 'Соль, пена и мокрый камень',
    'c3.p': 'Средиземное море в семь утра: тихое, прохладное, минеральное. Солёный аккорд остаётся на коже, как после купания.',
    'c4.k': 'Базовая нота', 'c4.t': 'Кедр, ладанник и тонкая нить дыма',
    'c4.p': 'Сьерра-Бланка на закате. Сухое дерево, тёплая смола ладанника и далёкий дым камина. Держится до следующего утра.',
    'mix.k': 'Лаборатория', 'mix.t': 'Соберите свой аромат', 'mix.legend': 'Ноты',
    'mix.p': 'Двигайте ноты — цвет флакона, облако частиц и название меняются вместе с вами.',
    'n.citrus': 'Цитрус', 'n.flor': 'Цветы', 'n.wood': 'Дерево', 'n.sea': 'Море',
    'mix.cta': 'Забронировать пробник 2 мл', 'mix.done': 'Пробник забронирован', 'mix.note': 'Это демонстрация: заказ никуда не отправляется.',
    'mix.toast': 'Пробник «{name}» забронирован. Ждём вас в мастерской.',
    'mix.desc': 'Начало — {a}. Сердце — {b}. Шлейф — {c}.',
    'ph.citrus': 'бергамот и лимонная цедра', 'ph.flor': 'только что раскрывшиеся цветы апельсина', 'ph.wood': 'кедр и ладанник', 'ph.sea': 'морская соль и мокрый камень',
    'coll.t': 'Коллекция', 'coll.p': 'Шесть экстрактов по 50 мл в цельном стекле. Крышки из латуни, алебастра, оникса и дымчатого стекла.',
    'coll.add': 'Добавить', 'coll.added': 'Добавлено', 'coll.toast': '«{name}» — в вашей корзине.',
    'at.k': 'Мастерская', 'at.t': 'Сорок квадратных метров в старом городе',
    'at.p': 'Нас трое: два парфюмера и стеклодув. Мы делаем 300 флаконов в месяц и нумеруем каждый вручную.',
    'at.f1': 'флаконов в месяц', 'at.f2': 'недель покоя', 'at.f3': 'в погребе',
    'at.s1t': 'Сбор на рассвете', 'at.s1p': 'Цветы и листья — до семи утра, пока эфирное масло самое насыщенное.',
    'at.s2t': 'Шесть недель покоя', 'at.s2p': 'Экстракт созревает в янтарном стекле, в темноте, при 16 °C.',
    'at.s3t': 'Розлив вручную', 'at.s3p': 'На каждом флаконе — номер партии и подпись того, кто его наполнил.',
    'f.tag': 'Авторские ароматы, сделанные в Марбелье.', 'f.visit': 'Приходите', 'f.addr': 'Старый город, Марбелья', 'f.hours': 'Вторник — суббота, 10:00–14:00 и 17:00–20:30',
    'f.write': 'Напишите нам',
    'f.concept': 'Концепт для портфолио. ALBA — вымышленный бренд: ароматы, цены и мастерская не существуют.',
    'f.tech': '3D-сцена: three.js (MIT). Шрифты: Forum и Geologica.',
    'nav.aria': 'Разделы', 'lang.aria': 'Язык', 'doc.title': 'ALBA — Парфюмерный дом, Марбелья',
    'doc.desc': 'ALBA — авторский парфюмерный дом в Марбелье: стеклянный флакон в 3D, ноты цветов апельсина, моря и кедра, соберите собственный аромат. Концептуальный проект.',
  },
  uk: {
    'nav.notes': 'Ноти', 'nav.compose': 'Склад', 'nav.coll': 'Колекція', 'nav.atelier': 'Майстерня', bag: 'Пробники',
    'hero.sub': 'Парфумерний дім із Марбельї. Аромати, народжені на світанку.',
    'hero.drag': 'Потягніть, щоб повернути флакон', 'hero.dragT': 'Проведіть убік, щоб повернути флакон', 'hero.cta': 'Відкрити ноти',
    'hero.hint': 'Поверніть флакон', 'picks.icon': 'Найулюбленіші', 'picks.note': 'З цією нотою', 'pick.add': 'Додати', 'pick.added': 'Додано',
    'buy.t': 'Колекція', 'buy.from': 'від {p} €', 'mix.match': 'Схоже на {name} — {price} €', 'mix.matchAdd': 'Додати',
    'dot.0': 'Початок', 'dot.1': 'Флакон', 'dot.2': 'Квіти апельсина', 'dot.3': 'Море', 'dot.4': 'Дерево', 'dot.5': 'Склад', 'dot.6': 'Колекція', 'dot.7': 'Майстерня', 'dots': 'Розділи сторінки',
    'c1.k': 'Флакон', 'c1.t': 'Дванадцять міліметрів скла й бурштин усередині',
    'c1.p': 'Кожен флакон ми вирізаємо з цільного скла й наповнюємо вручну. Він важкий, як морська галька, і тримає світло шостої ранку.',
    'c1.m1': 'Скло', 'c1.m2': 'Вага', 'c1.m3': 'Об’єм',
    'c2.k': 'Верхня нота', 'c2.t': 'Квіти апельсина зі старого міста',
    'c2.p': 'У квітні апельсинові дерева на площі Наранхос розквітають одночасно. Ми збираємо квіти до сходу сонця, поки вони ще пахнуть ніччю.',
    'c3.k': 'Нота серця', 'c3.t': 'Сіль, піна й мокрий камінь',
    'c3.p': 'Середземне море о сьомій ранку: тихе, прохолодне, мінеральне. Солоний акорд лишається на шкірі, як після купання.',
    'c4.k': 'Базова нота', 'c4.t': 'Кедр, ладанник і тонка нитка диму',
    'c4.p': 'Сьєрра-Бланка на заході сонця. Суха деревина, тепла смола ладанника й далекий дим каміна. Тримається до наступного ранку.',
    'mix.k': 'Лабораторія', 'mix.t': 'Створіть свій аромат', 'mix.legend': 'Ноти',
    'mix.p': 'Рухайте ноти — колір флакона, хмара часток і назва змінюються разом із вами.',
    'n.citrus': 'Цитрус', 'n.flor': 'Квіти', 'n.wood': 'Дерево', 'n.sea': 'Море',
    'mix.cta': 'Забронювати пробник 2 мл', 'mix.done': 'Пробник заброньовано', 'mix.note': 'Це демонстрація: замовлення нікуди не надсилається.',
    'mix.toast': 'Пробник «{name}» заброньовано. Чекаємо на вас у майстерні.',
    'mix.desc': 'Початок — {a}. Серце — {b}. Шлейф — {c}.',
    'ph.citrus': 'бергамот і лимонна цедра', 'ph.flor': 'щойно розкриті квіти апельсина', 'ph.wood': 'кедр і ладанник', 'ph.sea': 'морська сіль і мокрий камінь',
    'coll.t': 'Колекція', 'coll.p': 'Шість екстрактів по 50 мл у цільному склі. Кришки з латуні, алебастру, оніксу й димчастого скла.',
    'coll.add': 'Додати', 'coll.added': 'Додано', 'coll.toast': '«{name}» — у вашому кошику.',
    'at.k': 'Майстерня', 'at.t': 'Сорок квадратних метрів у старому місті',
    'at.p': 'Нас троє: двоє парфумерів і склодув. Ми робимо 300 флаконів на місяць і нумеруємо кожен вручну.',
    'at.f1': 'флаконів на місяць', 'at.f2': 'тижнів спокою', 'at.f3': 'у погребі',
    'at.s1t': 'Збір на світанку', 'at.s1p': 'Квіти й листя — до сьомої ранку, поки ефірна олія найконцентрованіша.',
    'at.s2t': 'Шість тижнів спокою', 'at.s2p': 'Екстракт дозріває в бурштиновому склі, в темряві, за 16 °C.',
    'at.s3t': 'Розлив уручну', 'at.s3p': 'На кожному флаконі — номер партії та підпис того, хто його наповнив.',
    'f.tag': 'Авторські аромати, створені в Марбельї.', 'f.visit': 'Завітайте', 'f.addr': 'Старе місто, Марбелья', 'f.hours': 'Вівторок — субота, 10:00–14:00 і 17:00–20:30',
    'f.write': 'Напишіть нам',
    'f.concept': 'Концепт для портфоліо. ALBA — вигаданий бренд: аромати, ціни й майстерня не існують.',
    'f.tech': '3D-сцена: three.js (MIT). Шрифти: Forum і Geologica.',
    'nav.aria': 'Розділи', 'lang.aria': 'Мова', 'doc.title': 'ALBA — Парфумерний дім, Марбелья',
    'doc.desc': 'ALBA — авторський парфумерний дім у Марбельї: скляний флакон у 3D, ноти квітів апельсина, моря й кедра, створіть власну композицію. Концептуальний проєкт.',
  },
  en: {
    'nav.notes': 'Notes', 'nav.compose': 'Compose', 'nav.coll': 'Collection', 'nav.atelier': 'Atelier', bag: 'Samples',
    'hero.sub': 'A perfume house from Marbella. Made at first light.',
    'hero.drag': 'Drag to turn the bottle', 'hero.dragT': 'Swipe sideways to turn the bottle', 'hero.cta': 'Discover the notes',
    'hero.hint': 'Turn the bottle', 'picks.icon': 'Most loved', 'picks.note': 'With this note', 'pick.add': 'Add', 'pick.added': 'Added',
    'buy.t': 'Collection', 'buy.from': 'from {p} €', 'mix.match': 'Close to {name} — {price} €', 'mix.matchAdd': 'Add',
    'dot.0': 'Start', 'dot.1': 'The bottle', 'dot.2': 'Orange blossom', 'dot.3': 'Sea', 'dot.4': 'Wood', 'dot.5': 'Compose', 'dot.6': 'Collection', 'dot.7': 'Atelier', 'dots': 'Page sections',
    'c1.k': 'The bottle', 'c1.t': 'Twelve millimetres of glass, amber within',
    'c1.p': 'Each bottle is cut from solid glass and filled by hand. It weighs like a beach pebble and holds the light of six in the morning.',
    'c1.m1': 'Glass', 'c1.m2': 'Weight', 'c1.m3': 'Volume',
    'c2.k': 'Top note', 'c2.t': 'Orange blossom from the old town',
    'c2.p': 'In April the orange trees of Plaza de los Naranjos bloom all at once. We pick the flowers before sunrise, while they still smell of night.',
    'c3.k': 'Heart note', 'c3.t': 'Salt, foam and wet stone',
    'c3.p': 'The Mediterranean at seven: still, cool, mineral. A saline accord that stays on the skin like the hour after a swim.',
    'c4.k': 'Base note', 'c4.t': 'Cedar, rockrose and a thread of smoke',
    'c4.p': 'Sierra Blanca at dusk. Dry wood, warm rockrose resin and the far smoke of a chimney. It lasts until the next morning.',
    'mix.k': 'Laboratory', 'mix.t': 'Compose your scent', 'mix.legend': 'Notes',
    'mix.p': 'Move the notes: the colour of the bottle, the particle cloud and the name change with you.',
    'n.citrus': 'Citrus', 'n.flor': 'Flower', 'n.wood': 'Wood', 'n.sea': 'Sea',
    'mix.cta': 'Reserve a 2 ml sample', 'mix.done': 'Sample reserved', 'mix.note': 'Demo only: no order is sent.',
    'mix.toast': 'Sample of {name} reserved. See you at the atelier.',
    'mix.desc': 'Opens with {a}, settles into {b}, lingers as {c}.',
    'ph.citrus': 'bergamot and lemon peel', 'ph.flor': 'fresh orange blossom', 'ph.wood': 'cedar and rockrose', 'ph.sea': 'sea salt and wet stone',
    'coll.t': 'The collection', 'coll.p': 'Six 50 ml extraits in solid glass. Caps in brass, alabaster, onyx and smoked glass.',
    'coll.add': 'Add', 'coll.added': 'Added', 'coll.toast': '{name} is in your bag.',
    'at.k': 'The atelier', 'at.t': 'Forty square metres in the old town',
    'at.p': 'Two perfumers and a glassblower. We make 300 bottles a month and number each one by hand.',
    'at.f1': 'bottles a month', 'at.f2': 'weeks of rest', 'at.f3': 'in the cellar',
    'at.s1t': 'Picked at dawn', 'at.s1p': 'Flowers and leaves before seven, when the essential oil is richest.',
    'at.s2t': 'Six weeks of rest', 'at.s2p': 'The extract matures in amber glass, in the dark, at 16 °C.',
    'at.s3t': 'Filled by hand', 'at.s3p': 'Every bottle carries its batch number and the signature of the person who filled it.',
    'f.tag': 'Perfumes made by hand in Marbella.', 'f.visit': 'Visit us', 'f.addr': 'Old Town, Marbella', 'f.hours': 'Tuesday to Saturday, 10:00–14:00 and 17:00–20:30',
    'f.write': 'Write to us',
    'f.concept': 'Portfolio concept. ALBA is a fictional brand: the perfumes, prices and atelier do not exist.',
    'f.tech': '3D scene: three.js (MIT). Typefaces: Forum and Geologica.',
    'nav.aria': 'Sections', 'lang.aria': 'Language', 'doc.title': 'ALBA — Perfume house, Marbella',
    'doc.desc': 'ALBA, an independent perfume house in Marbella: a 3D glass bottle, notes of orange blossom, sea and cedar, compose your own scent. Concept project.',
  },
};

// коллекция (названия — на испанском во всех языках, как у бренда)
const PERFUMES = [
  { id: 'alba', name: 'Alba 06:42', liq: '#E7B54C', price: 165, cap: 'brass', tags: ['icon', 'azahar', 'citrus'], mix: [0.45, 0.4, 0.1, 0.05],
    notes: { es: 'Bergamota, azahar, almizcle blanco', ru: 'Бергамот, цветы апельсина, белый мускус', uk: 'Бергамот, квіти апельсина, білий мускус', en: 'Bergamot, orange blossom, white musk' },
    desc: { es: 'La primera luz sobre el paseo marítimo.', ru: 'Первый свет над набережной.', uk: 'Перше світло над набережною.', en: 'First light over the seafront.' } },
  { id: 'abril', name: 'Azahar de Abril', liq: '#F2CF7E', price: 155, cap: 'alabaster', tags: ['azahar', 'flor'], mix: [0.25, 0.65, 0.05, 0.05],
    notes: { es: 'Azahar, neroli, miel de romero', ru: 'Цветы апельсина, нероли, розмариновый мёд', uk: 'Квіти апельсина, нероллі, розмариновий мед', en: 'Orange blossom, neroli, rosemary honey' },
    desc: { es: 'La plaza de los Naranjos una mañana de abril.', ru: 'Площадь Наранхос апрельским утром.', uk: 'Площа Наранхос квітневого ранку.', en: 'Plaza de los Naranjos on an April morning.' } },
  { id: 'marea', name: 'Marea Baja', liq: '#7DB8B0', price: 165, cap: 'alabaster', tags: ['sea', 'flor'], mix: [0.1, 0.15, 0.1, 0.65],
    notes: { es: 'Sal marina, algas, iris', ru: 'Морская соль, водоросли, ирис', uk: 'Морська сіль, водорості, ірис', en: 'Sea salt, seaweed, iris' },
    desc: { es: 'La orilla cuando el agua se retira.', ru: 'Берег, когда вода отступает.', uk: 'Берег, коли вода відступає.', en: 'The shore as the water pulls back.' } },
  { id: 'piedra', name: 'Piedra Mojada', liq: '#A9CDBF', price: 170, cap: 'smoke', tags: ['sea', 'citrus', 'wood'], mix: [0.35, 0.05, 0.2, 0.4],
    notes: { es: 'Sal, limón verde, vetiver', ru: 'Соль, зелёный лимон, ветивер', uk: 'Сіль, зелений лимон, ветивер', en: 'Salt, green lemon, vetiver' },
    desc: { es: 'Las rocas de la orilla después de la ola.', ru: 'Камни у берега после волны.', uk: 'Каміння біля берега після хвилі.', en: 'Shore rocks after the wave.' } },
  { id: 'cedro', name: 'Cedro Negro', liq: '#6E3414', price: 185, cap: 'onyx', tags: ['icon', 'wood', 'smoke'], mix: [0.05, 0.05, 0.8, 0.1],
    notes: { es: 'Cedro, jara, humo de abedul', ru: 'Кедр, ладанник, берёзовый дым', uk: 'Кедр, ладанник, березовий дим', en: 'Cedar, rockrose, birch smoke' },
    desc: { es: 'Una hoguera apagada en la sierra.', ru: 'Погасший костёр в горах.', uk: 'Загасле вогнище в горах.', en: 'A burnt-out fire in the hills.' } },
  { id: 'jara', name: 'Jara', liq: '#A5481E', price: 175, cap: 'smoke', tags: ['wood', 'amber'], mix: [0.15, 0.25, 0.55, 0.05],
    notes: { es: 'Láudano, ámbar, higuera', ru: 'Лабданум, амбра, инжир', uk: 'Лабданум, амбра, інжир', en: 'Labdanum, amber, fig leaf' },
    desc: { es: 'Resina caliente en el camino de Istán.', ru: 'Горячая смола на дороге в Истан.', uk: 'Гаряча смола на дорозі до Істан.', en: 'Warm resin on the road to Istán.' } },
];
PERFUMES.forEach(p => { p.label = ['ALBA', 'EXTRAIT DE PARFUM', p.id === 'alba' ? '06:42' : p.name.toUpperCase(), 'MARBELLA — 50 ML']; });
const MIN_PRICE = Math.min(...PERFUMES.map(p => p.price));


let lang = (() => {
  try { const s = localStorage.getItem('alba.lang'); if (s && T[s]) return s; } catch (e) {}
  const n = (navigator.language || 'es').slice(0, 2).toLowerCase();
  return T[n] ? n : (n === 'be' || n === 'kk' ? 'ru' : 'en');
})();
const t = (k) => (T[lang] && T[lang][k]) ?? T.es[k] ?? k;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// разбивка заголовков на слова для раскрытия из-под маски
function split(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
}

const COARSE = matchMedia('(pointer: coarse)').matches;
function applyLang() {
  doc.lang = lang;
  document.title = t('doc.title');
  const md = $('meta[name="description"]'); if (md) md.setAttribute('content', t('doc.desc'));
  const nv = $('.nav'); if (nv) nv.setAttribute('aria-label', t('nav.aria'));
  const lg = $('.lang'); if (lg) lg.setAttribute('aria-label', t('lang.aria'));
  $all('[data-i]').forEach(el => {
    let key = el.dataset.i;
    if (key === 'hero.drag' && COARSE) key = 'hero.dragT';
    el.textContent = t(key);
    if (el.classList.contains('split')) split(el);
  });
  $all('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  renderCards();
  renderPicks();
  renderDots();
  renderBuybar();
  updateScent(true);
}
$all('.lang button').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang; try { localStorage.setItem('alba.lang', lang); } catch (e) {}
  applyLang();
}));

// ---------------- появление при прокрутке (один раз) ----------------
const io = new IntersectionObserver((ents) => {
  ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
function observeReveals() {
  $all('[data-reveal]').forEach(el => {
    if (RM) el.classList.add('in');
    else if (el.closest('.hero')) setTimeout(() => el.classList.add('in'), 1250); // первый экран — сразу после заставки
    else io.observe(el);
  });
}

// ---------------- шапка ----------------
const bar = $('#top-bar');
let bagN = 0;
try { bagN = parseInt(sessionStorage.getItem('alba.bag') || '0', 10) || 0; } catch (e) {}
$('#bag-n').textContent = bagN;
function addToBag() {
  bagN++; $('#bag-n').textContent = bagN;
  try { sessionStorage.setItem('alba.bag', String(bagN)); } catch (e) {}
  const b = $('.bag'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  if (typeof updateBuybar === 'function') updateBuybar();
}
let toastT = 0;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200);
}

// ---------------- «Состав» ----------------
const NOTE_KEYS = ['citrus', 'flor', 'wood', 'sea'];
const NOUN = { citrus: 'Luz', flor: 'Azahar', wood: 'Cedro', sea: 'Marea' };
const inputs = [0, 1, 2, 3].map(i => $('#n' + i));
let scene = null;
function weights() {
  const v = inputs.map(i => +i.value);
  const s = v.reduce((a, b) => a + b, 0);
  return s > 0 ? v.map(x => x / s) : [0.25, 0.25, 0.25, 0.25];
}
// название = главная нота + «час дня» по смеси: дерево сдвигает к вечеру, цитрус — к рассвету
function scentName(w) {
  const order = w.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
  const min = Math.round(330 + w[2] * 760 + w[3] * 170 + w[1] * 120 - w[0] * 80);
  const hh = String(Math.floor(min / 60) % 24).padStart(2, '0'), mm = String(min % 60).padStart(2, '0');
  return { name: `${NOUN[NOTE_KEYS[order[0][1]]]} ${hh}:${mm}`, order: order.map(o => NOTE_KEYS[o[1]]) };
}
let nameTimer = 0, lastName = '';
function updateScent(instant) {
  const w = weights();
  inputs.forEach((inp, i) => {
    inp.parentElement.style.setProperty('--p', inp.value + '%');
    $('#o' + i).textContent = Math.round(w[i] * 100) + '%';
  });
  const { name, order } = scentName(w);
  const desc = fill(t('mix.desc'), { a: t('ph.' + order[0]), b: t('ph.' + order[1]), c: t('ph.' + order[2]) });
  $('#scent-desc').textContent = desc;
  const nm = $('#scent-name');
  if (name !== lastName) {
    lastName = name;
    if (instant || RM) nm.textContent = name;
    else {
      clearTimeout(nameTimer); nm.classList.add('swap');
      nameTimer = setTimeout(() => { nm.textContent = name; nm.classList.remove('swap'); }, 180);
    }
  }
  // похоже на аромат из коллекции? — предлагаем купить
  let best = null, bd = 9;
  PERFUMES.forEach(p => { const d = p.mix.reduce((a, v, i) => a + Math.abs(v - w[i]), 0); if (d < bd) { bd = d; best = p; } });
  const m = $('#match');
  if (best && bd < 0.42) {
    m.hidden = false; m.dataset.id = best.id;
    m.querySelector('.m-t').textContent = fill(t('mix.match'), { name: best.name, price: best.price });
    const mb = m.querySelector('button'); if (!mb.classList.contains('done')) mb.textContent = t('mix.matchAdd');
  } else m.hidden = true;
  // цвет жидкости в запасной картинке (без WebGL)
  const liq = mixHex(w);
  doc.style.setProperty('--liq', liq);
  if (scene) scene.setMix(w);
}
const LIQ = ['#F2B21E', '#E9A2A6', '#8A3608', '#3FA79C'];
function mixHex(w) {
  const c = [0, 0, 0];
  LIQ.forEach((h, i) => { for (let k = 0; k < 3; k++) c[k] += parseInt(h.slice(1 + k * 2, 3 + k * 2), 16) * w[i]; });
  return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}
inputs.forEach(inp => inp.addEventListener('input', () => updateScent(false)));
const reserveBtn = $('#reserve');
let resT = 0;
reserveBtn.addEventListener('click', () => {
  if (reserveBtn.classList.contains('done')) return;
  reserveBtn.classList.add('done');
  const seal = $('#seal'); seal.classList.remove('on'); void seal.getBoundingClientRect(); seal.classList.add('on');
  addToBag(); toast(fill(t('mix.toast'), { name: lastName }));
  if (scene) scene.burst();
  clearTimeout(resT); resT = setTimeout(() => { reserveBtn.classList.remove('done'); seal.classList.remove('on'); }, 4200);
});

// ---------------- коллекция ----------------
let snaps = null;
function renderCards() {
  const box = $('#cards');
  box.innerHTML = PERFUMES.map((p, i) => `
    <article class="card" data-id="${p.id}">
      <div class="ph">${snaps && snaps[i] ? `<img src="${snaps[i]}" alt="${esc(p.name)}" width="600" height="750">`
        : `<svg viewBox="0 0 200 300" style="--liq:${p.liq}" role="img" aria-label="${esc(p.name)}"><use href="#bottle"/></svg>`}<span class="glare"></span></div>
      <div class="info">
        <h3>${esc(p.name)}</h3>
        <p class="nt">${esc(p.notes[lang])}</p>
        <p class="ds">${esc(p.desc[lang])}</p>
        <div class="buy"><span class="price">${p.price} €</span><button type="button" class="btn ghost add magnet" data-i2="add">${esc(t('coll.add'))}</button></div>
      </div>
    </article>`).join('');
  $all('.card', box).forEach((card, i) => {
    $('.add', card).addEventListener('click', (e) => buy(PERFUMES[i], e.currentTarget, 'coll'));
    if (FINE && !RM) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.classList.add('tilting');
        card.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    }
  });
  bindMagnets(box);
}

// ---------------- курсор и магнитные кнопки (только мышь) ----------------
function bindMagnets(root = document) {
  if (!FINE || RM) return;
  $all('.magnet', root).forEach(el => {
    if (el.dataset.mg) return; el.dataset.mg = '1';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22, dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
      el.style.setProperty('--mx', dx.toFixed(1) + 'px'); el.style.setProperty('--my', dy.toFixed(1) + 'px');
      if (!el.classList.contains('btn')) el.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); el.style.transform = ''; });
  });
}
function initCursor() { // спокойная точка-спутник (только мышь); над флаконом — обычная «рука»
  if (!FINE || RM) return;
  const cur = $('.cursor'), dot = $('.cursor-dot');
  let x = -100, y = -100, dx = -100, dy = -100;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    const tg = e.target;
    cur.classList.toggle('is-link', !!(tg.closest && tg.closest('a,button,input,label')));
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.add('is-hidden'));
  document.addEventListener('pointerenter', () => cur.classList.remove('is-hidden'));
  (function loop() {
    dx += (x - dx) * 0.35; dy += (y - dy) * 0.35;
    dot.style.transform = `translate3d(${dx}px,${dy}px,0)`;
    requestAnimationFrame(loop);
  })();
}

// ---------------- прокрутка → параметр сцены s ----------------
let anchors = [];
const narrowLayout = () => innerWidth / innerHeight < 0.85; // как в scene.js
function measure() {
  const vh = innerHeight;
  anchors = $all('[data-k]').map(el => {
    const r = el.getBoundingClientRect(); const top = r.top + scrollY;
    const k = +el.dataset.k;
    let a;
    if (k === 0) a = 0;
    else if (el.classList.contains('chapter')) a = narrowLayout() ? top + vh * 0.26 : top + r.height * 0.5 - vh * 0.5 + vh * 0.12;
    else if (el.id === 'compose') a = narrowLayout() ? top : top + r.height * 0.5 - vh * 0.5;
    else a = top - vh * 0.1;
    return { k, a };
  }).sort((p, q) => p.k - q.k);
}
function scrollS() {
  const y = scrollY;
  if (!anchors.length) return 0;
  if (y <= anchors[0].a) return 0;
  for (let i = 0; i < anchors.length - 1; i++) {
    const A = anchors[i], B = anchors[i + 1];
    if (y < B.a) return A.k + (y - A.a) / Math.max(1, B.a - A.a) * (B.k - A.k);
  }
  return anchors[anchors.length - 1].k;
}
function onScroll() {
  bar.classList.toggle('is-solid', scrollY > 40);
  if (scene) scene.setScroll(scrollS());
  updateDots();
  updateBuybar();
}

// ---------------- навигатор справа: точка на каждый раздел ----------------
const DOT_SECTIONS = ['#top', '#notas', '#flor', '#mar', '#madera', '#compose', '#coleccion', '#taller'];
function dotTarget(i) {
  const el = $(DOT_SECTIONS[i]); if (!el) return 0;
  const k = el.dataset.k !== undefined ? +el.dataset.k : -1;
  const a = anchors.find(x => x.k === k);
  if (a && k <= 5) return Math.max(0, a.a);
  return el.getBoundingClientRect().top + scrollY - 70;
}
function renderDots() {
  const nav = $('#dots'); nav.setAttribute('aria-label', t('dots'));
  nav.querySelector('ol').innerHTML = DOT_SECTIONS.map((sel, i) =>
    `<li><button type="button" data-dot="${i}" aria-label="${esc(t('dot.' + i))}"><span class="dl">${esc(t('dot.' + i))}</span></button></li>`).join('');
  $all('[data-dot]', nav).forEach(b => b.addEventListener('click', () => {
    measure();
    scrollTo({ top: dotTarget(+b.dataset.dot), behavior: RM ? 'auto' : 'smooth' });
  }));
  updateDots();
}
let activeDot = -1;
function updateDots() {
  const nav = $('#dots'); if (!nav) return;
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  nav.style.setProperty('--prog', Math.min(1, scrollY / max).toFixed(4));
  const mid = scrollY + innerHeight * 0.5;
  let a = 0;
  DOT_SECTIONS.forEach((sel, i) => { const el = $(sel); if (el && el.getBoundingClientRect().top + scrollY <= mid) a = i; });
  if (a !== activeDot) {
    activeDot = a;
    $all('[data-dot]', nav).forEach(b => { const on = +b.dataset.dot === a; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  nav.classList.toggle('light', $('#taller').getBoundingClientRect().top < innerHeight * 0.5 && $('#taller').getBoundingClientRect().bottom > innerHeight * 0.5);
}

// ---------------- постоянная кнопка покупки ----------------
function renderBuybar() {
  const b = $('#buybar');
  b.querySelector('.bb-t').textContent = t('buy.t');
  b.querySelector('.bb-p').textContent = fill(t('buy.from'), { p: MIN_PRICE });
  updateBuybar();
}
function updateBuybar() {
  const b = $('#buybar'); if (!b) return;
  const coll = $('#coleccion').getBoundingClientRect();
  // на телефоне не закрываем ароматы в главе — купить можно прямо там
  const picksOnScreen = narrowLayout() && $all('.picks').some(el => { const r = el.getBoundingClientRect(); return r.bottom > innerHeight * 0.55 && r.top < innerHeight; });
  const mix = $('#mixer').getBoundingClientRect();
  const mixerOnScreen = narrowLayout() && mix.top < innerHeight && mix.bottom > 0;
  const show = scrollY > innerHeight * 0.6 && !picksOnScreen && !mixerOnScreen && !(coll.top < innerHeight * 0.85 && coll.bottom > innerHeight * 0.3);
  b.classList.toggle('on', show);
  b.querySelector('.bb-n').textContent = bagN;
  b.classList.toggle('has', bagN > 0);
}

// ---------------- покупка прямо в главах-нотах ----------------
function thumb(p) {
  const i = PERFUMES.indexOf(p);
  return snaps && snaps[i] ? `<img src="${snaps[i]}" alt="" width="60" height="75">`
    : `<svg viewBox="0 0 200 300" style="--liq:${p.liq}" aria-hidden="true"><use href="#bottle"/></svg>`;
}
function renderPicks() {
  $all('.picks').forEach(box => {
    const tags = box.dataset.tags.split(',');
    const list = PERFUMES.filter(p => p.tags.some(tg => tags.includes(tg)));
    box.innerHTML = `<p class="picks-k">${esc(t(tags.includes('icon') ? 'picks.icon' : 'picks.note'))}</p><div class="picks-row">` + list.map(p => `
      <div class="pick" data-id="${p.id}">
        <span class="pick-ph">${thumb(p)}</span>
        <span class="pick-tx"><b>${esc(p.name)}</b><span>${p.price} €</span></span>
        <button type="button" class="pick-add">${esc(t('pick.add'))}</button>
      </div>`).join('') + '</div>';
    $all('.pick-add', box).forEach(btn => btn.addEventListener('click', () => {
      const p = PERFUMES.find(x => x.id === btn.closest('.pick').dataset.id);
      buy(p, btn, 'pick');
    }));
  });
}
function buy(p, btn, kind) {
  addToBag();
  toast(fill(t('coll.toast'), { name: p.name }));
  if (scene) scene.burst();
  if (btn) {
    btn.classList.add('done'); btn.textContent = t(kind === 'pick' ? 'pick.added' : kind === 'match' ? 'pick.added' : 'coll.added');
    setTimeout(() => { btn.classList.remove('done'); btn.textContent = t(kind === 'pick' ? 'pick.add' : kind === 'match' ? 'mix.matchAdd' : 'coll.add'); }, 2000);
  }
  updateBuybar();
}

// ---------------- 3D ----------------
function quality() {
  const q = new URLSearchParams(location.search).get('q');
  const mobile = COARSE || /iPhone|iPad|Android/i.test(navigator.userAgent) || innerWidth < 760;
  // Safari на iPhone занижает hardwareConcurrency, поэтому для телефонов «слабым» считаем только явно слабое
  const hc = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
  const low = mobile ? (hc <= 2 || mem <= 2) : (hc <= 4 || mem <= 4);
  let count = mobile ? (low ? 18000 : 30000) : (low ? 60000 : 120000);
  if (q === 'low') count = 20000; if (q === 'high') count = 120000;
  return { count, dpr: mobile ? 1.5 : 2, mobile, adaptive: !q, reduced: RM };
}

async function initGL() {
  if (!HAS_GL) return;
  let mod;
  try { mod = await import('./scene.js?v=6'); }
  catch (e) { fallback(); return; }
  try { scene = mod.createScene($('#gl'), quality()); }
  catch (e) { fallback(); return; }
  window.__alba = scene; // для автотестов
  window.__albaGo = (k) => { measure(); const a = anchors.find(x => x.k === k); if (a) scrollTo(0, a.a); };
  updateScent(true);
  measure(); onScroll();
  scene.start();
  if (RM) scene.playIntro(); else setTimeout(() => scene.playIntro(), 950);

  // показывать сцену, только пока виден её участок страницы
  const zone = $('.gl-zone');
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !document.hidden) scene.start(); else scene.stop(); }, { threshold: 0 }).observe(zone);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) scene.stop();
    else if (zone.getBoundingClientRect().bottom > 0) scene.start();
  });

  // указатель: отталкивание частиц (мышь и палец) + параллакс
  // указатель: «след катера» в частицах (мышь и палец) + лёгкий параллакс
  const setP = (cx, cy) => scene.setPointer(cx / innerWidth * 2 - 1, -(cy / innerHeight * 2 - 1));
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') setP(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener('pointerleave', () => scene.release());
  addEventListener('touchstart', (e) => { scene.release(); const p = e.touches[0]; if (p) setP(p.clientX, p.clientY); }, { passive: true });
  addEventListener('touchmove', (e) => { const p = e.touches[0]; if (p) setP(p.clientX, p.clientY); }, { passive: true });
  addEventListener('touchend', () => scene.release(), { passive: true });

  // вращение флакона: горизонтальное перетаскивание в первом экране (вертикаль остаётся прокрутке)
  const hero = $('.hero');
  let sx = 0, sy = 0, lx = 0, lt = 0, mode = 0, pid = null;
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a,button')) return;
    pid = e.pointerId; sx = lx = e.clientX; sy = e.clientY; lt = performance.now(); mode = 0;
  });
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (mode === 0 && Math.hypot(dx, dy) > 6) {
      mode = Math.abs(dx) > Math.abs(dy) * 1.1 ? 1 : 2;
      if (mode === 1) { scene.dragStart(); hero.classList.add('dragging'); hideHint(); try { hero.setPointerCapture(pid); } catch (er) {} }
    }
    if (mode === 1) { const now = performance.now(); scene.dragBy(e.clientX - lx, (now - lt) / 1000); lx = e.clientX; lt = now; }
  });
  const end = (e) => { if (e.pointerId !== pid) return; if (mode === 1) { scene.dragEnd(); hero.classList.remove('dragging'); } pid = null; mode = 0; };
  hero.addEventListener('pointerup', end); hero.addEventListener('pointercancel', end);

  // снимки флакона для карточек — после заставки, в свободное время
  const takeSnaps = () => {
    try {
      const w = COARSE ? 480 : 600;
      snaps = scene.snapshots(PERFUMES.map(p => ({ liq: p.liq, cap: p.cap, label: p.label })), w, Math.round(w * 1.25));
      renderCards(); renderPicks();
    } catch (e) { /* остаются SVG-флаконы */ }
  };
  const fontsOk = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  setTimeout(() => fontsOk.then(() => ('requestIdleCallback' in window ? requestIdleCallback(takeSnaps, { timeout: 1500 }) : takeSnaps())), RM ? 200 : 1900);
}
function fallback() {
  doc.classList.remove('gl'); doc.classList.add('no-gl'); scene = null;
}

// ---------------- запуск ----------------
function hideHint() {
  const h = $('#rot-hint'); if (h) h.classList.add('gone');
  try { localStorage.setItem('alba.rotated', '1'); } catch (e) {}
}
(() => { let seen = false; try { seen = localStorage.getItem('alba.rotated') === '1'; } catch (e) {}
  if (seen || !HAS_GL) $('#rot-hint').classList.add('gone'); })();
$('#match button').addEventListener('click', (e) => buy(PERFUMES.find(p => p.id === $('#match').dataset.id), e.currentTarget, 'match'));
applyLang();
observeReveals();
bindMagnets();
initCursor();
addEventListener('scroll', onScroll, { passive: true });
let rzT = 0;
addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { measure(); if (scene) { scene.resize(); onScroll(); } }, 120); });
addEventListener('load', () => { measure(); onScroll(); });
if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
setTimeout(() => $('.intro-screen') && $('.intro-screen').remove(), 1800);
initGL();
