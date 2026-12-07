/* Sartor & Vell — процедурная 3D-сцена «костюм собирается на фигуре» (Three.js r152, без сборщиков, без фото).
   Фигура-манекен и одежда строятся кодом (лофты по кривым), каждая деталь собирается из золотых частиц и растворяется по шуму,
   швы прорисовываются золотой строчкой. Рисует в canvas#stage. Прогресс: SARTOR.onProgress(cb(p, idx, g)).
   ?dbg — ползунок, ?p=0.4 — старт, ?t=12 — заморозить время, ?dpr=1 — фикс. DPR, ?nogl — не запускаться. Концепт, компания вымышлена. */
(function () {
  'use strict';
  var W = window, D = document, html = D.documentElement;
  var PARAMS = location.search;
  if (/[?&]nogl/.test(PARAMS) || W.SARTOR_SCENE) return;
  var DBG = /[?&]dbg/.test(PARAMS);
  var RM = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) || !!(W.SARTOR && W.SARTOR.reducedMotion);
  var BASE = ((D.currentScript && D.currentScript.src) || location.href).replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var sstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var qT = /[?&]t=([\d.]+)/.exec(PARAMS), FROZEN = qT ? +qT[1] : -1;
  var qD = /[?&]dpr=([\d.]+)/.exec(PARAMS);
  var mobile = !!(W.SARTOR && W.SARTOR.mobile) || (W.matchMedia && W.matchMedia('(pointer:coarse)').matches && Math.min(W.innerWidth, W.innerHeight) < 820);

  /* ---------- API (доступно сразу, до загрузки three) ---------- */
  var target = { p: 0, g: 0, immediate: false };
  var DBGLOCK = false;
  var API = W.SARTOR_SCENE = {
    ready: false, frames: 0, failed: false,
    setProgress: function (p, immediate) { p = clamp(+p || 0, 0, 1); target.p = p; target.g = p * 5; if (immediate) target.immediate = true; if (API._wake) API._wake(); },
    setG: function (g, immediate) { API.setProgress(clamp(g, 0, 5) / 5, immediate); }
  };
  var qp = /[?&]p=([\d.]+)/.exec(PARAMS);
  if (qp) API.setProgress(+qp[1], true);
  if (W.SARTOR && W.SARTOR.onProgress) W.SARTOR.onProgress(function (p) { if (DBG && DBGLOCK) return; API.setProgress(p); });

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

  /* ================================================================= */
  function start() {
    var T = W.THREE;
    var renderer, scene, camera, group, raf = 0, running = false, inView = true, lost = false, built = false, dirty = true;
    var rtS, rtA, rtB, postMat, blurMat, quad, quadCam, quadScene;
    var U = { time: { value: 0 }, seam: { value: 0 }, seamBoost: { value: 0 } };
    var PU = [];                              /* прогресс каждой детали: PU[i].value 0..1 */
    for (var pi = 0; pi < 16; pi++) PU.push({ value: 0 });
    var SD = { shoe: { value: 1 }, shirt: { value: 0 }, vest: { value: 0 }, jacket: { value: 0 }, trousers: { value: 0 } };   /* прогресс строчек */
    var parts = [], mats = {}, seamMeshes = [], tex = {};
    var Q = { level: 0, dpr: 1, pc: mobile ? .55 : 1, shadows: true };
    var S = { g: 0, t: 0, t0: 0, par: new T.Vector2(), parT: new T.Vector2(), vel: 0, fc: new T.Vector2(.5, .5), ptr: { nx: 0, ny: 0, a: 0, on: false, last: 0 } };
    var _t = new T.Vector3(), _p = new T.Vector3(), _d = new T.Vector3(), _u = new T.Vector3(), _q = new T.Vector3(), _r = new T.Vector3(), _f = new T.Vector3(), _w = new T.Vector3();
    var NM = [], dart = { id: -1, w: 0, wT: 0, t0: 0, g0: 0 }, HS = [], hsBox = null, capEl = null, ptrLight = null;
    var L = { sx: 0, sy: 0, dm: 1 };

    /* ---------- маленькие утилиты ---------- */
    var SEG = mobile ? .62 : 1, _gv = new T.Vector3();
    function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    var R0 = rng(7);
    function sgnp(v, e) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e); }
    function tbl(arr, y) {                    /* кусочно-линейная таблица [[y,v],...] */
      if (y <= arr[0][0]) return arr[0][1];
      for (var i = 1; i < arr.length; i++) if (y <= arr[i][0]) { var a = arr[i - 1], b = arr[i], f = (y - a[0]) / (b[0] - a[0]); f = f * f * (3 - 2 * f); return a[1] + (b[1] - a[1]) * f; }
      return arr[arr.length - 1][1];
    }

    /* ---------- лофт вдоль кривой: сечения — суперэллипсы ---------- */
    function Sweep(o) {
      this.cp = new T.CatmullRomCurve3(o.pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), false, 'catmullrom', .5);
      this.cr = new T.CatmullRomCurve3(o.rx.map(function (r, i) { return new T.Vector3(r, o.rz[i], 0); }), false, 'catmullrom', .5);
      this.pw = o.pw || 2.4; this.e = 2 / this.pw;
      this.len = this.cp.getLength();
      this.ys = []; for (var i = 0; i <= 300; i++) this.ys.push(this.cp.getPoint(i / 300).y);
      this._c = new T.Vector3(); this._r = new T.Vector3(); this._t = new T.Vector3(); this._R = new T.Vector3(); this._f = new T.Vector3();
      this.rm = .1;
    }
    Sweep.prototype.uy = function (y) {
      var ys = this.ys, n = ys.length - 1;
      for (var i = 0; i < n; i++) { var a = ys[i], b = ys[i + 1]; if ((y >= a && y <= b) || (y <= a && y >= b)) return (i + (b === a ? 0 : (y - a) / (b - a))) / n; }
      return Math.abs(y - ys[0]) < Math.abs(y - ys[n]) ? 0 : 1;
    };
    Sweep.prototype.at = function (u, th, inf, out) {
      u = clamp(u, 0, 1);
      var C = this.cp.getPoint(u, this._c), Rr = this.cr.getPoint(u, this._R), Tn = this.cp.getTangent(u, this._t);
      var right = this._r.set(Tn.y * 1 - 0, -Tn.x * 1, 0);          /* T x (0,0,1) */
      if (right.lengthSq() < 1e-6) right.set(1, 0, 0); right.normalize();
      var fwd = this._f.crossVectors(right, Tn);
      var s = Math.sin(th), c = Math.cos(th);
      var a = sgnp(s, this.e) * (Rr.x + inf), b = sgnp(c, this.e) * (Rr.y + inf);
      out.set(C.x + right.x * a + fwd.x * b, C.y + right.y * a + fwd.y * b, C.z + right.z * a + fwd.z * b);
      this.rm = (Rr.x + Rr.y) * .5 + inf;
      return out;
    };
    Sweep.prototype.centre = function (u, out) { return this.cp.getPoint(clamp(u, 0, 1), out); };
    Sweep.prototype.normalAt = function (u, th, inf, out) {
      var p0 = new T.Vector3(), p1 = new T.Vector3(), p2 = new T.Vector3(), C = this.centre(u, new T.Vector3());
      this.at(u, th, inf, p0); this.at(u, th + .02, inf, p1); this.at(u + .004, th, inf, p2);
      out.crossVectors(p1.sub(p0), p2.sub(p0)).normalize();
      if (out.dot(p0.sub(C)) < 0) out.negate();
      return out;
    };
    /* сетка по поверхности: fn(s,t,o) -> o.u, o.th, o.inf */
    function surf(sw, nu, nv, fn, closed, disp) {
      nu = Math.max(4, Math.round(nu * SEG)); nv = Math.max(4, Math.round(nv * SEG));
      var n = (nu + 1) * (nv + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), v = new T.Vector3(), o = { u: 0, th: 0, inf: 0 }, k = 0;
      for (var i = 0; i <= nu; i++) for (var j = 0; j <= nv; j++) {
        fn(i / nu, j / nv, o); sw.at(o.u, o.th, o.inf, v);
        if (disp) { sw.centre(o.u, _gv); var nx = v.x - _gv.x, ny = v.y - _gv.y, nzz = v.z - _gv.z, ll = Math.hypot(nx, ny, nzz) || 1, dd = disp(v, o); v.x += nx / ll * dd; v.y += ny / ll * dd; v.z += nzz / ll * dd; }
        pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z;
        uv[k * 2] = o.th * sw.rm; uv[k * 2 + 1] = o.u * sw.len; k++;
      }
      var idx = [], w = nv + 1;
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * w + j, b = a + 1, c = a + w, d = c + 1; idx.push(a, b, c, b, d, c); }
      /* ориентация: наружу от оси */
      var mi = (nu >> 1) * w + (nv >> 1), C = sw.centre(.5, new T.Vector3());
      fn(.5, .5, o); sw.centre(o.u, C);
      var A = new T.Vector3(pos[mi * 3], pos[mi * 3 + 1], pos[mi * 3 + 2]), B = new T.Vector3(pos[(mi + 1) * 3], pos[(mi + 1) * 3 + 1], pos[(mi + 1) * 3 + 2]), Cc = new T.Vector3(pos[(mi + w) * 3], pos[(mi + w) * 3 + 1], pos[(mi + w) * 3 + 2]);
      var nrm = B.clone().sub(A).cross(Cc.clone().sub(A));
      if (nrm.dot(A.clone().sub(C)) < 0) for (i = 0; i < idx.length; i += 3) { var tmp = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = tmp; }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
      g.computeVertexNormals();
      if (closed) {                           /* шов кольца: усреднить нормали */
        var nn = g.attributes.normal;
        for (i = 0; i <= nu; i++) {
          var p = i * w, q = i * w + nv, x = nn.getX(p) + nn.getX(q), y = nn.getY(p) + nn.getY(q), z = nn.getZ(p) + nn.getZ(q), l = Math.hypot(x, y, z) || 1;
          nn.setXYZ(p, x / l, y / l, z / l); nn.setXYZ(q, x / l, y / l, z / l);
        }
      }
      return g;
    }
    function setKey(g, fn) {
      var p = g.attributes.position, a = new Float32Array(p.count);
      for (var i = 0; i < p.count; i++) a[i] = clamp(fn(p.getX(i), p.getY(i), p.getZ(i)), 0, 1);
      g.setAttribute('aKey', new T.BufferAttribute(a, 1)); return g;
    }
    function keyDown(x, y, z) { return (1.62 - y) / .85; }
    function merge(list) {
      var n = 0, ni = 0, i;
      list.forEach(function (g) { if (!g.index) { var ix = []; for (i = 0; i < g.attributes.position.count; i++) ix.push(i); g.setIndex(ix); } n += g.attributes.position.count; ni += g.index.count; });
      var P = new Float32Array(n * 3), N = new Float32Array(n * 3), UV = new Float32Array(n * 2), K = new Float32Array(n), IX = new Uint32Array(ni), o = 0, oi = 0;
      list.forEach(function (g) {
        var c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
        if (g.attributes.uv) UV.set(g.attributes.uv.array, o * 2);
        if (g.attributes.aKey) K.set(g.attributes.aKey.array, o); else for (i = 0; i < c; i++) K[o + i] = .5;
        for (i = 0; i < g.index.count; i++) IX[oi + i] = g.index.array[i] + o;
        o += c; oi += g.index.count;
      });
      var r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(P, 3)); r.setAttribute('normal', new T.BufferAttribute(N, 3)); r.setAttribute('uv', new T.BufferAttribute(UV, 2)); r.setAttribute('aKey', new T.BufferAttribute(K, 1)); r.setIndex(new T.BufferAttribute(IX, 1));
      return r;
    }
    /* пуговица: ось +Y -> нормаль n, в точке p */
    function button(p, n, rad, kind) {
      var pr = [], r = rad;
      if (kind === 'horn') pr = [[0, .0022], [r * .55, .0026], [r * .8, .0021], [r * .93, .0026], [r, .0016], [r, .0004], [r * .6, 0], [0, 0]];
      else pr = [[0, .0019], [r * .5, .0022], [r * .85, .0019], [r, .0012], [r, .0003], [r * .7, 0], [0, 0]];
      var g = new T.LatheGeometry(pr.map(function (a) { return new T.Vector2(a[0], a[1]); }), 18);
      var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n);
      g.applyMatrix4(new T.Matrix4().compose(p, q, new T.Vector3(1, 1, 1)));
      return setKey(g, function () { return .5; });
    }
    function tube(pts, rad) {
      var cv = new T.CatmullRomCurve3(pts, false, 'catmullrom', .3), seg = Math.max(8, Math.round(cv.getLength() * 110));
      var g = new T.TubeGeometry(cv, seg, rad, 4, false), len = cv.getLength();
      var uvs = g.attributes.uv, a = new Float32Array(uvs.count * 2);
      for (var i = 0; i < uvs.count; i++) { a[i * 2] = uvs.getX(i); a[i * 2 + 1] = uvs.getX(i) * len; }
      g.setAttribute('aT', new T.BufferAttribute(a, 2)); g.deleteAttribute('uv'); return g;
    }
    function mergeSeams(list) {
      var n = 0, ni = 0, i;
      list.forEach(function (g) { n += g.attributes.position.count; ni += g.index.count; });
      var P = new Float32Array(n * 3), A = new Float32Array(n * 2), IX = new Uint32Array(ni), o = 0, oi = 0;
      list.forEach(function (g) {
        P.set(g.attributes.position.array, o * 3); A.set(g.attributes.aT.array, o * 2);
        for (i = 0; i < g.index.count; i++) IX[oi + i] = g.index.array[i] + o;
        o += g.attributes.position.count; oi += g.index.count;
      });
      var r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(P, 3)); r.setAttribute('aT', new T.BufferAttribute(A, 2)); r.setIndex(new T.BufferAttribute(IX, 1));
      return r;
    }

    /* ---------- процедурные ткани ---------- */
    function fabric(kind, size) {
      var cv = D.createElement('canvas'); cv.width = cv.height = size; var cx = cv.getContext('2d'), im = cx.createImageData(size, size);
      var h = new Float32Array(size * size), r = rng(kind.length * 31 + 5), x, y;
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
        var v;
        if (kind === 'twill') { var d = ((x + y) % 8) / 8; v = Math.pow(Math.abs(d - .5) * 2, .8) * .7 + r() * .3; }
        else if (kind === 'herring') { var band = Math.floor(x / 16) % 2, dd = ((band ? x - y : x + y) % 8 + 16) % 8 / 8; v = Math.pow(Math.abs(dd - .5) * 2, .8) * .75 + r() * .25; }
        else { v = (Math.sin(x * Math.PI / 2) * Math.sin(y * Math.PI / 2)) * .35 + .5 + r() * .15; }
        h[y * size + x] = v;
      }
      var S2 = kind === 'plain' ? 2.2 : 3.4;
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
        var l = h[y * size + (x - 1 + size) % size], rr = h[y * size + (x + 1) % size], u = h[((y - 1 + size) % size) * size + x], dn = h[((y + 1) % size) * size + x];
        var nx = (l - rr) * S2, ny = (u - dn) * S2, nz = 1, ln = Math.hypot(nx, ny, nz), k = (y * size + x) * 4;
        im.data[k] = (nx / ln * .5 + .5) * 255; im.data[k + 1] = (ny / ln * .5 + .5) * 255; im.data[k + 2] = (nz / ln * .5 + .5) * 255; im.data[k + 3] = 255;
      }
      cx.putImageData(im, 0, 0);
      var t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
    }
    function weaveMap(stripe, size) {          /* цветовая вариация + меловая полоска */
      var cv = D.createElement('canvas'); cv.width = cv.height = size; var cx = cv.getContext('2d'), r = rng(11);
      cx.fillStyle = '#e9e9e9'; cx.fillRect(0, 0, size, size);
      for (var i = 0; i < size * size * .5; i++) { var g = 205 + (r() * 50 | 0); cx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; cx.fillRect(r() * size | 0, r() * size | 0, 1, 1); }
      if (stripe) { cx.fillStyle = 'rgba(255,255,255,.9)'; cx.fillRect(size * .46, 0, 3, size); }
      var t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }

    /* ---------- шейдерные вставки ---------- */
    var NOISE3 = [
      'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
      'float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);',
      ' return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),',
      '            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}'
    ].join('\n');
    var GOLD = 'vec3(1.0,.70,.28)';
    /* ткань, растворяющаяся в золотые искры: uAsm 0..1 */
    function patchCloth(m, asm) {
      m.onBeforeCompile = function (sh) {
        sh.uniforms.uAsm = asm; sh.uniforms.uBoost = U.seamBoost;
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float aKey; varying float vKey; varying vec3 vObj; uniform float uAsm;\n' + NOISE3)
          .replace('#include <begin_vertex>', [
            'vec3 transformed=vec3(position); vKey=aKey; vObj=position;',
            'float thv=mix(aKey,vn3(position*6.),.55);',
            'float rr=uAsm*1.1-thv*.92; float f=1.-smoothstep(0.,.3,rr);',
            'vec3 dir=normalize(normal*.6+(vec3(vn3(position*3.+1.),vn3(position*3.+7.),vn3(position*3.+13.))-.5)*1.8+vec3(0.,.5,.2));',
            'transformed+=dir*f*f*.05;'
          ].join('\n'));
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vKey; varying vec3 vObj; uniform float uAsm; uniform float uBoost;\n' + NOISE3)
          .replace('void main() {', 'void main() {\n float thf=mix(vKey,vn3(vObj*6.),.55)+(vn3(vObj*55.)-.5)*.10; float rrf=uAsm*1.1-thf*.92; if(rrf<0.) discard;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float edge=1.-smoothstep(0.,.09,rrf); totalEmissiveRadiance+=' + GOLD + '*(edge*edge*1.7+edge*.25);');
      };
      m.customProgramCacheKey = function () { return 'cloth'; };
    }
    /* манекен: светящиеся контурные линии + силуэтная кромка (глава 0) -> твёрдый тёмный мрамор */
    var BU = { line: { value: 1 }, scan: { value: 0 }, solid: { value: 0 } };
    function patchBody(m) {
      m.onBeforeCompile = function (sh) {
        sh.uniforms.uLine = BU.line; sh.uniforms.uScan = BU.scan; sh.uniforms.uTime = U.time;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj=position;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vObj; uniform float uLine; uniform float uScan; uniform float uTime;')
          .replace('#include <emissivemap_fragment>', [
            '#include <emissivemap_fragment>',
            'float fr=1.-abs(dot(normalize(normal),normalize(vViewPosition))); float rim=pow(fr,2.2);',
            'float ly=abs(fract(vObj.y*34.)-.5); float ln=1.-smoothstep(.0,.075,ly);',
            'float ang=atan(vObj.x,vObj.z); float lx=abs(fract(ang*5.2+vObj.y*1.3)-.5); float ln2=1.-smoothstep(.0,.05,lx);',
            'float scan=exp(-pow((vObj.y-uScan)*7.,2.));',
            'vec3 gl=' + GOLD + '*(ln*(.30+.85*fr)+ln2*.12*fr+rim*1.5+scan*(.5+ln*2.2));',
            'totalEmissiveRadiance+=gl*uLine;'
          ].join('\n'));
      };
      m.customProgramCacheKey = function () { return 'body'; };
    }

    /* ================================================================= */
    /* ---------- геометрия фигуры и одежды ---------- */
    var SW = {}, G = {};                      /* sweeps, geometry per part */
    /* ease ткани над телом (м): рубашка .007 < жилет .0125 < пиджак .02 */
    var jInf = [[.8, .022], [.9, .021], [1.0, .026], [1.1, .027], [1.2, .026], [1.32, .021], [1.42, .022], [1.47, .019], [1.51, .015], [1.56, .013], [1.64, .012]];
    function gJ(y) { return y < 1.14 ? 0 : .06 + .66 * Math.pow(clamp((y - 1.14) / .36, 0, 1), .85); }
    function gV(y) { return y < 1.22 ? 0 : .95 * Math.pow(clamp((y - 1.22) / .28, 0, 1), .8) + .02; }
    function nz(a, b) { return Math.sin(a * 1.7 + Math.sin(b * 2.3) * 2) * Math.sin(b * 1.3 + a * .7); }
    function gauss(x, c, w) { var d = (x - c) / w; return Math.exp(-d * d); }
    function sweepLine(sw, f, n, inf) { var pts = []; for (var i = 0; i <= n; i++) { var r = f(i / n); pts.push(sw.at(r[0], r[1], inf, new T.Vector3())); } return pts; }
    function tubeG(pts, rad, closed, segs) {
      var cv = new T.CatmullRomCurve3(pts, !!closed, 'catmullrom', .3), g = new T.TubeGeometry(cv, segs || Math.max(10, Math.round(cv.getLength() * 90 * SEG)), rad, 6, !!closed);
      return setKey(g, function () { return .5; });
    }
    function ball(r, x, y, z, sx, sy, sz) { var g = new T.SphereGeometry(r, Math.max(10, Math.round(18 * SEG)), Math.max(8, Math.round(14 * SEG))); if (sx) g.scale(sx, sy, sz); g.translate(x, y, z); return setKey(g, function () { return .5; }); }
    function screwX(x, y, z, r, sd) {                  /* латунный винт: ось X, шлиц */
      var g = new T.CylinderGeometry(r, r * .92, .0065, 18); g.rotateZ(Math.PI / 2); g.translate(x + sd * .003, y, z);
      var s = new T.BoxGeometry(.0016, r * 1.6, r * .28); s.translate(x + sd * .0072, y, z);
      return [setKey(g, function () { return .5; }), setKey(s, function () { return .5; })];
    }
    function bodyTube(sw, nu, nv, disp) { return surf(sw, nu, nv, function (s, t, o) { o.u = s; o.th = t * Math.PI * 2; o.inf = 0; }, true, disp); }

    function handBuild(sg, wood, joints) {
      var x0 = .268 * sg, sx = .272 * sg;
      var palm = new Sweep({ pts: [[x0, .958, .074], [.2705 * sg, .915, .088], [sx, .872, .098]], rx: [.022, .030, .027], rz: [.015, .017, .013], pw: 2.4 });
      wood.push(bodyTube(palm, 10, 14));
      var fo = [-.0185, -.0062, .0062, .0185], len = [.046, .052, .049, .038];
      for (var i = 0; i < 4; i++) {
        var fx = sx + fo[i] * sg, L = len[i], y0 = .874, z0 = .098;
        var pts = [[fx, y0, z0], [fx, y0 - L * .36, z0 + .010], [fx, y0 - L * .66, z0 + .022], [fx, y0 - L, z0 + .027], [fx, y0 - L - .004, z0 + .0275]];
        var fs = new Sweep({ pts: pts, rx: [.0095, .0078, .0066, .0048, .0007], rz: [.0085, .0072, .0062, .0046, .0007], pw: 2.1 });
        wood.push(bodyTube(fs, 9, 8));
        joints.push(ball(.0074, pts[1][0], pts[1][1], pts[1][2]), ball(.0062, pts[2][0], pts[2][1], pts[2][2]));
      }
      var ix = -sg, tp = [[x0 + ix * .020, .925, .088], [x0 + ix * .027, .892, .108], [x0 + ix * .028, .862, .122], [x0 + ix * .026, .842, .132], [x0 + ix * .0255, .838, .1335]];
      var th = new Sweep({ pts: tp, rx: [.0108, .0092, .0078, .0052, .0008], rz: [.010, .0085, .0072, .005, .0008], pw: 2.1 });
      wood.push(bodyTube(th, 9, 8)); joints.push(ball(.0082, tp[1][0], tp[1][1], tp[1][2]), ball(.0066, tp[2][0], tp[2][1], tp[2][2]));
    }
    function shoeBuild(sg, upper, sole, lace, seam) {
      var x = .087 * sg;
      var up = new Sweep({ pts: [[x, .052, -.07], [x, .050, -.04], [x, .052, .03], [x, .045, .10], [x, .034, .16], [x, .028, .19], [x, .026, .195]], rx: [.032, .040, .045, .042, .034, .012, .002], rz: [.040, .050, .046, .036, .026, .010, .002], pw: 2.6 });
      upper.push(setKey(surf(up, 30, 26, function (s, t, o) { o.u = s; o.th = t * Math.PI * 2; o.inf = 0; }, true), function () { return .5; }));
      var so = new Sweep({ pts: [[x, .011, -.078], [x, .011, 0], [x, .011, .10], [x, .011, .17], [x, .011, .205]], rx: [.034, .047, .048, .038, .014], rz: [.016, .011, .011, .011, .006], pw: 2.4 });
      sole.push(setKey(surf(so, 24, 20, function (s, t, o) { o.u = s; o.th = t * Math.PI * 2; o.inf = 0; }, true), function () { return .5; }));
      [.40, .49, .58].forEach(function (u) {
        lace.push(tubeG([up.at(u, Math.PI - .62, .003, new T.Vector3()), up.at(u, Math.PI - .3, .0045, new T.Vector3()), up.at(u, Math.PI, .005, new T.Vector3()), up.at(u, Math.PI + .3, .0045, new T.Vector3()), up.at(u, Math.PI + .62, .003, new T.Vector3())], .0017, false, 14));
      });
      seam.push(sweepLine(up, function (s) { return [.69, Math.PI + mix(-1.25, 1.25, s)]; }, 20, .0016));
      seam.push(sweepLine(up, function (s) { return [.665, Math.PI + mix(-1.15, 1.15, s)]; }, 20, .0016));
    }

    function buildFigure() {
      var TY = [.76, .79, .90, 1.00, 1.10, 1.20, 1.32, 1.42, 1.47, 1.50, 1.53, 1.56, 1.64];
      var TRX = [.01, .14, .168, .160, .146, .156, .177, .192, .172, .128, .084, .058, .052];
      var TRZ = [.01, .092, .108, .102, .094, .100, .110, .106, .092, .078, .064, .058, .056];
      SW.torso = new Sweep({ pts: TY.map(function (y) { return [0, y, y > 1.5 ? .004 * (y - 1.5) / .14 : 0]; }), rx: TRX, rz: TRZ, pw: 2.5 });
      SW.head = new Sweep({
        pts: [[0, 1.592, .028], [0, 1.605, .024], [0, 1.64, .018], [0, 1.69, .008], [0, 1.745, 0], [0, 1.795, -.006], [0, 1.83, -.01], [0, 1.848, -.01]],
        rx: [.016, .042, .066, .077, .078, .070, .045, .012], rz: [.026, .058, .078, .090, .094, .088, .060, .02], pw: 2.1
      });
      [-1, 1].forEach(function (s) {
        var k = s > 0 ? 'R' : 'L';
        SW['leg' + k] = new Sweep({ pts: [[.07 * s, .98, 0], [.088 * s, .90, 0], [.09 * s, .76, .005], [.09 * s, .52, .012], [.088 * s, .30, 0], [.086 * s, .12, 0], [.085 * s, .055, 0]], rx: [.06, .088, .078, .056, .05, .040, .036], rz: [.07, .095, .084, .06, .053, .042, .04], pw: 2.2 });
        SW['arm' + k] = new Sweep({ pts: [[.10 * s, 1.50, 0], [.19 * s, 1.47, 0], [.235 * s, 1.37, -.002], [.250 * s, 1.20, -.015], [.262 * s, 1.06, .02], [.268 * s, .955, .075]], rx: [.030, .054, .050, .040, .034, .025], rz: [.032, .054, .050, .042, .035, .025], pw: 2.2 });
      });
      var wood = [], joints = [], screws = [], grooves = [], chalk = [], upper = [], sole = [], lace = [];
      G.shoeSeam = [];
      /* торс: ключицы и ресницы рёбер — мягкий рельеф */
      var clav = function (v, o) { var ax = Math.abs(v.x); if (v.z < .02 || ax < .03 || ax > .16) return 0; return .0042 * gauss(v.y, 1.525 - .13 * (ax - .03), .011) * sstep(.03, .05, ax) * sstep(.16, .12, ax); };
      wood.push(surf(SW.torso, Math.round(70 * SEG) + 2, 56, function (s, t, o) { o.u = s; o.th = t * Math.PI * 2; o.inf = 0; }, true, clav));
      wood.push(bodyTube(SW.head, 40, 40));
      ['L', 'R'].forEach(function (k) {
        var sg = k === 'R' ? 1 : -1;
        wood.push(bodyTube(SW['leg' + k], 44, 36)); wood.push(bodyTube(SW['arm' + k], 40, 32));
        handBuild(sg, wood, joints);
        shoeBuild(sg, upper, sole, lace, G.shoeSeam);
        /* шарниры: плечо, бедро (шары), винты на локте/колене/плече/запястье */
        joints.push(ball(.050, .2 * sg, 1.455, 0), ball(.056, .085 * sg, .945, 0));
        var el = SW['arm' + k].centre(.6, new T.Vector3()), kn = SW['leg' + k].centre(.5, new T.Vector3()), wr = SW['arm' + k].centre(.98, new T.Vector3());
        joints.push(ball(.041, el.x, el.y, el.z), ball(.060, kn.x, kn.y, kn.z), ball(.029, wr.x, wr.y, wr.z));
        [[el, .041, sg], [kn, .06, sg], [wr, .028, sg]].forEach(function (a) { screws = screws.concat(screwX(a[0].x + a[2] * (a[1] - .004), a[0].y, a[0].z, a[1] * .26, a[2])); });
        screws = screws.concat(screwX((.2 + .046) * sg, 1.455, 0, .013, sg));
        /* разметка швов-пазов на ногах/руках */
        [[SW['leg' + k], .5, .058], [SW['arm' + k], .6, .043], [SW['arm' + k], .98, .03]].forEach(function (a) {
          grooves.push(tubeG(sweepLine(a[0], function (s) { return [a[1] + .012, s * Math.PI * 2]; }, 28, .0004), .0012, true, 56));
          grooves.push(tubeG(sweepLine(a[0], function (s) { return [a[1] - .012, s * Math.PI * 2]; }, 28, .0004), .0012, true, 56));
        });
      });
      /* шея: латунное кольцо-шарнир */
      var nc = new T.TorusGeometry(.0585, .0042, 10, 40); nc.rotateX(Math.PI / 2); nc.translate(0, 1.572, .004); screws.push(setKey(nc, function () { return .5; }));
      /* мел: талия, грудь, бёдра, центр спереди/сзади, плечевые линии */
      var c = SW.torso, yu = function (y) { return c.uy(y); };
      [[1.10, .0007], [1.30, .0007], [.93, .0007], [1.43, .0007]].forEach(function (a) { chalk.push(tubeG(sweepLine(c, function (s) { return [yu(a[0]), s * Math.PI * 2]; }, 40, a[1]), .0011, true, 80)); });
      chalk.push(tubeG(sweepLine(c, function (s) { return [yu(mix(.9, 1.545, s)), 0]; }, 20, .0007), .0011, false, 40));
      chalk.push(tubeG(sweepLine(c, function (s) { return [yu(mix(.9, 1.545, s)), Math.PI]; }, 20, .0007), .0011, false, 40));
      [1, -1].forEach(function (sd) { chalk.push(tubeG(sweepLine(c, function (s) { return [yu(mix(1.545, 1.47, s)), sd * mix(Math.PI * .5, Math.PI * .52, s)]; }, 8, .0007), .0011, false, 16)); });
      /* опорная штанга: изгиб от лопаток к полу, круглая база */
      var rod = tubeG([new T.Vector3(0, 1.40, -.095), new T.Vector3(0, 1.435, -.15), new T.Vector3(0, 1.36, -.235), new T.Vector3(0, .9, -.265), new T.Vector3(0, .06, -.265)], .0068, false, 60);
      var base = new T.CylinderGeometry(.21, .225, .016, 56); base.translate(0, .008, -.265); setKey(base, function () { return .5; });
      var cap = new T.CylinderGeometry(.03, .04, .045, 24); cap.translate(0, .04, -.265); setKey(cap, function () { return .5; });
      var pad = new T.SphereGeometry(.021, 16, 12); pad.scale(1.4, .9, .5); pad.translate(0, 1.40, -.098); setKey(pad, function () { return .5; });
      G.rod = [rod, base, cap, pad];
      G.body = wood.map(function (g) { return g.attributes.aKey ? g : setKey(g, keyDown); }); G.joints = joints; G.screws = screws; G.grooves = grooves; G.chalk = chalk;
      G.shoes = merge(upper); G.soles = merge(sole.concat(lace));
    }

    function buildShirt() {
      var c = SW.torso, yu = function (y) { return c.uy(y); }, si = .007;
      /* торс: заправлен в брюки, собирается складками выше пояса; плиссированная манишка */
      var dT = function (v, o) {
        var y = v.y, th = o.th, front = Math.max(0, Math.cos(th));
        var gather = gauss(y, 1.085, .03) * .0028 * Math.sin(th * 17 + nz(th, y * 9) * 2);
        var arm = gauss(y, 1.43, .035) * Math.pow(Math.abs(Math.sin(th)), 6) * .0022 * Math.sin(y * 150 + th * 3);
        var plt = Math.pow(front, 3) * sstep(1.17, 1.24, y) * sstep(1.52, 1.45, y) * .0014 * Math.sin(th * 46);
        return gather + arm + plt;
      };
      var tor = surf(c, 64, 60, function (s, t, o) { var y = mix(.93, 1.583, s); o.u = yu(y); o.th = t * Math.PI * 2; o.inf = si + .004 * gauss(y, 1.075, .022) + (y > 1.54 ? .005 * sstep(1.54, 1.575, y) : 0); }, true, dT);
      G.shirtTorso = [setKey(tor, keyDown)];
      var sl = [];
      ['L', 'R'].forEach(function (k) {
        var a = SW['arm' + k];
        var dS = function (v, o) { var f = (1 + Math.cos(o.th)) * .5, e = gauss(o.u, .6, .07) * f * .0032 * Math.sin(o.u * a.len * 115 + o.th * 2); return e + gauss(o.u, .8, .06) * .0016 * Math.sin(o.th * 9 + nz(o.u * 20, o.th)); };
        sl.push(surf(a, 40, 32, function (s, t, o) { o.u = mix(.04, .975, s); o.th = t * Math.PI * 2; o.inf = si + .0035 * sstep(.62, .84, s) * (1 - sstep(.86, .97, s)) - .001 * s; }, true, dS));
      });
      G.shirtSleeves = sl.map(function (g) { return setKey(g, function (x, y) { return (1.5 - y) / .7; }); });
      /* воротник: стойка (в торсе) + два отогнутых «крыла» */
      var col = [];
      [1, -1].forEach(function (sd) {
        col.push(surf(c, 18, 14, function (s, t, o) {
          var thB = mix(.07, .44, t), th = mix(thB, .27, s * .85), y = mix(1.589, 1.534, Math.pow(s, .9)) - .003 * t;
          o.u = yu(y); o.th = sd * th; o.inf = .0135 + .0055 * Math.pow(s, .7) + .004 * Math.sin(Math.PI * s) * (1 - t * .3);
        }, false));
      });
      G.shirtCollar = col.map(function (g) { return setKey(g, function (x, y) { return .4 + (1.6 - y) * 1.2; }); });
      /* планка, шпильки, манжеты (запонки отдельно) */
      var det = [], tmp = new T.Vector3(), nn = new T.Vector3();
      det.push(surf(c, 40, 4, function (s, t, o) { var y = mix(1.06, 1.53, s); o.u = yu(y); o.th = mix(-.1, .1, t); o.inf = si + .004 + .0014 * Math.sin(Math.PI * t); }, false));
      [1.485, 1.405, 1.325, 1.245, 1.165, 1.085].forEach(function (y) { var u = yu(y); c.at(u, 0, si + .0075, tmp); c.normalAt(u, 0, si + .0075, nn); det.push(button(tmp.clone(), nn.clone(), .0058, 'pearl')); });
      ['L', 'R'].forEach(function (k) {
        var a = SW['arm' + k];
        det.push(surf(a, 8, 36, function (s, t, o) { o.u = mix(.86, .99, s); o.th = t * Math.PI * 2; o.inf = .0125 + .0025 * Math.sin(Math.PI * s); }, true));
      });
      G.shirtDetails = det.map(function (g) { return g.attributes.aKey ? g : setKey(g, function (x, y) { return (1.6 - y) / .9; }); });
      /* запонки */
      G.cuffLinks = [];
      ['L', 'R'].forEach(function (k) {
        var a = SW['arm' + k], th = k === 'R' ? -Math.PI * .5 : Math.PI * .5;
        a.at(.965, th, .0155, tmp); a.normalAt(.965, th, .0155, nn);
        G.cuffLinks.push(button(tmp.clone(), nn.clone(), .0072, 'gold'));
        a.at(.935, th, .0155, tmp); G.cuffLinks.push(button(tmp.clone(), nn.clone(), .0045, 'gold'));
      });
      var sm = [];
      sm.push(sweepLine(c, function (s) { return [yu(mix(1.06, 1.53, s)), .1]; }, 18, si + .0085));
      sm.push(sweepLine(c, function (s) { return [yu(mix(1.06, 1.53, s)), -.1]; }, 18, si + .0085));
      [1, -1].forEach(function (sd) {
        sm.push(sweepLine(c, function (s) { return [yu(mix(1.589, 1.534, Math.pow(s, .9)) - .003 * 0), sd * mix(.07, .27, s * .85)]; }, 12, .0135 + .0055 * .0 + .0045));
        sm.push(sweepLine(c, function (s) { return [yu(1.589), sd * mix(.07, .44, s)]; }, 10, .0135 + .005));
      });
      ['L', 'R'].forEach(function (k) {
        [.86, .99].forEach(function (u) { sm.push(sweepLine(SW['arm' + k], function (s) { return [u, s * Math.PI * 2]; }, 64, .0155)); });
        sm.push(sweepLine(SW['arm' + k], function (s) { return [mix(.06, .85, s), k === 'R' ? -1.2 : 1.2]; }, 16, .0085));
      });
      G.shirtSeam = sm;
    }

    function buildVest() {
      var c = SW.torso, yu = function (y) { return c.uy(y); }, vi = .0135;
      var dV = function (v, o) { var y = v.y; return gauss(y, 1.1, .035) * .0016 * Math.sin(o.th * 13 + nz(o.th, y * 7)) + gauss(y, 1.38, .04) * Math.pow(Math.abs(Math.sin(o.th)), 5) * .0016 * Math.sin(y * 130); };
      var main = surf(c, 60, 60, function (s, t, o) {
        var y0 = mix(.975, 1.5, s), g = gV(y0), th = mix(g, Math.PI * 2 - g, t), fd = Math.min(th, Math.PI * 2 - th);
        var y = mix(.985 - .032 * Math.exp(-Math.pow(fd / .55, 2)), 1.5, s);
        o.u = yu(y); o.th = th; o.inf = vi - .0045 * sstep(1.40, 1.5, y0);
      }, false, dV);
      G.vest = [setKey(main, keyDown)];
      var bt = [], tmp = new T.Vector3(), nn = new T.Vector3();
      [1.265, 1.215, 1.165, 1.115, 1.065, 1.015].forEach(function (y) { var u = yu(y); c.at(u, 0, vi + .0008, tmp); c.normalAt(u, 0, vi, nn); bt.push(button(tmp.clone(), nn.clone(), .0078, 'gold')); });
      /* цепочка часов: от петли жилета к кармашку, лёгкое провисание */
      var p0 = c.at(yu(1.215), .045, vi + .006, new T.Vector3()), p1 = c.at(yu(1.1), .66, vi + .004, new T.Vector3()), ch = [];
      for (var i = 0; i <= 12; i++) { var k = i / 12, p = p0.clone().lerp(p1, k); p.y -= .02 * Math.sin(Math.PI * k); p.z += .0035 * Math.sin(Math.PI * k) + .003; ch.push(p); }
      bt.push(tubeG(ch, .0028, false, 40));
      var wt = new T.TorusGeometry(.0085, .0022, 8, 20); wt.translate(p1.x - .002, p1.y + .0, p1.z + .004); bt.push(setKey(wt, function () { return .5; }));
      G.vestButtons = bt;
      var sm = [];
      [1, -1].forEach(function (sd) {
        sm.push(sweepLine(c, function (s) { var y = mix(1.22, 1.5, s), g = gV(y); return [yu(y), sd * (g + .015)]; }, 18, vi + .0028));
        sm.push(sweepLine(c, function (s) { return [yu(.99), sd * mix(.02, 1.55, s)]; }, 20, vi + .0028));
      });
      sm.push(sweepLine(c, function (s) { return [yu(mix(.98, 1.22, s)), .0]; }, 10, vi + .0028));
      G.vestSeam = sm;
    }

    function buildJacket() {
      var c = SW.torso, yu = function (y) { return c.uy(y); }, ji = function (y) { return tbl(jInf, y); };
      var dJ = function (v, o) {
        var y = v.y, th = o.th, front = Math.max(0, Math.cos(th));
        var pull = gauss(y, 1.12, .05) * Math.pow(front, 4) * .0022 * Math.sin(th * 24 + y * 40);        /* складки от пуговицы */
        var hem = sstep(.95, .84, y) * .0025 * Math.sin(th * 7 + nz(th, y * 6));
        var arm = gauss(y, 1.40, .035) * Math.pow(Math.abs(Math.sin(th)), 6) * .0022 * Math.sin(y * 140 + th * 3);
        return pull + hem + arm;
      };
      var main = surf(c, 70, 66, function (s, t, o) { var y = mix(.82, 1.59, s), g = gJ(y); o.u = yu(y); o.th = mix(g, Math.PI * 2 - g, t); o.inf = ji(y); }, false, dJ);
      G.jacket = [setKey(main, keyDown)];
      var sl = [];
      ['L', 'R'].forEach(function (k) {
        var a = SW['arm' + k];
        var dS = function (v, o) { var f = (1 + Math.cos(o.th)) * .5; return gauss(o.u, .6, .08) * f * .0034 * Math.sin(o.u * a.len * 100 + o.th * 2) + gauss(o.u, .13, .05) * .0015 * Math.sin(o.th * 6 + nz(o.u * 9, 1)); };
        sl.push(surf(a, 42, 32, function (s, t, o) { var u = mix(.04, .94, s); o.u = u; o.th = t * Math.PI * 2; o.inf = .012 + .006 * Math.sin(Math.PI * Math.min(1, s * 3.2)) * (1 - s * .6) + .008 * sstep(.8, 1, s); }, true, dS));
      });
      G.jacketSleeves = sl.map(function (g) { return setKey(g, function (x, y) { return (1.5 - y) / .7; }); });
      /* остроугольные атласные лацканы (peak) + воротник */
      var lap = [], lapW = function (s) { return .5 * (1 - .55 * sstep(0, .95, s)) * (1 - Math.pow(sstep(.9, 1, s), 2)); };
      [1, -1].forEach(function (sd) {
        lap.push(surf(c, 40, 14, function (s, t, o) {
          var yTop = 1.545 + .05 * sstep(.35, 1, t), y = mix(yTop, 1.15, s), g = gJ(y);
          o.u = yu(y); o.th = sd * (g + t * lapW(s) * (.35 + .65 * sstep(0, .25, s))); o.inf = ji(y) + .004 + .008 * Math.pow(1 - t, 2.2) + .0025 * Math.sin(Math.PI * t);
        }, false));
      });
      lap.push(surf(c, 16, 40, function (s, t, o) { var y = mix(1.54, 1.605, s); o.u = yu(y); o.th = mix(.9, Math.PI * 2 - .9, t); o.inf = ji(y) + .004 + .007 * Math.sin(Math.PI * s); }, false));
      /* петля для бутоньерки на левом лацкане, обмётка нитью */
      var hole = [], hs = 0.31, ht = .42;
      for (var q = 0; q < 18; q++) { var ph = q / 18 * Math.PI * 2, s2 = hs + .028 * Math.sin(ph), t2 = ht + .12 * Math.cos(ph), yy = mix(1.545 + .05 * sstep(.35, 1, t2), 1.15, s2), gg = gJ(yy); hole.push(c.at(yu(yy), gg + t2 * lapW(s2) * (.35 + .65 * sstep(0, .25, s2)), ji(yy) + .004 + .008 * Math.pow(1 - t2, 2.2) + .003, new T.Vector3())); }
      lap.push(tubeG(hole, .0016, true, 40));
      G.lapels = lap.map(function (g) { return g.attributes.aKey ? g : setKey(g, function (x, y) { return .35 + (1.6 - y) * 1.0; }); });
      /* карманы: нагрудный «листок» и два прорезных с атласным кантом */
      var pk = [];
      pk.push(surf(c, 16, 6, function (s, t, o) { var th = mix(.46, .76, s), y = mix(1.305, 1.335, s) + t * .012; o.u = yu(y); o.th = th; o.inf = ji(y) + .0035 + .005 * Math.sin(Math.PI * t) * .8; }, false));
      [1, -1].forEach(function (sd) {
        pk.push(surf(c, 16, 6, function (s, t, o) { var y = mix(.9, .936, t); o.u = yu(y); o.th = sd * mix(.62, 1.06, s); o.inf = ji(y) + .0035 + .0035 * Math.sin(Math.PI * t); }, false));
      });
      var sq = [], cp = c.at(yu(1.322), .62, ji(1.322) + .006, new T.Vector3());
      [-.012, 0, .012].forEach(function (dx, i) {
        var g = new T.ConeGeometry(.0085, .034 + (i === 1 ? .008 : 0), 6, 1, true); g.translate(0, .02, 0); g.scale(1, 1, .35);
        g.rotateZ(dx * 6); g.translate(cp.x + dx, cp.y + .002, cp.z + .003); sq.push(setKey(g, function () { return .5; }));
      });
      G.pocketSq = sq;
      G.pockets = pk.map(function (g) { return setKey(g, function (x, y) { return (1.6 - y) / .9; }); });
      /* пуговицы: роговая, четыре отверстия, золотой крест; манжеты по четыре */
      var bt = [], tmp = new T.Vector3(), nn = new T.Vector3();
      G.btnThread = [];
      [1.13].forEach(function (y) {
        var u = yu(y), i = ji(y) + .0012; c.at(u, 0, i, tmp); c.normalAt(u, 0, i, nn); bt.push(button(tmp.clone(), nn.clone(), .0118, 'horn')); G['jbtn1.155'] = { p: tmp.clone(), n: nn.clone() };
        var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), nn), ax = new T.Vector3(1, 0, 0).applyQuaternion(q), az = new T.Vector3(0, 0, 1).applyQuaternion(q), lift = nn.clone().multiplyScalar(.0033), r = .0042;
        [[1, 1], [1, -1]].forEach(function (d) {
          var a = tmp.clone().addScaledVector(ax, r * d[0]).addScaledVector(az, r * d[1]).add(lift), b = tmp.clone().addScaledVector(ax, -r * d[0]).addScaledVector(az, -r * d[1]).add(lift);
          G.btnThread.push([a, a.clone().lerp(b, .5).addScaledVector(nn, .0007), b]);
        });
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) { var h = new T.CylinderGeometry(.0011, .0011, .0012, 8); h.applyMatrix4(new T.Matrix4().compose(tmp.clone().addScaledVector(ax, r * d[0]).addScaledVector(az, r * d[1]).addScaledVector(nn, .0026), q, new T.Vector3(1, 1, 1))); bt.push(setKey(h, function () { return .5; })); });
      });
      ['L', 'R'].forEach(function (k) {
        var th = k === 'R' ? -Math.PI * .5 : Math.PI * .5, a = SW['arm' + k];
        [.805, .838, .871, .904].forEach(function (u) { a.at(u, th, .0205, tmp); a.normalAt(u, th, .0205, nn); bt.push(button(tmp.clone(), nn.clone(), .0066, 'horn')); });
      });
      G.jacketButtons = bt;
      var sm = [], jl = function (f, n) { var pts = []; for (var i = 0; i <= n; i++) { var r = f(i / n); pts.push(c.at(yu(r[0]), r[1], ji(r[0]) + r[2], new T.Vector3())); } return pts; };
      [1, -1].forEach(function (sd) {
        [.985, .955].forEach(function (kk) {
          sm.push(jl(function (s) { var yTop = 1.545 + .05, y = mix(yTop, 1.15, s), g = gJ(y); var th = g + lapW(s) * kk * (.35 + .65 * sstep(0, .25, s)); return [y, sd * th, .0108]; }, 40));
        });
        sm.push(jl(function (s) { var y = mix(1.15, .835, s); return [y, sd * .012, .0035]; }, 18));
        sm.push(jl(function (s) { return [.835, sd * mix(.05, 2.4, s), .003]; }, 26));
        sm.push(jl(function (s) { var th = mix(.62, 1.06, s); return [.918, sd * th, .0075]; }, 10));
      });
      sm.push(jl(function (s) { return [mix(1.305, 1.335, s), mix(.46, .76, s), .0065]; }, 8));
      ['L', 'R'].forEach(function (k) {
        [.94, .12].forEach(function (u) { sm.push(sweepLine(SW['arm' + k], function (s) { return [u, s * Math.PI * 2]; }, 64, .0215)); });
        sm.push(sweepLine(SW['arm' + k], function (s) { return [mix(.2, .93, s), k === 'R' ? -1.0 : 1.0]; }, 16, .0205));
      });
      G.btnThread.forEach(function (p) { sm.push(p); });
      G.jacketSeam = sm;
    }

    function buildTrousers() {
      var c = SW.torso, yu = function (y) { return c.uy(y); }, parts = [], ti = .0105;
      var dP = function (v, o) { return gauss(v.y, 1.035, .03) * .0018 * Math.sin(o.th * 11 + nz(o.th, v.y * 8)); };
      parts.push(surf(c, 24, 56, function (s, t, o) { var y = mix(.8, 1.078, s); o.u = yu(y); o.th = t * Math.PI * 2; o.inf = ti + .0015 * sstep(1, 1.07, y); }, true, dP));
      parts.push(surf(c, 6, 56, function (s, t, o) { var y = mix(1.03, 1.08, s); o.u = yu(y); o.th = t * Math.PI * 2; o.inf = ti + .0012 + .0012 * Math.sin(Math.PI * s); }, true));
      var strip = [];
      ['L', 'R'].forEach(function (k) {
        var a = SW['leg' + k], th0 = k === 'R' ? -Math.PI * .5 : Math.PI * .5;
        var dL = function (v, o) {
          var front = Math.max(0, Math.cos(o.th)), u = o.u;
          return gauss(u, .52, .07) * front * .0028 * Math.sin(u * a.len * 90 + o.th) + gauss(u, .1, .06) * .0022 * Math.sin(o.th * 5 + u * 30 + nz(o.th, u * 12)) + sstep(.8, .9, u) * (1 - sstep(.95, .99, u)) * .0038 * Math.sin(u * a.len * 70 + o.th * 2) * (.4 + front);
        };
        parts.push(surf(a, 56, 40, function (s, t, o) { o.u = mix(0, .93, s); o.th = t * Math.PI * 2; o.inf = ti + .0012 + .0035 * sstep(.6, 1, s); }, true, dL));
        strip.push(surf(a, 50, 4, function (s, t, o) { o.u = mix(.04, .93, s); o.th = th0 + mix(-.17, .17, t); o.inf = ti + .0012 + .0035 * sstep(.6, 1, s) + .0022 + .0007 * Math.sin(Math.PI * t); }, false, dL));
      });
      G.trousers = parts.map(function (g) { return setKey(g, function (x, y) { return (1.1 - y) / 1.0; }); });
      G.trouStripe = strip.map(function (g) { return setKey(g, function (x, y) { return (1.1 - y) / 1.0; }); });
      var sm = [];
      ['L', 'R'].forEach(function (k) {
        var th = k === 'R' ? -Math.PI * .5 : Math.PI * .5, a = SW['leg' + k];
        sm.push(sweepLine(a, function (s) { return [mix(.05, .93, s), th + .19]; }, 26, ti + .0045 + .0035 * 0));
        sm.push(sweepLine(a, function (s) { return [mix(.05, .93, s), th - .19]; }, 26, ti + .0045));
        sm.push(sweepLine(a, function (s) { return [mix(.2, .93, s), 0]; }, 24, ti + .0045));
      });
      sm.push(sweepLine(c, function (s) { return [yu(1.03), s * Math.PI * 2]; }, 40, ti + .0035));
      G.trouSeam = sm;
    }

    function buildTie() {
      var wings = [];
      [1, -1].forEach(function (sd) {
        var xs = [.008, .016, .034, .056, .072, .080], ys = [.0075, .011, .019, .026, .021, .005], zs = [.007, .011, .0125, .0125, .010, .003];
        var sw = new Sweep({ pts: xs.map(function (x) { return [x * sd, 0, 0]; }), rx: ys, rz: zs, pw: 2.2 });
        var g = surf(sw, 30, 24, function (s, t, o) { o.u = s; o.th = t * Math.PI * 2; o.inf = 0; }, true, function (v, o) { return .0012 * Math.sin(o.u * 40 + o.th * 3); });
        g.rotateZ(sd * .12); wings.push(g);
      });
      var knot = new T.SphereGeometry(1, 16, 12); knot.scale(.0145, .0155, .0145); wings.push(knot);
      G.tie = wings.map(function (g) { g.translate(0, 1.55, .083); return setKey(g, function () { return .5; }); });
    }

    /* ================================================================= */
    /* ---------- материалы ---------- */
    function woodTex() {
      var S = 512, cv = D.createElement('canvas'); cv.width = cv.height = S; var x = cv.getContext('2d'), r = rng(21), i, y;
      var g = x.createLinearGradient(0, 0, S, 0); g.addColorStop(0, '#9a7650'); g.addColorStop(.5, '#b08a5e'); g.addColorStop(1, '#977250'); x.fillStyle = g; x.fillRect(0, 0, S, S);
      for (i = 0; i < 46; i++) { var px = r() * S, w = 5 + r() * 34; x.fillStyle = r() < .5 ? 'rgba(70,36,12,' + (.05 + r() * .09) + ')' : 'rgba(225,165,100,' + (.05 + r() * .09) + ')'; x.fillRect(px, 0, w, S); x.fillRect(px - S, 0, w, S); }
      for (i = 0; i < 1100; i++) {
        var p0 = r() * S, ph = r() * 6, a = .05 + r() * .22; x.strokeStyle = r() < .6 ? 'rgba(58,26,9,' + a + ')' : 'rgba(238,190,125,' + a * .8 + ')'; x.lineWidth = .4 + r() * 1.5; x.beginPath();
        for (y = 0; y <= S; y += 16) { var xx = p0 + Math.sin(y * .02 + ph) * 2.4 + Math.sin(y * .07 + ph * 2) * .9; if (y) x.lineTo(xx, y); else x.moveTo(xx, y); }
        x.stroke();
      }
      for (var k = 0; k < 4; k++) {
        var cx = 70 + r() * (S - 140), cy = 70 + r() * (S - 140);
        for (var rg = 1; rg < 10; rg++) { x.strokeStyle = 'rgba(48,20,6,' + (.34 - rg * .027) + ')'; x.lineWidth = 1.3; x.beginPath(); x.ellipse(cx, cy, rg * 3.2, rg * 8, 0, 0, 6.283); x.stroke(); }
        x.fillStyle = 'rgba(35,14,4,.7)'; x.beginPath(); x.ellipse(cx, cy, 3, 6.5, 0, 0, 6.283); x.fill();
      }
      for (i = 0; i < 70; i++) { x.strokeStyle = 'rgba(245,215,165,' + (.18 + r() * .25) + ')'; x.lineWidth = .6; var sx = r() * S, sy = r() * S; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (r() - .5) * 22, sy + (r() - .5) * 22); x.stroke(); }
      for (i = 0; i < 26; i++) { x.fillStyle = 'rgba(30,14,6,' + (.05 + r() * .08) + ')'; x.beginPath(); x.ellipse(r() * S, r() * S, 6 + r() * 20, 3 + r() * 10, r() * 3, 0, 6.28); x.fill(); }
      var t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    function makeMats() {
      tex.twill = fabric('twill', 256); tex.herring = fabric('herring', 256); tex.plain = fabric('plain', 128);
      tex.stripe = weaveMap(true, 128); tex.flat = weaveMap(false, 128);
      tex.twill.repeat.set(1 / .03, 1 / .03); tex.herring.repeat.set(1 / .03, 1 / .03); tex.plain.repeat.set(1 / .012, 1 / .012);
      tex.stripe.repeat.set(1 / .03, 1 / .03); tex.flat.repeat.set(1 / .03, 1 / .03);
      var P = function (o) { var m = new T.MeshPhysicalMaterial(o); m.side = T.DoubleSide; return m; };
      tex.wood = woodTex(); tex.wood.repeat.set(1 / .2, 1 / .4);
      var wd = { color: 0x050403, map: tex.wood, bumpMap: tex.wood, bumpScale: .7, roughness: .42, clearcoat: .6, clearcoatRoughness: .26, envMapIntensity: .9 };
      mats.body = new T.MeshPhysicalMaterial(wd); patchBody(mats.body);
      mats.joint = new T.MeshPhysicalMaterial(wd); patchBody(mats.joint);
      mats.brass = new T.MeshStandardMaterial({ color: 0xb58b42, metalness: 1, roughness: .28, envMapIntensity: 1.5 });
      mats.rod = new T.MeshStandardMaterial({ color: 0x7c6a48, metalness: .95, roughness: .32, envMapIntensity: 1.3 });
      mats.groove = new T.MeshBasicMaterial({ color: 0x140a04 });
      mats.chalk = new T.MeshStandardMaterial({ color: 0xe9e0cb, roughness: 1, emissive: 0x2a2418, envMapIntensity: .3 });
      mats.sole = new T.MeshStandardMaterial({ color: 0x070606, roughness: .55, envMapIntensity: .6 });
      mats.shoes = new T.MeshPhysicalMaterial({ color: 0x0b0908, roughness: .3, metalness: .1, clearcoat: .8, clearcoatRoughness: .22, envMapIntensity: .8 });
      var shirt = { color: 0xb4b3ae, roughness: .72, sheen: .5, sheenRoughness: .45, sheenColor: new T.Color(0xcfc7b4), map: tex.flat, normalMap: tex.plain, normalScale: new T.Vector2(.55, .55), envMapIntensity: .55 };
      mats.shirt = [2, 3, 4].concat([1]).map(function () { return P(shirt); });
      mats.vest = P({ color: 0x4c1a26, roughness: .74, sheen: .8, sheenRoughness: .5, sheenColor: new T.Color(0xb86a78), map: tex.flat, normalMap: tex.herring, normalScale: new T.Vector2(.9, .9), envMapIntensity: .55 });
      var jk = { color: 0x252d48, roughness: .84, sheen: .5, sheenRoughness: .6, sheenColor: new T.Color(0x56628a), map: tex.stripe, normalMap: tex.twill, normalScale: new T.Vector2(1, 1), envMapIntensity: .6 };
      mats.jacket = P(jk); mats.jSleeve = P(jk); mats.lapel = P({ color: 0x151a2c, roughness: .24, sheen: 1, sheenRoughness: .3, sheenColor: new T.Color(0x7380b0), clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: 1.2 }); mats.pocket = P(jk); mats.trousers = P(Object.assign({}, jk, { color: 0x20283f }));
      mats.tie = P({ color: 0x0b0b0f, roughness: .26, sheen: 1, sheenRoughness: .25, sheenColor: new T.Color(0x666a80), clearcoat: .3, envMapIntensity: 1.1 });
      mats.square = P({ color: 0xe8dfca, roughness: .6, sheen: .8, envMapIntensity: .5 });
      mats.pearl = P({ color: 0xe8e0cd, roughness: .22, metalness: .1, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.2 });
      mats.gold = P({ color: 0xc89a46, roughness: .26, metalness: 1, envMapIntensity: 1.6 });
      mats.horn = P({ color: 0x1b1511, roughness: .28, metalness: .05, clearcoat: 1, clearcoatRoughness: .15, envMapIntensity: 1.1 });
      [mats.shirt[0], mats.shirt[1], mats.shirt[2], mats.shirt[3], mats.vest, mats.jacket, mats.jSleeve, mats.lapel, mats.pocket, mats.trousers, mats.tie, mats.square, mats.pearl, mats.gold, mats.horn].forEach(function (m) { m.userData.cloth = 1; });
    }

    /* ================================================================= */
    /* ---------- частицы ---------- */
    var PARTS = [
      { id: 0, n: 1300, w: [0, 0] },
      { id: 1, n: 380, w: [.3, .82] }, { id: 2, n: 230, w: [.4, .9] }, { id: 3, n: 110, w: [.66, .96] }, { id: 4, n: 100, w: [.76, 1.0] },
      { id: 5, n: 480, w: [1.2, 1.76] }, { id: 6, n: 60, w: [1.6, 1.96] },
      { id: 7, n: 560, w: [2.12, 2.7] }, { id: 8, n: 300, w: [2.22, 2.78] }, { id: 9, n: 260, w: [2.46, 2.94] }, { id: 10, n: 100, w: [2.66, 2.97] }, { id: 11, n: 50, w: [2.8, 3.0] },
      { id: 12, n: 600, w: [3.05, 3.62] }, { id: 13, n: 160, w: [3.34, 3.8] }
    ];
    var SEAMW = { shirt: [.85, 1.2], vest: [1.8, 2.15], jacket: [2.85, 3.25], trousers: [3.62, 3.95] };
    var points, pointsMat, pointsGeo;
    function sampleParts(geoms, n, r, out) {
      var tris = [], tot = 0;
      geoms.forEach(function (g) {
        var P = g.attributes.position, ix = g.index, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
        for (var i = 0; i < ix.count; i += 3) {
          a.fromBufferAttribute(P, ix.getX(i)); b.fromBufferAttribute(P, ix.getX(i + 1)); c.fromBufferAttribute(P, ix.getX(i + 2));
          var ar = b.clone().sub(a).cross(c.clone().sub(a)).length() * .5; tot += ar; tris.push([g, i, ar]);
        }
      });
      var cum = [], acc = 0; tris.forEach(function (t) { acc += t[2]; cum.push(acc); });
      for (var k = 0; k < n; k++) {
        var x = r() * acc, lo = 0, hi = cum.length - 1;
        while (lo < hi) { var m = (lo + hi) >> 1; if (cum[m] < x) lo = m + 1; else hi = m; }
        var t = tris[lo], g = t[0], P2 = g.attributes.position, ix2 = g.index, i0 = t[1];
        var u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
        var A = new T.Vector3().fromBufferAttribute(P2, ix2.getX(i0)), B = new T.Vector3().fromBufferAttribute(P2, ix2.getX(i0 + 1)), C = new T.Vector3().fromBufferAttribute(P2, ix2.getX(i0 + 2));
        var N = B.clone().sub(A).cross(C.clone().sub(A)).normalize();
        var p = A.clone().add(B.clone().sub(A).multiplyScalar(u)).add(C.clone().sub(A).multiplyScalar(v));
        out.push({ p: p, n: N, key: (g.attributes.aKey ? (g.attributes.aKey.getX(ix2.getX(i0)) + g.attributes.aKey.getX(ix2.getX(i0 + 1)) + g.attributes.aKey.getX(ix2.getX(i0 + 2))) / 3 : .5) });
      }
    }
    function buildParticles(partGeoms) {
      var r = rng(99), list = [], total = 0, i;
      PARTS.forEach(function (d) { d.cnt = Math.round(d.n * Q.pc); total += d.cnt; });
      var dust = Math.round(600 * Q.pc); total += dust;
      var pos = new Float32Array(total * 3), st = new Float32Array(total * 3), sd = new Float32Array(total * 4), pt = new Float32Array(total), k = 0;
      PARTS.forEach(function (d) {
        var out = []; sampleParts(partGeoms[d.id], d.cnt, r, out);
        out.forEach(function (o) {
          var off = d.id === 0 ? .004 + r() * .01 : .002 + r() * .006;
          pos[k * 3] = o.p.x + o.n.x * off; pos[k * 3 + 1] = o.p.y + o.n.y * off; pos[k * 3 + 2] = o.p.z + o.n.z * off;
          var ang = r() * 6.283, rad = .45 + r() * 1.2;
          st[k * 3] = pos[k * 3] + Math.cos(ang) * rad * 1.1; st[k * 3 + 1] = pos[k * 3 + 1] + .25 + r() * 1.4; st[k * 3 + 2] = pos[k * 3 + 2] + Math.sin(ang) * rad * .8 + .2;
          sd[k * 4] = clamp(o.key * .75 + r() * .25, 0, 1); sd[k * 4 + 1] = r(); sd[k * 4 + 2] = r(); sd[k * 4 + 3] = .6 + r() * .9; pt[k] = d.id; k++;
        });
      });
      for (i = 0; i < dust; i++) {
        pos[k * 3] = (r() - .5) * 4.5; pos[k * 3 + 1] = r() * 3.4; pos[k * 3 + 2] = (r() - .5) * 3.2 - .3;
        st[k * 3] = pos[k * 3]; st[k * 3 + 1] = pos[k * 3 + 1]; st[k * 3 + 2] = pos[k * 3 + 2];
        sd[k * 4] = r(); sd[k * 4 + 1] = r(); sd[k * 4 + 2] = r(); sd[k * 4 + 3] = .35 + r() * .8; pt[k] = 15; k++;
      }
      pointsGeo = new T.BufferGeometry();
      pointsGeo.setAttribute('position', new T.BufferAttribute(pos, 3)); pointsGeo.setAttribute('aStart', new T.BufferAttribute(st, 3));
      pointsGeo.setAttribute('aSeed', new T.BufferAttribute(sd, 4)); pointsGeo.setAttribute('aPart', new T.BufferAttribute(pt, 1));
      pointsGeo.boundingSphere = new T.Sphere(new T.Vector3(0, 1.2, 0), 8);
      var asmArr = new Float32Array(16);
      pointsMat = new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { uAsm: { value: asmArr }, uTime: U.time, uPx: { value: 500 }, uBody: { value: 1 }, uResid: { value: .22 }, uPtr: { value: new T.Vector3() }, uPA: { value: 0 }, uPR: { value: .5 } },
        vertexShader: [
          'attribute vec3 aStart; attribute vec4 aSeed; attribute float aPart; uniform float uAsm[16]; uniform float uTime,uPx,uBody,uResid,uPA,uPR; uniform vec3 uPtr;',
          'varying float vA; varying float vH;',
          'void main(){',
          ' float a=0.; for(int i=0;i<16;i++){ if(abs(aPart-float(i))<.5) a=uAsm[i]; }',
          ' vec3 p; float al; float sz=aSeed.w;',
          ' if(aPart>14.5){ // пыль в луче',
          '  p=position; p.y=mod(p.y+uTime*.035*(.4+aSeed.y)+sin(uTime*.2+aSeed.x*30.)*.05,3.4); p.x+=sin(uTime*.15+aSeed.z*20.)*.12; p.z+=cos(uTime*.13+aSeed.x*20.)*.1;',
          '  float inb=exp(-pow(length(p.xz)*.55,2.)); al=(.12+.5*inb)*(.5+.5*sin(uTime*1.3+aSeed.y*60.)); vH=.2;',
          ' } else {',
          '  float d=aSeed.x*.42; float tt=clamp((a-d)/.55,0.,1.); float e=tt*tt*(3.-2.*tt);',
          '  p=mix(aStart,position,e); float fl=sin(e*3.14159);',
          '  p+=fl*vec3(sin(uTime*.9+aSeed.y*6.28),cos(uTime*.7+aSeed.z*6.28)*.6,cos(uTime*.8+aSeed.y*6.28))*.10;',
          '  float landed=smoothstep(.78,1.,tt); float tw=.5+.5*sin(uTime*2.2+aSeed.y*70.);',
          '  p+=landed*vec3(sin(uTime*1.1+aSeed.x*50.),sin(uTime*.9+aSeed.y*50.),sin(uTime*1.3+aSeed.z*50.))*.0035;',
          '  float res=(aPart<.5?uBody:uResid)*(.35+.65*tw);',
          '  al=step(.0005,a)*(fl*1.0+landed*res*(a>0.?1.:0.)); if(aPart<.5) al=uBody*(.55+.45*tw)*(.3+.7*e)+fl*.6; vH=fl;',
          '  sz*=1.+fl*1.4;',
          ' }',
          ' vec3 dd=uPtr-p; float dl=length(dd); float pi_=uPA*(1.-smoothstep(0.,uPR,dl));',
          ' p+=dd*pi_*(aPart>14.5?.5:.2)+cross(normalize(dd+vec3(1e-4)),vec3(0.,1.,0.))*pi_*uPR*.18*sin(uTime*3.+aSeed.x*20.); al+=pi_*.9*(aPart>14.5?1.:step(.0005,a)); vH=max(vH,pi_);',
          ' vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;',
          ' gl_PointSize=clamp(sz*.011*uPx/max(-mv.z,.1),1.,26.); vA=al;',
          '}'
        ].join('\n'),
        fragmentShader: [
          'varying float vA; varying float vH;',
          'void main(){ vec2 c=gl_PointCoord-.5; float d=length(c)*2.; float a=exp(-d*d*3.4)*vA; if(a<.01) discard;',
          ' vec3 col=mix(' + GOLD + ',vec3(1.,.93,.75),vH*.8+.15*exp(-d*d*10.)); gl_FragColor=vec4(col*a*1.6,a); }'
        ].join('\n')
      });
      points = new T.Points(pointsGeo, pointsMat); points.frustumCulled = false; points.renderOrder = 6;
      group.add(points);
    }

    /* ---------- окружение: пол, фон, луч, дым ---------- */
    function buildEnv() {
      /* фон: сфера с градиентом и тёплым свечением позади фигуры */
      var bg = new T.Mesh(new T.SphereGeometry(30, 32, 16), new T.ShaderMaterial({
        side: T.BackSide, depthWrite: false, uniforms: { uTime: U.time },
        vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }'
      }));
      bg.material.fragmentShader = NOISE3 + [
        'varying vec3 vP; uniform float uTime;',
        'void main(){ vec3 d=normalize(vP); float y=d.y;',
        ' vec3 base=mix(vec3(.016,.013,.010),vec3(.004,.004,.003),smoothstep(-.15,.7,y));',
        ' float g=pow(max(dot(d,normalize(vec3(.0,.18,-1.))),0.),5.); float g2=pow(max(dot(d,normalize(vec3(.0,.55,-1.))),0.),14.);',
        ' float n=vn3(d*6.+vec3(0.,uTime*.02,0.));',
        ' vec3 col=base+vec3(.085,.062,.032)*g*(.75+.5*n)+vec3(.12,.085,.04)*g2*.5;',
        ' gl_FragColor=vec4(col,1.); }'
      ].join('\n');
      bg.renderOrder = -10; scene.add(bg);
      var fc = D.createElement('canvas'); fc.width = fc.height = 256; var fx = fc.getContext('2d'), gr = fx.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#bbb'); gr.addColorStop(.7, '#222'); gr.addColorStop(1, '#000'); fx.fillStyle = '#000'; fx.fillRect(0, 0, 256, 256); fx.fillStyle = gr; fx.fillRect(0, 0, 256, 256);
      var fm = new T.MeshStandardMaterial({ color: 0x1a1612, roughness: .46, metalness: .2, alphaMap: new T.CanvasTexture(fc), transparent: true, envMapIntensity: .5 });
      var floor = new T.Mesh(new T.CircleGeometry(7, 64), fm); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
      /* луч */
      var cone = new T.Mesh(new T.CylinderGeometry(.08, 1.55, 4.9, 56, 1, true), new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uTime: U.time },
        vertexShader: 'varying vec3 vN; varying vec3 vW; varying vec3 vL; void main(){ vL=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vW=mv.xyz; gl_Position=projectionMatrix*mv; }',
        fragmentShader: NOISE3 + [
          'varying vec3 vN; varying vec3 vW; varying vec3 vL; uniform float uTime;',
          'void main(){ float f=abs(dot(normalize(vN),normalize(-vW))); float h=(vL.y+2.45)/4.9; float ang=atan(vL.x,vL.z);',
          ' float st=vn3(vec3(ang*3.2,vL.y*.35-uTime*.04,uTime*.03)); float st2=vn3(vec3(ang*9.,vL.y*.6,uTime*.05));',
          ' float a=pow(f,1.7)*(.35+.65*h)*(.45+.55*st)*(.7+.5*st2)*.22; gl_FragColor=vec4(vec3(1.,.76,.42)*a,a); }'
        ].join('\n')
      }));
      cone.position.set(.2, 2.55, .5); cone.renderOrder = 4; scene.add(cone); G.cone = cone;
      /* дым: шейдерные карточки */
      var smk = [], sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: U.time, uSeed: { value: 0 }, uAl: { value: .1 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }' });
      sm.fragmentShader = NOISE3 + [
        'varying vec2 vUv; uniform float uTime,uSeed,uAl;',
        'float fb(vec3 p){return .55*vn3(p)+.3*vn3(p*2.1+3.)+.15*vn3(p*4.3+7.);}',
        'void main(){ vec2 p=(vUv-.5)*2.; float r=length(p); float m=1.-smoothstep(.1,1.,r);',
        ' vec3 q=vec3(p*1.5+uSeed*11.,uTime*.05); float n=fb(q+fb(q*.7+vec3(0.,0.,uTime*.03))*1.4);',
        ' float a=m*smoothstep(.25,.85,n)*uAl; gl_FragColor=vec4(vec3(.95,.74,.45)*a,a); }'
      ].join('\n');
      G.smoke = [];
      var defs = [[-1.2, .45, -.5, 2.6, .10], [1.3, .35, -.8, 2.8, .09], [.1, .22, .8, 2.2, .07], [-.4, .55, 1.0, 1.8, .05], [.8, .7, -1.8, 3.4, .1], [-1.9, 1.0, -1.6, 3.0, .08], [.3, 1.6, -2.2, 3.6, .07], [1.6, .3, .6, 1.8, .06], [-.9, .25, .5, 1.6, .06]];
      defs.forEach(function (d, i) {
        var m = sm.clone(); m.uniforms = { uTime: U.time, uSeed: { value: i * .73 + .2 }, uAl: { value: d[4] * 1.6 } };
        var q = new T.Mesh(new T.PlaneGeometry(d[3], d[3]), m); q.position.set(d[0], d[1], d[2]); q.renderOrder = 3; q.userData.base = d; scene.add(q); G.smoke.push(q);
      });
    }


    /* ---------- выкройки: плоские лекала летят и ложатся на форму ---------- */
    var panelMesh = null;
    function buildPanels(partGeoms) {
      var r = rng(5), PN = { 1: 10, 2: 8, 3: 4, 4: 4, 5: 12, 7: 14, 8: 8, 9: 8, 10: 3, 12: 14, 13: 3 }, list = [];
      Object.keys(PN).forEach(function (id) { var n = Math.round(PN[id] * Math.min(1, Q.pc * 1.3)), out = []; if (partGeoms[id]) sampleParts(partGeoms[id], n, r, out); out.forEach(function (o) { list.push({ id: +id, o: o }); }); });
      var N = list.length; if (!N) return;
      var geo = new T.InstancedBufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
      var aT = new Float32Array(N * 3), aN = new Float32Array(N * 3), aS = new Float32Array(N * 3), aD = new Float32Array(N * 4), aP = new Float32Array(N);
      list.forEach(function (it, i) {
        var o = it.o, ang = r() * 6.283, rad = .6 + r() * 1.3;
        aT.set([o.p.x, o.p.y, o.p.z], i * 3); aN.set([o.n.x, o.n.y, o.n.z], i * 3);
        aS.set([o.p.x + Math.cos(ang) * rad * 1.2, o.p.y + .3 + r() * 1.3, o.p.z + Math.sin(ang) * rad * .9 + .3], i * 3);
        aD.set([clamp(o.key * .8 + r() * .2, 0, 1), .07 + r() * .07, r(), r()], i * 4); aP[i] = it.id;
      });
      geo.setAttribute('aTarget', new T.InstancedBufferAttribute(aT, 3)); geo.setAttribute('aNormal', new T.InstancedBufferAttribute(aN, 3)); geo.setAttribute('aStart', new T.InstancedBufferAttribute(aS, 3));
      geo.setAttribute('aSeed', new T.InstancedBufferAttribute(aD, 4)); geo.setAttribute('aPart', new T.InstancedBufferAttribute(aP, 1)); geo.instanceCount = N;
      var mat = new T.ShaderMaterial({
        transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uAsm: pointsMat.uniforms.uAsm, uTime: U.time },
        vertexShader: [
          'attribute vec3 aStart,aTarget,aNormal; attribute vec4 aSeed; attribute float aPart; uniform float uAsm[16]; uniform float uTime; varying vec2 vUv; varying float vA; varying float vK;',
          'mat3 rot(vec3 ax,float a){ ax=normalize(ax); float c=cos(a),s=sin(a),t=1.-c; return mat3(t*ax.x*ax.x+c,t*ax.x*ax.y+s*ax.z,t*ax.x*ax.z-s*ax.y, t*ax.x*ax.y-s*ax.z,t*ax.y*ax.y+c,t*ax.y*ax.z+s*ax.x, t*ax.x*ax.z+s*ax.y,t*ax.y*ax.z-s*ax.x,t*ax.z*ax.z+c); }',
          'void main(){ float a=0.; for(int i=0;i<16;i++){ if(abs(aPart-float(i))<.5) a=uAsm[i]; }',
          ' float d=aSeed.x*.38; float tt=clamp((a-d)/.52,0.,1.); float e=tt*tt*(3.-2.*tt);',
          ' vec3 n=normalize(aNormal); vec3 up=abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.); vec3 t=normalize(cross(up,n)); vec3 b=cross(n,t);',
          ' vec3 loc=(t*position.x*aSeed.y*(1.+.5*aSeed.z)+b*position.y*aSeed.y*(1.3-.4*aSeed.z));',
          ' float ang=(1.-e)*(5.+aSeed.w*7.)+uTime*.8*(1.-e); loc=rot(vec3(aSeed.w-.5,.3+aSeed.z,.7-aSeed.w),ang)*loc;',
          ' vec3 c=mix(aStart,aTarget+n*.007,e)+sin(e*3.1416)*vec3(sin(uTime+aSeed.w*9.),cos(uTime*.8+aSeed.z*9.),sin(uTime*.7+aSeed.x*9.))*.07;',
          ' gl_Position=projectionMatrix*modelViewMatrix*vec4(c+loc,1.); vUv=position.xy+.5; vK=aSeed.z;',
          ' vA=smoothstep(0.,.05,a)*(1.-smoothstep(.62,.9,a))*step(.0001,a); }'
        ].join('\n'),
        fragmentShader: [
          'varying vec2 vUv; varying float vA; varying float vK;',
          'void main(){ vec2 p=vUv-.5; float d=max(max(abs(p.x),abs(p.y))-.4,(abs(p.x)+abs(p.y))-.62+.25*vK); float al=1.-smoothstep(-.012,.012,d); if(al*vA<.01) discard;',
          ' float ol=smoothstep(-.06,-.02,d); float dash=step(.5,fract((p.x+p.y*1.3)*22.)); float inner=(1.-smoothstep(.0,.012,abs(d+.09)))*dash;',
          ' float gl=(1.-smoothstep(.0,.008,abs(p.x)))*step(abs(p.y),.26); float tick=(1.-smoothstep(.0,.012,abs(p.y-.3)))*step(abs(p.x),.05);',
          ' vec3 paper=vec3(.64,.57,.45)*.42*(.85+.3*fract(sin(dot(floor(vUv*40.),vec2(12.9,78.2)))*43758.5));',
          ' vec3 gold=vec3(1.,.66,.26); vec3 col=paper+gold*(ol*1.5+inner*1.2+gl*.8+tick*.8); gl_FragColor=vec4(col,al*vA*.86); }'
        ].join('\n')
      });
      panelMesh = new T.Mesh(geo, mat); panelMesh.frustumCulled = false; panelMesh.renderOrder = 6; group.add(panelMesh);
    }
    /* ---------- реквизит главы 5: игла с нитью, ножницы, мел ---------- */
    function buildProps() {
      var pr = new T.Group(); G.props = pr; group.add(pr);
      var steel = new T.MeshStandardMaterial({ color: 0xcfd2d8, metalness: 1, roughness: .22, envMapIntensity: 1.8 }), enamel = new T.MeshPhysicalMaterial({ color: 0x0b0b0e, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
      var thr = new T.MeshStandardMaterial({ color: 0xd9a24c, emissive: 0x6a3c10, roughness: .5, metalness: .3 });
      var B = new T.Vector3(.03, 1.19, .121), dir = new T.Vector3(.35, .38, .86).normalize(), A = B.clone().addScaledVector(dir, .12);
      var needle = new T.Mesh(new T.CylinderGeometry(.0009, .0004, .12, 6), steel); needle.position.copy(B).addScaledVector(dir, .06); needle.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().negate()); pr.add(needle);
      var eye = new T.Mesh(new T.TorusGeometry(.0013, .0004, 6, 12), steel); eye.position.copy(A).addScaledVector(dir, -.007); eye.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0).cross(dir).normalize()); pr.add(eye);
      var th = new T.TubeGeometry(new T.CatmullRomCurve3([A.clone().addScaledVector(dir, -.007), new T.Vector3(.085, 1.215, .2), new T.Vector3(.09, 1.17, .172), new T.Vector3(.05, 1.15, .14), new T.Vector3(.012, 1.146, .1265)], false, 'catmullrom', .5), 40, .0007, 5, false);
      pr.add(new T.Mesh(th, thr));
      /* ножницы: две лопасти + кольца */
      var sc = new T.Group(); sc.position.set(-.115, 1.07, .31); sc.rotation.set(.5, .3, -.8); pr.add(sc); G.scissors = sc;
      [1, -1].forEach(function (sd) {
        var g = new T.BoxGeometry(.011, .13, .0024, 1, 6, 1), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var yy = p.getY(i); p.setX(i, p.getX(i) * (1 - .8 * Math.max(0, yy) / .065) + sd * (-.0035)); p.setY(i, yy + .065); } g.computeVertexNormals();
        var bl = new T.Mesh(g, steel); bl.rotation.z = sd * .09; sc.add(bl);
        var ring = new T.Mesh(new T.TorusGeometry(.018, .0042, 10, 28), enamel); ring.scale.set(.8, 1.1, 1); ring.position.set(sd * .016, -.026, 0); ring.rotation.z = sd * .2; sc.add(ring);
        var arm = new T.Mesh(new T.CylinderGeometry(.0042, .0042, .036, 8), enamel); arm.position.set(sd * .006, -.004, 0); arm.rotation.z = sd * .26; sc.add(arm);
      });
      var scr = new T.Mesh(new T.CylinderGeometry(.0055, .0055, .004, 14), new T.MeshStandardMaterial({ color: 0xb58b42, metalness: 1, roughness: .3 })); scr.rotation.x = Math.PI / 2; sc.add(scr);
      /* мел */
      var chalk = new T.Mesh(new T.BoxGeometry(.045, .011, .011), new T.MeshStandardMaterial({ color: 0xece5d2, roughness: 1 })); chalk.position.set(-.05, 1.0, .3); chalk.rotation.set(.3, .6, .4); pr.add(chalk); G.chalkPiece = chalk;
      pr.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
      pr.visible = false;
    }
    function buildDecal() {
      var cv = D.createElement('canvas'); cv.width = cv.height = 128; var x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#777'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      var m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .75, alphaMap: new T.CanvasTexture(cv), depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(0, .004, -.02); m.scale.set(.5, .6, 1); m.renderOrder = 1; scene.add(m);
      var m2 = m.clone(); m2.position.set(0, .004, -.265); m2.scale.set(.5, .5, 1); scene.add(m2);
    }

    function buildEnvMap() {
      var es = new T.Scene(); es.background = new T.Color(0x070605);
      var box = function (w, h, x, y, z, col, k) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
      box(7, 7, 0, 8, 2, 0xffe2b0, 1.3); box(1.4, 7, -7, 3, -3, 0xa8c0e8, .9); box(1.4, 7, 7, 3, -2, 0xffc070, 1.2); box(12, 12, 0, -5, 0, 0x6a5a48, .08); box(5, 3, 0, 2, 8, 0xffd9a0, .4);
      var pm = new T.PMREMGenerator(renderer); var rt = pm.fromScene(es, .03); scene.environment = rt.texture; pm.dispose();
    }

    /* ---------- сборка сцены ---------- */
    function build() {
      scene = new T.Scene(); scene.background = new T.Color(0x070605);
      camera = new T.PerspectiveCamera(30, 1, .05, 80);
      group = new T.Group(); scene.add(group);
      buildEnvMap(); makeMats();
      buildFigure(); buildShirt(); buildVest(); buildJacket(); buildTrousers(); buildTie();
      /* меши */
      var partGeoms = {}, mk = function (id, geom, mat, cast) {
        (partGeoms[id] = partGeoms[id] || []).push(geom);
        var m = new T.Mesh(geom, mat); m.castShadow = cast !== false; m.receiveShadow = true; m.userData.part = id; group.add(m); return m;
      };
      var sh = mats.shirt, apply = function (mat, id) { if (mat.userData.cloth && !mat.userData.patched) { mat.userData.patched = 1; patchCloth(mat, PU[id]); } return mat; };
      /* тело: часть 0 (контур) */
      G.body.forEach(function (g) { mk(0, g, mats.body); });
      mk(0, merge(G.joints), mats.joint); mk(0, merge(G.screws), mats.brass); mk(0, merge(G.grooves), mats.groove); mk(0, merge(G.chalk), mats.chalk, false);
      var rodM = merge(G.rod); G.rodMesh = new T.Mesh(rodM, mats.rod); G.rodMesh.castShadow = true; G.rodMesh.receiveShadow = true; group.add(G.rodMesh);
      var shoes = new T.Mesh(G.shoes, mats.shoes); shoes.castShadow = true; shoes.receiveShadow = true; group.add(shoes); G.shoesMesh = shoes;
      var soles = new T.Mesh(G.soles, mats.sole); soles.castShadow = true; soles.receiveShadow = true; group.add(soles);
      var add = function (id, list, mat) { var geom = merge(list); apply(mat, id); var m = mk(id, geom, mat); (partGeoms[id] = partGeoms[id] || []); return m; };
      /* каждая деталь = отдельная часть со своим прогрессом */
      var cm = function (id, list, mat) { var g = merge(list); apply(mat, id); var m = new T.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.userData.part = id; group.add(m); (partGeoms[id] = partGeoms[id] || []).push(g); return m; };
      /* у одной ткани разные части делят материал → нужен отдельный экземпляр на часть, чтобы свой uAsm */
      var inst = function (src, id) { var m = src.clone(); m.userData = { cloth: 1 }; m.side = T.DoubleSide; patchCloth(m, PU[id]); m.userData.patched = 1; return m; };
      var M = {};
      M.shirtTorso = inst(mats.shirt[0], 1); M.shirtSleeves = inst(mats.shirt[0], 2); M.shirtCollar = inst(mats.shirt[0], 3); M.shirtDetails = inst(mats.shirt[0], 4);
      M.vest = inst(mats.vest, 5); M.vestBtn = inst(mats.gold, 6);
      M.jacket = inst(mats.jacket, 7); M.jSleeve = inst(mats.jSleeve, 8); M.lapel = inst(mats.lapel, 9); M.pocket = inst(mats.pocket, 10); M.jBtn = inst(mats.horn, 11);
      M.trousers = inst(mats.trousers, 12); M.tie = inst(mats.tie, 13);
      M.shirtBtn = inst(mats.pearl, 4); M.square = inst(mats.square, 10); M.stripe = inst(mats.lapel, 12); M.cuffLink = inst(mats.gold, 4);
      G.meshes = []; NM = [M.shirtTorso, M.shirtSleeves, M.shirtCollar, M.shirtDetails, M.vest, M.jacket, M.jSleeve, M.lapel, M.pocket, M.trousers]; NM.forEach(function (m) { m.userData.ns = m.normalScale.x; });
      var pushM = function (m) { G.meshes.push(m); return m; };
      pushM(cm(1, G.shirtTorso, M.shirtTorso)); pushM(cm(2, G.shirtSleeves, M.shirtSleeves)); pushM(cm(3, G.shirtCollar, M.shirtCollar));
      /* детали рубашки: планка/манжеты — ткань; пуговицы — перламутр (в одной группе частиц 4) */
      var detCloth = [], detBtn = [];
      G.shirtDetails.forEach(function (g) { (g.attributes.position.count < 400 && g.__btn ? detBtn : detCloth).push(g); });
      /* пуговицы отличаем по числу вершин: lathe (18+1)*n */
      detCloth = []; detBtn = [];
      G.shirtDetails.forEach(function (g, i) { (i >= 1 && i <= 6 ? detBtn : detCloth).push(g); });
      pushM(cm(4, detCloth, M.shirtDetails)); pushM(cm(4, detBtn, M.shirtBtn));
      pushM(cm(5, G.vest, M.vest)); pushM(cm(6, G.vestButtons, M.vestBtn));
      pushM(cm(7, G.jacket, M.jacket)); pushM(cm(8, G.jacketSleeves, M.jSleeve)); pushM(cm(9, G.lapels, M.lapel));
      pushM(cm(10, G.pockets, M.pocket)); pushM(cm(10, G.pocketSq, M.square)); pushM(cm(11, G.jacketButtons, M.jBtn));
      pushM(cm(12, G.trousers, M.trousers)); pushM(cm(12, G.trouStripe, M.stripe)); pushM(cm(13, G.tie, M.tie)); pushM(cm(4, G.cuffLinks, M.cuffLink));
      /* швы */
      var seamMat = function (key) {
        return new T.ShaderMaterial({
          transparent: true, depthWrite: false, blending: T.AdditiveBlending,
          uniforms: { uDraw: SD[key], uBoost: U.seamBoost, uTime: U.time },
          vertexShader: 'attribute vec2 aT; varying vec2 vT; void main(){ vT=aT; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: [
            'varying vec2 vT; uniform float uDraw,uBoost,uTime;',
            'void main(){ if(vT.x>uDraw) discard; float head=smoothstep(uDraw-.07,uDraw,vT.x)*step(uDraw,.999);',
            ' float dash=smoothstep(.0,.2,abs(fract(vT.y*210.)-.5)*2.-.0);',
            ' float k=(.34+.4*dash)+head*2.2+uBoost*.4; vec3 c=vec3(1.,.6,.2)*k; gl_FragColor=vec4(c,1.); }'
          ].join('\n')
        });
      };
      [['shirt', G.shirtSeam, 1.], ['vest', G.vestSeam, 1.], ['jacket', G.jacketSeam, 1.], ['trousers', G.trouSeam, 1.], ['shoe', G.shoeSeam, 1.]].forEach(function (a) {
        var g = mergeSeams(a[1].map(function (pts) { return tube(pts, .0013); }));
        var m = new T.Mesh(g, seamMat(a[0])); m.renderOrder = 5; m.frustumCulled = false; group.add(m); seamMeshes.push(m);
      });
      /* окружение и свет */
      buildEnv();
      var key = new T.SpotLight(0xffd9a2, 150, 14, .30, 1, 2); key.position.set(.5, 4.3, 1.5); key.target.position.set(0, 1.0, 0);
      key.castShadow = true; key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .01; key.shadow.radius = 5; key.shadow.camera.near = 1.5; key.shadow.camera.far = 9;
      scene.add(key, key.target); G.key = key;
      var rim1 = new T.DirectionalLight(0xffc27a, 2.6); rim1.position.set(-3.2, 2.8, -3.4); scene.add(rim1);
      var rim2 = new T.DirectionalLight(0x9fb8e8, 1.8); rim2.position.set(3.4, 2.2, -3); scene.add(rim2);
      var fill = new T.DirectionalLight(0xffe6c4, .5); fill.position.set(-2.5, 1.6, 3.5); scene.add(fill);
      scene.add(new T.HemisphereLight(0x8a7a66, 0x0a0908, .25));
      buildParticles(partGeoms); buildPanels(partGeoms); buildProps(); buildDecal();
      ptrLight = new T.PointLight(0xffd7a0, 0, 0, 2); scene.add(ptrLight);
      buildHS();
      /* вывод в постпроцесс */
      buildPost();
      /* границы частей для ткани */
      return true;
    }

    /* ---------- постпроцесс: HDR-цель, размытие, виньетка/хроматика/ACES ---------- */
    function buildPost() {
      var hf = renderer.capabilities.isWebGL2 || renderer.extensions.has('EXT_color_buffer_half_float');
      var opts = { type: hf ? T.HalfFloatType : T.UnsignedByteType, format: T.RGBAFormat, depthBuffer: true, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
      rtS = new T.WebGLRenderTarget(4, 4, Object.assign({ samples: renderer.capabilities.isWebGL2 ? (mobile ? 2 : 4) : 0 }, opts));
      rtA = new T.WebGLRenderTarget(4, 4, Object.assign({}, opts, { depthBuffer: false }));
      rtB = new T.WebGLRenderTarget(4, 4, Object.assign({}, opts, { depthBuffer: false }));
      var tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
      var vs = 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
      blurMat = new T.ShaderMaterial({
        depthTest: false, depthWrite: false, uniforms: { tIn: { value: null }, uDir: { value: new T.Vector2(1, 0) } }, vertexShader: vs,
        fragmentShader: 'varying vec2 vUv; uniform sampler2D tIn; uniform vec2 uDir; void main(){ vec3 c=texture2D(tIn,vUv).rgb*.2270; vec2 o1=uDir*1.3846,o2=uDir*3.2308; c+=(texture2D(tIn,vUv+o1).rgb+texture2D(tIn,vUv-o1).rgb)*.3162+(texture2D(tIn,vUv+o2).rgb+texture2D(tIn,vUv-o2).rgb)*.0703; gl_FragColor=vec4(c,1.); }'
      });
      postMat = new T.ShaderMaterial({
        depthTest: false, depthWrite: false,
        uniforms: { tS: { value: null }, tB: { value: null }, uBloom: { value: .45 }, uWhip: { value: 0 }, uDef: { value: 0 }, uFC: { value: new T.Vector2(.5, .5) }, uAsp: { value: 1.6 }, uCA: { value: .0016 }, uExp: { value: .8 }, uTime: U.time, uFade: { value: 1 } },
        vertexShader: vs,
        fragmentShader: [
          'varying vec2 vUv; uniform sampler2D tS,tB; uniform float uBloom,uWhip,uDef,uAsp,uCA,uExp,uTime,uFade; uniform vec2 uFC;',
          'vec3 aces(vec3 x){ x*=.6; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }',
          'float hs(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
          'void main(){ vec2 uv=vUv; vec2 c=(uv-uFC)*vec2(uAsp,1.); float r=length(c);',
          ' float def=uDef*smoothstep(.12,.7,r);',
          ' vec2 ca=normalize(c+1e-5)*uCA*(.3+r*1.2)*vec2(1./uAsp,1.);',
          ' vec3 col; col.r=texture2D(tS,uv+ca).r; col.g=texture2D(tS,uv).g; col.b=texture2D(tS,uv-ca).b;',
          ' if(uWhip>.0005){ vec3 acc=col; for(int i=1;i<7;i++){ float o=(float(i)/7.-.0)*uWhip; acc+=texture2D(tS,uv+vec2(o,0.)).rgb+texture2D(tS,uv-vec2(o,0.)).rgb; } col=acc/13.; }',
          ' vec3 bl=texture2D(tB,uv).rgb;',
          ' col=mix(col,bl,clamp(def,0.,1.)*.92);',
          ' col+=max(bl-vec3(.55),0.)*uBloom+bl*.07*uBloom;',
          ' col*=uExp*mix(1.,.0,1.-uFade);',
          ' float vg=1.-smoothstep(.28,1.25,length((uv-.5)*vec2(1.1,1.0)*1.25)); col*=mix(.55,1.,vg);',
          ' col=aces(col); col=pow(col,vec3(1./2.2));',
          ' col+=(hs(uv*vec2(1731.,977.)+fract(uTime))-.5)*.012; gl_FragColor=vec4(col,1.); }'
        ].join('\n')
      });
      quad = new T.Mesh(tri, postMat); quad.frustumCulled = false; quadScene = new T.Scene(); quadScene.add(quad); quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    }

    /* ================================================================= */

    /* ---------- интерактив: точки-детали, подписи, рывок камеры ---------- */
    var HSTXT = {
      collar: { en: ['Collar', 'Hand-felled canvas: it holds its line from morning to midnight'], ru: ['Воротник', 'Ручная вымётка на каркасе: держит линию с утра до ночи'], es: ['Cuello', 'Entretela cosida a mano: mantiene la línea de la mañana a la noche'], uk: ['Комір', 'Ручне вшивання на каркасі: тримає лінію з ранку до ночі'] },
      cuff: { en: ['Cuff', 'Mother-of-pearl button on a hand-wound thread shank'], ru: ['Манжета', 'Перламутровая пуговица на ручной ножке из нити'], es: ['Puño', 'Botón de nácar sobre un pie de hilo enrollado a mano'], uk: ['Манжета', 'Перламутровий ґудзик на ручній ніжці з нитки'] },
      vestBtn: { en: ['Waistcoat button', 'Six brass buttons, each sewn on with a long thread shank'], ru: ['Пуговица жилета', 'Шесть латунных пуговиц на длинной нитяной ножке'], es: ['Botón del chaleco', 'Seis botones de latón, cosidos con pie de hilo largo'], uk: ['Ґудзик жилета', 'Шість латунних ґудзиків на довгій нитяній ніжці'] },
      lapel: { en: ['Lapel', 'Rolled by hand over horsehair canvas — never pressed flat'], ru: ['Лацкан', 'Закатан вручную на конском волосе — не проглажен в плоскость'], es: ['Solapa', 'Rodada a mano sobre entretela de crin, nunca planchada'], uk: ['Лацкан', 'Закатаний вручну на кінському волосі — не пропрасований плоско'] },
      pocket: { en: ['Breast pocket', 'Cut on the bias, so the welt sits level on the chest'], ru: ['Нагрудный карман', 'Раскрой по косой: обтачка лежит ровно на груди'], es: ['Bolsillo de pecho', 'Corte al bies para que el ribete quede nivelado'], uk: ['Нагрудна кишеня', 'Крій по косій: обшивка лежить рівно на грудях'] },
      jbtn: { en: ['Horn button', 'Four holes, a crossed gold thread, a quarter-inch of shank'], ru: ['Роговая пуговица', 'Четыре прокола, золотой крест из нити, ножка в четверть дюйма'], es: ['Botón de cuerno', 'Cuatro ojales, hilo de oro en cruz y pie de un cuarto de pulgada'], uk: ['Роговий ґудзик', 'Чотири отвори, золотий хрест із нитки, ніжка в чверть дюйма'] },
      tie: { en: ['Bow tie', 'Silk, tied by hand — no two ever fall quite the same'], ru: ['Бабочка', 'Шёлк, завязана вручную — две никогда не лягут одинаково'], es: ['Pajarita', 'Seda anudada a mano: no hay dos que caigan igual'], uk: ['Метелик', 'Шовк, зав’язаний вручну — два ніколи не лягають однаково'] },
      trou: { en: ['Trouser leg', 'Pressed crease, a quarter-inch break over the shoe'], ru: ['Брюки', 'Заутюженная стрелка и лёгкий залом на ботинке'], es: ['Pantalón', 'Raya planchada y un cuarto de pulgada de caída sobre el zapato'], uk: ['Штани', 'Випрасувана стрілка й легкий залом на черевику'] }
    };
    function buildHS() {
      var c = SW.torso, yu = function (y) { return c.uy(y); }, ji = function (y) { return tbl(jInf, y); };
      var v = new T.Vector3(), n = new T.Vector3();
      var add = function (id, part, g0, g1, sw, u, th, inf, d) {
        sw.at(u, th, inf, v); sw.normalAt(u, th, inf, n);
        HS.push({ id: id, part: part, g0: g0, g1: g1, p: v.clone(), n: n.clone(), d: d, wp: new T.Vector3(), nw: new T.Vector3(), el: null, vis: 0 });
      };
      add('collar', 3, .95, 1.6, c, yu(1.552), .5, .022, .55);
      add('cuff', 4, 1.0, 1.6, SW.armR, .955, -Math.PI * .5, .024, .5);
      add('vestBtn', 6, 1.9, 2.6, c, yu(1.215), 0, .018, .42);
      add('lapel', 9, 3.0, 4.4, c, yu(1.4), gJ(1.4) + .3, ji(1.4) + .014, .7);
      add('pocket', 10, 3.1, 4.4, c, yu(1.318), .6, ji(1.318) + .01, .6);
      HS.push({ id: 'jbtn', part: 11, g0: 3.1, g1: 4.4, p: G['jbtn1.155'].p.clone(), n: G['jbtn1.155'].n.clone(), d: .45, wp: new T.Vector3(), nw: new T.Vector3(), el: null, vis: 0 });
      add('tie', 13, 3.85, 4.4, c, yu(1.55), 0, .03, .5);
      add('trou', 12, 3.85, 4.4, SW.legR, .55, 0, .026, 1.1);
      if (!D.getElementById('sv-css')) {
        var st = D.createElement('style'); st.id = 'sv-css';
        st.textContent = '.sv-hs{position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border:0;background:none;padding:0;pointer-events:auto;cursor:pointer;opacity:0;visibility:hidden;transition:opacity .45s,visibility 0s .45s;z-index:5;-webkit-tap-highlight-color:transparent}' +
          '.sv-hs.on{opacity:1;visibility:visible;transition:opacity .45s}.sv-hs i{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#e4c681;box-shadow:0 0 12px 3px rgba(228,198,129,.75)}' +
          '.sv-hs::after{content:"";position:absolute;inset:7px;border:1px solid rgba(228,198,129,.75);border-radius:50%;animation:svp 2.2s ease-out infinite}.sv-hs:focus-visible{outline:1px solid #e4c681;border-radius:50%}' +
          '@keyframes svp{0%{transform:scale(.35);opacity:1}100%{transform:scale(1.35);opacity:0}}@media (prefers-reduced-motion:reduce){.sv-hs::after{animation:none}}' +
          '.sv-cap{position:absolute;z-index:6;left:0;top:0;width:232px;padding:11px 14px 12px;border-left:1px solid #c9a45c;background:rgba(10,9,8,.6);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#efe7d8;font:400 13px/1.45 Onest,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .45s}' +
          '.sv-cap b{display:block;font:500 10.5px/1 Onest,system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#e4c681;margin-bottom:7px}';
        D.head.appendChild(st);
      }
      var host = canvas.parentNode; hsBox = D.createElement('div'); hsBox.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:5;overflow:hidden';
      HS.forEach(function (h, i) {
        var b = D.createElement('button'); b.type = 'button'; b.className = 'sv-hs'; b.appendChild(D.createElement('i')); b.tabIndex = -1;
        b.addEventListener('click', function (e) { e.stopPropagation(); startDart(i); });
        hsBox.appendChild(b); h.el = b;
      });
      capEl = D.createElement('div'); capEl.className = 'sv-cap'; capEl.setAttribute('aria-hidden', 'true'); hsBox.appendChild(capEl);
      host.appendChild(hsBox);
    }
    function hsText(h) { var l = (W.SARTOR && W.SARTOR.lang) || 'en', t = HSTXT[h.id]; return t[l] || t.en; }
    function startDart(i) {
      var h = HS[i]; dart.id = i; dart.wT = 1; dart.t0 = FROZEN >= 0 ? 0 : S.t; dart.g0 = target.g;
      var t = hsText(h); capEl.innerHTML = ''; var b = D.createElement('b'); b.textContent = t[0]; capEl.appendChild(b); capEl.appendChild(D.createTextNode(t[1]));
      API._wake();
    }
    API.dart = function (id) { for (var i = 0; i < HS.length; i++) if (HS[i].id === id) { startDart(i); return true; } return false; };
    var _hv = null;
    function updateHS(g, bump, dw) {
      if (!hsBox) return; _hv = _hv || new T.Vector3();
      var cwd = _f.set(0, 0, -1).applyQuaternion(camera.quaternion);
      var anyOn = false;
      HS.forEach(function (h, i) {
        h.wp.copy(h.p).applyMatrix4(group.matrixWorld); h.nw.copy(h.n).transformDirection(group.matrixWorld);
        var okG = g >= h.g0 - .12 && g <= h.g1 && PU[h.part].value > .97 && bump < .25 && dart.id < 0 && !(g > 4.45 && g < 4.82);
        var facing = h.nw.dot(cwd) < .15;
        _hv.copy(h.wp).project(camera);
        var on = okG && facing && _hv.z < 1;
        h.el.classList.toggle('on', on); h.el.tabIndex = on ? 0 : -1;
        if (on || (dart.id === i)) { h.el.style.transform = 'translate3d(' + ((_hv.x * .5 + .5) * vw).toFixed(1) + 'px,' + ((-_hv.y * .5 + .5) * vh).toFixed(1) + 'px,0)'; }
        if (dart.id === i) {
          var x = (_hv.x * .5 + .5) * vw, y = (-_hv.y * .5 + .5) * vh, cw = 232, left = x + 30;
          if (left + cw > vw - 14) left = x - 30 - cw; if (left < 12) left = clamp(vw * .5 - cw * .5, 12, vw - cw - 12);
          var top = clamp(y - 28, 70, vh - 190); if (L.portrait) { top = clamp(y - 90 - 40, 70, vh * .5); left = clamp(vw * .5 - cw * .5, 12, vw - cw - 12); }
          capEl.style.transform = 'translate3d(' + left.toFixed(0) + 'px,' + top.toFixed(0) + 'px,0)'; capEl.style.opacity = clamp((dart.w - .45) * 2.2, 0, 1) * (dart.wT ? 1 : dart.w);
        }
      });
    }

    /* ---------- камера: ключевые кадры по g ---------- */
    /* g, tx, ty, tz, az, el, dist, hold — камера летит по сплайну: облёт, проезд вдоль плеча, макро, отъезд */
    var KEYS = [
      [0, 0, .93, 0, 0, .03, 4.5, 1],
      [.5, 0, 1.12, 0, .55, .14, 3.5, 0],
      [1, 0, 1.30, 0, -.20, .05, 2.75, 1],
      [1.5, 0, 1.26, 0, -.85, .03, 2.25, 0],
      [2, 0, 1.24, 0, .17, .04, 2.6, 1],
      [2.5, .06, 1.3, .02, .95, .10, 2.3, 0],
      [3, 0, 1.17, 0, -.13, .05, 3.2, 1],
      [3.5, 0, 1.0, 0, -.65, -.04, 3.9, 0],
      [4, 0, .93, 0, .22, .03, 4.6, 1],
      [4.28, 0, 1.2, 0, -.15, .06, 3.0, 0],
      [4.52, .1, 1.36, .06, .6, .08, 1.5, 0],
      [4.74, 0, 1.153, .127, -.5, .1, .4, 1],
      [4.9, .05, 1.34, .115, .55, .10, .72, 0],
      [5, .02, 1.3, .06, -.3, .06, 1.55, 1]
    ];
    (function () {
      for (var i = 0; i < KEYS.length; i++) {
        var k = KEYS[i], p = KEYS[Math.max(0, i - 1)], n = KEYS[Math.min(KEYS.length - 1, i + 1)]; k.m = [];
        for (var c = 1; c <= 6; c++) k.m.push(k[7] || p === n ? 0 : (n[c] - p[c]) / (n[0] - p[0]));
      }
    })();
    var cam = { tx: 0, ty: 1, tz: 0, az: 0, el: 0, dist: 4 }, CN = ['tx', 'ty', 'tz', 'az', 'el', 'dist'];
    function camAt(g) {
      var i = 0; while (i < KEYS.length - 2 && g > KEYS[i + 1][0]) i++;
      var a = KEYS[i], b = KEYS[i + 1], h = b[0] - a[0], t = clamp((g - a[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
      var h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
      for (var c = 0; c < 6; c++) cam[CN[c]] = h00 * a[c + 1] + h10 * h * a.m[c] + h01 * b[c + 1] + h11 * h * b.m[c];
    }

    /* ---------- размеры ---------- */
    var vw = 1, vh = 1;
    function resize() {
      var p = canvas.parentNode || canvas, w = Math.max(2, p.clientWidth || W.innerWidth), h = Math.max(2, p.clientHeight || W.innerHeight);
      vw = w; vh = h;
      var dpr = Math.min(W.devicePixelRatio || 1, 2); if (qD) dpr = Math.min(+qD[1], 2);
      if (mobile) dpr = Math.min(dpr, 1.75);
      dpr = Math.min(dpr, Q.dpr > 0 ? Q.dpr : 2); Q.cur = dpr;
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      rtS.setSize(pw, ph); rtA.setSize(Math.max(8, pw >> 2), Math.max(8, ph >> 2)); rtB.setSize(Math.max(8, pw >> 2), Math.max(8, ph >> 2));
      var asp = w / h; camera.aspect = asp; camera.fov = 30; camera.updateProjectionMatrix();
      var portrait = asp < .85;
      L.dm = portrait ? 1.36 : (asp < 1.25 ? 1.2 : 1);
      L.sx = portrait ? 0 : clamp((asp - 1.05) * .5, 0, .3);
      L.sy = portrait ? .29 : 0;
      L.portrait = portrait;
      pointsMat.uniforms.uPx.value = ph / (2 * Math.tan(camera.fov * Math.PI / 360));
      postMat.uniforms.uAsp.value = asp;
      dirty = true;
    }
    function applyShift() {
      camera.updateProjectionMatrix();
      var e = camera.projectionMatrix.elements, mac = sstep(4.35, 4.7, S.g);
      var sx = L.sx * (1 - .25 * mac), sy = L.sy * (L.portrait ? (1 - .35 * mac) : 1);
      e[8] = -sx; e[9] = -sy; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      S.fc.set(.5 + sx * .5, .5 + sy * .5); postMat.uniforms.uFC.value.copy(S.fc);
    }

    /* ---------- кадр ---------- */
    var frameN = 0, ema = 16, slow = 0, lastNow = 0, introT = 0;
    function update(dt) {
      var tm = FROZEN >= 0 ? FROZEN : S.t;
      U.time.value = tm;
      var gT = target.g;
      if (target.immediate) { S.g = gT; target.immediate = false; }
      else S.g += (gT - S.g) * (RM ? 1 : (1 - Math.exp(-dt * 6)));
      var g = S.g, i;
      var intro = (RM || DBG || FROZEN >= 0 || qp) ? 1 : clamp((S.t - S.t0) / 3.2, 0, 1);
      /* прогресс частей */
      var arr = pointsMat.uniforms.uAsm.value;
      PARTS.forEach(function (d) {
        var v = d.id === 0 ? intro : sstep(d.w[0], d.w[1], g);
        PU[d.id].value = d.id === 0 ? 1 : v; arr[d.id] = v;
      });
      arr[15] = 1;
      G.meshes.forEach(function (m) { var v = PU[m.userData.part].value; m.visible = v > .0005; m.castShadow = v > .6; });
      SD.shirt.value = sstep(SEAMW.shirt[0], SEAMW.shirt[1], g); SD.vest.value = sstep(SEAMW.vest[0], SEAMW.vest[1], g);
      SD.jacket.value = sstep(SEAMW.jacket[0], SEAMW.jacket[1], g); SD.trousers.value = sstep(SEAMW.trousers[0], SEAMW.trousers[1], g);
      U.seamBoost.value = sstep(4.3, 4.8, g) * .85;
      /* манекен: линии -> тёмный мрамор */
      var solid = sstep(.15, 1.0, g);
      var kb = mix(.014, .62, solid); mats.body.color.setRGB(kb * .86, kb * .88, kb * .9); mats.joint.color.setRGB(kb * .62, kb * .62, kb * .64);
      BU.line.value = mix(1, .07, solid) * (.25 + .75 * intro);
      BU.scan.value = .1 + (.5 + .5 * Math.sin(tm * .5)) * 1.75;
      pointsMat.uniforms.uBody.value = mix(.85, .22, sstep(.2, 1.3, g)) * intro;
      pointsMat.uniforms.uResid.value = .2;
      /* фигура: дыхание, поворот в главе 4, реакция на курсор */
      var tmp = Math.floor(g), dirn = (tmp % 2 ? -1 : 1);
      var turn = .55 * Math.sin(Math.PI * clamp(g - 3.45, 0, 1.05)) * (g < 4.5 ? 1 : 0);
      group.rotation.y = turn + (RM ? 0 : .05 * Math.sin(tm * .3) + S.par.x * .09);
      group.scale.set(1, 1 + (RM ? 0 : .0035 * Math.sin(tm * 1.5)), 1);
      group.updateMatrixWorld(true);
      /* камера: пролёт по сплайну */
      camAt(g);
      var fr = g - Math.floor(g), bump = Math.pow(Math.sin(Math.PI * fr), 4) * (g > 4.95 || g < .02 ? 0 : 1) * (1 - .75 * sstep(4.3, 4.6, g));
      var drift = RM ? 0 : 1, az = cam.az + drift * (.09 * Math.sin(tm * .11) + .03 * Math.sin(tm * .27)) + bump * .25 * dirn + S.par.x * .07;
      var el = cam.el + drift * .012 * Math.sin(tm * .17) - S.par.y * .035 + bump * .05;
      var wide = clamp(1 - Math.min(g, Math.abs(g - 4)) / .8, 0, 1), dmE = mix(L.dm, 1 + (L.dm - 1) * .62, wide);
      var dist = (cam.dist * (g > 4.3 ? mix(dmE, 1 + (L.dm - 1) * .4, sstep(4.3, 4.7, g)) : dmE)) + (1 - intro) * .9;
      var tgt = _t.set(cam.tx, cam.ty, cam.tz), pos = _p.set(cam.tx + dist * Math.sin(az) * Math.cos(el), cam.ty + dist * Math.sin(el), cam.tz + dist * Math.cos(az) * Math.cos(el));
      /* клик по детали: рывок камеры */
      if (dart.id >= 0) {
        if (dart.wT > 0 && (Math.abs(S.g - dart.g0) > .3 || tm - dart.t0 > 7 && FROZEN < 0)) dart.wT = 0;
        dart.w += (dart.wT - dart.w) * (RM ? 1 : (1 - Math.exp(-dt * 3.4)));
        if (dart.w < .004 && dart.wT === 0) { dart.id = -1; dart.w = 0; capEl.style.opacity = 0; }
      }
      var dw = 0;
      if (dart.id >= 0) {
        var hs = HS[dart.id]; dw = dart.w * dart.w * (3 - 2 * dart.w);
        var wp = hs.wp.copy(hs.p).applyMatrix4(group.matrixWorld), nw = hs.nw.copy(hs.n).transformDirection(group.matrixWorld);
        var dr = _d.copy(pos).sub(wp).normalize().multiplyScalar(.45).add(nw.multiplyScalar(.85)).add(_u.set(0, .12, 0)).normalize();
        var pd = _q.copy(wp).addScaledVector(dr, hs.d);
        tgt.lerp(wp, dw); pos.lerp(pd, dw);
      }
      if (API.cam) { pos.fromArray(API.cam.p); tgt.fromArray(API.cam.t); }
      camera.position.copy(pos); camera.lookAt(tgt);
      if (bump > .001 && !RM) camera.rotateZ(bump * .035 * dirn);
      applyShift(); camera.updateMatrixWorld(true);
      var nf = clamp(Math.pow(2.0 / pos.distanceTo(tgt) / (dw ? 1 : 1), 1.6), .1, 1.4); for (var mi = 0; mi < NM.length; mi++) NM[mi].normalScale.setScalar(NM[mi].userData.ns * nf);
      /* курсор/палец: подсветка ткани и притяжение пыли */
      var pt = S.ptr; pt.a += ((pt.on ? 1 : 0) - pt.a) * (1 - Math.exp(-dt * (pt.on ? 5 : 1.6)));
      if (!RM && pt.a > .002) {
        var ray = _r.set(pt.nx, pt.ny, .5).unproject(camera).sub(camera.position).normalize();
        var fw = _f.set(0, 0, -1).applyQuaternion(camera.quaternion), dd = tgt.distanceTo(camera.position);
        var P = _w.copy(camera.position).addScaledVector(ray, dd / Math.max(.2, ray.dot(fw)));
        ptrLight.position.copy(P).addScaledVector(_d.copy(camera.position).sub(P).normalize(), .1 + .06 * dd);
        var off = .1 + .06 * dd; ptrLight.intensity = pt.a * 2.2 * off * off * (1 + .15 * Math.sin(tm * 6));
        pointsMat.uniforms.uPtr.value.copy(group.worldToLocal(P)); pointsMat.uniforms.uPR.value = .1 + .12 * dd;
      } else ptrLight.intensity = 0;
      pointsMat.uniforms.uPA.value = RM ? 0 : pt.a;
      if (G.props) { var pv = sstep(4.2, 4.5, g); G.props.visible = pv > .001; G.props.scale.setScalar(.2 + .8 * pv); if (G.scissors && !RM) { G.scissors.rotation.y = .3 + .25 * Math.sin(tm * .4); G.scissors.rotation.x = .5 + .1 * Math.sin(tm * .33); } }
      /* дым: билборды */
      G.smoke.forEach(function (q, k) { q.quaternion.copy(camera.quaternion); var b = q.userData.base; q.position.x = b[0] + (RM ? 0 : Math.sin(tm * .07 + k) * .18); q.position.y = b[1] + (RM ? 0 : Math.sin(tm * .05 + k * 2) * .06); });
      /* постпроцесс */
      var macro = sstep(4.45, 4.72, g);
      postMat.uniforms.uWhip.value = bump * .012 * dirn * (RM ? 0 : 1);
      postMat.uniforms.uDef.value = clamp(bump * .28 + macro * .85 + (1 - intro) * .8 + dw * .55, 0, 1);
      postMat.uniforms.uCA.value = .0012 + bump * .004;
      postMat.uniforms.uFC.value.set(.5, .5).lerp(S.fc, 1 - dw);
      updateHS(g, bump, dw);
    }
    function render() {
      renderer.setRenderTarget(rtS); renderer.clear(); renderer.render(scene, camera);
      quad.material = blurMat; blurMat.uniforms.tIn.value = rtS.texture; blurMat.uniforms.uDir.value.set(1 / rtA.width * 1.2, 0);
      renderer.setRenderTarget(rtA); renderer.render(quadScene, quadCam);
      blurMat.uniforms.tIn.value = rtA.texture; blurMat.uniforms.uDir.value.set(0, 1 / rtB.height * 1.2);
      renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
      /* второй проход размытия: шире */
      blurMat.uniforms.tIn.value = rtB.texture; blurMat.uniforms.uDir.value.set(1 / rtA.width * 2.4, 0);
      renderer.setRenderTarget(rtA); renderer.render(quadScene, quadCam);
      blurMat.uniforms.tIn.value = rtA.texture; blurMat.uniforms.uDir.value.set(0, 1 / rtB.height * 2.4);
      renderer.setRenderTarget(rtB); renderer.render(quadScene, quadCam);
      quad.material = postMat; postMat.uniforms.tS.value = rtS.texture; postMat.uniforms.tB.value = rtB.texture;
      renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
    }
    function tick(now) {
      raf = 0; if (!running) return;
      var dt = lastNow ? Math.min((now - lastNow) / 1000, .1) : .016; lastNow = now;
      if (!S.t0 && !S.t) S.t0 = 0;
      if (FROZEN < 0) S.t += dt;
      S.par.lerp(S.parT, 1 - Math.exp(-dt * 4));
      if (S.ptr.on && FROZEN < 0 && performance.now() - S.ptr.last > 2600) S.ptr.on = false;
      var moving = Math.abs(target.g - S.g) > .0004 || target.immediate;
      if (!(RM && !moving && !dirty && frameN > 2)) {
        update(dt); render(); API.frames++; frameN++;
        if (frameN === 1) { try { if (W.SARTOR && W.SARTOR.noteReady) W.SARTOR.noteReady(); } catch (e) {} API.ready = true; }
        /* авто-качество */
        if (!DBG && !qD && FROZEN < 0 && frameN > 30) {
          ema += (dt * 1000 - ema) * .06;
          if (ema > 40) slow++; else if (ema < 30) slow = Math.max(0, slow - 1);
          if (slow > 45 && Q.level < 3) { Q.level++; slow = 0; ema = 20; degrade(); }
        }
        dirty = false;
      }
      if (running) raf = W.requestAnimationFrame(tick);
    }
    function degrade() {
      if (Q.level === 1) { Q.dpr = Math.min(Q.cur || 1.5, 1.25); resize(); }
      else if (Q.level === 2) { pointsGeo.setDrawRange(0, Math.floor(pointsGeo.attributes.position.count * .6)); G.key.castShadow = false; }
      else { Q.dpr = 1; resize(); }
    }
    function setRunning() {
      var want = built && inView && !D.hidden && !lost;
      if (want && !running) { running = true; lastNow = 0; raf = W.requestAnimationFrame(tick); }
      else if (!want && running) { running = false; if (raf) { W.cancelAnimationFrame(raf); raf = 0; } }
    }
    API._wake = function () { dirty = true; if (running && !raf) raf = W.requestAnimationFrame(tick); };

    /* ---------- ввод ---------- */
    var setPtr = function (cx, cy, on) {
      var r = canvas.getBoundingClientRect(); S.ptr.nx = ((cx - r.left) / r.width) * 2 - 1; S.ptr.ny = -(((cy - r.top) / r.height) * 2 - 1); S.ptr.on = on; S.ptr.last = performance.now();
      API._wake();
    };
    if (!RM) {
      W.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') { S.parT.set((e.clientX / W.innerWidth - .5) * 2, (e.clientY / W.innerHeight - .5) * 2); setPtr(e.clientX, e.clientY, true); }
      }, { passive: true });
      D.addEventListener('mouseleave', function () { S.ptr.on = false; });
      var tp = function (e) { var t = e.touches[0]; if (t) setPtr(t.clientX, t.clientY, true); };
      W.addEventListener('touchstart', tp, { passive: true }); W.addEventListener('touchmove', tp, { passive: true });
      W.addEventListener('touchend', function () { S.ptr.on = false; }, { passive: true }); W.addEventListener('touchcancel', function () { S.ptr.on = false; }, { passive: true });
      var gyro0 = null, onOri = function (e) {
        if (e.gamma == null) return; if (!gyro0) gyro0 = { b: e.beta, g: e.gamma };
        S.parT.set(clamp((e.gamma - gyro0.g) / 22, -1, 1), clamp((e.beta - gyro0.b) / 22, -1, 1));
      };
      if ('DeviceOrientationEvent' in W) {
        var DO = W.DeviceOrientationEvent;
        if (typeof DO.requestPermission === 'function') {
          var once = function () { D.removeEventListener('touchend', once); try { DO.requestPermission().then(function (r) { if (r === 'granted') W.addEventListener('deviceorientation', onOri, true); }).catch(function () {}); } catch (e) {} };
          D.addEventListener('touchend', once, { passive: true });
        } else if (mobile) W.addEventListener('deviceorientation', onOri, true);
      }
    }

    /* ---------- отладка ---------- */
    function dbgUI() {
      if (!DBG || D.getElementById('sartor-dbg')) return;
      var box = D.createElement('div'); box.id = 'sartor-dbg';
      box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:6px;z-index:99999;font:12px monospace;color:#e4c681;background:rgba(0,0,0,.6);padding:4px 8px;border-radius:6px;display:flex;gap:8px;align-items:center';
      var inp = D.createElement('input'); inp.type = 'range'; inp.min = 0; inp.max = 1; inp.step = .001; inp.value = target.p; inp.style.flex = '1';
      var lab = D.createElement('span'); lab.textContent = 'g ' + (target.p * 5).toFixed(2);
      inp.addEventListener('input', function () { var v = +inp.value; lab.textContent = 'g ' + (v * 5).toFixed(2); DBGLOCK = true; if (W.SARTOR && W.SARTOR.set) W.SARTOR.set(v); API.setProgress(v, true); });
      box.appendChild(inp); box.appendChild(lab); D.body.appendChild(box);
    }

    /* ---------- запуск ---------- */
    function boot() {
      try {
        renderer = new T.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.autoClear = false; renderer.useLegacyLights = false;
        renderer.setClearColor(0x070605, 1);
        if (!build()) return;
        built = true; resize(); dbgUI();
        API.debug = { scene: scene, camera: camera, group: group, G: G, S: S, cam: cam, renderer: renderer, parts: PARTS, mats: mats, post: postMat };
        S.g = target.immediate ? target.g : (DBG || qp ? target.g : 0);
        target.immediate = false; setRunning();
      } catch (err) { console.error(err); API.failed = true; html.classList.remove('gl'); }
    }
    function teardown() {
      running = false; if (raf) W.cancelAnimationFrame(raf); raf = 0; built = false; frameN = 0;
      try { renderer.dispose(); rtS.dispose(); rtA.dispose(); rtB.dispose(); } catch (e) {}
      parts = []; seamMeshes = []; G = {}; SW = {}; points = null;
    }
    var retries = 0;
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; setRunning(); html.classList.remove('gl'); }, false);
    canvas.addEventListener('webglcontextrestored', function () {
      if (retries++ > 2) { API.failed = true; return; }
      try { teardown(); lost = false; boot(); } catch (err) { API.failed = true; }
    }, false);
    W.addEventListener('pointerdown', function (e) { if (dart.id >= 0 && !(e.target.closest && e.target.closest('.sv-hs'))) dart.wT = 0; }, { passive: true });
    D.addEventListener('visibilitychange', setRunning);
    if ('IntersectionObserver' in W) new IntersectionObserver(function (en) { inView = en[en.length - 1].isIntersecting; setRunning(); if (inView) API._wake(); }, { threshold: 0 }).observe(canvas);
    if ('ResizeObserver' in W) new ResizeObserver(function () { if (built) { resize(); API._wake(); } }).observe(canvas.parentNode || canvas);
    else W.addEventListener('resize', function () { if (built) { resize(); API._wake(); } });
    boot();
  }
})();
