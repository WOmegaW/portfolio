# ABYSSAL (`abyss/`) — глубоководные экспедиции

Вымышленная компания. Скролл = спуск 0→11 000 м. Бирюза `#19d3c5` + янтарь `#ffb23e`, шрифты Prata + Onest (локально, `fonts/`).

## Файлы
- `index.html` — разметка и стили (6 секций: 0 / 200 / 1000 / 4000 / 6000 / 11000 м, шкала глубины слева).
- `app.js` — плавный скролл (lerp), анимации, счётчики, горизонтальная лента, форма, переводы RU/ES/EN.
- `data.js` — экспедиции, характеристики, цены.
- `gl.js` — чистый WebGL, `window.AbyssGL`: `init({water,deep})` (false → CSS-запас), `setScroll(0..1)`, `setPointer(x,y,down)`, `resize/pause/resume/setReducedMotion/destroy`. Вода-фон (canvas `gl-water`) и существа (canvas `gl-deep`, секция 1000 м).
- `img/` (WebP 800/1600), `fonts/`. Превью для корня: `assets/abyss.webp`.

## Правила
- Менять `app.js`/`data.js`/`gl.js` → поднять `?v=` в `index.html`.
- Проверка: Playwright с `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist --no-sandbox`, 1440×900 и iPhone 13.
- Не проверено на настоящем iPhone: FPS, касания, Safari-маски. Фото медуз/батискафа в Unsplash не нашлись: батискаф — SVG, медузы — WebGL.
