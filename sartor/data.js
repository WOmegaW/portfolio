/* Sartor & Vell — контент (концепт, компания вымышлена). Меняется владельцем; тексты на 4 языках. */
window.SARTOR_DATA = {
  /* scene.js (WebGL) подключается app.js только если true и нет ?nogl */
  scene: false,
  /* Кадры-фолбэк (?nogl, нет WebGL): img/<name>-800.webp / -1600.webp — готовит агент фото */
  chapters: [
    { id: 'silhouette', img: 'ch0-silhouette', n: '00', stat: ['44 h', {
        es: 'de oficio por traje', ru: 'ручной работы на костюм', en: 'of craft per suit', uk: 'ручної роботи на костюм' }],
      es: { k: 'Silueta', h: 'Todo traje empieza en silencio', p: 'Una figura, una luz y cuarenta y cuatro horas de oficio por delante. Desliza y mira cómo se viste un hombre, pieza a pieza.' },
      ru: { k: 'Силуэт', h: 'Каждый костюм начинается с тишины', p: 'Одна фигура, один луч света и сорок четыре часа мастерства впереди. Листайте и смотрите, как одевают мужчину — деталь за деталью.' },
      en: { k: 'Silhouette', h: 'Every suit begins in silence', p: 'One figure, one light, forty-four hours of craft ahead. Scroll, and watch a man being dressed — piece by piece.' },
      uk: { k: 'Силует', h: 'Кожен костюм починається з тиші', p: 'Одна постать, один промінь світла й сорок чотири години майстерності попереду. Гортайте й дивіться, як одягають чоловіка — деталь за деталлю.' } },
    { id: 'shirt', img: 'ch1-shirt', n: '01', stat: ['18', {
        es: 'puntadas por pulgada', ru: 'стежков на дюйм', en: 'stitches per inch', uk: 'стібків на дюйм' }],
      es: { k: 'Camisa', h: 'Una camisa de algodón puro', p: 'Algodón egipcio de doble hilo, cortado a mano y cosido a dieciocho puntadas por pulgada. Botones de nácar y un cuello que mantiene su línea de la mañana a la medianoche. Es la capa que nadie ve y que todos notan.' },
      ru: { k: 'Рубашка', h: 'Рубашка из чистого хлопка', p: 'Двухниточный египетский хлопок, раскрой вручную и восемнадцать стежков на дюйм. Перламутровые пуговицы и воротник, который держит линию с утра до полуночи. Слой, которого никто не видит и который чувствуют все.' },
      en: { k: 'Shirt', h: 'A Shirt of Pure Cotton', p: 'Two-fold Egyptian cotton, cut by hand and sewn at eighteen stitches to the inch. Mother-of-pearl buttons and a collar that holds its line from morning to midnight. The layer nobody sees and everybody feels.' },
      uk: { k: 'Сорочка', h: 'Сорочка з чистої бавовни', p: 'Двониткова єгипетська бавовна, крій уручну й вісімнадцять стібків на дюйм. Перламутрові ґудзики та комір, що тримає лінію від ранку до опівночі. Шар, якого ніхто не бачить і який відчувають усі.' } },
    { id: 'waistcoat', img: 'ch2-waistcoat', n: '02', stat: ['6', {
        es: 'botones y una hebilla trasera', ru: 'пуговиц и пряжка на спинке', en: 'buttons and a back buckle', uk: 'ґудзиків і пряжка на спинці' }],
      es: { k: 'Chaleco', h: 'El chaleco, cortado al cuerpo', p: 'Espalda de seda, seis botones y una hebilla ajustable detrás. Marca la cintura, sostiene la línea de la camisa y fija en silencio las proporciones de todo lo que viene después.' },
      ru: { k: 'Жилет', h: 'Жилет, скроенный по фигуре', p: 'Шёлковая спинка, шесть пуговиц и регулируемая пряжка сзади. Он подчёркивает талию, держит линию рубашки и тихо задаёт пропорции всему, что будет надето поверх.' },
      en: { k: 'Waistcoat', h: 'The Waistcoat, Cut Close', p: 'Silk-backed, with six buttons and an adjustable buckle behind. It shapes the waist, holds the line of the shirt, and quietly sets the proportions of everything that follows.' },
      uk: { k: 'Жилет', h: 'Жилет, скроєний по фігурі', p: 'Шовкова спинка, шість ґудзиків і регульована пряжка ззаду. Він підкреслює талію, тримає лінію сорочки й тихо задає пропорції всьому, що вдягнуте поверх.' } },
    { id: 'jacket', img: 'ch3-jacket', n: '03', stat: ['62 h', {
        es: 'de costura a mano en la americana', ru: 'ручной работы в пиджаке', en: 'of hand-work in the jacket', uk: 'ручної роботи в піджаку' }],
      es: { k: 'Americana', h: 'Construida sobre entretela completa', p: 'Entretela de crin y lino, cosida a mano del cuello al bajo, nunca pegada. La americana respira, se amolda a tu hombro y, pasados diez años, te sienta mejor que el primer día.' },
      ru: { k: 'Пиджак', h: 'Построен на полной каркасной подкладке', p: 'Конский волос и лён, прошитые вручную от воротника до низа — никакого клея. Пиджак дышит, повторяет линию вашего плеча и через десять лет сидит лучше, чем в первый день.' },
      en: { k: 'Jacket', h: 'Built on Full Canvas', p: 'Horsehair and linen canvas, stitched by hand from collar to hem — never glued. The jacket breathes, moulds itself to your shoulder, and after ten years fits better than on the first day.' },
      uk: { k: 'Піджак', h: 'Збудований на повному каркасі', p: 'Кінський волос і льон, прошиті вручну від коміра до низу — жодного клею. Піджак дихає, повторює лінію вашого плеча й за десять років сидить краще, ніж першого дня.' } },
    { id: 'worn', img: 'ch4-worn', n: '04', stat: ['3', {
        es: 'pruebas antes de la entrega', ru: 'примерки до выдачи', en: 'fittings before delivery', uk: 'приміряння до видачі' }],
      es: { k: 'En la vida', h: 'Hecho para llevarse', p: 'Un traje no se hace para el maniquí ni para la fotografía. Se hace para el tren de las 7:40, la comida larga, el baile de una boda y el segundo aire de la medianoche. Se mueve cuando tú te mueves.' },
      ru: { k: 'В жизни', h: 'Сшит, чтобы его носили', p: 'Костюм шьют не для манекена и не для фотографии. Его шьют для поезда в 7:40, долгого обеда, свадебного танца и второго дыхания в полночь. Он двигается вместе с вами.' },
      en: { k: 'In life', h: 'Made to Be Worn', p: 'A suit is not made for the mannequin or the photograph. It is made for the 7:40 train, the long lunch, the wedding dance and the second wind at midnight. It moves when you do.' },
      uk: { k: 'У житті', h: 'Пошитий, щоб його носили', p: 'Костюм шиють не для манекена й не для фотографії. Його шиють для потяга о 7:40, довгого обіду, весільного танцю та другого подиху опівночі. Він рухається разом із вами.' } },
    { id: 'details', img: 'ch5-details', n: '05', stat: ['¼″', {
        es: 'de pulgada que lo decide todo', ru: 'дюйма решают всё', en: 'of an inch that decides it', uk: 'дюйма вирішують усе' }],
      es: { k: 'Detalles', h: 'El último cuarto de pulgada', p: 'Ojales hechos a mano con torzal de seda, un forro elegido por ti y tus iniciales cosidas por dentro. En ese último cuarto de pulgada un traje deja de ser bueno y empieza a ser tuyo.' },
      ru: { k: 'Детали', h: 'Последняя четверть дюйма', p: 'Петли, вручную обметанные шёлковой нитью, подкладка на ваш выбор и инициалы, вышитые внутри. В этой последней четверти дюйма костюм перестаёт быть хорошим и становится вашим.' },
      en: { k: 'Details', h: 'The Last Quarter-Inch', p: 'Buttonholes worked by hand in silk twist, a lining of your choosing and your initials stitched inside. In that last quarter-inch a suit stops being good and starts being yours.' },
      uk: { k: 'Деталі', h: 'Остання чверть дюйма', p: 'Петлі, обметані вручну шовковою ниткою, підкладка на ваш вибір та ініціали, вишиті всередині. В цій останній чверті дюйма костюм перестає бути добрим і стає вашим.' } }
  ],

  /* Услуги и цены (EUR, «от») */
  services: [
    { id: 'shirt', price: 180, weeks: 3, es: { t: 'Camisa a medida', d: 'Algodón de doble hilo, patrón propio, ojales a mano.' }, ru: { t: 'Рубашка на заказ', d: 'Двухниточный хлопок, индивидуальная выкройка, петли вручную.' }, en: { t: 'Made-to-measure shirt', d: 'Two-fold cotton, your own pattern, hand-worked buttonholes.' }, uk: { t: 'Сорочка на замовлення', d: 'Двониткова бавовна, індивідуальна викрійка, петлі вручну.' } },
    { id: 'waistcoat', price: 420, weeks: 5, es: { t: 'Chaleco', d: 'Espalda de seda, hebilla ajustable, seis botones.' }, ru: { t: 'Жилет', d: 'Шёлковая спинка, регулируемая пряжка, шесть пуговиц.' }, en: { t: 'Waistcoat', d: 'Silk back, adjustable buckle, six buttons.' }, uk: { t: 'Жилет', d: 'Шовкова спинка, регульована пряжка, шість ґудзиків.' } },
    { id: 'jacket', price: 1450, weeks: 7, es: { t: 'Americana a medida', d: 'Entretela completa de crin y lino, tres pruebas.' }, ru: { t: 'Пиджак на заказ', d: 'Полный каркас из конского волоса и льна, три примерки.' }, en: { t: 'Bespoke jacket', d: 'Full horsehair-and-linen canvas, three fittings.' }, uk: { t: 'Піджак на замовлення', d: 'Повний каркас із кінського волосу та льону, три приміряння.' } },
    { id: 'suit2', price: 1850, weeks: 8, feat: true, es: { t: 'Traje de dos piezas', d: 'Americana y pantalón, 44 horas de oficio.' }, ru: { t: 'Костюм-двойка', d: 'Пиджак и брюки, 44 часа ручной работы.' }, en: { t: 'Two-piece suit', d: 'Jacket and trousers, forty-four hours of craft.' }, uk: { t: 'Костюм-двійка', d: 'Піджак і штани, 44 години ручної роботи.' } },
    { id: 'suit3', price: 2300, weeks: 9, es: { t: 'Traje de tres piezas', d: 'Americana, chaleco y pantalón, forro y iniciales a tu gusto.' }, ru: { t: 'Костюм-тройка', d: 'Пиджак, жилет и брюки, подкладка и инициалы на ваш вкус.' }, en: { t: 'Three-piece suit', d: 'Jacket, waistcoat and trousers, lining and initials of your choice.' }, uk: { t: 'Костюм-трійка', d: 'Піджак, жилет і штани, підкладка та ініціали на ваш смак.' } },
    { id: 'alter', price: 35, weeks: 1, es: { t: 'Arreglos y reformas', d: 'Ajustes de prendas, también de otras casas.' }, ru: { t: 'Подгонка и переделка', d: 'Подгоним по фигуре и вещи из других ателье.' }, en: { t: 'Alterations', d: 'Adjustments to garments, including those from other houses.' }, uk: { t: 'Підгонка й переробка', d: 'Підженемо по фігурі й речі з інших ательє.' } }
  ],

  /* Как проходит заказ */
  steps: [
    { es: { t: 'Medidas y conversación', d: 'Treinta y ocho medidas, tejidos y cómo vives el traje.' }, ru: { t: 'Мерки и разговор', d: 'Тридцать восемь мерок, ткани и то, как вы будете носить костюм.' }, en: { t: 'Measure and talk', d: 'Thirty-eight measurements, cloths, and how you will live in the suit.' }, uk: { t: 'Мірки й розмова', d: 'Тридцять вісім мірок, тканини й те, як ви носитимете костюм.' } },
    { es: { t: 'Tres pruebas', d: 'Entretela, baste y acabado: ajustamos en cada etapa.' }, ru: { t: 'Три примерки', d: 'Каркас, сметка и финиш: корректируем на каждом этапе.' }, en: { t: 'Three fittings', d: 'Canvas, baste and finish: we adjust at every stage.' }, uk: { t: 'Три приміряння', d: 'Каркас, наметка й фініш: коригуємо на кожному етапі.' } },
    { es: { t: 'Entrega y cuidado', d: 'Funda, cepillo y ajustes gratis durante un año.' }, ru: { t: 'Выдача и уход', d: 'Чехол, щётка и бесплатные подгонки в течение года.' }, en: { t: 'Delivery and care', d: 'Garment bag, brush, and free adjustments for a year.' }, uk: { t: 'Видача й догляд', d: 'Чохол, щітка й безкоштовні підгонки протягом року.' } }
  ]
};
