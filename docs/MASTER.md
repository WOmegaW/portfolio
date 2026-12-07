# Мастер-гайд (читать первым в новой сессии)

Коротко: что это, как работать, куда смотреть. Детали — в `CLAUDE.md` (правила) и `docs/<проект>.md`.

## 1. Что это
Портфолио демо-сайтов вымышленных компаний. GitHub Pages: https://womegaw.github.io/portfolio/ . Без сборщиков. Репозиторий публичный — секретов нет. Владелец: пишет по-русски, не программист, iPhone → инструкции «куда нажать», ответы короткие.

## 2. Старт сессии
1. `CLAUDE.md` → таблица руководств → прочитать ТОЛЬКО файл своего проекта.
2. `docs/handoff.md` — что делали другие чаты и что осталось.
3. Есть `plans/<имя>.md` — открыть, продолжить с первого `[ ]`.
4. TokenEconomizer: проверить `/tokeneconomizer:status`.

## 3. Карта проектов
| Папка | Что | Руководство |
|---|---|---|
| `villas/`, `oferta.html` | каталог вилл + КП | `docs/villas.md` |
| `nails/` | Nácar, маникюр | `docs/nails.md` |
| `air/` | AIR//GAP, данные звуком | `docs/air.md` |
| `wiray/` | WI·RAY, радар Wi-Fi | `docs/wiray.md` |
| `factura/` | счета автономо | `docs/factura.md` |
| `alba/` | парфюмерия, 3D | `docs/alba.md` |
| `yachts/` | SALITRE, яхты | `docs/yachts.md` |
| `malagamotor/` | автосалон | `docs/malagamotor.md` |
| `watchmaker/` | Хронос | `docs/watchmaker.md` |
| `jewelry/` | NOCTIS | `docs/jewelry.md` |
| `bodega/` | Bodega Tajo Alto, винодельня, WebGL-бокал | `docs/bodega.md` |
| `rods/` | Vado Rods, удилища, кино на скролле | `docs/rods.md` |
| `sartor/` | Sartor & Vell, ателье, одежда собирается на фигуре (WebGL) | `docs/sartor.md` |
| `b-5a483a9ee2be/` BEERLOG, `k-b96005d37005/` Kart&Fun (`docs/kartfun.md`) | закрытые по ссылке (реальные чужие проекты) | не в списке, noindex, имя не менять |

## 4. Рабочий цикл
1. Новый сайт/большое изменение → `plans/<имя>.md` → показать → «да» → код. Мелочь — сразу.
2. Работу отдавать агентам (графика/WebGL — профильному, с подробной задачей). Себе: постановка, проверка, публикация.
3. Структура сайта: `index.html`, `app.js`, `data.js`, `img/`. Фото Unsplash → WebP 800/1600 локально. Шрифты с кириллицей (Prata + Onest). В футере «концепт, компания вымышлена».
4. Правка `app.js`/`data.js` → поднять `?v=` в `<script src>`.
5. Проверка Playwright: 1440×900 и iPhone 13, нет горизонтальной прокрутки и ошибок консоли, пройти все кнопки. WebGL: `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`.
6. Публикация: коммит → `git push origin HEAD:main HEAD:claude/tender-ride-vnn4p0` (обе ветки одинаковые). Владельцу: ссылка + что нажать на iPhone; кэш Pages ~10 мин.

## 5. Запреты
- Закрытые проекты не добавлять в корневой `index.html`, имя папки не менять, noindex оставить.
- Скачанный код — сначала в scratchpad, не запускать; ClamAV + ручной просмотр; ставить после «да» владельца.
- ECC-правила в `.claude/ecc-library/` не возвращать без просьбы.
- Знания TokenEconomizer в облаке не сохраняются: память — `CLAUDE.md`, `docs/`, `plans/`.

## 6. Конец сессии (handoff)
Обновить `docs/handoff.md` (ветка, что сделано, что осталось), отметить шаги плана `[x]`, новые правила — в `docs/<проект>.md`, закоммитить и запушить.
