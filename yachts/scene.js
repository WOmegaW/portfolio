// SALITRE — моушн-слой: «живая вода» на фото героя и 3D-океан на закате (глава Sunset).
// three.js r170 (vendor/, importmap «three»). Вызывается из app.js: start({ hero, ocean, lang }).
// Любая ошибка → тихий откат: фото остаётся, в консоли максимум warn.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const warn = (...a) => { try { console.warn('[salitre]', ...a); } catch (e) { /* */ } };

const IMG_A = 0.8; // соотношение сторон фото героя (800×1000)
const MAX_PTS = 32;

function hasWebGL2() {
  try { const c = document.createElement('canvas'); const g = c.getContext('webgl2'); if (!g) return false; const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return true; }
  catch (e) { return false; }
}

function makeCanvas(host) {
  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
  host.appendChild(c);
  return c;
}

const VERT_QUAD = /* glsl */`
precision highp float;
in vec3 position; in vec2 uv;
out vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const NOISE = /* glsl */`
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1,0)), u.x), mix(hash12(i + vec2(0,1)), hash12(i + vec2(1,1)), u.x), u.y);
}`;

// =====================================================================
// 1. Живая вода на фото
// =====================================================================
const HERO_FRAG = /* glsl */`
precision highp float;
in vec2 vUv; out vec4 fragColor;
uniform sampler2D uImg, uRip;
uniform vec2 uRes, uRipTx;
uniform float uImgA, uTime, uZoom, uOct, uRipOn, uPx;
uniform vec4 uBob;   // яхта: угол, масштаб, dx, dy
uniform vec3 uBob2;  // тендер: угол, dx, dy
${NOISE}

vec2 coverUV(vec2 s){
  float A = uRes.x / uRes.y; vec2 u = s - 0.5;
  if (A > uImgA) u.y *= uImgA / A; else u.x *= A / uImgA;
  return u / uZoom + 0.5;
}

// хаотичная «морская» октава (острые гребни, как у настоящей ряби)
float octave(vec2 uv, float ch){
  uv += vnoise(uv);
  vec2 wv = 1.0 - abs(sin(uv)); vec2 swv = abs(cos(uv));
  wv = mix(wv, swv, wv);
  return pow(1.0 - pow(wv.x * wv.y, 0.65), ch);
}
const mat2 OCT = mat2(1.6, 1.2, -1.2, 1.6);
vec2 sea(vec2 P){ // x — полная высота, y — только крупные октавы (для блёсток покрупнее)
  vec2 uv = P * 175.0; uv.x *= 0.8;
  float t = uTime * 0.55, f = 1.0, a = 1.0, ch = 4.0, h = 0.0, hl = 0.0;
  for (int i = 0; i < 5; i++){
    if (float(i) >= uOct) break;
    h += (octave((uv + t) * f, ch) + octave((uv - t) * f, ch)) * a;
    if (i == 1) hl = h;
    uv = OCT * uv; f *= 1.9; a *= 0.24; ch = mix(ch, 1.0, 0.2);
  }
  return vec2(h, hl);
}

// силуэты яхты и тендера в координатах фото (единица = высота фото)
float hullD(vec2 p){
  float s = clamp((p.y - 0.391) / 0.075, 0.0, 1.0);
  float hw = 0.0316 * (1.0 - (1.0 - s) * (1.0 - s));
  return max(abs(p.x - 0.4015) - hw, max(0.391 - p.y, p.y - 0.6435));
}
float tenderD(vec2 p){ vec2 q = (p - vec2(0.3802, 0.6950)) / vec2(0.0098, 0.0178); return (length(q) - 1.0) * 0.0098; }
float ropeD(vec2 p){ vec2 a = vec2(0.3812, 0.642), b = vec2(0.3805, 0.679); vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - 0.0012; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

void main(){
  vec2 s = vec2(vUv.x, 1.0 - vUv.y);
  vec2 iu = coverUV(s);
  vec2 K = vec2(uImgA, 1.0);
  vec2 P = iu * K;

  // покачивание яхты и тендера (координаты выборки внутри их силуэтов)
  vec2 Cy = vec2(0.4015, 0.517);
  vec2 Py = Cy + rot(-uBob.x) * (P - Cy - uBob.zw) / uBob.y;
  vec2 Ct = vec2(0.3802, 0.69);
  vec2 Pt = Ct + rot(-uBob2.x) * (P - Ct - uBob2.yz);
  float dH = hullD(Py);
  float dT = min(tenderD(Pt), ropeD(P));
  float mY = 1.0 - smoothstep(-0.0015, 0.0035, dH);
  float mT = 1.0 - smoothstep(-0.0012, 0.0025, dT);
  float mask = max(mY, mT);
  float near = smoothstep(0.0, 0.014, min(dH, dT));  // у корпуса вода не тянет пиксели яхты

  // поле высот воды → нормаль
  float e = 0.0011;
  vec2 s0 = sea(P), sx = sea(P + vec2(e, 0.0)), sy = sea(P + vec2(0.0, e));
  float h0 = s0.x;
  vec2 slope = vec2(sx.x - s0.x, sy.x - s0.x) / e * 0.0024;
  vec2 slopeL = vec2(sx.y - s0.y, sy.y - s0.y) / e * 0.0024;

  // рябь от курсора/пальца
  float foam = 0.0; vec2 rg = vec2(0.0);
  if (uRipOn > 0.5){
    vec2 sr = vec2(s.x, 1.0 - s.y); // буфер ряби хранится в GL-ориентации (y вверх)
    float rl = texture(uRip, sr - vec2(uRipTx.x, 0.0)).r, rr = texture(uRip, sr + vec2(uRipTx.x, 0.0)).r;
    float ru = texture(uRip, sr + vec2(0.0, uRipTx.y)).r, rd = texture(uRip, sr - vec2(0.0, uRipTx.y)).r;
    rg = vec2(rr - rl, rd - ru) * 2.6;
    slope += rg; slopeL += rg * 0.45;
    foam = texture(uRip, sr).g;
  }

  // преломление: сдвиг фото на несколько пикселей только по воде
  vec2 disp = slope * 0.0105 * near;
  vec2 Pw = P + disp;
  vec2 Ps = mT > mY ? Pt : Py;
  vec2 Pf = mix(Pw, Ps, mask);
  vec3 col = texture(uImg, Pf / K).rgb;

  float water = 1.0 - mask;
  // крупная медленная зыбь — едва заметная игра света (каустика)
  float sw = vnoise(P * 7.0 + vec2(uTime * 0.035, -uTime * 0.02)) * 0.6 + vnoise(P * 15.0 - vec2(uTime * 0.05, uTime * 0.03)) * 0.4;
  float hl = (h0 - 0.9) * 0.06;
  col *= mix(1.0, 0.95 + 0.1 * sw + hl, water);
  // медленный дрейф оттенка
  float drift = sin(uTime * 0.045) * 0.5 + 0.5;
  col = mix(col, col * vec3(0.96, 1.01, 1.04), drift * 0.55 * water);

  // рябь от курсора видна как светотень (склоны к солнцу светлее) + отблеск неба
  float rs = dot(rg, normalize(vec2(0.55, -0.83)));
  col *= 1.0 + clamp(rs * 0.2, -0.16, 0.2) * water;
  col += vec3(0.55, 0.72, 0.78) * min(length(rg), 1.0) * 0.03 * water;

  // солнечные блёстки: отражение солнца, «горячая точка» справа сверху (как на фото)
  vec3 N = normalize(vec3(-slopeL * 1.15, 1.0));
  vec3 V = normalize(vec3(vec2(0.40, 0.50) - P, 1.05));
  vec3 L = normalize(vec3(vec2(0.70, 0.20) - vec2(0.40, 0.50), 1.05));
  vec3 Hv = normalize(L + V);
  float nh = max(dot(N, Hv), 0.0);
  float tw = 0.6 + 0.8 * vnoise(P * 700.0 + uTime * 2.3);
  vec2 dh = P - vec2(0.74, 0.16);
  float hot = 0.04 + 0.96 * exp(-dot(dh, dh) / 0.07);
  float lum = dot(texture(uImg, iu).rgb, vec3(0.3, 0.55, 0.15));
  float gate = water * near * smoothstep(0.1, 0.3, lum);
  float spec = (pow(nh, 900.0) * 0.22 * tw + pow(nh, 120.0) * 0.04) * hot * gate;
  // искры: короткие вспышки на гребнях (экранная сетка ~10 px), гуще в солнечной зоне
  float cpx = 10.0 * uPx;
  vec2 gc = gl_FragCoord.xy / cpx; vec2 ci = floor(gc); vec2 cf = fract(gc);
  float r1 = hash12(ci), r2 = hash12(ci + 17.31), r3 = hash12(ci + 41.77);
  vec2 cp = 0.28 + 0.44 * vec2(r1, r2);
  vec2 dd = (cf - cp) * cpx / uPx;
  float d2 = dot(dd, dd);
  float pulse = pow(max(sin(uTime * (1.1 + 2.4 * r3) + r1 * 61.0), 0.0), 18.0);
  float crest = smoothstep(0.35, 0.95, nh * 0.5 + (h0 - 0.8) * 0.6);
  float dens = step(1.0 - (0.08 + 0.55 * hot), r2 * 0.5 + r3 * 0.5);
  float patchy = smoothstep(0.3, 0.75, vnoise(P * 22.0 + vec2(uTime * 0.12, -uTime * 0.07)));
  float spark = (exp(-d2 / 0.9) + 0.22 * exp(-d2 / 7.0)) * pulse * crest * dens * (0.5 + r1) * hot * (0.25 + 0.75 * patchy);
  spec += spark * 1.6 * gate;
  col += vec3(1.0, 0.95, 0.85) * spec;

  // мягкая пена у борта: лёгкое «плескание», сильнее у носа
  float band = (1.0 - smoothstep(0.0, 0.0075, dH)) * step(0.0, dH);
  float fn = vnoise(P * 380.0 + vec2(uTime * 0.5, -uTime * 0.9)) * vnoise(P * 160.0 - vec2(0.0, uTime * 0.35));
  float bow = 0.55 + 0.45 * (1.0 - smoothstep(0.40, 0.47, Py.y));
  float lap = 0.6 + 0.4 * sin(uTime * 1.3 + Py.y * 60.0);
  float fa = band * smoothstep(0.12, 0.5, fn) * bow * lap * 0.5;
  // пена следа от курсора
  float wf = smoothstep(0.08, 0.9, foam) * (0.45 + 0.55 * vnoise(P * 420.0 + uTime * 1.5));
  fa = max(fa, wf * 0.55 * water);
  col = mix(col, vec3(0.80, 0.90, 0.92), clamp(fa, 0.0, 0.8));

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// поле ряби (низкое разрешение): кольца от точек следа, R = высота, G = пена
const RIP_FRAG = /* glsl */`
precision highp float;
in vec2 vUv; out vec4 fragColor;
uniform vec2 uRes; uniform float uImgA, uZoom; uniform int uN;
uniform vec4 uPts[${MAX_PTS}];
vec2 coverUV(vec2 s){
  float A = uRes.x / uRes.y; vec2 u = s - 0.5;
  if (A > uImgA) u.y *= uImgA / A; else u.x *= A / uImgA;
  return u / uZoom + 0.5;
}
void main(){
  vec2 s = vec2(vUv.x, 1.0 - vUv.y);
  vec2 P = coverUV(s) * vec2(uImgA, 1.0);
  float h = 0.0, foam = 0.0;
  for (int i = 0; i < ${MAX_PTS}; i++){
    if (i >= uN) break;
    vec4 pt = uPts[i];
    float age = pt.z, amp = pt.w;
    float d = length(P - pt.xy);
    float r = 0.003 + 0.115 * age;
    float x = d - r;
    float w = 0.0045 + 0.006 * age;
    float env = exp(-x * x / (w * w)) * exp(-age * 1.25) * amp / (1.0 + 6.0 * r);
    h += env * sin(x * 480.0);
    float fw = 0.003 + 0.008 * age;
    foam += amp * exp(-d * d / (fw * fw)) * exp(-age * 2.4);
  }
  fragColor = vec4(clamp(h * 0.9 + 0.5, 0.0, 1.0), clamp(foam, 0.0, 1.0), 0.0, 1.0);
}`;

function createHero(host, Q) {
  const img = host.querySelector('img');
  if (!img) throw new Error('no hero img');
  const canvas = makeCanvas(host);
  canvas.style.opacity = '0';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // фото выводим «как есть», без цветокоррекции
  renderer.autoClear = false;
  const quad = new THREE.PlaneGeometry(2, 2);
  const cam = new THREE.Camera();

  const tex = new THREE.Texture();
  tex.flipY = false; tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.generateMipmaps = true;

  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, stencilBuffer: false, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  rt.texture.generateMipmaps = false;

  const U = {
    uImg: { value: tex }, uRip: { value: rt.texture },
    uRes: { value: new THREE.Vector2(1, 1) }, uRipTx: { value: new THREE.Vector2(1 / 256, 1 / 256) },
    uImgA: { value: IMG_A }, uTime: { value: 0 }, uZoom: { value: 1 }, uOct: { value: 4 }, uRipOn: { value: 0 }, uPx: { value: 1 },
    uBob: { value: new THREE.Vector4(0, 1, 0, 0) }, uBob2: { value: new THREE.Vector3() },
  };
  const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT_QUAD, fragmentShader: HERO_FRAG, uniforms: U, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(quad, mat); mesh.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(mesh);

  const ptsArr = Array.from({ length: MAX_PTS }, () => new THREE.Vector4());
  const RU = { uRes: U.uRes, uImgA: U.uImgA, uZoom: U.uZoom, uN: { value: 0 }, uPts: { value: ptsArr } };
  const rmat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT_QUAD, fragmentShader: RIP_FRAG, uniforms: RU, depthTest: false, depthWrite: false });
  const rmesh = new THREE.Mesh(quad, rmat); rmesh.frustumCulled = false;
  const rscene = new THREE.Scene(); rscene.add(rmesh);

  let W = 1, H = 1, dpr = 1, ready = false, shown = false, ripClear = false;
  const pts = []; // {x, y, t0, amp}
  let lastP = null;

  function resize() {
    if (dead) return;
    const r = host.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Q.dpr();
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    U.uRes.value.set(W * dpr, H * dpr); U.uPx.value = dpr;
    const k = 256 / Math.max(W, H);
    const rw = Math.max(16, Math.round(W * k)), rh = Math.max(16, Math.round(H * k));
    rt.setSize(rw, rh); U.uRipTx.value.set(1.5 / rw, 1.5 / rh);
    ripClear = false;
  }

  // экран → координаты фото (та же математика object-fit: cover)
  function toP(cx, cy) {
    const r = host.getBoundingClientRect();
    const sx = (cx - r.left) / r.width, sy = (cy - r.top) / r.height;
    if (sx < 0 || sy < 0 || sx > 1 || sy > 1) return null;
    const A = r.width / r.height; let ux = sx - 0.5, uy = sy - 0.5;
    if (A > IMG_A) uy *= IMG_A / A; else ux *= A / IMG_A;
    const z = U.uZoom.value;
    return { x: (ux / z + 0.5) * IMG_A, y: uy / z + 0.5 };
  }

  function pointer(cx, cy) {
    const p = toP(cx, cy); const now = performance.now() / 1000;
    if (!p) { lastP = null; return; }
    if (!lastP) { lastP = { ...p, t: now }; return; }
    const dt = now - lastP.t; const d = Math.hypot(p.x - lastP.x, p.y - lastP.y);
    if (d < 0.007 && dt < 0.12) return;
    if (dt > 1.0) { lastP = { ...p, t: now }; return; }
    const sp = d / Math.max(dt, 1e-3);
    const amp = clamp(sp * 2.2, 0.55, 1.0);
    pts.push({ x: p.x, y: p.y, t0: U.uTime.value, amp });
    if (pts.length > MAX_PTS) pts.shift();
    lastP = { ...p, t: now };
  }

  async function load() {
    if (!img.complete || !img.naturalWidth) await new Promise((res, rej) => { img.addEventListener('load', res, { once: true }); img.addEventListener('error', rej, { once: true }); });
    const src = img.currentSrc || img.src;
    const im = new Image(); im.decoding = 'async'; im.src = src;
    if (im.decode) await im.decode(); else await new Promise((res, rej) => { im.onload = res; im.onerror = rej; });
    const max = renderer.capabilities.maxTextureSize || 4096;
    if (im.naturalWidth > max || im.naturalHeight > max) throw new Error('hero image too large');
    tex.image = im; tex.needsUpdate = true;
    ready = true;
  }

  function render(t, dt) {
    if (!ready || dead) return false;
    U.uTime.value = t;
    // медленный кинонаезд 1.00 → 1.06 → 1.00 (период 40 с)
    U.uZoom.value = 1 + 0.06 * (0.5 - 0.5 * Math.cos(TAU * t / 40));
    U.uBob.value.set(0.0045 * Math.sin(t * 0.52) + 0.0018 * Math.sin(t * 1.13 + 1.0), 1 + 0.0022 * Math.sin(t * 0.7 + 0.4), 0.00035 * Math.sin(t * 0.31), 0.00045 * Math.sin(t * 0.43 + 2.0));
    U.uBob2.value.set(0.03 * Math.sin(t * 0.8 + 0.5) + 0.012 * Math.sin(t * 1.7), 0.0007 * Math.sin(t * 0.45 + 1.0), 0.0006 * Math.sin(t * 0.6));

    // активные точки следа
    while (pts.length && t - pts[0].t0 > 3.6) pts.shift();
    RU.uN.value = pts.length;
    for (let i = 0; i < pts.length; i++) { const p = pts[i]; ptsArr[i].set(p.x, p.y, t - p.t0, p.amp); }
    if (pts.length || !ripClear) {
      renderer.setRenderTarget(rt); renderer.render(rscene, cam); renderer.setRenderTarget(null);
      ripClear = pts.length === 0;
    }
    U.uRipOn.value = pts.length ? 1 : 0;
    renderer.render(scene, cam);
    if (!shown) {
      shown = true;
      // показать канвас только после первого кадра — фото под ним плавно уходит (CSS .live)
      requestAnimationFrame(() => { canvas.style.opacity = '1'; host.classList.add('live'); });
    }
    return true;
  }

  function setQuality(q) {
    U.uOct.value = q >= 2 ? 4 : q === 1 ? 3 : 2;
    resize();
  }

  let dead = false;
  function destroy() {
    if (dead) return; dead = true;
    try { renderer.dispose(); tex.dispose(); rt.dispose(); mat.dispose(); rmat.dispose(); quad.dispose(); } catch (e) { /* */ }
    canvas.remove(); host.classList.remove('live');
  }

  return { canvas, renderer, resize, render, load, pointer, get trail() { return pts.length; }, release() { lastP = null; }, setQuality, destroy, get ready() { return ready; } };
}

// =====================================================================
// 2. Океан на закате
// =====================================================================
const SKY_GLSL = /* glsl */`
uniform vec3 uZen, uMid, uHor, uGlow, uSunCol, uSun, uMoon;
uniform float uGlowAmt, uSunI, uMoonI, uStars, uTime, uCloud, uExp;
${NOISE}
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
// небо без мелочей — для тумана у горизонта
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.0);
  vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.09, y));
  c = mix(c, uZen, smoothstep(0.035, 0.34, y));
  vec2 dh = normalize(d.xz + 1e-5), sh = normalize(uSun.xz + 1e-5);
  float az = max(dot(dh, sh), 0.0);
  c += uGlow * uGlowAmt * (pow(az, 5.0) * exp(-y * 6.0) * 0.9 + pow(az, 40.0) * exp(-y * 14.0) * 0.8);
  float sd = max(dot(d, uSun), 0.0);
  c += uSunCol * uSunI * (pow(sd, 12.0) * 0.18 + pow(sd, 120.0) * 0.5);
  // ореол луны
  float md = max(dot(d, uMoon), 0.0);
  c += vec3(0.55, 0.62, 0.78) * uMoonI * (pow(md, 24.0) * 0.02 + pow(md, 900.0) * 0.08);
  return c;
}
vec3 sky(vec3 d, bool detail){
  vec3 c = skyBase(d);
  float y = d.y;
  float sd = dot(d, uSun);
  // солнечный диск
  c += uSunCol * uSunI * smoothstep(0.99994, 0.999965, sd) * mix(3.5, 14.0, smoothstep(0.0, 0.14, uSun.y));
  // тонкие перистые облака у горизонта, подсвеченные солнцем
  if (y > 0.0){
    vec2 cp = d.xz / (y + 0.06);
    float n = fbm(cp * vec2(0.55, 1.9) + vec2(uTime * 0.004, 0.0));
    float cl = smoothstep(0.52, 0.82, n) * smoothstep(0.005, 0.05, y) * (1.0 - smoothstep(0.18, 0.45, y)) * uCloud;
    float lit = pow(max(sd, 0.0), 6.0);
    vec3 shade = uZen * 0.75 + uHor * 0.12;
    vec3 litC = uSunCol * (1.7 * uSunI) + uGlow * uGlowAmt * 0.5 + vec3(0.06, 0.07, 0.09) * uMoonI;
    vec3 cc = mix(shade, litC, clamp(lit * 0.85 + 0.12 * uSunI + 0.08, 0.0, 1.0));
    c = mix(c, cc, cl * 0.7);
  }
  // луна
  float md = dot(d, uMoon);
  float disc = smoothstep(0.999945, 0.999965, md);
  if (disc > 0.0){
    vec3 t = normalize(cross(uMoon, vec3(0, 1, 0))); vec3 b = cross(t, uMoon);
    vec2 mp = vec2(dot(d, t), dot(d, b)) * 240.0;
    float mar = vnoise(mp * 1.3 + 3.0) * 0.6 + vnoise(mp * 3.0) * 0.4;
    c += vec3(1.0, 0.97, 0.9) * disc * uMoonI * (1.6 - 0.55 * mar);
  }
  // звёзды
  if (detail && uStars > 0.0 && y > 0.0){
    vec3 p = d * 300.0; vec3 i = floor(p); vec3 f = fract(p) - 0.5;
    float h = fract(sin(dot(i, vec3(127.1, 311.7, 74.7))) * 43758.5453);
    if (h > 0.986){
      vec3 o = vec3(fract(h * 17.0), fract(h * 91.0), fract(h * 53.0)) - 0.5;
      float st = smoothstep(0.17, 0.0, length(f - o * 0.6));
      float tw = 0.65 + 0.35 * sin(uTime * (1.5 + h * 3.0) + h * 80.0);
      c += vec3(0.9, 0.93, 1.0) * st * tw * uStars * smoothstep(0.02, 0.2, y) * (0.25 + 2.2 * pow(fract(h * 311.0), 3.0));
    }
  }
  return c;
}
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 finish(vec3 c, vec2 fc){
  c = aces(c * uExp);
  c = pow(c, vec3(1.0 / 2.2));
  float gr = hash12(fc + fract(uTime * 7.31) * 100.0) - 0.5;
  return c + gr * (1.6 / 255.0) + gr * 0.012 * (1.0 - dot(c, vec3(0.33))); // дизеринг + лёгкое зерно
}`;

const SKY_VERT = /* glsl */`
precision highp float;
in vec3 position;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vDir;
void main(){ vDir = position; vec4 wp = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * wp; gl_Position.z = gl_Position.w * 0.99999; }`;
const SKY_FRAG = /* glsl */`
precision highp float;
in vec3 vDir; out vec4 fragColor;
${SKY_GLSL}
void main(){ vec3 d = normalize(vDir); fragColor = vec4(finish(sky(d, true), gl_FragCoord.xy), 1.0); }`;

const NW = 6, ND = 30;
const WATER_VERT = /* glsl */`
precision highp float;
in vec3 position;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec4 uW[${NW}]; uniform float uT;
out vec3 vWp; out vec2 vG;
void main(){
  vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
  vec2 g = p.xz; vec3 o = vec3(0.0);
  for (int i = 0; i < ${NW}; i++){
    vec4 w = uW[i]; float k = 6.28318 / w.w; float c = sqrt(9.8 / k);
    float f = k * (dot(w.xy, g) - c * uT); float a = w.z / k;
    o.x += w.x * a * cos(f); o.z += w.y * a * cos(f); o.y += a * sin(f);
  }
  p += o; vWp = p; vG = g;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const WATER_FRAG = /* glsl */`
precision highp float;
in vec3 vWp; in vec2 vG; out vec4 fragColor;
uniform vec4 uW[${NW}]; uniform vec4 uD[${ND}]; uniform float uT, uDet, uFog;
uniform vec3 uCam, uBoat; uniform float uBoatL;
${SKY_GLSL}
void main(){
  vec2 g = vG;
  vec3 dp = vWp - uCam; float dist = length(dp);
  vec3 V = -dp / dist;
  // крупные волны Герстнера: нормаль
  vec3 n = vec3(0.0, 1.0, 0.0); float crest = 0.0;
  for (int i = 0; i < ${NW}; i++){
    vec4 w = uW[i]; float k = 6.28318 / w.w; float c = sqrt(9.8 / k);
    float f = k * (dot(w.xy, g) - c * uT);
    n.x -= w.x * w.z * cos(f); n.z -= w.y * w.z * cos(f); n.y -= w.z * sin(f) * 0.6;
    crest += w.z * sin(f);
  }
  // мелкая рябь — много направленных волн; неразрешённые пикселем уходят в шероховатость
  vec2 fwv = fwidth(g); float fw = max(fwv.x, fwv.y);
  float m2 = 0.0012;
  for (int i = 0; i < ${ND}; i++){
    if (float(i) >= uDet) break;
    vec4 w = uD[i]; float k = 6.28318 / w.w; float c = sqrt(9.8 / k);
    float f = k * (dot(w.xy, g) - c * uT) + float(i) * 2.399;
    float fade = 1.0 - smoothstep(0.18, 0.6, fw / w.w);
    n.xz -= w.xy * (w.z * cos(f) * fade);
    m2 += w.z * w.z * 0.5 * (1.0 - fade);
  }
  for (int i = 0; i < ${ND}; i++){ if (float(i) < uDet) continue; m2 += uD[i].z * uD[i].z * 0.5; }
  n = normalize(n);

  vec3 Rv = reflect(-V, n); Rv.y = abs(Rv.y);
  float ndv = max(dot(n, V), 0.0);
  float fres = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
  vec3 refl = sky(Rv, false);
  // тело воды: почти чёрная глубина + свет сквозь гребни
  vec3 amb = uZen * 0.6 + uHor * 0.4;
  vec3 body = amb * vec3(0.03, 0.075, 0.085);
  vec2 sh = normalize(uSun.xz); float back = pow(max(dot(-V.xz, sh), 0.0), 3.0);
  body += uSunCol * uSunI * max(crest, 0.0) * back * vec3(0.10, 0.22, 0.20) * 0.25;
  vec3 col = mix(body, refl, fres);

  // солнечная дорожка (Бекман): у камеры — искры, к горизонту — сплошной золотой след
  float vis = smoothstep(-0.015, 0.006, uSun.y);
  vec3 Hs = normalize(V + uSun); float nh = max(dot(n, Hs), 1e-3); float nh2 = nh * nh;
  float D = exp((nh2 - 1.0) / (m2 * nh2)) / (3.14159 * m2 * nh2 * nh2);
  float Fs = 0.02 + 0.98 * pow(1.0 - max(dot(Hs, V), 0.0), 5.0);
  col += uSunCol * uSunI * vis * D * Fs / (4.0 * max(ndv, 0.08)) * 2.2;
  // лунная дорожка
  float md = max(dot(Rv, uMoon), 0.0);
  vec3 Hm = normalize(V + uMoon); float nm = max(dot(n, Hm), 1e-3); float nm2 = nm * nm;
  float Dm = exp((nm2 - 1.0) / (m2 * nm2)) / (3.14159 * m2 * nm2 * nm2);
  float Fm = 0.02 + 0.98 * pow(1.0 - max(dot(Hm, V), 0.0), 5.0);
  col += vec3(0.75, 0.8, 0.92) * uMoonI * uMoonI * smoothstep(-0.02, 0.02, uMoon.y) * Dm * Fm / (4.0 * max(ndv, 0.08)) * 0.16;

  // отражение огней далёкой яхты
  if (uBoatL > 0.0){
    vec3 tb = uBoat - uCam; float bd = length(tb.xz);
    vec2 bdir = tb.xz / bd;
    float along = dot(dp.xz, bdir);
    float lat = abs(dp.x * bdir.y - dp.z * bdir.x) * (bd / max(along, 1.0));
    float streak = exp(-lat * lat / 9.0) * smoothstep(bd * 0.55, bd * 0.97, along) * (1.0 - smoothstep(bd * 0.995, bd * 1.002, along));
    float flick = 0.4 + 0.6 * smoothstep(0.3, 0.8, vnoise(vec2(along * 0.9, uT * 2.0 + lat)));
    col += vec3(1.0, 0.62, 0.3) * streak * flick * uBoatL * 0.6;
  }

  // туман к горизонту — цвет неба у горизонта в этом направлении
  vec3 hd = normalize(vec3(dp.x, 0.0, dp.z));
  float fog = 1.0 - exp(-dist * uFog);
  col = mix(col, skyBase(hd), fog);
  fragColor = vec4(finish(col, gl_FragCoord.xy), 1.0);
}`;

const BOAT_VERT = /* glsl */`
precision highp float;
in vec3 position; in vec3 color;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vWp; out vec3 vCol;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWp = wp.xyz; vCol = color; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const BOAT_FRAG = /* glsl */`
precision highp float;
in vec3 vWp; in vec3 vCol; out vec4 fragColor;
uniform vec3 uCam; uniform float uBoatL, uFog;
${SKY_GLSL}
void main(){
  vec3 dp = vWp - uCam; float dist = length(dp);
  vec3 hd = normalize(vec3(dp.x, 0.0, dp.z));
  vec3 base = skyBase(hd);
  // силуэт: тёмный корпус, тронутый дымкой; vCol.r = окна, vCol.g = топовый огонь
  vec3 c = base * 0.32 + uSunCol * uSunI * 0.02;
  c = mix(c, base, (1.0 - exp(-dist * uFog)) * 0.55);
  c += vec3(1.0, 0.66, 0.34) * vCol.r * uBoatL * 2.2;
  c += vec3(1.0, 0.95, 0.88) * vCol.g * uBoatL * 3.0;
  fragColor = vec4(finish(c, gl_FragCoord.xy), 1.0);
}`;

// Ключевые кадры времени суток (прогресс прокрутки главы)
const DAY = [
  { p: 0.00, el: 8.0, zen: '#41698A', mid: '#B9AE97', hor: '#EDB97A', glow: '#FFB25E', sun: '#FFD9A0', sunI: 1.0, glowA: 0.6, moonI: 0, stars: 0, moonEl: -8, exp: 0.8, cloud: 0.8, boatL: 0.0 },
  { p: 0.45, el: 1.1, zen: '#33436F', mid: '#C27E78', hor: '#FF9A52', glow: '#FF6E35', sun: '#FFAE68', sunI: 1.0, glowA: 1.0, moonI: 0, stars: 0, moonEl: -4, exp: 1.0, cloud: 1.0, boatL: 0.15 },
  { p: 0.66, el: -2.6, zen: '#18224A', mid: '#5A4466', hor: '#CF7050', glow: '#EE6443', sun: '#FF7A4A', sunI: 0.25, glowA: 0.85, moonI: 0.15, stars: 0.15, moonEl: 2, exp: 1.05, cloud: 0.9, boatL: 0.6 },
  { p: 0.84, el: -7.0, zen: '#080F25', mid: '#1A2242', hor: '#3A3A58', glow: '#7A4A5E', sun: '#C05048', sunI: 0.0, glowA: 0.3, moonI: 0.6, stars: 0.6, moonEl: 9, exp: 1.1, cloud: 0.7, boatL: 1.0 },
  { p: 1.00, el: -12, zen: '#03060F', mid: '#07101D', hor: '#122336', glow: '#25324C', sun: '#802838', sunI: 0.0, glowA: 0.15, moonI: 1.0, stars: 1.0, moonEl: 14, exp: 1.15, cloud: 0.55, boatL: 1.0 },
];
const COLK = ['zen', 'mid', 'hor', 'glow', 'sun'];
DAY.forEach(k => COLK.forEach(c => { k[c] = new THREE.Color(k[c]); })); // в линейное пространство

function boatGeometry() {
  // профиль моторной яхты (вид сбоку), нос вправо; длина 1
  const parts = [];
  const shapeOf = (pts) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); return s; };
  const hull = shapeOf([[-0.5, 0.0], [0.36, 0.0], [0.5, 0.115], [0.47, 0.12], [-0.5, 0.095]]);
  const sup = shapeOf([[-0.36, 0.095], [-0.33, 0.175], [0.08, 0.18], [0.22, 0.11], [0.25, 0.1]]);
  const fly = shapeOf([[-0.24, 0.175], [-0.22, 0.235], [-0.02, 0.235], [0.04, 0.178]]);
  const mast = shapeOf([[-0.14, 0.235], [-0.13, 0.31], [-0.12, 0.31], [-0.11, 0.235]]);
  const col = (geo, r, g) => { const n = geo.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = g; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
  const flat = g => (g.index ? g.toNonIndexed() : g);
  const ex = (s, d) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -d / 2); return flat(g); };
  parts.push(col(ex(hull, 0.18), 0, 0), col(ex(sup, 0.14), 0, 0), col(ex(fly, 0.1), 0, 0), col(ex(mast, 0.02), 0, 0));
  // ряд тёплых окон салона и пара иллюминаторов
  const win = (x0, x1, y0, y1, r) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0.1); return col(flat(g), r, 0); };
  parts.push(win(-0.3, -0.18, 0.125, 0.155, 1), win(-0.15, 0.0, 0.125, 0.157, 0.85), win(0.03, 0.1, 0.128, 0.155, 0.6));
  for (let i = 0; i < 4; i++) parts.push(win(-0.36 + i * 0.09, -0.34 + i * 0.09, 0.055, 0.068, 0.7));
  const light = new THREE.PlaneGeometry(0.018, 0.018); light.translate(-0.125, 0.315, 0.02); parts.push(col(flat(light), 0, 1));
  // склейка
  let n = 0; parts.forEach(p => { n += p.attributes.position.count; });
  const pos = new Float32Array(n * 3), cl = new Float32Array(n * 3); let o = 0;
  parts.forEach(p => { pos.set(p.attributes.position.array, o * 3); cl.set(p.attributes.color.array, o * 3); o += p.attributes.position.count; p.dispose(); });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  return geo;
}

function waterGeometry(N) {
  // сетка гуще у камеры: u ∈ [-1, 1] → x = sign(u)·|u|^2.4·R
  const R = 2200, pos = new Float32Array((N + 1) * (N + 1) * 3), idx = [];
  const m = u => Math.sign(u) * Math.pow(Math.abs(u), 2.4) * R;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const k = (j * (N + 1) + i) * 3; pos[k] = m(i / N * 2 - 1); pos[k + 1] = 0; pos[k + 2] = m(j / N * 2 - 1);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}

function createOcean(host, Q) {
  const canvas = makeCanvas(host);
  canvas.style.opacity = '0';
  const section = host.closest('section') || host.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 4000);
  camera.rotation.order = 'YXZ';

  const waves = [];
  const wdef = [[18, 0.085, 34], [-14, 0.075, 21], [31, 0.065, 13.5], [-36, 0.055, 9.2], [8, 0.05, 6.1], [-24, 0.045, 4.2]];
  wdef.forEach(([deg, st, L]) => { const a = (deg + 180) * Math.PI / 180; waves.push(new THREE.Vector4(Math.sin(a), Math.cos(a), st, L)); });
  // мелкие волны: длина 8 м → 0.3 м, направления всё шире вокруг ветра (детерминированно)
  const det = [];
  let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < ND; i++) {
    const L = 8 * Math.pow(0.87, i); const spread = 25 + i * 2.8;
    const a = ((rnd() * 2 - 1) * spread + 180 + 10) * Math.PI / 180;
    det.push(new THREE.Vector4(Math.sin(a), Math.cos(a), 0.05 + 0.02 * rnd(), L));
  }

  const S = {
    uZen: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() },
    uSun: { value: new THREE.Vector3(0, 0.1, -1) }, uMoon: { value: new THREE.Vector3(0, -0.1, -1) },
    uGlowAmt: { value: 1 }, uSunI: { value: 1 }, uMoonI: { value: 0 }, uStars: { value: 0 }, uTime: { value: 0 }, uCloud: { value: 1 }, uExp: { value: 1 },
    uW: { value: waves }, uD: { value: det }, uT: { value: 0 }, uDet: { value: ND }, uFog: { value: 0.0016 },
    uCam: { value: new THREE.Vector3() }, uBoat: { value: new THREE.Vector3() }, uBoatL: { value: 0 },
  };

  const skyGeo = new THREE.SphereGeometry(1, 48, 24);
  const skyMat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: S, side: THREE.BackSide, depthWrite: false, depthTest: false });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat); skyMesh.scale.setScalar(1500); skyMesh.renderOrder = -1; skyMesh.frustumCulled = false;
  scene.add(skyMesh);

  let waterGeo = waterGeometry(Q.mobile ? 150 : 220);
  const waterMat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, uniforms: S });
  const water = new THREE.Mesh(waterGeo, waterMat); water.frustumCulled = false;
  scene.add(water);

  const boatGeo = boatGeometry();
  const boatMat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: BOAT_VERT, fragmentShader: BOAT_FRAG, uniforms: S, side: THREE.DoubleSide });
  const boat = new THREE.Mesh(boatGeo, boatMat); boat.scale.setScalar(26); boat.frustumCulled = false;
  scene.add(boat);
  const BOAT_Z = -760;

  let W = 1, H = 1, narrow = false, shown = false, prog = 0, progS = -1;
  const tmpC = new THREE.Color();

  function resize() {
    if (dead) return;
    const r = host.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Q.dpr()); renderer.setSize(W, H, false);
    camera.aspect = W / H; narrow = camera.aspect < 0.9;
    camera.fov = narrow ? 58 : clamp(44 - (camera.aspect - 1.3) * 6, 34, 46);
    camera.updateProjectionMatrix();
  }

  function progress() {
    const r = section.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    return span > 1 ? clamp(-r.top / span, 0, 1) : clamp(-r.top / Math.max(1, r.height), 0, 1);
  }

  const dirFrom = (azDeg, elDeg, out) => { const a = azDeg * Math.PI / 180, e = elDeg * Math.PI / 180; return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };

  function applyDay(p) {
    let i = 0; while (i < DAY.length - 2 && p > DAY[i + 1].p) i++;
    const a = DAY[i], b = DAY[i + 1]; const t = sstep(a.p, b.p, p);
    S.uZen.value.copy(a.zen).lerp(b.zen, t); S.uMid.value.copy(a.mid).lerp(b.mid, t); S.uHor.value.copy(a.hor).lerp(b.hor, t);
    S.uGlow.value.copy(a.glow).lerp(b.glow, t); S.uSunCol.value.copy(a.sun).lerp(b.sun, t);
    S.uGlowAmt.value = lerp(a.glowA, b.glowA, t); S.uSunI.value = lerp(a.sunI, b.sunI, t); S.uMoonI.value = lerp(a.moonI, b.moonI, t);
    S.uStars.value = lerp(a.stars, b.stars, t); S.uExp.value = lerp(a.exp, b.exp, t); S.uCloud.value = lerp(a.cloud, b.cloud, t);
    S.uBoatL.value = lerp(a.boatL, b.boatL, t);
    dirFrom(narrow ? 6 : 11, lerp(a.el, b.el, t), S.uSun.value);
    dirFrom(narrow ? -9 : -17, lerp(a.moonEl, b.moonEl, t), S.uMoon.value);
    tmpC.copy(S.uHor.value).lerp(S.uZen.value, 0.3);
    renderer.setClearColor(tmpC);
  }

  function render(t, dt) {
    if (dead) return false;
    const target = progress(); // единственное чтение раскладки за кадр
    progS = progS < 0 || Math.abs(target - progS) > 0.5 ? target : lerp(progS, target, 1 - Math.exp(-(dt || 0.016) * 7));
    prog = progS;
    applyDay(prog);
    S.uTime.value = t; S.uT.value = t;
    // камера чуть над водой, мягкая качка
    camera.position.set(0, 2.7 + Math.sin(t * 0.55) * 0.09 + Math.sin(t * 0.9 + 1.2) * 0.04, 0);
    camera.rotation.set((narrow ? -5.2 : -3.4) * Math.PI / 180 + Math.sin(t * 0.47 + 0.6) * 0.0035, Math.sin(t * 0.13) * 0.004, Math.sin(t * 0.61) * 0.0045 + Math.sin(t * 0.37 + 2.0) * 0.0025);
    camera.updateMatrixWorld();
    S.uCam.value.copy(camera.position);
    skyMesh.position.copy(camera.position);
    // далёкая яхта медленно пересекает горизонт
    const span = 900; const x = ((t * 3.2 + 260) % span) - span / 2 - 60;
    boat.position.set(x, 0.25 + Math.sin(t * 0.8) * 0.12, BOAT_Z);
    boat.rotation.set(0, 0, Math.sin(t * 0.7) * 0.01);
    S.uBoat.value.set(x - 2, 3, BOAT_Z);
    renderer.render(scene, camera);
    if (!shown) { shown = true; requestAnimationFrame(() => { canvas.style.opacity = '1'; host.classList.add('live'); }); }
    return true;
  }

  function setQuality(q) {
    S.uDet.value = q >= 2 ? ND : q === 1 ? 20 : 12;
    resize();
  }

  let dead = false;
  function destroy() {
    if (dead) return; dead = true;
    try { renderer.dispose(); skyGeo.dispose(); waterGeo.dispose(); boatGeo.dispose(); skyMat.dispose(); waterMat.dispose(); boatMat.dispose(); } catch (e) { /* */ }
    canvas.remove(); host.classList.remove('live');
  }

  return { canvas, renderer, resize, render, setQuality, destroy, get progress() { return prog; } };
}

// =====================================================================
// Общий цикл
// =====================================================================
export function start({ hero, ocean } = {}) {
  const state = { hero: 'off', ocean: 'off', fps: 0, quality: 2 };
  window.__salitre = state;
  const noop = { destroy() {}, setQuality() {} };
  try {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !hasWebGL2()) return noop;
  } catch (e) { return noop; }

  const mobile = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth < 760;
  const cap = mobile ? 1.25 : 1.5;
  let q = 2, manual = false;
  const Q = { mobile, dpr: () => Math.min(window.devicePixelRatio || 1, q >= 2 ? cap : q === 1 ? 1 : 0.75) };

  const parts = [];
  const vis = new Map();
  let H = null, O = null;

  // полностью убрать часть: наблюдатели, слушатели, рендерер
  function kill(el) {
    if (!el || el._killed) return; el._killed = true;
    try { el._io && el._io.disconnect(); el._ro && el._ro.disconnect(); } catch (e) { /* */ }
    try { el.canvas.removeEventListener('webglcontextlost', el._lost, false); } catch (e) { /* */ }
    const i = parts.indexOf(el); if (i >= 0) parts.splice(i, 1);
    vis.delete(el);
    try { el.destroy(); } catch (e) { /* */ }
    if (el === H) { H = null; state.hero = 'off'; }
    if (el === O) { O = null; state.ocean = 'off'; }
  }

  function guard(name, part, el) {
    el._lost = (e) => { e.preventDefault(); warn(name + ': context lost'); kill(el); };
    el.canvas.addEventListener('webglcontextlost', el._lost, false);
    parts.push(el); vis.set(el, true);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { es.forEach(en => vis.set(el, en.isIntersecting)); }, { rootMargin: '80px' });
      io.observe(part); el._io = io;
    }
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => { if (!el._killed) el.resize(); }); ro.observe(part); el._ro = ro; }
    el.resize();
  }

  if (hero) {
    try {
      H = createHero(hero, Q);
      guard('hero', hero, H);
      const h = H;
      h.load().then(() => { if (!h._killed) state.hero = 'gl'; }).catch(e => { warn('hero', e && e.message); kill(h); });
    } catch (e) { warn('hero', e && e.message); if (H) kill(H); H = null; state.hero = 'off'; }
  }
  if (ocean) {
    try { O = createOcean(ocean, Q); guard('ocean', ocean, O); state.ocean = 'gl'; }
    catch (e) { warn('ocean', e && e.message); if (O) kill(O); O = null; state.ocean = 'off'; }
  }

  // курсор / палец → след на воде (пассивно, прокрутку не блокируем)
  const onMove = (e) => { if (!H || e.pointerType === 'touch') return; H.pointer(e.clientX, e.clientY); };
  const onTouch = (e) => { if (!H) return; const t = e.touches && e.touches[0]; if (t) H.pointer(t.clientX, t.clientY); };
  const onEnd = () => { if (H) H.release(); };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });
  window.addEventListener('touchend', onEnd, { passive: true });
  window.addEventListener('pointerleave', onEnd, { passive: true });

  function setQ(n) {
    q = clamp(n | 0, 0, 2); state.quality = q;
    parts.forEach(p => { try { p.setQuality(q); } catch (e) { /* */ } });
  }
  setQ(2);

  let raf = 0, alive = true, paused = false, pausedAt = 0, t0 = performance.now(), last = 0, acc = 0, frames = 0, slow = 0, fpsAcc = 0, fpsN = 0, cool = 0;
  function frame(now) {
    if (!alive || paused) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = 0; return; }
    const rdt = last ? (now - last) / 1000 : 0; last = now; // реальное время кадра — для замеров
    const dt = Math.min(0.1, rdt);
    // тест-хук: window.__salitre.time = число → время сцены заморожено (для скриншотов)
    const t = typeof state.time === 'number' ? state.time : (now - t0) / 1000;
    let drew = false;
    for (const p of parts) {
      if (!vis.get(p)) continue;
      try { if (p.render(t, dt)) drew = true; } catch (e) { warn('render', e && e.message); }
    }
    if (!drew || !rdt || rdt > 2) return;
    fpsAcc += rdt; fpsN++;
    if (fpsAcc > 1) { state.fps = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; }
    if (H) state.trail = H.trail;
    // автоснижение качества при медленных кадрах
    if (manual) return;
    if (cool > 0) { cool--; return; }
    acc += rdt; frames++;
    if (acc > 1.5 && frames >= 6) {
      const avg = acc / frames; acc = 0; frames = 0;
      if (avg > 1 / 40) { slow++; if (slow >= 2 && q > 0) { setQ(q - 1); slow = 0; cool = 20; } }
      else slow = 0;
    }
  }
  raf = requestAnimationFrame(frame);
  const onVis = () => { last = 0; };
  document.addEventListener('visibilitychange', onVis);

  return {
    setQuality(n) { manual = true; setQ(n); },
    // пауза под модальным окном: цикл rAF полностью останавливается, время сцены не «прыгает»
    setPaused(v) {
      v = !!v; if (!alive || v === paused) return;
      paused = v;
      if (v) { cancelAnimationFrame(raf); raf = 0; pausedAt = performance.now(); }
      else { t0 += performance.now() - pausedAt; last = 0; acc = 0; frames = 0; cool = 10; raf = requestAnimationFrame(frame); }
      state.paused = paused;
    },
    destroy() {
      alive = false; cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove); window.removeEventListener('touchstart', onTouch); window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', onEnd); window.removeEventListener('pointerleave', onEnd);
      document.removeEventListener('visibilitychange', onVis);
      parts.slice().forEach(kill);
      parts.length = 0; H = null; O = null; state.hero = 'off'; state.ocean = 'off';
    },
  };
}
