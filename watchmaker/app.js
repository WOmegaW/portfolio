/* Хронос — логика сайта. Концепт, компания вымышлена. */
(function () {
  'use strict';
  var D = window.WM_DATA, root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- i18n ---------- */
  var EN = {
    'nav.services': 'Services', 'nav.process': 'Process', 'nav.works': 'Our work', 'nav.vintage': 'Vintage', 'nav.master': 'The master', 'nav.contact': 'Contact',
    'hero.eye': 'Watchmaker’s workshop · since 1987', 'hero.h1a': 'Time demands', 'hero.h1b': 'patience',
    'hero.lead': 'We repair and restore mechanical watches by the hands of a single master. We also sell vetted vintage pieces with a warranty.',
    'hero.cta1': 'Get a valuation', 'hero.cta2': 'Vintage watches',
    'st.1': 'years at the master’s bench', 'st.2': 'movements brought back to life', 'st.3': 'months warranty on repairs',
    'sv.eye': 'Services & prices', 'sv.h': 'To repair is to understand the movement',
    'sv.p': 'Prices are approximate. We name the exact cost and timeline after diagnosis, which is free.',
    'sv.note': '* Diagnosis is free when you leave the watch with us for repair.',
    'pr.eye': 'How we work', 'pr.h': 'Four steps, no surprises',
    'ba.eye': 'Before & after', 'ba.h': 'What remains after the master', 'ba.p': 'Drag the handle or touch the photo to see the difference.', 'ba.before': 'Before', 'ba.after': 'After',
    'vt.eye': 'In stock', 'vt.h': 'Vintage watches with a story', 'vt.p': 'Every piece has been fully serviced in our workshop and carries a 12-month warranty.',
    'vt.all': 'All', 'vt.chrono': 'Chronographs', 'vt.classic': 'Classics', 'vt.auto': 'Automatic',
    'ms.eye': 'The master & the workshop', 'ms.h': 'One bench, one pair of hands',
    'ms.p1': 'Alexander Rein trained at a factory in Leningrad and spent twenty years in a Swiss service centre. At Chronos he built a workshop where every movement has its own file and its own story.',
    'ms.p2': 'We never swap a movement wholesale and never “refresh” antiques. We keep original parts and document every intervention.',
    'ms.v1': 'Original', 'ms.v1d': 'native parts whenever possible', 'ms.v2': 'Timing', 'ms.v2d': 'rate checked in six positions', 'ms.v3': 'Honesty', 'ms.v3d': 'the price is named before work starts', 'ms.sig': 'watchmaker, founder',
    'ct.eye': 'Valuation request', 'ct.h': 'Show us your watch', 'ct.p': 'Leave a request and we will call within a working day and advise how best to bring the watch in.',
    'ct.adr': 'Address', 'ct.adrv': '24 Kamennoostrovsky Ave, Saint Petersburg', 'ct.hrs': 'Opening hours', 'ct.hrsv': 'Mon–Sat, 11:00–19:00', 'ct.tel': 'Phone',
    'fm.name': 'Name', 'fm.tel': 'Phone', 'fm.err': 'Please fill in this field', 'fm.type': 'What do you need', 'fm.msg': 'Tell us about the watch', 'fm.ph': 'Make, year, what is wrong',
    'fm.o1': 'Movement repair', 'fm.o2': 'Full service', 'fm.o3': 'Crystal, strap, case', 'fm.o4': 'Restoration', 'fm.o5': 'Buy a vintage watch',
    'fm.send': 'Send request', 'fm.fine': 'Demo form: nothing is sent anywhere.',
    'th.h': 'Thank you, request received', 'th.p': 'We will call within a working day. This is a demo site: no data was sent.', 'th.again': 'Send another',
    'ft.c': 'Concept, the company is fictional',
    'm.title': 'Chronos — watchmaker’s workshop: repair and restoration of mechanical watches',
    'm.desc': 'Chronos is a watchmaker’s workshop: repair, service and restoration of mechanical watches, vintage watches in stock. Concept, the company is fictional.',
    'from': 'from ', 'ask': 'Enquire', 'burger': 'Menu', 'slider': 'Before and after comparison', 'skip': 'Skip intro'
  };
  var RU = { 'from': 'от ', 'ask': 'Узнать', 'burger': 'Меню', 'slider': 'Сравнение до и после',
    'm.title': document.title, 'm.desc': $('meta[name=description]').content };
  $$('[data-i]').forEach(function (el) { var k = el.getAttribute('data-i'); if (!(k in RU)) RU[k] = el.innerHTML; });
  var ph = $('[data-i-ph]'); RU['fm.ph'] = ph.getAttribute('placeholder');
  var lang = 'ru';
  try { lang = localStorage.getItem('wm-lang') || 'ru'; } catch (e) {}
  function t(k) { var d = lang === 'en' ? EN : RU; return d[k] != null ? d[k] : RU[k]; }

  function applyLang() {
    root.lang = lang;
    $$('[data-i]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i')); });
    ph.setAttribute('placeholder', t('fm.ph'));
    document.title = t('m.title'); $('meta[name=description]').content = t('m.desc');
    $('#burger').setAttribute('aria-label', t('burger'));
    $('#ba-h').setAttribute('aria-label', t('slider'));
    $('#intro-skip') && $('#intro-skip').setAttribute('aria-label', lang === 'en' ? 'Skip intro' : 'Пропустить вступление');
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang); });
    renderAll();
  }

  /* ---------- render ---------- */
  var fmt = function (n) { return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ru-RU').format(n).replace(/ /g, ' ') + ' ₽'; };
  var filter = 'all', baIdx = 0;
  function picture(img, alt, sizes, lazy, w, h) {
    return '<picture><source type="image/webp" srcset="img/' + img + '-800.webp 800w, img/' + img + '-1600.webp 1600w" sizes="' + sizes + '"><img src="img/' + img + '-800.webp" alt="' + alt + '" width="' + w + '" height="' + h + '"' + (lazy ? ' loading="lazy"' : '') + '></picture>';
  }
  function renderServices() {
    $('#svc').innerHTML = D.services.map(function (s, i) {
      var x = s[lang];
      return '<article class="sv rv" style="--d:' + i + '"><span class="n">' + s.n + '</span><h3>' + x.t + '</h3><p>' + x.d + '</p><div class="meta"><span>' + x.time + '</span><b>' + t('from') + fmt(s.price) + '</b></div></article>';
    }).join('');
    $('#steps').innerHTML = D.steps.map(function (s, i) {
      var x = s[lang];
      return '<div class="st rv" style="--d:' + i + '"><div class="dot">' + (i + 1) + '</div><h3>' + x.t + '</h3><p>' + x.d + '</p></div>';
    }).join('');
    observeReveal();
  }
  function renderCatalog() {
    $('#cat').innerHTML = D.catalog.map(function (c, i) {
      var x = c[lang];
      return '<article class="it rv" data-type="' + c.type + '" style="--d:' + (i % 3) + '"><div class="ph">' + picture(c.img, x.n, '(max-width:620px) 92vw, (max-width:1020px) 45vw, 380px', true, 800, 1000) + '<span class="yr">' + c.year + '</span></div><h3>' + x.n + '</h3><p>' + x.d + '</p><div class="row"><b>' + fmt(c.price) + '</b><a href="#contact" data-buy="' + c.id + '">' + t('ask') + '</a></div></article>';
    }).join('');
    $$('#cat .it').forEach(function (el) { el.classList.toggle('hide', filter !== 'all' && el.dataset.type !== filter); });
    $$('#cat [data-buy]').forEach(function (a) {
      a.addEventListener('click', function () {
        var c = D.catalog.filter(function (z) { return z.id == a.dataset.buy; })[0];
        $('#f-type').value = 'buy';
        $('#f-msg').value = (lang === 'en' ? 'Interested in: ' : 'Интересуют: ') + c[lang].n + ', ' + c.year;
        resetForm();
      });
    });
    observeReveal();
  }
  function renderBA(setImgs) {
    var b = D.ba[baIdx], x = b[lang];
    if (setImgs !== false) {
      var set = function (id) { var im = $(id); im.src = 'img/' + b.img + '-1600.webp'; im.srcset = 'img/' + b.img + '-800.webp 800w, img/' + b.img + '-1600.webp 1600w'; im.sizes = '(max-width:1020px) 94vw, 780px'; im.alt = ''; };
      set('#ba-a'); set('#ba-b');
    }
    $('#ba-a').alt = x.t + ' — ' + (lang === 'en' ? 'after' : 'после');
    $('#ba-n').textContent = '0' + (baIdx + 1) + ' / 0' + D.ba.length;
    $('#ba-t').textContent = x.t; $('#ba-d').textContent = x.d;
    $('#ba-tabs').innerHTML = D.ba.map(function (z, i) {
      return '<button type="button" data-k="' + i + '" aria-pressed="' + (i === baIdx) + '" aria-label="' + z[lang].t + '"><img src="img/' + z.img + '-800.webp" alt="" width="62" height="62" loading="lazy"></button>';
    }).join('');
  }
  function renderAll() { renderServices(); renderCatalog(); renderBA(false); }

  /* ---------- reveal ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;
  function observeReveal() {
    $$('.rv:not(.in)').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
  }

  /* ---------- gears ---------- */
  function gearPath(n, ro, ri, hole, spokes) {
    var d = '', a = Math.PI * 2 / n, i, p;
    for (i = 0; i < n; i++) {
      var a0 = i * a;
      p = [[ri, a0], [ro, a0 + a * .18], [ro, a0 + a * .46], [ri, a0 + a * .64]];
      d += p.map(function (q, j) { return (i + j === 0 ? 'M' : 'L') + (Math.cos(q[1]) * q[0]).toFixed(1) + ' ' + (Math.sin(q[1]) * q[0]).toFixed(1); }).join('');
    }
    d += 'Z M' + hole + ' 0A' + hole + ' ' + hole + ' 0 1 0 ' + -hole + ' 0A' + hole + ' ' + hole + ' 0 1 0 ' + hole + ' 0Z';
    var rr = ri * .78, hh = hole * 1.8;
    d += 'M' + rr + ' 0A' + rr + ' ' + rr + ' 0 1 0 ' + -rr + ' 0A' + rr + ' ' + rr + ' 0 1 0 ' + rr + ' 0Z';
    for (i = 0; i < spokes; i++) {
      var s = i * Math.PI * 2 / spokes;
      d += 'M' + (Math.cos(s) * hh).toFixed(1) + ' ' + (Math.sin(s) * hh).toFixed(1) + 'L' + (Math.cos(s) * rr).toFixed(1) + ' ' + (Math.sin(s) * rr).toFixed(1);
    }
    return d;
  }
  var gears = [
    { n: 28, r: 260, x: '-12vw', y: '4vh', sp: .06, rot: .02 },
    { n: 18, r: 190, x: '78vw', y: '38vh', sp: .12, rot: -.035 },
    { n: 36, r: 330, x: '30vw', y: '88vh', sp: .04, rot: .012 },
    { n: 12, r: 120, x: '90vw', y: '8vh', sp: .18, rot: -.06 }
  ];
  var gEls = [];
  (function () {
    var host = $('#gears');
    gears.forEach(function (g) {
      var sv = document.createElementNS(NS, 'svg'), s = g.r * 2 + 8;
      sv.setAttribute('viewBox', -s / 2 + ' ' + -s / 2 + ' ' + s + ' ' + s);
      sv.style.width = s + 'px'; sv.style.height = s + 'px';
      sv.style.left = 'calc(' + g.x + ' - ' + s / 2 + 'px)'; sv.style.top = 'calc(' + g.y + ' - ' + s / 2 + 'px)';
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', gearPath(g.n, g.r, g.r * .9, g.r * .1, 6)); p.setAttribute('fill-rule', 'evenodd');
      sv.appendChild(p); host.appendChild(sv); gEls.push(sv);
    });
  })();
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    $('#top').classList.toggle('sc', y > 30);
    if (reduced) return;
    gEls.forEach(function (el, i) { el.style.transform = 'translate3d(0,' + (-y * gears[i].sp).toFixed(1) + 'px,0) rotate(' + (y * gears[i].rot).toFixed(2) + 'deg)'; });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
  onScroll();

  /* ---------- dial ---------- */
  var dial = $('#dial'), C = 200;
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  (function buildDial() {
    var defs = el('defs', {}, dial);
    var g1 = el('radialGradient', { id: 'dg', cx: '50%', cy: '42%', r: '65%' }, defs);
    el('stop', { offset: '0', 'stop-color': '#232220' }, g1); el('stop', { offset: '1', 'stop-color': '#0f0f11' }, g1);
    var g2 = el('linearGradient', { id: 'bz', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    el('stop', { offset: '0', 'stop-color': '#e2c27a' }, g2); el('stop', { offset: '.5', 'stop-color': '#8d6f2b' }, g2); el('stop', { offset: '1', 'stop-color': '#d8b567' }, g2);
    el('circle', { cx: C, cy: C, r: 197, fill: 'none', stroke: 'url(#bz)', 'stroke-width': 3 }, dial);
    el('circle', { cx: C, cy: C, r: 191, fill: 'none', stroke: '#c9a24b', 'stroke-opacity': .35, 'stroke-width': .6 }, dial);
    el('circle', { cx: C, cy: C, r: 186, fill: 'url(#dg)' }, dial);
    // skeleton gears behind hands
    var s1 = el('g', { 'class': 'sk', style: 'transform-origin:200px 200px' }, dial);
    el('path', { d: gearPath(30, 100, 92, 10, 5), transform: 'translate(200 200)', fill: 'none', stroke: '#c9a24b', 'stroke-opacity': .22, 'stroke-width': .8, 'fill-rule': 'evenodd' }, s1);
    var s2 = el('g', { 'class': 'sk2', style: 'transform-origin:274px 268px' }, dial);
    el('path', { d: gearPath(14, 44, 38, 5, 4), transform: 'translate(274 268)', fill: 'none', stroke: '#c9a24b', 'stroke-opacity': .4, 'stroke-width': .8, 'fill-rule': 'evenodd' }, s2);
    var s3 = el('g', { 'class': 'sk3', style: 'transform-origin:130px 126px' }, dial);
    el('path', { d: gearPath(10, 30, 25, 4, 3), transform: 'translate(130 126)', fill: 'none', stroke: '#c9a24b', 'stroke-opacity': .4, 'stroke-width': .8, 'fill-rule': 'evenodd' }, s3);
    // ticks
    for (var i = 0; i < 60; i++) {
      var a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = 180, r2 = big ? 168 : 174;
      el('line', { x1: C + Math.sin(a) * r1, y1: C - Math.cos(a) * r1, x2: C + Math.sin(a) * r2, y2: C - Math.cos(a) * r2, stroke: big ? '#e2c27a' : '#a49d8c', 'stroke-width': big ? 1.6 : .6, 'stroke-opacity': big ? 1 : .6 }, dial);
    }
    var rom = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    rom.forEach(function (n, i) {
      var a = i * 30 * Math.PI / 180, r = 144;
      var tx = el('text', { x: C + Math.sin(a) * r, y: C - Math.cos(a) * r, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#efe6d2', 'font-family': 'Prata,serif', 'font-size': i % 3 === 0 ? 21 : 15 }, dial);
      tx.textContent = n;
    });
    var tb = el('text', { x: C, y: 112, 'text-anchor': 'middle', fill: '#c9a24b', 'font-family': 'Prata,serif', 'font-size': 12, 'letter-spacing': 5 }, dial); tb.textContent = 'ХРОНОС';
    var tm = el('text', { x: C, y: 288, 'text-anchor': 'middle', fill: '#a49d8c', 'font-family': 'Onest,sans-serif', 'font-size': 6.5, 'letter-spacing': 3 }, dial); tm.textContent = 'MECHANICAL · SINCE 1987';
    hHour = el('g', {}, dial); minH = el('g', {}, dial); secH = el('g', {}, dial);
    el('path', { d: 'M196 212L198 128L200 100L202 128L204 212Z', fill: '#e2c27a', stroke: '#0e0e10', 'stroke-width': .8 }, hHour);
    el('path', { d: 'M197 214L198.4 70L200 42L201.6 70L203 214Z', fill: '#efe6d2', stroke: '#0e0e10', 'stroke-width': .8 }, minH);
    el('line', { x1: C, y1: 232, x2: C, y2: 34, stroke: '#c9a24b', 'stroke-width': 1.2 }, secH);
    el('circle', { cx: C, cy: 224, r: 5, fill: '#c9a24b' }, secH);
    el('circle', { cx: C, cy: 70, r: 3.4, fill: 'none', stroke: '#c9a24b', 'stroke-width': 1 }, secH);
    el('circle', { cx: C, cy: C, r: 7, fill: '#c9a24b' }, dial);
    el('circle', { cx: C, cy: C, r: 2.4, fill: '#0e0e10' }, dial);
  })();
  var hHour, minH, secH, lastSec = -1, dtime = $('#dtime');
  function tick() {
    var n = new Date(), ms = n.getMilliseconds(), s = n.getSeconds(), m = n.getMinutes(), h = n.getHours() % 12;
    var sf = reduced ? s : s + ms / 1000, mf = m + sf / 60, hf = h + mf / 60;
    secH.setAttribute('transform', 'rotate(' + (sf * 6).toFixed(2) + ' 200 200)');
    minH.setAttribute('transform', 'rotate(' + (mf * 6).toFixed(2) + ' 200 200)');
    hHour.setAttribute('transform', 'rotate(' + (hf * 30).toFixed(2) + ' 200 200)');
    if (s !== lastSec) { lastSec = s; var p = function (x) { return (x < 10 ? '0' : '') + x; }; dtime.textContent = p(n.getHours()) + ':' + p(m) + ':' + p(s); }
    if (!reduced) rafId = requestAnimationFrame(tick);
  }
  var rafId = 0, dialVisible = true;
  tick();
  if (reduced) setInterval(tick, 1000);
  else {
    if (io) new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !dialVisible) rafId = requestAnimationFrame(tick); else if (!v) cancelAnimationFrame(rafId);
      dialVisible = v;
    }).observe($('.dial-box'));
  }
  var style = document.createElement('style');
  style.textContent = '#dial g{transform-box:view-box}.sk{animation:spin 90s linear infinite}.sk2{animation:spin 45s linear infinite reverse}.sk3{animation:spin 30s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}';
  document.head.appendChild(style);

  /* ---------- menu ---------- */
  var burger = $('#burger');
  function menu(open) { root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); }
  burger.addEventListener('click', function () { menu(!root.classList.contains('menu-open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  matchMedia('(min-width:821px)').addEventListener('change', function (e) { if (e.matches) menu(false); });

  /* ---------- language ---------- */
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { lang = b.dataset.lang; try { localStorage.setItem('wm-lang', lang); } catch (e) {} applyLang(); });
  });

  /* ---------- before / after ---------- */
  var ba = $('#ba'), bh = $('#ba-h'), pos = 50;
  function setPos(p) {
    pos = Math.max(0, Math.min(100, p));
    ba.style.setProperty('--p', pos + '%');
    ba.style.setProperty('--px', (ba.clientWidth * pos / 100) + 'px');
    bh.setAttribute('aria-valuenow', Math.round(pos));
  }
  function fromEvent(e) { var r = ba.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100); }
  var dragging = false;
  ba.addEventListener('pointerdown', function (e) { dragging = true; try { ba.setPointerCapture(e.pointerId); } catch (x) {} fromEvent(e); });
  ba.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { ba.addEventListener(n, function () { dragging = false; }); });
  bh.addEventListener('keydown', function (e) {
    var k = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -100, End: 100 }[e.key];
    if (k) { e.preventDefault(); setPos(e.key === 'Home' ? 0 : e.key === 'End' ? 100 : pos + k); }
  });
  window.addEventListener('resize', function () { setPos(pos); });
  $('#ba-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    baIdx = +b.dataset.k; renderBA(); setPos(50);
  });
  setPos(50); 
  (function hint() {
    if (reduced || !io) return;
    var done = false;
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting || done) return; done = true; o.disconnect();
      var t0 = performance.now();
      (function f(now) {
        var k = (now - t0) / 2200; if (k >= 1 || dragging) return setPos(dragging ? pos : 50);
        setPos(50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k)); requestAnimationFrame(f);
      })(t0);
    }, { threshold: .5 }).observe(ba);
  })();

  /* ---------- catalog filter ---------- */
  $('#chips').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.f;
    $$('#chips button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    var items = $$('#cat .it');
    items.forEach(function (i) { i.classList.add('fade'); });
    setTimeout(function () {
      items.forEach(function (i) { i.classList.toggle('hide', filter !== 'all' && i.dataset.type !== filter); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { items.forEach(function (i) { i.classList.remove('fade'); }); }); });
    }, reduced ? 0 : 260);
  });

  /* ---------- form ---------- */
  var form = $('#form'), thanks = $('#thanks');
  function resetForm() { thanks.classList.remove('show'); form.style.display = ''; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    [['#f-name', function (v) { return v.trim().length > 1; }], ['#f-tel', function (v) { return v.replace(/\D/g, '').length >= 6; }]].forEach(function (c) {
      var inp = $(c[0]), good = c[1](inp.value); inp.parentNode.classList.toggle('err', !good); inp.setAttribute('aria-invalid', !good);
      if (!good && ok) { inp.focus(); ok = false; }
    });
    if (!ok) return;
    form.style.display = 'none'; thanks.classList.add('show'); thanks.focus();
    form.reset();
  });
  $$('#form input').forEach(function (i) { i.addEventListener('input', function () { i.parentNode.classList.remove('err'); i.removeAttribute('aria-invalid'); }); });
  $('#again').addEventListener('click', function () { resetForm(); $('#f-name').focus(); });

  /* ---------- start ---------- */
  if (lang === 'en') applyLang(); else renderAll();
  $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang); });
  renderBA(true);
  observeReveal();
})();
