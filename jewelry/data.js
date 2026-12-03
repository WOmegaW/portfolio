/* NOCTIS — контент (концепт, компания вымышлена). Тексты RU/EN, цены в евро. */
window.NOCTIS_DATA = {
  collections: [
    { id: 'sanguis', img: 'img/ring', pos: '50% 50%', col: [0.86, 0.07, 0.25],
      ru: { name: 'Sanguis', tag: 'Рубины · кольца', text: 'Бирманские рубины «голубиной крови» в платине. Камень входит в оправу, как свеча в ночь: сначала кажется тёмным, потом загорается изнутри.', meta: '12 изделий · платина 950' },
      en: { name: 'Sanguis', tag: 'Rubies · rings', text: 'Burmese pigeon-blood rubies set in platinum. The stone enters the setting like a candle into the night: dark at first, then glowing from within.', meta: '12 pieces · platinum 950' } },
    { id: 'umbra', img: 'img/bracelet', pos: '50% 50%', col: [0.5, 0.1, 0.5],
      ru: { name: 'Umbra', tag: 'Чёрные бриллианты · браслеты', text: 'Браслеты из белого золота с паве: сотни мелких огней на чёрной глади. Тень здесь не отсутствие света, а его рама.', meta: '9 изделий · белое золото 750' },
      en: { name: 'Umbra', tag: 'Black diamonds · bracelets', text: 'White-gold bracelets with pavé: hundreds of tiny fires on a black surface. Shadow here is not the absence of light but its frame.', meta: '9 pieces · white gold 750' } },
    { id: 'glacies', img: 'img/necklace', pos: '50% 40%', col: [0.5, 0.7, 1.0],
      ru: { name: 'Glacies', tag: 'Бриллианты · колье', text: 'Ледяная коллекция: тонкие цепи и подвески, собранные из бриллиантов чистейшей воды. Холодный свет на коже.', meta: '14 изделий · бриллианты D–F' },
      en: { name: 'Glacies', tag: 'Diamonds · necklaces', text: 'The ice collection: fine chains and pendants set with diamonds of the purest water. Cold light on the skin.', meta: '14 pieces · diamonds D–F' } },
    { id: 'eclipsis', img: 'img/flower', pos: '50% 45%', col: [0.5, 0.2, 0.9],
      ru: { name: 'Eclipsis', tag: 'Цветные камни · кольца-цветы', text: 'Аметисты и цитрины в серебряных лепестках. Затмение: два цвета в одном кольце, пока одно перекрывает другое.', meta: '7 изделий · серебро 925 и камни' },
      en: { name: 'Eclipsis', tag: 'Coloured stones · flower rings', text: 'Amethysts and citrines in silver petals. An eclipse: two colours in one ring, one covering the other.', meta: '7 pieces · silver 925 and stones' } }
  ],

  /* type: ring | earrings | necklace; img — фото или null (тогда рисуется камень); draw — вид процедурной картинки */
  products: [
    { id: 'nox', type: 'ring', price: 12800, img: 'img/ring', pos: '50% 50%', carat: '1.80',
      ru: { name: 'Nox', kind: 'Кольцо', mat: 'Платина 950, бриллиант 1.8 ct, паве', note: 'Огранка «ашер», ручная оправа за 38 часов.' },
      en: { name: 'Nox', kind: 'Ring', mat: 'Platinum 950, 1.8 ct diamond, pavé', note: 'Asscher cut, hand-set over 38 hours.' } },
    { id: 'floralis', type: 'ring', price: 6400, img: 'img/flower', pos: '50% 45%', carat: '4.20',
      ru: { name: 'Floralis', kind: 'Кольцо', mat: 'Серебро 925, аметисты, цитрины', note: 'Шесть лепестков, каждый — свой камень.' },
      en: { name: 'Floralis', kind: 'Ring', mat: 'Silver 925, amethysts, citrines', note: 'Six petals, each with its own stone.' } },
    { id: 'stilla', type: 'earrings', price: 5200, img: null, draw: 'drops', carat: '2.10',
      ru: { name: 'Stilla', kind: 'Серьги', mat: 'Белое золото 750, рубины 2.1 ct', note: 'Капли, повисшие на серебряной нити.' },
      en: { name: 'Stilla', kind: 'Earrings', mat: 'White gold 750, rubies 2.1 ct', note: 'Drops hanging on a silver thread.' } },
    { id: 'lumen', type: 'earrings', price: 3900, img: null, draw: 'studs', carat: '1.40',
      ru: { name: 'Lumen', kind: 'Серьги', mat: 'Платина 950, рубины 1.4 ct', note: 'Пусеты с бархатной глубиной цвета.' },
      en: { name: 'Lumen', kind: 'Earrings', mat: 'Platinum 950, rubies 1.4 ct', note: 'Studs with a velvet depth of colour.' } },
    { id: 'glacies-heart', type: 'necklace', price: 4600, img: 'img/necklace', pos: '50% 38%', carat: '0.90',
      ru: { name: 'Cor Glacies', kind: 'Колье', mat: 'Белое золото 750, бриллианты 0.9 ct', note: 'Сердце из льда на тончайшей цепи.' },
      en: { name: 'Cor Glacies', kind: 'Necklace', mat: 'White gold 750, diamonds 0.9 ct', note: 'A heart of ice on the finest chain.' } },
    { id: 'lacrima', type: 'necklace', price: 8700, img: null, draw: 'pendant', carat: '3.00',
      ru: { name: 'Lacrima', kind: 'Колье', mat: 'Платина 950, рубин 3.0 ct', note: 'Одна слеза. Один камень без двойника.' },
      en: { name: 'Lacrima', kind: 'Necklace', mat: 'Platinum 950, ruby 3.0 ct', note: 'A single tear. One stone with no twin.' } }
  ]
};
