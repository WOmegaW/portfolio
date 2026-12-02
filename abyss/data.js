/* ABYSSAL — контент, который меняет заказчик: экспедиции, характеристики, миссии, цены.
   Тексты — {ru, es, en}. Интерфейсные строки лежат в app.js. */
window.ABYSS = {
  currency: 'EUR',

  /* Зоны глубины: глубина (м) начала секции, id секции */
  zones: [
    { id: 's0', depth: 0 },
    { id: 's1', depth: 200 },
    { id: 's2', depth: 1000 },
    { id: 's3', depth: 4000 },
    { id: 's4', depth: 6000 },
    { id: 's5', depth: 11000 }
  ],

  /* 200 м — карточки миссий (учебные и пробные спуски) */
  missions: [
    {
      img: 'diver', depth: 40, hours: 2, tag: 'M-01',
      name: { ru: 'Первый спуск', es: 'Primer descenso', en: 'First descent' },
      text: {
        ru: 'Неглубокий выход с инструктором: учимся дышать, слушать воду и доверять приборам.',
        es: 'Salida poco profunda con instructor: respirar, escuchar el agua y confiar en los instrumentos.',
        en: 'A shallow outing with an instructor: breathe, listen to the water, trust the instruments.'
      }
    },
    {
      img: 'kelp', depth: 60, hours: 3, tag: 'M-02',
      name: { ru: 'Лес водорослей', es: 'Bosque de algas', en: 'Kelp forest' },
      text: {
        ru: 'Золотой час под водой: лучи солнца пробивают заросли ламинарии.',
        es: 'La hora dorada bajo el agua: el sol atraviesa los bosques de laminarias.',
        en: 'Golden hour underwater: sunlight cuts through towers of kelp.'
      }
    },
    {
      img: 'shark', depth: 190, hours: 4, tag: 'M-03',
      name: { ru: 'Тень акулы', es: 'La sombra del tiburón', en: 'Shark shadow' },
      text: {
        ru: 'Граница света: на 190 м синий цвет гаснет, и силуэты становятся единственным ориентиром.',
        es: 'El límite de la luz: a 190 m el azul se apaga y las siluetas son la única guía.',
        en: 'The edge of light: at 190 m the blue fades and silhouettes are all you have to navigate by.'
      }
    },
    {
      img: 'turtle', depth: 120, hours: 3, tag: 'M-04',
      name: { ru: 'Дрейф с черепахами', es: 'Deriva con tortugas', en: 'Drift with turtles' },
      text: {
        ru: 'Течение несёт батискаф вдоль подводного хребта, где зимуют морские черепахи.',
        es: 'La corriente lleva el batiscafo a lo largo de la dorsal donde invernan las tortugas.',
        en: 'A current carries the submersible along a ridge where sea turtles overwinter.'
      }
    }
  ],

  /* 4000 м — характеристики батискафа «ABY-11» (number = итоговое значение счётчика) */
  specs: [
    { n: 1, value: 11000, unit: { ru: 'м', es: 'm', en: 'm' }, label: { ru: 'Рабочая глубина', es: 'Profundidad máxima', en: 'Rated depth' } },
    { n: 2, value: 90,    unit: { ru: 'мм', es: 'mm', en: 'mm' }, label: { ru: 'Титановая сфера', es: 'Esfera de titanio', en: 'Titanium sphere' } },
    { n: 3, value: 1100,  unit: { ru: 'атм', es: 'atm', en: 'atm' }, label: { ru: 'Давление за бортом', es: 'Presión exterior', en: 'Outside pressure' } },
    { n: 4, value: 3,     unit: { ru: 'чел.', es: 'pers.', en: 'crew' }, label: { ru: 'Экипаж', es: 'Tripulación', en: 'Crew' } },
    { n: 5, value: 96,    unit: { ru: 'ч', es: 'h', en: 'h' }, label: { ru: 'Автономность', es: 'Autonomía', en: 'Autonomy' } },
    { n: 6, value: 120000, unit: { ru: 'лм', es: 'lm', en: 'lm' }, label: { ru: 'Прожекторы', es: 'Focos', en: 'Floodlights' } }
  ],

  /* 6000 м — экспедиции (цена в евро за место) */
  expeditions: [
    {
      id: 'mariana', img: 'storm', depth: 10900, days: 18, price: 420000, seats: 2, date: '2027-04',
      name: { ru: 'Марианская впадина', es: 'Fosa de las Marianas', en: 'Mariana Trench' },
      place: { ru: 'Тихий океан', es: 'Océano Pacífico', en: 'Pacific Ocean' },
      text: {
        ru: 'Дно Челленджера: 10 900 метров тишины. Три члена экипажа, шесть часов у грунта.',
        es: 'El fondo del Challenger: 10 900 metros de silencio. Tres tripulantes, seis horas en el fondo.',
        en: 'Challenger Deep: 10,900 metres of silence. Three crew, six hours on the bottom.'
      }
    },
    {
      id: 'puerto-rico', img: 'ship', depth: 8400, days: 14, price: 310000, seats: 3, date: '2027-06',
      name: { ru: 'Жёлоб Пуэрто-Рико', es: 'Fosa de Puerto Rico', en: 'Puerto Rico Trench' },
      place: { ru: 'Атлантика', es: 'Atlántico', en: 'Atlantic' },
      text: {
        ru: 'Самая глубокая точка Атлантики. Ночной дрейф корабля сопровождения и спуск на 8 400 м.',
        es: 'El punto más profundo del Atlántico. Deriva nocturna del buque de apoyo y descenso a 8 400 m.',
        en: 'The deepest point of the Atlantic. A night drift of the support ship and a dive to 8,400 m.'
      }
    },
    {
      id: 'ridge', img: 'octopus', depth: 3500, days: 9, price: 168000, seats: 4, date: '2027-05',
      name: { ru: 'Срединно-Атлантический хребет', es: 'Dorsal Mesoatlántica', en: 'Mid-Atlantic Ridge' },
      place: { ru: 'Азорские острова', es: 'Islas Azores', en: 'Azores' },
      text: {
        ru: 'Горы на дне: чёрные курильщики, осьминоги Дамбо и колонии креветок вокруг горячих источников.',
        es: 'Montañas en el fondo: fumarolas negras, pulpos Dumbo y colonias de camarones en las fuentes termales.',
        en: 'Mountains on the seabed: black smokers, Dumbo octopus and shrimp colonies around hot vents.'
      }
    },
    {
      id: 'azores', img: 'whale', depth: 2300, days: 8, price: 124000, seats: 5, date: '2027-08',
      name: { ru: 'Киты и каньоны Азор', es: 'Ballenas y cañones de Azores', en: 'Azores whales & canyons' },
      place: { ru: 'Азорские острова', es: 'Islas Azores', en: 'Azores' },
      text: {
        ru: 'Слушаем кашалотов на глубине 2 300 м, затем поднимаемся к горбатым китам у поверхности.',
        es: 'Escuchamos cachalotes a 2 300 m y subimos hasta las ballenas jorobadas de la superficie.',
        en: 'Listen to sperm whales at 2,300 m, then rise to the humpbacks at the surface.'
      }
    },
    {
      id: 'cabo-verde', img: 'shark', depth: 2100, days: 7, price: 96000, seats: 6, date: '2027-03',
      name: { ru: 'Бездна Кабо-Верде', es: 'Abismo de Cabo Verde', en: 'Cape Verde Abyss' },
      place: { ru: 'Атлантика', es: 'Atlántico', en: 'Atlantic' },
      text: {
        ru: 'Вулканические склоны, глубоководные акулы и первая в вашей жизни ночь на глубине.',
        es: 'Laderas volcánicas, tiburones de aguas profundas y su primera noche en las profundidades.',
        en: 'Volcanic slopes, deep-sea sharks and your first night spent at depth.'
      }
    },
    {
      id: 'coral', img: 'reef', depth: 1800, days: 6, price: 72000, seats: 6, date: '2027-02',
      name: { ru: 'Сумеречные рифы', es: 'Arrecifes crepusculares', en: 'Twilight reefs' },
      place: { ru: 'Красное море', es: 'Mar Rojo', en: 'Red Sea' },
      text: {
        ru: 'Мезофотические рифы, куда не доходят водолазы: коралловые сады в синем полумраке.',
        es: 'Arrecifes mesofóticos a los que no llegan los buceadores: jardines de coral en penumbra azul.',
        en: 'Mesophotic reefs beyond diver reach: coral gardens in blue half-light.'
      }
    }
  ]
};
