/* Хронос — контент (меняет владелец). Концепт, компания вымышлена. */
window.WM_DATA = {
  services: [
    { id: 'repair', n: '01',
      ru: { t: 'Ремонт механизма', d: 'Диагностика, замена изношенных деталей, регулировка хода на стенде.', time: 'от 5 дней' },
      en: { t: 'Movement repair', d: 'Diagnosis, replacement of worn parts, rate adjustment on the timing machine.', time: 'from 5 days' },
      price: 4500 },
    { id: 'service', n: '02',
      ru: { t: 'Чистка и смазка', d: 'Полная разборка, ультразвуковая чистка, смазка маслами по карте калибра.', time: '7–10 дней' },
      en: { t: 'Full service', d: 'Complete disassembly, ultrasonic cleaning, lubrication to the calibre chart.', time: '7–10 days' },
      price: 9800 },
    { id: 'glass', n: '03',
      ru: { t: 'Стекло, ремешок, корпус', d: 'Сапфировое и минеральное стекло, ремешки ручной работы, полировка корпуса.', time: '1–3 дня' },
      en: { t: 'Crystal, strap, case', d: 'Sapphire and mineral crystals, handmade straps, case polishing.', time: '1–3 days' },
      price: 2200 },
    { id: 'restore', n: '04',
      ru: { t: 'Реставрация', d: 'Возвращаем облик и ход антикварным часам: циферблат, стрелки, недостающие детали выточим сами.', time: 'от 3 недель' },
      en: { t: 'Restoration', d: 'We bring antique watches back to form and function: dials, hands, missing parts turned by hand.', time: 'from 3 weeks' },
      price: 24000 }
  ],
  steps: [
    { ru: { t: 'Приём', d: 'Осматриваем часы при вас, фиксируем состояние на фото и выдаём квитанцию.' },
      en: { t: 'Reception', d: 'We inspect the watch in front of you, photograph its condition and issue a receipt.' } },
    { ru: { t: 'Диагностика', d: 'Вскрываем корпус, проверяем ход, амплитуду и влагозащиту. Называем точную цену и срок.' },
      en: { t: 'Diagnosis', d: 'We open the case and test rate, amplitude and water resistance. You get an exact price and timeline.' } },
    { ru: { t: 'Ремонт', d: 'Работает один мастер от начала до конца. Заменяем детали на оригинальные или вытачиваем.' },
      en: { t: 'Repair', d: 'One master works on it from start to finish, with original or hand-made parts.' } },
    { ru: { t: 'Гарантия', d: 'Три дня тестируем на руке и стенде, выдаём гарантийный талон на 24 месяца.' },
      en: { t: 'Guarantee', d: 'Three days of wrist and bench testing, then a 24-month warranty card.' } }
  ],
  ba: [
    { img: 'steel',  ru: { t: 'Стальной хронометр, 1978', d: 'Чистка механизма, полировка корпуса, новое стекло.' },
                     en: { t: 'Steel chronometer, 1978', d: 'Movement service, case polish, new crystal.' } },
    { img: 'gold',   ru: { t: 'Позолоченный автомат, 1969', d: 'Реставрация циферблата и замена заводной головки.' },
                     en: { t: 'Gilt automatic, 1969', d: 'Dial restoration and a new winding crown.' } },
    { img: 'atelier',ru: { t: 'Офицерские часы, 1954', d: 'Разборка и сборка, ремешок ручной работы.' },
                     en: { t: 'Officer’s watch, 1954', d: 'Full overhaul and a handmade strap.' } }
  ],
  catalog: [
    { id: 1, img: 'skeleton', type: 'auto', year: 1966, price: 148000,
      ru: { n: 'Скелетон «Орион»', d: 'Автоподзавод, открытый механизм, ремешок из телячьей кожи.' },
      en: { n: 'Skeleton “Orion”', d: 'Automatic, open-worked movement, calf leather strap.' } },
    { id: 2, img: 'book', type: 'classic', year: 1971, price: 96000,
      ru: { n: 'Классика «Вега»', d: 'Стальной корпус 36 мм, браслет, серое солнечное шлифование.' },
      en: { n: 'Classic “Vega”', d: '36 mm steel case, bracelet, grey sunburst dial.' } },
    { id: 3, img: 'blue', type: 'classic', year: 1983, price: 72000,
      ru: { n: 'Синий циферблат «Нептун»', d: 'Сапфировое стекло, ремешок цвета индиго, восстановленный циферблат.' },
      en: { n: 'Blue dial “Neptune”', d: 'Sapphire crystal, indigo strap, restored dial.' } },
    { id: 4, img: 'chrono', type: 'chrono', year: 1964, price: 215000,
      ru: { n: 'Хронограф «Монца»', d: 'Ручной завод, два счётчика, оригинальная безель-шкала.' },
      en: { n: 'Chronograph “Monza”', d: 'Hand-wound, two registers, original bezel scale.' } },
    { id: 5, img: 'red', type: 'chrono', year: 1975, price: 132000,
      ru: { n: 'Хронограф «Рубин»', d: 'Три регистра, дата, сталь. Полная чистка перед продажей.' },
      en: { n: 'Chronograph “Rubin”', d: 'Three registers, date, steel. Fully serviced before sale.' } },
    { id: 6, img: 'black', type: 'auto', year: 1979, price: 84000,
      ru: { n: 'Чёрный циферблат «Нокс»', d: 'Автоподзавод, стальная сетка Милан, лёгкая патина.' },
      en: { n: 'Black dial “Nox”', d: 'Automatic, steel mesh bracelet, light patina.' } }
  ]
};
