# BEERLOG (`beerlog/`) — спорт-бар в Малаге

Вымышленный концепт по презентации владельца (фото — его AI-рендеры). Финансы/бюджет из презентации на сайт НЕ кладём (репозиторий публичный).

## Стиль
Фон `#121010`/`#1B1613`, янтарь `#E39A3B`, крем `#F3EADF`, карточки `#1E1815`, рамки `#3A2E26`; фиолетовый неон только в VIP. Oswald (капс) + Inter, woff2 локально в `fonts/`.

## Файлы
- `index.html` — разметка и стили, 9 секций: hero, matchday (табло), бар (кружка, меню), VIP, кухня, план зала, афиша, бронь, футер.
- `app.js` — плавный скролл, анимации, табло, кружка, план зала, лента, форма/билет, переводы RU/ES/EN.
- `data.js` — меню, блюда, афиша (даты считаются от сегодняшнего дня), зоны.
- `gl.js` — WebGL `window.BeerGL`: `init({embers,smoke})` (false → класс `no-gl`, CSS-запас), `setScroll`, `setPointer`, `setIntensity`, `resize/pause/resume/setReducedMotion/destroy`.
- `img/` WebP 800/1600, превью для корня `assets/beerlog.webp`.

## Правила
- Менять `app.js`/`data.js`/`gl.js` → поднять `?v=` в `index.html`.
- Проверка: Playwright (`--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist --no-sandbox`), 1440×900 и iPhone 13.
- Не проверено на живом iPhone: FPS, касания.
