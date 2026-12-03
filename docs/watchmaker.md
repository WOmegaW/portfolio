# watchmaker/ — «Хронос», мастерская часовщика (концепт)

- `index.html` — разметка, стили, подключение интро; `app.js` — логика, EN-словарь; `data.js` — услуги, каталог; `intro.js` — WebGL-пролёт через шестерни (`startIntro({container,onDone,reduced})`, возвращает `{skip()}`); `vendor/` — three.js r170 (MIT); `fonts/` — Prata + Onest.
- Интро один раз за сессию (sessionStorage); `?nointro` отключает. Fallback: 2D-версия или сразу сайт.
- Цвета: #0e0e10, #c9a24b, #efe6d2. Фото — стоковые часы Unsplash (на циферблатах видны реальные бренды — при желании заменить).
- Проверка: Playwright с `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`, 1440×900 и iPhone 13, `?nointro` и без.
- Реальный fps интро на iPhone не измерен.
