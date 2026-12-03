# Kart&Fun (`kartfun/`) — концепт редизайна kartfun.es

Концепт, НЕ официальный сайт: noindex, футер-плашка ES/EN/RU + ссылка на kartfun.es. Не в корневом `index.html`, не публиковать без решения владельца. Ветка работы: `claude/inspiring-keller-01p93o`.

## Что где
- `index.html` — разметка + весь CSS. Секции: hero, marquee, stats, circuitos, tarifas, calc, karts, eventos, escuela, ranking (демо), media, blog, faq, reserva, contacto, footer.
- `data.js` — `window.KF`: весь контент ES/EN/RU (`L(es,en,ru)`), цены, FAQ, блог, UI-строки (`KF.ui`). Тексты взяты с kartfun.es (2026-12-03).
- `app.js` — i18n (ES по умолчанию, localStorage `kf-lang`), рендер, калькулятор, форма (демо, ничего не отправляет), герой.
- Герой (v6): 5 наклонных (-9°) колонок-«лент кадров» (`KF.ph.heroCols`), бегущих вверх/вниз (CSS), часть плиток кроссфейдит 2 фото. Плитка ≤ ~540 px при исходниках 800–1024 px, т.е. фото не растягиваются (контроль: rendered width ≤ native × ~1.1). Фото-полосы `data-band` — бесконечные ленты карточек 3:2 (`KF.ph.band`, 6 фото, дрейф + сдвиг от скорости прокрутки, в `scrollLoop`). `k-hero` — 2 фото рядом. Полосу школы убрали (повтор). three.js и `vendor/` удалены.
- Фото: 23 кадра картинга (Creative Commons / PD через Openverse, источники Flickr), `img/kartNN-800|1600.webp` (NN = индекс в Openverse; исходники ~1024 px, «1600» = оригинал без апскейла). Более крупных (≥1600 px) кадров добавить не удалось: Openverse и upload.wikimedia.org отвечали 429 (кандидаты на потом: Daikeien kart race track, CC0; Go-Kart Race Track geograph 2079107; Go Karting Jalandhar Cantt). Раскладка по секциям — `KF.ph` в `data.js` (герой, 4 фото-полосы `data-band` с параллаксом, трассы, карточки карт/событий/блога, школа, галерея). Авторы, лицензии и ссылки — `KF.photos` (рендерятся в футере «Créditos de fotos»; `alt` на ES/EN/RU). Новое фото: добавить файлы, запись в `KF.photos`, слот в `KF.ph`.
- Фото не показывают реальные трассы Kart&Fun; в футере-плашке это указано.
- `fonts/` — Onest + Unbounded (woff2, latin/cyrillic).
- Видео YouTube: артефакт Claude не грузит чужие iframe (CSP) → карточка = локальный постер `img/yt/<ID>-640.webp` и `<ID>.webp` (1280) + кнопка Play + подпись «Se abre en YouTube»; клик = обычная ссылка `https://www.youtube.com/watch?v=ID` в новой вкладке (`vthumb()` в `app.js`). Постеры взяты с `img.youtube.com/vi/<ID>/maxresdefault.jpg` (у `9buCnnrFbow` только hqdefault 4:3, обрезан до 16:9). Новое видео: скачать постер, сконвертировать в 2 WebP.
- Туры 360° (Málaga/Estepona): iframe tourmkr не работает в артефакте → две карточки (`#tourCards`): фото + вращающееся кольцо «360°», кнопка «Abrir tour virtual» = `<a target=_blank>` на `KF.collab.tourUrl`, подпись «Se abre en una pestaña nueva». Превью тура достать не вышло: og:image лежит на `img.gothru.org`, хост не разрешён; взяты свои фото (`KF.ph.tour`).
- Карты Google грузятся по клику (iframe, в артефакте может не работать).
- Курсор-карт (`initCursor()` в `app.js`, стили в конце CSS): только `(pointer:fine) and (hover:hover)` и без reduced-motion; `html.kcur` (cursor:none) ставится при первом движении мыши; inputs/textarea/select — текстовый курсор; один rAF, canvas-след шин (2 линии, ~1.3 с, смещение по нормали ±7 px), dpr ≤ 2.

## Нюансы контента
- Ответ FAQ «¿Quién puede correr?» на оригинале сломан (дубль фразы про дождь) — собран из страницы тарифов.
- Оба тура (Málaga/Estepona) на оригинале ведут на один URL.
- Расхождения оригинала сохранены: min. группа 6 (бронь) vs 10; детская трасса с 6 лет vs карт с 5.
- Таблица лидеров — вымышленные данные, помечена «DEMO».

## Проверка
`cd kartfun && python3 -m http.server 8765`, Playwright (chromium): 1440×900 и iPhone 13, нет горизонтальной прокрутки и ошибок консоли; пройти языки, переключатель трасс, вкладки, калькулятор, форму, FAQ, блог-модалку, ссылки видео и туров (target=_blank, без iframe), карты, курсор-карт (mouse.move по дуге), меню.
При правке `app.js`/`data.js` поднять `?v=` в `index.html`.
