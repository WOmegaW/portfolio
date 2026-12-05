# Handoff по всем чатам (ветки `claude/*`)

Состояние на 2026-12-04. Один чат = одна ветка. Общий порядок — в `docs/MASTER.md`.
Публикуется ветка `claude/tender-ride-vnn4p0` = `main`. Все ветки со «0 впереди main» уже влиты — работы в них не осталось.

## Чаты с несохранённой в main работой
| Ветка | Что там | Что делать |
|---|---|---|
| `inspiring-keller-01p93o` | Kart&Fun — ПЕРЕНЕСЕНО в `k-b96005d37005/` (см. ниже) | Ничего. |
| `ecstatic-heisenberg-4dbw7c` | Старая линия AIR//GAP + WI·RAY (без общей истории с main) | Содержимое уже в main (`air/`, `wiray/`, `docs/air.md`, `docs/wiray.md`). Ничего не переносить. |
| `zen-hamilton-u4wxx3` | Старая линия ALBA + Factura + вынос руководств в `docs/` (без общей истории с main) | Уже в main. В ветке ALBA `scene.js` старее — не брать. |

## Чаты, влитые в main (только справка)
| Ветка | Тема | Руководство |
|---|---|---|
| `eager-ramanujan-sxvhva` | SALITRE (яхты): вода на закате по 59 эталонным фото, плагин TokenEconomizer | `docs/yachts.md` |
| `stoic-tesla-0o65c6` | NOCTIS (ювелирка, WebGL-камень); правило «проверять скачанное» | `docs/jewelry.md` |
| `epic-cori-g0v23y` | Хронос (часовщик): стиль «патентный чертёж», Малага, ES | `docs/watchmaker.md`, `plans/watchmaker-redesign.md` |
| `amazing-albattani-d9a8x2`, `compassionate-lovelace-djvc3t` | malagamotor, правки jewelry, убрали Chronos/Factura/AIR//GAP/WI·RAY из списка работ | `docs/malagamotor.md` |
| `determined-johnson-m2h7bt` | BEERLOG — закрытая страница `b-5a483a9ee2be/` | см. `CLAUDE.md` (не в списке, noindex) |
| `relaxed-clarke-78jt8c`, `tender-ride-vnn4p0`, `epic-mayer-l2ewxz` | закрытая страница Kart&Fun `k-b96005d37005/`, служебные | — |

## Закрытые по ссылке страницы (не в списке работ, noindex)
- `b-5a483a9ee2be/` — BEERLOG (реальный чужой проект).
- `k-b96005d37005/` — Kart&Fun, концепт редизайна реального kartfun.es. Правила те же, что у BEERLOG.

## Известные хвосты
- Kart&Fun (`docs/kartfun.md`): нет крупных фото (≥1600 px), см. `docs/kartfun.md`.
- Корневой `index.html` — убраны из списка: Chronos, Factura, AIR//GAP, WI·RAY (решение владельца). Папки остались.
- Контакты владельца в `oferta.html` (`CONTACT`) пустые.

## Перенос 2026-12-04
Kart&Fun целиком (v7 + `audio.js`) перенесён из ветки `inspiring-keller-01p93o` в `k-b96005d37005/`; `docs/kartfun.md` и `plans/kartfun.md` — в main. Остальные ветки сверены: уникальной работы нет.

## Рассылка предложений (чат `relaxed-clarke-78jt8c`, 2026-12-04)
Владелец продаёт сайты компаниям Испании: по 5 писем в день, одна ниша за день, по кругу. Письма по-испански, черновик в Gmail → показ владельцу с переводом на русский → отправка после его «да». Адреса компаний сюда НЕ записывать (репозиторий публичный).
- Условия: сайт 1 000 € + поддержка 300 €/мес. Kart&Fun (реальный клиент): 1 500 € один центр / 3 000 € оба.
- Подпись: Heorhii Nedosiekov (Carbonara). В письме: ссылка на демо-сайт + портфолио + строка «не буду больше писать».
- В списке работ 6 проектов: NOCTIS, Málaga Motor, SALITRE, Vertiente, ALBA, Nácar. Отправлено: яхты 5, картинг 1, машины 4 (Dragon Cars владелец исключил).
- Дальше: виллы, маникюр, парфюм, ювелирка. Почты находит расширение Claude в Chrome у владельца (из облака сайты компаний недоступны); владелец присылает таблицу.

## Bodega Tajo Alto (чат `vigilant-hamilton-4qs0cw`, 2026-12-05)
Готово и опубликовано (v3: налив вина по нажатию сорта, физика жидкости 64×64): `bodega/` (ES/RU/EN, WebGL-бокал, сцена «Терруар»), карточка в корне, `docs/bodega.md`. Осталось: владельцу посмотреть на iPhone (гироскоп, плеск вина); ClamAV не запускался (нет в облаке) — three.min.js r152 сверен по хэшу с npm. Лоза/бутылка в SVG схематичны — можно улучшить. Для рассылки (ниша «вина») ссылка: https://womegaw.github.io/portfolio/bodega/

## Vado Rods (чат `vigilant-hamilton-4qs0cw`, 2026-12-05)
Готово и опубликовано: `rods/` (кинопролёт на WebGL без видео, каталог, подбор), карточка в корне, `docs/rods.md`. Осталось: владельцу посмотреть на iPhone (плавность пролёта). Если появятся реальные видео (Kling/Runway) — можно заменить кадры на покадровую секвенцию. Ссылка: https://womegaw.github.io/portfolio/rods/

## Jarvis — голосовой помощник Telegram (чат `session_019NgRZzU19tLMWZaLqY3LCj`, 2026-12-05)
Отдельный закрытый репозиторий `WOmegaW/jarvis-voice-bot` (заготовка: CLAUDE.md, README). План: `plans/jarvis-voice.md`. Решения: голосовые MP3 (не звонки), Telegram Business-бот (у владельца Premium), мужской голос, хостинг — бесплатный PythonAnywhere (webhook; реплики заранее озвучены, без вызова Claude из бота). Осталось: сценарий и реплики, озвучка MP3, бот, автообновление (по образцу `WOmegaW/telegram-bots`), токен бота владелец вводит сам на сервере.
Обновление: код бота готов (`jarvis_bot/`, `jarvis_app.py`, 38 тестов), реплики озвучены ElevenLabs (голос Eric, `audio/*.ogg` в закрытом репо), бот сам их загружает. НЕ развёрнуто: нужно на PythonAnywhere (папка `~/jarvis-voice-bot`, единый WSGI `/jarvis`, `.env`, `set_webhook`) и подключить бота в Telegram Business. Ключ ElevenLabs владелец вставил в чат — его нужно отозвать. В окружении «Portfolio sites» добавлен хост api.elevenlabs.io.
Jarvis, итог 2026-12-05: бот развёрнут на PythonAnywhere (`~/jarvis-voice-bot`, адрес `/jarvis` через общий WSGI, старый бот учёта работает), подключён в Telegram Business (`@AIBatler_bot`), автообновление через GitHub Actions работает, задержка ответа 5 мин (cron-job.org «Jarvis tick» каждую минуту → `/__tick`), 25 вариантов озвучки (`variants.json`, ElevenLabs Eric). Осталось: владельцу удалить в GitHub временный токен и отозвать ключ ElevenLabs (светились в чате); полный тест с чужого аккаунта. Идея: команда «скажи ему …» — бот озвучивает и отправляет человеку.
Jarvis, обновление 2026-12-05 (поздно): задержка 5 мин без пауз 12 ч, срочные слова обходят ожидание, 25+ вариантов реплик, короткий режим `short` (одно голосовое `ack` + заметка), `/mode`, `/wait`, `/debug`, `/reset`. Живой тест с мамой не удался из-за старой паузы 12 ч — убрана; нужно повторить. Ответы «по смыслу» (Claude + ElevenLabs на лету) — только после платного PythonAnywhere или Azure (студенческая подписка; владелец планирует в конце месяца). Временный токен GitHub и ключ ElevenLabs владелец светил в чате — удалить/отозвать.
Jarvis, ещё 2026-12-05: широкий детектор срочности (`urgency.py`, `/urgent_test`), экстренный уровень (упал, скорая и т.п. — 🚨 + 2 повтора, `/danger_test`), планы/напоминания из сообщений («завтра в 9» → заметка + напоминания, `/plans`, `/plan_add`, `/plan_del`, `/remind_before`). Тесты 475. На сервере после обновления выполнить `~/venv/bin/pip install -r ~/jarvis-voice-bot/requirements.txt` (новый пакет tzdata; без него работает запасное правило CET/CEST). Живые тесты владельцем ещё не пройдены.
Jarvis: тихие часы 23:00–08:00 (Europe/Madrid): все сообщения бота без звука; 🚨 экстренные со звуком; `/quiet`, `/quiet_urgent`, `/quiet_danger`; утром сводка «Пока вы спали». Тесты 482.
