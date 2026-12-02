/* BEERLOG — WebGL: тёплое боке + искры (фон) и дым кальяна (VIP-секция).
   Чистый WebGL1, без библиотек. API: window.BeerGL
     init({embers: canvas, smoke: canvas}) -> true/false  (ошибка в BeerGL.lastError)
     setScroll(p) · setPointer(x, y, down) · setIntensity(v) · resize()
     pause() · resume() · setReducedMotion(bool) · destroy()
     setTrail(bool) — пивной след за мышью/пальцем (по умолчанию включён; init({trail:false}) — без него)
*/
(function (root) {
  'use strict';

  var PREC = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var VS_FULL = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}';

  var COMMON = [
    'float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}',
    'vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.3));}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}'
  ].join('\n');

  /* ───── фон: тёмный бар + боке + прожектор + виньетка ───── */
  var FS_BG = PREC + 'uniform vec2 uRes,uPtr;uniform float uTime,uScroll,uPtrA,uI;\n' + COMMON + '\n' + [
    // слой боке: ячейки с кругом случайного размера, мерцание как у лампы
    'vec3 bokeh(vec2 p,float sc,float seed,float dens,float t,float par,float bright){',
    ' p.y-=uScroll*par;p*=sc;p+=vec2(t*.012*sc*(seed-1.5),t*.02*sc);',
    ' vec2 id=floor(p),f=fract(p);vec3 acc=vec3(0.);',
    ' for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){',
    '  vec2 g=vec2(float(i),float(j));vec2 c=id+g;float r=h21(c+seed);if(r>dens)continue;',
    '  vec2 o=h22(c*1.7+seed*3.1);vec2 q=f-g-o;',
    '  float rad=.14+.30*h21(c+seed*7.7);float d=length(q);',
    '  float fl=.62+.38*sin(t*(.5+2.2*h21(c+4.4))+r*60.);',
    '  fl*=.75+.25*sin(t*7.+r*90.)*step(.8,h21(c+9.9));',
    '  float disc=smoothstep(rad,rad*.82,d)*.55+smoothstep(.07,0.,abs(d-rad*.92))*.5;',
    '  float core=exp(-d*d/(rad*rad)*3.)*.35;',
    '  vec3 tint=mix(vec3(1.,.55,.14),vec3(1.,.74,.30),h21(c+1.3));',
    '  tint=mix(tint,vec3(1.,.9,.74),step(.88,h21(c+2.9))*.7);',
    '  acc+=tint*(disc+core)*fl*(.4+.6*h21(c+6.6));}',
    ' return acc*bright;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=vec2(uv.x*asp,uv.y);float t=uTime;',
    ' vec2 ptr=vec2(uPtr.x*asp,uPtr.y);',
    // фон: тёплый кирпично-деревянный градиент (низ теплее)
    ' vec3 col=vec3(.071,.063,.063);',
    ' col+=vec3(.16,.075,.025)*pow(1.-uv.y,2.2)*.55;',
    ' col+=vec3(.10,.045,.02)*exp(-pow(length((p-vec2(asp*.5,.55))*vec2(.7,1.)),2.)*2.)*.5;',
    // боке
    ' vec3 bk=bokeh(p,3.2,1.,.55,t,.10,.30)+bokeh(p+9.1,5.5,2.,.50,t,.22,.26)+bokeh(p+4.7,9.,3.,.45,t,.40,.22);',
    ' col+=bk*(.75+.25*uScroll);',
    // прожектор
    ' vec2 dv=p-ptr;float pd=length(dv);',
    ' float spot=exp(-pd*pd*9.)*uPtrA;',
    ' col+=vec3(1.,.62,.22)*spot*.20+vec3(1.,.8,.5)*exp(-pd*pd*70.)*uPtrA*.12;',
    // боке чуть ярче в прожекторе
    ' col+=bk*spot*.7;',
    // виньетка
    ' float vg=smoothstep(1.3,.3,length((uv-.5)*vec2(asp*.85,1.)*1.2));',
    ' col*=.45+.55*vg;',
    ' col*=uI;col+=vec3(.071,.063,.063)*(1.-uI)*.9;',
    ' col+=(h21(gl_FragCoord.xy+fract(t))-.5)/180.;',
    ' gl_FragColor=vec4(max(col,0.),1.);}'
  ].join('\n');

  /* ───── искры ───── */
  var VS_SPARK = [
    'attribute vec4 aA;uniform float uDpr,uI;varying float vA,vH;',
    'void main(){gl_Position=vec4(aA.xy*2.-1.,0.,1.);gl_PointSize=max(1.,aA.z*uDpr);vA=aA.w*uI;vH=aA.z;}'
  ].join('\n');
  var FS_SPARK = PREC + [
    'varying float vA,vH;',
    'void main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.;if(d>1.)discard;',
    ' float core=exp(-d*d*7.);float halo=pow(1.-d,2.)*.4;float a=(core+halo)*vA;',
    ' vec3 col=mix(vec3(1.,.55,.14),vec3(1.,.86,.5),core);',
    ' gl_FragColor=vec4(col*a,a);}'
  ].join('\n');

  /* ───── дым кальяна ───── */
  var FS_SMOKE = PREC + 'uniform vec2 uRes,uPtr;uniform float uTime,uPtrA,uI,uQ;\n' + COMMON + '\n' + [
    'float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);',
    ' for(int i=0;i<4;i++){if(i==3&&uQ<.5)break;s+=a*vn(p);p=m*p;a*=.5;}return s;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=vec2(uv.x*asp,uv.y);float t=uTime;',
    ' vec2 ptr=vec2(uPtr.x*asp,uPtr.y);vec2 dv=p-ptr;float pd=length(dv);',
    // дым расступается: смещение области выборки от курсора
    ' float push=exp(-pd*pd*7.)*uPtrA;vec2 pp=p+dv/(pd+.08)*push*.22;',
    // клубы поднимаются вверх, искажение (domain warp)
    ' vec2 q=pp*vec2(1.5,1.2);q.y-=t*.11;',
    ' vec2 w=vec2(fbm(q+vec2(0.,t*.05)),fbm(q+vec2(5.2,1.3)-t*.04));',
    ' float n=fbm(q*1.1+w*1.5+vec2(t*.03,0.));',
    ' float n2=fbm(q*2.2-w*1.2+vec2(7.3,-t*.08));',
    ' float dn=smoothstep(.24,.72,n*.75+n2*.5);',
    // плотность: гуще снизу, тает к верху, мягкие края по бокам
    ' float body=smoothstep(1.05,.05,uv.y)*.85+.15;',
    ' float edge=smoothstep(-.05,.06,uv.x)*smoothstep(1.05,.94,uv.x)*smoothstep(1.,.75,uv.y);',
    ' float dens=dn*body*edge*(uQ<.5?1.5:1.);dens*=1.-push*.7;',
    // цвет: розовый неон снизу, фиолетовый середина, лёгкие янтарные блики
    ' vec3 violet=vec3(.54,.36,1.),pink=vec3(1.,.28,.62),amber=vec3(1.,.68,.25);',
    ' vec3 c=mix(pink,violet,smoothstep(0.,.55,uv.y+n*.25));',
    ' c=mix(c,vec3(.36,.22,.78),smoothstep(.55,1.,uv.y)*.6);',
    ' c+=amber*pow(n2,3.)*.5*(1.-uv.y)*dn;',
    ' c*=.55+.9*n;',
    ' float glow=exp(-pow(uv.y*2.2,2.))*.14;',
    ' float a=clamp(dens*.62*uI,0.,.9);',
    ' vec3 col=c*a+pink*glow*uI*.35*edge;',
    ' col+=vec3(.7,.5,1.)*push*dens*.12;',
    ' gl_FragColor=vec4(col,clamp(a+glow*uI*.3,0.,1.));}'
  ].join('\n');

  /* ───── утилиты WebGL ───── */
  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(s) || 'shader error';
      gl.deleteShader(s); throw new Error(log);
    }
    return s;
  }
  function makeProgram(gl, vsSrc, fsSrc, uniforms, attribs) {
    var vs = compile(gl, gl.VERTEX_SHADER, vsSrc), fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    var pr = gl.createProgram();
    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    gl.detachShader(pr, vs); gl.detachShader(pr, fs); gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(pr) || 'link error';
      gl.deleteProgram(pr); throw new Error(log);
    }
    var o = { p: pr, u: {}, a: {} }, i;
    for (i = 0; i < uniforms.length; i++) o.u[uniforms[i]] = gl.getUniformLocation(pr, uniforms[i]);
    for (i = 0; i < attribs.length; i++) o.a[attribs[i]] = gl.getAttribLocation(pr, attribs[i]);
    return o;
  }
  function getGL(canvas, attrs) {
    var gl = null;
    try { gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs); } catch (e) { gl = null; }
    return gl;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }

  var isMobile = (function () {
    try {
      var ua = navigator.userAgent || '';
      return /Android|iPhone|iPad|iPod|Mobi/i.test(ua) ||
        (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '')) ||
        (root.matchMedia && root.matchMedia('(pointer:coarse)').matches);
    } catch (e) { return false; }
  })();

  /* ───── состояние ───── */
  var S = {
    inited: false, userPaused: false, reduced: false,
    scrollT: 0, scroll: 0, intensity: 1, inten: 1,
    ptr: { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, down: false, wasDown: false, act: 0, last: 0, set: false, burst: 0 },
    time: 0, raf: 0, last: 0, lastDraw: 0,
    embers: null, smoke: null, needResize: false, adaptive: true, frames: 0, ema: 16.7,
    listeners: [], observers: [], lastError: ''
  };
  function addL(target, ev, fn, opt) {
    target.addEventListener(ev, fn, opt || false);
    S.listeners.push([target, ev, fn, opt || false]);
  }

  function baseSize(L, cap) {
    var dpr = Math.min(root.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    L.dpr = dpr;
    var cw = L.canvas.clientWidth || root.innerWidth, ch = L.canvas.clientHeight || root.innerHeight;
    L.cssW = cw; L.cssH = ch;
    var k = dpr * L.scale;
    var w = Math.max(2, Math.round(cw * k)), h = Math.max(2, Math.round(ch * k));
    if (w !== L.canvas.width || h !== L.canvas.height) { L.canvas.width = w; L.canvas.height = h; }
    L.w = w; L.h = h;
  }

  /* ───── слой «embers» ───── */
  function EmberLayer(canvas) {
    this.canvas = canvas; this.gl = null; this.lost = false; this.visible = true;
    this.scale = 1; this.dpr = 1; this.w = 0; this.h = 0; this.cssW = 1; this.cssH = 1; this.minScale = 0.5;
    this.N = isMobile ? 90 : 170;
    this.px = 0.5; this.py = 0.5;
  }
  EmberLayer.prototype.populate = function () {
    var N = this.N, i;
    this.data = new Float32Array(N * 4);
    this.sim = [];
    for (i = 0; i < N; i++) {
      this.sim.push({ vx: 0, vy: 0, life: 0, max: 1, sz: 2, seed: rnd(0, 100), x: 0, y: 0 });
      this.spawn(i, true, false);
    }
  };
  // y вверх, 0..1
  EmberLayer.prototype.spawn = function (i, anywhere, atPtr) {
    var s = this.sim[i];
    if (atPtr) {
      var a = rnd(0, 6.283), sp = rnd(0.05, 0.26);
      s.x = this.px + rnd(-0.01, 0.01); s.y = this.py + rnd(-0.01, 0.01);
      s.vx = Math.cos(a) * sp / (this.cssW / this.cssH); s.vy = Math.sin(a) * sp * 0.8 + 0.05;
      s.max = rnd(0.8, 2.0);
    } else {
      s.x = Math.random(); s.y = anywhere ? Math.random() : rnd(-0.05, 0.1);
      s.vx = rnd(-0.01, 0.01); s.vy = rnd(0.03, 0.11);
      s.max = rnd(3.5, 8);
    }
    s.life = anywhere ? rnd(0, s.max) : 0;
    var r = Math.random();
    s.sz = r < 0.75 ? rnd(2.4, 4.4) : (r < 0.95 ? rnd(5, 8) : rnd(9, 13));
  };
  EmberLayer.prototype.build = function () {
    var gl = this.gl;
    this.prog = makeProgram(gl, VS_FULL, FS_BG, ['uRes', 'uPtr', 'uTime', 'uScroll', 'uPtrA', 'uI'], ['aP']);
    this.sp = makeProgram(gl, VS_SPARK, FS_SPARK, ['uDpr', 'uI'], ['aA']);
    this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.pbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.data, gl.DYNAMIC_DRAW);
    gl.disable(gl.DEPTH_TEST);
  };
  EmberLayer.prototype.init = function () {
    this.gl = getGL(this.canvas, { alpha: false, antialias: false, depth: false, stencil: false,
      powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!this.gl) return false;
    this.populate(); this.build();
    return true;
  };
  EmberLayer.prototype.size = function () { baseSize(this); };
  EmberLayer.prototype.update = function (dt, tm) {
    var N = this.N, D = this.data, asp = this.cssW / this.cssH, i;
    var pa = S.reduced ? 0 : S.ptr.act;
    var boost = 1 + S.scroll * 1.2; // к концу страницы — больше жизни
    var active = Math.floor(N * (0.45 + 0.55 * S.scroll));
    for (i = 0; i < N; i++) {
      var s = this.sim[i];
      s.life += dt * (s.max < 2.1 ? 1 : 1);
      if (s.life >= s.max) {
        // вблизи курсора часть искр рождается у него
        if (pa > 0.2 && Math.random() < 0.18 * pa) this.spawn(i, false, true);
        else this.spawn(i, false, false);
        if (i >= active) { s.life = -rnd(1, 4); }
      }
      if (s.life < 0) { s.life += dt; D[i * 4 + 3] = 0; D[i * 4 + 2] = 1; continue; }
      var dx = (s.x - this.px) * asp, dy = s.y - this.py, d2 = dx * dx + dy * dy;
      if (pa > 0.01 && d2 < 0.06) {
        var d = Math.sqrt(d2) + 1e-4, f = (1 - d / 0.245) * pa * 0.9;
        s.vx += dx / d * f * dt / asp; s.vy += dy / d * f * dt;
      }
      var damp = Math.exp(-dt * 0.9);
      s.vx = s.vx * damp + Math.sin(tm * 0.9 + s.seed) * 0.0035 * dt * 60 * 0.1;
      s.vy = s.vy * damp + 0.045 * (1 - damp);
      s.x += s.vx * dt * boost * 0.8 + Math.sin(tm * 1.3 + s.seed * 3.) * 0.0006;
      s.y += s.vy * dt * boost;
      var k = s.life / s.max, fade = Math.min(1, k * 8) * (1 - k) * (1 - k);
      var tw = 0.65 + 0.35 * Math.sin(tm * 9 + s.seed * 5);
      var o = i * 4;
      D[o] = s.x; D[o + 1] = s.y; D[o + 2] = s.sz * (1 - 0.35 * k); D[o + 3] = fade * tw * 1.7;
    }
  };
  EmberLayer.prototype.burstAt = function (n) {
    var c = 0, i;
    for (i = 0; i < this.N && c < n; i++) {
      var s = this.sim[i];
      if (s.life > s.max * 0.4 || s.life < 0) { this.spawn(i, false, true); s.vx *= 2.2; s.vy *= 2.2; s.max = rnd(0.7, 1.7); c++; }
    }
  };
  EmberLayer.prototype.draw = function (now) {
    var gl = this.gl, P = this.prog, i;
    gl.viewport(0, 0, this.w, this.h);
    gl.disable(gl.BLEND);
    gl.useProgram(P.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(P.a.aP);
    gl.vertexAttribPointer(P.a.aP, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(P.u.uRes, this.w, this.h);
    gl.uniform2f(P.u.uPtr, S.ptr.x, S.ptr.y);
    gl.uniform1f(P.u.uTime, S.time);
    gl.uniform1f(P.u.uScroll, S.scroll);
    gl.uniform1f(P.u.uPtrA, S.reduced ? 0 : S.ptr.act);
    gl.uniform1f(P.u.uI, S.inten);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(P.a.aP);
    // искры
    var Q = this.sp;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(Q.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data);
    gl.enableVertexAttribArray(Q.a.aA);
    gl.vertexAttribPointer(Q.a.aA, 4, gl.FLOAT, false, 16, 0);
    gl.uniform1f(Q.u.uDpr, this.dpr * this.scale);
    gl.uniform1f(Q.u.uI, Math.min(1, S.inten * 1.1));
    gl.drawArrays(gl.POINTS, 0, this.N);
    gl.disableVertexAttribArray(Q.a.aA);
  };
  EmberLayer.prototype.dispose = function () {
    var gl = this.gl; if (!gl || this.lost) return;
    if (this.prog) gl.deleteProgram(this.prog.p);
    if (this.sp) gl.deleteProgram(this.sp.p);
    if (this.buf) gl.deleteBuffer(this.buf);
    if (this.pbuf) gl.deleteBuffer(this.pbuf);
    this.prog = this.sp = this.buf = this.pbuf = null;
  };

  /* ───── слой «smoke» ───── */
  function SmokeLayer(canvas) {
    this.canvas = canvas; this.gl = null; this.lost = false; this.visible = false;
    this.scale = isMobile ? 0.45 : 0.6; this.dpr = 1; this.w = 0; this.h = 0; this.cssW = 1; this.cssH = 1;
    this.minScale = 0.3; this.px = 0.5; this.py = 0.5; this.pa = 0;
  }
  SmokeLayer.prototype.build = function () {
    var gl = this.gl;
    this.prog = makeProgram(gl, VS_FULL, FS_SMOKE, ['uRes', 'uPtr', 'uTime', 'uPtrA', 'uI', 'uQ'], ['aP']);
    this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  };
  SmokeLayer.prototype.init = function () {
    this.gl = getGL(this.canvas, { alpha: true, premultipliedAlpha: true, antialias: false,
      depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!this.gl) return false;
    this.build();
    return true;
  };
  SmokeLayer.prototype.size = function () { baseSize(this); };
  SmokeLayer.prototype.draw = function () {
    var gl = this.gl, P = this.prog;
    gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(P.a.aP);
    gl.vertexAttribPointer(P.a.aP, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(P.u.uRes, this.w, this.h);
    gl.uniform2f(P.u.uPtr, this.px, this.py);
    gl.uniform1f(P.u.uTime, S.time);
    gl.uniform1f(P.u.uPtrA, S.reduced ? 0 : this.pa);
    gl.uniform1f(P.u.uI, Math.max(0.25, S.inten));
    gl.uniform1f(P.u.uQ, this.scale < 0.4 ? 0.0 : 1.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(P.a.aP);
  };
  SmokeLayer.prototype.dispose = function () {
    var gl = this.gl; if (!gl || this.lost) return;
    if (this.prog) gl.deleteProgram(this.prog.p);
    if (this.buf) gl.deleteBuffer(this.buf);
    this.prog = this.buf = null;
  };

  /* ───── цикл ───── */
  function layers() { var a = []; if (S.embers) a.push(S.embers); if (S.smoke) a.push(S.smoke); return a; }
  function doResize() { S.needResize = false; layers().forEach(function (L) { if (!L.lost) L.size(); }); }
  function anyVisible() {
    return (S.embers && S.embers.visible && !S.embers.lost) || (S.smoke && S.smoke.visible && !S.smoke.lost);
  }
  function shouldRun() { return S.inited && !S.userPaused && !root.document.hidden && anyVisible(); }
  function start() {
    if (S.raf || !shouldRun()) return;
    S.last = 0; S.raf = root.requestAnimationFrame(frame);
  }
  function stop() { if (S.raf) { root.cancelAnimationFrame(S.raf); S.raf = 0; } }

  function frame(now) {
    S.raf = 0;
    if (!shouldRun()) return;
    var raw = S.last ? now - S.last : 16.7;
    S.last = now;
    var dt = Math.min(0.05, raw / 1000), tsc = S.reduced ? 0.03 : 1;
    S.time += dt * tsc;
    if (S.needResize) doResize();

    S.scroll += (S.scrollT - S.scroll) * (1 - Math.exp(-dt * 5));
    S.inten += (S.intensity - S.inten) * (1 - Math.exp(-dt * 5));
    var P = S.ptr, k = 1 - Math.exp(-dt * 12);
    P.x += (P.tx - P.x) * k; P.y += (P.ty - P.y) * k;
    var want = P.set && (now - P.last < 5000 || P.down) ? 1 : 0;
    P.act += (want - P.act) * (1 - Math.exp(-dt * (want ? 8 : 1.5)));

    var doDraw = !S.reduced || now - S.lastDraw > 100;
    if (doDraw) {
      S.lastDraw = now;
      var E = S.embers, M = S.smoke;
      if (E && !E.lost && E.visible) {
        E.px = P.x; E.py = P.y;
        if (P.burst > 0 && !S.reduced) { E.burstAt(P.burst); }
        P.burst = 0;
        E.update(dt * tsc, S.time);
        E.draw(now);
      } else { P.burst = 0; }
      if (M && !M.lost && M.visible) {
        var r = M.canvas.getBoundingClientRect();
        var vw = root.innerWidth || 1, vh = root.innerHeight || 1;
        M.px = (P.x * vw - r.left) / Math.max(1, r.width);
        // P.y — вверх от низа вьюпорта (внутренне); переводим в «вверх от низа canvas»
        M.py = 1 - ((1 - P.y) * vh - r.top) / Math.max(1, r.height);
        var inside = M.px > -0.2 && M.px < 1.2 && M.py > -0.2 && M.py < 1.2;
        M.pa = inside ? P.act : 0;
        M.draw();
      }
    }

    // адаптивное разрешение: смоук и фон
    if (S.adaptive && !S.reduced) {
      S.ema += (raw - S.ema) * 0.08;
      if (++S.frames % 40 === 0 && S.frames > 80 && S.ema > 22) {
        var tgt = (S.smoke && S.smoke.visible) ? S.smoke : S.embers;
        if (tgt && !tgt.lost && tgt.scale > tgt.minScale) {
          tgt.scale = Math.max(tgt.minScale, tgt.scale * 0.85);
          S.needResize = true; S.ema = 16.7;
        }
      }
    }
    S.raf = root.requestAnimationFrame(frame);
  }

  function hookLayer(L) {
    var cv = L.canvas;
    addL(cv, 'webglcontextlost', function (e) { e.preventDefault(); L.lost = true; });
    addL(cv, 'webglcontextrestored', function () {
      try { L.lost = false; L.build(); L.size(); start(); }
      catch (err) { L.lost = true; S.lastError = String(err && err.message || err); }
    });
    if ('IntersectionObserver' in root) {
      var io = new root.IntersectionObserver(function (en) {
        L.visible = en[en.length - 1].isIntersecting;
        if (L.visible) start();
      }, { threshold: 0 });
      io.observe(cv);
      S.observers.push(io);
    } else { L.visible = true; }
  }

  /* ───── пивной след за курсором / пальцем (свой canvas, поверх контента, pointer-events:none) ───── */
  var VS_RIB = [
    'attribute vec2 aP;attribute vec4 aQ;uniform vec2 uRes;varying float vV,vA,vL,vW;',
    'void main(){gl_Position=vec4(aP.x/uRes.x*2.-1.,1.-aP.y/uRes.y*2.,0.,1.);vV=aQ.x;vA=aQ.y;vL=aQ.z;vW=aQ.w;}'
  ].join('\n');
  var FS_RIB = PREC + 'uniform float uT;varying float vV,vA,vL,vW;\n' + COMMON + '\n' + [
    'void main(){',
    ' float e=abs(vV)*1.35;',                                   // 1.0 = край жидкости, дальше — мягкое свечение
    ' float body=smoothstep(1.,.74,e);float glow=exp(-max(e-.8,0.)*4.2)*.16;',
    ' float fade=pow(max(1.-vA,0.),.8);',
    ' float flow=vn(vec2(vL*.045-uT*2.4,vV*2.2+vA*3.));',
    ' vec3 lite=vec3(1.,.824,.478),amb=vec3(.89,.604,.231),dk=vec3(.45,.2,.04);',
    ' vec3 c=mix(lite,amb,smoothstep(.05,.7,e));c=mix(c,dk,smoothstep(.55,1.,e)*.85);',
    ' c*=.88+.24*flow;',
    // блик вдоль верхней кромки
    ' float hl=smoothstep(.17,0.,abs(vV+.36))*smoothstep(.02,.3,1.-e)*(.5+.5*flow);',
    ' c=mix(c,vec3(1.,.96,.85),clamp(hl*.8,0.,1.));',
    // пена по краям — гуще к хвосту
    ' float fn=vn(vec2(vL*.11+uT*.6,vV*3.4))*.65+vn(vec2(vL*.27,vV*7.+uT))*.35;',
    ' float foam=smoothstep(.58,.96,e)*smoothstep(.36,.62,fn+vA*.28)*smoothstep(1.12,.9,e);',
    ' c=mix(c,vec3(1.,.957,.863),foam);',
    // прозрачнее у краёв, ярче в центре
    ' float a=max(body*(.46+.54*(1.-e*e)),glow)*fade;a=max(a,foam*fade*.9);a=min(a,.94);',
    ' gl_FragColor=vec4(c*a,a);}'
  ].join('\n');
  var VS_PT = [
    'attribute vec2 aP;attribute vec4 aA;uniform vec2 uRes;uniform float uK;varying float vAl,vTy,vSd;',
    'void main(){gl_Position=vec4(aP.x/uRes.x*2.-1.,1.-aP.y/uRes.y*2.,0.,1.);gl_PointSize=max(1.,aA.x*uK);vAl=aA.y;vTy=aA.z;vSd=aA.w;}'
  ].join('\n');
  var FS_PT = PREC + 'varying float vAl,vTy,vSd;\n' + COMMON + '\n' + [
    'void main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.;if(d>1.)discard;',
    ' vec3 col;float a;',
    ' if(vTy<.5){',                                              // пузырь: кольцо + блик
    '  float ring=smoothstep(.2,0.,abs(d-.82));float fill=.14*smoothstep(1.,.5,d);',
    '  float sp=smoothstep(.3,0.,length(c*2.+vec2(.34,.4)));',
    '  col=mix(vec3(1.,.8,.45),vec3(1.,.96,.86),ring+sp);a=(ring*.8+fill+sp*.9)*vAl;',
    ' }else if(vTy<1.5){',                                       // капля
    '  float body=smoothstep(1.,.86,d);float sh=d;',
    '  col=mix(vec3(1.,.82,.46),vec3(.78,.4,.08),smoothstep(.1,.95,sh));',
    '  float sp=smoothstep(.36,0.,length(c*2.+vec2(.3,.34)));col=mix(col,vec3(1.,.97,.88),sp*.85);',
    '  a=body*vAl;',
    ' }else if(vTy<2.5){',                                       // пена: мягкий комок
    '  float n=vn(c*5.+vSd*40.);float r=.62+.38*n;',
    '  float body=smoothstep(r,r*.45,d);',
    '  col=mix(vec3(1.,.957,.863),vec3(1.,.86,.62),smoothstep(.1,.9,d)*.7);a=body*vAl;',
    ' }else if(vTy<3.5){',                                       // лопнувший пузырь: тонкое кольцо
    '  float ring=smoothstep(.1,0.,abs(d-.9));col=vec3(1.,.95,.84);a=ring*vAl*.8;',
    ' }else{',                                                    // головка струи: капля с ореолом
    '  float body=smoothstep(.66,.56,d);float glow=exp(-d*d*3.4)*.35;',
    '  col=mix(vec3(1.,.84,.5),vec3(.89,.58,.2),smoothstep(0.,.62,d));',
    '  float sp=smoothstep(.24,0.,length(c*2.+vec2(.2,.26)));col=mix(col,vec3(1.,.97,.88),sp*.8);',
    '  a=max(body*.97,glow)*vAl;',
    ' }',
    ' gl_FragColor=vec4(col*a,a);}'
  ].join('\n');

  var T = {
    on: true, ok: false, canvas: null, gl: null, lost: false, raf: 0, last: 0, t: 0, scale: 1, k: 1, cssW: 1, cssH: 1,
    strokes: [], cur: null, hx: 0, hy: 0, tx: 0, ty: 0, hasT: false, sp: 0, pdx: 0, pdy: 0, lastMove: -9, acc: 0, cum: 0,
    N: isMobile ? 130 : 300, q: isMobile ? 0.6 : 1, ema: 16.7, frames: 0, listeners: [], tap: null, mqRM: null
  };
  var LIFE = 1.15, SAG = 120, MAXPTS = 200;
  function tOn() { return T.ok && T.on && !S.reduced && !S.userPaused && !T.lost && !(T.mqRM && T.mqRM.matches); }

  T.init = function () {
    var cv = root.document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:60;pointer-events:none;visibility:hidden;background:transparent';
    var gl = getGL(cv, { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!gl) return false;
    T.canvas = cv; T.gl = gl;
    T.build();
    root.document.body.appendChild(cv);
    T.size();
    T.N = Math.max(60, T.N);
    var n = T.N;
    T.pp = new Float32Array(n * 9);               // x,y,vx,vy,life,max,size,kind,seed
    T.pl = 0;
    T.pbuf = new Float32Array((n + 4) * 6);
    T.rbuf = new Float32Array(4200 * 6);
    gl.bindBuffer(gl.ARRAY_BUFFER, T.pb); gl.bufferData(gl.ARRAY_BUFFER, T.pbuf, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, T.rb); gl.bufferData(gl.ARRAY_BUFFER, T.rbuf, gl.DYNAMIC_DRAW);
    try { T.mqRM = root.matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) { T.mqRM = null; }
    T.hook();
    T.ok = true;
    return true;
  };
  T.build = function () {
    var gl = T.gl;
    T.rp = makeProgram(gl, VS_RIB, FS_RIB, ['uRes', 'uT'], ['aP', 'aQ']);
    T.pr = makeProgram(gl, VS_PT, FS_PT, ['uRes', 'uK'], ['aP', 'aA']);
    T.rb = gl.createBuffer(); T.pb = gl.createBuffer();
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };
  T.size = function () {
    var cv = T.canvas, dpr = Math.min(root.devicePixelRatio || 1, 1.5);
    var cw = root.innerWidth || cv.clientWidth || 1, ch = root.innerHeight || cv.clientHeight || 1;
    T.cssW = cw; T.cssH = ch;
    T.k = dpr * T.scale;
    var w = Math.max(2, Math.round(cw * T.k)), h = Math.max(2, Math.round(ch * T.k));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  };
  T.hook = function () {
    function L(tg, ev, fn) { tg.addEventListener(ev, fn, { passive: true }); T.listeners.push([tg, ev, fn]); }
    var d = root.document;
    L(root, 'pointermove', function (e) { if (e.pointerType === 'touch') return; T.move(e.clientX, e.clientY, false); });
    L(root, 'pointerdown', function (e) { if (e.pointerType === 'touch') return; T.splash(e.clientX, e.clientY, 1); });
    L(d.documentElement, 'mouseleave', function () { T.end(); });
    L(root, 'touchstart', function (e) {
      var t0 = e.touches[0]; if (!t0) return;
      T.tap = { x: t0.clientX, y: t0.clientY, t: root.performance.now(), moved: 0 };
      T.move(t0.clientX, t0.clientY, true);
    });
    L(root, 'touchmove', function (e) {
      var t0 = e.touches[0]; if (!t0) return;
      if (T.tap) T.tap.moved = Math.max(T.tap.moved, Math.abs(t0.clientX - T.tap.x) + Math.abs(t0.clientY - T.tap.y));
      T.move(t0.clientX, t0.clientY, false);
    });
    var tend = function (e) {
      T.end();
      var tp = T.tap; T.tap = null;
      if (tp && e.type === 'touchend' && tp.moved < 12 && root.performance.now() - tp.t < 450) T.splash(tp.x, tp.y, 1);
    };
    L(root, 'touchend', tend); L(root, 'touchcancel', tend);
    L(root, 'resize', function () { if (T.ok) T.size(); });
    T.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); T.lost = true; T.clear(); });
    T.canvas.addEventListener('webglcontextrestored', function () {
      try { T.lost = false; T.build(); T.size(); } catch (err) { T.lost = true; }
    });
  };
  T.move = function (x, y, fresh) {
    if (!tOn()) return;
    T.tx = x; T.ty = y;
    if (fresh || !T.cur) {
      var s = { pts: [], live: true, n: 0 };
      T.strokes.push(s); T.cur = s;
      T.hx = x; T.hy = y; T.sp = 0; T.acc = 0; T.pdx = 0; T.pdy = 0;
    }
    T.lastMove = T.t;
    T.start();
  };
  T.end = function () { if (T.cur) { T.cur.live = false; T.cur = null; } };
  T.clear = function () {
    T.strokes = []; T.cur = null; T.pl = 0;
    if (T.gl && !T.lost) { T.gl.clearColor(0, 0, 0, 0); T.gl.clear(T.gl.COLOR_BUFFER_BIT); }
    if (T.canvas) T.canvas.style.visibility = 'hidden';
  };
  T.start = function () {
    if (T.raf || !T.ok || !tOn() || root.document.hidden) return;
    T.last = 0; T.canvas.style.visibility = 'visible';
    T.raf = root.requestAnimationFrame(T.frame);
  };
  T.stop = function () { if (T.raf) { root.cancelAnimationFrame(T.raf); T.raf = 0; } };
  T.add = function (x, y, vx, vy, life, size, kind) {
    var n = T.N, P = T.pp, i, o;
    // ищем свободный слот (сжатый список живых: [0..pl)); если полно — затираем самый старый
    if (T.pl < n) { i = T.pl++; } else { i = (T.over = ((T.over | 0) + 1) % n); }
    o = i * 9;
    P[o] = x; P[o + 1] = y; P[o + 2] = vx; P[o + 3] = vy; P[o + 4] = 0; P[o + 5] = life; P[o + 6] = size; P[o + 7] = kind; P[o + 8] = Math.random();
  };
  T.splash = function (x, y, f) {
    if (!tOn()) return;
    var q = T.q * f, i, a, s;
    var nf = Math.round(26 * q), nd = Math.round(40 * q), nb = Math.round(18 * q);
    for (i = 0; i < nf; i++) {          // пена: венчик
      a = rnd(0, 6.283); s = rnd(220, 820);
      T.add(x + Math.cos(a) * 6, y + Math.sin(a) * 6, Math.cos(a) * s, Math.sin(a) * s * 0.8 - 90, rnd(0.6, 1.2), rnd(18, 44), 2);
    }
    for (i = 0; i < nd; i++) {          // брызги вверх и в стороны
      a = rnd(-3.2, 0.06); s = rnd(380, 1250);
      T.add(x, y, Math.cos(a) * s * 0.9, Math.sin(a) * s, rnd(0.8, 1.5), rnd(4.5, 12), 1);
    }
    for (i = 0; i < nb; i++) {
      a = rnd(0, 6.283); s = rnd(60, 380);
      T.add(x + Math.cos(a) * 10, y + Math.sin(a) * 10, Math.cos(a) * s, Math.sin(a) * s - 60, rnd(0.7, 1.7), rnd(6, 20), 0);
    }
    // короткая «капля-кольцо»: плотная пена по кругу
    for (i = 0; i < Math.round(10 * q); i++) {
      a = i / 10 * 6.283;
      T.add(x + Math.cos(a) * 14, y + Math.sin(a) * 14, Math.cos(a) * 300, Math.sin(a) * 300, 0.55, 30, 2);
    }
    T.lastBurst = T.t; T.start();
  };

  T.frame = function (now) {
    T.raf = 0;
    if (!tOn() || root.document.hidden) { T.clear(); return; }
    var raw = T.last ? now - T.last : 16.7; T.last = now;
    var dt = Math.min(0.05, raw / 1000);
    T.t += dt;
    T.step(dt);
    T.draw();
    // адаптивность: сначала меньше разрешение, потом меньше частиц
    T.ema += (raw - T.ema) * 0.08;
    if (++T.frames % 40 === 0 && T.frames > 80 && T.ema > 22) {
      if (T.scale > 0.55) { T.scale *= 0.85; T.size(); } else if (T.q > 0.35) { T.q *= 0.8; }
      T.ema = 16.7;
    }
    var busy = T.pl > 0, i;
    for (i = 0; i < T.strokes.length && !busy; i++) if (T.strokes[i].pts.length) busy = true;
    if (T.cur && T.t - T.lastMove < 0.7) busy = true;
    if (busy) { T.raf = root.requestAnimationFrame(T.frame); } else { T.clear(); }
  };

  T.step = function (dt) {
    var i, s, P = T.pp, cur = T.cur;
    // голова догоняет цель
    if (cur) {
      var kk = 1 - Math.exp(-dt * 20), nx = T.hx + (T.tx - T.hx) * kk, ny = T.hy + (T.ty - T.hy) * kk;
      var dx = nx - T.hx, dy = ny - T.hy, seg = Math.sqrt(dx * dx + dy * dy);
      var inst = seg / Math.max(dt, 0.001);
      T.sp += (inst - T.sp) * (1 - Math.exp(-dt * 9));
      var sp = T.sp;
      if (seg > 0.05) {
        var ux = dx / seg, uy = dy / seg;
        var wBase = (5.6 + 9 * clamp(sp / 800, 0, 1)) * (isMobile ? 0.92 : 1);
        var stepPx = 5 + sp * 0.012;
        var d0 = stepPx - T.acc, dd = d0, tt0 = T.t - dt;
        while (dd <= seg) {
          var f = dd / seg, px = T.hx + dx * f, py = T.hy + dy * f;
          var w = wBase * Math.min(1, 0.3 + 0.18 * cur.n);
          cur.pts.push({ x: px, y: py, t: tt0 + dt * f, w: w, L: T.cum += stepPx });
          if (T.cum > 2048) T.cum -= 2048;
          cur.n++;
          if (cur.pts.length > MAXPTS) cur.pts.shift();
          // пена и пузырьки по краям струи
          var nrx = -uy, nry = ux, side = Math.random() < 0.5 ? -1 : 1;
          if (Math.random() < 0.8 * T.q) T.add(px + nrx * side * w * rnd(0.7, 1.2), py + nry * side * w * rnd(0.7, 1.2), rnd(-16, 16), rnd(-14, 6), rnd(0.5, 1.05), rnd(9, 20) * (0.75 + sp / 1500), 2);
          if (Math.random() < 0.45 * T.q) T.add(px + nrx * side * w * rnd(0.2, 1.1), py + nry * side * w * rnd(0.2, 1.1), rnd(-8, 8), rnd(-30, -8), rnd(0.6, 1.5), rnd(3, 11), 0);
          dd += stepPx;
        }
        T.acc = seg - (dd - stepPx);
        // капли по инерции: на скорости и на резких поворотах
        var turn = Math.abs(T.pdx * uy - T.pdy * ux);
        var nd = 0;
        if (sp > 420) nd += (sp - 420) / 800 * T.q;
        if (turn > 0.22 && sp > 280) nd += (turn * 3 + sp / 900) * T.q;
        while (nd > 0) {
          if (Math.random() < nd) {
            var pvx = T.pdx || ux, pvy = T.pdy || uy, m = Math.random() < 0.5 ? 1 : 0;
            var vx = (ux * (1 - m) + pvx * m) * sp * 0.5 + -uy * rnd(-1, 1) * sp * 0.22;
            var vy = (uy * (1 - m) + pvy * m) * sp * 0.5 + ux * rnd(-1, 1) * sp * 0.22 - rnd(0, 140);
            var vm = Math.sqrt(vx * vx + vy * vy); if (vm > 1500) { vx *= 1500 / vm; vy *= 1500 / vm; }
            T.add(T.hx + rnd(-4, 4), T.hy + rnd(-4, 4), vx, vy, rnd(0.7, 1.3), rnd(3, 8.5), 1);
          }
          nd -= 1;
        }
        T.pdx = ux; T.pdy = uy;
        T.hx = nx; T.hy = ny; T.lastMove = T.t;
      }
      // остановились — с головки капает
      var idle = T.t - T.lastMove;
      if (idle > 0.12 && idle < 0.7 && Math.random() < dt * 8 * T.q) T.add(T.hx + rnd(-3, 3), T.hy + 4, rnd(-12, 12), 0, 1, rnd(3.5, 6), 1);
    }
    // сгорание старых точек
    for (i = T.strokes.length - 1; i >= 0; i--) {
      s = T.strokes[i];
      while (s.pts.length && T.t - s.pts[0].t > LIFE) s.pts.shift();
      if (!s.pts.length && !s.live) T.strokes.splice(i, 1);
    }
    // частицы
    for (i = 0; i < T.pl; i++) {
      var o = i * 9, k, life;
      P[o + 4] += dt; life = P[o + 4];
      if (life >= P[o + 5] || P[o + 1] > T.cssH + 40) {
        // удаляем: заменяем последней живой
        var lo = (--T.pl) * 9, j;
        for (j = 0; j < 9; j++) P[o + j] = P[lo + j];
        i--; continue;
      }
      var kind = P[o + 7];
      if (kind === 1) {             // капля: гравитация
        P[o + 3] += 1750 * dt; var dg = Math.exp(-dt * 0.5); P[o + 2] *= dg;
      } else if (kind === 2) {      // пена: тормозит, чуть всплывает
        var dm = Math.exp(-dt * 3.2); P[o + 2] *= dm; P[o + 3] = P[o + 3] * dm - 10 * dt;
      } else {                      // пузырь: всплывает, виляет
        var dm2 = Math.exp(-dt * 2.2); P[o + 2] = P[o + 2] * dm2 + Math.sin(life * 7 + P[o + 8] * 30) * 26 * dt;
        P[o + 3] = P[o + 3] * dm2 - 62 * dt;
      }
      P[o] += P[o + 2] * dt; P[o + 1] += P[o + 3] * dt;
    }
  };

  T.draw = function () {
    var gl = T.gl, i, v = T.rbuf, n = 0, P = T.pp, B = T.pbuf, m = 0;
    gl.viewport(0, 0, T.canvas.width, T.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    // лента
    var si, pi, last = -1, first;
    for (si = 0; si < T.strokes.length; si++) {
      var s = T.strokes[si], list = s.pts, cnt = list.length;
      var headV = s.live && cnt > 0 && T.t - T.lastMove < 0.5;
      var tot = cnt + (headV ? 1 : 0);
      if (tot < 2 || n + tot * 2 + 2 > 4180) continue;
      if (n > 0) { // вырожденные треугольники между лентами
        var lo = (n - 1) * 6; for (i = 0; i < 6; i++) v[n * 6 + i] = v[lo + i]; n++; first = true;
      } else first = false;
      var hw = headV ? T.pw || 0 : 0;
      for (pi = 0; pi < tot; pi++) {
        var p = pi < cnt ? list[pi] : { x: T.hx, y: T.hy, t: T.t, w: list[cnt - 1].w, L: list[cnt - 1].L + 3 };
        var pa = list[Math.max(0, Math.min(pi, cnt - 1) - 1)], pb = pi + 1 < cnt ? list[pi + 1] : { x: T.hx, y: T.hy };
        if (pi >= cnt) pa = list[cnt - 1], pb = p;
        var tx = pb.x - pa.x, ty = pb.y - pa.y, tl = Math.sqrt(tx * tx + ty * ty) || 1;
        var nx = -ty / tl, ny = tx / tl;
        var age = T.t - p.t, a = clamp(age / LIFE, 0, 1);
        var wt = p.w * Math.pow(1 - a, 0.5) * 1.35, sag = age * age * SAG;
        var x = p.x, y = p.y + sag, o;
        for (var sd = -1; sd <= 1; sd += 2) {
          o = n * 6;
          v[o] = x + nx * wt * sd; v[o + 1] = y + ny * wt * sd; v[o + 2] = sd; v[o + 3] = a; v[o + 4] = p.L; v[o + 5] = wt;
          n++;
          if (first) { for (i = 0; i < 6; i++) v[o + 6 + i] = v[o + i]; n++; first = false; }
        }
      }
    }
    if (n > 2) {
      var R = T.rp;
      gl.useProgram(R.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, T.rb);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, v.subarray(0, n * 6));
      gl.enableVertexAttribArray(R.a.aP); gl.vertexAttribPointer(R.a.aP, 2, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(R.a.aQ); gl.vertexAttribPointer(R.a.aQ, 4, gl.FLOAT, false, 24, 8);
      gl.uniform2f(R.u.uRes, T.cssW, T.cssH); gl.uniform1f(R.u.uT, T.t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
      gl.disableVertexAttribArray(R.a.aP); gl.disableVertexAttribArray(R.a.aQ);
    }
    // частицы + головка струи
    var cur = T.cur;
    if (cur && cur.pts.length > 1) {
      var idle = T.t - T.lastMove, hk = 1 - clamp((idle - 0.1) / 0.45, 0, 1);
      if (hk > 0.01) {
        var hwid = cur.pts[cur.pts.length - 1].w;
        B[0] = T.hx; B[1] = T.hy; B[2] = hwid * 2.9 * (0.55 + 0.45 * hk); B[3] = hk; B[4] = 4; B[5] = 0; m = 1;
      }
    }
    for (i = 0; i < T.pl; i++) {
      var o2 = i * 9, k = P[o2 + 4] / P[o2 + 5], kind = P[o2 + 7], sz = P[o2 + 6], al = 1, ty2 = kind;
      if (kind === 0) {                 // пузырь: в конце лопается кольцом
        if (k > 0.86) { ty2 = 3; var pk = (k - 0.86) / 0.14; sz *= 1 + pk * 0.7; al = 1 - pk; } else al = Math.min(1, k * 10);
      } else if (kind === 1) { al = k > 0.8 ? (1 - k) / 0.2 : 1; sz *= k > 0.8 ? 0.5 + 0.5 * (1 - k) / 0.2 : 1; }
      else { al = Math.min(1, k * 9) * Math.pow(1 - k, 1.0); sz *= 0.85 + 0.5 * k; }
      var ob = m * 6; B[ob] = P[o2]; B[ob + 1] = P[o2 + 1]; B[ob + 2] = sz; B[ob + 3] = al; B[ob + 4] = ty2; B[ob + 5] = P[o2 + 8]; m++;
    }
    if (m) {
      var Q = T.pr;
      gl.useProgram(Q.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, T.pb);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.subarray(0, m * 6));
      gl.enableVertexAttribArray(Q.a.aP); gl.vertexAttribPointer(Q.a.aP, 2, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(Q.a.aA); gl.vertexAttribPointer(Q.a.aA, 4, gl.FLOAT, false, 24, 8);
      gl.uniform2f(Q.u.uRes, T.cssW, T.cssH); gl.uniform1f(Q.u.uK, T.k);
      gl.drawArrays(gl.POINTS, 0, m);
      gl.disableVertexAttribArray(Q.a.aP); gl.disableVertexAttribArray(Q.a.aA);
    }
  };
  T.destroy = function () {
    T.stop();
    T.listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], { passive: true }); });
    T.listeners = [];
    if (T.canvas) {
      var gl = T.gl, ext = gl && !T.lost && gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
      if (T.canvas.parentNode) T.canvas.parentNode.removeChild(T.canvas);
    }
    T.canvas = T.gl = null; T.ok = false; T.strokes = []; T.cur = null; T.pl = 0;
  };

  /* ───── API ───── */
  var API = {
    init: function (opts) {
      try {
        if (S.inited) return true;
        opts = opts || {};
        if (!opts.embers && !opts.smoke) return false;
        if (!root.WebGLRenderingContext) return false;
        S.adaptive = opts.adaptive !== false;
        var E = null, M = null;
        if (opts.embers) {
          E = new EmberLayer(opts.embers);
          var dpr = Math.min(root.devicePixelRatio || 1, isMobile ? 1.5 : 2);
          E.scale = Math.min(1, (isMobile ? 1.0 : 1.4) / dpr);
          if (!E.init()) return false;
        }
        if (opts.smoke) {
          M = new SmokeLayer(opts.smoke);
          if (!M.init()) { if (E) E.dispose(); return false; }
        }
        S.embers = E; S.smoke = M;
        layers().forEach(hookLayer);
        if (E) E.visible = true;
        addL(root, 'resize', API.resize);
        addL(root.document, 'visibilitychange', function () { if (root.document.hidden) stop(); else start(); });
        if ('ResizeObserver' in root) {
          var ro = new root.ResizeObserver(function () { S.needResize = true; });
          layers().forEach(function (L) { ro.observe(L.canvas); });
          S.observers.push(ro);
        }
        doResize();
        S.inited = true;
        start();
        if (opts.trail !== false) { try { T.init(); } catch (e3) { S.lastError = String(e3 && e3.message || e3); try { T.destroy(); } catch (e4) { /* ignore */ } } }
        return true;
      } catch (e) {
        S.lastError = String(e && e.message || e);
        try { API.destroy(); } catch (e2) { /* ignore */ }
        return false;
      }
    },
    setScroll: function (p, immediate) {
      p = clamp(+p || 0, 0, 1); S.scrollT = p;
      if (immediate) S.scroll = p;
    },
    setPointer: function (x, y, down) {
      var P = S.ptr;
      P.tx = clamp(+x || 0, 0, 1); P.ty = 1 - clamp(+y || 0, 0, 1);
      if (!P.set) { P.x = P.tx; P.y = P.ty; P.set = true; }
      down = !!down;
      if (down && !P.down) P.burst = isMobile ? 26 : 40;
      P.down = down; P.last = root.performance.now();
      if (S.inited) start();
    },
    setIntensity: function (v, immediate) {
      S.intensity = clamp(+v, 0, 1);
      if (immediate) S.inten = S.intensity;
    },
    resize: function () { S.needResize = true; if (S.inited && !S.raf) doResize(); },
    pause: function () { S.userPaused = true; stop(); T.stop(); T.clear(); },
    resume: function () { S.userPaused = false; start(); },
    setReducedMotion: function (b) { S.reduced = !!b; S.lastDraw = 0; start(); if (S.reduced) T.clear(); },
    setTrail: function (b) { T.on = !!b; if (!T.on) T.clear(); },
    destroy: function () {
      stop(); T.destroy();
      S.listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
      S.listeners = [];
      S.observers.forEach(function (o) { o.disconnect(); });
      S.observers = [];
      layers().forEach(function (L) {
        L.dispose();
        var ext = L.gl && !L.lost && L.gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
      });
      S.embers = S.smoke = null; S.inited = false;
    },
    get lastError() { return S.lastError; },
    _state: S,
    _trail: T
  };

  root.BeerGL = API;
})(window);
