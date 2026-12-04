/* Kart&Fun — контент (ES — исходник с kartfun.es, EN и RU — переводы).
   Концепт-редизайн, не официальный сайт. Структура: window.KF. */
(function () {
  const L = (es, en, ru) => ({ es, en, ru });

  const KF = {};

  /* ---------- Контакты ---------- */
  KF.contact = {
    phone: "+34 951 136 918",
    phoneTel: "+34951136918",
    phone2: "625 08 08 53",
    phone2Tel: "+34625080853",
    email: "info@kartfun.es",
    hours: "11:00–21:00",
    company: "Kart&Fun Centro de Ocio, S.L.",
    origin: "https://kartfun.es/",
    social: [
      { id: "instagram", name: "Instagram", url: "https://www.instagram.com/kartfun/" },
      { id: "facebook", name: "Facebook", url: "https://www.facebook.com/KartFunMalaga/" },
      { id: "youtube", name: "YouTube", url: "https://www.youtube.com/@kartandfun" },
      { id: "tiktok", name: "TikTok", url: "https://www.tiktok.com/@kartfun" }
    ],
    legal: {
      cookies: "https://kartfun.es/cookie-policy",
      credit: { name: "Diego Cuevas Digital Content", url: "https://www.diegocuevas.com" }
    }
  };

  /* ---------- Трассы ---------- */
  KF.sites = {
    malaga: {
      id: "malaga",
      name: "Kart&Fun Málaga",
      city: "Málaga",
      zip: "29004",
      coords: "36.658942,-4.477779",
      length: 720,
      width: 7,
      laps: 15,
      groupLaps: { mini: 15, gp: 30 },
      mapQuery: "kartfun malaga",
      tag: L("Pista callejera · iluminación nocturna", "Street circuit · night lighting", "Городская трасса · ночное освещение"),
      address: L(
        "Calle Victoria de los Ángeles, 1. 29004, Málaga. España.",
        "Calle Victoria de los Ángeles, 1. 29004, Málaga. Spain.",
        "Calle Victoria de los Ángeles, 1. 29004, Málaga. Испания."
      ),
      near: L(
        "Junto al centro comercial Plaza Mayor y McArthurGlen Designer Outlet Málaga.",
        "Next to the Plaza Mayor shopping centre and McArthurGlen Designer Outlet Málaga.",
        "Рядом с ТЦ Plaza Mayor и McArthurGlen Designer Outlet Málaga."
      ),
      title: L("Nuestro circuito de Karting en Málaga", "Our karting circuit in Málaga", "Наша картинг-трасса в Малаге"),
      lead: L(
        "Ubicado junto a Plaza Mayor. ¡Emoción al ras del suelo!",
        "Next to Plaza Mayor. Thrills at ground level!",
        "Рядом с Plaza Mayor. Эмоции на уровне асфальта!"
      ),
      desc: [
        L(
          "Ubicada junto al Centro Comercial Plaza Mayor, la nueva pista de KART&FUN te permitirá disfrutar de las emociones del mejor karting sin necesidad de salir de Málaga.",
          "Located next to the Plaza Mayor shopping centre, the new KART&FUN track lets you enjoy the thrills of the best karting without leaving Málaga.",
          "Новая трасса KART&FUN рядом с ТЦ Plaza Mayor позволит вам насладиться лучшим картингом, не покидая Малагу."
        ),
        L(
          "Con hasta 720 metros de cuerda y una anchura mínima de 7 metros, Kart&Fun Málaga satisface las necesidades de todos los pilotos.",
          "With up to 720 metres of rope length and a minimum width of 7 metres, Kart&Fun Málaga meets the needs of every driver.",
          "Длина по траектории до 720 м и минимальная ширина 7 м — Kart&Fun Málaga подходит всем пилотам."
        ),
        L(
          "Con sus diferentes opciones de trazado, esta pista, diseñada especialmente para carreras de grupos, te pondrá en la piel de un auténtico piloto de Fórmula 1. Disfruta compitiendo contra los rivales o batiendo tu propio récord. Todas nuestras sesiones son cronometradas y contamos con iluminación para que sigas disfrutando de la velocidad cuando se ponga el sol.",
          "With its different layout options, this track, designed especially for group races, puts you in the shoes of a real Formula 1 driver. Enjoy racing your rivals or beating your own record. All our sessions are timed and the track is lit so you can keep enjoying the speed after sunset.",
          "Несколько вариантов трассы, созданной специально для групповых гонок, перенесут вас в кожу настоящего пилота Формулы 1. Соревнуйтесь с соперниками или бейте свой рекорд. Все заезды с хронометражем, а освещение позволяет гонять и после заката."
        )
      ],
      note: L(
        "*Dependiendo de que tipo de karting escojas, el formato de conducción puede variar.",
        "*Depending on the type of kart you choose, the driving format may vary.",
        "*В зависимости от выбранного карта формат заезда может отличаться."
      ),
      videosTitle: L("Míralo en acción:", "See it in action:", "Смотрите в действии:"),
      videos: [
        {
          id: "x2yi7AIIixQ",
          title: L("Vista de dron", "Drone view", "Вид с дрона"),
          text: L(
            "En esta vista de dron puedes ver una vuelta completa del trazado tradicional, en primera persona es pura adrenalina.",
            "In this drone view you can see a full lap of the traditional layout; in first person it is pure adrenaline.",
            "На этом видео с дрона виден полный круг традиционной трассы, а от первого лица — чистый адреналин."
          )
        },
        {
          id: "6E1KRhCh9ps",
          title: L("Primera persona", "First person", "От первого лица"),
          text: L(
            "En primera persona, la vibración y sonido te tendrán en vilo al sentirte un auténtico piloto de carreras.",
            "In first person, the vibration and sound will keep you on the edge of your seat as you feel like a real racing driver.",
            "От первого лица вибрация и звук держат в напряжении — вы чувствуете себя настоящим гонщиком."
          )
        }
      ],
      extras: [
        L("Parking (vista aérea)", "Car park (aerial view)", "Парковка (вид сверху)"),
        L("Bar", "Bar", "Бар"),
        L("Campo de fútbol (vista aérea)", "Football pitch (aerial view)", "Футбольное поле (вид сверху)"),
        L("Zona de juegos", "Games area", "Игровая зона"),
        L("Circuito Épica", "Épica circuit", "Трасса Épica"),
        L("Paddock adultos", "Adults' paddock", "Паддок для взрослых")
      ],
      why: [
        {
          t: L("Circuito competitivo", "Competitive circuit", "Соревновательная трасса"),
          p: L(
            "El estilo de circuito permite una constante competición con el resto de conductores al ser estilo callejero con rectas y contracurvas. Ideal para divertirse entre amigos.",
            "The street-style layout, with straights and counter-bends, allows constant competition with the other drivers. Ideal for having fun with friends.",
            "Городской стиль с прямыми и контр-поворотами обеспечивает постоянную борьбу с остальными пилотами. Идеально для весёлой гонки с друзьями."
          )
        },
        {
          t: L("Excelente ubicación", "Excellent location", "Отличное расположение"),
          p: L(
            "Junto a Plaza Mayor e Ikea es la opción más cercana para divertirse al volante en la cuidad de Málaga.",
            "Next to Plaza Mayor and Ikea, it is the closest option for having fun behind the wheel in the city of Málaga.",
            "Рядом с Plaza Mayor и Ikea — самый близкий вариант погонять за рулём в городе Малага."
          )
        },
        {
          t: L("Constante renovación", "Constant renewal", "Постоянное обновление"),
          p: L(
            "Nuestra flota de Kartings no solo está mantenida por los mecánicos más profesionales, sino que disponemos de una flota completamente nueva. Una constante renovación para ofrecer las sensaciones más extremas en la Costa del Sol.",
            "Our karts are not only maintained by the most professional mechanics, the fleet is also completely new. A constant renewal to deliver the most extreme sensations on the Costa del Sol.",
            "Наши карты обслуживают лучшие механики, а парк полностью новый. Постоянное обновление ради самых экстремальных ощущений на Коста-дель-Соль."
          )
        }
      ]
    },
    estepona: {
      id: "estepona",
      name: "Kart&Fun Estepona",
      city: "Estepona",
      zip: "29680",
      coords: "36.434894,-5.161569",
      length: 840,
      width: 8,
      laps: 12,
      groupLaps: { mini: 12, gp: 24 },
      mapQuery: "kartfun estepona",
      tag: L("Circuito amplio y técnico · vistas · atardeceres", "Wide technical circuit · views · sunsets", "Широкая техничная трасса · виды · закаты"),
      address: L(
        "Salida 1070 A-7. Junto a gasolinera GALP. 29680, Estepona.",
        "Exit 1070 A-7. Next to the GALP petrol station. 29680, Estepona.",
        "Съезд 1070 A-7. Рядом с заправкой GALP. 29680, Эстепона."
      ),
      near: L(
        "Junto al recinto ferial de Estepona, en la entrada a la ciudad.",
        "Next to the Estepona fairground, at the entrance to the city.",
        "Рядом с ярмарочной площадью Эстепоны, на въезде в город."
      ),
      title: L("Kart&Fun ESTEPONA", "Kart&Fun ESTEPONA", "Kart&Fun ESTEPONA"),
      lead: L("¡EMOCIÓN A RAS DE SUELO!", "THRILLS AT GROUND LEVEL!", "ЭМОЦИИ НА УРОВНЕ АСФАЛЬТА!"),
      desc: [
        L(
          "Ubicada junto al recinto ferial de Estepona, la nueva pista de KART&FUN te permitirá disfrutar de las emociones del mejor karting sin necesidad de salir de la Costa del Sol.",
          "Located next to the Estepona fairground, the new KART&FUN track lets you enjoy the thrills of the best karting without leaving the Costa del Sol.",
          "Новая трасса KART&FUN рядом с ярмарочной площадью Эстепоны позволит вам насладиться лучшим картингом, не покидая Коста-дель-Соль."
        ),
        L(
          "Con hasta 840 metros de cuerda y una anchura mínima de 8 metros, Kart&Fun Estepona satisface las necesidades de todos los pilotos.",
          "With up to 840 metres of rope length and a minimum width of 8 metres, Kart&Fun Estepona meets the needs of every driver.",
          "Длина по траектории до 840 м и минимальная ширина 8 м — Kart&Fun Estepona подходит всем пилотам."
        ),
        L(
          "Con sus diferentes opciones de trazado, esta pista, diseñada especialmente para carreras de grupos te pondrá en la piel de un auténtico piloto de Fórmula 1. Disfruta compitiendo contra los rivales o batiendo tu propio récord. Todas nuestras sesiones son cronometradas y contamos con iluminación para que sigas disfrutando de la velocidad cuando se ponga el sol.",
          "With its different layout options, this track, designed especially for group races, puts you in the shoes of a real Formula 1 driver. Enjoy racing your rivals or beating your own record. All our sessions are timed and the track is lit so you can keep enjoying the speed after sunset.",
          "Несколько вариантов трассы, созданной специально для групповых гонок, перенесут вас в кожу настоящего пилота Формулы 1. Соревнуйтесь с соперниками или бейте свой рекорд. Все заезды с хронометражем, а освещение позволяет гонять и после заката."
        ),
        L(
          "Y los más peques podrán pilotar en nuestra pista infantil desde los 6 años de edad o disfrutar con sus padres de nuestros espectaculares karts de dos plazas.",
          "The little ones can drive on our children's track from 6 years old or enjoy our spectacular two-seater karts with their parents.",
          "Малыши смогут ездить на нашей детской трассе с 6 лет или прокатиться с родителями на зрелищных двухместных картах."
        ),
        L(
          "Nuestro cualificado equipo humano supervisará en todo momento tu presencia en pista para que tú y tus acompañantes solo os preocupéis de dos cosas: acelerar y divertiros al máximo. ¿A qué esperas para sentir el olor a gasolina?",
          "Our qualified team will supervise you on track at all times so that you and your companions only have to worry about two things: accelerating and having as much fun as possible. What are you waiting for to smell the petrol?",
          "Наша квалифицированная команда всё время следит за трассой, чтобы вы и ваши спутники думали лишь о двух вещах: ускоряться и веселиться по максимуму. Чего вы ждёте — почувствуйте запах бензина!"
        )
      ],
      badge: L("Con flota nueva de kartings este 2024", "With a brand-new kart fleet in 2024", "Новый парк картов в 2024 году"),
      paddock: {
        t: L("Paddock Bar Kart&Fun Estepona", "Paddock Bar Kart&Fun Estepona", "Paddock Bar Kart&Fun Estepona"),
        p: [
          L(
            "Disponemos de espacio de ocio y esparcimiento familiar en un ambiente racing para que disfrutes de tu estancia en nuestro circuito de karting en Estepona.",
            "We have a leisure and family area in a racing atmosphere so you can enjoy your time at our karting circuit in Estepona.",
            "У нас есть зона отдыха для всей семьи в гоночной атмосфере, чтобы ваше время на трассе в Эстепоне прошло приятно."
          ),
          L(
            "Nuestro Paddock Bar es el corazón de Kart&Fun. Todo empieza y termina aquí, desde la información y adquisición de tickets hasta la tertulia después de la carrera, disfrutando de nuestro centro de ocio o viendo las habilidades en pista de amigos y familiares mientras desayunamos, tomamos el aperitivo o merendamos en nuestra magnífica terraza.",
            "Our Paddock Bar is the heart of Kart&Fun. Everything starts and ends here, from information and ticket purchase to the chat after the race, enjoying our leisure centre or watching friends and family on track while we have breakfast, an aperitif or an afternoon snack on our magnificent terrace.",
            "Paddock Bar — сердце Kart&Fun. Здесь всё начинается и заканчивается: от информации и покупки билетов до разговоров после гонки — в нашем центре отдыха или наблюдая за друзьями и близкими на трассе за завтраком, аперитивом или полдником на великолепной террасе."
          ),
          L(
            "Cualquier día del año, Paddock Bar está abierto para todos aquellos que quieran disfrutar de nuestras especialidades, con el mismo horario del circuito Kart&Fun Estepona.",
            "Every day of the year, Paddock Bar is open to anyone who wants to enjoy our specialities, with the same hours as the Kart&Fun Estepona circuit.",
            "В любой день года Paddock Bar открыт для всех желающих попробовать наши фирменные блюда — в те же часы, что и трасса Kart&Fun Estepona."
          )
        ]
      },
      sunset: {
        t: L("Una tarde cualquiera llena de alegría", "An ordinary afternoon full of joy", "Обычный вечер, полный радости"),
        p: L(
          "Este es el espectacular atardecer que se puede apreciar en nuestro circuito de Estepona durante los entrenamientos de nuestra escuela de conducción de Karting.",
          "This is the spectacular sunset you can see at our Estepona circuit during the training sessions of our karting driving school.",
          "Таким потрясающим бывает закат на нашей трассе в Эстепоне во время тренировок нашей картинг-школы."
        ),
        video: "jIeKa98ldtg"
      },
      cta: {
        t: L("¿A qué esperas?", "What are you waiting for?", "Чего вы ждёте?"),
        p: L(
          "Disfrutar del Karting en Estepona es una de las actividades más extremas que puedes encontrar. Una experiencia para compartir en familia o amigos.",
          "Karting in Estepona is one of the most extreme activities you can find. An experience to share with family or friends.",
          "Картинг в Эстепоне — одно из самых экстремальных занятий, которые можно найти. Впечатление, которым приятно делиться с семьёй и друзьями."
        )
      },
      extras: [
        L("Nuevos karts 270cc", "New 270cc karts", "Новые карты 270cc"),
        L("Vistas de Estepona", "Views of Estepona", "Виды Эстепоны"),
        L("Galería", "Gallery", "Галерея")
      ],
      whyDiff: L(
        "En el circuito de Estepona las carreras son de 12 vueltas (en lugar de 15) porque es más largo que el de Málaga.",
        "At the Estepona circuit races are 12 laps (instead of 15) because it is longer than the Málaga circuit.",
        "На трассе в Эстепоне гонки идут 12 кругов (вместо 15), потому что она длиннее малагской."
      )
    }
  };

  KF.circuitsCommon = {
    booking: L(
      "¡CONTACTA CON NOSOTROS Y RESERVA PISTA! La reserva previa es recomendada, pero no obligatoria.",
      "CONTACT US AND BOOK THE TRACK! Booking in advance is recommended, but not compulsory.",
      "СВЯЖИТЕСЬ С НАМИ И ЗАБРОНИРУЙТЕ ТРАССУ! Предварительная бронь рекомендуется, но не обязательна."
    ),
    bookingEstepona: L("Teléfono de reservas:", "Reservations phone:", "Телефон для брони:")
  };

  /* ---------- Карты и тарифы ---------- */
  KF.karts = [
    {
      id: "comp", cc: "420cc", color: "#ff3b3b",
      name: L("Kart Competición", "Competition Kart", "Карт «Competición»"),
      req: L("Mayor de 18 años", "Over 18", "Старше 18 лет"),
      form: L("KART COMPETICIÓN 420cc (+18 años o superior a 160cm)", "COMPETITION KART 420cc (18+ or taller than 160cm)", "КАРТ COMPETICIÓN 420cc (18+ или рост выше 160 см)"),
      prices: [40, 70, 95]
    },
    {
      id: "ext", cc: "270cc", color: "#c6ff2e",
      name: L("Kart Extreme", "Extreme Kart", "Карт «Extreme»"),
      req: L("+15 años o +1,60 m", "15+ or over 1.60 m", "15+ или рост выше 1,60 м"),
      form: L("KART EXTREME 270cc (+15 años o superior a 160cm)", "EXTREME KART 270cc (15+ or taller than 160cm)", "КАРТ EXTREME 270cc (15+ или рост выше 160 см)"),
      prices: [25, 45, 60]
    },
    {
      id: "jun", cc: "160cc", color: "#ffd23f",
      name: L("Kart Junior", "Junior Kart", "Карт «Junior»"),
      req: L("Estatura entre 1,45 m y 1,60 m · edad aprox. +10 a 14 años", "Height 1.45–1.60 m · approx. age 10 to 14", "Рост 1,45–1,60 м · примерно 10–14 лет"),
      form: L("KART JUNIOR 160cc (Estatura entre 1.45 y 1.60m)", "JUNIOR KART 160cc (height between 1.45 and 1.60 m)", "КАРТ JUNIOR 160cc (рост от 1,45 до 1,60 м)"),
      prices: [20, 36, 50]
    },
    {
      id: "bip", cc: "270cc", color: "#46b0ff",
      name: L("Kart Biplaza", "Two-seater Kart", "Двухместный карт «Biplaza»"),
      req: L("+18 años · piloto adulto acompañado de niño", "18+ · adult driver with a child", "18+ · взрослый пилот с ребёнком"),
      form: L("KART BIPLAZA (Piloto adulto +18 años acompañado de niño)", "TWO-SEATER KART (adult driver 18+ accompanied by a child)", "ДВУХМЕСТНЫЙ КАРТ (взрослый пилот 18+ с ребёнком)"),
      prices: [30]
    },
    {
      id: "inf", cc: "35cc", color: "#ff7ad9",
      name: L("Kart Infantil (Pista Infantil)", "Kids' Kart (Kids' Track)", "Детский карт (детская трасса)"),
      req: L("Estatura entre 1,20 m y 1,45 m · edad aprox. 5 a 10 años", "Height 1.20–1.45 m · approx. age 5 to 10", "Рост 1,20–1,45 м · примерно 5–10 лет"),
      form: L("KART INFANTIL 35cc (+5 años entre 1.20 y 1.45 m)", "KIDS' KART 35cc (5+ years, 1.20 to 1.45 m)", "ДЕТСКИЙ КАРТ 35cc (5+ лет, рост 1,20–1,45 м)"),
      prices: [15, 27, 40]
    }
  ];

  KF.tarifas = {
    hoursTitle: L("Horarios y Tarifas", "Opening hours and prices", "Часы работы и тарифы"),
    hours: L("Lunes a domingo de 11:00 a 21:00", "Monday to Sunday, 11:00 to 21:00", "С понедельника по воскресенье, 11:00–21:00"),
    walkin: L("SE ATIENDE SIN RESERVA", "NO BOOKING NEEDED", "БЕЗ ПРЕДВАРИТЕЛЬНОЙ БРОНИ"),
    bookOnly: L(
      "Eventos, carreras especiales para grupos de adultos y cumpleaños bajo reserva en el 951 13 69 18",
      "Events, special races for adult groups and birthdays by booking on 951 13 69 18",
      "Мероприятия, особые гонки для групп взрослых и дни рождения — по брони: 951 13 69 18"
    ),
    session: L("Sesión de 8 minutos", "8-minute session", "Заезд 8 минут"),
    perSession: L("/ sesión", "/ session", "/ заезд"),
    sessions: [
      L("1 SESIÓN", "1 SESSION", "1 ЗАЕЗД"),
      L("2 SESIONES", "2 SESSIONS", "2 ЗАЕЗДА"),
      L("3 SESIONES", "3 SESSIONS", "3 ЗАЕЗДА")
    ],
    biplazaNote: L(
      "Piloto adulto mayor de 18 años acompañado de niño",
      "Adult driver over 18 accompanied by a child",
      "Взрослый пилот старше 18 лет с ребёнком"
    ),
    sizeNote: L(
      "Nuestros monitores tienen decisión final sobre cualquier duda de tamaño.",
      "Our instructors have the final say on any doubt about size.",
      "Последнее слово по любым вопросам о росте — за нашими инструкторами."
    ),
    groupsIntro: L(
      "La mayor diversión, realiza carreras de karting en grupo con tus acompañantes y amigos. Grupo mínimo de 6 personas (necesarias para realizar la reserva). Disponemos de 3 modalidades de carreras a elegir MINI GP y GRAN PREMIO.",
      "The greatest fun: race karts as a group with your companions and friends. Minimum group of 6 people (needed to make the booking). We have 3 race formats to choose from, MINI GP and GRAN PREMIO.",
      "Лучшее веселье — групповые гонки с друзьями и спутниками. Группа минимум 6 человек (необходимо для брони). Доступно 3 формата гонок на выбор: MINI GP и GRAN PREMIO."
    ),
    groupsTitle: L("Carreras Extreme para grupos", "Extreme races for groups", "Extreme-гонки для групп"),
    groupMin: L("Mínimo 10 personas", "Minimum 10 people", "Минимум 10 человек"),
    perPerson: L("/ persona", "/ person", "/ человек"),
    lapsNote: L(
      "En el circuito de Estepona son 12 vueltas debido a que es mas largo que el circuito de Málaga.",
      "At the Estepona circuit it is 12 laps because it is longer than the Málaga circuit.",
      "На трассе в Эстепоне 12 кругов, так как она длиннее малагской."
    ),
    practice: L("5 minutos de entrenos libres", "5 minutes of free practice", "5 минут свободной практики"),
    quali: L("5 minutos de clasificación", "5 minutes of qualifying", "5 минут квалификации"),
    raceLine: (n) => L(`Carrera de ${n} vueltas*`, `${n}-lap race*`, `Гонка ${n} кругов*`),
    preLine: (n) => L(`Prefinal de ${n} vueltas*`, `${n}-lap semi-final*`, `Предфинал ${n} кругов*`),
    finalLine: (n) => L(`Final de ${n} vueltas*`, `${n}-lap final*`, `Финал ${n} кругов*`),
    modes: [
      { id: "mini270", name: "Mini GP", cc: "270cc", price: 45, final: false },
      { id: "gp270", name: "Gran Premio", cc: "270cc", price: 60, final: true },
      { id: "mini420", name: "Mini GP", cc: "420cc", price: 70, final: false },
      { id: "gp420", name: "Gran Premio", cc: "420cc", price: 95, final: true }
    ],
    perks: [
      { t: L("Las mejores experiencias", "The best experiences", "Лучшие впечатления"), p: L("Con los precios más asequibles", "At the most affordable prices", "По самым доступным ценам") },
      { t: L("Kartings de última generación", "Latest-generation karts", "Карты последнего поколения"), p: L("Con un mantenimiento constante", "With constant maintenance", "С постоянным обслуживанием") },
      { t: L("Con amigos o familia", "With friends or family", "С друзьями или семьёй"), p: L("Puedes consultar para anotarte con más corredores", "You can ask to join up with more drivers", "Можно уточнить, как присоединиться к другим гонщикам") },
      { t: L("Fotografías para el recuerdo", "Photos to remember", "Фото на память"), p: L("Nuestro fotógrafo te mostrará tus mejores fotos*  (*Se pagan aparte)", "Our photographer will show you your best photos*  (*Paid separately)", "Наш фотограф покажет ваши лучшие снимки*  (*Оплачиваются отдельно)") }
    ]
  };

  /* ---------- Цены дней рождения (с /celebraciones-malaga) ---------- */
  KF.birthday = {
    title: L("Los cumpleaños más divertidos", "The most fun birthdays", "Самые весёлые дни рождения"),
    sub: L("Cumpleaños infantil (de 7 a 14 años)", "Children's birthday (ages 7 to 14)", "Детский день рождения (7–14 лет)"),
    intro: L(
      "No hay mejor manera de celebrar un cumpleaños que disfrutando de nuestra pista de karting y nuestras instalaciones de ocio. Celebra de forma divertida y amena tu cumpleaños o los de tus hijos y amigos en nuestras pistas infantiles o de adultos. Disponemos de todo lo necesario para que se convierta en un día inolvidable de ocio y diversión para grupos.",
      "There is no better way to celebrate a birthday than enjoying our karting track and leisure facilities. Celebrate your birthday, or your children's and friends', in a fun and relaxed way on our children's or adult tracks. We have everything needed to make it an unforgettable day of leisure and fun for groups.",
      "Лучший способ отметить день рождения — наша картинг-трасса и зона отдыха. Празднуйте свой день рождения или праздник детей и друзей весело и легко на детской или взрослой трассе. У нас есть всё, чтобы день стал незабываемым для компании."
    ),
    stepsTitle: L("Una experiencia única para los más pequeños", "A unique experience for the little ones", "Уникальный опыт для самых маленьких"),
    steps: [
      { t: L("Recepción", "Reception", "Встреча"), p: L("Hora señalada para inicio del cumpleaños (15 minutos de cortesía).", "Scheduled start time of the birthday (15 minutes' grace).", "Назначенное время начала праздника (15 минут допуска).") },
      { t: L("Toma de contacto", "Briefing", "Знакомство"), p: L("El monitor explica el funcionamiento de los karts y las normas del Karting.", "The instructor explains how the karts work and the karting rules.", "Инструктор объясняет, как устроены карты, и правила картинга.") },
      { t: L("2 Sesiones de 8 minutos", "2 sessions of 8 minutes", "2 заезда по 8 минут"), p: L("1ª y 2ª sesión de 8 minutos de duración en la pista de infantil para kart infantiles y en la de adultos para kart junior. Se realizará en grupos de hasta 10 karts.", "1st and 2nd 8-minute session on the children's track for kids' karts and on the adult track for junior karts. In groups of up to 10 karts.", "1-й и 2-й заезд по 8 минут: на детской трассе для детских картов и на взрослой для картов Junior. Группами до 10 картов.") },
      { t: L("Ceremonia de podium", "Podium ceremony", "Церемония на подиуме"), p: L("Medalla de oro para cada niño y botella de champán para el grupo.", "A gold medal for every child and a bottle of champagne for the group.", "Золотая медаль каждому ребёнку и бутылка шампанского для группы.") }
    ],
    weekdays: L("DE LUNES A VIERNES", "MONDAY TO FRIDAY", "С ПОНЕДЕЛЬНИКА ПО ПЯТНИЦУ"),
    sundays: L("DOMINGOS Y FESTIVOS", "SUNDAYS AND PUBLIC HOLIDAYS", "ВОСКРЕСЕНЬЯ И ПРАЗДНИКИ"),
    rows: [
      { id: "inf", name: L("KART INFANTIL", "KIDS' KART", "ДЕТСКИЙ КАРТ"), h: L("hasta 1,45 m de estatura", "up to 1.45 m tall", "рост до 1,45 м"), week: 25, sun: 27 },
      { id: "jun", name: L("KART JUNIOR", "JUNIOR KART", "КАРТ JUNIOR"), h: L("hasta 1,60 m de estatura", "up to 1.60 m tall", "рост до 1,60 м"), week: 35, sun: 40 },
      { id: "ext", name: L("KART EXTREME", "EXTREME KART", "КАРТ EXTREME"), h: L("más de 1,60 m de estatura", "over 1.60 m tall", "рост выше 1,60 м"), week: 45, sun: 50 }
    ],
    perChild: L("por niño", "per child", "за ребёнка"),
    otherTitle: L("Para los más pequeños otras opciones:", "Other options for the little ones:", "Для самых маленьких есть и другие варианты:"),
    biplaza: { price: 40, label: L("por niño (KART BIPLAZA)", "per child (TWO-SEATER KART)", "за ребёнка (ДВУХМЕСТНЫЙ КАРТ)") },
    infoTitle: L("INFORMACIÓN ADICIONAL:", "ADDITIONAL INFORMATION:", "ДОПОЛНИТЕЛЬНАЯ ИНФОРМАЦИЯ:"),
    info: [
      L("Mínimo 6 niños.", "Minimum 6 children.", "Минимум 6 детей."),
      L("Duración aprox. del evento: 1 hora.", "Approx. event duration: 1 hour.", "Примерная длительность: 1 час."),
      L("ROPA: Se requiere zapato cerrado (preferentemente deportivo).", "CLOTHING: closed shoes required (preferably trainers).", "ОДЕЖДА: нужна закрытая обувь (лучше спортивная)."),
      L("No se incluye tarta de cumpleaños.", "Birthday cake not included.", "Праздничный торт не входит.")
    ],
    formTitle: L("Haz tu reserva de Cumpleaños infantil ahora mismo:", "Book your children's birthday right now:", "Забронируйте детский день рождения прямо сейчас:")
  };

  /* ---------- События ---------- */
  KF.events = {
    intro: {
      t: L("El lugar perfecto para celebraciones.", "The perfect place for celebrations.", "Идеальное место для праздников."),
      p: L("Un centro de diversión, aprendizaje y preparado para todos los eventos.", "A centre of fun and learning, ready for every kind of event.", "Центр развлечений и обучения, готовый к любым мероприятиям.")
    },
    cards: {
      despedidas: {
        t: L("Despedidas de soltero", "Stag & hen parties", "Мальчишники и девичники"),
        p: L("Nuestros clientes se lo pasan genial, compitiendo al máximo y riéndose como pocas veces en un momento de tanta alegría se convierte en inolvidable.", "Our customers have a great time, competing flat out and laughing like rarely before; a moment of such joy becomes unforgettable.", "Наши клиенты отлично проводят время: соревнуются на пределе и смеются, как редко бывает, — момент такой радости становится незабываемым.")
      },
      cumple: {
        t: L("Celebraciones de cumpleaños", "Birthday celebrations", "Дни рождения"),
        p: L("La emoción invade a niños al tomar el volante de un karting, convirtiendo cada carrera en una aventura electrizante y unida para recordar.", "Excitement takes over children when they take the wheel of a kart, turning every race into an electrifying shared adventure to remember.", "Дети переполнены эмоциями, когда садятся за руль карта, — каждая гонка превращается в яркое общее приключение на память.")
      },
      team: {
        t: L("Team Building", "Team Building", "Тимбилдинг"),
        p: L("Un evento que unifica grupos, con situaciones de adrenalina que conllevan una mejora de relaciones para el día a día de nuestros trabajos.", "An event that unites groups, with adrenaline-filled situations that improve relationships for our day-to-day work.", "Мероприятие, объединяющее группы: адреналин улучшает отношения в повседневной работе.")
      },
      escuela: {
        t: L("Escuela de pilotos", "Driving school", "Школа пилотов"),
        p: L("La escuela de pilotos pequeños que se toman muy en serio la competición y nos sorprenden cada vez con mejores resultados.", "The school for young drivers who take competition very seriously and surprise us every time with better results.", "Школа юных пилотов, которые очень серьёзно относятся к соревнованиям и каждый раз удивляют нас всё лучшими результатами.")
      },
      reserva: {
        t: L("Formulario de reserva", "Booking form", "Форма бронирования"),
        p: L("Estamos aplicando directamente la reserva online para poder ahorrar tiempo y facilitar el proceso de pago.", "We are applying online booking directly to save time and make the payment process easier.", "Мы внедряем онлайн-бронирование напрямую, чтобы экономить время и упростить оплату.")
      },
      info: {
        t: L("¿Nos conoces?", "Do you know us?", "Знакомы с нами?"),
        p: L("Descubre Kart&Fun, el epicentro del karting en Málaga, donde la pasión por la velocidad y la diversión se encuentran.", "Discover Kart&Fun, the epicentre of karting in Málaga, where passion for speed and fun meet.", "Откройте для себя Kart&Fun — эпицентр картинга в Малаге, где встречаются страсть к скорости и веселье.")
      }
    },
    despedidas: {
      title: L("Despedidas de Soltero con karting en Málaga", "Stag & hen parties with karting in Málaga", "Мальчишники и девичники с картингом в Малаге"),
      lead: L("La Adrenalina como Invitado de Honor en Tu Despedida", "Adrenaline as the guest of honour at your party", "Адреналин — почётный гость вашей вечеринки"),
      p: [
        L("¡Haz que el adiós a la soltería sea épico en Kart&Fun!", "Make saying goodbye to single life epic at Kart&Fun!", "Сделайте прощание с холостяцкой жизнью эпичным в Kart&Fun!"),
        L("¿Planeando una despedida de soltero memorable en la Costa del Sol? Dale un giro emocionante al evento con una experiencia de karting llena de adrenalina y diversión en Kart&Fun.", "Planning a memorable stag or hen party on the Costa del Sol? Give the event an exciting twist with a karting experience full of adrenaline and fun at Kart&Fun.", "Планируете запоминающуюся вечеринку на Коста-дель-Соль? Добавьте событию остроты картингом, полным адреналина и веселья, в Kart&Fun.")
      ],
      formatsTitle: L("Tenemos 2 formatos de carreras", "We have 2 race formats", "У нас 2 формата гонок"),
      formats: [
        {
          t: L("Mini Gran Premio", "Mini Grand Prix", "Мини Гран-при"),
          items: [
            L("5 minutos de entrenamiento libres.", "5 minutes of free practice.", "5 минут свободной практики."),
            L("5 minutos de entrenamientos cronometrados.", "5 minutes of timed practice.", "5 минут хронометрируемой тренировки."),
            L("Carrera a 12 vueltas en el circuito de Estepona.", "12-lap race at the Estepona circuit.", "Гонка на 12 кругов на трассе в Эстепоне."),
            L("Carrera a 15 vueltas en el circuito de Málaga.", "15-lap race at the Málaga circuit.", "Гонка на 15 кругов на трассе в Малаге.")
          ]
        },
        {
          t: L("Gran Premio", "Grand Prix", "Гран-при"),
          items: [
            L("5 minutos de entrenamiento libres.", "5 minutes of free practice.", "5 минут свободной практики."),
            L("5 minutos de entrenamientos cronometrados.", "5 minutes of timed practice.", "5 минут хронометрируемой тренировки."),
            L("Carrera a 24 vueltas en el circuito de Estepona.", "24-lap race at the Estepona circuit.", "Гонка на 24 круга на трассе в Эстепоне."),
            L("Carrera a 30 vueltas en el circuito de Málaga.", "30-lap race at the Málaga circuit.", "Гонка на 30 кругов на трассе в Малаге.")
          ]
        }
      ],
      blocks: [
        {
          t: L("Un Evento para Recordar", "An Event to Remember", "Событие, которое запомнится"),
          p: [L("Despídete de la soltería con una actividad que será recordada por años.", "Say goodbye to single life with an activity that will be remembered for years.", "Простись с холостяцкой жизнью занятием, которое запомнится на годы.")]
        },
        {
          t: L("Una Despedida de Soltero a Toda Velocidad", "A Stag/Hen Party at Full Speed", "Вечеринка на полной скорости"),
          p: [L("La búsqueda de una despedida de soltero única puede ser un desafío. Pero en Kart&Fun, dejamos atrás lo convencional para ofrecerte una competición amistosa pero feroz en la pista de karts.", "Finding a unique stag or hen party can be a challenge. But at Kart&Fun we leave the conventional behind to offer you a friendly but fierce competition on the kart track.", "Найти уникальную вечеринку непросто. Но в Kart&Fun мы оставляем обыденное позади и предлагаем дружеское, но жаркое соревнование на картинг-трассе.")],
          list: [
            L("Emoción y adrenalina garantizada en un ambiente seguro y controlado.", "Guaranteed excitement and adrenaline in a safe, controlled environment.", "Гарантированные эмоции и адреналин в безопасной, контролируемой обстановке."),
            L("Rivalidad sana \"en la pista\" donde podrás competir con tus amigos a fondo.", "Healthy rivalry \"on the track\" where you can compete flat out with your friends.", "Здоровое соперничество «на трассе», где можно бороться с друзьями на полную."),
            L("Variedad de karts y competiciones para todos los niveles de habilidad y emoción.", "A variety of karts and competitions for every level of skill and excitement.", "Разнообразие картов и соревнований для любого уровня мастерства и азарта.")
          ],
          lead: L("Aquí tienes una razón para incluirnos en tu lista de actividades:", "Here is a reason to put us on your list of activities:", "Вот причина включить нас в ваш список занятий:")
        },
        {
          t: L("Última parada: matrimonio", "Last stop: marriage", "Последняя остановка: брак"),
          p: [L("Antes del \"sí, quiero\", da el \"sí, puedo\" en Kart&Fun Málaga. Atrévete a liderar la pista en una despedida de soltero que promete velocidad, adrenalina y, sobre todo, una gran fiesta con los amigos.", "Before \"I do\", say \"I can\" at Kart&Fun Málaga. Dare to lead the track at a party that promises speed, adrenaline and above all a great celebration with friends.", "Перед «да, согласен» скажи «да, могу» в Kart&Fun Málaga. Рискни возглавить трассу на вечеринке, обещающей скорость, адреналин и, главное, отличный праздник с друзьями.")]
        },
        {
          t: L("Diversión a toda velocidad", "Fun at full speed", "Веселье на полной скорости"),
          p: [
            L("Vive la emoción de la despedida de soltero en las pistas de Kart&Fun Málaga. Con nuestros karts de última generación y una pista que desafía tus límites, garantizamos risas y adrenalina en cada curva.", "Live the excitement of the party on the Kart&Fun Málaga tracks. With our latest-generation karts and a track that challenges your limits, we guarantee laughs and adrenaline in every corner.", "Почувствуйте азарт вечеринки на трассах Kart&Fun Málaga. С картами последнего поколения и трассой, бросающей вызов вашим пределам, мы гарантируем смех и адреналин в каждом повороте."),
            L("Eleva la experiencia de camaradería a máxima velocidad y crea recuerdos que perdurarán más allá del asfalto.", "Take the camaraderie to top speed and create memories that last beyond the asphalt.", "Доведите дружеский дух до максимальной скорости и создайте воспоминания, которые переживут асфальт.")
          ]
        },
        {
          t: L("Organiza la Despedida Perfecta", "Organise the Perfect Party", "Организуйте идеальную вечеринку"),
          p: [
            L("Simplifica la planificación de la despedida con nuestra ayuda experta. Con una llamada, diseñaremos un evento que hable por sí solo:", "Simplify planning with our expert help. With one call we will design an event that speaks for itself:", "Упростите планирование с нашей помощью. Одним звонком мы создадим событие, которое говорит само за себя:"),
            L("Desde carreras trepidantes hasta momentos de relajación y celebración, todo a medida para el novio y su equipo.", "From thrilling races to moments of relaxation and celebration, all tailor-made for the groom and his crew.", "От захватывающих гонок до моментов отдыха и праздника — всё по мерке для жениха и его команды.")
          ]
        }
      ],
      formTitle: L("Haz tu reserva de Despedida de Soltero ahora mismo:", "Book your stag/hen party right now:", "Забронируйте вечеринку прямо сейчас:")
    },
    team: {
      title: L("Team Building con karting en Málaga", "Team Building with karting in Málaga", "Тимбилдинг с картингом в Малаге"),
      lead: L("Donde los equipos se convierten en campeones", "Where teams become champions", "Где команды становятся чемпионами"),
      blocks: [
        {
          t: L("Dinámica de equipo y adrenalina", "Team dynamics and adrenaline", "Командная динамика и адреналин"),
          p: [L("¿Buscas una actividad de team building que fomente la competitividad sana, la motivación y la cohesión de grupo? Descubre cómo las carreras de karts en Kart & Fun son la elección perfecta para tu próximo evento empresarial en Málaga y Estepona.", "Looking for a team building activity that fosters healthy competitiveness, motivation and group cohesion? Discover how kart racing at Kart & Fun is the perfect choice for your next corporate event in Málaga and Estepona.", "Ищете тимбилдинг, развивающий здоровый азарт, мотивацию и сплочённость? Узнайте, почему гонки на картах в Kart & Fun — идеальный выбор для вашего следующего корпоратива в Малаге и Эстепоне.")]
        },
        {
          t: L("Paquetes de Team Building Personalizados", "Customised Team Building Packages", "Индивидуальные тимбилдинг-пакеты"),
          list: [
            L("Reserva del Circuito (Consultar condiciones): disponibilidad para reservar el karting completo por uno o varios días.", "Track hire (ask for conditions): availability to book the whole karting circuit for one or several days.", "Аренда трассы (условия уточняйте): можно забронировать весь картинг на один или несколько дней."),
            L("Asesoramiento personalizado para organizar tu evento de principio a fin.", "Personalised advice to organise your event from start to finish.", "Персональные консультации по организации события от начала до конца."),
            L("Actividades Adicionales: trabajamos contigo para diseñar actividades que refuercen los objetivos de tu equipo.", "Additional activities: we work with you to design activities that reinforce your team's goals.", "Дополнительные активности: вместе с вами разрабатываем занятия, поддерживающие цели вашей команды."),
            L("Precios Competitivos: ofrecemos tarifas adaptadas a las necesidades de tu empresa, sin sacrificar la calidad y la diversión.", "Competitive prices: we offer rates adapted to your company's needs without sacrificing quality and fun.", "Конкурентные цены: тарифы под нужды вашей компании без ущерба для качества и веселья.")
          ]
        },
        {
          t: L("¿Listo para el Gran Premio de Team Building?", "Ready for the Team Building Grand Prix?", "Готовы к Гран-при тимбилдинга?"),
          p: [L("Contacta con nosotros para empezar a planificar un evento de team building que tus empleados no olvidarán. Nuestro equipo está listo para ayudarte a cada paso del camino.", "Contact us to start planning a team building event your employees will never forget. Our team is ready to help you every step of the way.", "Свяжитесь с нами, чтобы начать планировать тимбилдинг, который сотрудники не забудут. Наша команда поможет на каждом шаге.")]
        },
        {
          t: L("Un Evento de Team Building que Cruza la Meta", "A Team Building Event that Crosses the Finish Line", "Тимбилдинг, пересекающий финишную черту"),
          p: [L("Las actividades rutinarias pueden hacer que cualquier equipo caiga en la monotonía. Es hora de cambiar de marcha y llevar a tus empleados a una experiencia que combine competición y trabajo en equipo en un ambiente lleno de energía y entusiasmo.", "Routine activities can make any team fall into monotony. It is time to change gear and take your employees to an experience that combines competition and teamwork in an atmosphere full of energy and enthusiasm.", "Рутина может усыпить любую команду. Пора переключить передачу и дать сотрудникам опыт, сочетающий соревнование и командную работу в атмосфере энергии и энтузиазма.")],
          lead: L("Nuestro circuito ofrece:", "Our circuit offers:", "Наша трасса предлагает:"),
          list: [
            L("Carreras de karts que potencian la competitividad y el espíritu de equipo.", "Kart races that boost competitiveness and team spirit.", "Гонки на картах, развивающие азарт и командный дух."),
            L("Un ambiente divertido y seguro, ideal para la superación personal y colectiva.", "A fun and safe environment, ideal for personal and collective improvement.", "Весёлая и безопасная обстановка, идеальная для личного и командного роста."),
            L("Flexibilidad para traer tu propio catering o coordinarlo a través de nosotros.", "Flexibility to bring your own catering or arrange it through us.", "Можно привезти свой кейтеринг или заказать через нас.")
          ]
        }
      ],
      formTitle: L("Haz tu reserva de Team Building ahora mismo:", "Book your Team Building right now:", "Забронируйте тимбилдинг прямо сейчас:")
    }
  };

  /* ---------- Школа ---------- */
  KF.escuela = {
    title: L("Escuela de Karting en Estepona", "Karting School in Estepona", "Картинг-школа в Эстепоне"),
    years: L("ESCUELA DE KARTING 2017-2024", "KARTING SCHOOL 2017-2024", "КАРТИНГ-ШКОЛА 2017–2024"),
    philosophy: [
      L("En Kart&Fun sabemos que la temprana práctica de un deporte como el karting es muy beneficiosa para los niños que la realizan. Gracias a este deporte, nuestros pequeños pilotos van formándose como personas y adquiriendo hábitos de cara al futuro: disciplina, esfuerzo, socialización, respeto, trabajo en equipo… Todas ellas, y alguna más, deben enseñarse y entrenarse no solo en sus respectivas escuelas, sino también fuera del ámbito escolar. En nuestra escuela, desarrollarán también unas habilidades y educación al volante que les proporcionarán un plus de seguridad cuando, años más tarde, les llegue el momento de conducir por la vía pública.",
        "At Kart&Fun we know that practising a sport like karting early is very beneficial for children. Thanks to this sport our young drivers develop as people and acquire habits for the future: discipline, effort, socialising, respect, teamwork… All of these, and more, must be taught and trained not only in their own schools but also outside the school environment. In our school they will also develop driving skills and road education that give them extra safety when, years later, it is time to drive on public roads.",
        "В Kart&Fun мы знаем, что ранние занятия таким спортом, как картинг, очень полезны детям. Благодаря ему наши юные пилоты растут как личности и приобретают привычки на будущее: дисциплину, усердие, общительность, уважение, умение работать в команде… Всему этому нужно учить и тренировать не только в школе, но и вне её. В нашей школе дети также разовьют навыки и культуру вождения, которые добавят безопасности, когда спустя годы им придётся ездить по дорогам общего пользования."),
      L("Así pues, nuestra filosofía va más allá de impartir cursos de karting para todos los niveles y por eso, ponemos en marcha nuestra «Escuela de Conducción», la cual no persigue únicamente un objetivo deportivo, sino que lo combina con propósitos académicos y sociales para que todos los niños desarrollen unos conocimientos que les serán muy útiles a lo largo de su vida.",
        "So our philosophy goes beyond giving karting courses for all levels, which is why we run our \"Driving School\", which pursues not only a sporting goal but combines it with academic and social purposes so that all children develop knowledge that will be very useful throughout their lives.",
        "Наша философия шире, чем просто курсы картинга для всех уровней, поэтому мы запустили «Школу вождения»: у неё не только спортивная цель — она сочетает спорт с учебными и социальными задачами, чтобы все дети получили знания, полезные на всю жизнь.")
    ],
    welcomeTitle: L("Bienvenido a la Escuela de Karting", "Welcome to the Karting School", "Добро пожаловать в картинг-школу"),
    welcome: [
      L("En Kart&Fun nos enorgullecemos de ofrecer una experiencia formativa, emocionante y dinámica para entusiastas del karting de todas las edades.", "At Kart&Fun we are proud to offer an educational, exciting and dynamic experience for karting enthusiasts of all ages.", "В Kart&Fun мы гордимся тем, что предлагаем познавательный, захватывающий и динамичный опыт для любителей картинга любого возраста."),
      L("Nuestra escuela de karting en Estepona proporciona una variedad de cursos adaptados a diferentes niveles de habilidad, desde principiantes hasta pilotos avanzados.", "Our karting school in Estepona offers a variety of courses adapted to different skill levels, from beginners to advanced drivers.", "Наша картинг-школа в Эстепоне предлагает разные курсы для разных уровней — от новичков до опытных пилотов.")
    ],
    modesTitle: L("Modalidades de Contratación", "Payment options", "Варианты оплаты"),
    modes: [
      L("Pago por clases sueltas", "Pay per single class", "Оплата разовых занятий"),
      L("Pago mensual completo", "Full monthly payment", "Полная ежемесячная оплата")
    ],
    modesNote: L(
      "Nota importante: en caso de pago mensual, las clases solo se descontarán en el mes siguiente si se suspenden por lluvia.",
      "Important note: with monthly payment, classes are only deducted the following month if they are cancelled because of rain.",
      "Важно: при ежемесячной оплате занятия, отменённые из-за дождя, засчитываются только в следующем месяце."
    ),
    scheduleTitle: L("CIRCUITO DE ESTEPONA — Horarios Escuela y precios", "ESTEPONA CIRCUIT — School schedules and prices", "ТРАССА В ЭСТЕПОНЕ — расписание и цены школы"),
    guarantee: L("Configuración instantánea, satisfacción total o le devolvemos su dinero.", "Instant setup, total satisfaction or your money back.", "Мгновенная настройка, полное удовлетворение или возврат денег."),
    groups: [
      { g: L("Grupo 1: Inicial Infantil", "Group 1: Beginner Kids", "Группа 1: начальная, дети"), price: "45 / 60", unit: L("pago mensual / clase suelta", "monthly payment / single class", "помесячно / разовое занятие"), when: L("Miércoles de 17:15 a 18:15 h", "Wednesday 17:15 to 18:15", "Среда 17:15–18:15") },
      { g: L("Grupo 2: Inicial Junior / Kart Propio", "Group 2: Beginner Junior / Own Kart", "Группа 2: начальная Junior / свой карт"), price: "45 / 60", unit: L("precio mensual / clase suelta", "monthly price / single class", "помесячно / разовое занятие"), when: L("Miércoles de 18:30 a 19:30 h", "Wednesday 18:30 to 19:30", "Среда 18:30–19:30") },
      { g: L("Grupo 3: Avanzado Kart Propio", "Group 3: Advanced Own Kart", "Группа 3: продвинутая, свой карт"), price: "45 / 60", unit: L("pago mensual / clase suelta", "monthly payment / single class", "помесячно / разовое занятие"), when: L("Jueves de 18:30 a 19:30 h", "Thursday 18:30 to 19:30", "Четверг 18:30–19:30") },
      { g: L("Grupo 3: Kart Extreme", "Group 3: Extreme Kart", "Группа 3: Extreme"), price: "60 / 70", unit: L("pago mensual / clase suelta", "monthly payment / single class", "помесячно / разовое занятие"), when: L("Jueves de 18:30 a 19:30 h", "Thursday 18:30 to 19:30", "Четверг 18:30–19:30"), extra: L("(Junior 45 € / 60 €)", "(Junior €45 / €60)", "(Junior 45 € / 60 €)") },
      { g: L("Grupo 3: Kart Competición", "Group 3: Competition Kart", "Группа 3: Competición"), price: "80 / 100", unit: L("precio por clase", "price per class", "цена за занятие"), when: L("Jueves de 18:30 a 19:30 h", "Thursday 18:30 to 19:30", "Четверг 18:30–19:30"), extra: L("Consultar", "Ask us", "Уточняйте") }
    ],
    infoTitle: L("Información práctica", "Practical information", "Практическая информация"),
    info: [
      { t: L("Lugar de realización", "Venue", "Место проведения"), items: [
        L("Todas nuestras clases se imparten en Kart&Fun Estepona.", "All our classes are held at Kart&Fun Estepona.", "Все занятия проходят в Kart&Fun Estepona."),
        L("Inicial Infantil: niños de edades comprendidas entre 5 y 10 años aproximadamente (estatura máxima 1,40 m).", "Beginner Kids: children aged approximately 5 to 10 (maximum height 1.40 m).", "Начальная, дети: примерно 5–10 лет (рост не более 1,40 м)."),
        L("Inicial Junior & Extreme: niños con estatura superior a 1,40 m.", "Beginner Junior & Extreme: children taller than 1.40 m.", "Начальная Junior и Extreme: дети ростом выше 1,40 м.")
      ] },
      { t: L("Indumentaria", "Clothing", "Одежда"), items: [
        L("Se recomienda ropa deportiva cómoda. El casco se proporcionará en las instalaciones.", "Comfortable sportswear is recommended. The helmet is provided on site.", "Рекомендуется удобная спортивная одежда. Шлем выдают на месте.")
      ] },
      { t: L("Inscripciones", "Enrolment", "Запись"), items: [
        L("Puedes solicitar tu inscripción enviando un email a info@kartfun.es, directamente en las instalaciones de KART&FUN Estepona o al teléfono +34 951 13 69 18.", "You can request enrolment by emailing info@kartfun.es, directly at the KART&FUN Estepona facilities or by phone on +34 951 13 69 18.", "Записаться можно по email info@kartfun.es, прямо на базе KART&FUN Estepona или по телефону +34 951 13 69 18.")
      ] }
    ]
  };

  /* ---------- Информация / Почему Kart&Fun / Карты ---------- */
  KF.why = {
    title: L("¿Por qué escoger Kart&Fun?", "Why choose Kart&Fun?", "Почему выбирают Kart&Fun?"),
    items: [
      { t: L("Flota Renovada", "Renewed fleet", "Обновлённый парк"), p: L("Hemos renovado toda nuestra flota de 270cc y hemos añadido los nuevos Karts de 420cc, disponiendo así de la flota más renovada en la Costa del Sol.", "We have renewed our entire 270cc fleet and added the new 420cc karts, giving us the most up-to-date fleet on the Costa del Sol.", "Мы полностью обновили парк 270cc и добавили новые карты 420cc — самый свежий парк на Коста-дель-Соль.") },
      { t: L("Sensaciones Extremas", "Extreme sensations", "Экстремальные ощущения"), p: L("Nuestros circuitos están diseñados para sacar el máximo rendimiento de nuestros Kartings. Descubre por qué los pilotos profesionales visitan constantemente Kart&Fun.", "Our circuits are designed to get the maximum performance out of our karts. Find out why professional drivers constantly visit Kart&Fun.", "Наши трассы созданы, чтобы раскрыть максимум возможностей картов. Узнайте, почему профессиональные пилоты постоянно приезжают в Kart&Fun.") },
      { t: L("Tu Seguridad primero", "Your safety first", "Ваша безопасность прежде всего"), p: L("Nuestro equipo de mantenimiento está compuesto por personal cualificado y con mucha experiencia. Cada circuito tiene su propio taller donde se revisa nuestra flota de manera constante.", "Our maintenance team is made up of qualified and highly experienced staff. Each circuit has its own workshop where the fleet is checked constantly.", "Наша служба обслуживания — квалифицированные и опытные специалисты. На каждой трассе своя мастерская, где парк постоянно проверяют.") },
      { t: L("Ubicación privilegiada", "Prime location", "Удобное расположение"), p: L("Sin salir de Málaga o Estepona, dispones de los circuitos más divertidos para disfrutar con tus amigos y/o familia para pasar unos momentos inolvidables.", "Without leaving Málaga or Estepona you have the most fun circuits to enjoy with friends and/or family for unforgettable moments.", "Не выезжая из Малаги или Эстепоны, вы получаете самые весёлые трассы, чтобы с друзьями и/или семьёй провести незабываемые мгновения.") },
      { t: L("Un centro de diversión", "A fun centre", "Центр развлечений"), p: L("Cumpleaños, despedidas de soltero, teambuilding son algunas de las actividades grupales, revisa nuestras tarifas para los Mini GP y Gran GP para grupos grandes.", "Birthdays, stag and hen parties and team building are some of the group activities; check our rates for Mini GP and Gran GP for large groups.", "Дни рождения, мальчишники/девичники, тимбилдинг — лишь часть групповых активностей; смотрите наши тарифы Mini GP и Gran GP для больших групп.") }
    ]
  };

  KF.fleet = {
    title: L("Nuestros Karts", "Our Karts", "Наши карты"),
    sub: L("Una flota nueva de Karts 270cc y 420cc", "A new fleet of 270cc and 420cc karts", "Новый парк картов 270cc и 420cc"),
    intro: L("Aquí puedes ver nuestros 4 tipos diferentes de Kartings para poder planificar tu día de la mejor manera en Kart&Fun.", "Here you can see our 4 different types of karts so you can plan your day at Kart&Fun in the best way.", "Здесь вы видите наши 4 типа картов, чтобы наилучшим образом спланировать день в Kart&Fun."),
    taglines: [
      L("Volando pegado al suelo", "Flying close to the ground", "Летим над самым асфальтом"),
      L("Disfruta de las sensaciones más espectaculares de Málaga", "Enjoy the most spectacular sensations in Málaga", "Почувствуйте самые зрелищные ощущения Малаги"),
      L("Prueba el que más se adapte a ti", "Try the one that suits you best", "Выберите тот, что подходит именно вам"),
      L("Disfrutando del mejor clima del Mediterráneo", "Enjoying the best climate in the Mediterranean", "Наслаждаясь лучшим климатом Средиземноморья")
    ],
    more: L("Descubre más", "Find out more", "Узнать больше"),
    items: [
      {
        id: "k270", name: L("Karting de 270cc", "270cc kart", "Карт 270cc"), cc: "270cc",
        specs: [
          { k: L("Motor", "Engine", "Двигатель"), v: L("Honda de 270 cc, diseñado para ofrecer un equilibrio óptimo entre potencia y control, adecuado tanto para pilotos principiantes como experimentados.", "270 cc Honda, designed to offer an optimal balance of power and control, suitable for both beginner and experienced drivers.", "Honda 270 cc — оптимальный баланс мощности и управляемости, подходит и новичкам, и опытным пилотам.") },
          { k: L("Seguridad", "Safety", "Безопасность"), v: L("Cuenta con un depósito de combustible completamente cerrado y un sistema de barreras absorbentes de impactos para máxima protección.", "It has a fully enclosed fuel tank and an impact-absorbing barrier system for maximum protection.", "Полностью закрытый топливный бак и система ударопоглощающих барьеров для максимальной защиты.") },
          { k: L("Ajustabilidad", "Adjustability", "Регулировки"), v: L("Equipado con un sistema de pedales completamente ajustable, permitiendo personalizar la posición de conducción a las preferencias de cada piloto rápidamente.", "Fitted with a fully adjustable pedal system, allowing the driving position to be quickly customised to each driver's preferences.", "Полностью регулируемые педали позволяют быстро настроить посадку под каждого пилота.") }
        ]
      },
      {
        id: "k420", name: L("Karting 420cc", "420cc kart", "Карт 420cc"), cc: "420cc",
        specs: [
          { k: L("Motor", "Engine", "Двигатель"), v: L("Con una cilindrada superior, el motor Honda 420 cc está enfocado en proporcionar una mayor potencia y velocidad, dirigido a pilotos con experiencia que buscan un desafío mayor.", "With a larger displacement, the Honda 420 cc engine is focused on providing more power and speed, aimed at experienced drivers looking for a bigger challenge.", "Больший объём: двигатель Honda 420 cc даёт больше мощности и скорости — для опытных пилотов, ищущих более серьёзный вызов.") },
          { k: L("Diseño y Seguridad", "Design and safety", "Конструкция и безопасность"), v: L("Aunque comparten características de seguridad con los modelos de menor cilindrada, estos karts están diseñados para soportar las demandas de velocidad y rendimiento más altas, con sistemas de freno y chasis adaptados a una conducción más agresiva.", "Although they share safety features with the lower-displacement models, these karts are designed to withstand the highest speed and performance demands, with brake systems and chassis adapted to more aggressive driving.", "Хотя меры безопасности те же, что и у младших моделей, эти карты рассчитаны на самые высокие скорости и нагрузки: тормоза и шасси приспособлены к более агрессивной езде.") }
        ]
      },
      {
        id: "k160", name: L("La Karting Jr 160cc", "Jr 160cc kart", "Карт Jr 160cc"), cc: "160cc",
        specs: [
          { k: L("Motor", "Engine", "Двигатель"), v: L("Honda de 160 cc, este kart está diseñado específicamente para niños y adolescentes, ofreciendo una potencia manejable para pilotos jóvenes.", "160 cc Honda, this kart is designed specifically for children and teenagers, offering manageable power for young drivers.", "Honda 160 cc — карт создан специально для детей и подростков, мощность комфортна для юных пилотов.") },
          { k: L("Seguridad y Diseño", "Safety and design", "Безопасность и конструкция"), v: L("Incorpora medidas de seguridad adicionales adecuadas para menores, como estructuras de protección reforzada y sistemas de control adaptados a sus necesidades.", "It incorporates additional safety measures suitable for minors, such as reinforced protection structures and control systems adapted to their needs.", "Дополнительные меры безопасности для несовершеннолетних: усиленная защитная конструкция и органы управления, адаптированные под них.") },
          { k: L("Ajustabilidad", "Adjustability", "Регулировки"), v: L("Al igual que en los modelos para adultos, cuenta con ajustes personalizables, pero con especial atención en adaptarse a la ergonomía de pilotos más jóvenes.", "As with the adult models, it has customisable adjustments, but with special attention to adapting to the ergonomics of younger drivers.", "Как и у взрослых моделей, есть индивидуальные регулировки, но с особым вниманием к эргономике юных пилотов.") }
        ]
      }
    ],
    brandsTitle: L("Kartings de la mejor calidad europea", "Karts of the best European quality", "Карты лучшего европейского качества"),
    brandsSub: L("Distribuidores oficiales de las siguientes marcas.", "Official distributors of the following brands.", "Официальные дистрибьюторы следующих марок."),
    brands: ["Tony Kart", "Birel ART"]
  };

  /* ---------- Коллаборации и видео ---------- */
  KF.collab = {
    title: L("Colabora con nosotros", "Collaborate with us", "Сотрудничайте с нами"),
    p: [
      L("¿Eres un influencer con más de 5000 seguidores y una pasión por la diversión familiar? ¡Estamos buscando colaboradores como tú!", "Are you an influencer with more than 5,000 followers and a passion for family fun? We are looking for collaborators like you!", "Вы инфлюенсер с более чем 5000 подписчиков и любите семейные развлечения? Мы ищем таких партнёров, как вы!"),
      L("Únete a nosotros para compartir la emoción y la aventura en Kart&Fun. Micro influencers que trabajan con pasión, creando contenido de calidad en nuestras impresionantes instalaciones. ¡Es un lugar perfecto para grabar y compartir con vuestra y nuestra audiencia!", "Join us to share the excitement and adventure at Kart&Fun. Micro-influencers who work with passion, creating quality content at our impressive facilities. It is a perfect place to film and share with your audience and ours!", "Присоединяйтесь, чтобы делиться эмоциями и приключениями в Kart&Fun. Микроинфлюенсеры, увлечённо создающие качественный контент на наших впечатляющих площадках. Идеальное место, чтобы снимать и делиться с вашей и нашей аудиторией!")
    ],
    videos: [
      { id: "V0BH-feAUvI", t: L("1000 experiencias", "1000 experiences", "1000 впечатлений"), p: L("El increíble dúo Youtuber nos visitó haciendo un impresionante video de nuestras instalaciones. ¡No te lo pierdas!", "The incredible YouTuber duo visited us and made an impressive video of our facilities. Don't miss it!", "Невероятный дуэт ютуберов посетил нас и снял впечатляющее видео о наших площадках. Не пропустите!") },
      { id: "zCwOjXkeIYM", t: L("Gemelos Caballero", "Gemelos Caballero (the Caballero twins)", "Gemelos Caballero (близнецы Кабальеро)"), p: L("¿Podremos identificar al ganador? Visitan nuestras instalaciones y protagonizan una épica carrera. ¡Mira el duelo en slow motion y déjate llevar por la música vibrante! Una colaboración que muestra la adrenalina y diversión que solo KartFun puede ofrecer.", "Can we tell who the winner is? They visit our facilities and star in an epic race. Watch the duel in slow motion and let the vibrant music carry you away! A collaboration that shows the adrenaline and fun only KartFun can offer.", "Сможем ли мы определить победителя? Они приехали к нам и устроили эпичную гонку. Смотрите дуэль в слоу-мо и погрузитесь в энергичную музыку! Коллаборация, показывающая адреналин и веселье, которые может дать только KartFun.") },
      { id: "wDooebokJNY", t: L("Los Kartianos", "Los Kartianos", "Los Kartianos"), p: L("El mítico grupo de corredores de Karting Los Kartianos realizan todos los años su competición y nos visitan tanto en Málaga como en Estepona. No te pierdas un día en la vida de un corredor apasionado.", "The legendary karting group Los Kartianos hold their competition every year and visit us in both Málaga and Estepona. Don't miss a day in the life of a passionate driver.", "Легендарная группа картингистов Los Kartianos ежегодно проводит свои соревнования и приезжает к нам и в Малагу, и в Эстепону. Не пропустите день из жизни увлечённого гонщика.") },
      { id: "id2M9hn4cJQ", t: L("GuíaTourRacing", "GuíaTourRacing", "GuíaTourRacing"), p: L("Disfrutaron de las primeras carreras en nuestro nuevo circuito de Estepona. ¡Mira cómo es correr en una pista absolutamente a estrenar!", "They enjoyed the first races at our new Estepona circuit. See what it is like to race on a brand-new track!", "Они прокатились в первых гонках на нашей новой трассе в Эстепоне. Посмотрите, каково ездить по совершенно новому покрытию!") },
      { id: "9buCnnrFbow", t: L("Correr en Estepona en 420cc", "Racing in Estepona in a 420cc", "Гонки в Эстепоне на 420cc"), p: L("Hemos probado con un padre y su hijo, uno en el Karting de 420cc y su niño con el Karting de 270cc. ¡Una experiencia memorable!", "We tried it with a father and his son, one in the 420cc kart and his boy in the 270cc kart. A memorable experience!", "Мы попробовали с отцом и сыном: отец на карте 420cc, мальчик — на 270cc. Незабываемое впечатление!") },
      { id: "x2yi7AIIixQ", t: L("Nuestro video de presentación", "Our presentation video", "Наше презентационное видео"), p: L("Hemos aprovechado una fiesta de despedida de solteros para grabar lo que es una experiencia 100% Kart&Fun. ¡No te pierdas la despedida de Antonio en una visita para el recuerdo!", "We took advantage of a stag party to film what a 100% Kart&Fun experience is. Don't miss Antonio's stag party in a visit to remember!", "Мы воспользовались мальчишником, чтобы снять, что такое опыт на 100% Kart&Fun. Не пропустите мальчишник Антонио — визит на память!") },
      { id: "MKB1Wl1A2f0", t: L("Un día de karting en Estepona (Viaja con Ana y Pedro)", "A day of karting in Estepona (Viaja con Ana y Pedro)", "День картинга в Эстепоне («Viaja con Ana y Pedro»)"), p: L("Del vídeo de nuestros amigos de «Viaja con Ana y Pedro»; ver la entrada del blog.", "From the video by our friends at \"Viaja con Ana y Pedro\"; see the blog post.", "Из видео наших друзей «Viaja con Ana y Pedro»; см. запись в блоге.") }
    ],
    tourTitle: L("Tour virtual 360°", "360° virtual tour", "Виртуальный тур 360°"),
    tourP: L("Recorre nuestras instalaciones sin moverte de casa.", "Walk around our facilities without leaving home.", "Прогуляйтесь по нашим площадкам, не выходя из дома."),
    tourMalaga: L("Tour Virtual Málaga", "Virtual Tour Málaga", "Виртуальный тур: Малага"),
    tourEstepona: L("Tour Virtual Estepona", "Virtual Tour Estepona", "Виртуальный тур: Эстепона"),
    tourUrl: "https://tourmkr.com/F1evGPIYXN/42258541p",
    tourNote: L("(El enlace al tour de Estepona en la web original apunta al mismo recorrido.)", "(On the original website the Estepona tour link points to the same tour.)", "(На оригинальном сайте ссылка на тур по Эстепоне ведёт на тот же тур.)"),
    social: {
      t: L("¡Síguenos en nuestras redes!", "Follow us on social media!", "Подписывайтесь на наши соцсети!"),
      p: L("Las últimas novedades, visitas de influencers, fotos y contenidos más divertidos, Facebook, TikTok, YouTube e Instagram…", "The latest news, influencer visits, photos and the most fun content on Facebook, TikTok, YouTube and Instagram…", "Последние новости, визиты инфлюенсеров, фото и самый весёлый контент — Facebook, TikTok, YouTube и Instagram…")
    }
  };

  /* ---------- Блог ---------- */
  KF.blog = {
    title: L("Blog", "Blog", "Блог"),
    category: L("Viajes — Consejos de vacaciones", "Travel — Holiday tips", "Путешествия — советы для отпуска"),
    author: L("Administrator", "Administrator", "Administrator"),
    read: L("Leer entrada", "Read post", "Читать запись"),
    close: L("Cerrar", "Close", "Закрыть"),
    posts: [
      {
        id: "gp-san-luis", date: "2025-01-07",
        title: L("Gran Premio Construcciones San Luís 19 de enero Estepona", "Gran Premio Construcciones San Luís, 19 January, Estepona", "Гран-при Construcciones San Luís, 19 января, Эстепона"),
        excerpt: L("GRAN PREMIO CONSTRUCCIONES SAN LUIS. Fecha: 19 de Enero. Lugar: Kart&Fun Estepona. Trazado: Normal.", "GRAN PREMIO CONSTRUCCIONES SAN LUIS. Date: 19 January. Place: Kart&Fun Estepona. Layout: Normal.", "ГРАН-ПРИ CONSTRUCCIONES SAN LUIS. Дата: 19 января. Место: Kart&Fun Estepona. Трасса: обычная."),
        body: [
          { p: L("GRAN PREMIO CONSTRUCCIONES SAN LUIS", "GRAN PREMIO CONSTRUCCIONES SAN LUIS", "ГРАН-ПРИ CONSTRUCCIONES SAN LUIS") },
          { ul: [L("Fecha: 19 de Enero", "Date: 19 January", "Дата: 19 января"), L("Lugar: Kart&Fun Estepona", "Place: Kart&Fun Estepona", "Место: Kart&Fun Estepona"), L("Trazado: Normal", "Layout: Normal", "Трасса: обычная")] },
          { h: L("CARRERAS DISPONIBLES:", "AVAILABLE RACES:", "ДОСТУПНЫЕ ГОНКИ:") },
          { ul: [L("Gran Premio 4T (2x15)", "Gran Premio 4T (2x15)", "Gran Premio 4T (2x15)"), L("Gran Premio 4T PLUS (2x15)", "Gran Premio 4T PLUS (2x15)", "Gran Premio 4T PLUS (2x15)")] },
          { h: L("PRECIOS Y FORMATOS:", "PRICES AND FORMATS:", "ЦЕНЫ И ФОРМАТЫ:") },
          { a: "https://www.facebook.com/share/qovXwYvKEnb9kqVA/?", l: L("Ver precios y formatos en Facebook", "See prices and formats on Facebook", "Цены и форматы на Facebook") },
          { h: L("PREMIOS (para cada grupo):", "PRIZES (for each group):", "ПРИЗЫ (для каждой группы):") },
          { ul: [L("1º Trofeo + Pack Ginebra VIP", "1st: Trophy + VIP gin pack", "1-е место: кубок + VIP-набор джина"), L("2º Trofeo + Gorra Campos Racing", "2nd: Trophy + Campos Racing cap", "2-е место: кубок + кепка Campos Racing"), L("3º Trofeo + Llavero Pirelli", "3rd: Trophy + Pirelli keyring", "3-е место: кубок + брелок Pirelli")] },
          { p: L("¿Preparado para divertirte? ¡ABRIMOS INSCRIPCIONES!", "Ready to have fun? REGISTRATION IS OPEN!", "Готовы повеселиться? ОТКРЫВАЕМ ЗАПИСЬ!") },
          { p: L("Inscríbete enviándonos tus datos a loskartianos@hotmail.com", "Register by sending us your details at loskartianos@hotmail.com", "Записывайтесь, отправив данные на loskartianos@hotmail.com") },
          { p: L("Ah, y si necesitas equiparte para las carreras, aquí tienes nuestras ofertas de esta temporada:", "Oh, and if you need to get kitted out for the races, here are our offers for this season:", "А если нужно экипироваться для гонок — вот наши предложения этого сезона:") },
          { a: "https://www.facebook.com/share/5NYDcHpfZBYGvrcX/?", l: L("Ofertas de equipación (Facebook)", "Gear offers (Facebook)", "Предложения по экипировке (Facebook)") }
        ]
      },
      {
        id: "bep", date: "2024-07-24",
        title: L("Black Eyed Peas y el Málaga Club de Fútbol escogen a Kart&Fun para divertirse a lo grande.", "Black Eyed Peas and Málaga Club de Fútbol choose Kart&Fun to have a great time.", "Black Eyed Peas и «Малага» выбирают Kart&Fun, чтобы отлично повеселиться."),
        excerpt: L("Los Black Eyed Peas visitaron Kartfun: ¡el lugar perfecto para desconectar para planteles de fútbol y superbandas!", "The Black Eyed Peas visited Kartfun: the perfect place to unwind for football squads and superbands!", "Black Eyed Peas посетили Kartfun — идеальное место для отдыха футбольных команд и суперпопулярных групп!"),
        body: [
          { h: L("Los Black Eyed Peas visitaron Kartfun: ¡el lugar perfecto para desconectar para planteles de fútbol y superbandas!", "The Black Eyed Peas visited Kartfun: the perfect place to unwind for football squads and superbands!", "Black Eyed Peas посетили Kartfun — идеальное место для отдыха футбольных команд и суперпопулярных групп!") },
          { p: L("Kartfun ha demostrado ser el destino ideal para la relajación y la emoción. Recientemente, tuvimos el honor de recibir a los mundialmente famosos Black Eyed Peas. Antes de sus esperados conciertos en el Boombastic Costa del Sol 2024, la banda disfrutó de un día emocionante compitiendo en nuestras pistas. Apl.de.ap celebró su victoria con una gran sonrisa 🏆, mientras que will.i.am, Taboo y J. Rey Soul se unieron a la diversión, creando recuerdos que durarán toda la vida.", "Kartfun has proved to be the ideal destination for relaxation and excitement. Recently we had the honour of welcoming the world-famous Black Eyed Peas. Before their eagerly awaited concerts at Boombastic Costa del Sol 2024, the band enjoyed an exciting day racing on our tracks. Apl.de.ap celebrated his victory with a big smile 🏆, while will.i.am, Taboo and J. Rey Soul joined in the fun, creating memories that will last a lifetime.", "Kartfun доказал, что это идеальное место для отдыха и эмоций. Недавно мы с честью приняли всемирно известных Black Eyed Peas. Перед долгожданными концертами на Boombastic Costa del Sol 2024 группа провела захватывающий день, соревнуясь на наших трассах. Apl.de.ap отпраздновал победу широкой улыбкой 🏆, а will.i.am, Taboo и J. Rey Soul присоединились к веселью, создав воспоминания на всю жизнь.") },
          { h: L("Ideal para planteles de fútbol y superbandas ;)", "Ideal for football squads and superbands ;)", "Идеально для футбольных команд и суперпопулярных групп ;)") },
          { p: L("Kartfun no es solo un lugar para leyendas de la música. También somos el lugar perfecto para que planteles de fútbol como el Málaga CF se relajen y fortalezcan sus lazos en un entorno único. Queremos felicitar al Málaga CF por su reciente ascenso, ¡un logro increíble! Ya sea que seas un equipo deportivo que busca aumentar el espíritu de equipo o una banda que busca un descanso emocionante, Kartfun ofrece una experiencia inigualable que combina diversión y relajación.", "Kartfun is not just a place for music legends. We are also the perfect place for football squads like Málaga CF to relax and strengthen their bonds in a unique setting. We want to congratulate Málaga CF on their recent promotion, an incredible achievement! Whether you are a sports team looking to boost team spirit or a band looking for an exciting break, Kartfun offers an unrivalled experience that combines fun and relaxation.", "Kartfun — не только для музыкальных легенд. Это также идеальное место, чтобы футбольные команды вроде Málaga CF расслабились и укрепили связи в уникальной обстановке. Поздравляем Málaga CF с недавним повышением — невероятное достижение! Спортивная команда, желающая укрепить командный дух, или группа, ищущая яркую передышку, — Kartfun предлагает несравненный опыт, сочетающий веселье и отдых.") },
          { h: L("Boombastic Costa del Sol 2024 y Selvatic Málaga Fest", "Boombastic Costa del Sol 2024 and Selvatic Málaga Fest", "Boombastic Costa del Sol 2024 и Selvatic Málaga Fest") },
          { p: L("Los Black Eyed Peas encabezarán el Boombastic Costa del Sol 2024, que se celebrará el 26 y 27 de julio en el Selvatic Málaga Fest, con actuaciones de Rels B, Cruz Cafuné, Lit Killah, C.R.O, Arcángel, Ovy On The Drums, entre otros. ¡No te pierdas la oportunidad de visitarnos y experimentar la diversión que solo Kartfun puede ofrecer!", "The Black Eyed Peas will headline Boombastic Costa del Sol 2024, held on 26 and 27 July at the Selvatic Málaga Fest, with performances by Rels B, Cruz Cafuné, Lit Killah, C.R.O, Arcángel, Ovy On The Drums, among others. Don't miss the chance to visit us and experience the fun only Kartfun can offer!", "Black Eyed Peas возглавят Boombastic Costa del Sol 2024, который пройдёт 26 и 27 июля на Selvatic Málaga Fest; также выступят Rels B, Cruz Cafuné, Lit Killah, C.R.O, Arcángel, Ovy On The Drums и другие. Не упустите шанс заглянуть к нам и испытать веселье, которое может дать только Kartfun!") }
        ]
      },
      {
        id: "ana-pedro", date: "2024-07-22",
        title: L("Vive la experiencia de un día de Karting en Estepona/Marbella", "Live the experience of a day of karting in Estepona/Marbella", "Проведите день картинга в Эстепоне/Марбелье"),
        excerpt: L("¡Bienvenidos a una nueva entrada del blog de Kartfun.es! Hoy os traemos una emocionante historia que no os querréis perder.", "Welcome to a new Kartfun.es blog post! Today we bring you an exciting story you won't want to miss.", "Добро пожаловать в новую запись блога Kartfun.es! Сегодня у нас захватывающая история, которую не стоит пропускать."),
        body: [
          { p: L("¡Bienvenidos a una nueva entrada del blog de Kartfun.es! Hoy os traemos una emocionante historia que no os querréis perder. Nuestros amigos de «Viaja con Ana y Pedro» han vivido una experiencia llena de adrenalina en nuestro circuito de karting en Estepona, y queremos compartir todos los detalles de su visita con vosotros.", "Welcome to a new Kartfun.es blog post! Today we bring you an exciting story you won't want to miss. Our friends from \"Viaja con Ana y Pedro\" had an adrenaline-filled experience at our karting circuit in Estepona, and we want to share every detail of their visit with you.", "Добро пожаловать в новую запись блога Kartfun.es! Сегодня у нас захватывающая история, которую не стоит пропускать. Наши друзья из «Viaja con Ana y Pedro» пережили полную адреналина поездку на нашей трассе в Эстепоне, и мы хотим поделиться всеми подробностями их визита.") },
          { yt: "MKB1Wl1A2f0" },
          { h: L("Un día de adrenalina y velocidad en Kart&Fun", "A day of adrenaline and speed at Kart&Fun", "День адреналина и скорости в Kart&Fun") },
          { p: L("El día comenzó con el rugido de los motores y el entusiasmo palpable en el aire. Ana y Pedro llegaron temprano, listos para enfrentarse a una carrera espectacular en nuestro circuito de karting. Con las cámaras listas para capturar cada momento, se prepararon para una experiencia inolvidable.", "The day began with the roar of engines and palpable enthusiasm in the air. Ana and Pedro arrived early, ready to take on a spectacular race at our karting circuit. With cameras ready to capture every moment, they prepared for an unforgettable experience.", "День начался с рёва моторов и ощутимого в воздухе энтузиазма. Ана и Педро приехали рано, готовые к зрелищной гонке на нашей трассе. Камеры наготове, чтобы запечатлеть каждый момент, — они готовились к незабываемому опыту.") },
          { p: L("En su vídeo, Ana y Pedro nos muestran cada detalle de su visita. Desde la inscripción y la preparación, hasta la intensa competencia en la pista, todo está documentado para que podáis sentir la emoción de la carrera.", "In their video, Ana and Pedro show us every detail of their visit. From registration and preparation to the intense competition on track, everything is documented so you can feel the thrill of the race.", "В своём видео Ана и Педро показывают каждую деталь визита: от регистрации и подготовки до напряжённой борьбы на трассе — всё задокументировано, чтобы вы почувствовали азарт гонки.") },
          { p: L("Nuestros karts de alta velocidad no defraudaron, y Ana y Pedro disfrutaron de cada curva y recta del circuito. Con una competencia feroz pero amistosa, ambos demostraron sus habilidades al volante mientras nos deleitaban con su carisma y energía. Si buscas un lugar para eventos de karting, ¡Kartfun es tu mejor opción!", "Our high-speed karts did not disappoint, and Ana and Pedro enjoyed every bend and straight of the circuit. In fierce but friendly competition, both showed their driving skills while delighting us with their charisma and energy. If you are looking for a place for karting events, Kartfun is your best option!", "Наши скоростные карты не подвели, и Ана с Педро наслаждались каждым поворотом и прямой. В жёсткой, но дружеской борьбе оба показали мастерство за рулём и порадовали нас харизмой и энергией. Ищете место для картинг-событий — Kartfun лучший выбор!") },
          { h: L("Descubriendo la hermosa ciudad de Estepona", "Discovering the beautiful city of Estepona", "Знакомство с прекрасной Эстепоной") },
          { p: L("Después de la emocionante carrera, Ana y Pedro aprovecharon para explorar la encantadora ciudad de Estepona. Con su rica historia y bellos paisajes, Estepona ofrece el complemento perfecto para un día de adrenalina en Kartfun.", "After the exciting race, Ana and Pedro took the opportunity to explore the charming city of Estepona. With its rich history and beautiful scenery, Estepona is the perfect complement to a day of adrenaline at Kartfun.", "После захватывающей гонки Ана и Педро отправились исследовать очаровательную Эстепону. Богатая история и красивые пейзажи — идеальное дополнение к дню адреналина в Kartfun.") },
          { p: L("En su vídeo, podéis ver cómo disfrutaron de un paseo por las pintorescas calles del casco antiguo, con sus casas encaladas y coloridos murales. Además, no faltaron las visitas a algunos de los mejores restaurantes locales, donde degustaron la deliciosa gastronomía andaluza.", "In their video you can see how they enjoyed a stroll through the picturesque streets of the old town, with its whitewashed houses and colourful murals. They also visited some of the best local restaurants, where they tasted delicious Andalusian cuisine.", "В видео видно, как они гуляли по живописным улочкам старого города с белёными домами и яркими муралами. Они также заглянули в лучшие местные рестораны и попробовали вкуснейшую андалузскую кухню.") },
          { h: L("Ven y vive la experiencia Kartfun", "Come and live the Kartfun experience", "Приезжайте и почувствуйте Kartfun") },
          { p: L("Si te apasiona la velocidad y buscas un plan diferente para tus fines de semana, no lo dudes y ven a visitarnos a Kartfun en Estepona. Organizamos todo tipo de eventos, desde carreras individuales hasta competiciones en grupo y eventos corporativos.", "If you love speed and are looking for a different plan for your weekends, don't hesitate to visit us at Kartfun in Estepona. We organise all kinds of events, from individual races to group competitions and corporate events.", "Если вы любите скорость и ищете необычный план на выходные, приезжайте в Kartfun в Эстепоне. Мы организуем любые события: от индивидуальных гонок до групповых соревнований и корпоративов.") },
          { p: L("Para más información y reservas, visita nuestra página web kartfun.es. Y no olvides suscribirte al canal de nuestros amigos Ana y Pedro para ver más aventuras emocionantes como esta.", "For more information and bookings, visit our website kartfun.es. And don't forget to subscribe to our friends Ana and Pedro's channel for more exciting adventures like this one.", "За подробностями и бронью заходите на kartfun.es. И не забудьте подписаться на канал наших друзей Аны и Педро — там ещё больше увлекательных приключений.") },
          { p: L("Palabras clave: Karting, Estepona, eventos de karting, adrenalina, carreras de karts, karting en Estepona, actividades en Estepona, Kartfun, turismo en Estepona, visitas a Estepona.", "Keywords: Karting, Estepona, karting events, adrenaline, kart races, karting in Estepona, activities in Estepona, Kartfun, tourism in Estepona, visits to Estepona.", "Ключевые слова: картинг, Эстепона, картинг-мероприятия, адреналин, гонки на картах, картинг в Эстепоне, занятия в Эстепоне, Kartfun, туризм в Эстепоне.") },
          { p: L("¡Esperamos verte pronto en la pista! Y recuerda, en Kartfun, la diversión y la adrenalina están siempre garantizadas.", "We hope to see you on the track soon! And remember, at Kartfun fun and adrenaline are always guaranteed.", "Ждём вас на трассе! И помните: в Kartfun веселье и адреналин гарантированы всегда.") }
        ]
      },
      {
        id: "caballero", date: "2024-06-02",
        title: L("¡La Colaboración Más Épica con los Gemelos Caballero en KartFun! 🏁🔥", "The Most Epic Collaboration with the Caballero Twins at KartFun! 🏁🔥", "Самая эпичная коллаборация с близнецами Кабальеро в KartFun! 🏁🔥"),
        excerpt: L("¡Hey, speedsters! Los gemelos Caballero, esos cracks que arrasan en Instagram y YouTube, han visitado nuestras pistas de KartFun.", "Hey, speedsters! The Caballero twins, those stars sweeping Instagram and YouTube, have visited our KartFun tracks.", "Эй, скоростные ребята! Близнецы Кабальеро, звёзды Instagram и YouTube, побывали на наших трассах KartFun."),
        body: [
          { p: L("¡Hey, speedsters! 🚀🏁 Tenemos noticias super emocionantes que no se pueden perder. Los gemelos Caballero, sí, esos cracks que arrasan en Instagram y YouTube, han visitado nuestras pistas de KartFun para un desafío que ha dejado a todos sin palabras. 😱🔥", "Hey, speedsters! 🚀🏁 We have super exciting news you can't miss. The Caballero twins, yes, those stars sweeping Instagram and YouTube, have visited our KartFun tracks for a challenge that left everyone speechless. 😱🔥", "Эй, скоростные ребята! 🚀🏁 У нас суперновости, которые нельзя пропустить. Близнецы Кабальеро — да-да, те самые звёзды Instagram и YouTube — приехали на наши трассы KartFun ради вызова, от которого все потеряли дар речи. 😱🔥") },
          { yt: "zCwOjXkeIYM" },
          { h: L("La aventura en KartFun", "The adventure at KartFun", "Приключение в KartFun") },
          { p: L("Imagina esto: una carrera épica entre los gemelos Caballero, capturada en slow motion, con música que te hace sentir cada latido. 🏎️🎶 Con más de 1.5 millones de seguidores en Instagram y más de 200,000 suscriptores en YouTube, estos chicos saben cómo crear hype. ¿Quién ganó? Bueno, tendrás que ver el video para averiguarlo. 😉", "Imagine this: an epic race between the Caballero twins, captured in slow motion, with music that makes you feel every heartbeat. 🏎️🎶 With more than 1.5 million Instagram followers and over 200,000 YouTube subscribers, these guys know how to create hype. Who won? Well, you'll have to watch the video to find out. 😉", "Представьте: эпичная гонка близнецов Кабальеро в слоу-мо под музыку, от которой слышен каждый удар сердца. 🏎️🎶 Более 1,5 млн подписчиков в Instagram и свыше 200 000 на YouTube — эти ребята умеют создавать хайп. Кто выиграл? Придётся посмотреть видео. 😉") },
          { h: L("¿Por qué es tan épico?", "Why is it so epic?", "Почему это так эпично?") },
          { ul: [
            L("Slow Motion Goals: capturamos cada giro y derrape en slow motion. Es como ver una película de acción en tiempo real. 🎥🕶️", "Slow Motion Goals: we captured every turn and drift in slow motion. It is like watching an action movie in real time. 🎥🕶️", "Slow Motion Goals: каждый поворот и занос снят в слоу-мо. Как боевик в реальном времени. 🎥🕶️"),
            L("Música para el alma: la música de fondo está tan bien elegida que cada beat te hará sentir como si estuvieras en la pista con ellos. 🎶✨", "Music for the soul: the background music is so well chosen that every beat will make you feel as if you were on the track with them. 🎶✨", "Музыка для души: фоновая музыка подобрана так, что каждый бит заставляет почувствовать себя на трассе вместе с ними. 🎶✨"),
            L("Contenido que engancha: si eres influencer, sabrás que este tipo de contenido es oro puro. ¡Imagina las historias y reels que podrías crear aquí! 📸📲", "Content that hooks: if you are an influencer you know this kind of content is pure gold. Imagine the stories and reels you could create here! 📸📲", "Контент, который цепляет: если вы инфлюенсер, вы знаете, что такой контент — чистое золото. Представьте сторис и рилсы, которые можно снять здесь! 📸📲")
          ] },
          { h: L("Colaborar con KartFun", "Collaborate with KartFun", "Сотрудничать с KartFun") },
          { p: L("¿Eres influencer y buscas el lugar perfecto para tu próximo contenido viral? 💥 En KartFun no solo te ofrecemos pistas de primera, sino también una experiencia que hará que tu audiencia no pueda despegarse de la pantalla.", "Are you an influencer looking for the perfect place for your next viral content? 💥 At KartFun we offer not only first-class tracks but also an experience that will keep your audience glued to the screen.", "Вы инфлюенсер и ищете идеальное место для следующего вирусного контента? 💥 В KartFun не только первоклассные трассы, но и впечатления, от которых аудитория не оторвётся от экрана.") },
          { h: L("Beneficios de colaborar con nosotros:", "Benefits of collaborating with us:", "Преимущества сотрудничества с нами:") },
          { ul: [
            L("Instalaciones top: nuestras pistas están diseñadas para ofrecer la mejor experiencia de karting.", "Top facilities: our tracks are designed to deliver the best karting experience.", "Топовая инфраструктура: наши трассы созданы для лучшего картинг-опыта."),
            L("Visibilidad: amplía tu alcance colaborando con otros influencers y aprovechando nuestra creciente base de seguidores.", "Visibility: widen your reach by collaborating with other influencers and tapping into our growing follower base.", "Видимость: расширяйте охват, сотрудничая с другими инфлюенсерами и используя нашу растущую аудиторию."),
            L("Contenido único: ¡haz que tu feed destaque con fotos y videos llenos de adrenalina!", "Unique content: make your feed stand out with photos and videos full of adrenaline!", "Уникальный контент: выделите свою ленту фото и видео, полными адреналина!")
          ] },
          { h: L("Únete al hype", "Join the hype", "Присоединяйтесь к хайпу") },
          { p: L("No te quedes fuera de la diversión. Contáctanos y únete a la lista de influencers que ya están creando contenido increíble en KartFun. ¡Nos vemos en la pista!", "Don't miss out on the fun. Contact us and join the list of influencers already creating incredible content at KartFun. See you on the track!", "Не оставайтесь в стороне от веселья. Свяжитесь с нами и присоединяйтесь к инфлюенсерам, уже создающим невероятный контент в KartFun. До встречи на трассе!") },
          { h: L("Mira el video completo", "Watch the full video", "Смотрите полное видео") },
          { p: L("¡No te olvides de seguirnos y ver el video completo en nuestras redes! 📲 Instagram: @KartFun · 📹 YouTube: KartFun Oficial · 👍 Facebook: KartFun", "Don't forget to follow us and watch the full video on our social media! 📲 Instagram: @KartFun · 📹 YouTube: KartFun Oficial · 👍 Facebook: KartFun", "Не забудьте подписаться и посмотреть полное видео в наших соцсетях! 📲 Instagram: @KartFun · 📹 YouTube: KartFun Oficial · 👍 Facebook: KartFun") },
          { p: L("#KartFun #GemelosCaballero #EpicRace #SlowMotionMagic #AdrenalineRush #InfluencerLife #ContentCreator #HypeMoments", "#KartFun #GemelosCaballero #EpicRace #SlowMotionMagic #AdrenalineRush #InfluencerLife #ContentCreator #HypeMoments", "#KartFun #GemelosCaballero #EpicRace #SlowMotionMagic #AdrenalineRush #InfluencerLife #ContentCreator #HypeMoments") }
        ]
      },
      {
        id: "nueva-web", date: "2024-01-17",
        title: L("¡Bienvenidos a la nueva web de Kart&Fun!", "Welcome to the new Kart&Fun website!", "Добро пожаловать на новый сайт Kart&Fun!"),
        excerpt: L("Bienvenidos a la Nueva Era de Kartfun.es: más conectados, más dinámicos, más accesibles.", "Welcome to the New Era of Kartfun.es: more connected, more dynamic, more accessible.", "Добро пожаловать в новую эру Kartfun.es: больше связи, динамики и доступности."),
        subtitle: L("Toda la información que necesitabas para organizar tu experiencia en Go-Kart", "All the information you needed to organise your Go-Kart experience", "Вся информация, нужная для организации вашего картинг-дня"),
        body: [
          { h: L("Bienvenidos a la Nueva Era de Kartfun.es: más conectados, más dinámicos, más accesibles", "Welcome to the New Era of Kartfun.es: more connected, more dynamic, more accessible", "Добро пожаловать в новую эру Kartfun.es: больше связи, динамики и доступности") },
          { p: L("¡Hola, entusiastas del karting! Estamos emocionados de presentarles la nueva cara de Kartfun.es. Nuestro sitio web renovado no es solo un cambio de imagen, sino una transformación completa que refleja nuestro compromiso de ofrecerles la mejor experiencia, tanto en la pista como en línea. Descubran lo que tenemos para ustedes:", "Hello, karting enthusiasts! We are excited to present the new face of Kartfun.es. Our renewed website is not just a makeover but a complete transformation that reflects our commitment to giving you the best experience, both on the track and online. Discover what we have for you:", "Привет, любители картинга! Мы рады представить новое лицо Kartfun.es. Обновлённый сайт — не просто смена оформления, а полная трансформация, отражающая наше стремление дать вам лучший опыт — и на трассе, и онлайн. Вот что мы приготовили:") },
          { h: L("1. Conexión social al máximo", "1. Social connection to the max", "1. Максимум связи в соцсетях") },
          { p: L("En Kartfun.es entendemos el poder de las redes sociales para mantenernos conectados. Por eso hemos intensificado nuestra presencia en plataformas como Facebook, Instagram y Twitter. Ahora, seguir nuestras últimas noticias, eventos y promociones es más fácil que nunca. ¡Síganos, interactúen y sean parte de nuestra creciente comunidad online!", "At Kartfun.es we understand the power of social media to keep us connected. That is why we have stepped up our presence on platforms such as Facebook, Instagram and Twitter. Following our latest news, events and promotions is now easier than ever. Follow us, interact and be part of our growing online community!", "В Kartfun.es мы понимаем силу соцсетей для связи с вами, поэтому усилили присутствие на Facebook, Instagram и Twitter. Следить за новостями, событиями и акциями теперь проще, чем когда-либо. Подписывайтесь, общайтесь и становитесь частью нашего растущего онлайн-сообщества!") },
          { h: L("2. Posicionamiento web: encontrándonos más rápido", "2. Web positioning: finding us faster", "2. Веб-позиционирование: нас проще найти") },
          { p: L("Nuestro nuevo sitio web está optimizado para motores de búsqueda, asegurando que nos encuentren rápidamente en Google. Ya sea que estén buscando información sobre nuestras pistas, precios o eventos próximos, estamos a solo un clic de distancia.", "Our new website is optimised for search engines, so you can find us quickly on Google. Whether you are looking for information about our tracks, prices or upcoming events, we are just one click away.", "Новый сайт оптимизирован для поисковиков, так что нас быстро найдут в Google. Нужна ли информация о трассах, ценах или ближайших событиях — мы в одном клике.") },
          { h: L("3. Un desarrollo dinámico que responde a sus necesidades", "3. Dynamic development that meets your needs", "3. Динамичная разработка под ваши потребности") },
          { p: L("Hemos rediseñado nuestro sitio web para ser más dinámico y fácil de navegar. Ya sea que estén explorando desde un móvil o un ordenador, la experiencia es fluida y adaptativa. Encuentren lo que necesitan sin complicaciones.", "We have redesigned our website to be more dynamic and easier to navigate. Whether you browse from a phone or a computer, the experience is smooth and adaptive. Find what you need without hassle.", "Мы переработали сайт, чтобы он стал динамичнее и удобнее. С телефона или компьютера он работает плавно и адаптивно. Находите нужное без хлопот.") },
          { h: L("4. Potenciado por Odoo: eficiencia y versatilidad", "4. Powered by Odoo: efficiency and versatility", "4. На базе Odoo: эффективность и универсальность") },
          { p: L("Orgullosamente potenciamos nuestro backend con Odoo, un sistema ERP/CRM líder. Esto significa que no solo gestionamos nuestra empresa de manera más eficiente, sino que también les ofrecemos un servicio al cliente de primera. Desde reservas hasta atención post-carrera, todo es más rápido y personalizado.", "We proudly power our backend with Odoo, a leading ERP/CRM system. This means we not only manage our business more efficiently but also offer first-class customer service. From bookings to post-race care, everything is faster and more personalised.", "Мы с гордостью используем на бэкенде Odoo — ведущую ERP/CRM-систему. Это значит, что мы не только эффективнее управляем бизнесом, но и обеспечиваем первоклассный сервис: от бронирования до поддержки после гонки — быстрее и персональнее.") },
          { h: L("5. Newsletters: manténganse informados y adelantados", "5. Newsletters: stay informed and ahead", "5. Рассылки: будьте в курсе и на шаг впереди") },
          { p: L("¿Quieren las últimas noticias y ofertas directamente en su bandeja de entrada? Nuestros newsletters son la solución. Suscríbanse para recibir actualizaciones regulares y ser los primeros en conocer nuestras ofertas especiales y eventos.", "Want the latest news and offers straight to your inbox? Our newsletters are the solution. Subscribe to receive regular updates and be the first to hear about our special offers and events.", "Хотите получать новости и предложения прямо на почту? Подпишитесь на нашу рассылку, чтобы регулярно получать обновления и первыми узнавать о специальных предложениях и событиях.") },
          { h: L("6. Accesibilidad mejorada: todo lo que necesitan, fácil de encontrar", "6. Improved accessibility: everything you need, easy to find", "6. Улучшенная доступность: всё нужное легко найти") },
          { p: L("Comparado con nuestra antigua web, ahora encontrarán todo lo que necesitan de manera mucho más accesible. Desde información sobre nuestras pistas hasta detalles sobre eventos especiales, todo está organizado para su comodidad.", "Compared with our old website, you will now find everything you need far more accessibly. From information about our tracks to details of special events, everything is organised for your convenience.", "По сравнению со старым сайтом всё нужное теперь найти гораздо проще. От информации о трассах до деталей особых событий — всё организовано для вашего удобства.") },
          { h: L("En resumen:", "In summary:", "Итого:") },
          { p: L("Kartfun.es no es solo un destino para los amantes del karting; es una comunidad vibrante y un recurso confiable para todo lo relacionado con este emocionante deporte. Nuestro nuevo sitio web es un reflejo de nuestro compromiso con ustedes, nuestros valiosos clientes y aficionados. Visítennos hoy en kartfun.es y descubran lo que significa ser parte de la comunidad Kartfun. ¡Nos vemos en la pista!", "Kartfun.es is not just a destination for karting lovers; it is a vibrant community and a reliable resource for everything related to this exciting sport. Our new website reflects our commitment to you, our valued customers and fans. Visit us today at kartfun.es and discover what it means to be part of the Kartfun community. See you on the track!", "Kartfun.es — не просто место для любителей картинга, а живое сообщество и надёжный источник всего об этом захватывающем спорте. Новый сайт отражает наше обязательство перед вами — нашими ценными клиентами и болельщиками. Заходите на kartfun.es и узнайте, что значит быть частью сообщества Kartfun. До встречи на трассе!") }
        ]
      }
    ]
  };

  /* ---------- FAQ ---------- */
  KF.faq = {
    title: L("Preguntas frecuentes", "Frequently asked questions", "Частые вопросы"),
    items: [
      { q: L("¿Venís en grupo?", "Are you coming as a group?", "Вы приходите группой?"), a: L("Disponemos de productos especiales para grupos. Disfrutaréis de las carreras y pasaréis un buen rato compitiendo entre vosotros.", "We have special products for groups. You will enjoy the races and have a great time competing against each other.", "У нас есть специальные предложения для групп. Вы насладитесь гонками и отлично проведёте время, соревнуясь друг с другом.") },
      { q: L("Formas de pago", "Payment methods", "Способы оплаты"), a: L("Aceptamos todo tipo de tarjetas (no aceptamos American Express), no te preocupes si no traes efectivo.", "We accept all kinds of cards (we do not accept American Express), so don't worry if you don't bring cash.", "Принимаем все виды карт (American Express не принимаем), так что без наличных можно не волноваться.") },
      { q: L("¿Qué ocurre si llueve?", "What happens if it rains?", "Что если пойдёт дождь?"), a: L("Kart&Fun sólo cierra sus puertas bajo lluvia extrema porque nuestra pista dispone de asfalto drenante, pero recomendamos que llaméis para confirmar debido a las posibles tormentas locales de la zona. Si habéis contratado un evento, sólo se suspenderá si está lloviendo.", "Kart&Fun only closes in extreme rain because our track has draining asphalt, but we recommend calling to confirm because of possible local storms in the area. If you have booked an event, it will only be suspended if it is raining.", "Kart&Fun закрывается только при экстремальном дожде — у нас дренирующий асфальт, но рекомендуем позвонить и уточнить из-за возможных местных гроз. Если вы заказали мероприятие, оно переносится только если идёт дождь.") },
      { q: L("¿Es necesario disponer de carnet de conducir?", "Is a driving licence required?", "Нужны ли водительские права?"), a: L("No. Conducir un kart no requiere disponer de ningún tipo de carnet de conducir.", "No. Driving a kart does not require any kind of driving licence.", "Нет. Для езды на карте водительские права не нужны.") },
      { q: L("¿Quién puede correr en Kart&Fun?", "Who can race at Kart&Fun?", "Кто может ездить в Kart&Fun?"), a: L("Depende del tipo de kart: Infantil 35cc (estatura entre 1,20 y 1,45 m, aprox. 5 a 10 años), Junior 160cc (entre 1,45 y 1,60 m, aprox. 10 a 14 años), Extreme 270cc (+15 años o más de 1,60 m) y Competición 420cc (mayores de 18 años). Nuestros monitores tienen decisión final sobre cualquier duda de tamaño. Si habéis contratado un evento, sólo se suspenderá si está lloviendo.", "It depends on the kart: Kids' 35cc (height 1.20–1.45 m, approx. age 5 to 10), Junior 160cc (1.45–1.60 m, approx. age 10 to 14), Extreme 270cc (15+ or over 1.60 m) and Competition 420cc (over 18). Our instructors have the final say on any size doubt. If you have booked an event, it will only be suspended if it is raining.", "Зависит от карта: Infantil 35cc (рост 1,20–1,45 м, примерно 5–10 лет), Junior 160cc (1,45–1,60 м, примерно 10–14 лет), Extreme 270cc (15+ или выше 1,60 м) и Competición 420cc (старше 18 лет). Последнее слово по росту — за инструкторами. Если вы заказали мероприятие, оно переносится только если идёт дождь.") },
      { q: L("¿Y los niños menores?", "What about younger children?", "А младшие дети?"), a: L("Los niños pueden subir siempre que lleguen a los pedales. Si no llegan no os preocupéis, disponemos de karts dobles para que puedan ir con vosotros. Si habéis contratado un evento, sólo se suspenderá si está lloviendo.", "Children can ride as long as they can reach the pedals. If they can't, don't worry: we have two-seater karts so they can ride with you. If you have booked an event, it will only be suspended if it is raining.", "Дети могут ездить, если достают до педалей. Если не достают — не беспокойтесь: у нас есть двухместные карты, чтобы они ехали с вами. Если вы заказали мероприятие, оно переносится только если идёт дождь.") },
      { q: L("Somos un grupo. ¿Tenemos tarifas diferentes?", "We are a group. Do we have different rates?", "Мы группа. Есть ли у нас другие тарифы?"), a: L("Tenemos productos especiales para grupos. Puedes consultarlos en nuestra web y si no encuentras lo que quieres ponte en contacto con nosotros y diseñamos tu producto a medida. Si habéis contratado un evento, sólo se suspenderá si está lloviendo.", "We have special products for groups. You can see them on our website and if you can't find what you want, contact us and we will design a tailor-made product. If you have booked an event, it will only be suspended if it is raining.", "У нас есть специальные предложения для групп. Их можно посмотреть на сайте, а если нужного нет — свяжитесь с нами, и мы разработаем продукт под вас. Если вы заказали мероприятие, оно переносится только если идёт дождь.") },
      { q: L("¿Qué me pongo?", "What should I wear?", "Что надеть?"), a: L("Se recomienda ropa cómoda y zapatos cerrados. Si habéis contratado un evento, sólo se suspenderá si está lloviendo.", "Comfortable clothes and closed shoes are recommended. If you have booked an event, it will only be suspended if it is raining.", "Рекомендуется удобная одежда и закрытая обувь. Если вы заказали мероприятие, оно переносится только если идёт дождь.") },
      { q: L("¿Puedo llevar mi propio casco?", "Can I bring my own helmet?", "Можно прийти со своим шлемом?"), a: L("Sí, ¡por supuesto! Siempre y cuando sea un casco homologado, cerrado y con protección para los ojos. Cualquier otro tipo de casco no está permitido.", "Yes, of course! As long as it is an approved, full-face helmet with eye protection. Any other type of helmet is not allowed.", "Да, конечно! Если шлем сертифицированный, закрытый и с защитой глаз. Любые другие шлемы не допускаются.") },
      { q: L("¿Puedo alquilar el circuito?", "Can I rent the circuit?", "Можно арендовать трассу?"), a: L("¡Por supuesto! Puedes alquilar el circuito para celebrar eventos, organizar vuestros propios campeonatos o correr con tu propio kart (sólo disponible bajo reserva en los horarios habilitados para ello).", "Of course! You can rent the circuit to hold events, organise your own championships or race with your own kart (only available by booking at the times set aside for it).", "Конечно! Можно арендовать трассу для мероприятий, собственных чемпионатов или заездов на своём карте (только по брони в отведённые для этого часы).") },
      { q: L("¿Es necesario reservar?", "Is booking necessary?", "Нужно ли бронировать?"), a: L("No, pero es recomendable que lo hagas para asegurar tu plaza.", "No, but it is recommended to secure your place.", "Нет, но рекомендуется — чтобы гарантировать место.") },
      { q: L("He decidido que quiero reservar en Kart&Fun. ¿Qué hago ahora?", "I've decided I want to book at Kart&Fun. What do I do now?", "Я решил забронировать в Kart&Fun. Что делать дальше?"), a: L("Puedes pasarte por nuestra oficina, mandarnos un e-mail a info@kartfun.es o llamarnos al 951 13 69 18 ó 625 08 08 53.", "You can drop by our office, send us an e-mail at info@kartfun.es or call us on 951 13 69 18 or 625 08 08 53.", "Можно зайти в наш офис, написать на info@kartfun.es или позвонить: 951 13 69 18 или 625 08 08 53.") },
      { q: L("¿Puedo reservar online?", "Can I book online?", "Можно бронировать онлайн?"), a: L("Sí, puedes reservar ONLINE a través del apartado RESERVAS de nuestra WEB.", "Yes, you can book ONLINE through the BOOKINGS section of our WEBSITE.", "Да, можно бронировать ОНЛАЙН в разделе БРОНЬ нашего САЙТА.") },
      { q: L("¿En qué pista se corre?", "Which track do you race on?", "На какой трассе гоняют?"), a: L("Los delfino, mini y biplazas corren en nuestra pista Daytona, mientras que los junior, biplazas y los extreme lo hacen en Le Mans.", "The delfino, mini and two-seaters race on our Daytona track, while the junior, two-seaters and extremes race on Le Mans.", "Delfino, mini и двухместные ездят на нашей трассе Daytona, а junior, двухместные и extreme — на Le Mans.") },
      { q: L("¿Cuándo se abre el circuito para convertirse en la pista Grand Prix?", "When is the circuit opened up to become the Grand Prix track?", "Когда трасса открывается как Grand Prix?"), a: L("El circuito Grand Prix se habilita únicamente en nuestros torneos y campeonatos.", "The Grand Prix circuit is only opened for our tournaments and championships.", "Трасса Grand Prix открывается только для наших турниров и чемпионатов.") },
      { q: L("¿Puedo hacer eventos o fiestas infantiles?", "Can I hold events or children's parties?", "Можно ли провести мероприятие или детский праздник?"), a: L("¡Claro! Tenemos espacio para organizar todo tipo de eventos, pregunta por nuestros eventos y fiestas infantiles en info@kartfun.es o en los teléfonos 951 13 69 18 ó 625 08 08 53.", "Of course! We have space to organise all kinds of events; ask about our events and children's parties at info@kartfun.es or on 951 13 69 18 or 625 08 08 53.", "Конечно! У нас есть место для любых мероприятий — спрашивайте о событиях и детских праздниках: info@kartfun.es или 951 13 69 18 / 625 08 08 53.") },
      { q: L("¿Los que no corren pueden entrar a la pista?", "Can non-drivers enter the track?", "Могут ли зрители выходить на трассу?"), a: L("Los acompañantes no pueden entrar en pista pero podrán apoyarte mientras corres desde la terraza de nuestro Paddock Bar.", "Companions cannot enter the track but can cheer you on while you race from the terrace of our Paddock Bar.", "Сопровождающие не могут выходить на трассу, но смогут болеть за вас с террасы нашего Paddock Bar.") }
    ]
  };

  /* ---------- Рекорды (ДЕМО-данные, выдуманные) ---------- */
  KF.leaderboard = {
    title: L("Tabla de tiempos", "Timing board", "Таблица времени"),
    demo: L("DEMO · datos ficticios", "DEMO · fictional data", "ДЕМО · вымышленные данные"),
    note: L("Concepto: así podrían mostrarse los récords de cada pista. Pilotos y tiempos inventados.", "Concept: this is how each track's records could be shown. Drivers and times are made up.", "Концепт: так могли бы выглядеть рекорды каждой трассы. Пилоты и время выдуманы."),
    cols: { pos: L("Pos", "Pos", "Поз"), driver: L("Piloto", "Driver", "Пилот"), kart: L("Kart", "Kart", "Карт"), time: L("Mejor vuelta", "Best lap", "Лучший круг"), gap: L("Dif.", "Gap", "Отст.") },
    classes: [
      { id: "comp", label: L("Competición 420cc", "Competition 420cc", "Competición 420cc") },
      { id: "ext", label: L("Extreme 270cc", "Extreme 270cc", "Extreme 270cc") },
      { id: "jun", label: L("Junior 160cc", "Junior 160cc", "Junior 160cc") }
    ],
    // секунды; Málaga 720 м, Estepona 840 м
    data: {
      malaga: {
        comp: [["Nico R.", 41.236], ["Marta G.", 41.704], ["Álex P.", 42.018], ["Dani F.", 42.377], ["Sofía L.", 42.805], ["Iker V.", 43.112]],
        ext: [["Lucía M.", 44.512], ["Javi C.", 44.951], ["Carla T.", 45.287], ["Hugo B.", 45.640], ["Pablo S.", 46.075], ["Eva N.", 46.420]],
        jun: [["Leo H.", 49.318], ["Mía D.", 49.902], ["Adri K.", 50.431], ["Noa P.", 50.877], ["Teo R.", 51.246], ["Vera Q.", 51.790]]
      },
      estepona: {
        comp: [["Marta G.", 46.081], ["Nico R.", 46.395], ["Sofía L.", 46.822], ["Iker V.", 47.140], ["Álex P.", 47.516], ["Dani F.", 47.933]],
        ext: [["Carla T.", 49.204], ["Lucía M.", 49.617], ["Hugo B.", 50.033], ["Javi C.", 50.388], ["Eva N.", 50.912], ["Pablo S.", 51.275]],
        jun: [["Mía D.", 54.126], ["Leo H.", 54.570], ["Noa P.", 55.044], ["Adri K.", 55.491], ["Vera Q.", 56.002], ["Teo R.", 56.388]]
      }
    }
  };

  /* ---------- Форма ---------- */
  KF.form = {
    title: L("Reserva", "Booking", "Бронирование"),
    sub: L("Kart&Fun Málaga y Estepona", "Kart&Fun Málaga and Estepona", "Kart&Fun Málaga и Estepona"),
    demoNote: L("Formulario de demostración: no se envía ni se guarda nada.", "Demo form: nothing is sent or stored.", "Демо-форма: ничего не отправляется и не сохраняется."),
    f: {
      name: L("Nombre", "Name", "Имя"),
      child: L("Nombre Niño/a", "Child's name", "Имя ребёнка"),
      company: L("Su empresa", "Your company", "Ваша компания"),
      phone: L("Número de teléfono", "Phone number", "Номер телефона"),
      email: L("Correo electrónico", "E-mail", "Эл. почта"),
      celebration: L("Es una Celebración", "Is it a celebration", "Это праздник"),
      yes: L("Sí", "Yes", "Да"),
      no: L("No", "No", "Нет"),
      place: L("Localidad", "Location", "Город"),
      type: L("Tipo de reserva", "Booking type", "Тип брони"),
      karts: L("Karts y pilotos", "Karts and drivers", "Карты и пилоты"),
      date: L("Introduzca Fecha", "Enter date", "Укажите дату"),
      notes: L("Observaciones", "Remarks", "Примечания"),
      privacy: L("Aceptación Política de Privacidad", "Acceptance of the Privacy Policy", "Согласие с политикой конфиденциальности"),
      send: L("Enviar", "Send", "Отправить"),
      required: L("Campo obligatorio", "Required field", "Обязательное поле")
    },
    types: {
      general: L("Reserva general", "General booking", "Обычная бронь"),
      cumple: L("Cumpleaños infantil", "Children's birthday", "Детский день рождения"),
      despedida: L("Despedida de soltero", "Stag / hen party", "Мальчишник / девичник"),
      team: L("Team Building", "Team Building", "Тимбилдинг")
    },
    privacyText: L(
      "Le informamos que el responsable del tratamiento de estos datos es Kart&Fun Centro de Ocio, S.L. y la finalidad del mismo es la gestión, estudio y resolución de las consultas efectuadas, encontrándonos legitimados para este tratamiento a través del consentimiento que nos está otorgando en este acto. Usted certifica que es mayor de 14 años y que por lo tanto posee la capacidad legal necesaria para la prestación de este consentimiento y todo ello, de conformidad con lo establecido en la Política de Privacidad. Puede usted acceder, rectificar y suprimir los datos, así como otros derechos, como se explica en la información adicional. Puede consultar la información adicional y detallada sobre Protección de Datos en nuestro Aviso Legal.",
      "We inform you that the controller of this data is Kart&Fun Centro de Ocio, S.L. and its purpose is the management, study and resolution of the enquiries made; we are legitimised for this processing through the consent you give us by this act. You certify that you are over 14 years old and therefore have the legal capacity needed to give this consent, all in accordance with the Privacy Policy. You may access, rectify and delete the data, as well as exercise other rights, as explained in the additional information. You can consult the additional, detailed information on Data Protection in our Legal Notice.",
      "Сообщаем, что оператором этих данных является Kart&Fun Centro de Ocio, S.L.; цель обработки — рассмотрение и решение поступивших обращений; правовое основание — ваше согласие, даваемое настоящим действием. Вы подтверждаете, что вам больше 14 лет и вы обладаете правоспособностью для дачи согласия, в соответствии с Политикой конфиденциальности. Вы можете получать доступ к данным, исправлять и удалять их, а также пользоваться другими правами, как указано в дополнительной информации. Подробную информацию о защите данных можно найти в нашем Правовом уведомлении."
    ),
    done: L("¡Reserva de demostración recibida!", "Demo booking received!", "Демо-бронь получена!"),
    doneP: L("En la web real, el equipo de Kart&Fun te confirmaría por teléfono o e-mail. Resumen:", "On the real site the Kart&Fun team would confirm by phone or e-mail. Summary:", "На реальном сайте команда Kart&Fun подтвердила бы по телефону или e-mail. Сводка:"),
    langLabel: { es: "Español", en: "English", ru: "Русский" }
  };

  /* ---------- Калькулятор ---------- */
  KF.calc = {
    title: L("Calculadora de precio", "Price calculator", "Калькулятор цены"),
    sub: L("Elige pista, tipo de reserva y karts: te decimos cuánto cuesta.", "Pick a track, booking type and karts — we tell you the price.", "Выберите трассу, тип брони и карты — мы посчитаем стоимость."),
    modes: {
      single: L("Carreras individuales", "Individual races", "Индивидуальные заезды"),
      group: L("Grupo (mín. 10)", "Group (min. 10)", "Группа (от 10)"),
      cumple: L("Cumpleaños (mín. 6 niños)", "Birthday (min. 6 children)", "День рождения (от 6 детей)")
    },
    pilots: L("Pilotos", "Drivers", "Пилотов"),
    sessions: L("Sesiones de 8 min", "8-min sessions", "Заездов по 8 мин"),
    people: L("Personas", "People", "Человек"),
    children: L("Niños", "Children", "Детей"),
    format: L("Formato", "Format", "Формат"),
    day: L("Día", "Day", "День"),
    dayWeek: L("Lunes a viernes", "Monday to Friday", "Пн–Пт"),
    daySun: L("Domingos y festivos", "Sundays and holidays", "Вс и праздники"),
    total: L("Total estimado", "Estimated total", "Ориентировочная стоимость"),
    perPerson: L("por persona", "per person", "на человека"),
    laps: L("vueltas", "laps", "кругов"),
    minWarn: (n) => L(`Mínimo ${n} personas para esta modalidad.`, `Minimum ${n} people for this format.`, `Минимум ${n} человек для этого формата.`),
    minWarnKids: L("Mínimo 6 niños para cumpleaños.", "Minimum 6 children for birthdays.", "Минимум 6 детей для дня рождения."),
    book: L("Reservar con esta selección", "Book with this selection", "Забронировать с этим выбором"),
    note: L("Precios orientativos según la web oficial; la confirmación final la da el equipo.", "Indicative prices based on the official site; the team gives final confirmation.", "Цены ориентировочные, по данным официального сайта; окончательное подтверждение даёт команда."),
    biplazaPer: L("30 € por sesión", "€30 per session", "30 € за заезд")
  };

  /* ---------- Интерфейс ---------- */
  KF.ui = {
    "meta.title": L("Kart&Fun · Karting en Málaga y Estepona (concepto de rediseño)", "Kart&Fun · Karting in Málaga and Estepona (redesign concept)", "Kart&Fun · Картинг в Малаге и Эстепоне (концепт редизайна)"),
    "nav.circuitos": L("Circuitos", "Circuits", "Трассы"),
    "nav.tarifas": L("Tarifas", "Prices", "Тарифы"),
    "nav.karts": L("Karts", "Karts", "Карты"),
    "nav.eventos": L("Celebraciones", "Celebrations", "Праздники"),
    "nav.escuela": L("Escuela", "School", "Школа"),
    "nav.ranking": L("Tiempos", "Timing", "Время"),
    "nav.media": L("Vídeos y tour", "Videos & tour", "Видео и тур"),
    "nav.blog": L("Blog", "Blog", "Блог"),
    "nav.faq": L("FAQ", "FAQ", "FAQ"),
    "nav.contacto": L("Contacto", "Contact", "Контакты"),
    "nav.reserva": L("Reserva", "Book", "Бронь"),
    "nav.info": L("Información", "Information", "Информация"),
    "nav.menu": L("Menú", "Menu", "Меню"),
    "nav.close": L("Cerrar menú", "Close menu", "Закрыть меню"),
    "snd.label": L("Sonido de motor", "Engine sound", "Звук мотора"),
    "snd.on": L("activado", "on", "включён"),
    "snd.off": L("desactivado", "off", "выключен"),
    "snd.vol": L("Volumen del motor", "Engine volume", "Громкость мотора"),
    "snd.invite": L("🔊 Activa el sonido del motor", "🔊 Turn on the engine sound", "🔊 Включи звук мотора"),
    "snd.activate": L("Activar", "Turn on", "Включить"),
    "snd.dismiss": L("Cerrar aviso", "Dismiss", "Закрыть подсказку"),
    "hero.kicker": L("Karting en Málaga y Estepona", "Karting in Málaga and Estepona", "Картинг в Малаге и Эстепоне"),
    "hero.title1": L("2 circuitos con 2 km de pista, 46 curvas", "2 circuits with 2 km of track, 46 corners", "2 трассы, 2 км асфальта, 46 поворотов"),
    "hero.title2": L("¡Y más de 1000 sensaciones!", "And over 1000 sensations!", "И больше 1000 ощущений!"),
    "hero.open": L("Abrimos TODOS los días de 11:00 a 21:00 y se atiende SIN RESERVA.", "We open EVERY day from 11:00 to 21:00 and serve you WITHOUT booking.", "Открыты КАЖДЫЙ день с 11:00 до 21:00, принимаем БЕЗ БРОНИ."),
    "hero.except": L("(Excepto para carreras especiales para grupos de adultos con un mínimo de 10 personas)", "(Except for special races for adult groups of at least 10 people)", "(Кроме особых гонок для групп взрослых — минимум 10 человек)"),
    "hero.cta": L("¡Reserva ya mismo!", "Book right now!", "Бронируй прямо сейчас!"),
    "hero.cta2": L("Ver tarifas", "See prices", "Смотреть тарифы"),
    "hero.best": L("La mejor experiencia entre amigos", "The best experience among friends", "Лучшее приключение с друзьями"),
    "hero.hint": L("Mueve el ratón o haz scroll: la cámara te sigue", "Move the mouse or scroll: the camera follows you", "Двигайте мышью или листайте — камера следует за вами"),
    "hero.fallback": L("Modo ligero activado", "Lightweight mode on", "Включён лёгкий режим"),
    "hud.lap": L("VUELTA", "LAP", "КРУГ"),
    "hud.speed": L("km/h", "km/h", "км/ч"),
    "hud.track": L("Pista", "Track", "Трасса"),
    "lights.go": L("¡YA!", "GO!", "СТАРТ!"),
    "lights.skip": L("Saltar", "Skip", "Пропустить"),
    "marquee": L("Málaga · Estepona · 2 circuitos · 2 km · 46 curvas · sin reserva · 11:00–21:00 · ", "Málaga · Estepona · 2 circuits · 2 km · 46 corners · no booking · 11:00–21:00 · ", "Малага · Эстепона · 2 трассы · 2 км · 46 поворотов · без брони · 11:00–21:00 · "),
    "stats.circuits": L("circuitos", "circuits", "трассы"),
    "stats.km": L("km de pista", "km of track", "км трассы"),
    "stats.corners": L("curvas", "corners", "поворотов"),
    "stats.sens": L("sensaciones", "sensations", "ощущений"),
    "stats.hours": L("abierto cada día", "open every day", "открыто каждый день"),
    "sec.circuitos": L("Circuitos", "Circuits", "Трассы"),
    "sec.circuitosSub": L("La mejor experiencia entre amigos", "The best experience among friends", "Лучшее приключение с друзьями"),
    "sec.tarifas": L("Horarios y tarifas", "Hours and prices", "Часы и тарифы"),
    "sec.grupos": L("Carreras para grupos", "Group races", "Гонки для групп"),
    "sec.karts": L("Nuestros karts", "Our karts", "Наши карты"),
    "sec.eventos": L("Celebraciones y eventos", "Celebrations and events", "Праздники и события"),
    "sec.escuela": L("Escuela de karting", "Karting school", "Картинг-школа"),
    "sec.ranking": L("Tabla de tiempos", "Timing board", "Таблица времени"),
    "sec.media": L("Colaboraciones, vídeos y tour virtual", "Collaborations, videos and virtual tour", "Коллаборации, видео и виртуальный тур"),
    "sec.blog": L("Blog", "Blog", "Блог"),
    "sec.faq": L("Preguntas frecuentes", "Frequently asked questions", "Частые вопросы"),
    "sec.contacto": L("Dónde estamos", "Where to find us", "Где нас найти"),
    "sec.newsletter": L("Suscríbete a nuestro newsletter", "Subscribe to our newsletter", "Подпишитесь на рассылку"),
    "tab.single": L("Individuales", "Individual", "Индивидуальные"),
    "tab.group": L("Grupos", "Groups", "Группы"),
    "tab.cumple": L("Cumpleaños infantiles", "Children's birthdays", "Детские дни рождения"),
    "tab.despedidas": L("Despedidas de soltero", "Stag & hen parties", "Мальчишники и девичники"),
    "tab.team": L("Team Building", "Team Building", "Тимбилдинг"),
    "tab.virtual": L("Tour virtual", "Virtual tour", "Виртуальный тур"),
    "btn.book": L("Reservar", "Book", "Забронировать"),
    "btn.bookNow": L("¡Reserva ahora!", "Book now!", "Забронировать!"),
    "btn.details": L("Más detalles", "More details", "Подробнее"),
    "btn.play": L("Reproducir vídeo", "Play video", "Смотреть видео"),
    "btn.openTour": L("Abrir tour virtual", "Open virtual tour", "Открыть тур"),
    "btn.openMap": L("Abrir en Google Maps", "Open in Google Maps", "Открыть в Google Maps"),
    "btn.loadMap": L("Cargar mapa interactivo", "Load interactive map", "Загрузить интерактивную карту"),
    "btn.subscribe": L("Suscríbete", "Subscribe", "Подписаться"),
    "btn.call": L("Llamar", "Call", "Позвонить"),
    "newsletter.p": L("¡Para ser el primero en enterarte de nuestros eventos y promociones!", "To be the first to hear about our events and promotions!", "Чтобы первыми узнавать о наших событиях и акциях!"),
    "newsletter.ph": L("Tu correo electrónico", "Your e-mail", "Ваш e-mail"),
    "newsletter.thanks": L("¡Gracias! (demo: no se ha guardado nada)", "Thanks! (demo: nothing was stored)", "Спасибо! (демо: ничего не сохранено)"),
    "contact.title": L("Información", "Information", "Информация"),
    "contact.hours": L("Horario de 11:00 a 21:00. Se atiende sin reserva. (Excepto carreras para grupos — mínimo 10 personas)", "Hours 11:00 to 21:00. No booking needed. (Except group races — minimum 10 people)", "Часы работы 11:00–21:00. Без брони. (Кроме групповых гонок — минимум 10 человек)"),
    "contact.coords": L("Coordenadas", "Coordinates", "Координаты"),
    "contact.gps": L("Coordenadas GPS", "GPS coordinates", "GPS-координаты"),
    "contact.follow": L("Síguenos", "Follow us", "Мы в соцсетях"),
    "contact.menu": L("Menú", "Menu", "Меню"),
    "contact.about": L("Acerca de nosotros", "About us", "О нас"),
    "contact.us": L("Contáctanos", "Contact us", "Связаться с нами"),
    "contact.other": L("Otros teléfonos", "Other phone numbers", "Другие телефоны"),
    "contact.res": L("Teléfono de reservas", "Reservations phone", "Телефон для брони"),
    "foot.concept": L("Concepto de rediseño", "Redesign concept", "Концепт редизайна"),
    "foot.notice": L("Propuesta conceptual de rediseño — no es el sitio oficial", "Redesign concept proposal — not the official website", "Концепт-предложение редизайна — не официальный сайт"),
    "foot.notice2": L("Concepto-propuesta de rediseño del sitio web de Kart&Fun. Textos, precios y datos proceden de kartfun.es; las fotos son de terceros con licencia Creative Commons (ver créditos) y no muestran las pistas reales; la tabla de tiempos es una demo.", "Redesign concept proposal for the Kart&Fun website. Texts, prices and data come from kartfun.es; photos are third-party Creative Commons images (see credits) and do not show the real tracks; the timing board is a demo.", "Концепт-предложение редизайна сайта Kart&Fun. Тексты, цены и данные взяты с kartfun.es; фото — сторонние, по лицензиям Creative Commons (см. авторов), и не показывают реальные трассы; таблица времени — демо."),
    "foot.visit": L("Ir al sitio original kartfun.es", "Go to the original kartfun.es", "Перейти на оригинал kartfun.es"),
    "foot.credit": L("Sitio original creado por", "Original site created by", "Оригинальный сайт создан"),
    "foot.cookies": L("Política de Cookies", "Cookie Policy", "Политика cookies"),
    "foot.rights": L("Kart&Fun es una marca de Kart&Fun Centro de Ocio, S.L.", "Kart&Fun is a brand of Kart&Fun Centro de Ocio, S.L.", "Kart&Fun — марка Kart&Fun Centro de Ocio, S.L."),
    "cookie.text": L("Utilizamos cookies para ofrecerle una mejor experiencia de usuario en este sitio web. (Demo: este concepto no usa cookies de seguimiento.)", "We use cookies to offer you a better user experience on this website. (Demo: this concept uses no tracking cookies.)", "Мы используем cookies для лучшего пользовательского опыта. (Демо: этот концепт не использует cookies для отслеживания.)"),
    "cookie.necessary": L("Solo las necesarias", "Only the necessary ones", "Только необходимые"),
    "cookie.accept": L("Acepto", "I accept", "Принимаю"),
    "map.soon": L("Mapa de ubicación", "Location map", "Карта расположения"),
    "kart.session8": L("Sesión de 8 min", "8-min session", "Заезд 8 мин"),
    "modal.close": L("Cerrar", "Close", "Закрыть"),
    "motor.note": L("Motor Honda", "Honda engine", "Двигатель Honda"),
    "demo.tag": L("DEMO", "DEMO", "ДЕМО"),
    "lang.label": L("Idioma", "Language", "Язык"),
    "track.switch": L("Pista", "Track", "Трасса"),
    "length": L("de cuerda", "rope length", "по траектории"),
    "width": L("de ancho mín.", "min. width", "мин. ширина"),
    "lapsLabel": L("vueltas en carrera", "race laps", "кругов в гонке"),
    "unit.m": L("m", "m", "м"),
    "sizeOk": L("Pilotos", "Drivers", "Пилоты"),
    "nl.error": L("Escribe un correo válido", "Enter a valid e-mail", "Введите корректный e-mail")
  };

  window.KF = KF;
})();

/* Фото: Creative Commons через Openverse / Flickr. Назначение кадров (ph) и авторы (photos). */
window.KF.ph = {"hero": ["kart35"], "heroCols": [["kart35","kart94",["kart262","kart83"],"kart226"],["kart275","kart36",["kart270","kart4"],"kart266"],["kart20","kart279",["kart83","kart262"],"kart109"],["kart36","kart226",["kart94","kart275"],"kart270"],["kart4","kart266",["kart35","kart279"],"kart20"]], "band": [["kart262","kart94","kart83","kart36","kart270","kart226"], ["kart101","kart82","kart96","kart278","kart279","kart266"], ["kart275","kart35","kart4","kart20","kart109","kart83"], ["kart105","kart113","kart115","kart110","kart265","kart96"]], "circ": {"malaga": "kart270", "estepona": "kart226"}, "tour": {"malaga": "kart94", "estepona": "kart262"}, "fleet": ["kart266", "kart279", "kart278"], "kHero": ["kart20", "kart109"], "ev": {"despedidas": "kart96", "cumple": "kart82", "team": "kart101", "escuela": "kart278", "reserva": "kart106", "info": "kart113"}, "school": ["kart105", "kart110", "kart115"], "blog": ["kart109", "kart115", "kart265", "kart106", "kart110"], "gal": ["kart4", "kart115", "kart105", "kart113", "kart96", "kart106", "kart110", "kart279"]};
window.KF.photos = [
{
"f": "kart35",
"title": "Go-kart @ Orchard",
"author": "GeorgeTan",
"lic": "Public Domain Mark 1.0",
"src": "https://www.flickr.com/photos/171425013@N02/48773210752",
"alt": {
"es": "Piloto con casco blanco en un kart rojo entre bordillos rojiblancos",
"en": "Driver in a white helmet in a red kart between red-and-white kerbs",
"ru": "Пилот в белом шлеме на красном карте между красно-белыми поребриками"
}
},
{
"f": "kart275",
"title": "Team Alpha take the chequered flag",
"author": "Supermac1961",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/72752141@N00/3874057437",
"alt": {
"es": "Piloto de kart ondeando la bandera de cuadros",
"en": "Kart driver waving the chequered flag",
"ru": "Пилот карта машет клетчатым флагом"
}
},
{
"f": "kart4",
"title": "Go Karting",
"author": "mynameisharsha",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/27526538@N07/3287660932",
"alt": {
"es": "Kart azul número 3 tomando una curva entre neumáticos",
"en": "Blue kart number 3 cornering between tyre walls",
"ru": "Синий карт №3 в повороте между покрышками"
}
},
{
"f": "kart36",
"title": "Double vision: go-kart @ Orchard",
"author": "GeorgeTan",
"lic": "Public Domain Mark 1.0",
"src": "https://www.flickr.com/photos/171425013@N02/48772674003",
"alt": {
"es": "Dos karts rojos lado a lado en plena carrera",
"en": "Two red karts side by side in a race",
"ru": "Два красных карта борются бок о бок"
}
},
{
"f": "kart83",
"title": "Kart racing can be close racing!",
"author": "Supermac1961",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/72752141@N00/4941746572",
"alt": {
"es": "Dos karts compitiendo en una curva",
"en": "Two karts battling through a corner",
"ru": "Два карта борются в повороте"
}
},
{
"f": "kart270",
"title": "Competing",
"author": "Vassilis Online",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/42741557@N05/15381394521",
"alt": {
"es": "Dos karts en una carrera nocturna con público",
"en": "Two karts in a night race in front of a crowd",
"ru": "Два карта в ночной гонке перед зрителями"
}
},
{
"f": "kart226",
"title": "Briggs & Stratton Motorplex (07.01.08)",
"author": "royal_broil",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/56091178@N00/2630391984",
"alt": {
"es": "Karts en un circuito con colinas verdes",
"en": "Karts on a circuit with green hills",
"ru": "Карты на трассе среди зелёных холмов"
}
},
{
"f": "kart262",
"title": "Kart - Guapimirim - RJ",
"author": "Shinagawa",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/75062593@N00/14243311406",
"alt": {
"es": "Piloto con casco amarillo levanta el pulgar a bordo de un kart",
"en": "Driver in a yellow helmet gives a thumbs-up in a kart",
"ru": "Пилот в жёлтом шлеме показывает большой палец в карте"
}
},
{
"f": "kart94",
"title": "Kart Racing",
"author": "Thomás",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/21862121@N04/8849121295",
"alt": {
"es": "Parrilla de salida con karts numerados y pilotos con casco",
"en": "Starting grid with numbered karts and helmeted drivers",
"ru": "Стартовая решётка с карт-номерами и пилотами в шлемах"
}
},
{
"f": "kart266",
"title": "Racing",
"author": "jgoge",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/9021032@N02/8671151518",
"alt": {
"es": "Piloto con casco rojo y el pulgar arriba en un kart rojo",
"en": "Driver in a red helmet with a thumbs-up in a red kart",
"ru": "Пилот в красном шлеме с поднятым пальцем на красном карте"
}
},
{
"f": "kart279",
"title": "Driver",
"author": "jgoge",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/9021032@N02/5601908809",
"alt": {
"es": "Piloto joven con mono rojo en un kart de competición",
"en": "Young driver in a red race suit in a racing kart",
"ru": "Юный пилот в красном комбинезоне на гоночном карте"
}
},
{
"f": "kart278",
"title": "Karting Sils",
"author": "TheGalleryCars",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/74537521@N02/6761695899",
"alt": {
"es": "Niño piloto con casco amarillo en un kart",
"en": "Child driver in a yellow helmet in a kart",
"ru": "Юный пилот в жёлтом шлеме на карте"
}
},
{
"f": "kart20",
"title": "Go-karting",
"author": "cobaltfish",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/23765024@N05/9610979591",
"alt": {
"es": "Piloto con casco plateado en un kart rojo sobre el asfalto",
"en": "Driver in a silver helmet in a red kart on the tarmac",
"ru": "Пилот в серебристом шлеме на красном карте по асфальту"
}
},
{
"f": "kart82",
"title": "PaulyRacing | Go Kart Racing Charlotte NC",
"author": "PaulyRacing",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/69059447@N03/7795733536",
"alt": {
"es": "Niño junto a su kart en el paddock",
"en": "A boy next to his kart in the paddock",
"ru": "Мальчик рядом со своим картом в паддоке"
}
},
{
"f": "kart96",
"title": "Kart Racing",
"author": "das farbamt",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/23766028@N00/3392091376",
"alt": {
"es": "Grupo de amigos con cascos y pulgares arriba junto a la pista",
"en": "Group of friends in helmets giving thumbs-up by the track",
"ru": "Друзья в шлемах показывают большие пальцы у трассы"
}
},
{
"f": "kart106",
"title": "3rd position medal in Kart Racing",
"author": "::Tanty::",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/21073656@N03/16224229199",
"alt": {
"es": "Medalla de tercer puesto con cinta de cuadros",
"en": "Third-place medal with a chequered ribbon",
"ru": "Медаль за третье место с клетчатой лентой"
}
},
{
"f": "kart113",
"title": "Kart Racing",
"author": "das farbamt",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/23766028@N00/3391281087",
"alt": {
"es": "Volantes de karts alineados en boxes",
"en": "Kart steering wheels lined up in the pit lane",
"ru": "Рули картов в ряд в пит-лейне"
}
},
{
"f": "kart105",
"title": "Kart Racing",
"author": "das farbamt",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/23766028@N00/3392092044",
"alt": {
"es": "Piloto con casco azul de perfil en un kart",
"en": "Driver in a blue helmet in profile in a kart",
"ru": "Пилот в синем шлеме в профиль на карте"
}
},
{
"f": "kart110",
"title": "Kart Racing",
"author": "das farbamt",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/23766028@N00/3392092278",
"alt": {
"es": "Detalle de un kart de competición en boxes",
"en": "Close-up of a racing kart in the pits",
"ru": "Крупный план гоночного карта в боксах"
}
},
{
"f": "kart115",
"title": "Karting Race Suits and Helmets",
"author": "MrT HK",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/52962176@N08/13796602533",
"alt": {
"es": "Monos y cascos de piloto colgados en una exposición",
"en": "Race suits and helmets on display",
"ru": "Гоночные комбинезоны и шлемы на выставке"
}
},
{
"f": "kart109",
"title": "Kart Racing",
"author": "Thomás",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/21862121@N04/8849120179",
"alt": {
"es": "Parrilla de karts saliendo en un circuito rodeado de árboles",
"en": "A pack of karts leaving the grid on a tree-lined circuit",
"ru": "Пелотон картов на старте трассы среди деревьев"
}
},
{
"f": "kart101",
"title": "Kart Racing",
"author": "das farbamt",
"lic": "CC BY-SA 2.0",
"src": "https://www.flickr.com/photos/23766028@N00/3391281303",
"alt": {
"es": "Mecánicos preparando karts en boxes",
"en": "Mechanics preparing karts in the pit lane",
"ru": "Механики готовят карты в пит-лейне"
}
},
{
"f": "kart265",
"title": "Chris Kart",
"author": "Fredo in (((Stereo)))",
"lic": "CC BY 2.0",
"src": "https://www.flickr.com/photos/24146462@N02/4948134429",
"alt": {
"es": "Piloto con casco amarillo tomando una curva en un kart rojo y blanco",
"en": "Driver in a yellow helmet cornering in a red-and-white kart",
"ru": "Пилот в жёлтом шлеме в повороте на красно-белом карте"
}
}
];
