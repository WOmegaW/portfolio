// ALBA — интерфейс: языки, прокрутка → сцена, «Состав», коллекция, курсор, анимации.
const doc = document.documentElement;
doc.classList.add('anim');
const RM = doc.classList.contains('rm');
const HAS_GL = doc.classList.contains('gl');
const FINE = doc.classList.contains('fine');
const $ = (s, r = document) => r.querySelector(s);
const $all = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------------- тексты ----------------
const T = {
  es: {
    'nav.notes': 'Notas', 'nav.compose': 'Compón', 'nav.coll': 'Colección', 'nav.atelier': 'Taller', bag: 'Muestras',
    'hero.sub': 'Casa de perfumes de Marbella. Hechos al amanecer.',
    'hero.drag': 'Arrastra para girar el frasco', 'hero.dragT': 'Desliza de lado para girar el frasco', 'hero.cta': 'Descubrir las notas',
    'cur.drag': 'Girar',
    'c1.k': 'El frasco', 'c1.t': 'Doce milímetros de vidrio, ámbar dentro',
    'c1.p': 'Tallamos cada frasco en vidrio macizo y lo llenamos a mano. Pesa como un canto de playa y guarda la luz de las seis de la mañana.',
    'c1.m1': 'Vidrio', 'c1.m2': 'Peso', 'c1.m3': 'Volumen',
    'c2.k': 'Nota de salida', 'c2.t': 'Azahar del casco antiguo',
    'c2.p': 'En abril los naranjos de la plaza de los Naranjos florecen a la vez. Recogemos la flor antes de que salga el sol, cuando todavía huele a noche.',
    'c3.k': 'Nota de corazón', 'c3.t': 'Sal, espuma y piedra mojada',
    'c3.p': 'El Mediterráneo a las siete: quieto, fresco, mineral. Un acorde salino que se queda en la piel como después de un baño.',
    'c4.k': 'Nota de fondo', 'c4.t': 'Cedro, jara y un hilo de humo',
    'c4.p': 'Sierra Blanca al atardecer. Madera seca, resina de jara caliente y el humo lejano de una chimenea. Dura hasta la mañana siguiente.',
    'mix.k': 'Laboratorio', 'mix.t': 'Compón tu esencia', 'mix.legend': 'Notas',
    'mix.p': 'Mueve las notas: el color del frasco, la nube de partículas y el nombre cambian contigo.',
    'n.citrus': 'Cítricos', 'n.flor': 'Flor', 'n.wood': 'Madera', 'n.sea': 'Mar',
    'mix.cta': 'Reservar muestra de 2 ml', 'mix.done': 'Muestra reservada', 'mix.note': 'Demostración: no se envía ningún pedido.',
    'mix.toast': 'Muestra reservada: {name}. Te esperamos en el taller.',
    'mix.desc': 'Abre con {a}, late con {b} y se queda en {c}.',
    'ph.citrus': 'bergamota y piel de limón', 'ph.flor': 'azahar recién abierto', 'ph.wood': 'cedro y jara', 'ph.sea': 'sal y piedra mojada',
    'coll.t': 'La colección', 'coll.p': 'Cuatro extractos de 50 ml en vidrio macizo. Tapones de latón, alabastro, ónice y vidrio ahumado.',
    'coll.add': 'Añadir', 'coll.added': 'Añadido', 'coll.toast': '{name} está en tu bolsa.',
    'at.k': 'El taller', 'at.t': 'Cuarenta metros cuadrados en el casco antiguo',
    'at.p': 'Somos dos perfumistas y un soplador de vidrio. Hacemos 300 frascos al mes y numeramos cada uno a mano.',
    'at.f1': 'frascos al mes', 'at.f2': 'semanas de reposo', 'at.f3': 'en la bodega',
    'at.s1t': 'Recogida al alba', 'at.s1p': 'Flores y hojas antes de las siete, cuando el aceite esencial está más concentrado.',
    'at.s2t': 'Seis semanas de reposo', 'at.s2p': 'El extracto madura en vidrio ámbar, a oscuras, a 16 °C.',
    'at.s3t': 'Llenado a mano', 'at.s3p': 'Cada frasco lleva el número de lote y la firma de quien lo llenó.',
    'f.tag': 'Perfumes de autor hechos en Marbella.', 'f.visit': 'Visítanos', 'f.addr': 'Casco Antiguo, Marbella', 'f.hours': 'De martes a sábado, 10:00–14:00 y 17:00–20:30',
    'f.write': 'Escríbenos',
    'f.concept': 'Proyecto conceptual para portafolio. ALBA es una marca ficticia: los perfumes, los precios y el taller no existen.',
    'f.tech': 'Escena 3D: three.js (MIT). Tipografías: Forum y Geologica.',
  },
  ru: {
    'nav.notes': 'Ноты', 'nav.compose': 'Состав', 'nav.coll': 'Коллекция', 'nav.atelier': 'Мастерская', bag: 'Пробники',
    'hero.sub': 'Парфюмерный дом из Марбельи. Ароматы, рождённые на рассвете.',
    'hero.drag': 'Потяните, чтобы повернуть флакон', 'hero.dragT': 'Проведите вбок, чтобы повернуть флакон', 'hero.cta': 'Открыть ноты',
    'cur.drag': 'Вращать',
    'c1.k': 'Флакон', 'c1.t': 'Двенадцать миллиметров стекла и янтарь внутри',
    'c1.p': 'Каждый флакон мы вытачиваем из цельного стекла и наполняем вручную. Он тяжёлый, как морская галька, и держит свет шести утра.',
    'c1.m1': 'Стекло', 'c1.m2': 'Вес', 'c1.m3': 'Объём',
    'c2.k': 'Верхняя нота', 'c2.t': 'Цветы апельсина из старого города',
    'c2.p': 'В апреле апельсиновые деревья на площади Наранхос зацветают разом. Мы собираем цветы до восхода, пока они ещё пахнут ночью.',
    'c3.k': 'Нота сердца', 'c3.t': 'Соль, пена и мокрый камень',
    'c3.p': 'Средиземное море в семь утра: тихое, прохладное, минеральное. Солёный аккорд остаётся на коже, как после купания.',
    'c4.k': 'Базовая нота', 'c4.t': 'Кедр, ладанник и тонкая нить дыма',
    'c4.p': 'Сьерра-Бланка на закате. Сухое дерево, тёплая смола ладанника и далёкий дым камина. Держится до следующего утра.',
    'mix.k': 'Лаборатория', 'mix.t': 'Соберите свой аромат', 'mix.legend': 'Ноты',
    'mix.p': 'Двигайте ноты — цвет флакона, облако частиц и название меняются вместе с вами.',
    'n.citrus': 'Цитрус', 'n.flor': 'Цветы', 'n.wood': 'Дерево', 'n.sea': 'Море',
    'mix.cta': 'Забронировать пробник 2 мл', 'mix.done': 'Пробник забронирован', 'mix.note': 'Это демонстрация: заказ никуда не отправляется.',
    'mix.toast': 'Пробник «{name}» забронирован. Ждём вас в мастерской.',
    'mix.desc': 'Начало — {a}. Сердце — {b}. Шлейф — {c}.',
    'ph.citrus': 'бергамот и лимонная цедра', 'ph.flor': 'только что раскрывшиеся цветы апельсина', 'ph.wood': 'кедр и ладанник', 'ph.sea': 'морская соль и мокрый камень',
    'coll.t': 'Коллекция', 'coll.p': 'Четыре экстракта по 50 мл в цельном стекле. Крышки из латуни, алебастра, оникса и дымчатого стекла.',
    'coll.add': 'Добавить', 'coll.added': 'Добавлено', 'coll.toast': '«{name}» — в вашей корзине.',
    'at.k': 'Мастерская', 'at.t': 'Сорок квадратных метров в старом городе',
    'at.p': 'Нас трое: два парфюмера и стеклодув. Мы делаем 300 флаконов в месяц и нумеруем каждый вручную.',
    'at.f1': 'флаконов в месяц', 'at.f2': 'недель покоя', 'at.f3': 'в погребе',
    'at.s1t': 'Сбор на рассвете', 'at.s1p': 'Цветы и листья — до семи утра, пока эфирное масло самое насыщенное.',
    'at.s2t': 'Шесть недель покоя', 'at.s2p': 'Экстракт созревает в янтарном стекле, в темноте, при 16 °C.',
    'at.s3t': 'Розлив вручную', 'at.s3p': 'На каждом флаконе — номер партии и подпись того, кто его наполнил.',
    'f.tag': 'Авторские ароматы, сделанные в Марбелье.', 'f.visit': 'Приходите', 'f.addr': 'Старый город, Марбелья', 'f.hours': 'Вторник — суббота, 10:00–14:00 и 17:00–20:30',
    'f.write': 'Напишите нам',
    'f.concept': 'Концепт для портфолио. ALBA — вымышленный бренд: ароматы, цены и мастерская не существуют.',
    'f.tech': '3D-сцена: three.js (MIT). Шрифты: Forum и Geologica.',
  },
  en: {
    'nav.notes': 'Notes', 'nav.compose': 'Compose', 'nav.coll': 'Collection', 'nav.atelier': 'Atelier', bag: 'Samples',
    'hero.sub': 'A perfume house from Marbella. Made at first light.',
    'hero.drag': 'Drag to turn the bottle', 'hero.dragT': 'Swipe sideways to turn the bottle', 'hero.cta': 'Discover the notes',
    'cur.drag': 'Turn',
    'c1.k': 'The bottle', 'c1.t': 'Twelve millimetres of glass, amber within',
    'c1.p': 'Each bottle is cut from solid glass and filled by hand. It weighs like a beach pebble and holds the light of six in the morning.',
    'c1.m1': 'Glass', 'c1.m2': 'Weight', 'c1.m3': 'Volume',
    'c2.k': 'Top note', 'c2.t': 'Orange blossom from the old town',
    'c2.p': 'In April the orange trees of Plaza de los Naranjos bloom all at once. We pick the flowers before sunrise, while they still smell of night.',
    'c3.k': 'Heart note', 'c3.t': 'Salt, foam and wet stone',
    'c3.p': 'The Mediterranean at seven: still, cool, mineral. A saline accord that stays on the skin like the hour after a swim.',
    'c4.k': 'Base note', 'c4.t': 'Cedar, rockrose and a thread of smoke',
    'c4.p': 'Sierra Blanca at dusk. Dry wood, warm rockrose resin and the far smoke of a chimney. It lasts until the next morning.',
    'mix.k': 'Laboratory', 'mix.t': 'Compose your scent', 'mix.legend': 'Notes',
    'mix.p': 'Move the notes: the colour of the bottle, the particle cloud and the name change with you.',
    'n.citrus': 'Citrus', 'n.flor': 'Flower', 'n.wood': 'Wood', 'n.sea': 'Sea',
    'mix.cta': 'Reserve a 2 ml sample', 'mix.done': 'Sample reserved', 'mix.note': 'Demo only: no order is sent.',
    'mix.toast': 'Sample of {name} reserved. See you at the atelier.',
    'mix.desc': 'Opens with {a}, settles into {b}, lingers as {c}.',
    'ph.citrus': 'bergamot and lemon peel', 'ph.flor': 'fresh orange blossom', 'ph.wood': 'cedar and rockrose', 'ph.sea': 'sea salt and wet stone',
    'coll.t': 'The collection', 'coll.p': 'Four 50 ml extraits in solid glass. Caps in brass, alabaster, onyx and smoked glass.',
    'coll.add': 'Add', 'coll.added': 'Added', 'coll.toast': '{name} is in your bag.',
    'at.k': 'The atelier', 'at.t': 'Forty square metres in the old town',
    'at.p': 'Two perfumers and a glassblower. We make 300 bottles a month and number each one by hand.',
    'at.f1': 'bottles a month', 'at.f2': 'weeks of rest', 'at.f3': 'in the cellar',
    'at.s1t': 'Picked at dawn', 'at.s1p': 'Flowers and leaves before seven, when the essential oil is richest.',
    'at.s2t': 'Six weeks of rest', 'at.s2p': 'The extract matures in amber glass, in the dark, at 16 °C.',
    'at.s3t': 'Filled by hand', 'at.s3p': 'Every bottle carries its batch number and the signature of the person who filled it.',
    'f.tag': 'Perfumes made by hand in Marbella.', 'f.visit': 'Visit us', 'f.addr': 'Old Town, Marbella', 'f.hours': 'Tuesday to Saturday, 10:00–14:00 and 17:00–20:30',
    'f.write': 'Write to us',
    'f.concept': 'Portfolio concept. ALBA is a fictional brand: the perfumes, prices and atelier do not exist.',
    'f.tech': '3D scene: three.js (MIT). Typefaces: Forum and Geologica.',
  },
};

// коллекция (названия — на испанском во всех языках, как у бренда)
const PERFUMES = [
  { id: 'alba', name: 'Alba 06:42', liq: '#E7B54C', price: 165, cap: 'brass', label: ['ALBA', 'EXTRAIT DE PARFUM', '06:42', 'MARBELLA — 50 ML'],
    notes: { es: 'Bergamota, azahar, almizcle blanco', ru: 'Бергамот, цветы апельсина, белый мускус', en: 'Bergamot, orange blossom, white musk' },
    desc: { es: 'La primera luz sobre el paseo marítimo.', ru: 'Первый свет над набережной.', en: 'First light over the seafront.' } },
  { id: 'marea', name: 'Marea Baja', liq: '#7DB8B0', price: 165, cap: 'alabaster', label: ['ALBA', 'EXTRAIT DE PARFUM', 'MAREA BAJA', 'MARBELLA — 50 ML'],
    notes: { es: 'Sal marina, algas, iris', ru: 'Морская соль, водоросли, ирис', en: 'Sea salt, seaweed, iris' },
    desc: { es: 'La orilla cuando el agua se retira.', ru: 'Берег, когда вода отступает.', en: 'The shore as the water pulls back.' } },
  { id: 'cedro', name: 'Cedro Negro', liq: '#6E3414', price: 185, cap: 'onyx', label: ['ALBA', 'EXTRAIT DE PARFUM', 'CEDRO NEGRO', 'MARBELLA — 50 ML'],
    notes: { es: 'Cedro, jara, humo de abedul', ru: 'Кедр, ладанник, берёзовый дым', en: 'Cedar, rockrose, birch smoke' },
    desc: { es: 'Una hoguera apagada en la sierra.', ru: 'Погасший костёр в горах.', en: 'A burnt-out fire in the hills.' } },
  { id: 'jara', name: 'Jara', liq: '#A5481E', price: 175, cap: 'smoke', label: ['ALBA', 'EXTRAIT DE PARFUM', 'JARA', 'MARBELLA — 50 ML'],
    notes: { es: 'Láudano, ámbar, higuera', ru: 'Лабданум, амбра, инжир', en: 'Labdanum, amber, fig leaf' },
    desc: { es: 'Resina caliente en el camino de Istán.', ru: 'Горячая смола на дороге в Истан.', en: 'Warm resin on the road to Istán.' } },
];

let lang = (() => {
  try { const s = localStorage.getItem('alba.lang'); if (s && T[s]) return s; } catch (e) {}
  const n = (navigator.language || 'es').slice(0, 2).toLowerCase();
  return T[n] ? n : (n === 'uk' || n === 'be' || n === 'kk' ? 'ru' : 'en');
})();
const t = (k) => (T[lang] && T[lang][k]) ?? T.es[k] ?? k;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// разбивка заголовков на слова для раскрытия из-под маски
function split(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
}

const COARSE = matchMedia('(pointer: coarse)').matches;
function applyLang() {
  doc.lang = lang;
  $all('[data-i]').forEach(el => {
    let key = el.dataset.i;
    if (key === 'hero.drag' && COARSE) key = 'hero.dragT';
    el.textContent = t(key);
    if (el.classList.contains('split')) split(el);
  });
  $all('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('.cursor-ring span').textContent = t('cur.drag');
  renderCards();
  updateScent(true);
}
$all('.lang button').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang; try { localStorage.setItem('alba.lang', lang); } catch (e) {}
  applyLang();
}));

// ---------------- появление при прокрутке (один раз) ----------------
const io = new IntersectionObserver((ents) => {
  ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
function observeReveals() {
  $all('[data-reveal]').forEach(el => {
    if (RM) el.classList.add('in');
    else if (el.closest('.hero')) setTimeout(() => el.classList.add('in'), 1250); // первый экран — сразу после заставки
    else io.observe(el);
  });
}

// ---------------- шапка ----------------
const bar = $('#top-bar');
let bagN = 0;
try { bagN = parseInt(sessionStorage.getItem('alba.bag') || '0', 10) || 0; } catch (e) {}
$('#bag-n').textContent = bagN;
function addToBag() {
  bagN++; $('#bag-n').textContent = bagN;
  try { sessionStorage.setItem('alba.bag', String(bagN)); } catch (e) {}
  const b = $('.bag'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
let toastT = 0;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200);
}

// ---------------- «Состав» ----------------
const NOTE_KEYS = ['citrus', 'flor', 'wood', 'sea'];
const NOUN = { citrus: 'Luz', flor: 'Azahar', wood: 'Cedro', sea: 'Marea' };
const inputs = [0, 1, 2, 3].map(i => $('#n' + i));
let scene = null;
function weights() {
  const v = inputs.map(i => +i.value);
  const s = v.reduce((a, b) => a + b, 0);
  return s > 0 ? v.map(x => x / s) : [0.25, 0.25, 0.25, 0.25];
}
// название = главная нота + «час дня» по смеси: дерево сдвигает к вечеру, цитрус — к рассвету
function scentName(w) {
  const order = w.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
  const min = Math.round(330 + w[2] * 760 + w[3] * 170 + w[1] * 120 - w[0] * 80);
  const hh = String(Math.floor(min / 60) % 24).padStart(2, '0'), mm = String(min % 60).padStart(2, '0');
  return { name: `${NOUN[NOTE_KEYS[order[0][1]]]} ${hh}:${mm}`, order: order.map(o => NOTE_KEYS[o[1]]) };
}
let nameTimer = 0, lastName = '';
function updateScent(instant) {
  const w = weights();
  inputs.forEach((inp, i) => {
    inp.parentElement.style.setProperty('--p', inp.value + '%');
    $('#o' + i).textContent = Math.round(w[i] * 100) + '%';
  });
  const { name, order } = scentName(w);
  const desc = fill(t('mix.desc'), { a: t('ph.' + order[0]), b: t('ph.' + order[1]), c: t('ph.' + order[2]) });
  $('#scent-desc').textContent = desc;
  const nm = $('#scent-name');
  if (name !== lastName) {
    lastName = name;
    if (instant || RM) nm.textContent = name;
    else {
      clearTimeout(nameTimer); nm.classList.add('swap');
      nameTimer = setTimeout(() => { nm.textContent = name; nm.classList.remove('swap'); }, 180);
    }
  }
  // цвет жидкости в запасной картинке (без WebGL)
  const liq = mixHex(w);
  doc.style.setProperty('--liq', liq);
  if (scene) scene.setMix(w);
}
const LIQ = ['#F2B21E', '#E9A2A6', '#8A3608', '#3FA79C'];
function mixHex(w) {
  const c = [0, 0, 0];
  LIQ.forEach((h, i) => { for (let k = 0; k < 3; k++) c[k] += parseInt(h.slice(1 + k * 2, 3 + k * 2), 16) * w[i]; });
  return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}
inputs.forEach(inp => inp.addEventListener('input', () => updateScent(false)));
const reserveBtn = $('#reserve');
let resT = 0;
reserveBtn.addEventListener('click', () => {
  if (reserveBtn.classList.contains('done')) return;
  reserveBtn.classList.add('done');
  const seal = $('#seal'); seal.classList.remove('on'); void seal.getBoundingClientRect(); seal.classList.add('on');
  addToBag(); toast(fill(t('mix.toast'), { name: lastName }));
  if (scene) scene.burst();
  clearTimeout(resT); resT = setTimeout(() => { reserveBtn.classList.remove('done'); seal.classList.remove('on'); }, 4200);
});

// ---------------- коллекция ----------------
let snaps = null;
function renderCards() {
  const box = $('#cards');
  box.innerHTML = PERFUMES.map((p, i) => `
    <article class="card" data-id="${p.id}">
      <div class="ph">${snaps && snaps[i] ? `<img src="${snaps[i]}" alt="${esc(p.name)}" width="600" height="750">`
        : `<svg viewBox="0 0 200 300" style="--liq:${p.liq}" role="img" aria-label="${esc(p.name)}"><use href="#bottle"/></svg>`}<span class="glare"></span></div>
      <div class="info">
        <h3>${esc(p.name)}</h3>
        <p class="nt">${esc(p.notes[lang])}</p>
        <p class="ds">${esc(p.desc[lang])}</p>
        <div class="buy"><span class="price">${p.price} €</span><button type="button" class="btn ghost add magnet" data-i2="add">${esc(t('coll.add'))}</button></div>
      </div>
    </article>`).join('');
  $all('.card', box).forEach((card, i) => {
    $('.add', card).addEventListener('click', (e) => {
      const b = e.currentTarget; addToBag(); b.textContent = t('coll.added');
      toast(fill(t('coll.toast'), { name: PERFUMES[i].name }));
      setTimeout(() => { b.textContent = t('coll.add'); }, 2000);
    });
    if (FINE && !RM) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.classList.add('tilting');
        card.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    }
  });
  bindMagnets(box);
}

// ---------------- курсор и магнитные кнопки (только мышь) ----------------
function bindMagnets(root = document) {
  if (!FINE || RM) return;
  $all('.magnet', root).forEach(el => {
    if (el.dataset.mg) return; el.dataset.mg = '1';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22, dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
      el.style.setProperty('--mx', dx.toFixed(1) + 'px'); el.style.setProperty('--my', dy.toFixed(1) + 'px');
      if (!el.classList.contains('btn')) el.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); el.style.transform = ''; });
  });
}
function initCursor() {
  if (!FINE || RM) return;
  const cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring');
  let x = -100, y = -100, rx = -100, ry = -100;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    const tg = e.target;
    const drag = tg.closest && tg.closest('[data-cursor="drag"]') && !tg.closest('a,button');
    const link = tg.closest && tg.closest('a,button,input,label');
    cur.classList.toggle('is-label', !!drag);
    cur.classList.toggle('is-link', !drag && !!link);
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.add('is-hidden'));
  document.addEventListener('pointerenter', () => cur.classList.remove('is-hidden'));
  (function loop() {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    requestAnimationFrame(loop);
  })();
}

// ---------------- прокрутка → параметр сцены s ----------------
let anchors = [];
const narrowLayout = () => innerWidth / innerHeight < 0.85; // как в scene.js
function measure() {
  const vh = innerHeight;
  anchors = $all('[data-k]').map(el => {
    const r = el.getBoundingClientRect(); const top = r.top + scrollY;
    const k = +el.dataset.k;
    let a;
    if (k === 0) a = 0;
    else if (el.classList.contains('chapter')) a = narrowLayout() ? top + vh * 0.45 : top + Math.min(r.height, vh * 1.65) * 0.5 - vh * 0.5 + vh * 0.12;
    else if (el.id === 'compose') a = narrowLayout() ? top : top + r.height * 0.5 - vh * 0.5;
    else a = top - vh * 0.1;
    return { k, a };
  }).sort((p, q) => p.k - q.k);
}
function scrollS() {
  const y = scrollY;
  if (!anchors.length) return 0;
  if (y <= anchors[0].a) return 0;
  for (let i = 0; i < anchors.length - 1; i++) {
    const A = anchors[i], B = anchors[i + 1];
    if (y < B.a) return A.k + (y - A.a) / Math.max(1, B.a - A.a) * (B.k - A.k);
  }
  return anchors[anchors.length - 1].k;
}
function onScroll() {
  bar.classList.toggle('is-solid', scrollY > 40);
  if (scene) scene.setScroll(scrollS());
}

// ---------------- 3D ----------------
function quality() {
  const q = new URLSearchParams(location.search).get('q');
  const mobile = COARSE || /iPhone|iPad|Android/i.test(navigator.userAgent) || innerWidth < 760;
  // Safari на iPhone занижает hardwareConcurrency, поэтому для телефонов «слабым» считаем только явно слабое
  const hc = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
  const low = mobile ? (hc <= 2 || mem <= 2) : (hc <= 4 || mem <= 4);
  let count = mobile ? (low ? 18000 : 30000) : (low ? 60000 : 120000);
  if (q === 'low') count = 20000; if (q === 'high') count = 120000;
  return { count, dpr: mobile ? 1.5 : 2, mobile, adaptive: !q, reduced: RM };
}

async function initGL() {
  if (!HAS_GL) return;
  let mod;
  try { mod = await import('./scene.js?v=5'); }
  catch (e) { fallback(); return; }
  try { scene = mod.createScene($('#gl'), quality()); }
  catch (e) { fallback(); return; }
  window.__alba = scene; // для автотестов
  window.__albaGo = (k) => { measure(); const a = anchors.find(x => x.k === k); if (a) scrollTo(0, a.a); };
  updateScent(true);
  measure(); onScroll();
  scene.start();
  if (RM) scene.playIntro(); else setTimeout(() => scene.playIntro(), 950);

  // показывать сцену, только пока виден её участок страницы
  const zone = $('.gl-zone');
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !document.hidden) scene.start(); else scene.stop(); }, { threshold: 0 }).observe(zone);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) scene.stop();
    else if (zone.getBoundingClientRect().bottom > 0) scene.start();
  });

  // указатель: отталкивание частиц (мышь и палец) + параллакс
  const setP = (cx, cy, on) => scene.setPointer(cx / innerWidth * 2 - 1, -(cy / innerHeight * 2 - 1), on);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') setP(e.clientX, e.clientY, true); }, { passive: true });
  document.addEventListener('pointerleave', () => scene.release());
  addEventListener('touchstart', (e) => { const p = e.touches[0]; if (p) setP(p.clientX, p.clientY, true); }, { passive: true });
  addEventListener('touchmove', (e) => { const p = e.touches[0]; if (p) setP(p.clientX, p.clientY, true); }, { passive: true });
  addEventListener('touchend', () => scene.release(), { passive: true });

  // вращение флакона: горизонтальное перетаскивание в первом экране (вертикаль остаётся прокрутке)
  const hero = $('.hero');
  let sx = 0, sy = 0, lx = 0, lt = 0, mode = 0, pid = null;
  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a,button')) return;
    pid = e.pointerId; sx = lx = e.clientX; sy = e.clientY; lt = performance.now(); mode = 0;
  });
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (mode === 0 && Math.hypot(dx, dy) > 6) {
      mode = Math.abs(dx) > Math.abs(dy) * 1.1 ? 1 : 2;
      if (mode === 1) { scene.dragStart(); hero.classList.add('dragging'); try { hero.setPointerCapture(pid); } catch (er) {} }
    }
    if (mode === 1) { const now = performance.now(); scene.dragBy(e.clientX - lx, (now - lt) / 1000); lx = e.clientX; lt = now; }
  });
  const end = (e) => { if (e.pointerId !== pid) return; if (mode === 1) { scene.dragEnd(); hero.classList.remove('dragging'); } pid = null; mode = 0; };
  hero.addEventListener('pointerup', end); hero.addEventListener('pointercancel', end);

  // снимки флакона для карточек — после заставки, в свободное время
  const takeSnaps = () => {
    try {
      const w = COARSE ? 480 : 600;
      snaps = scene.snapshots(PERFUMES.map(p => ({ liq: p.liq, cap: p.cap, label: p.label })), w, Math.round(w * 1.25));
      renderCards();
    } catch (e) { /* остаются SVG-флаконы */ }
  };
  const fontsOk = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  setTimeout(() => fontsOk.then(() => ('requestIdleCallback' in window ? requestIdleCallback(takeSnaps, { timeout: 1500 }) : takeSnaps())), RM ? 200 : 1900);
}
function fallback() {
  doc.classList.remove('gl'); doc.classList.add('no-gl'); scene = null;
}

// ---------------- запуск ----------------
applyLang();
observeReveals();
bindMagnets();
initCursor();
addEventListener('scroll', onScroll, { passive: true });
let rzT = 0;
addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { measure(); if (scene) { scene.resize(); onScroll(); } }, 120); });
addEventListener('load', () => { measure(); onScroll(); });
if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
setTimeout(() => $('.intro-screen') && $('.intro-screen').remove(), 1800);
initGL();
