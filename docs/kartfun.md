# Kart&Fun (`kartfun/`) — концепт редизайна kartfun.es

Концепт, НЕ официальный сайт: noindex, футер-плашка ES/EN/RU + ссылка на kartfun.es. Не в корневом `index.html`, не публиковать без решения владельца. Ветка работы: `claude/inspiring-keller-01p93o`.

## Что где
- `index.html` — разметка + весь CSS. Секции: hero, marquee, stats, circuitos, tarifas, calc, karts, eventos, escuela, ranking (демо), media, blog, faq, reserva, contacto, footer.
- `data.js` — `window.KF`: весь контент ES/EN/RU (`L(es,en,ru)`), цены, FAQ, блог, UI-строки (`KF.ui`). Тексты взяты с kartfun.es (2026-12-03).
- `app.js` — i18n (ES по умолчанию, localStorage `kf-lang`), рендер, калькулятор, форма (демо, ничего не отправляет), герой.
- Герой: WebGL (three r160 в `vendor/`, лицензия `vendor/three.LICENSE.txt`); запасной canvas 2D при отсутствии WebGL, слабом устройстве, `prefers-reduced-motion` или `?lite=1`.
- `fonts/` — Onest + Unbounded (woff2, latin/cyrillic), `img/` — Unsplash WebP 800/1600 (заглушки-настроение, не карты: заменить).
- Видео YouTube, тур tourmkr.com и карты Google грузятся только по клику.

## Нюансы контента
- Ответ FAQ «¿Quién puede correr?» на оригинале сломан (дубль фразы про дождь) — собран из страницы тарифов.
- Оба тура (Málaga/Estepona) на оригинале ведут на один URL.
- Расхождения оригинала сохранены: min. группа 6 (бронь) vs 10; детская трасса с 6 лет vs карт с 5.
- Таблица лидеров — вымышленные данные, помечена «DEMO».

## Проверка
`cd kartfun && python3 -m http.server 8765`, Playwright (chromium, флаги `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`): 1440×900 и iPhone 13, нет горизонтальной прокрутки и ошибок консоли; пройти языки, переключатель трасс, вкладки, калькулятор, форму, FAQ, блог-модалку, видео/тур/карты, меню.
При правке `app.js`/`data.js` поднять `?v=` в `index.html`.
