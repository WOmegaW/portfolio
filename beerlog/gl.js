/* BEERLOG — WebGL: тёплое боке + искры (фон) и дым кальяна (VIP-секция).
   Чистый WebGL1, без библиотек. API: window.BeerGL
     init({embers: canvas, smoke: canvas}) -> true/false  (ошибка в BeerGL.lastError)
     setScroll(p) · setPointer(x, y, down) · setIntensity(v) · resize()
     pause() · resume() · setReducedMotion(bool) · destroy()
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
    pause: function () { S.userPaused = true; stop(); },
    resume: function () { S.userPaused = false; start(); },
    setReducedMotion: function (b) { S.reduced = !!b; S.lastDraw = 0; start(); },
    destroy: function () {
      stop();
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
    _state: S
  };

  root.BeerGL = API;
})(window);
