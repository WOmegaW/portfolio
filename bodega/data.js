/* Bodega Tajo Alto — контент (меняет покупатель). Концепт, компания вымышлена. */
window.BODEGA_DATA = {
  /* Вина: цвет в бокале (hex), цена в €, ноты и описание на трёх языках */
  wines: [
    {
      id: 'tempranillo', color: '#7c1329', price: 24, abv: '14,0', year: 2021, months: 14, img: 'grapes-hand',
      name: 'Tempranillo',
      tag: { es: 'Tinto crianza', ru: 'Красное, выдержка', en: 'Red, aged' },
      notes: {
        es: ['Cereza negra', 'Cuero y tabaco', 'Roble tostado'],
        ru: ['Чёрная вишня', 'Кожа и табак', 'Жжёный дуб'],
        en: ['Black cherry', 'Leather & tobacco', 'Toasted oak']
      },
      desc: {
        es: 'Cepas de 38 años en pizarra y cal. Tenso, de fruta oscura y taninos de seda.',
        ru: 'Лозам 38 лет, сланец и известняк. Собранное вино с тёмным фруктом и шелковистыми танинами.',
        en: 'Thirty-eight-year-old vines on slate and chalk. Taut, dark-fruited, with silky tannins.'
      }
    },
    {
      id: 'garnacha', color: '#8e1830', price: 19, abv: '14,5', year: 2022, months: 8, img: 'harvest-gloves',
      name: 'Garnacha',
      tag: { es: 'Tinto joven', ru: 'Красное, молодое', en: 'Red, young' },
      notes: {
        es: ['Frambuesa', 'Pimienta rosa', 'Hierbas de monte'],
        ru: ['Малина', 'Розовый перец', 'Горные травы'],
        en: ['Raspberry', 'Pink pepper', 'Mountain herbs']
      },
      desc: {
        es: 'Racimos de ladera norte, vendimia nocturna. Jugoso, fresco y de final largo.',
        ru: 'Гроздья северного склона, ночной сбор. Сочное, свежее, с долгим финалом.',
        en: 'North-slope bunches, picked at night. Juicy, fresh, with a long finish.'
      }
    },
    {
      id: 'syrah', color: '#431246', price: 32, abv: '14,5', year: 2020, months: 18, img: 'wine-dark',
      name: 'Syrah',
      tag: { es: 'Reserva', ru: 'Резерва', en: 'Reserva' },
      notes: {
        es: ['Mora y violeta', 'Pimienta negra', 'Chocolate amargo'],
        ru: ['Ежевика и фиалка', 'Чёрный перец', 'Горький шоколад'],
        en: ['Blackberry & violet', 'Black pepper', 'Dark chocolate']
      },
      desc: {
        es: 'Dieciocho meses en barrica francesa. Opaco, especiado, hecho para esperar.',
        ru: 'Восемнадцать месяцев во французской бочке. Непрозрачное, пряное, создано ждать.',
        en: 'Eighteen months in French oak. Opaque, spiced, made to wait.'
      }
    }
  ],

  /* Год урожая: 12 месяцев */
  harvest: [
    { img: 'vineyard-hills', n: { es: 'Enero', ru: 'Январь', en: 'January' }, t: { es: 'Poda en seco', ru: 'Зимняя обрезка', en: 'Winter pruning' }, d: { es: 'La viña duerme; las tijeras dibujan la cosecha futura.', ru: 'Лоза спит; секатор рисует будущий урожай.', en: 'The vine sleeps; the shears draw the harvest to come.' } },
    { img: 'soil', n: { es: 'Febrero', ru: 'Февраль', en: 'February' }, t: { es: 'Labrar la tierra', ru: 'Вспашка почвы', en: 'Turning the soil' }, d: { es: 'Se airea la arcilla y entra la lluvia de la sierra.', ru: 'Глину рыхлят, и в неё входит дождь с гор.', en: 'The clay is aired and mountain rain gets in.' } },
    { img: 'soil-hand', n: { es: 'Marzo', ru: 'Март', en: 'March' }, t: { es: 'Lloro de la vid', ru: 'Слёзы лозы', en: 'The vine weeps' }, d: { es: 'Sube la savia: las yemas despiertan.', ru: 'Поднимается сок: просыпаются почки.', en: 'Sap rises and the buds wake.' } },
    { img: 'vineyard-dusk', n: { es: 'Abril', ru: 'Апрель', en: 'April' }, t: { es: 'Brotación', ru: 'Распускание', en: 'Bud break' }, d: { es: 'Primeras hojas verdes sobre la madera oscura.', ru: 'Первые зелёные листья на тёмной древесине.', en: 'First green leaves on dark wood.' } },
    { img: 'vineyard-sunset', n: { es: 'Mayo', ru: 'Май', en: 'May' }, t: { es: 'Floración', ru: 'Цветение', en: 'Flowering' }, d: { es: 'Una semana de flor decide el año entero.', ru: 'Неделя цветения решает весь год.', en: 'One week of bloom decides the whole year.' } },
    { img: 'vineyard-glass', n: { es: 'Junio', ru: 'Июнь', en: 'June' }, t: { es: 'Cuajado', ru: 'Завязь', en: 'Fruit set' }, d: { es: 'Nace el grano, pequeño y duro como un perdigón.', ru: 'Рождается ягода, мелкая и твёрдая, как дробинка.', en: 'The berry forms, small and hard as shot.' } },
    { img: 'vineyard-hills', n: { es: 'Julio', ru: 'Июль', en: 'July' }, t: { es: 'Deshojado', ru: 'Прореживание листвы', en: 'Leaf thinning' }, d: { es: 'Dejamos pasar el aire, no el sol de plomo.', ru: 'Пропускаем воздух, но не свинцовое солнце.', en: 'We let the air through, not the leaden sun.' } },
    { img: 'grapes-hand', n: { es: 'Agosto', ru: 'Август', en: 'August' }, t: { es: 'Envero', ru: 'Вераисон', en: 'Véraison' }, d: { es: 'El racimo cambia de verde a púrpura en diez días.', ru: 'Гроздь за десять дней из зелёной становится пурпурной.', en: 'The bunch turns from green to purple in ten days.' } },
    { img: 'harvest-cut', n: { es: 'Septiembre', ru: 'Сентябрь', en: 'September' }, t: { es: 'Vendimia', ru: 'Сбор урожая', en: 'The harvest' }, d: { es: 'De noche y a mano, cajas de quince kilos.', ru: 'Ночью и вручную, ящики по пятнадцать килограммов.', en: 'By night and by hand, in fifteen-kilo crates.' } },
    { img: 'grapes-crate', n: { es: 'Octubre', ru: 'Октябрь', en: 'October' }, t: { es: 'Fermentación', ru: 'Брожение', en: 'Fermentation' }, d: { es: 'El mosto arde en depósitos de hormigón.', ru: 'Сусло бродит в бетонных чанах.', en: 'The must seethes in concrete tanks.' } },
    { img: 'barrels', n: { es: 'Noviembre', ru: 'Ноябрь', en: 'November' }, t: { es: 'A la barrica', ru: 'В бочку', en: 'Into the barrel' }, d: { es: 'El vino baja al calado y empieza a esperar.', ru: 'Вино спускается в подвал и начинает ждать.', en: 'The wine goes down to the cellar and starts to wait.' } },
    { img: 'tasting-toast', n: { es: 'Diciembre', ru: 'Декабрь', en: 'December' }, t: { es: 'Primera cata', ru: 'Первая дегустация', en: 'First tasting' }, d: { es: 'Se abre la bodega y se brinda por la añada.', ru: 'Открываем бодегу и пьём за урожай.', en: 'We open the doors and toast the vintage.' } }
  ],

  /* Слои почвы для сцены «Терруар» */
  strata: [
    { from: 0, to: 1, bg: 'soil', pos: '50% 78%' },
    { from: 1, to: 4, bg: 'soil-hand', pos: '50% 62%' },
    { from: 4, to: 9, bg: 'soil', pos: '50% 20%' },
    { from: 9, to: 18, bg: 'soil-hand', pos: '50% 95%' }
  ],

  /* Кредиты фото (Unsplash) */
  credits: ['Boudewijn Boer', 'Tim Mossholder', 'Kym Ellis', 'Stefan Schauberger', 'Andrea Cairone', 'Vindemia Winery', 'Madeline Liu', 'Saman Taheri', 'Roberta Sorge', 'Brett Jordan', 'Jeff Siepman', 'Kelsey Knight', 'Gabriel Jimenez', 'Bruno Braga', 'Alexis Presa', 'William Fernandes']
};
