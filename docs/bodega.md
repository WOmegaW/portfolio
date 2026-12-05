# Bodega Tajo Alto (`bodega/`)

Вымышленная винодельня, Ронда. План: `plans/bodega.md`.

## Файлы
- `index.html` — разметка, стили, SEO, JSON-LD (вымышленные данные).
- `app.js?v=1` — тексты ES/RU/EN, WebGL-бокал (Three.js, шейдер вина), сцены GSAP, Lenis, форма-заглушка.
- `data.js?v=1` — вина, месяцы урожая, слои почвы, авторы фото.
- `vendor/` — three.min.js r152 (закреплён; даёт console.warn про устаревший build — не ошибка), gsap, ScrollTrigger, lenis. `fonts/` — Spectral + Onest. `img/` — 19 фото, `CREDITS.txt`.

## Правила
- Палитра: костяной #efe6d6, тушь #1b1410, тинто #5b1626, глина #b5572f. Без золота.
- Правка app.js/data.js → поднять `?v=`.
- Без WebGL: фолбэк-фото (проверка `?nogl`). prefers-reduced-motion: без pin/Lenis/курсора.
- Проверка: Playwright с `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`; в консоли допустимы предупреждения swiftshader/three.
- Хвосты: проверить на реальном iPhone; формат даты в форме зависит от браузера.
