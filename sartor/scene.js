/* Sartor & Vell — WebGL-сцена «одежда собирается на фигуре» (Three.js r152, без сборщиков).
   Рисует в canvas#stage. Прогресс: window.SARTOR.onProgress(cb(p, idx, g)) или window.SARTOR_SCENE.setProgress(p).
   ?dbg — ползунок прогресса, ?p=0.4 — стартовое значение, ?nogl — не запускаться. Концепт, компания вымышлена. */
(function () {
  'use strict';
  var W = window, D = document, html = D.documentElement;
  var PARAMS = location.search;
  if (/[?&]nogl/.test(PARAMS) || W.SARTOR_SCENE) return;
  var DBG = /[?&]dbg/.test(PARAMS);
  var RM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) || (W.SARTOR && W.SARTOR.reducedMotion);
  var BASE = ((D.currentScript && D.currentScript.src) || location.href).replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var sstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var easeIO = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeExp = function (t) { return t <= 0 ? 0 : t >= 1 ? 1 : (t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2); };

  /* ---------- API (доступно сразу, до загрузки three) ---------- */
  var target = { p: 0, g: 0, immediate: false };
  var API = W.SARTOR_SCENE = {
    ready: false, frames: 0, failed: false,
    setProgress: function (p, immediate) { p = clamp(+p || 0, 0, 1); target.p = p; target.g = p * 5; if (immediate) target.immediate = true; if (API._wake) API._wake(); },
    setG: function (g, immediate) { API.setProgress(clamp(g, 0, 5) / 5, immediate); }
  };
  var qp = /[?&]p=([\d.]+)/.exec(PARAMS);
  if (qp) API.setProgress(+qp[1], true);
  if (W.SARTOR && W.SARTOR.onProgress) {
    W.SARTOR.onProgress(function (p, idx, g) { if (DBG && DBGLOCK) return; API.setProgress(p); });
  }
  var DBGLOCK = false;

  /* ---------- проверка WebGL ---------- */
  var canvas = (W.SARTOR && W.SARTOR.canvas) || D.getElementById('stage');
  if (!canvas) return;
  (function () {
    var t = D.createElement('canvas'), ok = false;
    try { ok = !!(t.getContext('webgl2') || t.getContext('webgl')); } catch (e) {}
    if (!ok) { API.failed = true; return; }
    if (W.THREE) start();
    else {
      var s = D.createElement('script'); s.src = BASE + 'vendor/three.min.js?v=1'; s.async = true;
      s.onload = start; s.onerror = function () { API.failed = true; };
      D.head.appendChild(s);
    }
  })();

  /* ---------- шейдеры ---------- */
  var NOISE = [
    'float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}',
    'float fbm3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.07+9.3;a*=.5;}return s;}',
    /* поле растворения: общее для фрагментного и вершинного шейдеров (частицы идут по фронту) */
    'float dnoise(float F,vec2 u,int k){',
    '  float ch=h21(floor(u*9.)+float(k)*13.7+.5);float gr;',
    '  if(k==0)gr=1.-u.y;',
    '  else if(k==1)gr=clamp(length((u-vec2(.5,.48))*vec2(1.7,1.))*1.5,0.,1.);',
    '  else if(k==2)gr=clamp(u.x*.8+(1.-u.y)*.2,0.,1.);',
    '  else gr=clamp(length(u-vec2(.62,.42))*1.5,0.,1.);',
    '  return .45*F+.25*ch+.3*gr;}',
    'float dF(vec2 u){return clamp((fbm(u*4.5+vec2(3.1,1.7))-.2)/.6,0.,1.);}'
  ].join('\n');

  var VS_PLANE = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

  /* фигура: силуэт с контурным светом + куски одежды */
  var FS_FIG = [
    'uniform sampler2D uTex;uniform float uTime,uMode,uAsp,uRevBack,uLight,uPad,uAlpha;uniform vec4 uR;varying vec2 vUv;',
    NOISE,
    'float JM(vec2 u){float yt=1.-u.y;return (1.-smoothstep(.17,.25,u.x))*smoothstep(.56,.62,yt)*(1.-smoothstep(.77,.83,yt));}',
    'float AL(vec2 u){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;float a=texture2D(uTex,u).a;float yt=1.-u.y;if(uMode>.5)a*=1.-JM(u);return a;}',
    'void main(){',
    ' vec2 u=(vUv-.5)*(1.+2.*uPad)+.5;',
    ' vec4 t=texture2D(uTex,clamp(u,0.,1.));',
    ' bool inb=!(u.x<0.||u.x>1.||u.y<0.||u.y>1.);',
    ' float a=inb?AL(u):0.;',
    ' float r1=.0042,r2=.02;float ring1=0.,ring2=0.;',
    ' for(int i=0;i<8;i++){float an=float(i)*.785398;vec2 o=vec2(cos(an),sin(an));ring1+=AL(u+o*vec2(r1/uAsp,r1));ring2+=AL(u+o*vec2(r2/uAsp,r2));}',
    ' ring1/=8.;ring2/=8.;',
    ' float above=AL(u+vec2(0.,r2*1.6));',
    ' float jm=uMode>.5?JM(u):0.;float jk=pow(1.-jm,3.);',
    ' float rimE=clamp(a*(1.-ring1)*2.4,0.,1.)*jk;',
    ' float glowE=(1.-a)*ring2*jk;',
    ' float topW=.5+.5*(1.-above);',
    ' float fl=.55+.45*vn(vec2(u.y*13.+uTime*.9,u.x*5.-uTime*.3));',
    ' float sw=pow(.5+.5*sin(u.y*7.-uTime*1.25+u.x*3.),4.);',
    ' float rimI=(fl*.62+sw*.95)*topW;',
    ' vec3 gold=vec3(1.,.78,.4);',
    ' float spot=exp(-pow(length((u-vec2(.5,.72))*vec2(1.,.9))*1.55,2.));',
    ' vec3 col;float vis=0.,edgeSum=0.;',
    ' vec3 ghost=vec3(.022,.02,.018)+vec3(.03,.024,.015)*spot;',
    ' if(uMode<.5){',
    '   float F=dF(u);float n=dnoise(F,u,2);',
    '   float thr=mix(-.14,1.14,1.-uRevBack);float d=thr-n;',
    '   float gone=smoothstep(0.,.025,d);float ed=smoothstep(0.,.02,d)*(1.-smoothstep(.03,.14,d));',
    '   vec3 tx=pow(t.rgb,vec3(.8))*1.25*(.4+.9*spot);',
    '   col=mix(ghost,tx,.16)*(1.-gone);',
    '   edgeSum=ed;a*=(1.-gone);',
    '   rimE*=(1.-gone*.9);glowE*=(1.-gone);',
    ' }else{',
    '   float lum=dot(t.rgb,vec3(.3,.59,.11));float yt=1.-u.y;',
    '   float skin=smoothstep(.06,.14,t.r-t.b)*smoothstep(.15,.3,lum);',
    '   float shirt=smoothstep(.38,.52,lum)*(1.-skin);',
    '   float vbox=smoothstep(.355,.385,u.x)*(1.-smoothstep(.595,.625,u.x))*smoothstep(.20,.24,yt)*(1.-smoothstep(.74,.78,yt));',
    '   float tie=smoothstep(.34,.40,u.x)*(1.-smoothstep(.56,.62,u.x))*(1.-smoothstep(.10,.15,yt));',
    '   float vest=(1.-shirt)*(1.-skin)*vbox*(1.-tie);',
    '   float fin=clamp(skin+tie*(1.-shirt),0.,1.);',
    '   float jac=clamp(1.-shirt-vest-fin,0.,1.);',
    '   float F=dF(u);',
    '   float e0,e1,e2,e3;float d0=mix(-.14,1.14,uR.x)-dnoise(F,u,0);float d1=mix(-.14,1.14,uR.y)-dnoise(F,u,1);',
    '   float d2=mix(-.14,1.14,uR.z)-dnoise(F,u,2);float d3=mix(-.14,1.14,uR.w)-dnoise(F,u,3);',
    '   float v0=smoothstep(0.,.025,d0),v1=smoothstep(0.,.025,d1),v2=smoothstep(0.,.025,d2),v3=smoothstep(0.,.025,d3);',
    '   e0=smoothstep(0.,.02,d0)*(1.-smoothstep(.02,.09,d0));e1=smoothstep(0.,.02,d1)*(1.-smoothstep(.02,.09,d1));',
    '   e2=smoothstep(0.,.02,d2)*(1.-smoothstep(.02,.09,d2));e3=smoothstep(0.,.02,d3)*(1.-smoothstep(.02,.09,d3));',
    '   vis=shirt*v0+vest*v1+jac*v2+fin*v3;',
    '   edgeSum=shirt*e0+vest*e1+jac*e2+fin*e3;',
    '   vec3 lit=pow(t.rgb,vec3(.9))*(.95+.2*uLight)*(.42+.62*spot+.2*uLight);',
    '   lit*=1.-.3*shirt-.22*skin;',
    '   lit+=gold*pow(lum,2.)*.14*(.4+uLight);',
    '   col=mix(ghost,lit,vis);',
    '   rimE*=mix(1.,.55,vis);',
    ' }',
    ' float fadeB=smoothstep(0.,.24,u.y)*(1.-smoothstep(.93,1.,u.y));',
    ' col+=gold*.85*edgeSum*a;',
    ' col+=gold*(rimE*rimI*1.5+glowE*(.35*fl+.35*sw)*.55);',
    ' float al=clamp(a+glowE*.5*(.3+.7*rimI),0.,1.)*mix(1.,fadeB,.92)*uAlpha;',
    ' gl_FragColor=vec4(col,al);',
    '}'
  ].join('\n');

  /* плашка/карточка: фото-подложка с мягкой маской и растворением */
  var FS_PLATE = [
    'uniform sampler2D uTex;uniform float uAsp,uReveal,uAlpha,uBlur,uSoft,uRound,uBright,uSeed,uLine,uTime;varying vec2 vUv;',
    NOISE,
    'void main(){',
    ' vec2 p=(vUv-.5)*vec2(uAsp,1.);vec2 hb=vec2(uAsp,1.)*.5;',
    ' vec2 q=abs(p)-hb+vec2(uRound);float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-uRound;',
    ' float m=1.-smoothstep(-uSoft,0.,sd);',
    ' vec3 c=vec3(0.);vec2 bx=vec2(uBlur/uAsp,uBlur);',
    ' c+=texture2D(uTex,vUv).rgb*.2;',
    ' c+=texture2D(uTex,vUv+bx*vec2(1.,0.)).rgb*.1+texture2D(uTex,vUv-bx*vec2(1.,0.)).rgb*.1;',
    ' c+=texture2D(uTex,vUv+bx*vec2(0.,1.)).rgb*.1+texture2D(uTex,vUv-bx*vec2(0.,1.)).rgb*.1;',
    ' c+=texture2D(uTex,vUv+bx*vec2(.7,.7)).rgb*.1+texture2D(uTex,vUv-bx*vec2(.7,.7)).rgb*.1;',
    ' c+=texture2D(uTex,vUv+bx*vec2(.7,-.7)).rgb*.1+texture2D(uTex,vUv-bx*vec2(.7,-.7)).rgb*.1;',
    ' float l=dot(c,vec3(.3,.59,.11));',
    ' c=mix(vec3(l),c,.5)*vec3(1.08,.97,.82)*uBright;',
    ' float F=clamp((fbm3(vUv*5.+uSeed)-.15)/.6,0.,1.);',
    ' float n=.5*F+.3*h21(floor(vUv*vec2(8.*uAsp,8.))+uSeed)+.2*(vUv.x*.5+vUv.y*.5);',
    ' float d=mix(-.14,1.14,uReveal)-n;float vis=smoothstep(0.,.025,d);float ed=smoothstep(0.,.02,d)*(1.-smoothstep(.03,.13,d));',
    ' vec3 gold=vec3(1.,.78,.4);',
    ' c+=gold*ed*.7;',
    ' float ln=(1.-smoothstep(0.,.006,abs(sd+.004)))*uLine;',
    ' c+=gold*ln*.8;',
    ' gl_FragColor=vec4(c,clamp((m+ln*.5)*vis*uAlpha,0.,1.));',
    '}'
  ].join('\n');

  /* фон: свет сверху, дым; fg — тонкий дым поверх */
  var FS_BG = [
    'uniform float uTime,uAsp,uWave,uWavePos,uBeam,uLight,uFg;uniform vec2 uFig,uPar;varying vec2 vUv;',
    NOISE,
    'void main(){',
    ' vec2 p=vUv;vec2 q=vec2((p.x-.5)*uAsp,p.y-.5)+uPar*.5;',
    ' float t=uTime;',
    ' vec2 w=vec2(fbm3(q*1.5+vec2(t*.04,t*.02)),fbm3(q*1.5+vec2(5.2,1.3)-vec2(t*.03,0.)));',
    ' float s=fbm3(q*1.7+1.5*w+vec2(0.,-t*.03));',
    ' float wb=exp(-pow((p.x-uWavePos)*1.9,2.))*uWave;',
    ' float dens=smoothstep(.34,.82,s+wb*.35)*(.55+.9*wb);',
    ' vec3 gold=vec3(1.,.8,.5);',
    ' vec2 fp=(p-uFig-vec2(0.,.06))*vec2(uAsp,1.);fp.y*=1.7;',
    ' float bx=abs(p.x-uFig.x+(1.-p.y)*.03)*uAsp;',
    ' float bw=(.05+(1.-p.y)*.24)*clamp(uAsp,.45,1.);',
    ' float flick=.92+.08*sin(t*7.3)*sin(t*3.1);',
    ' float beam=exp(-pow(bx/bw,2.))*(.2+.8*smoothstep(.05,.75,p.y))*flick;',
    ' if(uFg>.5){',
    '   float mk=smoothstep(.55,0.,p.y)*.9+smoothstep(.55,1.,abs(p.x-.5)*2.)*.35;',
    '   float al=dens*mk*(.16+.4*wb)*(1.-.5*beam);',
    '   gl_FragColor=vec4(vec3(.42,.37,.3)*(.5+.8*beam),al);return;',
    ' }',
    ' vec3 col=vec3(.03,.026,.022);',
    ' col+=vec3(.36,.285,.18)*exp(-dot(fp,fp)*1.7)*(.5+.55*uLight)*(.8+.3*dens);',
    ' col+=gold*beam*uBeam*(.16+.5*dens+.12*s);',
    ' col+=vec3(.5,.44,.36)*dens*.2*(.5+beam*1.6);',
    ' col+=vec3(.55,.45,.3)*wb*dens*.1;',
    ' col+=gold*exp(-dot(vec2(fp.x*.8,(p.y-.04)*3.2),vec2(fp.x*.8,(p.y-.04)*3.2))*1.1)*.04*uLight;',
    ' gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  /* пыль по фронту растворения (в локальных координатах фигуры) */
  var VS_EDGE = [
    'attribute vec4 aSeed;attribute float aPiece;uniform vec4 uR;uniform float uTime,uPx,uRM;varying float vA;varying float vK;',
    NOISE,
    'void main(){',
    ' vec2 u=position.xy+.5;float F=dF(u);',
    ' int k=aPiece<.5?0:(aPiece<1.5?1:(aPiece<2.5?2:3));',
    ' float r=k==0?uR.x:(k==1?uR.y:(k==2?uR.z:uR.w));',
    ' float d=mix(-.14,1.14,r)-dnoise(F,u,k);',
    ' float e=smoothstep(-.03,.03,d)*(1.-smoothstep(.05,.3,d));',
    ' float ph=fract(uTime*(.16+.34*aSeed.z)+aSeed.x);',
    ' vec2 off=vec2((aSeed.y-.5)*.05+.025*sin(uTime*.9+aSeed.x*30.),ph*(.05+.16*aSeed.z));',
    ' vec2 pos=position.xy+off*(1.-uRM);',
    ' vA=e*(1.-ph)*smoothstep(0.,.08,ph)*(.5+.5*aSeed.w);',
    ' vK=aSeed.w;',
    ' vec4 mv=modelViewMatrix*vec4(pos,0.,1.);gl_Position=projectionMatrix*mv;',
    ' gl_PointSize=(2.4+6.*aSeed.w*aSeed.w)*uPx*(1.-.4*ph);',
    ' if(vA<.01)gl_PointSize=0.;',
    '}'
  ].join('\n');
  var FS_DOT = [
    'varying float vA;varying float vK;uniform float uTime;',
    'void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(1.-r,1.25);',
    ' float tw=.65+.35*sin(uTime*7.+vK*40.);',
    ' vec3 c=mix(vec3(1.,.72,.32),vec3(1.,.94,.78),a*.6);',
    ' gl_FragColor=vec4(c*a*vA*tw*2.6,a*vA);}'
  ].join('\n');
  /* пылинки в луче (привязаны к камере, экранные единицы) */
  var VS_MOTE = [
    'attribute vec4 aSeed;uniform float uTime,uPx,uBeamX,uAsp,uWind,uRM;uniform vec2 uPar;varying float vA;varying float vK;',
    'void main(){',
    ' float dp=.3+aSeed.z*1.3;',
    ' float y=mod(position.y+1.+uTime*(.008+.03*aSeed.z)*(1.-uRM)+1.,2.)-1.;',
    ' float x=position.x+sin(uTime*.12*(.5+aSeed.y)+aSeed.x*6.28)*.06-uWind*dp*.8-uPar.x*dp*.035;',
    ' x=mod(x+uAsp*1.1+uAsp*2.2*4.,uAsp*2.2)-uAsp*1.1;',
    ' float yy=y-uPar.y*dp*.035;',
    ' float h=(yy+1.)*.5;float bw=.22+.34*(1.-h);',
    ' float beam=exp(-pow((x-uBeamX)/bw,2.));',
    ' vA=(.1+.9*beam)*(.35+.65*aSeed.w)*smoothstep(-1.05,-.7,yy)*(1.-smoothstep(.85,1.05,yy));',
    ' vK=aSeed.w;',
    ' gl_Position=projectionMatrix*modelViewMatrix*vec4(x,yy,0.,1.);',
    ' gl_PointSize=(1.8+6.*aSeed.z*aSeed.z+aSeed.w*1.5)*uPx;',
    '}'
  ].join('\n');
  var FS_MOTE = [
    'varying float vA;varying float vK;uniform float uTime;',
    'void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(1.-r,1.6);',
    ' float tw=.7+.3*sin(uTime*2.+vK*50.);',
    ' gl_FragColor=vec4(vec3(1.,.82,.52)*a*vA*tw*.9,a*vA);}'
  ].join('\n');

  /* пост: whip-pan (направленный размыв), focus pull (диск), хром. аберрация, виньетка, зерно */
  var FS_POST = [
    'uniform sampler2D uTex;uniform vec2 uRes;uniform float uTime,uWhip,uBlur,uFade,uGrain,uVig,uWarm;varying vec2 vUv;',
    'float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'void main(){',
    ' vec2 uv=vUv;vec3 col;',
    ' float asp=uRes.x/uRes.y;',
    ' if(uWhip+uBlur<.0006){col=texture2D(uTex,uv).rgb;}',
    ' else{',
    '  float j=hh(gl_FragCoord.xy+uTime);col=vec3(0.);float ws=0.;',
    '  for(int i=0;i<12;i++){',
    '   float f=(float(i)+j)/12.;float an=float(i)*2.39996+j*6.28;',
    '   vec2 disc=vec2(cos(an),sin(an))*sqrt(f)*uBlur*vec2(1./asp,1.);',
    '   vec2 dir=vec2((f-.5)*uWhip,0.);',
    '   vec2 o=disc+dir;',
    '   float ca=uWhip*.35;',
    '   col.r+=texture2D(uTex,uv+o*(1.+ca)).r;col.g+=texture2D(uTex,uv+o).g;col.b+=texture2D(uTex,uv+o*(1.-ca)).b;ws+=1.;',
    '  }',
    '  col/=ws;',
    ' }',
    ' vec2 c=uv-.5;float v=1.-uVig*smoothstep(.25,.95,length(c*vec2(1.,.9)*1.35));col*=v;',
    ' col*=mix(vec3(1.),vec3(1.05,1.,.9),uWarm);',
    ' col=col*(1.+.1*col);',
    ' float g=hh(gl_FragCoord.xy*.7+floor(uTime*24.)*17.31)-.5;col+=g*uGrain*(.35+col*.9);',
    ' col*=uFade;',
    ' gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  /* ---------- старт ---------- */
  function start() {
    var T = W.THREE, renderer, lost = 0, retries = 0, raf = 0, running = false, inView = true, disposed = false;
    var mobile = (W.SARTOR && W.SARTOR.mobile) != null ? W.SARTOR.mobile : (W.matchMedia && W.matchMedia('(pointer:coarse)').matches && Math.min(W.innerWidth, W.innerHeight) < 820);
    var dprCap = 2;
    var dpr = Math.min(W.devicePixelRatio || 1, dprCap);
    var qd = /[?&]dpr=([\d.]+)/.exec(PARAMS); var fixq = DBG || !!qd; if (qd) dpr = Math.min(+qd[1], 2);
    var cw = 1, ch = 1, A = 1;
    var assets = {}, rt, camMain, camS, scBg, scMain, scFg, scPost, meshes = {}, mats = {}, U = {};
    var NEDGE = mobile ? 1000 : 2100, NMOTE = mobile ? 450 : 850;   /* всего <= 3000 */
    var L = { hT: 1.9, fcx: 0, fcy: 0, hB: 1.9, SP: 5 };

    function build() {
      try {
        renderer = new T.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
      } catch (e) { API.failed = true; return false; }
      if (!renderer.getContext()) { API.failed = true; return false; }
      renderer.autoClear = false;
      renderer.setClearColor(0x0a0908, 1);
      rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false });
      camMain = new T.OrthographicCamera(-1, 1, 1, -1, -10, 10);
      camS = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      scBg = new T.Scene(); scMain = new T.Scene(); scFg = new T.Scene(); scPost = new T.Scene();
      var quad = new T.PlaneGeometry(2, 2), unit = new T.PlaneGeometry(1, 1);
      var mkMat = function (o) { o.depthTest = false; o.depthWrite = false; return new T.ShaderMaterial(o); };

      U.bg = { uTime: { value: 0 }, uAsp: { value: 1 }, uWave: { value: 0 }, uWavePos: { value: 0 }, uBeam: { value: 1 }, uLight: { value: 0 }, uFg: { value: 0 }, uFig: { value: new T.Vector2(.5, .5) }, uPar: { value: new T.Vector2() } };
      U.fg = {}; for (var k in U.bg) U.fg[k] = { value: U.bg[k].value };
      U.fg.uFg = { value: 1 };
      mats.bg = mkMat({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS_BG, uniforms: U.bg });
      mats.fg = mkMat({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS_BG, uniforms: U.fg, transparent: true });
      scBg.add(new T.Mesh(quad, mats.bg)); scFg.add(new T.Mesh(quad, mats.fg));

      /* фигуры */
      function figMat(tex, mode, asp) {
        return mkMat({
          vertexShader: VS_PLANE, fragmentShader: FS_FIG, transparent: true,
          uniforms: { uTex: { value: tex }, uTime: { value: 0 }, uMode: { value: mode }, uAsp: { value: asp }, uRevBack: { value: 1 }, uLight: { value: 0 }, uPad: { value: .1 }, uAlpha: { value: 1 }, uR: { value: new T.Vector4() } }
        });
      }
      var PAD = .1;
      mats.back = figMat(assets.back, 0, assets.back.image.width / assets.back.image.height);
      mats.tux = figMat(assets.tux, 1, assets.tux.image.width / assets.tux.image.height);
      meshes.back = new T.Mesh(unit, mats.back); meshes.back.renderOrder = 2;
      meshes.tux = new T.Mesh(unit, mats.tux); meshes.tux.renderOrder = 3;
      scMain.add(meshes.back, meshes.tux);

      /* плашки-подложки (главы 1–3) и карточки деталей (глава 5) */
      function plateMat(tex, o) {
        var asp = tex.image.width / tex.image.height;
        return mkMat({
          vertexShader: VS_PLANE, fragmentShader: FS_PLATE, transparent: true,
          uniforms: { uTex: { value: tex }, uAsp: { value: asp }, uReveal: { value: 0 }, uAlpha: { value: 0 }, uBlur: { value: o.blur }, uSoft: { value: o.soft }, uRound: { value: o.round }, uBright: { value: o.bright }, uSeed: { value: o.seed }, uLine: { value: o.line }, uTime: { value: 0 } }
        });
      }
      var plateDefs = [
        { k: 'shirt', tex: 'shirt', ch: 1, ox: -.62, oy: .12, w: 1.5, rot: -.05, seed: 1.7 },
        { k: 'vest', tex: 'vest', ch: 2, ox: .55, oy: .2, w: 1.4, rot: .04, seed: 4.3 },
        { k: 'flat', tex: 'flat', ch: 3, ox: -.55, oy: -.08, w: 1.45, rot: -.03, seed: 7.9 }
      ];
      meshes.plates = [];
      plateDefs.forEach(function (d) {
        if (!assets[d.tex]) return;
        var m = plateMat(assets[d.tex], { blur: .004, soft: .22, round: .1, bright: .36, seed: d.seed, line: 0 });
        var me = new T.Mesh(unit, m); me.renderOrder = 1; me.userData = d; me.userData.asp = assets[d.tex].image.width / assets[d.tex].image.height;
        scMain.add(me); meshes.plates.push(me);
      });
      var cardDefs = [
        { tex: 'cuff', seed: 2.2, delay: 0 }, { tex: 'button', seed: 5.5, delay: .12 }, { tex: 'lapel', seed: 8.1, delay: .24 }
      ];
      meshes.cards = []; meshes.cardGroup = new T.Group(); meshes.cardGroup.renderOrder = 5; scMain.add(meshes.cardGroup);
      cardDefs.forEach(function (d) {
        if (!assets[d.tex]) return;
        var m = plateMat(assets[d.tex], { blur: .0015, soft: .006, round: .02, bright: .9, seed: d.seed, line: 1 });
        var me = new T.Mesh(unit, m); me.renderOrder = 5; me.userData = d; me.userData.asp = assets[d.tex].image.width / assets[d.tex].image.height;
        meshes.cardGroup.add(me); meshes.cards.push(me);
      });

      /* частицы: по фронту растворения (в системе фигуры) */
      var pe = samplePieces(assets.tux, NEDGE);
      var geoE = new T.BufferGeometry();
      geoE.setAttribute('position', new T.BufferAttribute(pe.pos, 3));
      geoE.setAttribute('aSeed', new T.BufferAttribute(pe.seed, 4));
      geoE.setAttribute('aPiece', new T.BufferAttribute(pe.piece, 1));
      U.edge = { uR: { value: mats.tux.uniforms.uR.value }, uTime: { value: 0 }, uPx: { value: 1 }, uRM: { value: RM ? 1 : 0 } };
      mats.edge = mkMat({ vertexShader: VS_EDGE, fragmentShader: FS_DOT, uniforms: U.edge, transparent: true, blending: T.AdditiveBlending });
      meshes.edge = new T.Points(geoE, mats.edge); meshes.edge.frustumCulled = false; meshes.edge.renderOrder = 4;
      meshes.tuxGroup = new T.Group(); meshes.tuxGroup.add(meshes.edge); scMain.add(meshes.tuxGroup);
      /* пылинки в луче (в системе камеры) */
      var mp = new Float32Array(NMOTE * 3), ms = new Float32Array(NMOTE * 4), i;
      for (i = 0; i < NMOTE; i++) {
        mp[i * 3] = (Math.random() * 2 - 1) * 1.1; mp[i * 3 + 1] = Math.random() * 2 - 1;
        ms[i * 4] = Math.random(); ms[i * 4 + 1] = Math.random(); ms[i * 4 + 2] = Math.random(); ms[i * 4 + 3] = Math.random();
      }
      var geoM = new T.BufferGeometry();
      geoM.setAttribute('position', new T.BufferAttribute(mp, 3)); geoM.setAttribute('aSeed', new T.BufferAttribute(ms, 4));
      U.mote = { uTime: { value: 0 }, uPx: { value: 1 }, uBeamX: { value: 0 }, uAsp: { value: 1 }, uWind: { value: 0 }, uRM: { value: RM ? 1 : 0 }, uPar: { value: new T.Vector2() } };
      mats.mote = mkMat({ vertexShader: VS_MOTE, fragmentShader: FS_MOTE, uniforms: U.mote, transparent: true, blending: T.AdditiveBlending });
      meshes.mote = new T.Points(geoM, mats.mote); meshes.mote.frustumCulled = false; meshes.mote.renderOrder = 6;
      meshes.camGroup = new T.Group(); meshes.camGroup.add(meshes.mote); scMain.add(meshes.camGroup);

      /* пост */
      U.post = { uTex: { value: rt.texture }, uRes: { value: new T.Vector2(1, 1) }, uTime: { value: 0 }, uWhip: { value: 0 }, uBlur: { value: 0 }, uFade: { value: 0 }, uGrain: { value: mobile ? .06 : .05 }, uVig: { value: .42 }, uWarm: { value: 0 } };
      mats.post = mkMat({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS_POST, uniforms: U.post });
      scPost.add(new T.Mesh(quad, mats.post));
      return true;
    }

    /* классификация кусков (то же, что в шейдере) и выборка точек по силуэту */
    function samplePieces(tex, n) {
      var pos = new Float32Array(n * 3), seed = new Float32Array(n * 4), piece = new Float32Array(n), i, cnt = 0;
      var S = 200, data = null;
      try {
        var c = D.createElement('canvas'); c.width = c.height = S; var cx = c.getContext('2d');
        cx.drawImage(tex.image, 0, 0, S, S); data = cx.getImageData(0, 0, S, S).data;
      } catch (e) { data = null; }
      var ss = sstep, tries = 0;
      while (cnt < n && tries < n * 60) {
        tries++;
        var x = Math.random(), y = Math.random(), pc = 2;
        if (data) {
          var ix = Math.min(S - 1, x * S | 0), iy = Math.min(S - 1, y * S | 0), o = (iy * S + ix) * 4;
          var a = data[o + 3] / 255; if (a < .6) continue;
          var r = data[o] / 255, g = data[o + 1] / 255, b = data[o + 2] / 255;
          var lum = .3 * r + .59 * g + .11 * b;
          var skin = ss(.06, .14, r - b) * ss(.15, .3, lum);
          var shirt = ss(.38, .52, lum) * (1 - skin);
          var vbox = ss(.355, .385, x) * (1 - ss(.595, .625, x)) * ss(.20, .24, y) * (1 - ss(.74, .78, y));
          var tie = ss(.34, .40, x) * (1 - ss(.56, .62, x)) * (1 - ss(.10, .15, y));
          var vest = (1 - shirt) * (1 - skin) * vbox * (1 - tie);
          var fin = clamp(skin + tie * (1 - shirt), 0, 1);
          var jac = clamp(1 - shirt - vest - fin, 0, 1);
          var rr = Math.random() * (shirt + vest + jac + fin), acc = shirt;
          pc = rr < acc ? 0 : (rr < (acc += vest) ? 1 : (rr < (acc += jac) ? 2 : 3));
        }
        pos[cnt * 3] = x - .5; pos[cnt * 3 + 1] = .5 - y; pos[cnt * 3 + 2] = 0;   /* y вверх (uv: 0 внизу) */
        seed[cnt * 4] = Math.random(); seed[cnt * 4 + 1] = Math.random(); seed[cnt * 4 + 2] = Math.random(); seed[cnt * 4 + 3] = Math.random();
        piece[cnt] = pc; cnt++;
      }
      for (i = cnt; i < n; i++) { pos[i * 3] = 9; pos[i * 3 + 1] = 9; }
      return { pos: pos, seed: seed, piece: piece };
    }

    /* ---------- размеры и раскладка ---------- */
    function resize() {
      var w = canvas.clientWidth || (canvas.parentNode && canvas.parentNode.clientWidth) || W.innerWidth;
      var h = canvas.clientHeight || (canvas.parentNode && canvas.parentNode.clientHeight) || W.innerHeight;
      if (!w || !h) return;
      var d = dpr, px = w * h * d * d, maxPx = mobile ? 4.2e6 : 5.2e6;
      if (px > maxPx) d = Math.sqrt(maxPx / (w * h));
      cw = Math.round(w * d); ch = Math.round(h * d); A = w / h;
      renderer.setPixelRatio(1); renderer.setSize(cw, ch, false);
      rt.setSize(cw, ch);
      camMain.left = -A; camMain.right = A; camMain.top = 1; camMain.bottom = -1; camMain.updateProjectionMatrix();
      U.post.uRes.value.set(cw, ch); U.bg.uAsp.value = A; U.fg.uAsp.value = A; U.mote.uAsp.value = A;
      /* раскладка: фигура справа на широком, по центру-вверху на узком */
      if (A >= 1.05) { L.hT = 1.92; L.fcx = Math.min(A * .3, A - L.hT * .42); L.fcy = -.02; L.hB = 1.95; }
      else { L.hT = Math.min(1.9, 2 * A * 1.24); L.fcx = 0; L.fcy = .36; L.hB = Math.min(1.95, 2 * A * 1.08 / .667); }
      L.fbY = L.fcy - .02;
      L.SP = 2 * A + 2.6;
      var pxs = ch / 2;  /* пикселей на единицу высоты сцены */
      var psc = Math.max(1, d) * clamp(h / 900, .8, 1.5) * (mobile ? .9 : 1);
      U.edge.uPx.value = psc; U.mote.uPx.value = psc;
      U.bg.uFig.value.set(.5 + L.fcx / (2 * A), .5 + L.fcy / 2); U.fg.uFig.value.copy(U.bg.uFig.value);
      U.mote.uBeamX.value = L.fcx;
      var pw = L.hT * (1 + .2); meshes.tux.scale.set(pw, pw, 1);   /* тюксидо: 1:1 + поля */
      var bw = L.hB * (1 + .2); var basp = assets.back.image.width / assets.back.image.height;
      meshes.back.scale.set(bw * basp, bw, 1);
      meshes.tuxGroup.scale.set(L.hT, L.hT, 1);
      meshes.plates.forEach(function (m) { var w2 = L.hT * m.userData.w; m.scale.set(w2, w2 / m.userData.asp, 1); });
      layoutCards();
      dirty = true;
    }
    var dirty = true;

    function layoutCards() {
      var cs = meshes.cards, i, c, d, wide = A >= 1.05;
      for (i = 0; i < cs.length; i++) {
        c = cs[i]; d = c.userData;
        var w, x, y, rot;
        if (d.tex === 'cuff') { w = wide ? .62 : 1.0 * A; x = wide ? A * .42 : A * .38; y = wide ? .5 : .78; rot = .035; }
        else if (d.tex === 'button') { w = wide ? .56 : .86 * A; x = wide ? A * .56 : -A * .32; y = wide ? -.42 : .52; rot = -.03; }
        else { w = wide ? .36 : .01; x = wide ? A * .82 : 0; y = wide ? .1 : 0; rot = .02; }
        var h = w / d.asp;
        if (d.tex === 'lapel') { h = wide ? .66 : .01; w = h * d.asp; }
        c.scale.set(w, h, 1); d.x = x; d.y = y; c.rotation.z = rot; d.on = !(d.tex === 'lapel' && !wide);
      }
    }

    /* ---------- состояние ---------- */
    var S = { g: 0, par: new T.Vector2(), parT: new T.Vector2(), camX: 0, lastCamX: 0, vel: 0, t0: 0, tIdle: 0, intro: 0, quality: 0, frameEMA: 16, slow: 0 };
    var focal = { x: .66, y: .58 };

    function cameraAt(g) {
      /* возвращает {x, y, z, whip (0..1), pull (0..1)} */
      var f = clamp(Math.floor(g), 0, 4), t = clamp(g - f, 0, 1);
      var e = f === 0 ? easeExp(sstep(.05, .95, t)) : easeIO(sstep(.08, .92, t));
      var zoom5 = A >= 1.05 ? 2.35 : 2.15;
      var fx = (focal.x - .5) * L.hT, fy = (focal.y - .5) * -L.hT;
      var sx = A >= 1.05 ? A * .22 : 0, sy = A >= 1.05 ? .02 : .22;
      var K = [
        { z: 1.0, x: 0, y: 0 }, { z: 1.0, x: -.02, y: .01 }, { z: 1.07, x: .05, y: -.05 }, { z: 1.02, x: -.04, y: .05 }, { z: .93, x: 0, y: .02 },
        { z: zoom5, x: L.fcx + fx - sx / zoom5 - L.fcx, y: L.fcy + fy - sy / zoom5 - L.fcy }
      ];
      var a = K[f], b = K[f + 1];
      var z = Math.exp(mix(Math.log(a.z), Math.log(b.z), e));
      var stage = f === 0 ? e : (f >= 1 ? 1 : 0);
      var out = { z: z, x: mix(a.x, b.x, e) + stage * L.SP, y: mix(a.y, b.y, e) };
      /* 0→1: камера пролетает сцену слева направо; после — остаётся у фигуры */
      out.x += L.fcx * 0;
      var bell = Math.pow(Math.sin(Math.PI * t), 2);
      var AMP = [1, .55, .55, .85, .9];
      out.whip = bell * AMP[f] * (f === 0 ? 1 : (f === 3 ? .6 : .3));
      out.pull = bell * AMP[f];
      out.f = f; out.t = t; out.bell = bell;
      return out;
    }

    function chapterVis(g, k, lo, hi) { return sstep(k - lo, k - lo + .5, g) * (1 - sstep(k + hi - .5, k + hi, g)); }

    function frame(now, dt) {
      var g = S.g;
      var cam = cameraAt(g);
      var time = RM ? 4.2 : now;
      /* камера: фигуры стоят на сцене f в точке (X, 0) + раскладка */
      var X1 = L.SP;
      var par = S.par;
      var pk = RM ? 0 : .034;
      var camX = cam.x, camY = cam.y;
      camMain.zoom = cam.z; camMain.position.set(camX, camY, 5); camMain.updateProjectionMatrix();
      /* скорость камеры → доп. размыв (тяжёлый скролл = сильнее whip) */
      var vx = (camX - S.lastCamX) / Math.max(dt, .008); S.lastCamX = camX;
      S.vel = mix(S.vel, clamp(Math.abs(vx) / 18, 0, 1), .25);
      var breathe = RM ? 0 : Math.sin(time * .5) * .004;
      meshes.back.position.set(L.fcx - par.x * pk, L.fbY - par.y * pk * .7 + breathe, 0);
      meshes.tux.position.set(X1 + L.fcx - par.x * pk, L.fcy - par.y * pk * .7 + breathe, 0);
      meshes.tuxGroup.position.copy(meshes.tux.position);
      meshes.camGroup.position.set(camX, camY, 0); meshes.camGroup.scale.set(1 / cam.z, 1 / cam.z, 1);
      /* реквизит: ghost-плашки */
      meshes.plates.forEach(function (m) {
        var d = m.userData, v = chapterVis(g, d.ch, .75, .8);
        m.position.set(X1 + L.fcx + d.ox * L.hT * (A >= 1.05 ? 1 : .45) + par.x * pk * .6, L.fcy + d.oy * L.hT * (A >= 1.05 ? 1 : .7) + par.y * pk * .4, 0);
        m.rotation.z = d.rot;
        var u = m.material.uniforms;
        u.uReveal.value = v; u.uAlpha.value = clamp(v * 1.6, 0, 1) * (A >= 1.05 ? .55 : .4); u.uTime.value = time;
        u.uBlur.value = .004 + .01 * cam.pull;
        m.visible = v > .002;
      });
      /* карточки деталей — привязаны к экрану */
      var cv = sstep(4.45, 4.95, g);
      meshes.cardGroup.position.set(camX, camY, 0); meshes.cardGroup.scale.set(1 / cam.z, 1 / cam.z, 1);
      meshes.cards.forEach(function (m) {
        var d = m.userData, u = m.material.uniforms, v = clamp((cv - d.delay) / (1 - d.delay), 0, 1);
        m.position.set(d.x - par.x * pk * 1.6 / cam.z * 0 + (-par.x * pk * 1.3), d.y - par.y * pk * 1.0, 0);
        u.uReveal.value = v; u.uAlpha.value = v > 0 && d.on ? clamp(v * 1.5, 0, 1) * .96 : 0; u.uTime.value = time;
        m.visible = d.on && v > .002;
      });
      /* куски одежды: смена глав */
      var R = mats.tux.uniforms.uR.value;
      R.set(sstep(.6, 1.1, g), sstep(1.6, 2.1, g), sstep(2.6, 3.1, g), sstep(3.55, 3.95, g));
      mats.tux.uniforms.uTime.value = time; mats.back.uniforms.uTime.value = time;
      var light = sstep(3.4, 4.2, g) * .85 + sstep(4.6, 5, g) * .15;
      mats.tux.uniforms.uLight.value = light;
      mats.back.uniforms.uRevBack.value = 1 - sstep(.28, .62, g);
      meshes.back.visible = g < .75; meshes.tux.visible = g > .3;
      meshes.edge.visible = g > .5;
      U.edge.uTime.value = time; U.mote.uTime.value = time;
      U.mote.uWind.value = (cam.f === 0 ? cam.bell * 1.2 : cam.bell * .35) + S.vel * .4;
      U.mote.uPar.value.set(par.x, par.y);
      /* фон: дым-волны на переходах */
      var wv = cam.bell;
      var ub = [U.bg, U.fg];
      var wavePos = mix(cam.f % 2 ? 1.2 : -.2, cam.f % 2 ? -.2 : 1.2, easeIO(cam.t));
      ub.forEach(function (u) {
        u.uTime.value = time; u.uWave.value = wv * (cam.f === 0 || cam.f === 3 ? 1 : .6); u.uWavePos.value = wavePos;
        u.uBeam.value = .9 + .4 * light; u.uLight.value = light; u.uPar.value.set(-par.x * .02, -par.y * .02);
      });
      /* пост */
      var P = U.post;
      var intro = RM ? 1 : (DBG || fixIntro ? 1 : clamp((now - S.t0) / 1.4, 0, 1));
      var rack = (RM || DBG || fixIntro) ? 0 : (1 - clamp((now - S.t0) / 2.4, 0, 1));
      P.uTime.value = time; P.uFade.value = sstep(0, 1, intro);
      var whipAmt = RM ? 0 : (cam.whip * .06 + S.vel * .03);
      var blurAmt = RM ? 0 : (cam.pull * .0075 + rack * .012 + sstep(4.5, 5, g) * 0 );
      P.uWhip.value = whipAmt; P.uBlur.value = blurAmt; P.uWarm.value = light;
      P.uGrain.value = RM ? .035 : (mobile ? .06 : .05);
    }
    var fixIntro = false;

    function render() {
      renderer.setRenderTarget(rt); renderer.clear(true, false, false);
      renderer.render(scBg, camS);
      renderer.render(scMain, camMain);
      renderer.render(scFg, camS);
      renderer.setRenderTarget(null);
      renderer.render(scPost, camS);
    }

    var built = false;
    var lastNow = 0, firstDone = false, frameN = 0;
    function tick(ts) {
      raf = 0;
      if (!running) return;
      var now = ts / 1000, dt = lastNow ? Math.min(.1, now - lastNow) : .016; lastNow = now;
      if (!S.t0) S.t0 = now;
      /* сглаживание прогресса */
      var diff = target.g - S.g;
      if (target.immediate || RM || Math.abs(diff) < .0004) { S.g = target.g; target.immediate = false; }
      else S.g += diff * (1 - Math.exp(-dt * 7));
      frame(now, dt);
      render();
      API.frames++;
      if (!firstDone) {
        firstDone = true; API.ready = true;
        if (W.SARTOR && W.SARTOR.noteReady) W.SARTOR.noteReady(); else html.classList.add('gl');
      }
      /* адаптивное качество */
      if (!fixq) {
        S.frameEMA = mix(S.frameEMA, dt * 1000, .06);
        if (S.frameEMA > 30 && ++S.slow > 50 && dpr > 1) { dpr = Math.max(1, dpr * .82); S.slow = 0; S.frameEMA = 16; resize(); }
        else if (S.frameEMA <= 30) S.slow = 0;
      }
      /* в RM кадры рисуем по запросу */
      var moving = Math.abs(target.g - S.g) > .0004 || target.immediate;
      frameN++;
      dirty = false;
      if (RM && !moving && frameN > 2) return;
      schedule();
    }
    function schedule() { if (!raf && running) raf = W.requestAnimationFrame(tick); }
    function setRunning() {
      var want = built && inView && !D.hidden && !lost && !disposed && API.ready !== 'dead';
      if (want && !running) { running = true; lastNow = 0; schedule(); }
      else if (!want && running) { running = false; if (raf) { W.cancelAnimationFrame(raf); raf = 0; } }
    }
    API._wake = function () { dirty = true; frameN = 0; if (running) schedule(); };

    /* ---------- ввод: мышь / гироскоп ---------- */
    function onMove(e) { S.parT.set((e.clientX / W.innerWidth - .5) * 2, (e.clientY / W.innerHeight - .5) * 2); API._wake(); }
    var gyro0 = null;
    function onOri(e) {
      if (e.gamma == null) return;
      if (!gyro0) gyro0 = { b: e.beta, g: e.gamma };
      S.parT.set(clamp((e.gamma - gyro0.g) / 22, -1, 1), clamp((e.beta - gyro0.b) / 22, -1, 1));
      API._wake();
    }
    if (!RM) {
      W.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.pointerType === 'pen') onMove(e); }, { passive: true });
      if ('DeviceOrientationEvent' in W) {
        var DO = W.DeviceOrientationEvent;
        if (typeof DO.requestPermission === 'function') {
          var once = function () { D.removeEventListener('touchend', once); DO.requestPermission().then(function (r) { if (r === 'granted') W.addEventListener('deviceorientation', onOri, true); }).catch(function () {}); };
          D.addEventListener('touchend', once, { passive: true });
        } else if (mobile) W.addEventListener('deviceorientation', onOri, true);
      }
    }
    /* сглаживание параллакса отдельным мягким циклом внутри кадра */
    var origFrame = frame;
    frame = function (now, dt) { S.par.lerp(S.parT, 1 - Math.exp(-dt * 4)); origFrame(now, dt); };

    /* ---------- жизненный цикл ---------- */
    function onLost(e) { e.preventDefault(); lost = 1; setRunning(); html.classList.remove('gl'); }
    function onRestored() {
      if (retries++ > 2) { API.ready = 'dead'; return; }
      try { teardown(); init(); lost = 0; } catch (err) { API.failed = true; }
    }
    canvas.addEventListener('webglcontextlost', onLost, false);
    canvas.addEventListener('webglcontextrestored', onRestored, false);
    D.addEventListener('visibilitychange', setRunning);
    if ('IntersectionObserver' in W) {
      new IntersectionObserver(function (en) { inView = en[en.length - 1].isIntersecting; setRunning(); if (inView) API._wake(); }, { threshold: 0 }).observe(canvas);
    }
    var ro = null;
    function watchSize() {
      if ('ResizeObserver' in W) { ro = new ResizeObserver(function () { resize(); API._wake(); }); ro.observe(canvas.parentNode || canvas); }
      else W.addEventListener('resize', function () { resize(); API._wake(); });
    }
    function teardown() {
      if (raf) W.cancelAnimationFrame(raf); raf = 0; running = false;
      try { renderer.dispose(); rt.dispose(); } catch (e) {}
      firstDone = false; built = false;
    }

    /* ---------- отладочный ползунок ---------- */
    function dbgUI() {
      if (!DBG || D.getElementById('sartor-dbg')) return;
      var box = D.createElement('div'); box.id = 'sartor-dbg';
      box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:6px;z-index:99999;font:12px monospace;color:#e4c681;background:rgba(0,0,0,.6);padding:4px 8px;border-radius:6px;display:flex;gap:8px;align-items:center';
      var inp = D.createElement('input'); inp.type = 'range'; inp.min = 0; inp.max = 1; inp.step = .001; inp.value = target.p; inp.style.flex = '1';
      var lab = D.createElement('span'); lab.textContent = 'g ' + (target.p * 5).toFixed(2);
      inp.addEventListener('input', function () {
        var v = +inp.value; lab.textContent = 'g ' + (v * 5).toFixed(2); DBGLOCK = true;
        if (W.SARTOR && W.SARTOR.set) W.SARTOR.set(v);
        API.setProgress(v, true);
      });
      box.appendChild(inp); box.appendChild(lab); D.body.appendChild(box);
      API.debug = { meshes: meshes, mats: mats, U: U, renderer: function () { return renderer; }, state: S, layout: L };
    }

    /* ---------- загрузка текстур и запуск ---------- */
    function init() {
      var w = canvas.clientWidth || W.innerWidth;
      var small = w < 760 || dpr * w < 900;
      var fn = {
        back: 'fig-back-cut' + (small ? '-800' : ''), tux: 'fig-tuxedo-cut' + (small ? '-800' : ''),
        shirt: 'shirt-suspenders-800', vest: 'vest-grey-800', flat: 'flat-shirt-tie-jacket-800',
        cuff: 'detail-cuff-800', button: 'detail-button-800', lapel: 'detail-lapel-800'
      };
      var keys = Object.keys(fn), left = keys.length, loader = new T.TextureLoader();
      keys.forEach(function (k) {
        loader.load(BASE + 'img/' + fn[k] + '.webp', function (tx) {
          tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.generateMipmaps = true;
          tx.anisotropy = 4; assets[k] = tx; done();
        }, undefined, done);
      });
      function done() {
        if (--left) return;
        if (!assets.tux || !assets.back) { API.failed = true; return; }   /* без фигур сцены нет — остаётся CSS-фолбэк */
        if (!build()) return;
        built = true;
        resize(); watchSize(); dbgUI();
        S.g = target.immediate ? target.g : (DBG ? target.g : 0);
        setRunning();
      }
    }
    init();
  }
})();
