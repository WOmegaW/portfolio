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

## 2026-12-07 — чат epic-mayer-l2ewxz
Владелец прислал ссылку `Comfy-Org/ComfyUI` (+ непонятное «crfxfq»). Репозиторий скачан только в scratchpad, не запускался, не добавлен в проект. Беглый просмотр: подозрительного нет; ClamAV в облаке не ставится — полной проверки нет. Ждём, что владелец хочет сделать (ComfyUI требует видеокарту и Python, к сайтам портфолио отношения не имеет).
