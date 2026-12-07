/* dev/data.js — контент страницы. Контакт ставится ТОЛЬКО здесь. */
window.CONTACT = {
  email: "darkomegamatrix@gmail.com" // например "name@example.com"; пусто = кнопки «Написать» скрыты
};

window.BASE = "https://womegaw.github.io/portfolio/";

window.WORKS = [
  { id: "jewelry", dir: "jewelry", kind: "site", name: "NOCTIS", d: {
    en: "Jewelry house: dark cinematic site with scroll scenes, real photos and sound.",
    ru: "Ювелирный дом: тёмный кинематографичный сайт со сценами на скролле, реальными фото и звуком.",
    uk: "Ювелірний дім: темний кінематографічний сайт зі сценами на прокручуванні, реальними фото та звуком.",
    pl: "Dom jubilerski: ciemna, filmowa strona ze scenami przy przewijaniu, prawdziwymi zdjęciami i dźwiękiem.",
    es: "Casa de joyería: web oscura y cinematográfica con escenas al hacer scroll, fotos reales y sonido." } },
  { id: "malagamotor", dir: "malagamotor", kind: "site", name: "Málaga Motor", d: {
    en: "Car rental on the Costa del Sol, styled as a 70s road movie: film countdown intro, widescreen frame.",
    ru: "Прокат авто на Коста-дель-Соль в стиле дорожного кино 70-х: заставка с киноотсчётом, широкий экран.",
    uk: "Прокат авто на Коста-дель-Соль у стилі дорожнього кіно 70-х: заставка з кіновідліком, широкий екран.",
    pl: "Wypożyczalnia aut na Costa del Sol w stylu kina drogi z lat 70.: intro z odliczaniem, szeroki kadr.",
    es: "Alquiler de coches en la Costa del Sol al estilo road movie de los 70: intro con cuenta atrás, formato panorámico." } },
  { id: "yachts", dir: "yachts", kind: "site", name: "SALITRE", d: {
    en: "Yacht charter in Puerto Banús: animated water over a real photo, a wake that follows the finger.",
    ru: "Аренда яхт в Пуэрто-Банусе: живая вода поверх реального фото, след за пальцем.",
    uk: "Оренда яхт у Пуерто-Банусі: жива вода поверх реального фото, слід за пальцем.",
    pl: "Czarter jachtów w Puerto Banús: żywa woda na prawdziwym zdjęciu, kilwater podążający za palcem.",
    es: "Chárter de yates en Puerto Banús: agua animada sobre una foto real y una estela que sigue al dedo." } },
  { id: "villas", dir: "villas", kind: "site", name: "Vertiente", d: {
    en: "Villa agency: 23 villas in 9 areas, interactive map, a background that passes through a whole day as you scroll.",
    ru: "Агентство вилл: 23 виллы в 9 районах, интерактивная карта, фон проживает целый день по мере прокрутки.",
    uk: "Агентство вілл: 23 вілли в 9 районах, інтерактивна карта, фон проживає цілий день під час прокручування.",
    pl: "Agencja willi: 23 wille w 9 dzielnicach, interaktywna mapa, tło przechodzi przez cały dzień podczas przewijania.",
    es: "Agencia de villas: 23 villas en 9 zonas, mapa interactivo y un fondo que recorre un día entero al hacer scroll." } },
  { id: "alba", dir: "alba", kind: "site", name: "ALBA", d: {
    en: "Perfume house: a 3D glass bottle (WebGL) you can rotate with a finger.",
    ru: "Парфюмерный дом: 3D-флакон из стекла (WebGL), который крутится пальцем.",
    uk: "Парфумерний дім: 3D-флакон зі скла (WebGL), який крутиться пальцем.",
    pl: "Dom perfumeryjny: szklany flakon 3D (WebGL), który obracasz palcem.",
    es: "Casa de perfumes: un frasco de cristal en 3D (WebGL) que se gira con el dedo." } },
  { id: "nails", dir: "nails", kind: "site", name: "Nácar", d: {
    en: "Manicure salon: cinematic slideshow and a gallery of works with the final price and time.",
    ru: "Маникюрный салон: киношное слайд-шоу и галерея работ с итоговой ценой и временем.",
    uk: "Манікюрний салон: кіношне слайд-шоу та галерея робіт з остаточною ціною й часом.",
    pl: "Salon manicure: filmowy pokaz slajdów i galeria prac z ostateczną ceną i czasem.",
    es: "Salón de manicura: presentación cinematográfica y galería de trabajos con precio final y duración." } },
  { id: "watchmaker", dir: "watchmaker", kind: "site", name: "Chronos", d: {
    en: "Watchmaker's workshop in a technical-drawing style: a mechanism assembled line by line, before/after slider.",
    ru: "Мастерская часовщика в стиле технического чертежа: механизм собирается линиями, слайдер «до/после».",
    uk: "Майстерня годинникаря в стилі технічного креслення: механізм збирається лініями, слайдер «до/після».",
    pl: "Pracownia zegarmistrza w stylu rysunku technicznego: mechanizm składany z linii, suwak „przed/po”.",
    es: "Taller de relojería con estilo de plano técnico: un mecanismo que se dibuja línea a línea y un comparador antes/después." } },
  { id: "beerlog", dir: "b-5a483a9ee2be", kind: "site", name: "BEERLOG", d: {
    en: "Demo concept for a real sports bar in Málaga: matches on 14 screens, boxing, PlayStation, a VIP room and a match-day kitchen.",
    ru: "Демо-концепт для реального спорт-бара в Малаге: матчи на 14 экранах, бокс, PlayStation, VIP-комната и кухня к матчу.",
    uk: "Демо-концепт для справжнього спорт-бару в Малазі: матчі на 14 екранах, бокс, PlayStation, VIP-кімната та кухня до матчу.",
    pl: "Demo-koncept dla prawdziwego baru sportowego w Maladze: mecze na 14 ekranach, boks, PlayStation, pokój VIP i kuchnia na dzień meczu.",
    es: "Demo conceptual para un bar deportivo real de Málaga: partidos en 14 pantallas, boxeo, PlayStation, sala VIP y cocina para el partido." } },
  { id: "air", dir: "air", kind: "app", name: "AIR//GAP", d: {
    en: "Sends data by sound: text goes out through a speaker and is received by another device's microphone, no Wi-Fi. Live spectrum, error correction.",
    ru: "Передача данных звуком: текст уходит через динамик, второе устройство принимает микрофоном, без Wi-Fi. Живой спектр, коррекция ошибок.",
    uk: "Передача даних звуком: текст іде через динамік, інший пристрій приймає мікрофоном, без Wi-Fi. Живий спектр, корекція помилок.",
    pl: "Przesyłanie danych dźwiękiem: tekst wychodzi z głośnika, a drugie urządzenie odbiera go mikrofonem, bez Wi-Fi. Widmo na żywo, korekcja błędów.",
    es: "Envío de datos por sonido: el texto sale por el altavoz y otro dispositivo lo recibe con el micrófono, sin Wi-Fi. Espectro en vivo y corrección de errores." } },
  { id: "wiray", dir: "wiray", kind: "app", name: "WI·RAY", d: {
    en: "A motion radar built on home Wi-Fi. The demo is a physical simulation in the browser, with a heat map of an apartment.",
    ru: "Радар движения на домашнем Wi-Fi. Демо — физическая симуляция в браузере с тепловой картой квартиры.",
    uk: "Радар руху на домашньому Wi-Fi. Демо — фізична симуляція в браузері з тепловою картою квартири.",
    pl: "Radar ruchu oparty na domowym Wi-Fi. Demo to symulacja fizyczna w przeglądarce z mapą cieplną mieszkania.",
    es: "Radar de movimiento con el Wi-Fi de casa. La demo es una simulación física en el navegador con mapa de calor de un piso." } },
  { id: "factura", dir: "factura", kind: "app", name: "Factura", d: {
    en: "Invoices and quotes for freelancers in Spain: VAT/IRPF, sequential numbering, live A4 preview and PDF, quarterly tax estimate.",
    ru: "Счета и сметы для автономо в Испании: IVA/IRPF, нумерация по порядку, живой предпросмотр A4 и PDF, оценка налогов за квартал.",
    uk: "Рахунки та кошториси для самозайнятих в Іспанії: IVA/IRPF, нумерація по порядку, живий перегляд A4 і PDF, оцінка податків за квартал.",
    pl: "Faktury i wyceny dla freelancerów w Hiszpanii: IVA/IRPF, numeracja po kolei, podgląd A4 na żywo i PDF, szacunek podatków za kwartał.",
    es: "Facturas y presupuestos para autónomos en España: IVA/IRPF, numeración correlativa, vista previa A4 en vivo, PDF y estimación trimestral de impuestos." } }
];

window.BUTLER_TAGS = ["Python", "Telegram Bot API", "automation", "CI", "tests"];

window.LEVELS = [
  { id: "ru", pct: 100, lvl: "native" },
  { id: "uk", pct: 100, lvl: "native" },
  { id: "pl", pct: 75, lvl: "B2" },
  { id: "es", pct: 75, lvl: "B2" },
  { id: "en", pct: 40, lvl: "A2–B1" }
];

window.T = {
  en: {
    htmlTitle: "Heorhii Nedosiekov (Carbonara) — AI-assisted developer",
    htmlDesc: "AI-assisted developer: websites, programs, Telegram bots, automation. Open to remote full-time work. Live demos inside.",
    skip: "Skip to content",
    nav: { elec: "Electronics", about: "About", services: "What I do", works: "Work", process: "How I work", terms: "Terms", langs: "Languages" },
    status: "Open to remote full-time work",
    aka: "aka Carbonara",
    sub: "AI-assisted developer — websites, programs, Telegram bots, automation",
    lead: "I build working software with AI tools: I set the task, check the result and refine it until it works. The proof is in the projects below.",
    write: "Write to me", seeWorks: "See my work",
    servicesH: "What I do",
    services: [
      ["Telegram bots", "Bots for requests, orders, reminders and notifications. I can build them with AI tools."],
      ["Automation", "Routine work turned into scripts: collecting data, reports, mailings, file processing."],
      ["Websites", "Landing pages and multi-section sites: responsive, fast, in several languages. See the demos below."],
      ["Internal tools", "Small programs for a team: invoices, calculators, dashboards, data entry — right in the browser."]
    ],
    elec: { h: "Electronics & inventions", text: "I solder and program microcontroller boards. Together with a friend I built a motion-triggered turret prototype (inspired by the turret from the game Rust): Raspberry Pi Pico W, motion sensors, a laser pointer module, a sound module, and rotating mechanisms driven by motors and servos, all programmed in Python. The board also serves a small web app: open its IP address from a phone and control the turret over Wi-Fi.", py: "Python: basic level (self-taught).", tag: "Inventor at heart." },
    mail: { copy: "Copy", copied: "Copied", gmail: "Open in Gmail", subj: "Hello Heorhii — about work" },
    botsH: "Bots & automation",
    butler: { title: "AI Butler — Telegram assistant that handles chats for me", lead: "A Python bot that takes over conversations while I'm away: it waits a configurable time (2 minutes by default), then answers for me by voice or text and keeps me informed.", items: ["Presence-aware: tracks whether I'm active in the chat; wait timer is configurable (/wait).","Message triage: urgent and danger messages are always answered; a keyword trigger for \"bot\" matches word forms and ignores look-alikes.","Two reply modes — short acknowledgement and dialog — with varied voice and text replies and per-chat rate limiting.","Owner notes: silent summaries of what the bot did, plus /status and /debug commands that explain every decision.","Engineering: scheduled ticker plus webhooks, automated CI deploy, 540+ automated tests."] },
    worksH: "Work",
    worksNote: "The sites below are demo concepts, not client orders. They show what I can build.",
    sitesH: "Websites", appsH: "Programs", open: "Open demo", kindSite: "Website", kindApp: "Program",
    processH: "How I work",
    process: [
      ["Task", "We discuss what is needed and what the result should look like."],
      ["Prototype", "I build a first working version with AI tools."],
      ["Revisions", "You review it, I fix and refine."],
      ["Launch", "I publish it and hand over the files and instructions."]
    ],
    termsH: "Terms",
    terms: [
      ["Availability", "Full time, 8 hours a day — ready for more if needed"],
      ["Format", "Remote"],
      ["Expected pay", "€1,500 / month (negotiable)"]
    ],
    langsH: "Languages",
    langNames: { ru: "Russian", uk: "Ukrainian", pl: "Polish", es: "Spanish", en: "English" },
    lvlNative: "native",
    contactH: "Contact", contactText: "Happy to talk about a role or a trial task.", contactNone: "Contact details on request.",
    footer: "All sites in this portfolio are demo concepts, not client orders.",
    uiLang: "Language"
  },
  ru: {
    htmlTitle: "Heorhii Nedosiekov (Carbonara) — разработчик на базе AI",
    htmlDesc: "Разработчик на базе AI: сайты, программы, Telegram-боты, автоматизация. Ищу удалённую работу на полный день. Живые демо внутри.",
    skip: "Перейти к содержимому",
    nav: { elec: "Электроника", about: "Обо мне", services: "Что делаю", works: "Работы", process: "Как работаю", terms: "Условия", langs: "Языки" },
    status: "Ищу удалённую работу на полный день",
    aka: "он же Carbonara",
    sub: "Разработчик на базе AI — сайты, программы, Telegram-боты, автоматизация",
    lead: "Я делаю рабочие программы с помощью AI-инструментов: ставлю задачу, проверяю результат и дорабатываю, пока всё не заработает. Доказательства — проекты ниже.",
    write: "Написать", seeWorks: "Смотреть работы",
    servicesH: "Что делаю",
    services: [
      ["Telegram-боты", "Боты для заявок, заказов, напоминаний и уведомлений. Могу сделать с помощью AI-инструментов."],
      ["Автоматизации", "Рутина превращается в скрипты: сбор данных, отчёты, рассылки, обработка файлов."],
      ["Сайты", "Лендинги и многостраничные сайты: адаптивные, быстрые, на нескольких языках. Примеры — ниже."],
      ["Внутренние программы", "Небольшие программы для команды: счета, калькуляторы, панели, ввод данных — прямо в браузере."]
    ],
    elec: { h: "Электроника и изобретения", text: "Паяю и программирую платы на микроконтроллерах. Вместе с другом мы собрали прототип турели с запуском по движению (идея из турели в игре Rust): Raspberry Pi Pico W, датчики движения, лазерный указатель, звуковой модуль и поворотные механизмы на моторах и сервоприводах — всё запрограммировано на Python. Плата ещё и сама раздаёт небольшое веб-приложение: открываешь её IP-адрес с телефона и управляешь турелью по Wi-Fi.", py: "Python: базовый уровень (самоучка).", tag: "Изобретатель по натуре." },
    mail: { copy: "Скопировать", copied: "Скопировано", gmail: "Открыть в Gmail", subj: "Здравствуйте, Heorhii — по поводу работы" },
    botsH: "Боты и автоматизации",
    butler: { title: "AI Butler — Telegram-ассистент, который ведёт чаты вместо меня", lead: "Бот на Python, который берёт на себя переписку, пока меня нет: выжидает настраиваемое время (по умолчанию 2 минуты), затем отвечает за меня голосом или текстом и держит меня в курсе.", items: ["Учёт присутствия: бот видит, активен ли я в чате; время ожидания настраивается (/wait).","Разбор сообщений: срочные и опасные сообщения получают ответ всегда; ключевое слово «bot» ловится в разных формах слова, а похожие слова игнорируются.","Два режима ответа — короткое подтверждение и диалог — с разными голосовыми и текстовыми репликами и ограничением частоты для каждого чата.","Заметки владельцу: тихие сводки о действиях бота, плюс команды /status и /debug, которые объясняют каждое решение.","Инженерная часть: плановый «тикер» и вебхуки, автоматический деплой через CI, 540+ автотестов."] },
    worksH: "Работы",
    worksNote: "Сайты ниже — демо-концепты, а не заказы клиентов. Они показывают, что я умею.",
    sitesH: "Сайты", appsH: "Программы", open: "Открыть демо", kindSite: "Сайт", kindApp: "Программа",
    processH: "Как работаю",
    process: [
      ["Задача", "Обсуждаем, что нужно и каким должен быть результат."],
      ["Прототип", "Делаю первую рабочую версию с помощью AI-инструментов."],
      ["Правки", "Вы смотрите, я исправляю и дорабатываю."],
      ["Запуск", "Публикую и передаю файлы с инструкцией."]
    ],
    termsH: "Условия",
    terms: [
      ["Доступность", "Полный день, 8 часов — готов и на больше, если нужно"],
      ["Формат", "Удалённо"],
      ["Ожидания по оплате", "1 500 € / месяц (обсуждаемо)"]
    ],
    langsH: "Языки",
    langNames: { ru: "Русский", uk: "Украинский", pl: "Польский", es: "Испанский", en: "Английский" },
    lvlNative: "родной",
    contactH: "Контакты", contactText: "Буду рад обсудить вакансию или тестовое задание.", contactNone: "Контакты — по запросу.",
    footer: "Все сайты в этом портфолио — демо-концепты, а не заказы клиентов.",
    uiLang: "Язык"
  },
  uk: {
    htmlTitle: "Heorhii Nedosiekov (Carbonara) — розробник на базі AI",
    htmlDesc: "Розробник на базі AI: сайти, програми, Telegram-боти, автоматизація. Шукаю віддалену роботу на повний день. Живі демо всередині.",
    skip: "Перейти до вмісту",
    nav: { elec: "Електроніка", about: "Про мене", services: "Що роблю", works: "Роботи", process: "Як працюю", terms: "Умови", langs: "Мови" },
    status: "Шукаю віддалену роботу на повний день",
    aka: "він же Carbonara",
    sub: "Розробник із підтримкою AI — сайти, програми, Telegram-боти, автоматизація",
    lead: "Я роблю робочі програми за допомогою AI-інструментів: ставлю завдання, перевіряю результат і доопрацьовую, доки все не запрацює. Докази — проєкти нижче.",
    write: "Написати", seeWorks: "Переглянути роботи",
    servicesH: "Що роблю",
    services: [
      ["Telegram-боти", "Боти для заявок, замовлень, нагадувань і сповіщень. Можу зробити за допомогою AI-інструментів."],
      ["Автоматизація", "Рутина перетворюється на скрипти: збір даних, звіти, розсилки, обробка файлів."],
      ["Сайти", "Лендинги та багатосторінкові сайти: адаптивні, швидкі, кількома мовами. Приклади — нижче."],
      ["Внутрішні програми", "Невеликі програми для команди: рахунки, калькулятори, панелі, введення даних — просто в браузері."]
    ],
    elec: { h: "Електроніка та винаходи", text: "Паяю та програмую плати на мікроконтролерах. Разом із другом ми зібрали прототип турелі із запуском за рухом (ідея з турелі в грі Rust): Raspberry Pi Pico W, датчики руху, лазерний вказівник, звуковий модуль і поворотні механізми на моторах та сервоприводах — усе запрограмовано на Python. Плата ще й сама видає невеликий веб-застосунок: відкриваєш її IP-адресу з телефона й керуєш туреллю через Wi-Fi.", py: "Python: базовий рівень (самоук).", tag: "Винахідник за натурою." },
    mail: { copy: "Скопіювати", copied: "Скопійовано", gmail: "Відкрити в Gmail", subj: "Вітаю, Heorhii — щодо роботи" },
    botsH: "Боти та автоматизації",
    butler: { title: "AI Butler — Telegram-асистент, який веде чати замість мене", lead: "Бот на Python, який бере на себе листування, поки мене немає: вичікує налаштований час (за замовчуванням 2 хвилини), потім відповідає за мене голосом або текстом і тримає мене в курсі.", items: ["Облік присутності: бот бачить, чи я активний у чаті; час очікування налаштовується (/wait).","Розбір повідомлень: термінові та небезпечні повідомлення отримують відповідь завжди; ключове слово «bot» ловиться в різних формах слова, а схожі слова ігноруються.","Два режими відповіді — коротке підтвердження і діалог — з різними голосовими та текстовими репліками й обмеженням частоти для кожного чату.","Нотатки власнику: тихі зведення про дії бота, а також команди /status і /debug, що пояснюють кожне рішення.","Інженерна частина: плановий «тікер» і вебхуки, автоматичний деплой через CI, 540+ автотестів."] },
    worksH: "Роботи",
    worksNote: "Сайти нижче — демо-концепти, а не замовлення клієнтів. Вони показують, що я вмію.",
    sitesH: "Сайти", appsH: "Програми", open: "Відкрити демо", kindSite: "Сайт", kindApp: "Програма",
    processH: "Як працюю",
    process: [
      ["Завдання", "Обговорюємо, що потрібно і яким має бути результат."],
      ["Прототип", "Роблю першу робочу версію за допомогою AI-інструментів."],
      ["Правки", "Ви дивитесь, я виправляю й доопрацьовую."],
      ["Запуск", "Публікую та передаю файли з інструкцією."]
    ],
    termsH: "Умови",
    terms: [
      ["Доступність", "Повний день, 8 годин — готовий і на більше, якщо потрібно"],
      ["Формат", "Віддалено"],
      ["Очікування щодо оплати", "1 500 € / місяць (обговорюється)"]
    ],
    langsH: "Мови",
    langNames: { ru: "Російська", uk: "Українська", pl: "Польська", es: "Іспанська", en: "Англійська" },
    lvlNative: "рідна",
    contactH: "Контакти", contactText: "Із задоволенням обговорю вакансію чи тестове завдання.", contactNone: "Контакти — на запит.",
    footer: "Усі сайти в цьому портфоліо — демо-концепти, а не замовлення клієнтів.",
    uiLang: "Мова"
  },
  pl: {
    htmlTitle: "Heorhii Nedosiekov (Carbonara) — programista wspierany przez AI",
    htmlDesc: "Programista wspierany przez AI: strony, programy, boty Telegram, automatyzacja. Szukam zdalnej pracy na pełny etat. Działające dema w środku.",
    skip: "Przejdź do treści",
    nav: { elec: "Elektronika", about: "O mnie", services: "Co robię", works: "Prace", process: "Jak pracuję", terms: "Warunki", langs: "Języki" },
    status: "Szukam zdalnej pracy na pełny etat",
    aka: "znany też jako Carbonara",
    sub: "Programista wspierany przez AI — strony, programy, boty Telegram, automatyzacja",
    lead: "Tworzę działające programy z pomocą narzędzi AI: stawiam zadanie, sprawdzam wynik i poprawiam, aż wszystko zadziała. Dowodem są projekty poniżej.",
    write: "Napisz do mnie", seeWorks: "Zobacz prace",
    servicesH: "Co robię",
    services: [
      ["Boty Telegram", "Boty do zgłoszeń, zamówień, przypomnień i powiadomień. Mogę je zbudować z pomocą narzędzi AI."],
      ["Automatyzacja", "Rutynowe zadania zamieniam w skrypty: zbieranie danych, raporty, wysyłki, przetwarzanie plików."],
      ["Strony internetowe", "Landing page i rozbudowane strony: responsywne, szybkie, w kilku językach. Przykłady poniżej."],
      ["Programy wewnętrzne", "Małe programy dla zespołu: faktury, kalkulatory, panele, wprowadzanie danych — prosto w przeglądarce."]
    ],
    elec: { h: "Elektronika i wynalazki", text: "Lutuję i programuję płytki z mikrokontrolerami. Razem z kolegą zbudowaliśmy prototyp wieżyczki uruchamianej ruchem (pomysł z wieżyczki w grze Rust): Raspberry Pi Pico W, czujniki ruchu, wskaźnik laserowy, moduł dźwiękowy i obrotowe mechanizmy na silnikach i serwach — wszystko zaprogramowane w Pythonie. Płytka sama udostępnia też małą aplikację webową: wystarczy otworzyć jej adres IP na telefonie, by sterować wieżyczką przez Wi-Fi.", py: "Python: poziom podstawowy (samouk).", tag: "Wynalazca z natury." },
    mail: { copy: "Kopiuj", copied: "Skopiowano", gmail: "Otwórz w Gmailu", subj: "Dzień dobry, Heorhii — w sprawie pracy" },
    botsH: "Boty i automatyzacje",
    butler: { title: "AI Butler — asystent Telegram, który prowadzi czaty za mnie", lead: "Bot w Pythonie, który przejmuje rozmowy, gdy mnie nie ma: czeka konfigurowalny czas (domyślnie 2 minuty), potem odpowiada za mnie głosowo lub tekstem i informuje mnie o wszystkim.", items: ["Świadomość obecności: bot widzi, czy jestem aktywny na czacie; czas oczekiwania jest konfigurowalny (/wait).","Selekcja wiadomości: pilne i niebezpieczne wiadomości zawsze dostają odpowiedź; wyzwalacz „bot” rozpoznaje różne formy wyrazu i ignoruje podobnie wyglądające słowa.","Dwa tryby odpowiedzi — krótkie potwierdzenie i dialog — z różnymi odpowiedziami głosowymi i tekstowymi oraz limitem częstotliwości dla każdego czatu.","Notatki dla właściciela: ciche podsumowania działań bota oraz komendy /status i /debug, które wyjaśniają każdą decyzję.","Strona inżynierska: cykliczny „ticker” i webhooki, automatyczny deploy przez CI, ponad 540 testów automatycznych."] },
    worksH: "Prace",
    worksNote: "Strony poniżej to koncepty demonstracyjne, a nie zlecenia klientów. Pokazują, co potrafię.",
    sitesH: "Strony", appsH: "Programy", open: "Otwórz demo", kindSite: "Strona", kindApp: "Program",
    processH: "Jak pracuję",
    process: [
      ["Zadanie", "Omawiamy, czego potrzeba i jak ma wyglądać wynik."],
      ["Prototyp", "Buduję pierwszą działającą wersję z pomocą narzędzi AI."],
      ["Poprawki", "Ty oglądasz, ja poprawiam i dopracowuję."],
      ["Uruchomienie", "Publikuję i przekazuję pliki wraz z instrukcją."]
    ],
    termsH: "Warunki",
    terms: [
      ["Dostępność", "Pełny etat, 8 godzin dziennie — w razie potrzeby gotów na więcej"],
      ["Forma", "Zdalnie"],
      ["Oczekiwania finansowe", "1 500 € miesięcznie (do uzgodnienia)"]
    ],
    langsH: "Języki",
    langNames: { ru: "Rosyjski", uk: "Ukraiński", pl: "Polski", es: "Hiszpański", en: "Angielski" },
    lvlNative: "ojczysty",
    contactH: "Kontakt", contactText: "Chętnie porozmawiam o ofercie lub zadaniu próbnym.", contactNone: "Dane kontaktowe na prośbę.",
    footer: "Wszystkie strony w tym portfolio to koncepty demonstracyjne, a nie zlecenia klientów.",
    uiLang: "Język"
  },
  es: {
    htmlTitle: "Heorhii Nedosiekov (Carbonara) — desarrollador asistido por IA",
    htmlDesc: "Desarrollador asistido por IA: webs, programas, bots de Telegram y automatización. Busco trabajo remoto a jornada completa. Demos en vivo dentro.",
    skip: "Saltar al contenido",
    nav: { elec: "Electrónica", about: "Sobre mí", services: "Qué hago", works: "Trabajos", process: "Cómo trabajo", terms: "Condiciones", langs: "Idiomas" },
    status: "Busco trabajo remoto a jornada completa",
    aka: "alias Carbonara",
    sub: "Desarrollador asistido por IA — webs, programas, bots de Telegram y automatización",
    lead: "Creo programas que funcionan con herramientas de IA: planteo la tarea, compruebo el resultado y lo mejoro hasta que funciona. La prueba son los proyectos de abajo.",
    write: "Escríbeme", seeWorks: "Ver trabajos",
    servicesH: "Qué hago",
    services: [
      ["Bots de Telegram", "Bots para solicitudes, pedidos, recordatorios y avisos. Puedo crearlos con herramientas de IA."],
      ["Automatización", "Tareas rutinarias convertidas en scripts: recogida de datos, informes, envíos, procesado de archivos."],
      ["Páginas web", "Landing pages y webs de varias secciones: adaptables, rápidas y en varios idiomas. Ejemplos abajo."],
      ["Herramientas internas", "Programas pequeños para un equipo: facturas, calculadoras, paneles, entrada de datos, directamente en el navegador."]
    ],
    elec: { h: "Electrónica e inventos", text: "Suelto estaño y programo placas con microcontroladores. Junto con un amigo construimos el prototipo de una torreta activada por movimiento (inspirada en la torreta del juego Rust): Raspberry Pi Pico W, sensores de movimiento, un puntero láser, un módulo de sonido y mecanismos giratorios con motores y servos, todo programado en Python. La propia placa sirve además una pequeña aplicación web: se abre su dirección IP desde el móvil y se controla la torreta por Wi-Fi.", py: "Python: nivel básico (autodidacta).", tag: "Inventor de corazón." },
    mail: { copy: "Copiar", copied: "Copiado", gmail: "Abrir en Gmail", subj: "Hola, Heorhii — sobre trabajo" },
    botsH: "Bots y automatización",
    butler: { title: "AI Butler — asistente de Telegram que atiende los chats por mí", lead: "Un bot en Python que se encarga de las conversaciones cuando no estoy: espera un tiempo configurable (2 minutos por defecto), luego responde por mí con voz o texto y me mantiene informado.", items: ["Consciente de mi presencia: detecta si estoy activo en el chat; el tiempo de espera es configurable (/wait).","Triaje de mensajes: los mensajes urgentes y de peligro siempre reciben respuesta; el disparador de la palabra «bot» reconoce sus formas y descarta palabras parecidas.","Dos modos de respuesta — acuse breve y diálogo — con respuestas de voz y texto variadas y límite de frecuencia por chat.","Notas para el dueño: resúmenes silenciosos de lo que hizo el bot, y los comandos /status y /debug, que explican cada decisión.","Parte técnica: ticker programado y webhooks, despliegue automático con CI, más de 540 tests automáticos."] },
    worksH: "Trabajos",
    worksNote: "Las webs de abajo son conceptos de demostración, no encargos de clientes. Muestran lo que sé hacer.",
    sitesH: "Webs", appsH: "Programas", open: "Abrir demo", kindSite: "Web", kindApp: "Programa",
    processH: "Cómo trabajo",
    process: [
      ["Tarea", "Hablamos de lo que hace falta y de cómo debe ser el resultado."],
      ["Prototipo", "Creo una primera versión funcional con herramientas de IA."],
      ["Ajustes", "Tú lo revisas, yo corrijo y mejoro."],
      ["Lanzamiento", "Lo publico y entrego los archivos con instrucciones."]
    ],
    termsH: "Condiciones",
    terms: [
      ["Disponibilidad", "Jornada completa, 8 horas al día; si hace falta, puedo dedicar más"],
      ["Modalidad", "Remoto"],
      ["Expectativa salarial", "1.500 € al mes (negociable)"]
    ],
    langsH: "Idiomas",
    langNames: { ru: "Ruso", uk: "Ucraniano", pl: "Polaco", es: "Español", en: "Inglés" },
    lvlNative: "nativo",
    contactH: "Contacto", contactText: "Encantado de hablar sobre una vacante o una prueba técnica.", contactNone: "Datos de contacto a petición.",
    footer: "Todas las webs de este portafolio son conceptos de demostración, no encargos de clientes.",
    uiLang: "Idioma"
  }
};
