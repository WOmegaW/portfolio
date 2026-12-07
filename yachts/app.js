/* SALITRE Yacht Charter — логика сайта: флот с фильтрами, окно яхты, карта маршрутов, глава «Закат»,
   бронирование с календарём и расчётом цены, посадочный талон и WhatsApp, языки RU/ES/EN.
   Контент — в data.js (window.SALITRE). Вода и 3D-океан — scene.js (подключается в конце). */
const { SITE, DURATIONS, SUNSET, YACHTS, INCLUDED, EXTRAS, ROUTES, PLACES, REVIEWS, FAQ } = window.SALITRE;
const html = document.documentElement;
html.classList.add('ready');
const RM = html.classList.contains('rm');
const FINE = html.classList.contains('fine');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

/* ===================== Тексты ===================== */
const plRu = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
const T = {
ru: {
  'meta.title': 'SALITRE — аренда яхт в Пуэрто-Банусе, Марбелья',
  'meta.desc': 'Аренда яхт со шкипером из Пуэрто-Бануса: флот, маршруты, закат и онлайн-заявка. Концепт, компания вымышлена.',
  'skip': 'К бронированию', 'menu': 'Меню', 'close': 'Закрыть',
  'nav.fleet': 'Флот', 'nav.routes': 'Маршруты', 'nav.sunset': 'Закат', 'nav.book': 'Бронь', 'nav.faq': 'Вопросы', 'cta.book': 'Забронировать',
  'hero.eyebrow': 'Пуэрто-Банус · Марбелья', 'hero.title': 'Море|только для вас',
  'hero.lead': 'Чартер яхт со шкипером из Пуэрто-Бануса — от двух часов у бухт Марбельи до недели до Гибралтара.',
  'hero.alt': 'Яхта с высоты птичьего полёта на тёмной бирюзовой воде',
  's.date': 'Дата', 's.guests': 'Гости', 's.dur': 'Длительность', 's.go': 'Найти яхту',
  'g': n => `${n} ${plRu(n, 'гость', 'гостя', 'гостей')}`,
  'fleet.eyebrow': 'Флот', 'fleet.title': 'Шесть яхт, одно море', 'fleet.lead': 'Каждая выходит со шкипером, топливом, полотенцами и снорклингом. Цены — за яхту целиком, не за человека.',
  'f.guests': 'Сколько вас', 'f.type': 'Тип', 'f.budget': 'Бюджет за день', 'f.all': 'Все', 'f.upto': v => `до ${v}`,
  't.all': 'Все', 't.motor': 'Моторные', 't.sail': 'Парусные', 't.cat': 'Катамаран',
  'f.count': n => `${n} ${plRu(n, 'яхта', 'яхты', 'яхт')}`, 'f.empty': 'Под такие условия яхт нет — попробуйте увеличить бюджет.', 'f.reset': 'Сбросить фильтры',
  'c.from': 'от', 'c.more': 'Подробнее', 'c.book': 'Забронировать', 'c.guests': n => `${n} гост.`, 'c.cabins': n => `${n} ${plRu(n, 'каюта', 'каюты', 'кают')}`, 'c.crew': n => `экипаж ${n}`, 'm': 'м',
  'dn.h2': 'Прогулка', 'dn.h4': 'Полдня', 'dn.h8': 'Весь день', 'dn.sunset': 'Закат', 'dn.week': 'Неделя', 'dd.h2': '2 ч', 'dd.h4': '4 ч', 'dd.h8': '8 ч', 'dd.sunset': '3 ч', 'dd.week': '7 дней',
  'brand.tag': 'Аренда яхт · Пуэрто-Банус', 'nav.al': 'Разделы сайта', 'lang.al': 'Язык', 'nav.extras': 'Включено', 'nav.reviews': 'Отзывы',
  'd.h2': '2 ч', 'd.h4': '4 ч', 'd.h8': '8 ч', 'd.sunset': 'Закат', 'd.week': 'Неделя',
  'dl.h2': '2 часа', 'dl.h4': 'Полдня · 4 ч', 'dl.h8': 'Весь день · 8 ч', 'dl.sunset': 'Закат · 3 ч', 'dl.week': 'Неделя · 7 дней',
  'ym.len': 'Длина', 'ym.guests': 'Гостей', 'ym.cabins': 'Каюты', 'ym.crew': 'Экипаж', 'ym.speed': 'Скорость', 'ym.year': 'Год', 'kn': 'уз',
  'ym.incl': 'Включено', 'ym.prices': 'Цены без IVA', 'ym.book': 'Забронировать эту яхту', 'ym.share': 'Ссылка', 'ym.copied': 'Ссылка на яхту скопирована',
  'routes.eyebrow': 'Маршруты', 'routes.title': 'Побережье с носа яхты', 'routes.lead': 'Пять проверенных маршрутов из Пуэрто-Бануса. Нажмите на маршрут — он появится на карте и сразу подставится в бронирование.',
  'map.title': 'Карта маршрутов Коста-дель-Соль', 'map.cap': 'Коста-дель-Соль · расстояния в морских милях', 'nm': 'миль',
  'r.pick': 'Забронировать с этим маршрутом', 'r.picked': r => `Маршрут «${r}» выбран в бронировании`,
  'sun.eyebrow': 'Закат', 'sun.h0': 'Золотой час', 'sun.p0': 'Солнце опускается к Гибралтару, вода становится медовой, а Сьерра-Бланка — розовой. Лучшее время для фото.',
  'sun.h1': 'Закат', 'sun.p1': 'Капитан глушит моторы. Тишина, бокал холодного кавы и солнце, которое тонет прямо по курсу.',
  'sun.h2': 'Ночь под звёздами', 'sun.p2': 'Огни Марбельи на берегу и Млечный Путь над мачтой. Домой — медленно, под музыку.',
  'ex.eyebrow': 'Включено', 'ex.title': 'Всё уже на борту', 'ex.lead': 'В цене каждого выхода — экипаж, топливо на маршрут и всё для купания. Остальное добавьте по желанию.',
  'ex.h3': 'Дополнительно', 'ex.note': 'Допы можно включить прямо в заявке — цена пересчитается сразу.', 'fuelAny': 'Топливо на маршрут',
  'u.charter': 'за выход', 'u.hour': 'в час', 'u.person': 'за гостя', 'u.day': 'в день', 'h': 'ч',
  'bk.eyebrow': 'Бронирование', 'bk.title': 'Ваш день в море', 'bk.lead': 'Шесть шагов — и капитан получит заявку. Оплата только после подтверждения.',
  'bk.s1': 'Яхта', 'bk.s2': 'Дата', 'bk.s3': 'Длительность и время', 'bk.s4': 'Гости и маршрут', 'bk.s5': 'Дополнительно', 'bk.s6': 'Контакты',
  'bk.time': 'Время выхода', 'bk.guests': 'Гости', 'bk.route': 'Маршрут', 'bk.routeAny': 'На усмотрение капитана',
  'bk.name': 'Имя', 'bk.phone': 'Телефон / WhatsApp', 'bk.wish': 'Пожелания', 'bk.wishPh': 'День рождения, детское меню, без глютена…',
  'bk.submit': 'Отправить заявку', 'bk.lastOpen': 'Открыть посадочный талон', 'bk.last': (r, y, d) => `Ваша последняя заявка ${r}: ${y}, ${d}.`,
  'maxG': n => `Максимум на этой яхте — ${n}`,
  'cal.prev': 'Предыдущий месяц', 'cal.next': 'Следующий месяц', 'cal.free': 'Свободно', 'cal.busy': 'Занято', 'cal.sel': 'Ваша дата',
  'tm.sunset': (s, ss, e) => `Выход в <b>${s}</b>, закат в ${ss}, возвращение ≈ ${e} — уже в темноте, под огнями берега.`,
  'tm.week': (a, b) => `Посадка <b>${a}</b> в 17:00 · высадка <b>${b}</b> в 09:00.`, 'tm.weekNo': 'Выберите первый день — неделя подсветится в календаре.',
  'tm.back': e => `Возвращение в порт ≈ <b>${e}</b>.`, 'tm.pick': 'Выберите время выхода.',
  'e.date': 'Выберите свободную дату в календаре.', 'e.time': 'Выберите время выхода.', 'e.name': 'Как к вам обращаться?', 'e.phone': 'Телефон: минимум 9 цифр.', 'e.email': 'Проверьте e-mail.', 'e.form': 'Проверьте отмеченные поля',
  'dateCleared': 'Эта дата занята для выбранной яхты — выберите другую', 'route.mismatch': d => `Маршрут рассчитан на ${d}.`,
  'sum.date': 'Дата', 'sum.time': 'Выход', 'sum.dur': 'Длительность', 'sum.guests': 'Гости', 'sum.charter': 'Аренда', 'sum.sub': 'Сумма без IVA', 'sum.iva': 'IVA 21%',
  'sum.apa': 'APA 30% — аванс на расходы', 'sum.fuel': h => `Топливо: ${h} ч хода`, 'sum.fuelW': 'Топливо — из APA по факту', 'incl': 'включено', 'byUse': 'по факту',
  'sum.total': 'Итого', 'sum.none': '—', 'sum.noDate': 'не выбрана',
  'sum.apaNote': 'APA (Advance Provisioning Allowance) — аванс на топливо, причальные сборы, еду и напитки. Капитан ведёт отчёт по чекам, остаток возвращается в последний день.',
  'sum.dep': v => `Залог <b>${v}</b> блокируется на карте в день выхода и возвращается после. Сейчас вы ничего не платите — это заявка.`,
  'pol.1': 'Капитан проверяет прогноз и подтверждает выход за 24 часа.', 'pol.2': 'Плохая погода — бесплатный перенос или полный возврат.', 'pol.3': 'Отмена бесплатно за 7 дней; за 7–3 дня — возврат 50%; позже — без возврата.',
  'pass.title': 'Посадочный талон', 'pass.ref': 'Заявка', 'pass.from': 'Отправление', 'pass.to': 'Маршрут', 'pass.stamp': 'Заявка<br>принята', 'pass.guest': 'Гость',
  'pass.berth': 'Причал', 'pass.board': 'Посадка', 'pass.yacht': 'Яхта', 'pass.extras': 'Дополнительно', 'pass.pay': 'Итого с IVA', 'pass.foot': 'Оплата — после подтверждения капитаном. Залог — в день выхода.',
  'pass.note': 'Капитан ответит в WhatsApp в течение часа и подтвердит погоду за 24 часа до выхода. Отправьте заявку одним нажатием:',
  'pass.wa': 'Отправить в WhatsApp', 'pass.copy': 'Скопировать', 'pass.copied': 'Текст заявки скопирован', 'none': 'нет',
  'wa.head': r => `Здравствуйте! Заявка на яхту SALITRE ${r}`, 'wa.yacht': 'Яхта', 'wa.date': 'Дата', 'wa.time': 'Выход', 'wa.dur': 'Длительность', 'wa.guests': 'Гостей', 'wa.route': 'Маршрут', 'wa.extras': 'Допы', 'wa.total': 'Итого с IVA', 'wa.apa': 'в т. ч. APA', 'wa.name': 'Имя', 'wa.phone': 'Телефон', 'wa.wish': 'Пожелания',
  'mbar.go': 'К заявке',
  'rev.eyebrow': 'Отзывы', 'rev.title': 'Что увозят на берег', 'rev.score': 'средняя оценка · 212 отзывов гостей',
  'faq.eyebrow': 'Вопросы', 'faq.title': 'Перед тем как отдать швартовы',
  'foot.tag': 'Чартер яхт со шкипером из Пуэрто-Бануса. Бухты, дельфины, закаты — и ни одной забытой мелочи.', 'foot.port': 'Причал', 'foot.hours': 'Ежедневно с 9:00 · закатные выходы возвращаются после заката; зимой — по заявке.',
  'foot.contact': 'Связь', 'foot.demo': 'Концепт. Компания SALITRE вымышлена: яхты, цены, отзывы и контакты придуманы для портфолио. Фото: Unsplash.', 'foot.back': '← Все работы',
  'mq': ['Дельфины', 'Золотой час', 'Звёзды']
},
uk: {
  'meta.title': 'SALITRE — оренда яхт у Пуерто-Банусі, Марбелья',
  'meta.desc': 'Оренда яхт зі шкіпером із Пуерто-Банусу: флот, маршрути, захід сонця та онлайн-заявка. Концепт, компанія вигадана.',
  'skip': 'До бронювання', 'menu': 'Меню', 'close': 'Закрити',
  'nav.fleet': 'Флот', 'nav.routes': 'Маршрути', 'nav.sunset': 'Захід', 'nav.book': 'Бронь', 'nav.faq': 'Питання', 'cta.book': 'Забронювати',
  'hero.eyebrow': 'Пуерто-Банус · Марбелья', 'hero.title': 'Море|лише для вас',
  'hero.lead': 'Чартер яхт зі шкіпером із Пуерто-Банусу — від двох годин біля бухт Марбельї до тижня аж до Гібралтару.',
  'hero.alt': 'Яхта з висоти пташиного польоту на темно-бірюзовій воді',
  's.date': 'Дата', 's.guests': 'Гості', 's.dur': 'Тривалість', 's.go': 'Знайти яхту',
  'g': n => `${n} ${plRu(n, 'гість', 'гості', 'гостей')}`,
  'fleet.eyebrow': 'Флот', 'fleet.title': 'Шість яхт, одне море', 'fleet.lead': 'Кожна виходить зі шкіпером, пальним, рушниками та спорядженням для снорклінгу. Ціни — за яхту повністю, а не за людину.',
  'f.guests': 'Скільки вас', 'f.type': 'Тип', 'f.budget': 'Бюджет на день', 'f.all': 'Усі', 'f.upto': v => `до ${v}`,
  't.all': 'Усі', 't.motor': 'Моторні', 't.sail': 'Вітрильні', 't.cat': 'Катамаран',
  'f.count': n => `${n} ${plRu(n, 'яхта', 'яхти', 'яхт')}`, 'f.empty': 'За такими умовами яхт немає — спробуйте збільшити бюджет.', 'f.reset': 'Скинути фільтри',
  'c.from': 'від', 'c.more': 'Докладніше', 'c.book': 'Забронювати', 'c.guests': n => `${n} гост.`, 'c.cabins': n => `${n} ${plRu(n, 'каюта', 'каюти', 'кают')}`, 'c.crew': n => `екіпаж ${n}`, 'm': 'м',
  'dn.h2': 'Прогулянка', 'dn.h4': 'Пів дня', 'dn.h8': 'Цілий день', 'dn.sunset': 'Захід', 'dn.week': 'Тиждень', 'dd.h2': '2 год', 'dd.h4': '4 год', 'dd.h8': '8 год', 'dd.sunset': '3 год', 'dd.week': '7 днів',
  'brand.tag': 'Оренда яхт · Пуерто-Банус', 'nav.al': 'Розділи сайту', 'lang.al': 'Мова', 'nav.extras': 'Включено', 'nav.reviews': 'Відгуки',
  'd.h2': '2 год', 'd.h4': '4 год', 'd.h8': '8 год', 'd.sunset': 'Захід', 'd.week': 'Тиждень',
  'dl.h2': '2 години', 'dl.h4': 'Пів дня · 4 год', 'dl.h8': 'Цілий день · 8 год', 'dl.sunset': 'Захід · 3 год', 'dl.week': 'Тиждень · 7 днів',
  'ym.len': 'Довжина', 'ym.guests': 'Гостей', 'ym.cabins': 'Каюти', 'ym.crew': 'Екіпаж', 'ym.speed': 'Швидкість', 'ym.year': 'Рік', 'kn': 'вуз.',
  'ym.incl': 'Включено', 'ym.prices': 'Ціни без IVA', 'ym.book': 'Забронювати цю яхту', 'ym.share': 'Посилання', 'ym.copied': 'Посилання на яхту скопійовано',
  'routes.eyebrow': 'Маршрути', 'routes.title': 'Узбережжя з носа яхти', 'routes.lead': 'П’ять перевірених маршрутів із Пуерто-Банусу. Натисніть на маршрут — він з’явиться на мапі та одразу підставиться в бронювання.',
  'map.title': 'Мапа маршрутів Коста-дель-Соль', 'map.cap': 'Коста-дель-Соль · відстані в морських милях', 'nm': 'миль',
  'r.pick': 'Забронювати з цим маршрутом', 'r.picked': r => `Маршрут «${r}» обрано в бронюванні`,
  'sun.eyebrow': 'Захід', 'sun.h0': 'Золота година', 'sun.p0': 'Сонце опускається до Гібралтару, вода стає медовою, а Сьєрра-Бланка — рожевою. Найкращий час для фото.',
  'sun.h1': 'Захід', 'sun.p1': 'Капітан глушить мотори. Тиша, келих холодного ігристого та сонце, що тоне просто по курсу.',
  'sun.h2': 'Ніч під зорями', 'sun.p2': 'Вогні Марбельї на березі та Чумацький Шлях над щоглою. Додому — повільно, під музику.',
  'ex.eyebrow': 'Включено', 'ex.title': 'Усе вже на борту', 'ex.lead': 'У ціну кожного виходу входять екіпаж, пальне на маршрут і все для купання. Решту додайте за бажанням.',
  'ex.h3': 'Додатково', 'ex.note': 'Додаткові послуги можна ввімкнути просто в заявці — ціна перерахується одразу.', 'fuelAny': 'Пальне на маршрут',
  'u.charter': 'за вихід', 'u.hour': 'за годину', 'u.person': 'за гостя', 'u.day': 'за день', 'h': 'год',
  'bk.eyebrow': 'Бронювання', 'bk.title': 'Ваш день у морі', 'bk.lead': 'Шість кроків — і капітан отримає заявку. Оплата лише після підтвердження.',
  'bk.s1': 'Яхта', 'bk.s2': 'Дата', 'bk.s3': 'Тривалість і час', 'bk.s4': 'Гості та маршрут', 'bk.s5': 'Додатково', 'bk.s6': 'Контакти',
  'bk.time': 'Час виходу', 'bk.guests': 'Гості', 'bk.route': 'Маршрут', 'bk.routeAny': 'На розсуд капітана',
  'bk.name': 'Ім’я', 'bk.phone': 'Телефон / WhatsApp', 'bk.wish': 'Побажання', 'bk.wishPh': 'День народження, дитяче меню, без глютену…',
  'bk.submit': 'Надіслати заявку', 'bk.lastOpen': 'Відкрити посадковий талон', 'bk.last': (r, y, d) => `Ваша остання заявка ${r}: ${y}, ${d}.`,
  'maxG': n => `Максимум на цій яхті — ${n}`,
  'cal.prev': 'Попередній місяць', 'cal.next': 'Наступний місяць', 'cal.free': 'Вільно', 'cal.busy': 'Зайнято', 'cal.sel': 'Ваша дата',
  'tm.sunset': (s, ss, e) => `Вихід о <b>${s}</b>, захід сонця о ${ss}, повернення ≈ ${e} — уже в темряві, під вогнями берега.`,
  'tm.week': (a, b) => `Посадка <b>${a}</b> о 17:00 · висадка <b>${b}</b> о 09:00.`, 'tm.weekNo': 'Оберіть перший день — тиждень підсвітиться в календарі.',
  'tm.back': e => `Повернення в порт ≈ <b>${e}</b>.`, 'tm.pick': 'Оберіть час виходу.',
  'e.date': 'Оберіть вільну дату в календарі.', 'e.time': 'Оберіть час виходу.', 'e.name': 'Як до вас звертатися?', 'e.phone': 'Телефон: щонайменше 9 цифр.', 'e.email': 'Перевірте e-mail.', 'e.form': 'Перевірте позначені поля',
  'dateCleared': 'Ця дата зайнята для обраної яхти — оберіть іншу', 'route.mismatch': d => `Маршрут розрахований на ${d}.`,
  'sum.date': 'Дата', 'sum.time': 'Вихід', 'sum.dur': 'Тривалість', 'sum.guests': 'Гості', 'sum.charter': 'Оренда', 'sum.sub': 'Сума без IVA', 'sum.iva': 'IVA 21%',
  'sum.apa': 'APA 30% — аванс на витрати', 'sum.fuel': h => `Пальне: ${h} год ходу`, 'sum.fuelW': 'Пальне — з APA за фактом', 'incl': 'включено', 'byUse': 'за фактом',
  'sum.total': 'Разом', 'sum.none': '—', 'sum.noDate': 'не обрано',
  'sum.apaNote': 'APA (Advance Provisioning Allowance) — аванс на пальне, причальні збори, їжу та напої. Капітан веде звіт за чеками, залишок повертається в останній день.',
  'sum.dep': v => `Застава <b>${v}</b> блокується на картці в день виходу й повертається після. Зараз ви нічого не платите — це заявка.`,
  'pol.1': 'Капітан перевіряє прогноз і підтверджує вихід за 24 години.', 'pol.2': 'Погана погода — безкоштовне перенесення або повне повернення коштів.', 'pol.3': 'Скасування безкоштовне за 7 днів; за 7–3 дні — повернення 50%; пізніше — без повернення.',
  'pass.title': 'Посадковий талон', 'pass.ref': 'Заявка', 'pass.from': 'Відправлення', 'pass.to': 'Маршрут', 'pass.stamp': 'Заявку<br>прийнято', 'pass.guest': 'Гість',
  'pass.berth': 'Причал', 'pass.board': 'Посадка', 'pass.yacht': 'Яхта', 'pass.extras': 'Додатково', 'pass.pay': 'Разом з IVA', 'pass.foot': 'Оплата — після підтвердження капітаном. Застава — в день виходу.',
  'pass.note': 'Капітан відповість у WhatsApp протягом години та підтвердить погоду за 24 години до виходу. Надішліть заявку одним дотиком:',
  'pass.wa': 'Надіслати у WhatsApp', 'pass.copy': 'Скопіювати', 'pass.copied': 'Текст заявки скопійовано', 'none': 'немає',
  'wa.head': r => `Вітаю! Заявка на яхту SALITRE ${r}`, 'wa.yacht': 'Яхта', 'wa.date': 'Дата', 'wa.time': 'Вихід', 'wa.dur': 'Тривалість', 'wa.guests': 'Гостей', 'wa.route': 'Маршрут', 'wa.extras': 'Додатково', 'wa.total': 'Разом з IVA', 'wa.apa': 'у т. ч. APA', 'wa.name': 'Ім’я', 'wa.phone': 'Телефон', 'wa.wish': 'Побажання',
  'mbar.go': 'До заявки',
  'rev.eyebrow': 'Відгуки', 'rev.title': 'Що гості забирають на берег', 'rev.score': 'середня оцінка · 212 відгуків гостей',
  'faq.eyebrow': 'Питання', 'faq.title': 'Перш ніж відшвартуватися',
  'foot.tag': 'Чартер яхт зі шкіпером із Пуерто-Банусу. Бухти, дельфіни, заходи сонця — і жодної забутої дрібниці.', 'foot.port': 'Причал', 'foot.hours': 'Щодня з 9:00 · вечірні виходи повертаються після заходу сонця; взимку — за заявкою.',
  'foot.contact': 'Зв’язок', 'foot.demo': 'Концепт. Компанія SALITRE вигадана: яхти, ціни, відгуки та контакти придумані для портфоліо. Фото: Unsplash.', 'foot.back': '← Усі роботи',
  'mq': ['Дельфіни', 'Золота година', 'Зорі']
},
es: {
  'meta.title': 'SALITRE — Alquiler de yates en Puerto Banús, Marbella',
  'meta.desc': 'Alquiler de yates con patrón desde Puerto Banús: flota, rutas, atardecer y reserva en línea. Proyecto conceptual, empresa ficticia.',
  'skip': 'Ir a la reserva', 'menu': 'Menú', 'close': 'Cerrar',
  'nav.fleet': 'Flota', 'nav.routes': 'Rutas', 'nav.sunset': 'Atardecer', 'nav.book': 'Reserva', 'nav.faq': 'Preguntas', 'cta.book': 'Reservar',
  'hero.eyebrow': 'Puerto Banús · Marbella', 'hero.title': 'El mar,|solo para ti',
  'hero.lead': 'Alquiler de yates con patrón desde Puerto Banús: de dos horas por las calas de Marbella a una semana hasta Gibraltar.',
  'hero.alt': 'Yate visto desde el aire sobre el mar turquesa oscuro',
  's.date': 'Fecha', 's.guests': 'Invitados', 's.dur': 'Duración', 's.go': 'Buscar yate',
  'g': n => `${n} ${n === 1 ? 'invitado' : 'invitados'}`,
  'fleet.eyebrow': 'Flota', 'fleet.title': 'Seis barcos, un solo mar', 'fleet.lead': 'Todos salen con patrón, combustible, toallas y equipo de snorkel. Precios por barco completo, no por persona.',
  'f.guests': 'Cuántos sois', 'f.type': 'Tipo', 'f.budget': 'Presupuesto por día', 'f.all': 'Todos', 'f.upto': v => `hasta ${v}`,
  't.all': 'Todos', 't.motor': 'A motor', 't.sail': 'Veleros', 't.cat': 'Catamarán',
  'f.count': n => `${n} ${n === 1 ? 'barco' : 'barcos'}`, 'f.empty': 'No hay barcos con estos filtros: prueba a subir el presupuesto.', 'f.reset': 'Quitar filtros',
  'c.from': 'desde', 'c.more': 'Ver detalles', 'c.book': 'Reservar', 'c.guests': n => `${n} pers.`, 'c.cabins': n => `${n} ${n === 1 ? 'camarote' : 'camarotes'}`, 'c.crew': n => `tripulación ${n}`, 'm': 'm',
  'dn.h2': 'Paseo', 'dn.h4': 'Medio día', 'dn.h8': 'Día completo', 'dn.sunset': 'Atardecer', 'dn.week': 'Semana', 'dd.h2': '2 h', 'dd.h4': '4 h', 'dd.h8': '8 h', 'dd.sunset': '3 h', 'dd.week': '7 días',
  'brand.tag': 'Alquiler de yates · Puerto Banús', 'nav.al': 'Secciones', 'lang.al': 'Idioma', 'nav.extras': 'Incluido', 'nav.reviews': 'Opiniones',
  'd.h2': '2 h', 'd.h4': '4 h', 'd.h8': '8 h', 'd.sunset': 'Ocaso', 'd.week': 'Semana',
  'dl.h2': '2 horas', 'dl.h4': 'Medio día · 4 h', 'dl.h8': 'Día completo · 8 h', 'dl.sunset': 'Atardecer · 3 h', 'dl.week': 'Semana · 7 días',
  'ym.len': 'Eslora', 'ym.guests': 'Invitados', 'ym.cabins': 'Camarotes', 'ym.crew': 'Tripulación', 'ym.speed': 'Velocidad', 'ym.year': 'Año', 'kn': 'nudos',
  'ym.incl': 'Incluido', 'ym.prices': 'Precios sin IVA', 'ym.book': 'Reservar este yate', 'ym.share': 'Enlace', 'ym.copied': 'Enlace del yate copiado',
  'routes.eyebrow': 'Rutas', 'routes.title': 'La costa, vista desde proa', 'routes.lead': 'Cinco rutas probadas desde Puerto Banús. Pulsa una: aparece en el mapa y se añade a tu reserva.',
  'map.title': 'Mapa de rutas por la Costa del Sol', 'map.cap': 'Costa del Sol · distancias en millas náuticas', 'nm': 'millas',
  'r.pick': 'Reservar con esta ruta', 'r.picked': r => `Ruta «${r}» añadida a la reserva`,
  'sun.eyebrow': 'Atardecer', 'sun.h0': 'Hora dorada', 'sun.p0': 'El sol baja hacia Gibraltar, el agua se vuelve miel y Sierra Blanca, rosa. El mejor momento para las fotos.',
  'sun.h1': 'Puesta de sol', 'sun.p1': 'El capitán apaga motores. Silencio, una copa de cava frío y el sol hundiéndose justo por la proa.',
  'sun.h2': 'Noche de estrellas', 'sun.p2': 'Las luces de Marbella en la orilla y la Vía Láctea sobre el mástil. Vuelta a puerto despacio, con música.',
  'ex.eyebrow': 'Incluido', 'ex.title': 'Todo ya a bordo', 'ex.lead': 'Cada salida incluye tripulación, combustible para la ruta y todo para el baño. Lo demás, a tu gusto.',
  'ex.h3': 'Extras', 'ex.note': 'Añade extras en la solicitud: el precio se recalcula al instante.', 'fuelAny': 'Combustible para la ruta',
  'u.charter': 'por salida', 'u.hour': 'por hora', 'u.person': 'por persona', 'u.day': 'por día', 'h': 'h',
  'bk.eyebrow': 'Reserva', 'bk.title': 'Tu día en el mar', 'bk.lead': 'Seis pasos y el capitán recibe tu solicitud. Pagas solo cuando la confirmamos.',
  'bk.s1': 'Barco', 'bk.s2': 'Fecha', 'bk.s3': 'Duración y hora', 'bk.s4': 'Invitados y ruta', 'bk.s5': 'Extras', 'bk.s6': 'Contacto',
  'bk.time': 'Hora de salida', 'bk.guests': 'Invitados', 'bk.route': 'Ruta', 'bk.routeAny': 'A criterio del capitán',
  'bk.name': 'Nombre', 'bk.phone': 'Teléfono / WhatsApp', 'bk.wish': 'Deseos', 'bk.wishPh': 'Cumpleaños, menú infantil, sin gluten…',
  'bk.submit': 'Enviar solicitud', 'bk.lastOpen': 'Ver tarjeta de embarque', 'bk.last': (r, y, d) => `Tu última solicitud ${r}: ${y}, ${d}.`,
  'maxG': n => `Máximo en este barco: ${n}`,
  'cal.prev': 'Mes anterior', 'cal.next': 'Mes siguiente', 'cal.free': 'Libre', 'cal.busy': 'Ocupado', 'cal.sel': 'Tu fecha',
  'tm.sunset': (s, ss, e) => `Salida a las <b>${s}</b>, ocaso a las ${ss}, regreso ≈ ${e}, ya de noche, con las luces de la costa.`,
  'tm.week': (a, b) => `Embarque el <b>${a}</b> a las 17:00 · desembarque el <b>${b}</b> a las 09:00.`, 'tm.weekNo': 'Elige el primer día: la semana se marcará en el calendario.',
  'tm.back': e => `Regreso a puerto ≈ <b>${e}</b>.`, 'tm.pick': 'Elige la hora de salida.',
  'e.date': 'Elige una fecha libre en el calendario.', 'e.time': 'Elige la hora de salida.', 'e.name': '¿Cómo te llamas?', 'e.phone': 'Teléfono: al menos 9 cifras.', 'e.email': 'Revisa el e-mail.', 'e.form': 'Revisa los campos marcados',
  'dateCleared': 'Esa fecha está ocupada para este barco: elige otra', 'route.mismatch': d => `La ruta está pensada para ${d}.`,
  'sum.date': 'Fecha', 'sum.time': 'Salida', 'sum.dur': 'Duración', 'sum.guests': 'Invitados', 'sum.charter': 'Alquiler', 'sum.sub': 'Base imponible', 'sum.iva': 'IVA 21 %',
  'sum.apa': 'APA 30 % — anticipo de gastos', 'sum.fuel': h => `Combustible: ${h} h de navegación`, 'sum.fuelW': 'Combustible: del APA, según consumo', 'incl': 'incluido', 'byUse': 'según uso',
  'sum.total': 'Total', 'sum.none': '—', 'sum.noDate': 'sin elegir',
  'sum.apaNote': 'APA (Advance Provisioning Allowance): anticipo para combustible, amarres, comida y bebida. El capitán lleva la cuenta con tickets y devuelve el resto el último día.',
  'sum.dep': v => `La fianza de <b>${v}</b> se bloquea en la tarjeta el día de salida y se libera al volver. Ahora no pagas nada: es una solicitud.`,
  'pol.1': 'El capitán revisa la previsión y confirma la salida 24 h antes.', 'pol.2': 'Si hace mal tiempo: cambio de fecha gratis o reembolso total.', 'pol.3': 'Cancelación gratis hasta 7 días antes; entre 7 y 3 días, 50 %; después, sin reembolso.',
  'pass.title': 'Tarjeta de embarque', 'pass.ref': 'Solicitud', 'pass.from': 'Salida', 'pass.to': 'Ruta', 'pass.stamp': 'Solicitud<br>recibida', 'pass.guest': 'Invitado',
  'pass.berth': 'Amarre', 'pass.board': 'Embarque', 'pass.yacht': 'Barco', 'pass.extras': 'Extras', 'pass.pay': 'Total con IVA', 'pass.foot': 'Se paga tras la confirmación del capitán. Fianza el día de salida.',
  'pass.note': 'El capitán te responde por WhatsApp en menos de una hora y confirma el tiempo 24 h antes. Envía la solicitud con un toque:',
  'pass.wa': 'Enviar por WhatsApp', 'pass.copy': 'Copiar', 'pass.copied': 'Texto de la solicitud copiado', 'none': 'ninguno',
  'wa.head': r => `¡Hola! Solicitud de yate SALITRE ${r}`, 'wa.yacht': 'Barco', 'wa.date': 'Fecha', 'wa.time': 'Salida', 'wa.dur': 'Duración', 'wa.guests': 'Invitados', 'wa.route': 'Ruta', 'wa.extras': 'Extras', 'wa.total': 'Total con IVA', 'wa.apa': 'incl. APA', 'wa.name': 'Nombre', 'wa.phone': 'Teléfono', 'wa.wish': 'Deseos',
  'mbar.go': 'Resumen',
  'rev.eyebrow': 'Opiniones', 'rev.title': 'Lo que se llevan a tierra', 'rev.score': 'nota media · 212 opiniones de clientes',
  'faq.eyebrow': 'Preguntas', 'faq.title': 'Antes de soltar amarras',
  'foot.tag': 'Alquiler de yates con patrón desde Puerto Banús. Calas, delfines, atardeceres y ningún detalle olvidado.', 'foot.port': 'Amarre', 'foot.hours': 'Todos los días desde las 9:00 · las salidas al atardecer vuelven ya de noche; en invierno, bajo petición.',
  'foot.contact': 'Contacto', 'foot.demo': 'Concepto. La empresa SALITRE es ficticia: barcos, precios, opiniones y contactos son inventados para un portafolio. Fotos: Unsplash.', 'foot.back': '← Todos los proyectos',
  'mq': ['Delfines', 'Hora dorada', 'Estrellas']
},
en: {
  'meta.title': 'SALITRE — Yacht charter in Puerto Banús, Marbella',
  'meta.desc': 'Skippered yacht charter from Puerto Banús: fleet, routes, sunset cruises and online booking. Concept project, fictional company.',
  'skip': 'Skip to booking', 'menu': 'Menu', 'close': 'Close',
  'nav.fleet': 'Fleet', 'nav.routes': 'Routes', 'nav.sunset': 'Sunset', 'nav.book': 'Booking', 'nav.faq': 'FAQ', 'cta.book': 'Book now',
  'hero.eyebrow': 'Puerto Banús · Marbella', 'hero.title': 'The sea,|yours alone',
  'hero.lead': 'Skippered yacht charter from Puerto Banús — from two hours in Marbella’s coves to a week down to Gibraltar.',
  'hero.alt': 'Aerial view of a yacht on dark teal water',
  's.date': 'Date', 's.guests': 'Guests', 's.dur': 'Duration', 's.go': 'Find a yacht',
  'g': n => `${n} ${n === 1 ? 'guest' : 'guests'}`,
  'fleet.eyebrow': 'Fleet', 'fleet.title': 'Six yachts, one sea', 'fleet.lead': 'Every charter comes with a skipper, fuel, towels and snorkel gear. Prices are for the whole yacht, not per person.',
  'f.guests': 'Group size', 'f.type': 'Type', 'f.budget': 'Budget per day', 'f.all': 'All', 'f.upto': v => `up to ${v}`,
  't.all': 'All', 't.motor': 'Motor', 't.sail': 'Sail', 't.cat': 'Catamaran',
  'f.count': n => `${n} ${n === 1 ? 'yacht' : 'yachts'}`, 'f.empty': 'No yachts match these filters — try a higher budget.', 'f.reset': 'Reset filters',
  'c.from': 'from', 'c.more': 'Details', 'c.book': 'Book', 'c.guests': n => `${n} guests`, 'c.cabins': n => `${n} ${n === 1 ? 'cabin' : 'cabins'}`, 'c.crew': n => `crew ${n}`, 'm': 'm',
  'dn.h2': 'Short trip', 'dn.h4': 'Half day', 'dn.h8': 'Full day', 'dn.sunset': 'Sunset', 'dn.week': 'Week', 'dd.h2': '2 h', 'dd.h4': '4 h', 'dd.h8': '8 h', 'dd.sunset': '3 h', 'dd.week': '7 days',
  'brand.tag': 'Yacht Charter · Puerto Banús', 'nav.al': 'Sections', 'lang.al': 'Language', 'nav.extras': 'Included', 'nav.reviews': 'Reviews',
  'd.h2': '2 h', 'd.h4': '4 h', 'd.h8': '8 h', 'd.sunset': 'Sunset', 'd.week': 'Week',
  'dl.h2': '2 hours', 'dl.h4': 'Half day · 4 h', 'dl.h8': 'Full day · 8 h', 'dl.sunset': 'Sunset · 3 h', 'dl.week': 'Week · 7 days',
  'ym.len': 'Length', 'ym.guests': 'Guests', 'ym.cabins': 'Cabins', 'ym.crew': 'Crew', 'ym.speed': 'Speed', 'ym.year': 'Year', 'kn': 'kn',
  'ym.incl': 'Included', 'ym.prices': 'Prices excl. VAT', 'ym.book': 'Book this yacht', 'ym.share': 'Link', 'ym.copied': 'Yacht link copied',
  'routes.eyebrow': 'Routes', 'routes.title': 'The coast from the bow', 'routes.lead': 'Five tried-and-tested routes from Puerto Banús. Tap one — it lights up on the map and drops straight into your booking.',
  'map.title': 'Costa del Sol route map', 'map.cap': 'Costa del Sol · distances in nautical miles', 'nm': 'nm',
  'r.pick': 'Book with this route', 'r.picked': r => `Route “${r}” added to your booking`,
  'sun.eyebrow': 'Sunset', 'sun.h0': 'Golden hour', 'sun.p0': 'The sun slides towards Gibraltar, the water turns to honey and Sierra Blanca blushes pink. The best light for photos.',
  'sun.h1': 'Sunset', 'sun.p1': 'The captain cuts the engines. Silence, a glass of cold cava and the sun sinking dead ahead.',
  'sun.h2': 'A night of stars', 'sun.p2': 'Marbella’s lights on the shore and the Milky Way above the mast. Home slowly, with music.',
  'ex.eyebrow': 'Included', 'ex.title': 'Everything on board', 'ex.lead': 'Every charter includes crew, fuel for the route and everything for a swim. Add the rest as you wish.',
  'ex.h3': 'Extras', 'ex.note': 'Add extras right in your request — the price updates instantly.', 'fuelAny': 'Fuel for the route',
  'u.charter': 'per charter', 'u.hour': 'per hour', 'u.person': 'per guest', 'u.day': 'per day', 'h': 'h',
  'bk.eyebrow': 'Booking', 'bk.title': 'Your day at sea', 'bk.lead': 'Six steps and the captain has your request. You only pay once we confirm.',
  'bk.s1': 'Yacht', 'bk.s2': 'Date', 'bk.s3': 'Duration & time', 'bk.s4': 'Guests & route', 'bk.s5': 'Extras', 'bk.s6': 'Contact',
  'bk.time': 'Departure time', 'bk.guests': 'Guests', 'bk.route': 'Route', 'bk.routeAny': 'Captain’s choice',
  'bk.name': 'Name', 'bk.phone': 'Phone / WhatsApp', 'bk.wish': 'Wishes', 'bk.wishPh': 'Birthday, kids’ menu, gluten-free…',
  'bk.submit': 'Send request', 'bk.lastOpen': 'Open boarding pass', 'bk.last': (r, y, d) => `Your last request ${r}: ${y}, ${d}.`,
  'maxG': n => `Maximum on this yacht: ${n}`,
  'cal.prev': 'Previous month', 'cal.next': 'Next month', 'cal.free': 'Free', 'cal.busy': 'Booked', 'cal.sel': 'Your date',
  'tm.sunset': (s, ss, e) => `Depart at <b>${s}</b>, sunset at ${ss}, back ≈ ${e} — after dark, under the shore lights.`,
  'tm.week': (a, b) => `Embark <b>${a}</b> at 17:00 · disembark <b>${b}</b> at 09:00.`, 'tm.weekNo': 'Pick the first day — the week will be highlighted.',
  'tm.back': e => `Back in port ≈ <b>${e}</b>.`, 'tm.pick': 'Pick a departure time.',
  'e.date': 'Pick a free date in the calendar.', 'e.time': 'Pick a departure time.', 'e.name': 'What’s your name?', 'e.phone': 'Phone: at least 9 digits.', 'e.email': 'Please check the e-mail.', 'e.form': 'Please check the highlighted fields',
  'dateCleared': 'That date is booked for this yacht — please pick another', 'route.mismatch': d => `This route is planned for ${d}.`,
  'sum.date': 'Date', 'sum.time': 'Departure', 'sum.dur': 'Duration', 'sum.guests': 'Guests', 'sum.charter': 'Charter', 'sum.sub': 'Subtotal excl. VAT', 'sum.iva': 'VAT (IVA) 21%',
  'sum.apa': 'APA 30% — expenses advance', 'sum.fuel': h => `Fuel: ${h} h of cruising`, 'sum.fuelW': 'Fuel — from APA, as used', 'incl': 'included', 'byUse': 'as used',
  'sum.total': 'Total', 'sum.none': '—', 'sum.noDate': 'not chosen',
  'sum.apaNote': 'APA (Advance Provisioning Allowance) covers fuel, berthing fees, food and drinks. The captain keeps receipts and refunds the balance on the last day.',
  'sum.dep': v => `A <b>${v}</b> deposit is held on your card on the day and released on return. You pay nothing now — this is a request.`,
  'pol.1': 'The captain checks the forecast and confirms 24 h before departure.', 'pol.2': 'Bad weather — free reschedule or a full refund.', 'pol.3': 'Free cancellation up to 7 days before; 7–3 days — 50% refund; later — non-refundable.',
  'pass.title': 'Boarding pass', 'pass.ref': 'Request', 'pass.from': 'Departure', 'pass.to': 'Route', 'pass.stamp': 'Request<br>received', 'pass.guest': 'Guest',
  'pass.berth': 'Berth', 'pass.board': 'Boarding', 'pass.yacht': 'Yacht', 'pass.extras': 'Extras', 'pass.pay': 'Total incl. VAT', 'pass.foot': 'Payment after the captain confirms. Deposit on the day.',
  'pass.note': 'The captain replies on WhatsApp within an hour and confirms the weather 24 h before. Send your request in one tap:',
  'pass.wa': 'Send via WhatsApp', 'pass.copy': 'Copy', 'pass.copied': 'Request text copied', 'none': 'none',
  'wa.head': r => `Hello! Yacht request SALITRE ${r}`, 'wa.yacht': 'Yacht', 'wa.date': 'Date', 'wa.time': 'Departure', 'wa.dur': 'Duration', 'wa.guests': 'Guests', 'wa.route': 'Route', 'wa.extras': 'Extras', 'wa.total': 'Total incl. VAT', 'wa.apa': 'incl. APA', 'wa.name': 'Name', 'wa.phone': 'Phone', 'wa.wish': 'Wishes',
  'mbar.go': 'Summary',
  'rev.eyebrow': 'Reviews', 'rev.title': 'What they take ashore', 'rev.score': 'average rating · 212 guest reviews',
  'faq.eyebrow': 'FAQ', 'faq.title': 'Before we cast off',
  'foot.tag': 'Skippered yacht charter from Puerto Banús. Coves, dolphins, sunsets — and no detail forgotten.', 'foot.port': 'Berth', 'foot.hours': 'Daily from 9:00 · sunset trips return after dark; winter on request.',
  'foot.contact': 'Contact', 'foot.demo': 'Concept. SALITRE is a fictional company: yachts, prices, reviews and contacts are made up for a portfolio. Photos: Unsplash.', 'foot.back': '← All projects',
  'mq': ['Dolphins', 'Golden hour', 'Stars']
}
};
const LOCALE = { ru: 'ru-RU', es: 'es-ES', en: 'en-GB', uk: 'uk-UA' };
const LANGS = ['ru', 'es', 'en', 'uk'];
let lang = (() => {
  const s = store.get('salitre.lang', null);
  if (LANGS.includes(s)) return s;
  for (const l of (navigator.languages || [navigator.language || ''])) { const k = String(l).slice(0, 2).toLowerCase(); if (LANGS.includes(k)) return k; }
  return 'es';
})();
const t = (k, ...a) => { const v = T[lang][k] ?? T.es[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const L = o => (o && (o[lang] ?? o.es)) || '';
const money = n => lang === 'uk' ? new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 }).format(n).replace(/\u00a0/g, '\u00a0') + '\u00a0€' : new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);

/* ===================== Даты ===================== */
const p2 = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
const TODAY = dayKey(new Date());
const MIN_DAY = addDays(TODAY, 1);                     /* заявки — минимум за день */
const fmtLong = k => parseKey(k).toLocaleDateString(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = k => parseKey(k).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'short' });
const addMin = (hm, m) => { const [h, mi] = hm.split(':').map(Number); const x = ((h * 60 + mi + m) % 1440 + 1440) % 1440; return `${p2(Math.floor(x / 60))}:${p2(x % 60)}`; };
const sunsetOf = k => SUNSET[(k ? parseKey(k) : new Date()).getMonth()];

/* ===================== Состояние ===================== */
const byId = id => YACHTS.find(y => y.id === id);
const DUR = id => DURATIONS.find(d => d.id === id);
const BUSY = Object.fromEntries(YACHTS.map(y => [y.id, new Set(y.busy)]));
const dayPrices = YACHTS.map(y => y.price.h8);
const BMIN = Math.floor(Math.min(...dayPrices) / 50) * 50, BMAX = Math.ceil(Math.max(...dayPrices) / 50) * 50;
const state = {
  yacht: 'brisa', date: null, dur: 'h4', time: '10:00', guests: 4, route: '', extras: {},
  filter: { guests: 0, type: 'all', budget: BMAX }, cal: null, mapRoute: 'bays'
};
{ const d = parseKey(MIN_DAY); state.cal = { y: d.getFullYear(), m: d.getMonth() }; }

/* ===================== Тексты в разметке ===================== */
function applyStatic() {
  html.lang = lang;
  document.title = t('meta.title');
  $('meta[name="description"]').setAttribute('content', t('meta.desc'));
  $$('[data-i]').forEach(el => { const v = T[lang][el.dataset.i]; if (typeof v === 'string') el.textContent = v; });
  $$('[data-i-al]').forEach(el => el.setAttribute('aria-label', t(el.dataset.iAl)));
  $$('[data-i-ph]').forEach(el => el.setAttribute('placeholder', t(el.dataset.iPh)));
  $$('[data-i-alt]').forEach(el => el.setAttribute('alt', t(el.dataset.iAlt)));
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('#heroTitle').innerHTML = t('hero.title').split('|').map(x => `<span class="ln"><span>${esc(x)}</span></span>`).join('');
  $$('.chap h2, .sun-step h2').forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="wd"><span style="--i:${i}">${esc(w)}</span></span>`).join(' '); });
  $('#sum').setAttribute('aria-label', t('sum.total'));
}

/* ===================== Первый экран: поиск ===================== */
function renderSearch() {
  const sd = $('#sDate'); sd.min = MIN_DAY; sd.max = addDays(TODAY, 200);
  if (!sd.value) sd.value = state.date || MIN_DAY;
  const gs = $('#sGuests'), gv = gs.value || state.guests;
  gs.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${t('g', i + 1)}</option>`).join('');
  gs.value = gv;
  const ds = $('#sDur'), dv = ds.value || state.dur;
  ds.innerHTML = DURATIONS.map(d => `<option value="${d.id}">${t('dl.' + d.id)}</option>`).join('');
  ds.value = dv;
}
$('#search').addEventListener('submit', e => {
  e.preventDefault();
  const g = +$('#sGuests').value, dur = $('#sDur').value, date = $('#sDate').value;
  state.guests = g;
  /* сначала дата, потом длительность — время заката считается от месяца выбранной даты */
  if (date && date >= MIN_DAY) {
    state.date = date; const d = parseKey(date); state.cal = { y: d.getFullYear(), m: d.getMonth() };
  }
  /* подобрать яхту, если текущая мала или занята */
  const fits = y => y.guests >= g && (!state.date || dateOk(y.id, state.date, dur));
  if (!fits(byId(state.yacht))) { const y = YACHTS.find(fits) || YACHTS.find(y => y.guests >= g); if (y) state.yacht = y.id; }
  setDur(dur, false);   /* пересчитает fixedTime() и проверит дату */
  state.guests = Math.min(state.guests, byId(state.yacht).guests);
  renderBooking();
  go($('#booking'));
});

/* ===================== Флот ===================== */
const GUEST_CHIPS = [8, 10, 12]; // «сколько вас»: до 8, 9–10, 11–12; ничего не выбрано — все яхты
const TYPES = ['all', 'motor', 'sail', 'cat'];
function specsHtml(y) {
  return `<ul class="specs"><li>${ico('ruler')}${y.length} ${t('m')}</li><li>${ico('users')}${t('c.guests', y.guests)}</li><li>${ico('bed')}${t('c.cabins', y.cabins)}</li><li>${ico('crew')}${t('c.crew', y.crew)}</li></ul>`;
}
function pricesHtml(y) {
  return `<dl class="prices">${['h2', 'h4', 'h8', 'week'].map(k => `<div><dt>${t('d.' + k)}</dt><dd>${money(y.price[k])}</dd></div>`).join('')}</dl>`;
}
function renderFleet() {
  const g = $('#fleetGrid');
  const wasIn = new Set($$('.card.in', g).map(c => c.dataset.id));
  unobserve($$('.card, .card .clip', g));
  g.innerHTML = YACHTS.map((y, i) => `<article class="card rv${wasIn.has(y.id) ? ' in' : ''}" data-id="${y.id}" style="--d:${(i % 3) * .08}s">
    <button class="ph clip${wasIn.has(y.id) ? ' in' : ''}" type="button" data-open="${y.id}" aria-label="${esc(y.name)} — ${esc(t('c.more'))}" style="--d:${(i % 3) * .08 + .1}s">
      <img src="img/${y.img}.webp" srcset="img/${y.img}.webp 800w, img/${y.img}-l.webp 1600w" sizes="(max-width:680px) 100vw, (max-width:1100px) 50vw, 33vw" alt="${esc(y.name)} — ${esc(L(y.model))}" loading="lazy">
      <span class="tag">${esc(L(y.tag))}</span><span class="from">${t('c.from')} <b>${money(y.price.h2)}</b></span>
    </button>
    <div class="body">
      <div class="nm"><h3>${esc(y.name)}</h3><span class="model">${esc(L(y.model))}</span></div>
      ${specsHtml(y)}${pricesHtml(y)}
      <div class="acts"><button class="btn ghost" type="button" data-open="${y.id}">${t('c.more')}</button><button class="btn" type="button" data-book="${y.id}">${t('c.book')}</button></div>
    </div></article>`).join('');
  reveal($$('.card:not(.in), .card .clip:not(.in)', g));
  applyFilters(false);
}
function renderFilters() {
  const f = state.filter;
  $('#fGuests').innerHTML = GUEST_CHIPS.map(n => `<button class="chip" type="button" data-g="${n}" aria-pressed="${f.guests === n}">${n === 8 ? t('f.upto', 8) : (n - 1) + '–' + n}</button>`).join('');
  $('#fType').innerHTML = TYPES.map(k => `<button class="chip" type="button" data-t="${k}" aria-pressed="${f.type === k}">${t('t.' + k)}</button>`).join('');
  const r = $('#fBudget'); r.min = BMIN; r.max = BMAX; r.value = f.budget; budgetOut();
}
function budgetOut() {
  const r = $('#fBudget');
  $('#fBudgetOut').textContent = +r.value >= BMAX ? `${t('f.upto', money(BMAX))}` : t('f.upto', money(+r.value));
  r.style.setProperty('--pct', ((r.value - BMIN) / (BMAX - BMIN) * 100) + '%');
}
const matchY = y => { const f = state.filter; return y.guests >= f.guests && (f.type === 'all' || y.type === f.type) && y.price.h8 <= f.budget; };
function applyFilters(animate = true) {
  const cards = $$('#fleetGrid .card');
  const first = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
  let n = 0;
  cards.forEach(c => { const ok = matchY(byId(c.dataset.id)); c.hidden = !ok; if (ok) n++; });
  $('#fCount').textContent = t('f.count', n);
  $('#fleetEmpty').hidden = n > 0;
  if (!animate || RM) return;
  cards.forEach(c => {
    if (c.hidden) return;
    const a = first.get(c), b = c.getBoundingClientRect();
    if (a) { const dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' }); }
    else c.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
  });
}
$('#fGuests').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = +b.dataset.g; state.filter.guests = state.filter.guests === g ? 0 : g; $$('#fGuests .chip').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.g === state.filter.guests))); applyFilters(); });
$('#fType').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; state.filter.type = b.dataset.t; $$('#fType .chip').forEach(x => x.setAttribute('aria-pressed', String(x === b))); applyFilters(); });
let budgetT = 0;
$('#fBudget').addEventListener('input', e => { state.filter.budget = +e.target.value; budgetOut(); clearTimeout(budgetT); budgetT = setTimeout(applyFilters, 90); });
$('#fReset').addEventListener('click', () => { state.filter = { guests: 0, type: 'all', budget: BMAX }; renderFilters(); applyFilters(); });
$('#fleetGrid').addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openYacht(o.dataset.open); return; }
  const b = e.target.closest('[data-book]'); if (b) bookYacht(b.dataset.book);
});
function bookYacht(id) {
  selectYacht(id);
  go($('#booking'));
}

/* ===================== Окно яхты ===================== */
const ym = $('#ym'), ymPanel = $('#ymPanel'), ymImg = $('#ymImg');
let ymId = null, ymPushed = false, ymBusy = false, ymReturn = null, afterClose = null, ymTok = 0;
function fillModal(y) {
  ymImg.src = `img/${y.gallery[0]}-l.webp`; ymImg.alt = `${y.name} — ${L(y.model)}`;
  $('#ymThumbs').innerHTML = y.gallery.map((g, i) => `<button type="button" data-g="${g}" aria-pressed="${i === 0}" aria-label="${i + 1}/${y.gallery.length}"><img src="img/${g}.webp" alt="" loading="lazy"></button>`).join('');
  const inc = INCLUDED.map(x => `<li>${ico(x.id === 'skipper' ? 'wheel' : x.id)}${esc(L(x).replace('{h}', y.fuelH))}</li>`).join('');
  const kick = L(y.model).toLowerCase().includes(L(y.tag).toLowerCase()) ? L(y.model) : `${L(y.model)} · ${L(y.tag)}`;
  $('#ymInfo').innerHTML = `<p class="eyebrow">${esc(kick)}</p>
    <h3 id="ymName">${esc(y.name)}</h3>
    <p class="desc">${esc(L(y.desc))}</p>
    <dl class="ym-specs"><div><dt>${t('ym.len')}</dt><dd>${y.length} ${t('m')}</dd></div><div><dt>${t('ym.guests')}</dt><dd>${y.guests}</dd></div><div><dt>${t('ym.cabins')}</dt><dd>${y.cabins}</dd></div><div><dt>${t('ym.crew')}</dt><dd>${y.crew}</dd></div><div><dt>${t('ym.speed')}</dt><dd>${y.speed} ${t('kn')}</dd></div><div><dt>${t('ym.year')}</dt><dd>${y.year}</dd></div></dl>
    <p class="sub">${t('ym.prices')}</p>
    <dl class="prices">${['h2', 'h4', 'h8', 'sunset', 'week'].filter(k => k !== 'sunset').map(k => `<div><dt>${t('d.' + k)}</dt><dd>${money(y.price[k])}</dd></div>`).join('')}</dl>
    <p class="sub">${t('ym.incl')}</p><ul class="incl">${inc}</ul>
    <div class="ym-acts"><button class="btn mag" type="button" id="ymBook">${t('ym.book')}${ico('arrow', 'ico arr')}</button><button class="btn ghost" type="button" id="ymShare">${ico('link')}${t('ym.share')}</button></div>`;
}
$('#ymThumbs').addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  $$('#ymThumbs button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  const src = `img/${b.dataset.g}-l.webp`;
  if (RM) { ymImg.src = src; return; }
  ymImg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished.then(() => {
    ymImg.src = src;
    const show = () => ymImg.animate([{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
    if (ymImg.complete) show(); else ymImg.addEventListener('load', show, { once: true });
  });
});
$('#ymInfo').addEventListener('click', e => {
  if (e.target.closest('#ymBook')) { const id = ymId; selectYacht(id); afterClose = () => go($('#booking'), true); closeYacht(); }
  if (e.target.closest('#ymShare')) { const u = location.href.split('#')[0] + '#yacht/' + ymId; copyText(u).then(ok => { if (ok) toast(t('ym.copied')); }); }
});
function inView(el) { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }
function flight(from, to, dur) {
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const c = document.createElement('img');
  c.src = from.currentSrc || from.src; c.className = 'fly'; c.alt = '';
  Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.appendChild(c);
  to.style.visibility = 'hidden';
  const an = c.animate([
    { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', borderRadius: '18px' },
    { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px', borderRadius: '14px' }
  ], { duration: dur, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
  return an.finished.then(() => { to.style.visibility = ''; c.remove(); }, () => { to.style.visibility = ''; c.remove(); });
}
function openYacht(id, { push = true } = {}) {
  const y = byId(id); if (!y) return false;
  if (!ym.hidden && ymId === id) return true;
  if (ymBusy) {   /* открыли новую яхту, пока закрывалась прежняя — прервать закрытие */
    ymTok++; ymBusy = false; afterClose = null;
    [ymPanel, $('.ym-bg', ym)].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    $$('.fly').forEach(c => c.remove()); $$('.card .ph img').forEach(i => { i.style.visibility = ''; });
  } else ymReturn = document.activeElement;
  ymId = id;
  fillModal(y);
  ym.hidden = false; setLock('ym', true);
  ymPanel.scrollTop = 0;
  if (push) { history.pushState({ ym: id }, '', '#yacht/' + id); ymPushed = true; }
  const card = $(`.card[data-id="${id}"] .ph img`);
  if (!RM) {
    $('.ym-bg', ym).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    ymPanel.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
    if (card && !card.closest('[hidden]') && inView(card)) flight(card, ymImg, 820);
  }
  ymPanel.focus({ preventScroll: true });
  return true;
}
function closeYacht(fromPop = false) {
  if (ym.hidden || ymBusy) return;
  if (!fromPop && ymPushed) { ymPushed = false; history.back(); return; }   /* popstate вызовет closeYacht(true) */
  ymPushed = false;
  if (!fromPop && /^#yacht\//.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  const tok = ++ymTok;
  const done = () => {
    if (tok !== ymTok) return;
    ym.hidden = true; setLock('ym', false); ymBusy = false; ymId = null;
    if (ymReturn && ymReturn.focus && document.contains(ymReturn)) ymReturn.focus({ preventScroll: true });
    const f = afterClose; afterClose = null; if (f) f();
  };
  if (RM) { done(); return; }
  ymBusy = true;
  const card = $(`.card[data-id="${ymId}"] .ph img`);
  const jobs = [];
  if (card && !afterClose && !card.closest('[hidden]') && inView(card)) jobs.push(flight(ymImg, card, 650));
  jobs.push(ymPanel.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px)' }], { duration: 420, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished);
  jobs.push($('.ym-bg', ym).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).finished);
  Promise.all(jobs).then(() => { ymPanel.getAnimations().forEach(a => a.cancel()); $('.ym-bg', ym).getAnimations().forEach(a => a.cancel()); done(); }, done);
}
ym.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeYacht(); });
addEventListener('popstate', () => {
  const m = location.hash.match(/^#yacht\/([\w-]+)/);
  if (m && byId(m[1])) openYacht(m[1], { push: false });
  else if (!ym.hidden) { ymPushed = false; closeYacht(true); }
});
function trapFocus(e, root) {
  if (e.key !== 'Tab') return;
  const f = $$('button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', root).filter(x => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (document.activeElement === first || document.activeElement === root)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
document.addEventListener('keydown', e => {
  if (!$('#pass').hidden) { if (e.key === 'Escape') closePass(); else trapFocus(e, $('#passBox')); return; }
  if (!ym.hidden) { if (e.key === 'Escape') closeYacht(); else trapFocus(e, ymPanel); return; }
  if (html.classList.contains('menu-open')) { if (e.key === 'Escape') toggleMenu(false); }
});

/* ===================== Маршруты ===================== */
function renderMap() {
  const order = [...ROUTES.filter(r => r.id !== state.mapRoute), ...ROUTES.filter(r => r.id === state.mapRoute)];   /* выбранный — поверх */
  $('#mapRoutes').innerHTML = order.map(r => `<path class="rt${state.mapRoute === r.id ? ' on' : ''}" id="rt-${r.id}" data-r="${r.id}" d="${r.path}" pathLength="1"/><path class="rt-dash${state.mapRoute === r.id ? ' on' : ''}" data-rd="${r.id}" d="${r.path}"/>`).join('');
  $('#mapPlaces').innerHTML = PLACES.map(p => `<g class="pl pl-${p.id}${p.home ? ' home' : ''}"><circle cx="${p.x}" cy="${p.y}" r="${p.home ? 7 : 4.5}"/><text x="${p.x + p.dx}" y="${p.y + p.dy}" text-anchor="${p.anchor}">${p.name}</text></g>`).join('');
  mapRts = $$('#mapRoutes .rt');
  boat();
}
function boat() {
  const r = ROUTES.find(x => x.id === state.mapRoute);
  if (RM || !r) { $('#mapBoat').innerHTML = ''; return; }
  $('#mapBoat').innerHTML = `<g class="boat"><circle r="6" fill="#F4EEE3"/><circle r="12" fill="none" stroke="#F4EEE3" stroke-opacity=".35"><animate attributeName="r" values="6;16" dur="1.6s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".5;0" dur="1.6s" repeatCount="indefinite"/></circle><animateMotion dur="${6 + r.nm / 6}s" repeatCount="indefinite" rotate="auto" path="${r.path}"/></g>`;
}
function renderRoutes() {
  $('#routeList').innerHTML = ROUTES.map((r, i) => `<li class="${state.mapRoute === r.id ? 'on' : ''}" data-li="${r.id}">
    <button class="rbtn" type="button" data-route="${r.id}" aria-pressed="${state.mapRoute === r.id}"><span class="n">0${i + 1}</span><b>${esc(L(r))}</b><span class="meta">${t('d.' + r.dur)} · ${r.nm} ${t('nm')}</span><p>${esc(L(r.see))}</p></button>
    <button class="btn ghost rpick" type="button" data-rpick="${r.id}">${t('r.pick')}${ico('arrow', 'ico arr')}</button></li>`).join('');
}
function pickMapRoute(id) {
  state.mapRoute = id;
  $$('#routeList li').forEach(li => { const on = li.dataset.li === id; li.classList.toggle('on', on); $('.rbtn', li).setAttribute('aria-pressed', String(on)); });
  $$('#mapRoutes .rt').forEach(p => p.classList.toggle('on', p.dataset.r === id));
  $$('#mapRoutes .rt-dash').forEach(p => p.classList.toggle('on', p.dataset.rd === id));
  const g = $('#mapRoutes'), on = $('#rt-' + id);   /* выбранный маршрут — поверх остальных */
  if (on) { g.appendChild(on); g.appendChild($(`[data-rd="${id}"]`, g)); }
  mapRts = $$('#mapRoutes .rt'); reqScroll();
  boat();
}
function selectRoute(id, { quiet = false } = {}) {
  const r = ROUTES.find(x => x.id === id);
  state.route = r ? id : '';
  if (r && state.dur !== 'week') setDur(r.dur, false);
  if (r) pickMapRoute(id);
  renderBooking();
  if (r && !quiet) toast(t('r.picked', L(r)));
}
$('#routeList').addEventListener('click', e => {
  const b = e.target.closest('[data-route]'); if (b) { selectRoute(b.dataset.route); return; }
  const p = e.target.closest('[data-rpick]'); if (p) { selectRoute(p.dataset.rpick, { quiet: true }); go($('#booking')); }
});
$('#mapRoutes').addEventListener('click', e => { const p = e.target.closest('[data-r]'); if (p) selectRoute(p.dataset.r); });

/* ===================== Включено и допы ===================== */
const unitLbl = u => t('u.' + u);
function renderExtras() {
  $('#inclStrip').innerHTML = INCLUDED.map(x => `<div>${ico(x.id === 'skipper' ? 'wheel' : x.id)}<span>${esc(x.id === 'fuel' ? t('fuelAny') : L(x))}</span></div>`).join('');
  unobserve($$('#xgrid .xcard'));
  $('#xgrid').innerHTML = EXTRAS.map((x, i) => `<article class="xcard rv" style="--d:${(i % 4) * .07}s">${ico(x.icon)}<h4>${esc(L(x))}</h4><p>${esc(L(x.d))}</p><div class="pr"><b>${money(x.price)}</b>${unitLbl(x.unit)}</div></article>`).join('');
  reveal($$('#xgrid .xcard, #inclStrip'));
}

/* ===================== Бронирование ===================== */
const isFree = (id, k) => !BUSY[id].has(k);
function dateOk(id, k, dur = state.dur) {
  if (!k || k < MIN_DAY) return false;
  /* неделя: посадка в день 0 в 17:00, высадка в день 7 в 09:00 — все 8 дней должны быть свободны */
  if (dur === 'week') { for (let i = 0; i <= 7; i++) if (!isFree(id, addDays(k, i))) return false; return true; }
  return isFree(id, k);
}
function slotsFor(dur) {
  if (dur === 'sunset' || dur === 'week') return [];
  const h = DUR(dur).hours, out = [];
  for (let s = 9; s <= 19; s++) out.push({ hm: `${p2(s)}:00`, ok: s + h <= SITE.lastHour });
  return out;
}
function fixedTime() {
  if (state.dur === 'sunset') return addMin(sunsetOf(state.date), -120);
  if (state.dur === 'week') return '17:00';
  return null;
}
function setDur(id, render = true) {
  if (!DUR(id)) return;
  state.dur = id;
  const ft = fixedTime();
  if (ft) state.time = ft;
  else { const s = slotsFor(id).find(x => x.hm === state.time); if (!s || !s.ok) state.time = slotsFor(id).some(x => x.hm === '10:00' && x.ok) ? '10:00' : null; }
  /* допы «в час» — не больше длительности */
  EXTRAS.forEach(x => { if (x.unit === 'hour' && state.extras[x.id]) state.extras[x.id] = Math.min(state.extras[x.id], maxHours()); });
  if (state.date && !dateOk(state.yacht, state.date)) { state.date = null; toast(t('dateCleared')); }
  if (render) renderBooking();
}
const maxHours = () => state.dur === 'week' ? 10 : DUR(state.dur).hours;
function selectYacht(id) {
  if (!byId(id)) return;
  state.yacht = id;
  state.guests = clamp(state.guests, 1, byId(id).guests);
  if (state.date && !dateOk(id, state.date)) { state.date = null; toast(t('dateCleared')); }
  renderBooking();
}

function quote(s = state) {
  const y = byId(s.yacht), d = DUR(s.dur);
  const charter = y.price[s.dur];
  const extras = [];
  EXTRAS.forEach(x => {
    const q = s.extras[x.id] || 0; if (!q) return;
    const mult = x.unit === 'hour' ? q : x.unit === 'person' ? s.guests : x.unit === 'day' ? d.days : 1;
    extras.push({ id: x.id, q, mult, amount: x.price * mult });
  });
  const ex = extras.reduce((a, b) => a + b.amount, 0);
  const sub = charter + ex;
  const iva = Math.round(sub * SITE.iva);
  const apa = s.dur === 'week' ? Math.round(charter * SITE.apa) : 0;
  return { charter, extras, ex, sub, iva, apa, total: sub + iva + apa, deposit: y.deposit, fuelH: y.fuelH };
}
const exLabel = (e, guests) => {
  const x = EXTRAS.find(z => z.id === e.id);
  return x.unit === 'hour' ? `${L(x)} × ${e.q} ${t('h')}` : x.unit === 'person' ? `${L(x)} × ${guests}` : x.unit === 'day' && e.mult > 1 ? `${L(x)} × ${e.mult}` : L(x);
};
const whenTxt = s => !s.date ? t('sum.noDate') : s.dur === 'week' ? `${fmtShort(s.date)} – ${fmtShort(addDays(s.date, 7))}` : fmtLong(s.date);

function renderYPick() {
  $('#ypick').innerHTML = YACHTS.map(y => `<button class="yopt" type="button" aria-pressed="${state.yacht === y.id}" data-y="${y.id}"><img src="img/${y.img}.webp" alt="" loading="lazy"><b>${esc(y.name)}</b><small>${esc(L(y.model))}<br>${t('c.guests', y.guests)} · ${t('c.from')} ${money(y.price.h2)}</small></button>`).join('');
}
function renderCal() {
  const { y, m } = state.cal;
  const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  { const mt = first.toLocaleDateString(LOCALE[lang], { month: 'long', year: 'numeric' }); $('#calTitle').textContent = mt.charAt(0).toUpperCase() + mt.slice(1); }
  $('#calWd').innerHTML = Array.from({ length: 7 }, (_, i) => `<span>${new Date(2024, 0, 1 + i).toLocaleDateString(LOCALE[lang], { weekday: 'short' }).replace('.', '')}</span>`).join('');
  const minD = parseKey(MIN_DAY), maxD = parseKey(addDays(TODAY, 200));
  $('#calPrev').disabled = y < minD.getFullYear() || (y === minD.getFullYear() && m <= minD.getMonth());
  $('#calNext').disabled = y > maxD.getFullYear() || (y === maxD.getFullYear() && m >= maxD.getMonth());
  const range = new Set();
  if (state.date && state.dur === 'week') for (let i = 1; i <= 7; i++) range.add(addDays(state.date, i));
  let h = '';
  for (let i = 0; i < lead; i++) h += '<span></span>';
  for (let d = 1; d <= days; d++) {
    const k = `${y}-${p2(m + 1)}-${p2(d)}`;
    const past = k < MIN_DAY, busy = !past && !isFree(state.yacht, k), ok = !past && dateOk(state.yacht, k);
    const cls = ['day', past && 'past', busy && 'busy', k === TODAY && 'today', state.date === k && 'sel', range.has(k) && 'rng'].filter(Boolean).join(' ');
    const lbl = `${parseKey(k).toLocaleDateString(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long' })}${busy ? ' — ' + t('cal.busy') : ''}`;
    h += `<button type="button" class="${cls}" data-day="${k}" ${ok ? '' : 'disabled'} aria-pressed="${state.date === k}" aria-label="${esc(lbl)}">${d}</button>`;
  }
  $('#calGrid').innerHTML = h;
}
function renderDurs() {
  const y = byId(state.yacht);
  $('#durs').innerHTML = DURATIONS.map(d => `<button class="dur" type="button" data-dur="${d.id}" aria-pressed="${state.dur === d.id}"><b>${t('dn.' + d.id)}</b><small>${t('dd.' + d.id)} · ${money(y.price[d.id])}</small></button>`).join('');
  const sl = slotsFor(state.dur), hint = $('#timeHint');
  $('#slots').innerHTML = sl.map(s => `<button class="chip" type="button" data-time="${s.hm}" aria-pressed="${state.time === s.hm}" ${s.ok ? '' : 'disabled'}>${s.hm}</button>`).join('');
  $('#slots').hidden = !sl.length;
  if (state.dur === 'sunset') hint.innerHTML = t('tm.sunset', state.time, sunsetOf(state.date), addMin(state.time, 180));
  else if (state.dur === 'week') hint.innerHTML = state.date ? t('tm.week', fmtShort(state.date), fmtShort(addDays(state.date, 7))) : t('tm.weekNo');
  else hint.innerHTML = state.time ? t('tm.back', addMin(state.time, DUR(state.dur).hours * 60)) : t('tm.pick');
}
function renderGuests() {
  const max = byId(state.yacht).guests;
  $('#gVal').textContent = state.guests;
  $('#gMinus').disabled = state.guests <= 1; $('#gPlus').disabled = state.guests >= max;
  $('#gMinus').setAttribute('aria-label', '−1'); $('#gPlus').setAttribute('aria-label', '+1');
  $('#gMax').textContent = t('maxG', max);
}
function renderRouteSel() {
  const s = $('#bkRoute');
  s.innerHTML = `<option value="">${t('bk.routeAny')}</option>` + ROUTES.map(r => `<option value="${r.id}">${esc(L(r))} · ${t('d.' + r.dur)}</option>`).join('');
  s.value = state.route;
  const r = ROUTES.find(x => x.id === state.route);
  $('#routeHint').textContent = !r ? '' : (state.dur !== r.dur && state.dur !== 'week' ? t('route.mismatch', t('d.' + r.dur)) + ' ' : '') + L(r.see);
}
function renderBkExtras() {
  const mh = maxHours();
  $('#bkExtras').innerHTML = EXTRAS.map(x => {
    const q = state.extras[x.id] || 0;
    const ctl = x.unit === 'hour'
      ? `<div class="stepper sm" data-xs="${x.id}"><button type="button" data-d="-1" ${q <= 0 ? 'disabled' : ''} aria-label="−1 ${esc(L(x))}">−</button><output>${q} ${t('h')}</output><button type="button" data-d="1" ${q >= mh ? 'disabled' : ''} aria-label="+1 ${esc(L(x))}">+</button></div>`
      : `<button class="tgl" type="button" role="switch" data-xt="${x.id}" aria-checked="${q > 0}" aria-label="${esc(L(x))}"></button>`;
    return `<li class="xrow">${ico(x.icon)}<div><b>${esc(L(x))}</b><small>${money(x.price)} ${unitLbl(x.unit)}</small></div>${ctl}</li>`;
  }).join('');
}
function renderSummary() {
  const y = byId(state.yacht), q = quote();
  $('#sumImg').src = `img/${y.img}.webp`; $('#sumName').textContent = y.name; $('#sumModel').textContent = L(y.model);
  const r = ROUTES.find(x => x.id === state.route);
  $('#sumWhen').innerHTML = [[t('sum.date'), whenTxt(state)], [t('sum.time'), state.time || t('sum.none')], [t('sum.dur'), t('dl.' + state.dur)], [t('sum.guests'), t('g', state.guests)]]
    .map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  const rows = [[`${t('sum.charter')} · ${t('d.' + state.dur)}`, money(q.charter)]];
  q.extras.forEach(e => rows.push([exLabel(e, state.guests), money(e.amount)]));
  rows.push([state.dur === 'week' ? t('sum.fuelW') : t('sum.fuel', y.fuelH), state.dur === 'week' ? t('byUse') : t('incl'), 'note']);
  if (r) rows.push([`${t('bk.route')}: ${L(r)}`, '', 'note']);
  rows.push([t('sum.sub'), money(q.sub), 'sub'], [t('sum.iva'), money(q.iva)]);
  if (q.apa) rows.push([t('sum.apa'), money(q.apa)]);
  $('#bd').innerHTML = rows.map(([a, b, c]) => `<div${c ? ` class="${c}"` : ''}><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('#sumTotal').textContent = money(q.total);
  $('#apaNote').hidden = !q.apa; $('#apaNote').textContent = t('sum.apaNote');
  $('#sumDep').innerHTML = t('sum.dep', money(q.deposit));
  $('#mbarTot').textContent = money(q.total);
  $('#mbarTxt').textContent = `${y.name} · ${t('d.' + state.dur)} · ${state.date ? fmtShort(state.date) : t('sum.noDate')}`;
}
function renderBooking() {
  renderYPick(); renderCal(); renderDurs(); renderGuests(); renderRouteSel(); renderBkExtras(); renderSummary();
}
$('#ypick').addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (b) selectYacht(b.dataset.y); });
$('#calPrev').addEventListener('click', () => { const c = state.cal; c.m--; if (c.m < 0) { c.m = 11; c.y--; } renderCal(); });
$('#calNext').addEventListener('click', () => { const c = state.cal; c.m++; if (c.m > 11) { c.m = 0; c.y++; } renderCal(); });
$('#calGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-day]'); if (!b || b.disabled) return;
  state.date = b.dataset.day;
  const ft = fixedTime(); if (ft) state.time = ft;
  $('#errDate').textContent = '';
  renderCal(); renderDurs(); renderSummary();
});
$('#durs').addEventListener('click', e => { const b = e.target.closest('[data-dur]'); if (b) { setDur(b.dataset.dur); $('#errTime').textContent = ''; } });
$('#slots').addEventListener('click', e => { const b = e.target.closest('[data-time]'); if (!b || b.disabled) return; state.time = b.dataset.time; $('#errTime').textContent = ''; renderDurs(); renderSummary(); });
$('#gMinus').addEventListener('click', () => { state.guests = Math.max(1, state.guests - 1); renderGuests(); renderSummary(); });
$('#gPlus').addEventListener('click', () => { state.guests = Math.min(byId(state.yacht).guests, state.guests + 1); renderGuests(); renderSummary(); });
$('#bkRoute').addEventListener('change', e => selectRoute(e.target.value, { quiet: true }));
$('#bkExtras').addEventListener('click', e => {
  const tg = e.target.closest('[data-xt]');
  if (tg) { const id = tg.dataset.xt; state.extras[id] = state.extras[id] ? 0 : 1; tg.setAttribute('aria-checked', String(!!state.extras[id])); renderSummary(); return; }
  const st = e.target.closest('[data-xs] button');
  if (st) { const id = st.closest('[data-xs]').dataset.xs; state.extras[id] = clamp((state.extras[id] || 0) + +st.dataset.d, 0, maxHours()); renderBkExtras(); renderSummary(); const nb = $(`[data-xs="${id}"] [data-d="${st.dataset.d}"]`); if (nb && !nb.disabled) nb.focus(); }
});

/* проверка и отправка */
const F = { name: $('#cName'), phone: $('#cPhone'), email: $('#cEmail'), wish: $('#cWish') };
function validate() {
  const errs = [];
  /* ключ ошибки хранится в data-k — при смене языка текст переводится заново */
  const set = (el, errEl, key, focusEl) => { el && el.setAttribute('aria-invalid', String(!!key)); const e = $(errEl); e.dataset.k = key || ''; e.textContent = key ? t(key) : ''; if (key) errs.push(focusEl || el || e); };
  set(null, '#errDate', state.date && dateOk(state.yacht, state.date) ? '' : 'e.date', $('#calGrid .day:not([disabled])') || $('#calNext'));
  set(null, '#errTime', state.time ? '' : 'e.time', $('#slots .chip:not([disabled])') || $('#durs .dur'));
  set(F.name, '#eName', F.name.value.trim().length >= 2 ? '' : 'e.name');
  const ph = F.phone.value.trim();
  set(F.phone, '#ePhone', /^[+\d\s().-]+$/.test(ph) && ph.replace(/\D/g, '').length >= 9 ? '' : 'e.phone');
  set(F.email, '#eEmail', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(F.email.value.trim()) ? '' : 'e.email');
  return errs;
}
Object.entries({ name: '#eName', phone: '#ePhone', email: '#eEmail' }).forEach(([k, e]) => F[k].addEventListener('input', () => { if (F[k].getAttribute('aria-invalid') === 'true') { F[k].setAttribute('aria-invalid', 'false'); $(e).textContent = ''; $(e).dataset.k = ''; } }));
$('#bk').addEventListener('submit', e => {
  e.preventDefault();
  const errs = validate();
  if (errs.length) {
    toast(t('e.form'));
    const el = errs[0], box = el.closest('.step') || el;
    box.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => el.focus({ preventScroll: true }), RM ? 0 : 500);
    return;
  }
  const req = {
    ref: 'SAL-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
    yacht: state.yacht, date: state.date, dur: state.dur, time: state.time, guests: state.guests, route: state.route,
    extras: { ...state.extras }, name: F.name.value.trim(), phone: F.phone.value.trim(), email: F.email.value.trim(), wish: F.wish.value.trim(), at: Date.now()
  };
  /* в браузере храним только саму заявку — без имени, телефона и e-mail */
  store.set('salitre.last', { ref: req.ref, yacht: req.yacht, date: req.date, dur: req.dur, time: req.time, guests: req.guests, route: req.route, extras: req.extras, at: req.at });
  openPass(req);
  renderLast();
});

/* ===================== Посадочный талон ===================== */
let lastReq = null;
function waText(req) {
  const y = byId(req.yacht), q = quote(req), r = ROUTES.find(x => x.id === req.route);
  const ex = q.extras.map(e => exLabel(e, req.guests)).join('; ') || t('none');
  return [
    t('wa.head', req.ref),
    `${t('wa.yacht')}: ${y.name} (${L(y.model)})`,
    `${t('wa.date')}: ${whenTxt(req)}`,
    `${t('wa.time')}: ${req.time}`,
    `${t('wa.dur')}: ${t('dl.' + req.dur)}`,
    `${t('wa.guests')}: ${req.guests}`,
    `${t('wa.route')}: ${r ? L(r) : t('bk.routeAny')}`,
    `${t('wa.extras')}: ${ex}`,
    `${t('wa.total')}: ${money(q.total)}${q.apa ? ` (${t('wa.apa')} ${money(q.apa)})` : ''}`,
    req.name ? `${t('wa.name')}: ${req.name}` : '',
    req.phone ? `${t('wa.phone')}: ${req.phone} · ${req.email}` : '',
    req.wish ? `${t('wa.wish')}: ${req.wish}` : ''
  ].filter(Boolean).join('\n');
}
function openPass(req) {
  if (!req || !byId(req.yacht) || !DUR(req.dur)) return;
  if ($('#pass').hidden) passReturn = document.activeElement;
  lastReq = req;
  const y = byId(req.yacht), q = quote(req), r = ROUTES.find(x => x.id === req.route);
  const ex = q.extras.map(e => exLabel(e, req.guests)).join(', ') || t('none');
  $('#ticket').innerHTML = `<div class="tk-main">
      <div class="tk-head"><div><b>SALITRE</b><small id="passTitle">${t('pass.title')}</small></div><div class="ref">${t('pass.ref')}<b>${esc(req.ref)}</b></div></div>
      <div class="tk-route"><div><small>${t('pass.from')}</small><b>P. Banús</b></div><svg viewBox="0 0 64 24" aria-hidden="true"><path d="M2 16c6-6 12 6 18 0s12 6 18 0 12 6 18 0" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M54 6l8 6-8 6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><div><small>${t('pass.to')}</small><b>${esc(r ? L(r) : t('bk.routeAny'))}</b></div></div>
      <dl class="tk-grid">
        <div class="w2"><dt>${t('pass.guest')}</dt><dd>${esc(req.name || '—')}</dd></div>
        <div><dt>${t('pass.yacht')}</dt><dd>${esc(y.name)}</dd></div>
        <div><dt>${t('sum.guests')}</dt><dd>${esc(req.guests)}</dd></div>
        <div class="w2"><dt>${t('sum.date')}</dt><dd>${esc(whenTxt(req))}</dd></div>
        <div><dt>${t('pass.board')}</dt><dd>${esc(req.time)}</dd></div>
        <div><dt>${t('sum.dur')}</dt><dd>${t('d.' + req.dur)}</dd></div>
        <div class="w4"><dt>${t('pass.extras')}</dt><dd>${esc(ex)}</dd></div>
      </dl>
      <div class="tk-foot"><div class="tot"><small>${t('pass.pay')}</small><b>${money(q.total)}</b></div><p>${t('pass.foot')}</p></div>
    </div>
    <div class="tk-stub"><dl><div><dt>${t('pass.ref')}</dt><dd>${esc(req.ref)}</dd></div><div><dt>${t('pass.yacht')}</dt><dd>${esc(y.name)}</dd></div><div><dt>${t('pass.berth')}</dt><dd>Muelle Ribera</dd></div><div><dt>${t('pass.board')}</dt><dd>${req.date ? esc(fmtShort(req.date)) : ''} · ${esc(req.time)}</dd></div></dl><div class="bars" aria-hidden="true"></div></div>
    <div class="stamp" aria-hidden="true">${t('pass.stamp')}</div>`;
  $('#waBtn').href = `https://wa.me/${SITE.wa}?text=${encodeURIComponent(waText(req))}`;
  $('#toast').classList.remove('on');
  $('#pass').hidden = false; setLock('pass', true);
  $('#pass').scrollTop = 0;
  $('#passBox').focus({ preventScroll: true });
}
let passReturn = null;
function closePass() {
  $('#pass').hidden = true; setLock('pass', false);
  const r = passReturn && document.contains(passReturn) ? passReturn : $('#bkSubmit'); passReturn = null;
  r.focus({ preventScroll: true });
}
$('#pass').addEventListener('click', e => { if (e.target.closest('[data-pclose]')) closePass(); });
$('#copyBtn').addEventListener('click', () => { if (lastReq) copyText(waText(lastReq)).then(ok => { if (ok) toast(t('pass.copied')); }); });
function copyText(s) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).then(() => true, () => legacyCopy(s));
  return Promise.resolve(legacyCopy(s));
}
function legacyCopy(s) {
  const ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove(); return ok;
}
function renderLast() {
  const r = validLast();
  $('#lastReq').hidden = !r;
  if (r) $('#lastTxt').textContent = t('bk.last', r.ref, byId(r.yacht).name, whenTxt(r).replace(/\.$/, ''));
}
function validLast() {
  const r = store.get('salitre.last', null);
  if (!r || typeof r !== 'object' || !/^SAL-[A-Z0-9]{2,6}$/.test(r.ref) || !byId(r.yacht) || !DUR(r.dur)) return null;
  return { ref: r.ref, yacht: r.yacht, dur: r.dur, date: /^\d{4}-\d\d-\d\d$/.test(r.date) ? r.date : null, time: /^\d\d:\d\d$/.test(r.time) ? r.time : '',
    guests: clamp(+r.guests || 1, 1, byId(r.yacht).guests), route: ROUTES.some(x => x.id === r.route) ? r.route : '',
    extras: Object.fromEntries(EXTRAS.map(x => [x.id, clamp(+(r.extras || {})[x.id] || 0, 0, 56)])), name: '', phone: '', email: '', wish: '' };
}
$('#lastOpen').addEventListener('click', () => { const r = validLast(); if (r) openPass(r); });

/* ===================== Отзывы, вопросы, строка ===================== */
function renderReviews() {
  unobserve($$('#revs .rev'));
  $('#revs').innerHTML = REVIEWS.map((r, i) => `<figure class="rev rv" style="--d:${i * .07}s"><span class="q" aria-hidden="true">“</span><blockquote>${esc(L(r))}</blockquote><figcaption><span><b>${esc(r.name)}</b>${esc(L(r.from))}</span><span style="text-align:right"><span class="stars" aria-label="${r.stars}/5">★★★★★</span><br><span class="y">${esc(r.yacht)}</span></span></figcaption></figure>`).join('');
  reveal($$('#revs .rev'));
}
function renderFaq() {
  const open = $$('#faqList details[open]').map(d => d.dataset.k);
  $('#faqList').innerHTML = FAQ.map((f, i) => `<details data-k="${i}"${open.includes(String(i)) ? ' open' : ''}><summary>${esc(L(f.q))}</summary><div class="a">${esc(L(f.a))}</div></details>`).join('');
}
function renderMarquee() {
  const items = ['Puerto Banús', 'Marbella', 'Estepona', ...T[lang].mq.slice(0, 1), 'Cabopino', 'Sotogrande', ...T[lang].mq.slice(1, 2), 'Gibraltar', ...T[lang].mq.slice(2)];
  const one = items.map(x => `<span>${esc(x)}</span>`).join('');
  $('#marquee').innerHTML = one + one;
}
function renderSunTimes() {
  const ss = sunsetOf(null);
  const tt = [addMin(ss, -50), ss, addMin(ss, 95)];
  $$('#sunSteps .sun-step .t').forEach((el, i) => { el.textContent = tt[i]; });
}

/* ===================== Язык ===================== */
function renderAll() {
  applyStatic(); renderSearch(); renderFilters(); renderFleet(); renderMap(); renderRoutes(); renderExtras(); renderBooking(); renderReviews(); renderFaq(); renderMarquee(); renderSunTimes(); renderLast();
  $$('.err[data-k]').forEach(e => { e.textContent = e.dataset.k ? t(e.dataset.k) : ''; });
  if (!ym.hidden && ymId) fillModal(byId(ymId));
  if (!$('#pass').hidden && lastReq) openPass(lastReq);
  reveal($$('.chap'));
}
function setLang(l) {
  if (!LANGS.includes(l) || l === lang) return;
  lang = l; store.set('salitre.lang', l);
  renderAll();
  try { if (window.__scene && window.__scene.setLang) window.__scene.setLang(l); } catch (e) { /* сцена необязательна */ }
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

/* ===================== Появление, прокрутка, меню ===================== */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
function unobserve(els) { if (io) els.forEach(el => io.unobserve(el)); }
function reveal(els) { els.forEach(el => { if (!el || el.classList.contains('in')) return; if (io && !RM) io.observe(el); else el.classList.add('in'); }); }

function toggleMenu(on) {
  if (html.classList.contains('menu-open') === on) return;
  html.classList.toggle('menu-open', on);
  $('#burger').setAttribute('aria-expanded', String(on));
  $('#menu').setAttribute('aria-hidden', String(!on));
  setLock('menu', on);
  if (on) { const f = $('#menu a'); f && f.focus({ preventScroll: true }); } else $('#burger').focus({ preventScroll: true });
}

/* блокировка прокрутки фона (iOS < 16 игнорирует overflow:hidden — фиксируем body) и пауза сцены */
const locks = new Set();
let lockY = 0;
function setLock(reason, on) {
  const was = locks.size > 0;
  if (on) locks.add(reason); else locks.delete(reason);
  const now = locks.size > 0;
  if (was === now) return;
  const b = document.body;
  if (now) {
    lockY = scrollY;
    Object.assign(b.style, { position: 'fixed', top: -lockY + 'px', left: '0', right: '0', width: '100%' });
    html.classList.add('lock');
  } else {
    Object.assign(b.style, { position: '', top: '', left: '', right: '', width: '' });
    html.classList.remove('lock');
    window.scrollTo({ top: lockY, behavior: 'instant' });
  }
  try { window.__scene?.setPaused?.(now); } catch (e) { /* сцена необязательна */ }
}
$('#burger').addEventListener('click', () => toggleMenu(!html.classList.contains('menu-open')));

let sweeping = false;
function go(target, plain = false) {
  if (!target) return;
  if (RM || plain || sweeping) { target.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); return; }
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function sweepTo(target) {
  if (RM || sweeping) { target.scrollIntoView({ behavior: 'auto', block: 'start' }); return; }
  sweeping = true;
  const sw = $('#sweep'); sw.classList.remove('go'); void sw.offsetWidth; sw.classList.add('go');
  setTimeout(() => { target.scrollIntoView({ behavior: 'instant', block: 'start' }); onScroll(); }, 520);
  setTimeout(() => { sw.classList.remove('go'); sweeping = false; }, 1080);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href').slice(1); if (!id || id.startsWith('yacht/')) return;
  const target = document.getElementById(id); if (!target) return;
  e.preventDefault();
  const fromMenu = !!a.closest('.menu');
  if (fromMenu) toggleMenu(false);
  if (a.closest('.nav, .menu, .top')) sweepTo(target); else go(target);
});

/* «магнитные» кнопки и заливка от точки курсора — только мышь */
if (FINE && !RM) {
  document.addEventListener('pointermove', e => {
    const b = e.target.closest && e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--fx', ((e.clientX - r.left) / r.width * 100) + '%'); b.style.setProperty('--fy', ((e.clientY - r.top) / r.height * 100) + '%');
    if (b.classList.contains('mag')) b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`;
  });
  document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.btn.mag'); if (b && !b.contains(e.relatedTarget)) b.style.translate = ''; });
}

/* прокрутка: линия прогресса, шапка, параллакс, карта, закат — сначала все чтения, потом все записи */
const topEl = $('#top'), heroIn = $('#heroIn'), sunset = $('#sunset'), mapEl = $('#map');
const navLinks = $$('.nav a');
const chapNos = $$('.chap .no');
const sunStepsEls = $$('#sunSteps .sun-step'), sunDots = $$('.sun-dots i');
const navSecs = ['fleet', 'routes', 'sunset', 'booking', 'faq'].map(id => document.getElementById(id));
let mapRts = [];
let ticking = false, sunStep = -1, lastSp = '', lastNav = null;
function onScroll() {
  ticking = false;
  /* чтения */
  const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh, wide = innerWidth > 640;
  const noRects = !RM && wide ? chapNos.map(n => n.getBoundingClientRect()) : null;
  const mr = mapEl.getBoundingClientRect(), sr = sunset.getBoundingClientRect();
  const secTops = navSecs.map(el => el ? el.getBoundingClientRect().top : Infinity);
  /* расчёты */
  const sp = max > 0 ? (y / max).toFixed(4) : '0';
  const mp = RM ? 1 : clamp((vh - mr.top) / (vh * .55 + mr.height * .4), 0, 1);
  const ssp = clamp(-sr.top / Math.max(1, sr.height - vh), 0, 1);
  const st = ssp < .34 ? 0 : ssp < .67 ? 1 : 2;
  let cur = ''; secTops.forEach((tp, i) => { if (tp < vh * .4) cur = navSecs[i].id; });
  /* записи */
  if (sp !== lastSp) { lastSp = sp; html.style.setProperty('--sp', sp); }
  topEl.classList.toggle('solid', y > 40);
  if (!RM) {
    if (y < vh * 1.2) { heroIn.style.transform = `translate3d(0,${(y * .22).toFixed(1)}px,0)`; heroIn.style.opacity = String(clamp(1 - y / (vh * .75), 0, 1)); }
    if (noRects) chapNos.forEach((n, i) => { const r = noRects[i]; if (r.bottom > -100 && r.top < vh + 100) n.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * -.12).toFixed(1)}px,0)`; });
  }
  mapRts.forEach((p, i) => p.style.setProperty('--draw', clamp(mp * 1.6 - i * .12, 0, 1).toFixed(3)));
  sunset.style.setProperty('--p', ssp.toFixed(4));
  if (st !== sunStep) {
    sunStep = st; sunset.dataset.step = st;
    sunStepsEls.forEach((s, i) => { s.classList.toggle('on', i === st); s.classList.toggle('off', i < st); s.setAttribute('aria-hidden', String(i !== st)); });
    sunDots.forEach((d, i) => d.classList.toggle('on', i <= st));
  }
  if (window.__salitreApp) window.__salitreApp.sunset = ssp;
  if (cur !== lastNav) { lastNav = cur; navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur)); }
}
const reqScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
addEventListener('scroll', reqScroll, { passive: true });
addEventListener('resize', reqScroll);

/* нижняя панель с итогом на телефоне — пока виден раздел бронирования, но не итог */
if ('IntersectionObserver' in window) {
  let inBk = false, inSum = false;
  const upd = () => { const on = inBk && !inSum; $('#mbar').classList.toggle('on', on); $('#mbar').setAttribute('aria-hidden', String(!on)); $('#mbarBtn').tabIndex = on ? 0 : -1; };
  new IntersectionObserver(es => es.forEach(e => { if (e.target.id === 'bk') inBk = e.isIntersecting; else inSum = e.isIntersecting; upd(); }), { threshold: 0 }).observe($('#bk'));
  new IntersectionObserver(es => es.forEach(e => { inSum = e.isIntersecting; upd(); }), { threshold: .15 }).observe($('#sum'));
}

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600);
}

/* ===================== Старт ===================== */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
renderAll();
reveal($$('.rv, .clip, .wave, #fin'));
onScroll();
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('shown')));
{ const m = location.hash.match(/^#yacht\/([\w-]+)/); if (m && byId(m[1])) openYacht(m[1], { push: false }); }

window.__salitreApp = { openYacht, closeYacht, state, quote, setLang, selectRoute, selectYacht, setDur, waText, get lang() { return lang; } };

/* живая вода и 3D-океан (scene.js, агент-моушн) */
if (html.classList.contains('gl') && !html.classList.contains('rm')) {
  import('./scene.js?v=9').then(m => { window.__scene = m.start({ hero: document.getElementById('hero-water'), ocean: document.getElementById('ocean'), lang }); }).catch(e => console.warn('scene', e));
}
