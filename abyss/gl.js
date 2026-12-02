/* ABYSSAL — WebGL: вода (фон) и светящиеся существа (секция «полночная зона»).
   Чистый WebGL1, без библиотек. API: window.AbyssGL
     init({water: canvas, deep: canvas}) -> true/false
     setScroll(p[, immediate]) · setPointer(x, y, down) · resize()
     pause() · resume() · setReducedMotion(bool) · destroy()
*/
(function (root) {
  'use strict';

  var TEAL = [0.098, 0.827, 0.773];   // #19d3c5
  var AMBER = [1.0, 0.698, 0.243];    // #ffb23e

  /* ───────────── шейдеры ───────────── */

  var PREC = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';

  var VS_FULL = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}';

  // Вода: градиент глубины, каустика, лучи, морской снег, пузырьки, «фонарь»
  var FS_WATER = PREC + [
    'uniform vec2 uRes,uPtr;',
    'uniform float uTime,uScroll,uPtrA,uQ;',
    '#define TAU 6.28318530718',
    'float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}',
    'vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.3));}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}',
    // каустика (тайлящаяся, итеративное искажение)
    'float caustic(vec2 uv,float t){',
    ' vec2 p=mod(uv*TAU,TAU)-250.;vec2 i=p;float c=1.,inten=.005;',
    ' for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));',
    '  i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));',
    '  c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));}',
    ' c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}',
    // морской снег
    'float snow(vec2 p,float sc,float spd,float seed,float dens,float t,float par){',
    ' p.y-=uScroll*12.*par;p*=sc;p.y+=t*spd;p.x+=sin(p.y*.7+seed)*.3;',
    ' vec2 id=floor(p),f=fract(p)-.5;float r=h21(id+seed);if(r>dens)return 0.;',
    ' vec2 o=(h22(id+seed*3.1)-.5)*.5;float d=length(f-o);',
    ' float sz=.035+.05*h21(id+9.1);float tw=.55+.45*sin(t*(1.+3.*r)+r*40.);',
    ' return (smoothstep(sz,0.,d)+exp(-d*d*120.)*.35)*tw;}',
    // пузырьки
    'float bubbles(vec2 p,float t,float sc,float seed){',
    ' p*=sc;p.y-=t*.55;p.x+=sin(p.y*.8+seed)*.25;',
    ' vec2 id=floor(p),f=fract(p)-.5;float r=h21(id+seed);if(r>.3)return 0.;',
    ' vec2 o=(h22(id+seed+3.)-.5)*.5;float rad=.06+.11*h21(id+7.);vec2 q=f-o;float d=length(q);',
    ' float ring=smoothstep(.025,0.,abs(d-rad));',
    ' float hl=smoothstep(rad*.45,0.,length(q-vec2(-rad*.35,rad*.35)))*.9;',
    ' return ring*.65+hl+smoothstep(rad,0.,d)*.07;}',
    'vec3 colAt(float x){',
    ' vec3 c=mix(vec3(.08,.56,.60),vec3(.03,.37,.51),smoothstep(0.,.14,x));',
    ' c=mix(c,vec3(.015,.17,.32),smoothstep(.10,.35,x));',
    ' c=mix(c,vec3(.008,.055,.13),smoothstep(.30,.65,x));',
    ' c=mix(c,vec3(.003,.012,.035),smoothstep(.60,1.,x));return c;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=vec2(uv.x*asp,uv.y);',
    ' float t=uTime,s=uScroll;vec2 ptr=vec2(uPtr.x*asp,uPtr.y);',
    ' float lit=1.-smoothstep(0.,.55,s);',
    ' vec3 col=colAt(s+(1.-uv.y)*.16);',
    // солнечное пятно сверху
    ' float sd=length((p-vec2(asp*.58,1.18))*vec2(.8,1.));',
    ' col+=vec3(.35,.95,.9)*exp(-sd*sd*2.2)*.26*lit;',
    // лучи света
    ' if(s<.75){float x=p.x+(1.-uv.y)*.5;',
    '  float r=vn(vec2(x*3.6,t*.12))*.6+vn(vec2(x*8.5+5.,-t*.09))*.4;',
    '  r=smoothstep(.28,.88,r);float rf=pow(uv.y,1.5)*(1.-smoothstep(0.,.7,s));',
    '  col+=vec3(.45,1.,.95)*r*rf*.34;}',
    // каустика
    ' float cs=1.-smoothstep(0.,.5,s+(1.-uv.y)*.1);',
    ' if(cs>.01){vec2 cuv=p*.8+vec2(vn(p*1.5+t*.05)*.06,0.);',
    '  float cau=caustic(cuv,t*.5+23.)*.7;',
    '  if(uQ>.5)cau+=caustic(cuv*1.65+3.7,t*.4+9.)*.45;',
    '  col+=vec3(.42,1.,.92)*cau*cs*(.22+.5*uv.y);}',
    // «туман» глубины
    ' float murk=vn(p*1.8+vec2(t*.04,-t*.03))*.6+vn(p*4.+t*.05)*.4;',
    ' col+=vec3(.0,.05,.07)*murk*smoothstep(.15,.8,s);',
    // фонарь у курсора
    ' vec2 dv=p-ptr;float pd=length(dv);',
    ' float lant=exp(-pd*pd*16.)*uPtrA;float gain=mix(.28,.85,smoothstep(.05,.6,s));',
    // снег
    ' vec2 sp=p+dv/(pd+.1)*.05*exp(-pd*pd*3.)*uPtrA;',
    ' float dens=mix(.12,.55,smoothstep(0.,.8,s));',
    ' float sn=snow(sp,6.,.16,1.,dens,t,1.)*.55+snow(sp+7.3,12.,.28,2.,dens,t,.6)*.5;',
    ' if(uQ>.5)sn+=snow(sp+2.1,22.,.5,3.,dens*.9,t,.35)*.45;',
    ' col+=vec3(.78,1.,.98)*sn*(.35+.65*smoothstep(0.,.5,s)+lant*2.)*mix(.8,1.,smoothstep(0.,.3,s));',
    // биолюминесцентные искры (глубже)
    ' float bio=smoothstep(.22,.6,s);',
    ' if(bio>.01){float fl=snow(sp*1.1+4.4,9.,.08,5.,.5,t*1.4,.8);',
    '  float tw=pow(.5+.5*sin(t*1.6+h21(floor(sp*9.))*60.),6.);',
    '  vec3 fc=mix(vec3(.1,.83,.77),vec3(1.,.7,.24),step(.62,h21(floor(sp*9.+4.))));',
    '  col+=fc*fl*tw*bio*(.9+lant*2.5);}',
    // пузырьки
    ' float bamt=1.-smoothstep(0.,.5,s);',
    ' if(bamt>.01){float b=bubbles(sp,t,5.,1.)+bubbles(sp+3.1,t*1.3,9.,4.)*.8;',
    '  col+=vec3(.7,1.,.98)*b*bamt*.7;}',
    // свет фонаря
    ' col+=vec3(.30,.85,.82)*lant*gain*.38;',
    ' col+=vec3(1.,.7,.3)*exp(-pd*pd*90.)*uPtrA*smoothstep(.2,.7,s)*.12;',
    // виньетка
    ' float vg=smoothstep(1.25,.25,length((uv-.5)*vec2(asp*.9,1.)*1.25));',
    ' col*=mix(1.,.5+.5*vg,.25+.75*smoothstep(.05,.7,s));',
    ' col+=(h21(gl_FragCoord.xy+fract(t))-.5)/200.;',
    ' gl_FragColor=vec4(max(col,0.),1.);}'
  ].join('\n');

  // Частицы-планктон (точки с мягким свечением)
  var VS_PART = [
    'attribute vec4 aA;attribute float aPh;',
    'uniform vec2 uPtr;uniform float uTime,uPtrA,uDpr,uAsp;',
    'varying float vHue,vGlow,vSz;',
    'void main(){',
    ' vec2 d=(aA.xy-uPtr)*vec2(uAsp,1.);float near=exp(-dot(d,d)*12.)*uPtrA;',
    ' float pu=.55+.45*sin(uTime*(.8+fract(aPh*7.)*.8)+aPh*20.);',
    ' gl_Position=vec4(aA.xy*2.-1.,0.,1.);',
    ' gl_PointSize=aA.z*uDpr*(.85+.35*pu+near*1.1);',
    ' vHue=aA.w;vSz=aA.z;vGlow=pu*.75+.15+near*1.6;}'
  ].join('\n');
  var FS_PART = PREC + [
    'varying float vHue,vGlow,vSz;',
    'void main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.;if(d>1.)discard;',
    ' float core=exp(-d*d*6.);float halo=pow(1.-d,2.)*.55;',
    ' float k=mix(1.,.33,smoothstep(6.,24.,vSz));',
    ' float a=(core+halo)*vGlow*k;',
    ' vec3 col=mix(vec3(.098,.827,.773),vec3(1.,.698,.243),vHue);',
    ' col=mix(col,vec3(1.),core*.35);',
    ' gl_FragColor=vec4(col*a,a);}'
  ].join('\n');

  // Квады существ
  var VS_QUAD = [
    'attribute vec2 aQ;uniform vec2 uRes,uCen,uHalf;varying vec2 vQ;',
    'void main(){vQ=aQ;vec2 px=uCen+aQ*uHalf;gl_Position=vec4(px/uRes*2.-1.,0.,1.);}'
  ].join('\n');

  // Медуза: купол + рёбра + кольцо + щупальца-синусоиды
  var FS_JELLY = PREC + [
    'varying vec2 vQ;uniform float uTime,uPh,uHue,uGlow,uTilt;',
    'void main(){',
    ' vec2 q=vQ*vec2(.5,.8);float ct=cos(uTilt),st=sin(uTilt);q=mat2(ct,-st,st,ct)*q;',
    ' float pu=sin(uPh);float sx=1.+.10*pu,sy=1.-.17*pu;',
    ' vec2 bc=vec2(0.,.30);vec2 bq=q-bc;float ry=(bq.y>0.)?.27*sy:(.13+.012*sin(q.x*42.+uPh*2.))*sy;',
    ' vec2 b=vec2(bq.x/(.34*sx),bq.y/ry);float d=length(b);',
    ' float inside=1.-smoothstep(.92,1.,d);',
    ' float rimY=bc.y-.12*sy*sqrt(max(0.,1.-pow(q.x/(.34*sx),2.)));',
    ' float cut=1.;float bell=inside;',
    ' float edge=exp(-pow((d-.96)*16.,2.));',
    ' float ribs=pow(abs(sin(atan(b.x,b.y)*7.)),12.)*smoothstep(.12,.9,d)*bell;',
    ' float gon=exp(-pow((length(vec2(bq.x/.2,(bq.y+.03)/.09))-1.)*5.,2.))*bell;',
    ' float bellA=bell*(.10+.34*pow(d,1.6))+edge*.95+ribs*.42;',
    ' vec3 hc=mix(vec3(.098,.827,.773),vec3(1.,.698,.243),uHue);',
    ' vec3 oc=mix(vec3(1.,.698,.243),vec3(.098,.827,.773),uHue);',
    ' float ty=rimY-q.y;float tent=0.,arm=0.;',
    ' if(ty>-.01){float fade=1.-smoothstep(0.,.62,ty);',
    '  for(int i=0;i<9;i++){float fi=float(i);float bx=(fi/8.-.5)*.56*sx;',
    '   float w=sin(ty*14.-uTime*2.2+fi*1.9)*.07*ty+sin(ty*5.-uTime*1.3+fi)*.04*ty;',
    '   float dx=q.x-(bx*(1.-.35*ty)+w);',
    '   tent+=exp(-dx*dx*30000.)*(.5+.5*sin(ty*70.-uTime*3.+fi*2.))*(.45+.55*fade)*fade;}',
    '  float af=1.-smoothstep(0.,.36,ty);',
    '  for(int j=0;j<3;j++){float fj=float(j);',
    '   float aw=sin(ty*9.-uTime*1.6+fj*2.3)*.05*ty*2.;float ax=q.x-((fj-1.)*.07+aw);',
    '   arm+=exp(-ax*ax*5500.)*af*(.55+.45*sin(ty*38.+fj*3.-uTime*2.));}}',
    ' vec3 col=hc*(bellA+tent*.8)+oc*(gon*.5+arm*.55)+hc*arm*.25;',
    ' col*=uGlow;',
    ' vec2 qa=q-vec2(0.,.12);col+=hc*exp(-dot(qa,qa)*9.)*.075*uGlow;',
    ' col+=hc*exp(-dot(b,b)*1.1)*.10*uGlow*cut;',
    ' float win=smoothstep(1.,.78,abs(vQ.x))*smoothstep(1.,.8,abs(vQ.y));',
    ' col*=win;gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));}'
  ].join('\n');

  // Удильщик: контур тела, зубы, глаз, стебель с янтарной приманкой
  var FS_ANGLER = PREC + [
    'varying vec2 vQ;uniform float uTime,uPh,uGlow,uDir;',
    'float sdSeg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}',
    'float bh(float x){float u=clamp((x+.30)/.57,0.,1.);return .16*sin(3.14159*pow(u,1.5))+.012;}',
    'void main(){',
    ' vec2 q=vQ*vec2(.75,.45);q.x*=uDir;',
    ' vec3 T=vec3(.098,.827,.773),A=vec3(1.,.698,.243);',
    ' float u=(q.x+.30)/.57;float uc=clamp(u,0.,1.);',
    ' float h=bh(q.x);float yb=q.y-sin(uTime*1.8+uPh-u*3.)*.012*(1.-uc);float ad=abs(yb);',
    ' float inU=step(0.,u)*step(u,1.);float ed=ad-h;',
    ' float rim=exp(-pow(ed*70.,2.))*inU;',
    ' float fill=(1.-smoothstep(-.012,0.,ed))*inU*(.045+.07*smoothstep(.05,-.15,yb));',
    ' float fx=-.30-q.x;float fh=.012+fx*.55;float fyy=abs(yb);',
    ' float ff=step(0.,fx)*step(fx,.19)*(1.-smoothstep(.10,.19,fx));',
    ' float fin=ff*(exp(-pow((fyy-fh)*70.,2.))*.6+(1.-smoothstep(fh-.012,fh,fyy))*.05+pow(abs(sin(yb/(fx+.05)*5.)),8.)*.12*step(fyy,fh));',
    ' float inM=step(.06,q.x)*step(q.x,.27)*step(ad,h+.012);',
    ' float yl=-.075+(q.x-.06)/.2*.055;float yu=yl+.05;',
    ' float mouth=inM*smoothstep(.006,0.,abs(q.y-yl))*.8;',
    ' float tri=abs(fract(q.x*42.)-.5)*2.,tri2=abs(fract(q.x*42.+.5)-.5)*2.;',
    ' float tooth=inM*step(yl,q.y)*smoothstep(.004,0.,(q.y-yl)-.034*(1.-tri))*.9;',
    ' tooth+=inM*step(q.y,yu)*smoothstep(.004,0.,(yu-q.y)-.028*(1.-tri2))*.7;',
    ' vec2 ep=q-vec2(.15,.05);float eye=exp(-dot(ep,ep)*7000.)*1.4+exp(-pow((length(ep)-.026)*80.,2.))*.4;',
    ' float ph=0.;for(int i=0;i<6;i++){float fi=float(i);float px=-.2+fi*.07;vec2 pp=vec2(px,-bh(px)*.78);',
    '  vec2 dd=q-pp;ph+=exp(-dot(dd,dd)*26000.)*(.5+.5*sin(uTime*1.5+fi*2.1+uPh));}',
    ' vec2 L=vec2(.37+.025*sin(uTime*1.3+uPh),.15+.02*cos(uTime*1.7+uPh));',
    ' vec2 P0=vec2(.10,.16),C=vec2(.20,.34);float sd=1e3;vec2 prev=P0;',
    ' for(int i=1;i<=8;i++){float t=float(i)/8.;vec2 pt=(1.-t)*(1.-t)*P0+2.*(1.-t)*t*C+t*t*L;sd=min(sd,sdSeg(q,prev,pt));prev=pt;}',
    ' float stalk=exp(-sd*sd*60000.)*.8;',
    ' vec2 lq=q-L;float lb=dot(lq,lq);float fl=.8+.2*sin(uTime*3.1+uPh)+.15*sin(uTime*7.3);',
    ' float lure=(exp(-lb*8000.)*2.2+exp(-lb*700.)*.9+exp(-lb*45.)*.42)*fl;',
    ' float la=atan(lq.y,lq.x);lure+=exp(-lb*160.)*pow(abs(cos(la*3.+uTime*.5)),6.)*.5;',
    ' float lh=exp(-dot(q-L,q-L)*14.);',
    ' vec3 col=T*(rim*.6+fill+fin+mouth*.5+tooth*.35+ph*.8+eye*.7)+T*stalk*.45+A*stalk*.3;',
    ' col+=A*(rim+fill*2.)*lh*1.0;col+=A*lure+vec3(1.,.95,.8)*exp(-lb*20000.)*1.2;',
    ' col+=A*tooth*lh*.9;col+=vec3(1.)*eye*.15;',
    ' col*=uGlow;',
    ' float win=smoothstep(1.,.72,abs(vQ.x))*smoothstep(1.,.72,abs(vQ.y));',
    ' col*=win;gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));}'
  ].join('\n');

  /* ───────────── утилиты WebGL ───────────── */

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(s) || 'shader error';
      gl.deleteShader(s);
      throw new Error(log);
    }
    return s;
  }

  function makeProgram(gl, vsSrc, fsSrc, uniforms, attribs) {
    var vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
    var fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    var pr = gl.createProgram();
    gl.attachShader(pr, vs);
    gl.attachShader(pr, fs);
    gl.linkProgram(pr);
    gl.detachShader(pr, vs); gl.detachShader(pr, fs);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(pr) || 'link error';
      gl.deleteProgram(pr);
      throw new Error(log);
    }
    var o = { p: pr, u: {}, a: {} }, i;
    for (i = 0; i < uniforms.length; i++) o.u[uniforms[i]] = gl.getUniformLocation(pr, uniforms[i]);
    for (i = 0; i < attribs.length; i++) o.a[attribs[i]] = gl.getAttribLocation(pr, attribs[i]);
    return o;
  }

  function getGL(canvas, attrs) {
    var gl = null;
    try {
      gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    } catch (e) { gl = null; }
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

  /* ───────────── состояние ───────────── */

  var S = {
    inited: false, userPaused: false, reduced: false,
    scrollT: 0, scroll: 0,
    ptr: { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, down: false, act: 0, last: 0, set: false },
    time: 0, raf: 0, last: 0, lastDraw: 0,
    water: null, deep: null,
    needResize: false, adaptive: true, frames: 0, ema: 16.7,
    listeners: [], observers: [],
    lastError: ''
  };

  function addL(target, ev, fn, opt) {
    target.addEventListener(ev, fn, opt || false);
    S.listeners.push([target, ev, fn, opt || false]);
  }

  /* ───────────── слой «вода» ───────────── */

  function WaterLayer(canvas) {
    this.canvas = canvas; this.gl = null; this.lost = false; this.visible = true;
    this.scale = 1; this.dpr = 1; this.w = 0; this.h = 0; this.minScale = 0.45;
  }
  WaterLayer.prototype.build = function () {
    var gl = this.gl;
    this.prog = makeProgram(gl, VS_FULL, FS_WATER,
      ['uRes', 'uPtr', 'uTime', 'uScroll', 'uPtrA', 'uQ'], ['aP']);
    this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  };
  WaterLayer.prototype.init = function () {
    this.gl = getGL(this.canvas, { alpha: false, antialias: false, depth: false, stencil: false,
      powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!this.gl) return false;
    this.build();
    return true;
  };
  WaterLayer.prototype.size = function () {
    var cap = isMobile ? 1.5 : 2;
    this.dpr = Math.min(root.devicePixelRatio || 1, cap);
    var cw = this.canvas.clientWidth || root.innerWidth, ch = this.canvas.clientHeight || root.innerHeight;
    var k = this.dpr * this.scale;
    var w = Math.max(2, Math.round(cw * k)), h = Math.max(2, Math.round(ch * k));
    if (w !== this.canvas.width || h !== this.canvas.height) {
      this.canvas.width = w; this.canvas.height = h;
    }
    this.w = w; this.h = h;
  };
  WaterLayer.prototype.draw = function () {
    var gl = this.gl, P = this.prog;
    gl.viewport(0, 0, this.w, this.h);
    gl.useProgram(P.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(P.a.aP);
    gl.vertexAttribPointer(P.a.aP, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(P.u.uRes, this.w, this.h);
    gl.uniform2f(P.u.uPtr, S.ptr.x, S.ptr.y);
    gl.uniform1f(P.u.uTime, S.time);
    gl.uniform1f(P.u.uScroll, S.scroll);
    gl.uniform1f(P.u.uPtrA, S.reduced ? 0 : S.ptr.act);
    gl.uniform1f(P.u.uQ, isMobile && this.scale * this.dpr < 0.9 ? 0.0 : 1.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  WaterLayer.prototype.dispose = function () {
    var gl = this.gl; if (!gl || this.lost) return;
    if (this.prog) gl.deleteProgram(this.prog.p);
    if (this.buf) gl.deleteBuffer(this.buf);
    this.prog = this.buf = null;
  };

  /* ───────────── слой «глубина» ───────────── */

  function DeepLayer(canvas) {
    this.canvas = canvas; this.gl = null; this.lost = false; this.visible = false;
    this.w = 0; this.h = 0; this.dpr = 1; this.cssW = 1; this.cssH = 1;
    this.N = isMobile ? 170 : 320;
    this.parts = null; this.pdata = null;
    this.jellies = []; this.anglers = [];
    this.px = 0.5; this.py = 0.5; this.pa = 0;
  }
  DeepLayer.prototype.build = function () {
    var gl = this.gl;
    this.pp = makeProgram(gl, VS_PART, FS_PART,
      ['uPtr', 'uTime', 'uPtrA', 'uDpr', 'uAsp'], ['aA', 'aPh']);
    var uc = ['uRes', 'uCen', 'uHalf', 'uTime', 'uPh', 'uGlow'];
    this.jp = makeProgram(gl, VS_QUAD, FS_JELLY, uc.concat(['uHue', 'uTilt']), ['aQ']);
    this.ap = makeProgram(gl, VS_QUAD, FS_ANGLER, uc.concat(['uDir']), ['aQ']);
    this.pbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.pdata, gl.DYNAMIC_DRAW);
    this.qbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.qbuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
  };
  DeepLayer.prototype.populate = function () {
    var N = this.N, i, p = [];
    this.pdata = new Float32Array(N * 5);
    for (i = 0; i < N; i++) {
      var r = Math.random(), sz;
      if (r < 0.84) sz = rnd(2, 5); else if (r < 0.97) sz = rnd(6, 12); else sz = rnd(16, 28);
      p.push({ vx: rnd(-0.004, 0.004), vy: rnd(0.002, 0.012), seed: rnd(0, 100), ex: 0, ey: 0 });
      var o = i * 5;
      this.pdata[o] = Math.random(); this.pdata[o + 1] = Math.random();
      this.pdata[o + 2] = sz; this.pdata[o + 3] = Math.random() < 0.26 ? 1 : 0;
      this.pdata[o + 4] = Math.random();
    }
    this.parts = p;
    var nj = isMobile ? 4 : 6, na = isMobile ? 2 : 3;
    this.jellies = []; this.anglers = [];
    for (i = 0; i < nj; i++) this.jellies.push({
      x: (i + 0.5) / nj + rnd(-0.08, 0.08), y: rnd(0.1, 1.0), vx: 0, vy: 0, ex: 0, ey: 0,
      size: rnd(0.65, 1.15), ph: rnd(0, 6.28), sp: rnd(0.8, 1.3), hue: (i % 3 === 1) ? 1 : 0,
      tilt: 0, seed: rnd(0, 100)
    });
    for (i = 0; i < na; i++) this.anglers.push({
      x: rnd(0.2, 0.8), y: rnd(0.15, 0.85), vx: 0, vy: 0, ex: 0, ey: 0,
      size: rnd(0.75, 1.1), ph: rnd(0, 6.28), dir: Math.random() < 0.5 ? 1 : -1, seed: rnd(0, 100)
    });
  };
  DeepLayer.prototype.init = function () {
    this.gl = getGL(this.canvas, { alpha: true, premultipliedAlpha: true, antialias: false,
      depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!this.gl) return false;
    this.populate();
    this.build();
    return true;
  };
  DeepLayer.prototype.size = function () {
    var cap = isMobile ? 1.5 : 2;
    this.dpr = Math.min(root.devicePixelRatio || 1, cap);
    this.cssW = this.canvas.clientWidth || 300; this.cssH = this.canvas.clientHeight || 300;
    var w = Math.max(2, Math.round(this.cssW * this.dpr)), h = Math.max(2, Math.round(this.cssH * this.dpr));
    if (w !== this.canvas.width || h !== this.canvas.height) { this.canvas.width = w; this.canvas.height = h; }
    this.w = w; this.h = h;
  };

  // Симуляция существ; координаты 0..1 внутри canvas, y вверх
  function steer(o, dt, px, py, pa, down, asp, curious, flee) {
    var dx = (px - o.x) * asp, dy = py - o.y, d = Math.sqrt(dx * dx + dy * dy) + 1e-4;
    if (pa > 0.01) {
      if (down) {
        if (d < 0.5) { var f = (1 - d / 0.5) * flee * pa; o.ex -= dx / d * f * dt / asp; o.ey -= dy / d * f * dt; }
      } else if (d < 0.6) {
        var near = d < 0.14 ? -(0.14 - d) * 8 : (1 - d / 0.6);
        var g = near * curious * pa; o.ex += dx / d * g * dt / asp; o.ey += dy / d * g * dt;
      }
    }
    var damp = Math.exp(-dt * 1.4); o.ex *= damp; o.ey *= damp;
  }

  DeepLayer.prototype.update = function (dt, tm) {
    var asp = this.cssW / this.cssH, N = this.N, i, P = this.parts, D = this.pdata;
    var px = this.px, py = this.py, pa = S.reduced ? 0 : this.pa, down = S.ptr.down;
    for (i = 0; i < N; i++) {
      var p = P[i], o = i * 5;
      var x = D[o], y = D[o + 1];
      var wob = Math.sin(tm * 0.23 + p.seed + y * 5) * 0.004;
      var dx = (x - px) * asp, dy = y - py, d2 = dx * dx + dy * dy;
      if (pa > 0.01 && d2 < 0.09) {
        var d = Math.sqrt(d2) + 1e-4, f = (1 - d / 0.3) * pa;
        var dir = down ? -1 : 1;
        p.ex += (dx / d * dir * 0.22 + (-dy / d) * 0.12) * f * dt / asp;
        p.ey += (dy / d * dir * 0.22 + (dx / d) * 0.12) * f * dt;
      }
      var damp = Math.exp(-dt * 1.8); p.ex *= damp; p.ey *= damp;
      x += (p.vx + wob + p.ex) * dt;
      y += (p.vy + p.ey + Math.cos(tm * 0.19 + p.seed) * 0.002) * dt;
      if (x < -0.04) x = 1.04; else if (x > 1.04) x = -0.04;
      if (y > 1.04) y = -0.04; else if (y < -0.04) y = 1.04;
      D[o] = x; D[o + 1] = y;
    }
    var J = this.jellies, j, n;
    for (j = 0; j < J.length; j++) {
      n = J[j];
      n.ph += dt * 2.1 * n.sp;
      var th = Math.pow(Math.max(0, Math.sin(n.ph)), 2);
      var vy = 0.010 + 0.040 * th, vx = Math.sin(tm * 0.17 + n.seed) * 0.012;
      steer(n, dt, px, py, pa, down, asp, 0.05, 0.30);
      n.x += (vx + n.ex) * dt; n.y += (vy + n.ey) * dt;
      n.tilt += ((vx + n.ex) * 5 - n.tilt) * Math.min(1, dt * 2);
      if (n.y > 1.3) { n.y = -0.3; n.x = rnd(0.05, 0.95); n.ex = n.ey = 0; }
      else if (n.y < -0.45) n.y = -0.45;
      n.x = clamp(n.x, -0.15, 1.15);
    }
    var A = this.anglers, a;
    for (a = 0; a < A.length; a++) {
      n = A[a];
      n.ph += dt * 0.6;
      var vxa = n.dir * 0.014, vya = Math.sin(tm * 0.31 + n.seed) * 0.006;
      steer(n, dt, px, py, pa, down, asp, 0.04, 0.35);
      n.x += (vxa + n.ex) * dt; n.y += (vya + n.ey) * dt;
      if (n.x > 1.25 && n.dir > 0) { n.dir = -1; n.y = rnd(0.15, 0.85); }
      else if (n.x < -0.25 && n.dir < 0) { n.dir = 1; n.y = rnd(0.15, 0.85); }
      n.y = clamp(n.y, 0.05, 0.95);
    }
  };

  DeepLayer.prototype.draw = function (tm) {
    var gl = this.gl, w = this.w, h = this.h, i;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    var ptrA = S.reduced ? 0 : this.pa, asp = this.cssW / this.cssH;
    var base = clamp(Math.min(this.cssW, this.cssH * 1.1) * 0.34, 120, 360) * this.dpr;

    // существа
    var Q = this.jp;
    gl.useProgram(Q.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.qbuf);
    gl.enableVertexAttribArray(Q.a.aQ);
    gl.vertexAttribPointer(Q.a.aQ, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(Q.u.uRes, w, h);
    gl.uniform1f(Q.u.uTime, tm);
    var J = this.jellies, n, sz;
    for (i = 0; i < J.length; i++) {
      n = J[i]; sz = base * n.size;
      gl.uniform2f(Q.u.uCen, n.x * w, n.y * h);
      gl.uniform2f(Q.u.uHalf, sz * 0.5, sz * 0.8);
      gl.uniform1f(Q.u.uPh, n.ph);
      gl.uniform1f(Q.u.uHue, n.hue);
      gl.uniform1f(Q.u.uGlow, 0.85 + 0.2 * Math.sin(n.ph - 0.8));
      gl.uniform1f(Q.u.uTilt, n.tilt);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    var AQ = this.ap, A = this.anglers;
    gl.useProgram(AQ.p);
    gl.enableVertexAttribArray(AQ.a.aQ);
    gl.vertexAttribPointer(AQ.a.aQ, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(AQ.u.uRes, w, h);
    gl.uniform1f(AQ.u.uTime, tm);
    for (i = 0; i < A.length; i++) {
      n = A[i]; sz = base * 1.15 * n.size;
      gl.uniform2f(AQ.u.uCen, n.x * w, n.y * h);
      gl.uniform2f(AQ.u.uHalf, sz * 0.75, sz * 0.45);
      gl.uniform1f(AQ.u.uPh, n.ph);
      gl.uniform1f(AQ.u.uGlow, 0.9);
      gl.uniform1f(AQ.u.uDir, n.dir);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // частицы
    var PP = this.pp;
    gl.useProgram(PP.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pdata);
    gl.enableVertexAttribArray(PP.a.aA);
    gl.vertexAttribPointer(PP.a.aA, 4, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(PP.a.aPh);
    gl.vertexAttribPointer(PP.a.aPh, 1, gl.FLOAT, false, 20, 16);
    gl.uniform2f(PP.u.uPtr, this.px, this.py);
    gl.uniform1f(PP.u.uTime, tm);
    gl.uniform1f(PP.u.uPtrA, ptrA);
    gl.uniform1f(PP.u.uDpr, this.dpr);
    gl.uniform1f(PP.u.uAsp, asp);
    gl.drawArrays(gl.POINTS, 0, this.N);
    gl.disableVertexAttribArray(PP.a.aA);
    gl.disableVertexAttribArray(PP.a.aPh);
  };
  DeepLayer.prototype.dispose = function () {
    var gl = this.gl; if (!gl || this.lost) return;
    [this.pp, this.jp, this.ap].forEach(function (p) { if (p) gl.deleteProgram(p.p); });
    if (this.pbuf) gl.deleteBuffer(this.pbuf);
    if (this.qbuf) gl.deleteBuffer(this.qbuf);
  };

  /* ───────────── цикл ───────────── */

  function layers() { var a = []; if (S.water) a.push(S.water); if (S.deep) a.push(S.deep); return a; }

  function doResize() {
    S.needResize = false;
    layers().forEach(function (L) { if (!L.lost) L.size(); });
  }

  function anyVisible() {
    return (S.water && S.water.visible && !S.water.lost) || (S.deep && S.deep.visible && !S.deep.lost);
  }

  function shouldRun() {
    return S.inited && !S.userPaused && !root.document.hidden && anyVisible();
  }

  function start() {
    if (S.raf || !shouldRun()) return;
    S.last = 0;
    S.raf = root.requestAnimationFrame(frame);
  }
  function stop() {
    if (S.raf) { root.cancelAnimationFrame(S.raf); S.raf = 0; }
  }

  function frame(now) {
    S.raf = 0;
    if (!shouldRun()) return;
    var raw = S.last ? now - S.last : 16.7;
    S.last = now;
    var dt = Math.min(0.05, raw / 1000);
    var tsc = S.reduced ? 0.03 : 1;
    S.time += dt * tsc;

    if (S.needResize) doResize();

    // плавный скролл и указатель
    S.scroll += (S.scrollT - S.scroll) * (1 - Math.exp(-dt * 6));
    var P = S.ptr, k = 1 - Math.exp(-dt * 10);
    P.x += (P.tx - P.x) * k; P.y += (P.ty - P.y) * k;
    var want = P.set && (now - P.last < 6000 || P.down) ? 1 : 0;
    P.act += (want - P.act) * (1 - Math.exp(-dt * (want ? 6 : 1.2)));

    // кадр не чаще 10 раз/с при reduced motion
    var doDraw = !S.reduced || now - S.lastDraw > 100;
    if (doDraw) {
      S.lastDraw = now;
      var W = S.water, D = S.deep;
      if (W && !W.lost && W.visible) W.draw();
      if (D && !D.lost && D.visible) {
        var r = D.canvas.getBoundingClientRect();
        var vw = root.innerWidth || 1, vh = root.innerHeight || 1;
        D.px = (P.x * vw - r.left) / Math.max(1, r.width);
        D.py = 1 - (P.y * vh - r.top) / Math.max(1, r.height);
        D.pa = P.act;
        D.update(dt * tsc, S.time);
        D.draw(S.time);
      }
    }

    // адаптивное разрешение воды
    if (S.adaptive && !S.reduced && S.water && !S.water.lost) {
      S.ema += (raw - S.ema) * 0.08;
      if (++S.frames % 40 === 0 && S.frames > 80 && S.ema > 22 && S.water.scale > S.water.minScale) {
        S.water.scale = Math.max(S.water.minScale, S.water.scale * 0.85);
        S.needResize = true;
      }
    }
    S.raf = root.requestAnimationFrame(frame);
  }

  /* ───────────── потеря контекста, видимость ───────────── */

  function hookLayer(L) {
    var cv = L.canvas;
    addL(cv, 'webglcontextlost', function (e) { e.preventDefault(); L.lost = true; });
    addL(cv, 'webglcontextrestored', function () {
      try {
        L.lost = false;
        L.build();
        L.size();
        start();
      } catch (err) { L.lost = true; S.lastError = String(err && err.message || err); }
    });
    if ('IntersectionObserver' in root) {
      var io = new root.IntersectionObserver(function (en) {
        L.visible = en[en.length - 1].isIntersecting;
        if (L.visible) start();
      }, { threshold: 0 });
      io.observe(cv);
      S.observers.push(io);
    } else {
      L.visible = true;
    }
  }

  /* ───────────── публичный API ───────────── */

  var API = {
    init: function (opts) {
      try {
        if (S.inited) return true;
        opts = opts || {};
        if (!opts.water && !opts.deep) return false;
        if (!root.WebGLRenderingContext) return false;
        S.adaptive = opts.adaptive !== false;
        var W = null, D = null;
        if (opts.water) {
          W = new WaterLayer(opts.water);
          var cap = isMobile ? 1.5 : 2, dpr = Math.min(root.devicePixelRatio || 1, cap);
          W.scale = Math.min(1, (isMobile ? 1.0 : 1.4) / dpr);
          if (!W.init()) return false;
        }
        if (opts.deep) {
          D = new DeepLayer(opts.deep);
          if (!D.init()) { if (W) W.dispose(); return false; }
          D.visible = false;
        }
        S.water = W; S.deep = D;
        layers().forEach(hookLayer);
        if (W) W.visible = true;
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
      p = clamp(+p || 0, 0, 1);
      S.scrollT = p;
      if (immediate) S.scroll = p;
    },
    setPointer: function (x, y, down) {
      var P = S.ptr;
      P.tx = clamp(+x, 0, 1); P.ty = 1 - clamp(+y, 0, 1);
      if (!P.set) { P.x = P.tx; P.y = P.ty; P.set = true; }
      P.down = !!down; P.last = root.performance.now();
      if (S.inited) start();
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
      S.water = S.deep = null; S.inited = false;
    },
    get lastError() { return S.lastError; },
    // для отладки/проверок
    _state: S
  };

  root.AbyssGL = API;
})(window);
