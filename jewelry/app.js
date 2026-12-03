/* NOCTIS — сайт-короткометражка: сцены, свет, звук, интерфейс RU/EN (концепт, компания вымышлена) */
(function () {
  'use strict';
  var D = window.NOCTIS_DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var html = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var MOBILE = window.matchMedia('(max-width:860px)').matches;
  var HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  if (RM || !HAS_GSAP) html.classList.add('rm');
  if (RM) RM = true;
  if (FINE && !RM) html.classList.add('has-cur');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var NOMOTION = RM || !HAS_GSAP;

  /* ---------- тексты ---------- */
  var T = {
    ru: {
      'pre.cap': 'Фильм в шести кадрах', 'pre.enter': 'Войти', 'pre.hint': 'Со звуком. Так задумано.',
      'nav.coll': 'Коллекции', 'nav.craft': 'Ремесло', 'nav.jw': 'Украшения', 'nav.book': 'Запись',
      'hero.pre': 'Дом представляет', 'hero.sub': 'Короткометражный фильм о <em>рубине</em>', 'hero.tag': 'Haute Joaillerie · Основан в 1897', 'hero.scroll': 'Листайте',
      'sc.night': 'Кадр I · Ночь', 'sc.light': 'Кадр II · Свет', 'sc.craft': 'Кадр III · Ремесло', 'sc.coll': 'Кадр IV · Коллекции',
      'man.s1': 'год основания дома', 'man.s2': 'ручной оправы на одно кольцо', 'man.s3': 'камень без двойника',
      'man.text': 'Мы не создаём украшения. Мы *ловим свет*, который камень хранил миллионы лет в темноте, и учим его *говорить*. Каждый NOCTIS — одна ночь работы мастера, один камень без двойника и *тишина*, в которой он вспыхивает.',
      'light.h': 'Серебро живёт там, где его видят',
      'light.hint.fine': 'Ведите курсором: свет открывает камни', 'light.hint.touch': 'Проведите пальцем: свет открывает камни',
      'shots': [
        ['Камень', 'Сырой рубин при свече: мутный, шершавый, ничего не обещает. Мастер слушает, где в нём живёт свет.', '00:01:48:00'],
        ['Огранка', 'Пятьдесят семь граней, каждая под своим углом. Грань за гранью камень отдаёт тьму и забирает огонь.', '00:02:06:14'],
        ['Оправа', 'Платиновые крапаны берут камень в руки. Тридцать восемь часов вручную, пока свет не перестанет выходить из-под металла.', '00:02:31:08'],
        ['Тишина', 'Последний взгляд перед тем, как изделие уйдёт к хозяйке. Дальше камень говорит сам.', '00:02:54:20']
      ],
      'jw.eye': 'Кадр V · Украшения', 'jw.h': 'Избранное', 'jw.all': 'Все', 'jw.ring': 'Кольца', 'jw.ear': 'Серьги', 'jw.neck': 'Колье',
      'jw.from': 'от', 'jw.req': 'Запросить', 'jw.ct': 'ct',
      'cred': [['Дом NOCTIS представляет', 'Рубин', 'h'], ['Камень', 'Рубин «голубиная кровь»'], ['Огранка', '57 граней, одна ночь'], ['Оправа', 'Платина 950, 38 часов вручную'], ['Свет', 'Одна свеча'], ['Музыка', 'Тишина'], ['Режиссёр', 'Мастер, который не спит']],
      'cred.fic': 'Дом NOCTIS · концепт, компания вымышлена', 'cred.cta': 'Записаться на встречу',
      'book.eye': 'Консультация', 'book.h': 'Встреча <em>при свече</em>', 'book.lead': 'Приватный салон, один мастер и ваши камни. Оставьте контакт — мы подтвердим время в течение суток.',
      'book.l1': 'Длительность', 'book.l1v': '60–90 минут', 'book.l2': 'Стоимость', 'book.l2v': 'Бесплатно', 'book.l3': 'Салоны',
      'f.name': 'Имя', 'f.con': 'Телефон или e-mail', 'f.int': 'Интересует', 'f.o0': 'Выберите…', 'f.o1': 'Кольцо', 'f.o2': 'Серьги', 'f.o3': 'Колье', 'f.o4': 'Индивидуальный заказ',
      'f.date': 'Желаемая дата', 'f.msg': 'Пожелания', 'f.chk': 'Согласен на обработку данных (демо: данные никуда не отправляются)', 'f.send': 'Записаться', 'f.note': 'Концепт: форма не отправляет данные.',
      'f.e.name': 'Укажите имя (от 2 букв)', 'f.e.con': 'Введите телефон или e-mail', 'f.e.int': 'Выберите вариант', 'f.e.date': 'Дата не может быть в прошлом',
      'ok.h': 'Мы ждём вас', 'ok.p': 'Заявка принята. Куратор свяжется с вами в течение суток.', 'ok.again': 'Новая заявка',
      'ft.h1': 'Дом', 'ft.p': 'Ювелирный дом NOCTIS. Каждое изделие создаётся ночью, по одному, в мастерской на Рингштрассе.', 'ft.h2': 'Разделы', 'ft.h3': 'Салоны', 'ft.fic': 'Концепт, компания вымышлена',
      'snd': 'Звук', 'snd.on': 'Звук вкл', 'snd.off': 'Звук выкл'
    },
    en: {
      'pre.cap': 'A film in six scenes', 'pre.enter': 'Enter', 'pre.hint': 'With sound. As intended.',
      'nav.coll': 'Collections', 'nav.craft': 'Craft', 'nav.jw': 'Jewellery', 'nav.book': 'Book',
      'hero.pre': 'The House presents', 'hero.sub': 'A short film about a <em>ruby</em>', 'hero.tag': 'Haute Joaillerie · Est. 1897', 'hero.scroll': 'Scroll',
      'sc.night': 'Scene I · Night', 'sc.light': 'Scene II · Light', 'sc.craft': 'Scene III · Craft', 'sc.coll': 'Scene IV · Collections',
      'man.s1': 'year the house was founded', 'man.s2': 'of hand setting for one ring', 'man.s3': 'stone with no twin',
      'man.text': 'We do not make jewellery. We catch the *light* a stone has kept in darkness for millions of years and teach it to *speak*. Every NOCTIS is one night of a master’s work, one stone with no twin, and the *silence* in which it ignites.',
      'light.h': 'Silver lives where it is seen',
      'light.hint.fine': 'Move the cursor: light reveals the stones', 'light.hint.touch': 'Drag a finger: light reveals the stones',
      'shots': [
        ['The stone', 'A raw ruby by candlelight: cloudy, rough, promising nothing. The master listens for where its light lives.', '00:01:48:00'],
        ['The cut', 'Fifty-seven facets, each at its own angle. Facet by facet the stone gives up the dark and takes on fire.', '00:02:06:14'],
        ['The setting', 'Platinum claws take the stone in their hands. Thirty-eight hours by hand, until no light escapes from under the metal.', '00:02:31:08'],
        ['Silence', 'One last look before the piece goes to its owner. From here the stone speaks for itself.', '00:02:54:20']
      ],
      'jw.eye': 'Scene V · Jewellery', 'jw.h': 'Selected', 'jw.all': 'All', 'jw.ring': 'Rings', 'jw.ear': 'Earrings', 'jw.neck': 'Necklaces',
      'jw.from': 'from', 'jw.req': 'Enquire', 'jw.ct': 'ct',
      'cred': [['The House of NOCTIS presents', 'Ruby', 'h'], ['Stone', 'Pigeon-blood ruby'], ['Cut', '57 facets, one night'], ['Setting', 'Platinum 950, 38 hours by hand'], ['Light', 'A single candle'], ['Music', 'Silence'], ['Directed by', 'A master who does not sleep']],
      'cred.fic': 'House of NOCTIS · concept, the company is fictional', 'cred.cta': 'Book a meeting',
      'book.eye': 'Consultation', 'book.h': 'A meeting <em>by candlelight</em>', 'book.lead': 'A private salon, one master and your stones. Leave a contact and we will confirm a time within a day.',
      'book.l1': 'Duration', 'book.l1v': '60–90 minutes', 'book.l2': 'Fee', 'book.l2v': 'Free', 'book.l3': 'Salons',
      'f.name': 'Name', 'f.con': 'Phone or e-mail', 'f.int': 'Interested in', 'f.o0': 'Choose…', 'f.o1': 'Ring', 'f.o2': 'Earrings', 'f.o3': 'Necklace', 'f.o4': 'Bespoke commission',
      'f.date': 'Preferred date', 'f.msg': 'Wishes', 'f.chk': 'I agree to data processing (demo: nothing is sent anywhere)', 'f.send': 'Book', 'f.note': 'Concept: this form does not send data.',
      'f.e.name': 'Enter a name (2+ letters)', 'f.e.con': 'Enter a phone or e-mail', 'f.e.int': 'Choose an option', 'f.e.date': 'The date cannot be in the past',
      'ok.h': 'We await you', 'ok.p': 'Request received. A curator will contact you within a day.', 'ok.again': 'New request',
      'ft.h1': 'House', 'ft.p': 'NOCTIS jewellery house. Every piece is made at night, one at a time, in the atelier on the Ringstrasse.', 'ft.h2': 'Sections', 'ft.h3': 'Salons', 'ft.fic': 'Concept, the company is fictional',
      'snd': 'Sound', 'snd.on': 'Sound on', 'snd.off': 'Sound off'
    }
  };
  var lang = 'ru';
  try { lang = localStorage.getItem('noctis-lang') || 'ru'; } catch (e) {}
  if (!T[lang]) lang = 'ru';
  var tr = function (k) { return T[lang][k]; };

  /* ---------- таймкод ---------- */
  function pad(n, l) { n = String(n); while (n.length < (l || 2)) n = '0' + n; return n; }
  function tcStr(sec) { sec = Math.max(0, sec); var f = Math.floor((sec % 1) * 24); var s = Math.floor(sec) % 60, m = Math.floor(sec / 60) % 60, h = Math.floor(sec / 3600); return pad(h) + ':' + pad(m) + ':' + pad(s) + ':' + pad(f); }

  /* ---------- DOM из данных ---------- */
  var collTrack = $('#collTrack');
  D.collections.forEach(function (c, i) {
    var p = document.createElement('article'); p.className = 'panel';
    p.innerHTML = '<div class="num" aria-hidden="true">0' + (i + 1) + '</div>' +
      '<div class="fr"><img src="' + c.img + '-1600.webp" srcset="' + c.img + '-800.webp 800w, ' + c.img + '-1600.webp 1600w" sizes="(max-width:860px) 80vw, 48vw" alt="" loading="lazy" style="object-position:' + c.pos + '"></div>' +
      '<div class="tx"><div class="tg"></div><h3></h3><p></p><div class="mt"></div></div>';
    collTrack.appendChild(p);
  });
  var shotsEl = $('#shots');
  var SHOT_IMG = ['img/shot-raw', 'img/shot-cut', 'img/shot-set', 'img/shot-heart'];
  SHOT_IMG.forEach(function (src, i) {
    var s = document.createElement('div'); s.className = 'shot';
    s.innerHTML = '<img src="' + src + '-1600.webp" srcset="' + src + '-800.webp 800w, ' + src + '-1600.webp 1600w" sizes="100vw" alt="" loading="lazy">' +
      '<div class="rt" aria-hidden="true">0' + (i + 1) + '</div><div class="cap"><div class="tcx"></div><h3></h3><p></p></div>';
    shotsEl.appendChild(s);
  });
  var cardsEl = $('#cards');
  D.products.forEach(function (pr, i) {
    var a = document.createElement('article'); a.className = 'card'; a.dataset.type = pr.type; a.dataset.id = pr.id;
    a.innerHTML = '<div class="md"><div class="rv"><img src="' + pr.img + '-800.webp" srcset="' + pr.img + '-800.webp 800w, ' + pr.img + '-1600.webp 1600w" sizes="(max-width:860px) 46vw, 30vw" alt="" loading="lazy" style="object-position:' + pr.pos + '"></div>' +
      '<span class="num">0' + (i + 1) + '</span><div class="det"><small></small><p></p><button class="btn" type="button"></button></div></div>' +
      '<div class="info"><h3></h3><b></b><span></span></div>';
    cardsEl.appendChild(a);
    $('.btn', a).addEventListener('click', function () { enquire(pr); });
  });
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

  /* ---------- язык ---------- */
  var words = [];
  function buildWords() {
    var box = $('#manText'); box.textContent = ''; words = [];
    box.setAttribute('aria-label', tr('man.text').replace(/\*/g, ''));
    tr('man.text').split(/(\*[^*]+\*)/).forEach(function (part) {
      var hl = part.charAt(0) === '*';
      if (!hl && /^[.,;:!?]/.test(part) && box.lastChild && box.lastChild.nodeType === 3) box.removeChild(box.lastChild);
      part.replace(/\*/g, '').split(/\s+/).filter(Boolean).forEach(function (w) {
        var s = document.createElement('span'); s.className = 'w' + (hl ? ' hl' : ''); s.textContent = w; s.setAttribute('aria-hidden', 'true');
        box.appendChild(s); box.appendChild(document.createTextNode(' ')); words.push(s);
      });
    });
    setWords(wordsP);
  }
  var wordsP = NOMOTION ? 1 : 0;
  function setWords(p) {
    wordsP = p; var n = words.length, pos = p / 0.8 * n;
    for (var i = 0; i < n; i++) words[i].style.opacity = (0.12 + 0.88 * clamp(pos - i + 1, 0, 1)).toFixed(3);
  }
  function buildCredits() {
    var c = $('#credits'); c.textContent = '';
    tr('cred').forEach(function (r) {
      var d = document.createElement('div'); d.className = 'row' + (r[2] ? ' ' + r[2] : '');
      var s = document.createElement('small'); s.textContent = r[0]; var b = document.createElement('b'); b.textContent = r[1];
      d.appendChild(s); d.appendChild(b); c.appendChild(d);
    });
    var f = document.createElement('div'); f.className = 'fic'; f.textContent = tr('cred.fic'); c.appendChild(f);
    var btn = document.createElement('a'); btn.className = 'btn solid'; btn.href = '#consult'; btn.textContent = tr('cred.cta');
    btn.addEventListener('click', function (e) { e.preventDefault(); goTo('#consult'); }); c.appendChild(btn);
  }
  function applyLang(l, silent) {
    lang = l; html.lang = l;
    try { localStorage.setItem('noctis-lang', l); } catch (e) {}
    $$('[data-i18n]').forEach(function (el) { var v = T[l][el.dataset.i18n]; if (v != null) el.textContent = v; });
    $$('[data-i18n-html]').forEach(function (el) { var v = T[l][el.dataset.i18nHtml]; if (v != null) el.innerHTML = v; });
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    $('#lightHint').textContent = tr(FINE ? 'light.hint.fine' : 'light.hint.touch');
    $$('.panel').forEach(function (p, i) { var c = D.collections[i][l]; $('.tg', p).textContent = c.tag; $('h3', p).textContent = c.name; $('p', p).textContent = c.text; $('.mt', p).textContent = c.meta; $('.fr img', p).alt = c.name; });
    $$('.shot').forEach(function (s, i) { var t = tr('shots')[i]; $('h3', s).textContent = t[0]; $('p', s).textContent = t[1]; $('.tcx', s).textContent = t[2]; });
    $$('.card').forEach(function (a, i) {
      var pr = D.products[i], t = pr[l];
      $('h3', a).textContent = t.name; $('.info span', a).textContent = t.kind; $('.info b', a).textContent = tr('jw.from') + ' €' + fmt(pr.price);
      $('small', a).textContent = pr.carat + ' ' + tr('jw.ct'); $('.det p', a).textContent = t.mat + '. ' + t.note;
      $('.btn', a).textContent = tr('jw.req'); $('.md img', a).alt = t.name + ' — ' + t.kind;
    });
    buildWords(); buildCredits(); updateSndLabel();
    if (!silent && HAS_GSAP) setTimeout(function () { ScrollTrigger.refresh(); }, 60);
  }
  $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.lang !== lang) applyLang(b.dataset.lang); }); });

  /* ---------- форма ---------- */
  var form = $('#form');
  function enquire(pr) {
    $('#fInt').value = pr.type; $('#fMsg').value = pr[lang].name + ' — ' + pr[lang].kind;
    goTo('#consult');
  }
  function setErr(id, bad) { var f = $(id).closest('.fld'); if (f) f.classList.toggle('err', bad); }
  $('#fDate').min = new Date().toISOString().slice(0, 10);
  function validate() {
    var name = $('#fName').value.trim(), con = $('#fCon').value.trim(), it = $('#fInt').value, dt = $('#fDate').value;
    var okName = name.replace(/[^A-Za-zА-Яа-яЁё]/g, '').length >= 2;
    var okCon = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(con) || con.replace(/\D/g, '').length >= 7 && /^[+\d][\d\s()\-]+$/.test(con);
    var okInt = !!it, okDate = !dt || dt >= $('#fDate').min;
    var okChk = $('#fChk').checked;
    setErr('#fName', !okName); setErr('#fCon', !okCon); setErr('#fInt', !okInt); setErr('#fDate', !okDate);
    $('#fChkL').classList.toggle('err', !okChk);
    var first = !okName ? '#fName' : !okCon ? '#fCon' : !okInt ? '#fInt' : !okDate ? '#fDate' : !okChk ? '#fChk' : null;
    if (first) $(first).focus();
    return !first;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    var sel = $('#fInt'); var parts = [$('#fName').value.trim(), $('#fCon').value.trim(), sel.options[sel.selectedIndex].textContent];
    if ($('#fDate').value) parts.push($('#fDate').value);
    var sum = $('#okSum'); sum.textContent = ''; parts.forEach(function (p) { var d = document.createElement('div'); d.textContent = p; sum.appendChild(d); });
    form.classList.add('done'); $('#ok').focus({ preventScroll: true });
    if (HAS_GSAP && !RM) gsap.fromTo('#ok > *', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' });
    if (HAS_GSAP) ScrollTrigger.refresh();
  });
  ['#fName', '#fCon', '#fInt', '#fDate'].forEach(function (id) { $(id).addEventListener('input', function () { var f = $(id).closest('.fld'); if (f) f.classList.remove('err'); }); });
  $('#fChk').addEventListener('change', function () { $('#fChkL').classList.remove('err'); });
  $('#okReset').addEventListener('click', function () { form.reset(); form.classList.remove('done'); $$('.err', form).forEach(function (n) { n.classList.remove('err'); }); $('#fName').focus(); if (HAS_GSAP) ScrollTrigger.refresh(); });

  /* ---------- фильтр ---------- */
  $$('.chip').forEach(function (ch) {
    ch.addEventListener('click', function () {
      $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === ch)); });
      var f = ch.dataset.f, shown = [];
      $$('.card').forEach(function (a) { var on = f === 'all' || a.dataset.type === f; a.style.display = on ? '' : 'none'; if (on) shown.push(a); });
      if (HAS_GSAP && !RM) {
        gsap.fromTo(shown, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
        gsap.fromTo(shown.map(function (a) { return $('.rv', a); }), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1, stagger: 0.08, ease: 'power4.out', clearProps: 'clipPath' });
        shown.forEach(function (a) { a.classList.remove('sh'); void a.offsetWidth; a.classList.add('sh'); });
      }
      if (HAS_GSAP) setTimeout(function () { ScrollTrigger.refresh(); }, 100);
    });
  });

  /* ---------- летербокс ---------- */
  var B = { h: 0 };
  function thinBar() {
    var vh = innerHeight, vw = innerWidth;
    if (vh > vw) return Math.round(vh * 0.046);
    return Math.round(Math.max(vh * 0.045, Math.min((vh - vw / 2.39) / 2, vh * 0.11)));
  }
  var barT = $('#barT'), barB = $('#barB');
  function applyBars() {
    var k = clamp(B.h / (innerHeight / 2), 0, 1);
    barT.style.transform = 'scaleY(' + k + ')'; barB.style.transform = 'scaleY(' + k + ')';
  }
  barT.style.transformOrigin = '50% 0'; barB.style.transformOrigin = '50% 100%';
  function setBarVar() { html.style.setProperty('--bar', thinBar() + 'px'); }
  setBarVar();
  function barsTo(px, dur) {
    if (NOMOTION) { B.h = thinBar(); applyBars(); return; }
    gsap.to(B, { h: px, duration: dur == null ? 1.2 : dur, ease: 'power3.inOut', overwrite: true, onUpdate: applyBars });
  }
  B.h = NOMOTION ? thinBar() : innerHeight / 2; applyBars();

  /* ---------- ввод: курсор, касание, гироскоп ---------- */
  var ptr = { x: innerWidth / 2, y: innerHeight / 2, sx: innerWidth / 2, sy: innerHeight / 2, rx: -100, ry: -100, cx: -100, cy: -100, last: -1e9 };
  var gyro = { on: false, x: 0, y: 0, last: -1e9 };
  function setPtr(x, y) { ptr.x = x; ptr.y = y; ptr.rx = x; ptr.ry = y; ptr.last = performance.now(); }
  window.addEventListener('pointermove', function (e) { setPtr(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('pointerdown', function (e) { setPtr(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t) setPtr(t.clientX, t.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) setPtr(t.clientX, t.clientY); }, { passive: true });
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    gyro.on = true; gyro.x = clamp(e.gamma / 30, -1, 1); gyro.y = clamp((e.beta - 45) / 30, -1, 1); gyro.last = performance.now();
  });
  function askGyro() {
    var DO = window.DeviceOrientationEvent;
    if (DO && typeof DO.requestPermission === 'function') { try { DO.requestPermission().catch(function () {}); } catch (e) {} }
  }
  var cur = $('.cur');
  document.addEventListener('pointerover', function (e) { var t = e.target.closest && e.target.closest('a,button,.card,.chip,input,select,textarea,label'); cur.classList.toggle('hov', !!t); });
  var dimEl = $('#dim'), glowEl = $('#lglow'), revEl = $('#rev');

  /* ---------- зерно ---------- */
  var gc = $('#grain'), gx = gc.getContext('2d'), GS = MOBILE ? 128 : 256, GD = MOBILE ? 2.2 : 2;
  var tile = document.createElement('canvas'); tile.width = tile.height = GS;
  var tx2 = tile.getContext('2d'), gid = tx2.createImageData(GS, GS), gpat = null;
  function fitGrain() { gc.width = Math.ceil(innerWidth / GD); gc.height = Math.ceil(innerHeight / GD); gpat = null; }
  function drawGrain() {
    var d = gid.data, n = d.length;
    for (var i = 0; i < n; i += 4) { var r = Math.random(); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = r * r * r * 190; }
    tx2.putImageData(gid, 0, 0);
    if (!gpat) gpat = gx.createPattern(tile, 'repeat');
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, gc.width, gc.height);
    gx.setTransform(1, 0, 0, 1, -Math.floor(Math.random() * GS), -Math.floor(Math.random() * GS));
    gx.fillStyle = gpat; gx.fillRect(0, 0, gc.width + GS, gc.height + GS);
  }
  fitGrain(); drawGrain();
  if (RM) gc.style.opacity = '.07';

  /* ---------- частицы: пыль и искры ---------- */
  var vis = { night: false, light: false, craft: false };
  var dust = $('#dust'), dg = dust.getContext('2d'), sparks = $('#sparks'), sg = sparks.getContext('2d');
  var DPR = Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 1.75);
  var P = [], SP = [];
  var NP = MOBILE ? 38 : 90;
  function fitCanvas(c) { c.width = Math.round(c.clientWidth * DPR) || 2; c.height = Math.round(c.clientHeight * DPR) || 2; }
  function fitAll() { fitCanvas(dust); fitCanvas(sparks); }
  function mkDust() { return { x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, vx: (Math.random() - 0.3) * 0.012, vy: 0.004 + Math.random() * 0.012, ph: Math.random() * 6.28, hot: Math.random() < 0.35 }; }
  for (var pi = 0; pi < NP; pi++) P.push(mkDust());
  function drawDust(t, dt) {
    var w = dust.width, h = dust.height; dg.clearRect(0, 0, w, h);
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); } if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
      /* луч: диагональ от верхнего правого угла */
      var bx = 0.82 - p.y * 0.42, d = Math.abs(p.x - bx), inb = Math.exp(-(d * d) / 0.012);
      var a = (0.1 + 0.9 * inb) * (0.4 + 0.6 * Math.sin(t * 1.3 + p.ph) * 0.5 + 0.3) * 0.8;
      dg.fillStyle = p.hot ? 'rgba(255,170,185,' + a.toFixed(3) + ')' : 'rgba(225,232,248,' + a.toFixed(3) + ')';
      dg.beginPath(); dg.arc(p.x * w, p.y * h, p.r * DPR, 0, 6.283); dg.fill();
    }
  }
  var spawnAcc = 0;
  function drawSparks(dt, prog) {
    var w = sparks.width, h = sparks.height; sg.clearRect(0, 0, w, h);
    spawnAcc += dt * (MOBILE ? 16 : 34);
    var ox = w * (0.52 + 0.12 * Math.sin(prog * 8)), oy = h * 0.66;
    while (spawnAcc > 1 && SP.length < (MOBILE ? 30 : 70)) {
      spawnAcc -= 1;
      SP.push({ x: ox + (Math.random() - 0.5) * w * 0.12, y: oy, vx: (Math.random() - 0.5) * 120 * DPR, vy: -(40 + Math.random() * 190) * DPR, life: 0, max: 0.7 + Math.random() * 1.1, r: (0.7 + Math.random() * 1.5) * DPR });
    }
    spawnAcc = Math.min(spawnAcc, 3);
    sg.globalCompositeOperation = 'lighter';
    for (var i = SP.length - 1; i >= 0; i--) {
      var s = SP[i]; s.life += dt; if (s.life > s.max) { SP.splice(i, 1); continue; }
      s.vy += 90 * DPR * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.99;
      var k = 1 - s.life / s.max;
      sg.fillStyle = 'rgba(255,' + Math.round(110 + 90 * k) + ',' + Math.round(110 + 60 * k) + ',' + (k * 0.85).toFixed(3) + ')';
      sg.beginPath(); sg.arc(s.x, s.y, s.r * (0.5 + k), 0, 6.283); sg.fill();
    }
    sg.globalCompositeOperation = 'source-over';
  }

  /* ---------- звук: ambient на WebAudio ---------- */
  var au = { ctx: null, master: null, on: false, pings: 0 };
  var sndBtn = $('#snd');
  function updateSndLabel() { $('#sndT').textContent = tr(au.on ? 'snd.on' : 'snd.off'); sndBtn.setAttribute('aria-label', tr('snd')); sndBtn.setAttribute('aria-pressed', String(au.on)); }
  function buildAudio() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    var ctx = au.ctx = new AC();
    var master = au.master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.7;
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.045; lg.gain.value = 220; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    var bus = ctx.createGain(); bus.gain.value = 0.9; bus.connect(lp);
    /* «комната»: шумовой импульс */
    var len = Math.floor(ctx.sampleRate * 3.2), ib = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = ib.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    var conv = ctx.createConvolver(); conv.buffer = ib; var wet = ctx.createGain(); wet.gain.value = 0.7;
    lp.connect(master); lp.connect(conv); conv.connect(wet); wet.connect(master);
    [[55, 'sine', 0.34, -4], [82.41, 'sine', 0.22, 5], [110, 'triangle', 0.1, -7], [164.81, 'sine', 0.07, 6], [55.3, 'triangle', 0.08, 9]].forEach(function (o, k) {
      var os = ctx.createOscillator(), g = ctx.createGain(); os.type = o[1]; os.frequency.value = o[0]; os.detune.value = o[3]; g.gain.value = o[2];
      var tl = ctx.createOscillator(), tg = ctx.createGain(); tl.frequency.value = 0.05 + k * 0.021; tg.gain.value = o[2] * 0.45; tl.connect(tg); tg.connect(g.gain); tl.start();
      os.connect(g); g.connect(bus); os.start();
    });
    /* воздух */
    var nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0); for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
    var ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true; var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.8;
    var ng = ctx.createGain(); ng.gain.value = 0.02; var bl = ctx.createOscillator(), bg = ctx.createGain(); bl.frequency.value = 0.07; bg.gain.value = 380; bl.connect(bg); bg.connect(bp.frequency); bl.start();
    ns.connect(bp); bp.connect(ng); ng.connect(bus); ns.start();
    return true;
  }
  function ping() {
    if (!au.ctx || !au.on) return;
    var ctx = au.ctx, f = [880, 1174.66, 1318.5, 1760][Math.floor(Math.random() * 4)], t = ctx.currentTime;
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + 4.5);
    o.connect(g); g.connect(au.master); o.start(t); o.stop(t + 4.6);
  }
  function pingLoop() { ping(); setTimeout(pingLoop, 7000 + Math.random() * 7000); }
  function setSound(on) {
    if (on && !au.ctx) { if (!buildAudio()) return; setTimeout(pingLoop, 3500); }
    au.on = on;
    if (au.ctx) {
      if (on && au.ctx.state === 'suspended') au.ctx.resume();
      var t = au.ctx.currentTime; au.master.gain.cancelScheduledValues(t); au.master.gain.setValueAtTime(au.master.gain.value, t);
      au.master.gain.linearRampToValueAtTime(on ? 0.5 : 0, t + (on ? 2.5 : 0.6));
    }
    updateSndLabel();
  }
  sndBtn.addEventListener('click', function () { setSound(!au.on); });

  /* ---------- скролл ---------- */
  var lenis = null;
  function goTo(sel) {
    var el = $(sel); if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 2.2, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }
  $$('[data-go]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); goTo(a.dataset.go); }); });

  /* ---------- главный цикл ---------- */
  var scrollSec = 0, lastGrain = 0, lastTc = '', craftProg = 0, tStart = performance.now();
  function frame(time, dtMs) {
    var now = performance.now(), dt = Math.min(0.05, (dtMs || 16) / 1000);
    /* свет: курсор / палец / гироскоп / автодрейф */
    var tx = ptr.x, ty = ptr.y;
    if (now - ptr.last > 2600) {
      if (gyro.on && now - gyro.last < 1500) { tx = innerWidth * (0.5 + gyro.x * 0.45); ty = innerHeight * (0.5 + gyro.y * 0.4); }
      else { var t = (now - tStart) / 1000; tx = innerWidth * (0.5 + 0.3 * Math.sin(t * 0.5)); ty = innerHeight * (0.5 + 0.2 * Math.sin(t * 0.83 + 1)); }
    }
    var k = ptr.last > now - 2600 ? 0.22 : 0.05;
    ptr.sx += (tx - ptr.sx) * k; ptr.sy += (ty - ptr.sy) * k;
    var tr3 = 'translate3d(' + ptr.sx.toFixed(1) + 'px,' + ptr.sy.toFixed(1) + 'px,0)';
    dimEl.style.transform = tr3; glowEl.style.transform = tr3;
    if (FINE) { ptr.cx += (ptr.rx - ptr.cx) * 0.25; ptr.cy += (ptr.ry - ptr.cy) * 0.25; cur.style.transform = 'translate3d(' + ptr.cx.toFixed(1) + 'px,' + ptr.cy.toFixed(1) + 'px,0)'; }
    if (vis.light) { var r = revEl.parentNode.getBoundingClientRect(); revEl.style.setProperty('--lx', (ptr.sx - r.left).toFixed(1) + 'px'); revEl.style.setProperty('--ly', (ptr.sy - r.top).toFixed(1) + 'px'); }
    if (NOMOTION) return;
    if (now - lastGrain > 83) { lastGrain = now; drawGrain(); }
    if (vis.night) drawDust(time, dt);
    if (vis.craft) drawSparks(dt, craftProg);
    /* таймкод */
    var s = tcStr(scrollSec + 0); var fr = Math.floor((now / 1000 * 24) % 24);
    var str = s.slice(0, 9) + pad(fr);
    if (str !== lastTc) { lastTc = str; $('#tc').textContent = str; }
  }

  /* ---------- сцены ---------- */
  function setupMotion() {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (!RM && window.Lenis) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      lenis.stop();
    }
    gsap.ticker.add(frame);
    var vh = function () { return innerHeight; };
    var K = MOBILE ? 0.85 : 1;

    var nav = $('#nav'), lastY = 0;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) {
      var y = s.scroll(); nav.classList.toggle('hide', y > lastY && y > 300); lastY = y; scrollSec = s.progress * 270;
    } });

    /* 1 Титры: уход камеры */
    var hs = { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('#hero h1', { scale: 1.3, opacity: 0, ease: 'none', scrollTrigger: hs });
    gsap.to('#hero .bgimg', { scale: 1.25, ease: 'none', scrollTrigger: hs });
    gsap.to('#hero .pre-t,#hero .sub,#hero .tag,#hero .scroll', { opacity: 0, y: -30, ease: 'none', scrollTrigger: { trigger: '#hero', start: '5% top', end: '35% top', scrub: true } });

    /* 2 Ночь */
    var nw = { p: 0 };
    var nt = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#night', pin: true, scrub: 0.8, start: 'top top', end: function () { return '+=' + Math.round(vh() * 2.2 * K); }, invalidateOnRefresh: true } });
    nt.fromTo('#night .bgimg', { scale: 1.05, xPercent: 2 }, { scale: 1.32, xPercent: -4, duration: 3 }, 0)
      .fromTo('#night .beam', { opacity: 0.5 }, { opacity: 1, duration: 1.5 }, 0)
      .to(nw, { p: 1, duration: 2.4, onUpdate: function () { setWords(nw.p); } }, 0.1)
      .fromTo('#night .stats', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, 2.3)
      .to({}, { duration: 0.3 }, 2.8);

    /* 3 Свет */
    var lt = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#light', pin: true, scrub: 0.6, start: 'top top', end: function () { return '+=' + Math.round(vh() * 1.8 * K); }, invalidateOnRefresh: true } });
    lt.fromTo('#light .bgimg', { scale: 1.08 }, { scale: 1.2, duration: 3 }, 0)
      .fromTo('#flare', { x: '-30vw' }, { x: '150vw', duration: 1.6 }, 0.9)
      .fromTo('#flare', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.9)
      .to('#flare', { opacity: 0, duration: 0.5 }, 2.0)
      .to('#lightHint', { opacity: 0, duration: 0.4 }, 2.4)
      .to({}, { duration: 0.2 }, 3);

    /* 4 Ремесло: монтажные склейки */
    var shots = $$('.shot'), wipes = [null, ['inset(0% 0% 0% 100%)', 'inset(0% 0% 0% 0%)'], ['circle(0% at 50% 55%)', 'circle(80% at 50% 55%)'], ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']];
    shots.forEach(function (s, i) { s.style.zIndex = i + 1; });
    var ct = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#craft', pin: true, scrub: 0.7, start: 'top top', end: function () { return '+=' + Math.round(vh() * 4.4 * K); }, invalidateOnRefresh: true, onUpdate: function (s) { craftProg = s.progress; } } });
    shots.forEach(function (s, i) {
      var e = i === 0 ? 0 : i - 0.25, img = $('img', s), cap = $('.cap', s), rt = $('.rt', s);
      if (i > 0) ct.fromTo(s, { clipPath: wipes[i][0] }, { clipPath: wipes[i][1], duration: 0.45, ease: 'power2.inOut' }, e);
      ct.fromTo(img, { scale: 1.4, xPercent: i % 2 ? 3 : -3 }, { scale: 1.02, xPercent: 0, duration: 1.45 }, e);
      ct.fromTo([cap, rt], { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, e + (i === 0 ? 0.1 : 0.25));
    });
    ct.to({}, { duration: 0.35 }, '>');

    /* 5 Коллекции: плёнка */
    var track = collTrack, cNow = $('#cNow'), pbar = $('.coll .pbar i');
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
    var tw = gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: {
      trigger: '#collections', pin: true, scrub: 0.7, start: 'top top', end: function () { return '+=' + Math.round(dist() * 1.05); }, invalidateOnRefresh: true,
      onUpdate: function (s) { pbar.style.transform = 'scaleX(' + s.progress + ')'; cNow.textContent = '0' + (Math.min(3, Math.floor(s.progress * 4)) + 1); }
    } });
    $$('.panel').forEach(function (p) {
      var cfg = function (a, b) { return { trigger: p, containerAnimation: tw, start: a, end: b, scrub: true }; };
      gsap.fromTo($('.fr', p), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: cfg('left 98%', 'left 55%') });
      gsap.fromTo($('.fr img', p), { xPercent: 7, scale: 1.1 }, { xPercent: -7, scale: 1.0, ease: 'none', scrollTrigger: cfg('left right', 'right left') });
      gsap.fromTo($('.num', p), { xPercent: 40 }, { xPercent: -40, ease: 'none', scrollTrigger: cfg('left right', 'right left') });
      gsap.from($('h3', p), { xPercent: 20, opacity: 0, ease: 'power2.out', scrollTrigger: cfg('left 90%', 'left 45%') });
    });

    /* Украшения: шторка, шимер, параллакс */
    gsap.from('.jw .hd', { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.jw .hd', start: 'top 88%', once: true } });
    $$('.card').forEach(function (a) {
      gsap.from(a, { y: 90, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: a, start: 'top 94%', once: true } });
      gsap.from($('.rv', a), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'power4.out', clearProps: 'clipPath', scrollTrigger: { trigger: a, start: 'top 94%', once: true, onEnter: function () { setTimeout(function () { a.classList.add('sh'); }, 700); } } });
      gsap.fromTo($('.md img', a), { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: a, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* 6 Финал: диафрагма и титры */
    var cred = $('#credits'), thin = thinBar;
    var ft = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#finale', pin: true, scrub: 0.8, start: 'top top', end: function () { return '+=' + Math.round(vh() * 3.6 * K); }, invalidateOnRefresh: true,
      onEnter: function () { barsTo(innerHeight * 0.2, 1.4); }, onLeave: function () { barsTo(thin(), 1); }, onEnterBack: function () { barsTo(innerHeight * 0.2, 1.2); }, onLeaveBack: function () { barsTo(thin(), 1); } } });
    ft.fromTo('#iris', { clipPath: 'circle(150% at 40% 40%)' }, { clipPath: 'circle(6% at 40% 40%)', ease: 'power2.in', duration: 1.3 }, 0)
      .fromTo('#iris img', { scale: 1 }, { scale: 1.7, duration: 1.6 }, 0)
      .fromTo('#core', { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25 }, 1.05)
      .to('#iris', { clipPath: 'circle(0% at 40% 40%)', ease: 'power2.in', duration: 0.3 }, 1.3)
      .to('#core', { opacity: 0, scale: 6, duration: 0.7, ease: 'power2.out' }, 1.55)
      .fromTo(cred, { y: function () { return innerHeight; } }, { y: function () { return -(cred.offsetHeight - innerHeight * 0.56); }, duration: 2.6 }, 1.4)
      .to({}, { duration: 0.4 }, '>');

    ScrollTrigger.create({ trigger: '#consult', start: 'top 80%', onEnter: function () { barsTo(0, 0.9); }, onLeaveBack: function () { barsTo(thin(), 0.9); } });

    gsap.from('.book > div', { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.book', start: 'top 80%', once: true } });
    gsap.from('.book .form', { y: 60, opacity: 0, duration: 1.1, delay: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.book', start: 'top 80%', once: true } });
    gsap.from('footer .cols', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: 'footer .cols', start: 'top 92%', once: true } });
    gsap.fromTo('footer .big', { yPercent: 25, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'top 30%', scrub: true } });

    /* видимость сцен для канвасов */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[e.target.dataset.v] = e.isIntersecting; }); }, { threshold: 0 });
      [['#night', 'night'], ['#light', 'light'], ['#craft', 'craft']].forEach(function (a) { var el = $(a[0]); el.dataset.v = a[1]; io.observe(el); });
    } else { vis.night = vis.light = vis.craft = true; }
  }

  /* ---------- пролог и вход ---------- */
  var entered = false, pre = $('#pre');
  function preTick() {
    if (entered) return;
    $('#preTc').textContent = tcStr((performance.now() - tStart) / 1000);
    requestAnimationFrame(preTick);
  }
  function enter() {
    if (entered) return; entered = true;
    setSound(true); askGyro();
    pre.classList.add('go');
    var dot = $('#preDot'), ring = $('#preRing');
    dot.style.animation = 'none';
    var tl = gsap.timeline();
    tl.to('#pre .tc,#pre .cap,#pre .btn,#pre .hint', { opacity: 0, duration: 0.5 }, 0)
      .fromTo(dot, { scale: 1.1, opacity: 1 }, { scale: 60, opacity: 0.0, duration: 1.8, ease: 'power3.in' }, 0.1)
      .to(pre, { opacity: 0, duration: 1.0, ease: 'power1.inOut', onComplete: function () { pre.style.display = 'none'; } }, 0.9)
      .add(titles, 1.0);
    ring.style.display = 'none';
  }
  function titles() {
    barsTo(thinBar(), 2.6);
    var letters = $$('#hero h1 span');
    var start = MOBILE ? '0.4em' : '0.85em';
    gsap.fromTo('#hero h1', { letterSpacing: start, paddingLeft: start }, { letterSpacing: '0.16em', paddingLeft: '0.16em', duration: 4, ease: 'power3.out' });
    gsap.to(letters, { opacity: 1, filter: 'blur(0px)', duration: 2.2, stagger: 0.16, ease: 'power2.out' });
    gsap.to('#hero .pre-t', { opacity: 1, duration: 1.6, delay: 0.2 });
    gsap.to('#hero .sub', { opacity: 1, duration: 1.8, delay: 1.9 });
    gsap.to('#hero .tag', { opacity: 1, duration: 1.8, delay: 2.5 });
    gsap.to('#hero .scroll', { opacity: 1, duration: 1.4, delay: 3.2 });
    gsap.to('#hud', { opacity: 1, duration: 1.2, delay: 1 });
    gsap.to('#nav', { opacity: 1, y: 0, duration: 1.2, delay: 1.6, ease: 'power3.out' });
    setTimeout(function () { document.body.classList.remove('locked'); if (lenis) lenis.start(); }, 2600);
  }

  /* ---------- старт ---------- */
  applyLang(lang, true);
  fitAll();
  window.addEventListener('resize', function () { setBarVar(); fitAll(); fitGrain(); drawGrain(); if (!NOMOTION && !B.busy) { /* бары: пересчёт */ B.h = Math.min(B.h, innerHeight / 2); applyBars(); } });
  if (NOMOTION) {
    $('#pre').style.display = 'none'; document.body.classList.remove('locked');
    $('#hud').style.opacity = 1; updateSndLabel();
    $('#tc').textContent = '00:00:00:00';
    window.addEventListener('load', function () { fitAll(); });
  } else {
    setupMotion();
    gsap.set('#nav', { opacity: 0, y: -20 });
    $('#enter').addEventListener('click', enter);
    window.scrollTo(0, 0);
    preTick();
    window.addEventListener('load', function () { fitAll(); ScrollTrigger.refresh(); });
  }
})();
