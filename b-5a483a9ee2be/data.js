/* BEERLOG — контент (RU/UK/ES/EN), который меняет владелец: меню, афиша, зоны, блюда. Цены в евро. Всё вымышлено (концепт). */
window.BEERLOG = {
  /* ---------- меню бара ---------- */
  cats: [
    { id: 'all', ru: 'Всё', uk: 'Усе', es: 'Todo', en: 'All' },
    { id: 'beer', ru: 'Пиво', uk: 'Пиво', es: 'Cerveza', en: 'Beer' },
    { id: 'cider', ru: 'Сидр', uk: 'Сидр', es: 'Sidra', en: 'Cider' },
    { id: 'snack', ru: 'Закуски', uk: 'Закуски', es: 'Picoteo', en: 'Snacks' },
    { id: 'cocktail', ru: 'Коктейли', uk: 'Коктейлі', es: 'Cócteles', en: 'Cocktails' }
  ],
  menu: [
    { c: 'beer', p: 4.5, n: { ru: 'Bear Lager', uk: 'Bear Lager', es: 'Bear Lager', en: 'Bear Lager' }, d: { ru: 'Светлый лагер, 0,5 л · 4,8%', uk: 'Світлий лагер, 0,5 л · 4,8%', es: 'Lager rubia, 0,5 l · 4,8%', en: 'Golden lager, 0.5 l · 4.8%' } },
    { c: 'beer', p: 5.2, n: { ru: 'Amber Ale', uk: 'Amber Ale', es: 'Amber Ale', en: 'Amber Ale' }, d: { ru: 'Янтарный эль, карамель и хмель · 5,2%', uk: 'Бурштиновий ель, карамель і хміль · 5,2%', es: 'Ale ámbar, caramelo y lúpulo · 5,2%', en: 'Amber ale, caramel and hops · 5.2%' } },
    { c: 'beer', p: 5.8, n: { ru: 'IPA Малагеньо', uk: 'IPA Малагеньо', es: 'IPA Malagueña', en: 'Malagueña IPA' }, d: { ru: 'Цитрусовый IPA, горчинка · 6,0%', uk: 'Цитрусовий IPA, гірчинка · 6,0%', es: 'IPA cítrica, amarga · 6,0%', en: 'Citrus IPA, bitter finish · 6.0%' } },
    { c: 'beer', p: 5.9, n: { ru: 'Ночной стаут', uk: 'Нічний стаут', es: 'Stout nocturna', en: 'Night Stout' }, d: { ru: 'Тёмный, кофе и шоколад · 5,6%', uk: 'Темне, кава і шоколад · 5,6%', es: 'Oscura, café y chocolate · 5,6%', en: 'Dark, coffee and chocolate · 5.6%' } },
    { c: 'beer', p: 5.5, n: { ru: 'Пшеничное', uk: 'Пшеничне', es: 'De trigo', en: 'Wheat beer' }, d: { ru: 'Нефильтрованное, банан и гвоздика · 5,0%', uk: 'Нефільтроване, банан і гвоздика · 5,0%', es: 'Sin filtrar, plátano y clavo · 5,0%', en: 'Unfiltered, banana and clove · 5.0%' } },
    { c: 'beer', p: 24, n: { ru: 'Башня 3 л', uk: 'Вежа 3 л', es: 'Torre 3 l', en: 'Beer tower 3 l' }, d: { ru: 'Лагер или эль, на всю компанию', uk: 'Лагер або ель, на всю компанію', es: 'Lager o ale, para todo el grupo', en: 'Lager or ale, for the whole table' } },
    { c: 'cider', p: 4.8, n: { ru: 'Сидр сухой', uk: 'Сидр сухий', es: 'Sidra seca', en: 'Dry cider' }, d: { ru: 'Яблочный, 0,5 л · 5,5%', uk: 'Яблучний, 0,5 л · 5,5%', es: 'De manzana, 0,5 l · 5,5%', en: 'Apple, 0.5 l · 5.5%' } },
    { c: 'cider', p: 5, n: { ru: 'Грушевый сидр', uk: 'Грушевий сидр', es: 'Sidra de pera', en: 'Pear cider' }, d: { ru: 'Мягкий, слегка сладкий · 4,5%', uk: 'М’який, злегка солодкий · 4,5%', es: 'Suave y ligeramente dulce · 4,5%', en: 'Soft and lightly sweet · 4.5%' } },
    { c: 'cider', p: 5.2, n: { ru: 'Сидр лесные ягоды', uk: 'Сидр лісові ягоди', es: 'Sidra frutos rojos', en: 'Red berry cider' }, d: { ru: 'Малина и черника · 4,0%', uk: 'Малина і чорниця · 4,0%', es: 'Frambuesa y arándano · 4,0%', en: 'Raspberry and blueberry · 4.0%' } },
    { c: 'snack', p: 7.9, n: { ru: 'Начос с сыром', uk: 'Начос із сиром', es: 'Nachos con queso', en: 'Cheese nachos' }, d: { ru: 'Чеддер, халапеньо, гуакамоле', uk: 'Чедер, халапеньо, гуакамоле', es: 'Cheddar, jalapeños, guacamole', en: 'Cheddar, jalapeños, guacamole' } },
    { c: 'snack', p: 9.5, n: { ru: 'Крылья BBQ', uk: 'Крильця BBQ', es: 'Alitas BBQ', en: 'BBQ wings' }, d: { ru: '8 штук, копчёный соус', uk: '8 штук, копчений соус', es: '8 piezas, salsa ahumada', en: '8 pieces, smoky sauce' } },
    { c: 'snack', p: 6.5, n: { ru: 'Пататас бравас', uk: 'Пататас бравас', es: 'Patatas bravas', en: 'Patatas bravas' }, d: { ru: 'Острый соус и аиоли', uk: 'Гострий соус і аїолі', es: 'Salsa brava y alioli', en: 'Spicy brava sauce and aioli' } },
    { c: 'snack', p: 6.8, n: { ru: 'Луковые кольца', uk: 'Цибулеві кільця', es: 'Aros de cebolla', en: 'Onion rings' }, d: { ru: 'Хрустящие, с соусом BBQ', uk: 'Хрусткі, з соусом BBQ', es: 'Crujientes, con salsa BBQ', en: 'Crispy, with BBQ dip' } },
    { c: 'snack', p: 14, n: { ru: 'Доска мясных закусок', uk: 'Дошка м’ясних закусок', es: 'Tabla de embutidos', en: 'Charcuterie board' }, d: { ru: 'Хамон, чоризо, сыр манчего', uk: 'Хамон, чорізо, сир манчего', es: 'Jamón, chorizo, queso manchego', en: 'Jamón, chorizo, manchego' } },
    { c: 'cocktail', p: 9.5, n: { ru: 'Bear Mule', uk: 'Bear Mule', es: 'Bear Mule', en: 'Bear Mule' }, d: { ru: 'Водка, имбирное пиво, лайм', uk: 'Горілка, імбирне пиво, лайм', es: 'Vodka, ginger beer, lima', en: 'Vodka, ginger beer, lime' } },
    { c: 'cocktail', p: 10, n: { ru: 'Олд фэшн', uk: 'Олд фешн', es: 'Old Fashioned', en: 'Old Fashioned' }, d: { ru: 'Бурбон, биттер, апельсин', uk: 'Бурбон, бітер, апельсин', es: 'Bourbon, bitter, naranja', en: 'Bourbon, bitters, orange' } },
    { c: 'cocktail', p: 8.5, n: { ru: 'Мохито дома', uk: 'Мохіто від закладу', es: 'Mojito de la casa', en: 'House mojito' }, d: { ru: 'Ром, мята, лайм, содовая', uk: 'Ром, м’ята, лайм, содова', es: 'Ron, menta, lima, soda', en: 'Rum, mint, lime, soda' } },
    { c: 'cocktail', p: 9.8, n: { ru: 'Эспрессо-мартини', uk: 'Еспресо-мартіні', es: 'Espresso Martini', en: 'Espresso Martini' }, d: { ru: 'Водка, кофе, ликёр', uk: 'Горілка, кава, лікер', es: 'Vodka, café, licor', en: 'Vodka, coffee, liqueur' } }
  ],

  /* ---------- кухня ---------- */
  dishes: [
    { p: 12.9, min: 12, hot: 1, n: { ru: 'Бургер «Берлога»', uk: 'Бургер «Барліг»', es: 'Hamburguesa Berlog', en: 'Berlog burger' }, d: { ru: 'Говядина 200 г, чеддер, бекон, карамельный лук', uk: 'Яловичина 200 г, чедер, бекон, карамелізована цибуля', es: 'Ternera 200 g, cheddar, beicon, cebolla caramelizada', en: '200 g beef, cheddar, bacon, caramelised onion' } },
    { p: 11.5, min: 15, hot: 2, n: { ru: 'Крылья 12 шт.', uk: 'Крильця 12 шт.', es: 'Alitas ×12', en: 'Wings ×12' }, d: { ru: 'BBQ, баффало или медовые, с соусом блю-чиз', uk: 'BBQ, баффало або медові, з соусом блю-чіз', es: 'BBQ, búfalo o miel, con salsa de queso azul', en: 'BBQ, buffalo or honey, with blue-cheese dip' } },
    { p: 18.9, min: 18, hot: 1, n: { ru: 'Тапас-сет к матчу', uk: 'Тапас-сет до матчу', es: 'Tapas del partido', en: 'Matchday tapas set' }, d: { ru: 'Крокеты, бравас, кальмары, хамон — на 3–4 человека', uk: 'Крокети, бравас, кальмари, хамон — на 3–4 людей', es: 'Croquetas, bravas, calamares, jamón — para 3–4', en: 'Croquettes, bravas, calamari, jamón — serves 3–4' } },
    { p: 10.5, min: 10, hot: 1, n: { ru: 'Начос гранде', uk: 'Начос гранде', es: 'Nachos grande', en: 'Nachos grande' }, d: { ru: 'Фарш чили, сыр, сметана, гуакамоле', uk: 'Фарш чилі, сир, сметана, гуакамоле', es: 'Chili con carne, queso, nata, guacamole', en: 'Chili beef, cheese, sour cream, guacamole' } },
    { p: 15.9, min: 22, hot: 2, n: { ru: 'Рёбрышки BBQ', uk: 'Реберця BBQ', es: 'Costillas BBQ', en: 'BBQ ribs' }, d: { ru: 'Свиные, 8 часов в коптильне, картофель-веджес', uk: 'Свинячі, 8 годин у коптильні, картопля-веджес', es: 'De cerdo, 8 horas ahumadas, patatas gajo', en: 'Pork, smoked 8 hours, potato wedges' } },
    { p: 8.9, min: 9, hot: 0, n: { ru: 'Крокеты с хамоном', uk: 'Крокети з хамоном', es: 'Croquetas de jamón', en: 'Jamón croquettes' }, d: { ru: '8 штук, крем бешамель, аиоли', uk: '8 штук, крем бешамель, аїолі', es: '8 piezas, bechamel cremosa, alioli', en: '8 pieces, creamy béchamel, aioli' } }
  ],

  /* ---------- экраны (кадры берутся из фото зала) ---------- */
  screens: [
    { id: 'football', n: 9, fx: 0.14, fy: 0.37, rw: 0.3 },
    { id: 'boxing', n: 3, fx: 0.925, fy: 0.35, rw: 0.17 },
    { id: 'ufc', n: 2, fx: 0.925, fy: 0.31, rw: 0.11 }
  ],

  /* ---------- команды табло (вымышленные) ---------- */
  teams: [
    [{ ru: 'Медведи', uk: 'Ведмеді', es: 'Osos', en: 'Bears', c: '#E39A3B' }, { ru: 'Быки', uk: 'Бики', es: 'Toros', en: 'Bulls', c: '#C8553D' }],
    [{ ru: 'Волки', uk: 'Вовки', es: 'Lobos', en: 'Wolves', c: '#8E9AAF' }, { ru: 'Орлы', uk: 'Орли', es: 'Águilas', en: 'Eagles', c: '#D4B483' }],
    [{ ru: 'Львы', uk: 'Леви', es: 'Leones', en: 'Lions', c: '#E5B25D' }, { ru: 'Дельфины', uk: 'Дельфіни', es: 'Delfines', en: 'Dolphins', c: '#5FA8B8' }]
  ],

  /* ---------- афиша: day = через сколько дней от сегодня ---------- */
  events: [
    { id: 'ucl1', day: 1, t: '21:00', k: 'football', z: 'hall', fx: 0.14, fy: 0.37, rw: 0.3, ti: { ru: 'Лига чемпионов · вечер', uk: 'Ліга чемпіонів · вечір', es: 'Champions · noche', en: 'Champions night' }, d: { ru: 'Главный экран 4 м, звук в зале, пивная башня по акции', uk: 'Головний екран 4 м, звук у залі, пивна вежа за акцією', es: 'Pantalla de 4 m, sonido en sala, torre de cerveza en oferta', en: '4 m main screen, in-room sound, beer-tower deal' } },
    { id: 'derby1', day: 3, t: '17:00', k: 'football', z: 'hall', fx: 0.34, fy: 0.37, rw: 0.3, ti: { ru: 'Дерби', uk: 'Дербі', es: 'Derbi', en: 'The Derby' }, d: { ru: 'Самый шумный матч сезона. Болельщики обеих сторон', uk: 'Найгучніший матч сезону. Вболівальники обох команд', es: 'El partido más ruidoso de la temporada', en: 'The loudest match of the season' } },
    { id: 'ufc1', day: 3, t: '23:00', k: 'ufc', z: 'hall', fx: 0.925, fy: 0.31, rw: 0.12, ti: { ru: 'UFC-ночь', uk: 'UFC-ніч', es: 'Noche UFC', en: 'UFC night' }, d: { ru: 'Основной кард на большом экране, ночная кухня до 2:00', uk: 'Основний кард на великому екрані, нічна кухня до 2:00', es: 'Cartel principal en pantalla grande, cocina hasta las 2:00', en: 'Main card on the big screen, late kitchen until 2:00' } },
    { id: 'ucl2', day: 7, t: '21:00', k: 'football', z: 'bar', fx: 0.757, fy: 0.35, rw: 0.3, ti: { ru: 'Лига чемпионов · вечер', uk: 'Ліга чемпіонів · вечір', es: 'Champions · noche', en: 'Champions night' }, d: { ru: 'Места у стойки с видом на два экрана', uk: 'Місця біля стійки з видом на два екрани', es: 'Sitio en la barra con vista a dos pantallas', en: 'Bar seats facing two screens' } },
    { id: 'box1', day: 10, t: '22:00', k: 'boxing', z: 'hall', fx: 0.925, fy: 0.35, rw: 0.17, ti: { ru: 'Бокс · титульный бой', uk: 'Бокс · титульний бій', es: 'Boxeo · combate por el título', en: 'Boxing · title fight' }, d: { ru: 'Прямой эфир, ставки на раунды среди гостей — на пиво', uk: 'Прямий ефір, парі на раунди між гістьми — на пиво', es: 'En directo, apuestas por rondas entre amigos — a cerveza', en: 'Live, round-by-round bets between friends — for beer' } },
    { id: 'derby2', day: 11, t: '16:00', k: 'football', z: 'hall', fx: 0.14, fy: 0.37, rw: 0.3, ti: { ru: 'Дерби', uk: 'Дербі', es: 'Derbi', en: 'The Derby' }, d: { ru: 'Воскресный матч, тапас-сет со скидкой 15%', uk: 'Недільний матч, тапас-сет зі знижкою 15%', es: 'Partido de domingo, tapas con 15% de descuento', en: 'Sunday match, tapas set 15% off' } },
    { id: 'ps1', day: 15, t: '20:00', k: 'ps', z: 'vip', fx: 0.5, fy: 0.5, rw: 1, ti: { ru: 'Турнир PlayStation', uk: 'Турнір PlayStation', es: 'Torneo PlayStation', en: 'PlayStation tournament' }, d: { ru: 'Сетка на 16 игроков в VIP, зрители в зале', uk: 'Сітка на 16 гравців у VIP, глядачі в залі', es: 'Cuadro de 16 jugadores en VIP, público en sala', en: '16-player bracket in the VIP, crowd in the hall' } },
    { id: 'ufc2', day: 17, t: '23:00', k: 'ufc', z: 'hall', fx: 0.925, fy: 0.33, rw: 0.14, ti: { ru: 'UFC-ночь', uk: 'UFC-ніч', es: 'Noche UFC', en: 'UFC night' }, d: { ru: 'Три боя за титул, стол лучше брать заранее', uk: 'Три бої за титул, стіл краще брати заздалегідь', es: 'Tres combates por el título, mejor reservar antes', en: 'Three title fights, book your table early' } }
  ],

  /* ---------- зоны плана: stat.v — число с анимацией ---------- */
  zones: [
    { id: 'hall', img: 'wide1', cap: 90, book: true,
      n: { ru: 'Основной зал', uk: 'Основний зал', es: 'Sala principal', en: 'Main hall' },
      d: { ru: 'Кирпич, кожаные диваны и 14 экранов: с любого места виден матч. Звук комментатора по зонам.', uk: 'Цегла, шкіряні дивани і 14 екранів: з будь-якого місця видно матч. Звук коментатора по зонах.', es: 'Ladrillo, sofás de cuero y 14 pantallas: desde cualquier sitio se ve el partido. Sonido por zonas.', en: 'Brick, leather sofas and 14 screens: every seat has a view. Commentary sound by zone.' },
      s: { ru: 'мест', uk: 'місць', es: 'plazas', en: 'seats' },
      f: { ru: ['18 столов', '14 экранов', 'Диваны и кресла'], uk: ['18 столів', '14 екранів', 'Дивани й крісла'], es: ['18 mesas', '14 pantallas', 'Sofás y sillones'], en: ['18 tables', '14 screens', 'Sofas and armchairs'] } },
    { id: 'bar', img: 'bar2', cap: 24, book: true,
      n: { ru: 'Барная стойка', uk: 'Барна стійка', es: 'Barra', en: 'Bar counter' },
      d: { ru: 'Длинная стойка с подсветкой и 24 кранами. Бармен нальёт к началу матча, а два экрана — прямо перед вами.', uk: 'Довга стійка з підсвіткою і 24 кранами. Бармен наллє до початку матчу, а два екрани — просто перед вами.', es: 'Barra larga con luz cálida y 24 grifos. Dos pantallas justo delante.', en: 'A long lit counter with 24 taps. Two screens right in front of you.' },
      s: { ru: 'мест', uk: 'місць', es: 'plazas', en: 'seats' },
      f: { ru: ['24 крана', 'Крафт и сидр', 'Коктейли'], uk: ['24 крани', 'Крафт і сидр', 'Коктейлі'], es: ['24 grifos', 'Craft y sidra', 'Cócteles'], en: ['24 taps', 'Craft and cider', 'Cocktails'] } },
    { id: 'vip', img: 'vip2', cap: 14, book: true,
      n: { ru: 'VIP-комната', uk: 'VIP-кімната', es: 'Sala VIP', en: 'VIP room' },
      d: { ru: 'Закрытая комната с кальяном, PlayStation 5 и отдельным экраном. Фиолетовый неон и свой официант.', uk: 'Закрита кімната з кальяном, PlayStation 5 і окремим екраном. Фіолетовий неон і свій офіціант.', es: 'Sala privada con cachimba, PlayStation 5 y pantalla propia. Neón violeta y camarero propio.', en: 'A private room with hookah, PlayStation 5 and its own screen. Violet neon and a waiter of your own.' },
      s: { ru: 'мест', uk: 'місць', es: 'plazas', en: 'seats' },
      f: { ru: ['Кальян', 'PlayStation 5', 'Отдельный экран'], uk: ['Кальян', 'PlayStation 5', 'Окремий екран'], es: ['Cachimba', 'PlayStation 5', 'Pantalla propia'], en: ['Hookah', 'PlayStation 5', 'Private screen'] } },
    { id: 'cabinet', img: 'cabinet', cap: 8, book: true,
      n: { ru: 'Кабинет', uk: 'Кабінет', es: 'Despacho', en: 'Private office' },
      d: { ru: 'Тихая комната с медведем на стене: для компании, дня рождения или рабочей встречи. Без шума матча.', uk: 'Тиха кімната з ведмедем на стіні: для компанії, дня народження чи робочої зустрічі. Без шуму матчу.', es: 'Sala tranquila con el oso en la pared: para grupos, cumpleaños o reuniones. Sin ruido del partido.', en: 'A quiet room with the bear on the wall: for groups, birthdays or meetings. No match noise.' },
      s: { ru: 'мест', uk: 'місць', es: 'plazas', en: 'seats' },
      f: { ru: ['Тихо', 'Свой стол', 'Подача по звонку'], uk: ['Тихо', 'Свій стіл', 'Подача за дзвінком'], es: ['Tranquilo', 'Mesa propia', 'Servicio a demanda'], en: ['Quiet', 'Own table', 'Service on call'] } },
    { id: 'kitchen', img: 'kitchen', cap: 24, book: false,
      n: { ru: 'Кухня', uk: 'Кухня', es: 'Cocina', en: 'Kitchen' },
      d: { ru: 'Открытая профессиональная кухня: гриль, коптильня и фритюр. Блюда к матчу готовим за 10–20 минут.', uk: 'Відкрита професійна кухня: гриль, коптильня і фритюр. Страви до матчу готуємо за 10–20 хвилин.', es: 'Cocina profesional abierta: parrilla, ahumador y freidora. Platos del partido en 10–20 minutos.', en: 'A pro open kitchen: grill, smoker and fryer. Matchday dishes ready in 10–20 minutes.' },
      s: { ru: 'позиций меню', uk: 'позицій меню', es: 'platos en carta', en: 'menu items' },
      f: { ru: ['Гриль и коптильня', 'Ночная кухня', 'Доставка к столу'], uk: ['Гриль і коптильня', 'Нічна кухня', 'Подача до столу'], es: ['Parrilla y ahumador', 'Cocina nocturna', 'Servicio a mesa'], en: ['Grill and smoker', 'Late kitchen', 'Table service'] } }
  ],

  times: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30', '00:00']
};
