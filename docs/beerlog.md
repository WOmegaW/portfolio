# BEERLOG (`beerlog/`) — спорт-бар в Малаге

Вымышленный концепт по презентации владельца (фото — его AI-рендеры). Финансы/бюджет из презентации на сайт НЕ кладём (репозиторий публичный).

## Стиль
Фон `#121010`/`#1B1613`, янтарь `#E39A3B`, крем `#F3EADF`, карточки `#1E1815`, рамки `#3A2E26`; фиолетовый неон только в VIP. Oswald (капс) + Inter, woff2 локально в `fonts/`.

## Файлы
- `index.html` — разметка и стили, 9 секций: hero, matchday (табло), бар (кружка, меню), VIP, кухня, план зала, афиша, бронь, футер.
- `app.js` — плавный скролл, анимации, табло, кружка, план зала, лента, форма/билет, переводы RU/ES/EN.
- `data.js` — меню, блюда, афиша (даты считаются от сегодняшнего дня), зоны.
- `gl.js` — WebGL `window.BeerGL`: `init({embers,smoke})` (false → класс `no-gl`, CSS-запас), `setScroll`, `setPointer`, `setIntensity`, `resize/pause/resume/setReducedMotion/destroy`, `setTrail(bool)` — «пивной след» за мышью/пальцем (свой canvas z-index 60, под шапкой, pointer-events:none; сам слушает pointer/touch; выключается при reduced-motion; `init({trail:false})` — без следа).
- `intro.js` — заставка при открытии (~3.2 с): бочка → кран → пиво заливает экран, пена «расходится шторами», золотые брызги; hero-анимации (`ready`, счётчики) в `app.js` ждут промис `BeerIntro.revealed`. Разметка и CSS — в начале `<body>`/`<style>` `index.html` (`#intro`), CSS-страховка скрывает её через 7 с, если JS не загрузился.
- Интро: `?intro=0` — выключено (для тестов), `?intro=1` — принудительно полное; иначе один раз за сессию (`sessionStorage bl-intro`), повтор и reduced-motion — короткое затухание 0.6 с. «Пропустить» / тап / Esc / Enter — сразу. Кадры для тестов: `window.__introT = секунды` до загрузки замораживает кадр (`__introRender(t)`). Прокрутка блокируется только событиями wheel/touchmove/клавиши (без overflow:hidden).
- `img/` WebP 800/1600, превью для корня `assets/beerlog.webp`.

## Правила
- Менять `app.js`/`data.js`/`gl.js` → поднять `?v=` в `index.html`.
- Проверка: Playwright (`--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist --no-sandbox`), 1440×900 и iPhone 13.
- Не проверено на живом iPhone: FPS, касания.
