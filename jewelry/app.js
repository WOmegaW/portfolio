/* NOCTIS — моушн, WebGL-камень, интерфейс RU/EN (концепт, компания вымышлена) */
(function () {
  'use strict';
  var D = window.NOCTIS_DATA;
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var html = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var MOBILE = window.matchMedia('(max-width:860px)').matches;
  if (RM) html.classList.add('rm');

  /* ---------- тексты интерфейса ---------- */
  var T = {
    ru: {
      'pre.cap': 'Ювелирный дом', 'nav.coll': 'Коллекции', 'nav.shop': 'Мастерская', 'nav.jw': 'Украшения', 'nav.book': 'Запись',
      'hero.tag1': 'Haute Joaillerie', 'hero.tag2': 'Основан в 1897 · MMXXVI', 'hero.hint': 'Двигайте курсор — камень следует за светом',
      'hero.l1': 'Свет,', 'hero.l2': 'рождённый', 'hero.l3': 'во <em>тьме</em>',
      'hero.p': 'NOCTIS — дом, где камень обретает огонь только в темноте. Украшения, которые создаются по одному, ночью.', 'hero.scroll': 'Листайте',
      'man.eye': 'Манифест', 'man.s1': 'год основания дома', 'man.s2': 'ручной оправы на одно кольцо', 'man.s3': 'камень без двойника',
      'man.text': 'Мы не создаём украшения. Мы *ловим свет*, который камень хранил миллионы лет в темноте, и учим его *говорить*. Каждый NOCTIS — это одна ночь работы мастера, один камень без двойника и *тишина*, в которой он вспыхивает.',
      'mq': ['Рубин', 'Бриллиант', 'Платина', 'Огранка', 'Тишина', 'Ночь'],
      'coll.eye': 'Коллекции',
      'shop.eye': 'Мастерская', 'shop.h': 'Три ночи одного камня', 'shop.r1': 'Масса', 'shop.r2': 'Граней', 'shop.r3': 'Металл',
      'steps': [
        ['Камень', 'Мы выбираем сырой рубин при свече: он мутный, шершавый, ничего не обещает. Мастер слушает, где в нём живёт свет.'],
        ['Огранка', 'Пятьдесят семь граней, каждая под своим углом. Грань за гранью камень отдаёт тьму и забирает огонь. Теряется почти половина веса.'],
        ['Оправа', 'Платиновые крапаны берут камень в руки. Тридцать восемь часов вручную, пока свет не перестанет выходить из-под металла.']
      ],
      'jw.eye': 'Украшения', 'jw.h': 'Избранное', 'jw.all': 'Все', 'jw.ring': 'Кольца', 'jw.ear': 'Серьги', 'jw.neck': 'Колье',
      'jw.from': 'от', 'jw.req': 'Запросить', 'jw.ct': 'ct',
      'book.eye': 'Консультация', 'book.h': 'Встреча <em>при свече</em>', 'book.lead': 'Приватный салон, один мастер и ваши камни. Оставьте контакт — мы подтвердим время в течение суток.',
      'book.l1': 'Длительность', 'book.l1v': '60–90 минут', 'book.l2': 'Стоимость', 'book.l2v': 'Бесплатно', 'book.l3': 'Салоны',
      'f.name': 'Имя', 'f.con': 'Телефон или e-mail', 'f.int': 'Интересует', 'f.o0': 'Выберите…', 'f.o1': 'Кольцо', 'f.o2': 'Серьги', 'f.o3': 'Колье', 'f.o4': 'Индивидуальный заказ',
      'f.date': 'Желаемая дата', 'f.msg': 'Пожелания', 'f.chk': 'Согласен на обработку данных (демо: данные никуда не отправляются)', 'f.send': 'Записаться', 'f.note': 'Концепт: форма не отправляет данные.',
      'f.e.name': 'Укажите имя (от 2 букв)', 'f.e.con': 'Введите телефон или e-mail', 'f.e.int': 'Выберите вариант', 'f.e.date': 'Дата не может быть в прошлом',
      'ok.h': 'Мы ждём вас', 'ok.p': 'Заявка принята. Куратор свяжется с вами в течение суток.', 'ok.again': 'Новая заявка',
      'ft.h1': 'Дом', 'ft.p': 'Ювелирный дом NOCTIS. Каждое изделие создаётся ночью, по одному, в мастерской на Рингштрассе.', 'ft.h2': 'Разделы', 'ft.h3': 'Салоны', 'ft.fic': 'Концепт, компания вымышлена',
      'metal0': '—', 'metal1': 'Pt 950'
    },
    en: {
      'pre.cap': 'Maison de joaillerie', 'nav.coll': 'Collections', 'nav.shop': 'Atelier', 'nav.jw': 'Jewellery', 'nav.book': 'Book',
      'hero.tag1': 'Haute Joaillerie', 'hero.tag2': 'Est. 1897 · MMXXVI', 'hero.hint': 'Move the cursor — the stone follows the light',
      'hero.l1': 'Light', 'hero.l2': 'born in', 'hero.l3': '<em>darkness</em>',
      'hero.p': 'NOCTIS is a house where a stone finds its fire only in the dark. Jewellery made one piece at a time, at night.', 'hero.scroll': 'Scroll',
      'man.eye': 'Manifesto', 'man.s1': 'year the house was founded', 'man.s2': 'of hand setting for one ring', 'man.s3': 'stone with no twin',
      'man.text': 'We do not make jewellery. We catch the *light* a stone has kept in darkness for millions of years and teach it to *speak*. Every NOCTIS is one night of a master’s work, one stone with no twin, and the *silence* in which it ignites.',
      'mq': ['Ruby', 'Diamond', 'Platinum', 'Cut', 'Silence', 'Night'],
      'coll.eye': 'Collections',
      'shop.eye': 'Atelier', 'shop.h': 'Three nights of one stone', 'shop.r1': 'Weight', 'shop.r2': 'Facets', 'shop.r3': 'Metal',
      'steps': [
        ['The stone', 'We choose the raw ruby by candlelight: cloudy, rough, promising nothing. The master listens for where its light lives.'],
        ['The cut', 'Fifty-seven facets, each at its own angle. Facet by facet the stone gives up the dark and takes on fire. Almost half the weight is lost.'],
        ['The setting', 'Platinum claws take the stone in their hands. Thirty-eight hours by hand, until no light escapes from under the metal.']
      ],
      'jw.eye': 'Jewellery', 'jw.h': 'Selected', 'jw.all': 'All', 'jw.ring': 'Rings', 'jw.ear': 'Earrings', 'jw.neck': 'Necklaces',
      'jw.from': 'from', 'jw.req': 'Enquire', 'jw.ct': 'ct',
      'book.eye': 'Consultation', 'book.h': 'A meeting <em>by candlelight</em>', 'book.lead': 'A private salon, one master and your stones. Leave a contact and we will confirm a time within a day.',
      'book.l1': 'Duration', 'book.l1v': '60–90 minutes', 'book.l2': 'Fee', 'book.l2v': 'Free', 'book.l3': 'Salons',
      'f.name': 'Name', 'f.con': 'Phone or e-mail', 'f.int': 'Interested in', 'f.o0': 'Choose…', 'f.o1': 'Ring', 'f.o2': 'Earrings', 'f.o3': 'Necklace', 'f.o4': 'Bespoke commission',
      'f.date': 'Preferred date', 'f.msg': 'Wishes', 'f.chk': 'I agree to data processing (demo: nothing is sent anywhere)', 'f.send': 'Book', 'f.note': 'Concept: this form does not send data.',
      'f.e.name': 'Enter a name (2+ letters)', 'f.e.con': 'Enter a phone or e-mail', 'f.e.int': 'Choose an option', 'f.e.date': 'The date cannot be in the past',
      'ok.h': 'We await you', 'ok.p': 'Request received. A curator will contact you within a day.', 'ok.again': 'New request',
      'ft.h1': 'House', 'ft.p': 'NOCTIS jewellery house. Every piece is made at night, one at a time, in the atelier on the Ringstrasse.', 'ft.h2': 'Sections', 'ft.h3': 'Salons', 'ft.fic': 'Concept, the company is fictional',
      'metal0': '—', 'metal1': 'Pt 950'
    }
  };
  var lang = 'ru';
  try { lang = localStorage.getItem('noctis-lang') || 'ru'; } catch (e) {}
  if (!T[lang]) lang = 'ru';
  var tr = function (k) { return T[lang][k]; };

  /* ---------- WebGL-камень ---------- */
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes,uTilt,uLight,uOff;uniform vec3 uCol;',
    'uniform float uTime,uCut,uSet,uN,uAspect,uScale,uRot,uAlpha;',
    'const float PI=3.14159265;',
    'float hash(float n){return fract(sin(n*127.1+31.7)*43758.5453);}',
    'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}',
    'void main(){',
    ' float m=min(uRes.x,uRes.y);',
    ' vec2 p=(gl_FragCoord.xy-.5*uRes)/m*2.;',
    ' p=(p-uOff)/uScale;p.y/=uAspect;',
    ' float r=length(p);float angW=atan(p.y,p.x);float ang=angW+uRot;',
    ' float sec=2.*PI/uN;float a=mod(ang+sec*.5,sec)-sec*.5;',
    ' float pr=cos(PI/uN)/cos(a);float rough=1.-uCut;',
    ' pr*=1.+rough*(.34*(noise(vec2(ang*1.3,1.))-.5)+.12*(noise(vec2(ang*4.,3.))-.5));',
    ' float q=r/pr;',
    ' float aa=3./(m*uScale*.5);',
    ' float ring=0.;float M=1.;float off=0.;float slope=0.;',
    ' if(q>=.38&&q<.64){ring=1.;M=uN*2.;slope=.55;}',
    ' else if(q>=.64&&q<.84){ring=2.;M=uN;off=.5;slope=1.;}',
    ' else if(q>=.84){ring=3.;M=uN*2.;slope=1.7;}',
    ' vec3 n=vec3(0.,0.,1.);float id=0.;float t=0.;',
    ' if(ring>0.){t=ang/(2.*PI)*M+off;float fl=floor(t);id=fl+ring*37.;',
    '  float phi=(fl+.5-off)/M*2.*PI;float tw=(hash(id)-.5)*.55;',
    '  vec2 dir=vec2(cos(phi-uRot+tw),sin(phi-uRot+tw));n=normalize(vec3(dir*slope*uCut,1.));}',
    ' vec3 nr=normalize(vec3((vec2(noise(p*5.+1.),noise(p*5.+7.))-.5)*1.4+normalize(p+1e-4)*q*.9,1.));',
    ' n=normalize(mix(nr,n,uCut));',
    ' n.xy+=uTilt*.3;n=normalize(n);',
    ' vec3 R=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);',
    ' vec3 L0=normalize(vec3(uLight,.7));',
    ' float diff=max(dot(n,L0),0.);',
    ' float s0=pow(max(dot(R,L0),0.),40.);',
    ' vec3 L1=normalize(vec3(cos(uTime*.6),sin(uTime*.45),.55));float s1=pow(max(dot(R,L1),0.),80.);',
    ' vec3 L2=normalize(vec3(-.7,-.5,.5));float s2=pow(max(dot(R,L2),0.),60.)*.7;',
    ' float band=.5+.5*sin(dot(R.xy,vec2(9.,5.))+hash(id)*6.28+uTime*.3);',
    ' float band2=.5+.5*sin(dot(R.xy,vec2(-5.,11.))+hash(id+9.)*6.28-uTime*.2);',
    ' float fid=hash(id+3.);',
    ' float b=.06+.5*pow(band,3.)+.38*pow(band2,4.)+.55*pow(diff,3.)+.25*fid*fid;',
    ' b*=mix(1.,.55,smoothstep(.2,.9,n.z));',
    ' vec3 col=uCol*(.16+1.5*b);',
    ' col=mix(col,vec3(1.,.55,.66),clamp((b-.75)*1.6,0.,1.));',
    ' col=mix(col,vec3(1.,.84,.9),clamp(s0*.9+s1*1.1+s2,0.,1.));',
    ' if(ring==0.){col=mix(col,col+vec3(.1,.12,.18)*(.4+.6*band),.5*uCut);}',
    ' float bq=min(min(abs(q-.38),abs(q-.64)),abs(q-.84));',
    ' float e=smoothstep(.014,0.,bq);',
    ' if(ring>0.){float f=fract(t);e=max(e,smoothstep(.012,0.,min(f,1.-f)*6.283*r/M));}',
    ' col+=e*vec3(.95,.6,.7)*.24*uCut;',
    ' col=mix(col,col*.5+vec3(.05,.012,.02),rough*.55);',
    ' col*=mix(.72,1.,smoothstep(1.,.5,q));',
    ' float inside=1.-smoothstep(1.-aa,1.+aa,q);',
    ' float glow=exp(-max(q-1.,0.)*2.4)*.55;',
    ' vec3 outc=uCol*.7*glow;float alpha=inside+(1.-inside)*glow*.85;',
    ' vec3 res=col*inside+outc*(1.-inside);',
    ' if(uSet>.001){',
    '  float bw=.2*uSet;float ib=smoothstep(1.-aa,1.+aa,q)*(1.-smoothstep(1.+bw-aa,1.+bw+aa,q));',
    '  float bl=.5+.5*cos(angW*2.+uTime*.2+(q-1.)*9.);',
    '  vec3 sil=mix(vec3(.16,.18,.24),vec3(.92,.95,1.),pow(bl,1.6));sil*=.55+.45*smoothstep(0.,bw+.001,q-1.);',
    '  float k=PI/3.;float pd=abs(mod(ang+k*.5,k)-k*.5)*r;',
    '  float pg=(1.-smoothstep(.055,.075,pd))*smoothstep(.78,.8,q)*(1.-smoothstep(1.+bw+.02,1.+bw+.045,q))*uSet;',
    '  vec3 pc=mix(vec3(.5,.55,.65),vec3(1.),pow(.5+.5*cos(pd*60.+angW),2.));',
    '  res=mix(res,sil,ib);alpha=max(alpha,ib);res=mix(res,pc,pg);alpha=max(alpha,pg);}',
    ' gl_FragColor=vec4(res*alpha*uAlpha,alpha*uAlpha);}'
  ].join('\n');

  function Gem(canvas, keep) {
    this.c = canvas; this.ok = false; this.vis = true;
    this.u = { tilt: [0, 0], light: [0.5, 0.5], off: [0, 0], col: [0.86, 0.07, 0.25], cut: 1, set: 0, n: 8, aspect: 1, scale: 0.8, rot: 0, time: 0, alpha: 1 };
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: !!keep }) ||
             canvas.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!keep });
    if (!gl) return;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
    var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return;
    var pg = gl.createProgram(); gl.attachShader(pg, v); gl.attachShader(pg, f); gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return;
    gl.useProgram(pg);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.gl = gl; this.pg = pg; this.L = {};
    var self = this;
    ['uRes', 'uTilt', 'uLight', 'uOff', 'uCol', 'uTime', 'uCut', 'uSet', 'uN', 'uAspect', 'uScale', 'uRot', 'uAlpha'].forEach(function (n) { self.L[n] = gl.getUniformLocation(pg, n); });
    this.ok = true;
  }
  Gem.prototype.fit = function (dpr) {
    var w = Math.max(2, Math.round(this.c.clientWidth * dpr)), h = Math.max(2, Math.round(this.c.clientHeight * dpr));
    if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
  };
  Gem.prototype.render = function () {
    if (!this.ok) return;
    var gl = this.gl, u = this.u, L = this.L;
    gl.viewport(0, 0, this.c.width, this.c.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(L.uRes, this.c.width, this.c.height);
    gl.uniform2f(L.uTilt, u.tilt[0], u.tilt[1]); gl.uniform2f(L.uLight, u.light[0], u.light[1]); gl.uniform2f(L.uOff, u.off[0], u.off[1]);
    gl.uniform3f(L.uCol, u.col[0], u.col[1], u.col[2]);
    gl.uniform1f(L.uTime, u.time); gl.uniform1f(L.uCut, u.cut); gl.uniform1f(L.uSet, u.set); gl.uniform1f(L.uN, u.n);
    gl.uniform1f(L.uAspect, u.aspect); gl.uniform1f(L.uScale, u.scale); gl.uniform1f(L.uRot, u.rot); gl.uniform1f(L.uAlpha, u.alpha);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  var heroGem = new Gem($('#gemHero'));
  var shopGem = new Gem($('#gemShop'));
  if (!heroGem.ok) html.classList.add('nogl');
  heroGem.vis = true; shopGem.vis = false;

  /* ---------- вспомогательные картинки (процедурные украшения) ---------- */
  var offGem = null;
  function drawProduct(canvas, kind) {
    var W = canvas.width = 640, H = canvas.height = 800, c = canvas.getContext('2d');
    var g = c.createRadialGradient(W * .5, H * .5, 20, W * .5, H * .5, H * .75);
    g.addColorStop(0, '#2a0a17'); g.addColorStop(.45, '#0d0a12'); g.addColorStop(1, '#05060a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(176,194,230,.06)'; c.lineWidth = 1;
    for (var i = -H; i < W + H; i += 70) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H * .6, H); c.stroke(); }
    if (!offGem) { var oc = document.createElement('canvas'); oc.width = oc.height = 512; offGem = new Gem(oc, true); }
    function stone(cx, cy, size, o) {
      if (offGem.ok) {
        var u = offGem.u; u.cut = 1; u.set = o.set; u.n = o.n; u.aspect = o.aspect || 1; u.scale = o.scale; u.rot = o.rot || 0; u.time = o.t || 1; u.tilt = [0, 0]; u.light = [0.35, 0.45]; u.col = o.col || [0.86, 0.07, 0.25]; u.off = [0, 0]; u.alpha = 1;
        offGem.render(); c.drawImage(offGem.c, cx - size / 2, cy - size / 2, size, size);
      } else {
        c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4); var s = size * .22; var gg = c.createLinearGradient(-s, -s, s, s); gg.addColorStop(0, '#ff4d6d'); gg.addColorStop(1, '#3a0614'); c.fillStyle = gg; c.fillRect(-s, -s * (o.aspect || 1), s * 2, s * 2 * (o.aspect || 1)); c.restore();
      }
    }
    function silver(x0, y0) { var s = c.createLinearGradient(x0, y0, x0 + 80, y0 + 80); s.addColorStop(0, '#f2f6ff'); s.addColorStop(.5, '#7e8aa3'); s.addColorStop(1, '#dfe7f8'); return s; }
    c.lineCap = 'round';
    if (kind === 'drops') {
      [[.28, 1], [.72, -1]].forEach(function (p, i) {
        var x = W * p[0];
        c.strokeStyle = silver(x - 30, 60); c.lineWidth = 5;
        c.beginPath(); c.moveTo(x - p[1] * 40, 70); c.bezierCurveTo(x - p[1] * 40, 10, x + p[1] * 30, 10, x + p[1] * 26, 80); c.lineTo(x, 190); c.stroke();
        c.beginPath(); c.arc(x, 200, 11, 0, 7); c.fillStyle = silver(x, 190); c.fill();
        stone(x, 420, 330, { set: 1, n: 8, aspect: 1.35, scale: .56, rot: i * .3, t: 1 + i });
      });
    } else if (kind === 'studs') {
      stone(W * .27, H * .5, 290, { set: 1, n: 10, scale: .72, rot: 0, t: 1 });
      stone(W * .73, H * .5, 290, { set: 1, n: 10, scale: .72, rot: .4, t: 2 });
    } else {
      c.strokeStyle = silver(0, 0); c.lineWidth = 3; c.setLineDash([3, 4]);
      c.beginPath(); c.moveTo(W * .12, -10); c.quadraticCurveTo(W * .3, H * .38, W * .5, H * .43); c.quadraticCurveTo(W * .7, H * .38, W * .88, -10); c.stroke(); c.setLineDash([]);
      c.lineWidth = 1.5; c.beginPath(); c.moveTo(W * .12, -10); c.quadraticCurveTo(W * .3, H * .38, W * .5, H * .43); c.quadraticCurveTo(W * .7, H * .38, W * .88, -10); c.stroke();
      c.beginPath(); c.arc(W * .5, H * .44, 12, 0, 7); c.fillStyle = silver(W * .5, H * .44); c.fill();
      stone(W * .5, H * .66, 380, { set: 1, n: 8, aspect: 1.35, scale: .54, rot: .2, t: 3 });
    }
  }

  /* ---------- DOM из данных ---------- */
  var collTrack = $('#collTrack');
  D.collections.forEach(function (c, i) {
    var p = document.createElement('article'); p.className = 'panel';
    p.innerHTML = '<div class="num" aria-hidden="true">0' + (i + 1) + '</div>' +
      '<div class="ph"><img src="' + c.img + '-1600.webp" srcset="' + c.img + '-800.webp 800w, ' + c.img + '-1600.webp 1600w" sizes="(max-width:860px) 84vw, 55vw" alt="" loading="lazy" style="object-position:' + c.pos + '"></div>' +
      '<div class="tx"><div class="tg"></div><h3></h3><p></p><div class="mt"></div></div>';
    collTrack.appendChild(p);
  });
  var stepsEl = $('#steps');
  for (var si = 0; si < 3; si++) { var st = document.createElement('div'); st.className = 'st'; st.innerHTML = '<div class="n">0' + (si + 1) + '</div><h3></h3><p></p>'; stepsEl.appendChild(st); }
  var cardsEl = $('#cards');
  D.products.forEach(function (pr, i) {
    var a = document.createElement('article'); a.className = 'card'; a.dataset.type = pr.type; a.dataset.id = pr.id;
    var media = pr.img
      ? '<img src="' + pr.img + '-800.webp" srcset="' + pr.img + '-800.webp 800w, ' + pr.img + '-1600.webp 1600w" sizes="(max-width:860px) 46vw, 30vw" alt="" loading="lazy" style="object-position:' + pr.pos + '">'
      : '<canvas aria-hidden="true"></canvas>';
    a.innerHTML = '<div class="md">' + media + '<span class="num">0' + (i + 1) + '</span><div class="det"><small></small><p></p><button class="btn" type="button"></button></div></div>' +
      '<div class="info"><h3></h3><b></b><span></span></div>';
    cardsEl.appendChild(a);
    if (!pr.img) drawProduct($('canvas', a), pr.draw);
    $('.btn', a).addEventListener('click', function () { enquire(pr); });
  });
  $$('.card .md img').forEach(function (im) { im.alt = ''; });

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

  /* ---------- язык ---------- */
  var manTL = null, mqTween = null;
  function buildManifest() {
    var box = $('#manText'); box.textContent = '';
    box.setAttribute('aria-label', tr('man.text').replace(/\*/g, ''));
    var parts = tr('man.text').split(/(\*[^*]+\*)/);
    parts.forEach(function (part) {
      var hl = part.charAt(0) === '*';
      part.replace(/\*/g, '').split(/\s+/).filter(Boolean).forEach(function (w) {
        var s = document.createElement('span'); s.className = 'w' + (hl ? ' hl' : ''); s.textContent = w; s.setAttribute('aria-hidden', 'true');
        box.appendChild(s); box.appendChild(document.createTextNode(' '));
      });
    });
    if (manTL) { manTL.scrollTrigger && manTL.scrollTrigger.kill(); manTL.kill(); manTL = null; }
    if (!RM && window.gsap) {
      var ws = $$('.w', box);
      gsap.set(ws, { opacity: 0.14 });
      manTL = gsap.to(ws, { opacity: 1, ease: 'none', stagger: 0.2, duration: 0.5, scrollTrigger: { trigger: box, start: 'top 82%', end: 'bottom 48%', scrub: true } });
    }
  }
  function buildMarquee() {
    var tracks = $$('.marq .track'); var words = tr('mq');
    tracks.forEach(function (t) {
      t.textContent = '';
      for (var k = 0; k < 2; k++) words.forEach(function (w) { var s = document.createElement('span'); s.textContent = w; t.appendChild(s); });
    });
  }
  function applyLang(l, silent) {
    lang = l; html.lang = l;
    try { localStorage.setItem('noctis-lang', l); } catch (e) {}
    $$('[data-i18n]').forEach(function (el) { var v = T[l][el.dataset.i18n]; if (v != null) el.textContent = v; });
    $$('[data-i18n-html]').forEach(function (el) { var v = T[l][el.dataset.i18nHtml]; if (v != null) el.innerHTML = v; });
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    $$('.panel').forEach(function (p, i) { var c = D.collections[i][l]; $('.tg', p).textContent = c.tag; $('h3', p).textContent = c.name; $('p', p).textContent = c.text; $('.mt', p).textContent = c.meta; var im = $('img', p); if (im) im.alt = c.name + ' — ' + c.tag; });
    $$('.st', stepsEl).forEach(function (s, i) { $('h3', s).textContent = tr('steps')[i][0]; $('p', s).textContent = tr('steps')[i][1]; });
    $$('.card').forEach(function (a, i) {
      var pr = D.products[i], t = pr[l];
      $('.info h3', a).textContent = t.name; $('.info span', a).textContent = t.kind; $('.info b', a).textContent = fmt(pr.price) + ' €';
      $('.det small', a).textContent = t.mat; $('.det p', a).textContent = t.note + ' · ' + pr.carat + ' ' + tr('jw.ct'); $('.det .btn', a).textContent = tr('jw.req');
      var im = $('.md img', a); if (im) im.alt = t.name + ', ' + t.kind.toLowerCase(); var cv = $('.md canvas', a); if (cv) cv.setAttribute('aria-label', t.name + ', ' + t.kind.toLowerCase());
    });
    buildManifest(); buildMarquee();
    updateReadout();
    if (!silent && window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 60);
  }
  $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.lang !== lang) applyLang(b.dataset.lang); }); });

  /* ---------- состояние мастерской ---------- */
  var shopState = { cut: RM ? 1 : 0, set: RM ? 1 : 0, rot: 0, seg: 0 };
  function updateReadout() {
    var w = 4.6 - 2.2 * shopState.cut;
    $('#rdW').textContent = w.toFixed(2) + ' ct';
    $('#rdF').textContent = String(Math.round(shopState.cut * 57));
    $('#rdM').textContent = shopState.set > 0.5 ? tr('metal1') : tr('metal0');
  }

  /* ---------- ввод: курсор, наклон, свет ---------- */
  var ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, act: 0, last: 0 };
  var gyro = { on: false, x: 0, y: 0 };
  window.addEventListener('pointermove', function (e) { ptr.tx = e.clientX / innerWidth; ptr.ty = e.clientY / innerHeight; ptr.last = performance.now(); }, { passive: true });
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return; gyro.on = true;
    gyro.x = Math.max(-1, Math.min(1, e.gamma / 30)); gyro.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); ptr.last = performance.now();
  }, { passive: true });
  function askGyro() {
    var D0 = window.DeviceOrientationEvent;
    if (D0 && typeof D0.requestPermission === 'function') { D0.requestPermission().catch(function () {}); }
    window.removeEventListener('touchend', askGyro);
  }
  window.addEventListener('touchend', askGyro, { passive: true });

  var cur = $('.cur'), curX = 0, curY = 0, cx = 0, cy = 0;
  if (FINE) {
    html.classList.add('has-cur');
    window.addEventListener('pointermove', function (e) { curX = e.clientX; curY = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', function (e) { var t = e.target.closest && e.target.closest('a,button,.card,.chip,input,select,textarea,label'); cur.classList.toggle('hov', !!t); });
    $$('.mag').forEach(function (el) {
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); var dx = (e.clientX - r.left - r.width / 2) * 0.25, dy = (e.clientY - r.top - r.height / 2) * 0.35; el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- общий цикл рендера ---------- */
  var dprCap = MOBILE ? 1.6 : 2, clock = 0, introAmt = RM ? 1 : 0, scrollY0 = 0;
  function frame(time, dt) {
    var d = Math.min(dt || 16, 50) / 1000;
    if (!RM) clock += d;
    var now = performance.now();
    var active = now - ptr.last < 2500 ? 1 : 0;
    ptr.act += (active - ptr.act) * 0.06;
    ptr.x += (ptr.tx - ptr.x) * 0.08; ptr.y += (ptr.ty - ptr.y) * 0.08;
    if (FINE) { cx += (curX - cx) * 0.2; cy += (curY - cy) * 0.2; cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; }
    var dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    var autoX = Math.cos(clock * 0.45) * 0.6, autoY = Math.sin(clock * 0.37) * 0.5;
    var px = gyro.on ? gyro.x : (ptr.x * 2 - 1), py = gyro.on ? -gyro.y : -(ptr.y * 2 - 1);
    var lx = autoX + (px * 1.1 - autoX) * ptr.act, ly = autoY + (py * 1.0 - autoY) * ptr.act;
    if (heroGem.ok && heroGem.vis) {
      var g = heroGem, u = g.u; g.fit(dpr);
      var ratio = g.c.width / g.c.height;
      u.time = clock; u.rot = clock * 0.1 + scrollY0 * 0.0006;
      u.tilt = [px * 0.55 * (0.4 + ptr.act * 0.6), py * 0.55 * (0.4 + ptr.act * 0.6)];
      u.light = [lx, ly]; u.cut = 1; u.set = 0; u.n = 8;
      var big = ratio > 1.1;
      u.scale = (big ? 0.8 : 0.92) * (0.62 + 0.38 * introAmt);
      u.off = big ? [ratio * 0.36, -0.02] : [0, 0.52 * (1 / ratio) * 0.62];
      u.alpha = introAmt; g.render();
    }
    if (shopGem.ok && shopGem.vis) {
      var s = shopGem, v = s.u; s.fit(dpr);
      v.time = clock; v.rot = clock * 0.12 + shopState.rot; v.cut = shopState.cut; v.set = shopState.set; v.n = 8;
      v.tilt = [px * 0.4, py * 0.4]; v.light = [lx, ly];
      v.scale = 0.74 - shopState.set * 0.1 + (1 - shopState.cut) * 0.04; v.off = [0, 0]; v.alpha = 1;
      s.render();
    }
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.target.id === 'hero') heroGem.vis = e.isIntersecting; if (e.target.id === 'workshop') shopGem.vis = e.isIntersecting; });
  }, { threshold: 0 }) : null;
  if (io) { io.observe($('#hero')); io.observe($('#workshop')); } else { heroGem.vis = shopGem.vis = true; }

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
    if (window.gsap && !RM) gsap.fromTo('#ok > *', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });
  ['#fName', '#fCon', '#fInt', '#fDate'].forEach(function (id) { $(id).addEventListener('input', function () { var f = $(id).closest('.fld'); if (f) f.classList.remove('err'); }); });
  $('#fChk').addEventListener('change', function () { $('#fChkL').classList.remove('err'); });
  $('#okReset').addEventListener('click', function () { form.reset(); form.classList.remove('done'); $$('.err', form).forEach(function (n) { n.classList.remove('err'); }); $('#fName').focus(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });

  /* ---------- фильтр ---------- */
  $$('.chip').forEach(function (ch) {
    ch.addEventListener('click', function () {
      $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === ch)); });
      var f = ch.dataset.f, shown = [];
      $$('.card').forEach(function (a) { var on = f === 'all' || a.dataset.type === f; a.style.display = on ? '' : 'none'; if (on) shown.push(a); });
      if (window.gsap && !RM) gsap.fromTo(shown, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 100);
    });
  });

  /* ---------- скролл и анимации ---------- */
  var lenis = null;
  function goTo(sel) {
    var el = $(sel); if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.8, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }
  $$('[data-go]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); goTo(a.dataset.go); }); });

  function setupMotion() {
    gsap.registerPlugin(ScrollTrigger);
    if (!RM && window.Lenis) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    gsap.ticker.add(function (t, dt) { frame(t, dt); });

    var prog = $('.progress'); var nav = $('#nav'); var lastY = 0;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) {
      prog.style.transform = 'scaleX(' + s.progress + ')';
      var y = s.scroll(); scrollY0 = y; nav.classList.toggle('hide', y > lastY && y > 300); lastY = y;
    } });

    /* счётчики */
    $$('[data-count]').forEach(function (b) {
      var end = +b.dataset.count, pre = b.dataset.pre || '', suf = b.dataset.suf || '', o = { v: 0 };
      var set = function () { b.textContent = pre + Math.round(o.v) + suf; };
      if (RM) { o.v = end; set(); return; }
      ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: function () { gsap.to(o, { v: end, duration: end > 100 ? 2.2 : 1.4, ease: 'power2.out', onUpdate: set }); } });
    });

    if (RM) { updateReadout(); return; }

    /* hero: кинетическая типографика на скролле */
    var sc = { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero .l1', { xPercent: -14, scrollTrigger: sc });
    gsap.to('.hero .l2', { xPercent: 16, scrollTrigger: sc });
    gsap.to('.hero .l3', { xPercent: -8, scrollTrigger: sc });
    gsap.to('.hero .gem-wrap', { yPercent: 14, scale: 1.12, opacity: 0.2, scrollTrigger: sc });
    gsap.to('.hero .meta,.hero .tag', { opacity: 0, y: -40, scrollTrigger: { trigger: '#hero', start: '8% top', end: '45% top', scrub: true } });

    /* бегущая строка, скорость от скролла */
    var tracks = $$('.marq .track');
    mqTween = gsap.to(tracks, { xPercent: -100, ease: 'none', duration: 34, repeat: -1 });
    gsap.fromTo('.marq .band', { rotation: -6 }, { rotation: -2, ease: 'none', scrollTrigger: { trigger: '.marq', start: 'top bottom', end: 'bottom top', scrub: true } });
    if (lenis) lenis.on('scroll', function (e) { mqTween.timeScale(1 + Math.min(Math.abs(e.velocity) * 0.5, 8) * (e.direction < 0 ? -0.6 : 1)); });
    gsap.to('.manifest .diag', { rotation: 135, ease: 'none', scrollTrigger: { trigger: '.manifest', start: 'top bottom', end: 'bottom top', scrub: 1 } });

    /* коллекции: pinned горизонтальная прокрутка */
    var track = collTrack, cNow = $('#cNow'), pbar = $('.coll .pbar i');
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
    var tw = gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: {
      trigger: '#collections', pin: true, scrub: 0.7, start: 'top top', end: function () { return '+=' + Math.round(dist() * 1.05); }, invalidateOnRefresh: true,
      onUpdate: function (s) { pbar.style.transform = 'scaleX(' + s.progress + ')'; cNow.textContent = '0' + (Math.min(3, Math.floor(s.progress * 4)) + 1); }
    } });
    $$('.panel').forEach(function (p) {
      gsap.fromTo($('.ph img', p), { xPercent: 7 }, { xPercent: -7, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      gsap.fromTo($('.num', p), { xPercent: 30 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      gsap.from($('h3', p), { xPercent: 20, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: tw, start: 'left 90%', end: 'left 40%', scrub: true } });
    });

    /* мастерская: pinned-сцена из трёх шагов */
    var st = $$('.st', stepsEl), dots = $$('#dots b');
    gsap.set(st.slice(1), { opacity: 0 });
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
      trigger: '#workshop', pin: true, scrub: 0.8, start: 'top top', end: function () { return '+=' + Math.round(innerHeight * (MOBILE ? 3.2 : 3.6)); }, invalidateOnRefresh: true,
      onUpdate: updateReadout } });
    tl.to(shopState, { rot: 0.9, duration: 1 }, 0)
      .to(dots[0], { scaleX: 1, duration: 1 }, 0)
      .to(st[0], { opacity: 0, y: -30, duration: 0.15 }, 0.88)
      .fromTo(st[1], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.15 }, 1.0)
      .to(shopState, { cut: 1, rot: 2.6, duration: 1 }, 1)
      .to(dots[1], { scaleX: 1, duration: 1 }, 1)
      .to(st[1], { opacity: 0, y: -30, duration: 0.15 }, 1.88)
      .fromTo(st[2], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.15 }, 2.0)
      .to(shopState, { set: 1, rot: 3.4, duration: 1 }, 2)
      .to(dots[2], { scaleX: 1, duration: 1 }, 2)
      .to('#rg1', { rotation: 360, duration: 3 }, 0)
      .to('#rg2', { rotation: -240, duration: 3 }, 0);

    /* появление блоков */
    [['.jw .hd', 0], ['.book > div', 0], ['.book .form', 0.1], ['footer .cols', 0]].forEach(function (a) {
      gsap.from(a[0], { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', delay: a[1], scrollTrigger: { trigger: a[0], start: 'top 88%', once: true } });
    });
    $$('.card').forEach(function (a) {
      gsap.from(a, { y: 90, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: a, start: 'top 94%', once: true } });
      gsap.from($('.md', a), { clipPath: 'polygon(0 100%,100% 100%,100% 100%,0 100%)', duration: 1.3, ease: 'power4.out', clearProps: 'clipPath', scrollTrigger: { trigger: a, start: 'top 94%', once: true } });
    });
    gsap.fromTo('footer .big', { yPercent: 25, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'top 30%', scrub: true } });
    ScrollTrigger.addEventListener('refresh', updateReadout);
  }

  /* ---------- заставка и вступление ---------- */
  var introDone = false;
  function intro() {
    if (introDone) return; introDone = true;
    document.body.classList.remove('locked'); if (lenis) lenis.start();
    document.body.dataset.ready = '1';
    if (RM) { introAmt = 1; return; }
    var o = { v: 0 };
    gsap.to(o, { v: 1, duration: 2.4, ease: 'power3.out', onUpdate: function () { introAmt = o.v; } });
    gsap.to('.hero .mask>span', { yPercent: 0, duration: 1.5, ease: 'power4.out', stagger: 0.14, delay: 0.2 });
    gsap.to('.hero .tag,.hero .meta,.hero .hint', { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: 0.12, delay: 0.9 });
    gsap.to('.nav', { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 1 });
    setTimeout(function () { ScrollTrigger.refresh(); }, 1600);
  }
  function runPre() {
    var pre = $('#pre');
    if (RM) { pre.style.display = 'none'; intro(); return; }
    document.body.classList.add('locked'); if (lenis) lenis.stop();
    gsap.set('.hero .mask>span', { yPercent: 115 });
    gsap.set('.hero .tag,.hero .meta,.hero .hint', { opacity: 0, y: 20 });
    gsap.set('.nav', { opacity: 0, y: -20 });
    var cnt = $('#pre .cnt'), o = { v: 0 };
    var tl = gsap.timeline({ onComplete: function () { pre.style.display = 'none'; } });
    tl.to('#pre .glow', { opacity: 1, duration: 1.6, ease: 'power2.out' }, 0)
      .to('#pre .word span', { opacity: 1, duration: 0.2, stagger: 0.1 }, 0.1)
      .fromTo('#pre .word span', { y: 70, filter: 'blur(26px)', scale: 1.25 }, { y: 0, filter: 'blur(0px)', scale: 1, duration: 1.2, stagger: 0.1, ease: 'power3.out' }, 0.1)
      .to('#pre .bar i', { scaleX: 1, duration: 1.9, ease: 'power1.inOut' }, 0.1)
      .to(o, { v: 100, duration: 1.9, ease: 'power1.inOut', onUpdate: function () { cnt.textContent = String(Math.round(o.v)).padStart(3, '0'); } }, 0.1)
      .to('#pre .word', { letterSpacing: '.3em', duration: 1.2, ease: 'power2.inOut' }, 1.5)
      .to('#pre .word, #pre .bar, #pre .cnt, #pre .cap', { opacity: 0, duration: 0.4 }, 2.3)
      .call(intro, null, 2.45)
      .to('#pre', { clipPath: 'polygon(0 0,100% 0,100% 0,0 0)', duration: 1.1, ease: 'power4.inOut' }, 2.4);
    tl.set('#pre', { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)' }, 0);
    setTimeout(function () { intro(); pre.style.display = 'none'; }, 7000);
  }

  /* ---------- старт ---------- */
  applyLang(lang, true);
  if (window.gsap && window.ScrollTrigger) {
    try { setupMotion(); } catch (err) { console.error(err); }
    runPre();
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  } else {
    $('#pre').style.display = 'none'; html.classList.add('rm'); document.body.dataset.ready = '1';
    requestAnimationFrame(function loop(t) { frame(t, 16); requestAnimationFrame(loop); });
  }
  window.__noctis = { go: goTo, shop: shopState };
})();
