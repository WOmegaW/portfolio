/* NOCTIS — контент (концепт, компания вымышлена). Тексты RU/EN, цены в евро. */
window.NOCTIS_DATA = {
  collections: [
    { id: 'sanguis', img: 'img/coll-sanguis', pos: '50% 50%', col: [0.86, 0.07, 0.25],
      ru: { name: 'Sanguis', tag: 'Рубины · кольца', text: 'Бирманские рубины «голубиной крови» в платине. Камень входит в оправу, как свеча в ночь: сначала кажется тёмным, потом загорается изнутри.', meta: '12 изделий · платина 950' },
      en: { name: 'Sanguis', tag: 'Rubies · rings', text: 'Burmese pigeon-blood rubies set in platinum. The stone enters the setting like a candle into the night: dark at first, then glowing from within.', meta: '12 pieces · platinum 950' },
      uk: { name: 'Sanguis', tag: 'Рубіни · персні', text: 'Бірманські рубіни «голубина кров» у платині. Камінь входить в оправу, як свічка в ніч: спершу здається темним, потім займається зсередини.', meta: '12 виробів · платина 950' } },
    { id: 'umbra', img: 'img/coll-umbra', pos: '50% 50%', col: [0.5, 0.1, 0.5],
      ru: { name: 'Umbra', tag: 'Чёрные бриллианты · браслеты', text: 'Браслеты из белого золота с паве: сотни мелких огней на чёрной глади. Тень здесь не отсутствие света, а его рама.', meta: '9 изделий · белое золото 750' },
      en: { name: 'Umbra', tag: 'Black diamonds · bracelets', text: 'White-gold bracelets with pavé: hundreds of tiny fires on a black surface. Shadow here is not the absence of light but its frame.', meta: '9 pieces · white gold 750' },
      uk: { name: 'Umbra', tag: 'Чорні діаманти · браслети', text: 'Браслети з білого золота з паве: сотні дрібних вогників на чорній гладі. Тінь тут не відсутність світла, а його рама.', meta: '9 виробів · біле золото 750' } },
    { id: 'glacies', img: 'img/coll-glacies', pos: '50% 50%', col: [0.5, 0.7, 1.0],
      ru: { name: 'Glacies', tag: 'Жемчуг · колье', text: 'Ледяная коллекция: кружево из жемчуга и серебра, подвески тонкой работы. Холодный свет на коже.', meta: '14 изделий · жемчуг, серебро' },
      en: { name: 'Glacies', tag: 'Pearls · necklaces', text: 'The ice collection: lace of pearls and silver, finely worked pendants. Cold light on the skin.', meta: '14 pieces · pearls, silver' },
      uk: { name: 'Glacies', tag: 'Перли · кольє', text: 'Крижана колекція: мереживо з перлів і срібла, підвіски тонкої роботи. Холодне світло на шкірі.', meta: '14 виробів · перли, срібло' } },
    { id: 'eclipsis', img: 'img/coll-eclipsis', pos: '50% 50%', col: [0.86, 0.07, 0.25],
      ru: { name: 'Eclipsis', tag: 'Цветные камни · кольца', text: 'Рубины на серебряных орбитах. Затмение: один камень на мгновение закрывает другой, и кольцо будто движется.', meta: '7 изделий · серебро 925 и камни' },
      en: { name: 'Eclipsis', tag: 'Coloured stones · rings', text: 'Rubies on silver orbits. An eclipse: one stone briefly covers another, and the ring seems to move.', meta: '7 pieces · silver 925 and stones' },
      uk: { name: 'Eclipsis', tag: 'Кольорові камені · персні', text: 'Рубіни на срібних орбітах. Затемнення: один камінь на мить закриває інший, і перстень ніби рухається.', meta: '7 виробів · срібло 925 і каміння' } }
  ],

  /* type: ring | earrings | necklace; img — кадр в img/ (800/1600 WebP) */
  products: [
    { id: 'nox', type: 'ring', price: 12800, img: 'img/ring', pos: '50% 50%', carat: '1.80',
      ru: { name: 'Nox', kind: 'Кольцо', mat: 'Платина 950, бриллиант 1.8 ct, паве', note: 'Огранка «ашер», ручная оправа за 38 часов.' },
      en: { name: 'Nox', kind: 'Ring', mat: 'Platinum 950, 1.8 ct diamond, pavé', note: 'Asscher cut, hand-set over 38 hours.' },
      uk: { name: 'Nox', kind: 'Перстень', mat: 'Платина 950, діамант 1.8 ct, паве', note: 'Огранювання «ашер», ручне закріплення за 38 годин.' } },
    { id: 'floralis', type: 'ring', price: 6400, img: 'img/flower', pos: '50% 50%', carat: '4.20',
      ru: { name: 'Floralis', kind: 'Кольцо', mat: 'Серебро 925, рубины', note: 'Четыре камня на орбите вокруг кольца.' },
      en: { name: 'Floralis', kind: 'Ring', mat: 'Silver 925, rubies', note: 'Four stones in orbit around the ring.' },
      uk: { name: 'Floralis', kind: 'Перстень', mat: 'Срібло 925, рубіни', note: 'Чотири камені на орбіті навколо персня.' } },
    { id: 'stilla', type: 'earrings', price: 5200, img: 'img/stilla', pos: '50% 50%', carat: '2.10',
      ru: { name: 'Stilla', kind: 'Серьги', mat: 'Розовое золото 750, бриллианты 2.1 ct', note: 'Венок из листьев-маркиз.' },
      en: { name: 'Stilla', kind: 'Earrings', mat: 'Rose gold 750, diamonds 2.1 ct', note: 'A wreath of marquise leaves.' },
      uk: { name: 'Stilla', kind: 'Сережки', mat: 'Рожеве золото 750, діаманти 2.1 ct', note: 'Вінок із листків-маркіз.' } },
    { id: 'lumen', type: 'earrings', price: 3900, img: 'img/lumen', pos: '50% 50%', carat: '1.40',
      ru: { name: 'Lumen', kind: 'Серьги', mat: 'Платина 950, бриллианты 1.4 ct', note: 'Пусеты с ореолом из паве.' },
      en: { name: 'Lumen', kind: 'Earrings', mat: 'Platinum 950, diamonds 1.4 ct', note: 'Halo studs with pavé.' },
      uk: { name: 'Lumen', kind: 'Сережки', mat: 'Платина 950, діаманти 1.4 ct', note: 'Пусети з німбом із паве.' } },
    { id: 'glacies-heart', type: 'necklace', price: 4600, img: 'img/necklace', pos: '50% 50%', carat: '0.90',
      ru: { name: 'Perla Glacies', kind: 'Колье', mat: 'Белое золото 750, жемчуг, паве', note: 'Кружево из жемчуга, как иней на стекле.' },
      en: { name: 'Perla Glacies', kind: 'Necklace', mat: 'White gold 750, pearls, pavé', note: 'Pearl lace, like frost on glass.' },
      uk: { name: 'Perla Glacies', kind: 'Кольє', mat: 'Біле золото 750, перли, паве', note: 'Мереживо з перлів, як іній на склі.' } },
    { id: 'lacrima', type: 'necklace', price: 8700, img: 'img/lacrima', pos: '50% 50%', carat: '3.00',
      ru: { name: 'Lacrima', kind: 'Подвеска', mat: 'Платина 950, аметист 3.0 ct, эмаль', note: 'Один камень без двойника.' },
      en: { name: 'Lacrima', kind: 'Pendant', mat: 'Platinum 950, amethyst 3.0 ct, enamel', note: 'One stone with no twin.' },
      uk: { name: 'Lacrima', kind: 'Підвіска', mat: 'Платина 950, аметист 3.0 ct, емаль', note: 'Один камінь без двійника.' } }
  ]
};
