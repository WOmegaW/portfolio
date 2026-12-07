/* Málaga Motor — контент (концепт, компания вымышлена). Меняется владельцем без правки логики. */
window.MM = {
  // цена за сутки, €; hp — л.с.; s100 — разгон 0–100, с
  fleet: [
    { id:'mini',  type:'city',  img:'mini',  hp:95,  s100:10.8, seats:4, bags:2, price:34,  gear:'MT',
      name:'Terral',    cls:{ru:'Городской хэтчбек',es:'Urbano compacto',en:'City hatchback',uk:'Міський хетчбек'},
      note:{ru:'Парковка в старом городе — без нервов.',es:'Aparcar en el casco antiguo, sin dramas.',en:'Old-town parking, no drama.',uk:'Паркування в старому місті — без нервів.'} },
    { id:'suv1',  type:'suv',   img:'suv1',  hp:190, s100:9.6,  seats:5, bags:4, price:62,  gear:'AT',
      name:'Levante',   cls:{ru:'Компактный SUV',es:'SUV compacto',en:'Compact SUV',uk:'Компактний SUV'},
      note:{ru:'В горы над Марбельей и обратно.',es:'A la sierra sobre Marbella y vuelta.',en:'Up to the hills above Marbella.',uk:'У гори над Марбельєю і назад.'} },
    { id:'sedan1',type:'sedan', img:'sedan1',hp:300, s100:5.2,  seats:5, bags:4, price:89,  gear:'AT',
      name:'Poniente',  cls:{ru:'Седан бизнес-класса',es:'Berlina ejecutiva',en:'Executive sedan',uk:'Седан бізнес-класу'},
      note:{ru:'Тихий салон для длинных переездов.',es:'Cabina silenciosa para trayectos largos.',en:'A quiet cabin for long transfers.',uk:'Тихий салон для довгих переїздів.'} },
    { id:'suv2',  type:'suv',   img:'suv2',  hp:280, s100:7.4,  seats:7, bags:6, price:98,  gear:'AT',
      name:'Solano',    cls:{ru:'Большой SUV, 7 мест',es:'SUV grande, 7 plazas',en:'Large SUV, 7 seats',uk:'Великий SUV, 7 місць'},
      note:{ru:'Вся семья, чемоданы и пляжные сумки.',es:'Toda la familia, maletas y bolsas de playa.',en:'Whole family, suitcases and beach bags.',uk:'Уся родина, валізи та пляжні сумки.'} },
    { id:'coupe1',type:'coupe', img:'coupe1',hp:250, s100:5.9,  seats:4, bags:2, price:84,  gear:'AT',
      name:'Calima',    cls:{ru:'Купе',es:'Coupé',en:'Coupé',uk:'Купе'},
      note:{ru:'Синий, как вода у Торремолиноса.',es:'Azul, como el agua de Torremolinos.',en:'Blue as the water off Torremolinos.',uk:'Синє, як вода біля Торремолінос.'} },
    { id:'coupe2',type:'coupe', img:'coupe2',hp:430, s100:4.2,  seats:4, bags:2, price:118, gear:'AT',
      name:'Vendaval',  cls:{ru:'Гран-купе',es:'Gran coupé',en:'Gran coupé',uk:'Гран-купе'},
      note:{ru:'Для вечерней набережной в Пуэрто-Банусе.',es:'Para el paseo marítimo de Puerto Banús.',en:'For the evening promenade in Puerto Banús.',uk:'Для вечірньої набережної в Пуерто-Банусі.'} },
    { id:'sport1',type:'sport', img:'sport1',hp:455, s100:4.0,  seats:4, bags:2, price:149, gear:'AT',
      name:'Tramontana',cls:{ru:'Спорт-купе',es:'Deportivo',en:'Sports coupé',uk:'Спорт-купе'},
      note:{ru:'Звук V8 на пустой дороге в Ронде.',es:'Sonido V8 en una carretera vacía hacia Ronda.',en:'V8 sound on an empty road to Ronda.',uk:'Звук V8 на порожній дорозі до Ронди.'} },
    { id:'sport2',type:'sport', img:'sport2',hp:460, s100:3.9,  seats:4, bags:2, price:165, gear:'AT',
      name:'Garbí',     cls:{ru:'Гран-туризмо',es:'Gran turismo',en:'Gran turismo',uk:'Гран-туризмо'},
      note:{ru:'Главная роль. Остальные — массовка.',es:'El papel principal. El resto, extras.',en:'The leading role. The rest are extras.',uk:'Головна роль. Решта — масовка.'} }
  ],

  // точки маршрута (км — от Малаги)
  route: [
    { id:'malaga', km:0,  img:'malaga', time:'07:40', mx:870, my:120,
      name:{ru:'Малага · аэропорт AGP',es:'Málaga · aeropuerto AGP',en:'Málaga · AGP airport',uk:'Малага · аеропорт AGP'},
      text:{ru:'Рейс сел, ключи уже у табло прилёта. Вам не нужно ни стоять в очереди, ни оставлять депозит. Выезд на A-7 — и кадр открывается.',es:'Vuelo aterrizado, las llaves ya esperan en llegadas. Sin colas y sin depósito. Entras en la A-7 y se abre el plano.',en:'Your flight has landed, keys are waiting at arrivals. No queue, no deposit. You join the A-7 and the shot opens.',uk:'Рейс сів, ключі вже чекають біля табло прильоту. Ні черги, ні застави. Виїзд на A-7 — і кадр відкривається.'} },
    { id:'torremolinos', km:12, img:'torre', time:'08:25', mx:690, my:190,
      name:{ru:'Торремолинос',es:'Torremolinos',en:'Torremolinos',uk:'Торремолінос'},
      text:{ru:'Первый кофе на пляже Ла-Карихуэла и офис, где можно сменить машину без доплат.',es:'Primer café en la playa de La Carihuela y una oficina donde cambiar de coche sin recargo.',en:'First coffee on La Carihuela beach and an office where you can swap cars for free.',uk:'Перша кава на пляжі Ла-Карігуела й офіс, де можна змінити авто без доплат.'} },
    { id:'fuengirola', km:28, img:'fuen', time:'10:10', mx:540, my:270,
      name:{ru:'Фуэнхирола',es:'Fuengirola',en:'Fuengirola',uk:'Фуенхірола'},
      text:{ru:'Набережная, замок Сохайль и закат, который хочется снять в 2,39:1.',es:'Paseo marítimo, el castillo de Sohail y un atardecer que pide formato 2,39:1.',en:'The promenade, Sohail castle and a sunset that begs for 2.39:1.',uk:'Набережна, замок Сохайль і захід сонця, який хочеться зняти в 2,39:1.'} },
    { id:'marbella', km:56, img:'marbella', time:'12:30', mx:350, my:350,
      name:{ru:'Марбелья',es:'Marbella',en:'Marbella',uk:'Марбелья'},
      text:{ru:'Старый город, Золотая миля, бассейн с видом на море. Парковка у отеля — наша забота: подаём к двери.',es:'Casco antiguo, Milla de Oro, piscina con vistas. Aparcamiento en el hotel: lo traemos a la puerta.',en:'Old town, the Golden Mile, a pool with a sea view. We bring the car to your hotel door.',uk:'Старе місто, Золота миля, басейн з видом на море. Паркування біля готелю — наша турбота: подаємо до дверей.'} },
    { id:'estepona', km:85, img:'estepona', time:'19:55', mx:130, my:440,
      name:{ru:'Эстепона',es:'Estepona',en:'Estepona',uk:'Естепона'},
      text:{ru:'Последняя сцена дня: закат над морем. Сдать машину можно в любом нашем офисе — хоть в Нерхе.',es:'La última escena del día: atardecer sobre el mar. Devuelve el coche en cualquier oficina, incluso en Nerja.',en:'The last scene of the day: sunset over the sea. Return the car at any office, even in Nerja.',uk:'Остання сцена дня: захід сонця над морем. Повернути авто можна в будь-якому нашому офісі — хоч у Нерхі.'} }
  ],

  offices: [
    {id:'agp', name:'Málaga AGP'}, {id:'tor', name:'Torremolinos'}, {id:'fue', name:'Fuengirola'},
    {id:'mar', name:'Marbella'},  {id:'est', name:'Estepona'},     {id:'ner', name:'Nerja'}
  ],

  // допы: € за сутки (cap — максимум за аренду)
  extras: [
    { id:'child', per:4,  cap:28 },
    { id:'driver',per:6,  cap:60 },
    { id:'cover', per:15, cap:0 }
  ],
  hotelFee: 20,          // доставка к отелю, € (бесплатно от 5 суток)
  discounts: [ {days:14, pct:15}, {days:7, pct:10} ],
  vat: 0.21,

  terms: [
    { n:'0 €',   t:{ru:'Депозит',es:'Depósito',en:'Deposit',uk:'Застава'},
      d:{ru:'Не блокируем деньги на карте. Совсем. Даже на спорт-купе.',es:'No bloqueamos dinero en tu tarjeta. Nunca. Ni en el deportivo.',en:'We never block money on your card. Not even on the sports coupé.',uk:'Не блокуємо гроші на картці. Взагалі. Навіть на спорт-купе.'} },
    { n:'F/F',   t:{ru:'Топливо «полный—полный»',es:'Combustible lleno-lleno',en:'Full-to-full fuel',uk:'Пальне «повний—повний»'},
      d:{ru:'Взяли с полным баком — вернули с полным. Платите только за то, что залили.',es:'Lo recoges lleno y lo devuelves lleno. Pagas solo lo que echas.',en:'Pick up full, return full. You pay only for the fuel you buy.',uk:'Взяли з повним баком — повернули з повним. Платите лише за те, що залили.'} },
    { n:'✈',     t:{ru:'Доставка к рейсу',es:'Entrega a tu vuelo',en:'Delivery to your flight',uk:'Доставка до рейсу'},
      d:{ru:'Следим за вашим рейсом: опоздал на 2 часа — машина всё равно ждёт.',es:'Seguimos tu vuelo: si llega 2 horas tarde, el coche espera igual.',en:'We track your flight: land two hours late and the car still waits.',uk:'Стежимо за вашим рейсом: запізнилися на 2 години — авто все одно чекає.'} },
    { n:'∞',     t:{ru:'Километраж',es:'Kilometraje',en:'Mileage',uk:'Кілометраж'},
      d:{ru:'Без лимита: хоть до Гибралтара и обратно.',es:'Sin límite: hasta Gibraltar y vuelta si quieres.',en:'Unlimited: all the way to Gibraltar and back.',uk:'Без ліміту: хоч до Гібралтару й назад.'} },
    { n:'48 h',  t:{ru:'Бесплатная отмена',es:'Cancelación gratuita',en:'Free cancellation',uk:'Безкоштовне скасування'},
      d:{ru:'Планы поменялись — отмените за 48 часов, без штрафов и писем.',es:'Cambian los planes: cancela con 48 horas, sin multas ni cartas.',en:'Plans change: cancel 48 hours ahead, no fees, no paperwork.',uk:'Плани змінилися — скасуйте за 48 годин, без штрафів і листів.'} },
    { n:'1 €',   t:{ru:'Цена в итоге = цена на сайте',es:'Precio final = precio web',en:'Final price = web price',uk:'Остаточна ціна = ціна на сайті'},
      d:{ru:'IVA 21 %, базовая страховка и второй ключ уже внутри. Никаких «доплат на стойке».',es:'IVA 21 %, seguro básico y segunda llave incluidos. Sin «extras en el mostrador».',en:'21% VAT, basic cover and a spare key included. No counter surprises.',uk:'IVA 21 %, базове страхування та другий ключ уже всередині. Жодних «доплат на стійці».'} }
  ],

  reviews: [
    { role:{ru:'Пассажир',es:'Pasajera',en:'Passenger',uk:'Пасажир'}, who:'Anna K. · Warszawa', stars:5,
      q:{ru:'Приземлились в 23:40, машина стояла у выхода. Вся поездка — как кино.',es:'Aterrizamos a las 23:40 y el coche estaba en la puerta. Todo el viaje, de película.',en:'We landed at 23:40 and the car was at the exit. The whole trip felt like a film.',uk:'Приземлилися о 23:40, авто стояло біля виходу. Вся поїздка — як кіно.'} },
    { role:{ru:'Водитель',es:'Conductor',en:'Driver',uk:'Водій'}, who:'Mikkel J. · København', stars:5,
      q:{ru:'Ноль депозита — и никаких сюрпризов на возврате. Редкость.',es:'Cero depósito y ninguna sorpresa al devolver. Algo raro.',en:'Zero deposit and no surprises on return. Rare.',uk:'Нуль застави — і жодних сюрпризів під час повернення. Рідкість.'} },
    { role:{ru:'Штурман',es:'Copiloto',en:'Co-pilot',uk:'Штурман'}, who:'Lucía R. · Madrid', stars:5,
      q:{ru:'Поменяли машину в Марбелье за пять минут, без доплат.',es:'Cambiamos de coche en Marbella en cinco minutos, sin recargo.',en:'Swapped cars in Marbella in five minutes, no extra charge.',uk:'Змінили авто в Марбельї за п’ять хвилин, без доплат.'} },
    { role:{ru:'Оператор',es:'Operador',en:'Camera',uk:'Оператор'}, who:'Oliver S. · Leeds', stars:4,
      q:{ru:'Взяли Garbí на выходные. Закат в Эстепоне стоил каждого евро.',es:'Cogimos el Garbí un finde. El atardecer en Estepona valió cada euro.',en:'Took the Garbí for a weekend. Sunset in Estepona was worth every euro.',uk:'Взяли Garbí на вихідні. Захід сонця в Естепоні вартий кожного євро.'} },
    { role:{ru:'Массовка',es:'Extras',en:'Extras',uk:'Масовка'}, who:'Familie Vogel · München', stars:5,
      q:{ru:'Детское кресло уже стояло, как заказывали. Дети в восторге.',es:'La silla infantil ya estaba puesta. Los niños, encantados.',en:'The child seat was already fitted. The kids loved it.',uk:'Дитяче крісло вже стояло, як замовляли. Діти в захваті.'} },
    { role:{ru:'Режиссёр',es:'Director',en:'Director',uk:'Режисер'}, who:'Sofía M. · Sevilla', stars:5,
      q:{ru:'Сняла ролик для друзей по дороге Малага — Нерха. Машина — звезда.',es:'Grabé un vídeo para mis amigos en la ruta Málaga–Nerja. El coche, una estrella.',en:'Shot a video for friends on the Málaga–Nerja road. The car was the star.',uk:'Зняла ролик для друзів дорогою Малага — Нерха. Авто — зірка.'} }
  ]
};
