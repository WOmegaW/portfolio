# SALITRE — аренда яхт (`yachts/`)

Читать перед любой работой в папке `yachts/`. План и журнал — `plans/yachts.md`.

- Вымышленная компания аренды яхт из Пуэрто-Бануса. Стиль «кино»: ночное море `#06141F`, морская волна `#0E3A4A`, песок-золото `#D9B77E`; Prata + Onest; главы I–VII, зерно, «Fin.».
- `data.js` — флот (6 яхт, цены 2 ч / 4 ч / 8 ч / неделя, занятые дни относительно сегодня), допы, маршруты и точки карты, отзывы, вопросы, время заката по месяцам. Всё RU/ES/EN.
- `app.js` — интерфейс и тексты RU/ES/EN (`salitre.lang`), фильтры флота, окно яхты (`#yacht/<id>`, «назад» закрывает, FLIP-полёт фото), маршруты на SVG-карте, бронирование (календарь, длительность, время, гости, допы, цена + IVA 21 %, для недели APA 30 %, залог), посадочный талон, WhatsApp, последняя заявка в `salitre.last` (без личных данных). Тест-хук `window.__salitreApp`.
- `scene.js` — WebGL (three.js r170 из `vendor/`, importmap `three`): `start({hero, ocean, lang})` → `{destroy, setQuality, setPaused}`.
  - `#hero-water`: живая вода поверх фото `img/hero*.webp` (яхта и тендер замаскированы, не искажаются, чуть качаются), блики, V-след от курсора/пальца. Класс `live` прячет фото.
  - `#ocean` в `#sunset` (250vh, липкий слой): 3D-океан, время суток от прокрутки — день → закат → ночь со звёздами, яхта на горизонте.
  - Без WebGL2 / prefers-reduced-motion — фото и CSS-переливы. `window.__salitre` — состояние для тестов.
- Нельзя `overflow-x:hidden` на html/body — ломает липкий закат; только `clip`.
- Версии: `app.js?v=`, `data.js?v=` в index.html и `scene.js?v=` внутри app.js — поднимать при каждом изменении.
- Проверка: из корня `python3 -m http.server 8944 &`, Playwright с `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist` (1–3 кадра/с — ждать дольше), 1440×900 и iPhone 13; также без WebGL и с reduced-motion.
- Фото Unsplash (ID): hero 1528154291023-a6525fabe5b4, aurora 1567899378494-47b22a2ae96a, noir 1569263979104-865ab7cd8d13, marina 1562281302-809108fd533c, brisa 1605281317010-fe5ffe798166, vela 1540946485063-a40da27545f8, rayo 1593351415075-3bac9f45c877, coast 1499678329028-101435549a4e, night 1534447677768-be436bb09401, sunset 1473116763249-2faaef81ccda, beach 1500514966906-fe245eea9344, lagoon 1551918120-9739cb430c6d. unsplash.com из контейнера закрыт защитой от ботов — качать с `images.unsplash.com/photo-<ID>?w=2400`.
