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
// Гладкий симплекс-шум (без сетки и «квадратов»: ядро (0.5 − r²)⁴, нет осевых решёток)
const SIMPLEX = /* glsl */`
vec2 sHash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return -1.0 + 2.0 * fract((p3.xx + p3.yz) * p3.zy); }
float snoise(vec2 p){
  const float K1 = 0.366025404, K2 = 0.211324865;
  vec2 i = floor(p + (p.x + p.y) * K1);
  vec2 a = p - i + (i.x + i.y) * K2;
  float m = step(a.y, a.x); vec2 o = vec2(m, 1.0 - m);
  vec2 b = a - o + K2; vec2 c = a - 1.0 + 2.0 * K2;
  vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);
  vec3 n = h * h * h * h * vec3(dot(a, sHash(i)), dot(b, sHash(i + o)), dot(c, sHash(i + 1.0)));
  return dot(n, vec3(70.0));
}
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
`;

const HERO_FRAG = /* glsl */`
precision highp float;
in vec2 vUv; out vec4 fragColor;
uniform sampler2D uImg, uRip, uFoamT;
uniform vec2 uRes, uRipSz, uSimL, uSimPad, uHost;
uniform float uImgA, uTime, uZoom, uOct, uRipOn, uPx, uRipK, uEnc;
uniform vec4 uBob;   // яхта: угол, масштаб, dx, dy
uniform vec3 uBob2;  // тендер: угол, dx, dy
${SIMPLEX}

vec2 coverUV(vec2 s){
  float A = uRes.x / uRes.y; vec2 u = s - 0.5;
  if (A > uImgA) u.y *= uImgA / A; else u.x *= A / uImgA;
  return u / uZoom + 0.5;
}

// --- море: направленные волны с «иррациональными» длинами + дрейфующий fbm + порывы ветра ---
// 6 волн: направления вокруг ветра, длины в «иррациональном» отношении ~1.37, фазовая скорость ∝ √λ;
// у каждой — свои дрейфующие группы (амплитуда меняется в пространстве), поэтому рисунок не повторяется
const int NWV = 6;
vec2 seaSlope(vec2 P){
  vec2 g = vec2(0.0);
  float lam = 0.029, ang = 3.75;
  for (int i = 0; i < NWV; i++){
    vec2 d = vec2(cos(ang), sin(ang));
    float k = 6.2831853 / lam;
    float w = sqrt(k) * 0.72;
    float fi = float(i);
    float grp = smoothstep(-0.35, 0.8, snoise(P * (3.1 + fi * 0.73) + vec2(fi * 7.31, fi * 3.17) + d * uTime * 0.018));
    float ph = k * dot(d, P) - w * uTime + fi * 1.913;
    g += d * (0.09 * grp * cos(ph));
    lam /= 1.3713; ang += (i % 2 == 0 ? 0.83 : -1.27) + 0.21 * fi;
  }
  return g;
}
// основная рябь: доменно-искажённый симплекс-fbm, октавы дрейфуют в разные стороны с разной скоростью
float detail(vec2 q){
  float t = uTime;
  vec2 w = vec2(snoise(q * 38.0 + vec2(t * 0.05, 0.0)), snoise(q * 38.0 + vec2(3.7, -t * 0.04))) * 0.004;
  q += w;
  float n = snoise(mat2(0.94, 0.34, -0.34, 0.94) * q * 92.0 + vec2(t * 0.30, t * 0.11)) * 0.55;
  n += (1.0 - abs(snoise(mat2(0.80, 0.60, -0.60, 0.80) * q * 203.0 + vec2(-t * 0.27, t * 0.43)))) * 0.30; // острые гребни
  if (uOct > 2.5) n += snoise(mat2(0.28, -0.96, 0.96, 0.28) * q * 447.0 + vec2(t * 0.61, -t * 0.23)) * 0.15;
  return n;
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

  // покачивание яхты и тендера
  vec2 Cy = vec2(0.4015, 0.517);
  vec2 Py = Cy + rot(-uBob.x) * (P - Cy - uBob.zw) / uBob.y;
  vec2 Ct = vec2(0.3802, 0.69);
  vec2 Pt = Ct + rot(-uBob2.x) * (P - Ct - uBob2.yz);
  float dH = hullD(Py);
  float dT = min(tenderD(Pt), ropeD(P));
  float mY = 1.0 - smoothstep(-0.0015, 0.0035, dH);
  float mT = 1.0 - smoothstep(-0.0012, 0.0025, dT);
  float mask = max(mY, mT);
  float water = 1.0 - mask;
  float near = smoothstep(0.0, 0.014, min(dH, dT));

  // крупное поле ветра: дрейфующие порывы и «кошачьи лапы» (рябь пятнами)
  float t = uTime;
  vec2 warp = vec2(snoise(P * 4.3 + vec2(t * 0.021, -t * 0.013)), snoise(P * 4.3 + vec2(5.2, 1.3) - vec2(t * 0.017, t * 0.024))) * 0.018;
  vec2 q = P + warp;
  float gust = 0.6 + 0.7 * smoothstep(-0.55, 0.65, snoise(P * 2.6 + vec2(t * 0.016, -t * 0.009)) * 0.7 + snoise(P * 5.9 - vec2(t * 0.027, t * 0.011)) * 0.3);
  float paw = smoothstep(0.15, 0.75, snoise(P * 7.7 + vec2(-t * 0.035, t * 0.022)) * 0.65 + snoise(P * 16.0 + vec2(t * 0.05, t * 0.031)) * 0.35);

  vec2 slope = seaSlope(q) * (0.55 + 0.45 * gust);
  float e = 0.0004;
  float d0 = detail(q), dx = detail(q + vec2(e, 0.0)), dy = detail(q + vec2(0.0, e));
  vec2 slopeD = vec2(dx - d0, dy - d0) / e * 0.0011 * (0.5 + 0.9 * paw) * (0.65 + 0.35 * gust);
  slope += slopeD;

  // след от курсора/пальца: высота из физической симуляции волн (iWave), наклон — центральные разности
  float foam = 0.0, foamW = 0.0, wkH = 0.0; vec2 rg = vec2(0.0);
  if (uRipOn > 0.5){
    vec4 wv = texture(uRip, vec2(s.x, 1.0 - s.y)); // буфер в GL-ориентации, экранные координаты
    vec2 gg = uEnc > 0.5 ? (wv.xy - 0.5) * 2.0 : wv.xy;
    rg = vec2(gg.x, -gg.y) * uRipK; // ось y экрана — вниз
    foam = wv.z; foamW = foam * 0.5; wkH = uEnc > 0.5 ? (wv.w - 0.5) * 2.0 : wv.w;
    slope += rg;
  }

  // преломление: очень мягкий сдвиг фото и лёгкое размытие воды (прячет блоки сжатия)
  vec2 disp = slope * 0.0062 * near;
  vec2 Pw = P + disp;
  vec2 Ps = mT > mY ? Pt : Py;
  vec2 Pf = mix(Pw, Ps, mask);
  vec2 tuv = Pf / K;
  vec3 col = texture(uImg, tuv).rgb;
  vec2 tx = 0.75 / vec2(textureSize(uImg, 0));
  vec3 blur = (texture(uImg, tuv + vec2(tx.x, tx.y * 0.35)).rgb + texture(uImg, tuv - vec2(tx.x, tx.y * 0.35)).rgb
             + texture(uImg, tuv + vec2(-tx.x * 0.35, tx.y)).rgb + texture(uImg, tuv + vec2(tx.x * 0.35, -tx.y)).rgb) * 0.25;
  col = mix(col, blur, 0.55 * water * near);

  // светотень волн: склоны к солнцу светлее; порывы чуть темнее и фактурнее
  vec2 sunDir = normalize(vec2(0.55, -0.83));
  col *= 1.0 + clamp(dot(slope - rg, sunDir) * 0.16, -0.07, 0.08) * water;
  // след: гребни, повёрнутые к свету, отражают светлое небо (узкие яркие линии), подошвы чуть темнее
  float wl = dot(rg, sunDir);
  float crestL = pow(clamp(wl * 0.5, 0.0, 1.0), 1.6);
  col += vec3(0.20, 0.30, 0.31) * crestL * 0.55 * water;
  col *= 1.0 - clamp(-wl * 0.12, 0.0, 0.1) * water;
  col += vec3(0.10, 0.19, 0.20) * clamp(wkH, 0.0, 1.0) * 1.25 * water * near; // гребень волны отражает светлое небо
  col *= 1.0 - 0.035 * paw * water;
  float cau = snoise(q * 11.0 + vec2(t * 0.04, -t * 0.025)) * 0.5 + snoise(q * 23.0 - vec2(t * 0.03, t * 0.05)) * 0.5;
  col *= 1.0 + cau * 0.025 * water;
  float drift = sin(t * 0.045) * 0.5 + 0.5;
  col = mix(col, col * vec3(0.965, 1.008, 1.035), drift * 0.5 * water);

  // солнечные блёстки — горячая зона справа сверху (как на фото)
  vec3 N = normalize(vec3(-(slope - rg) * 1.1, 1.0)); // блёстки — только от ветровой ряби, не от следа
  vec3 V = normalize(vec3(vec2(0.40, 0.50) - P, 1.05));
  vec3 L = normalize(vec3(vec2(0.70, 0.20) - vec2(0.40, 0.50), 1.05));
  float nh = max(dot(N, normalize(L + V)), 0.0);
  vec2 dh = P - vec2(0.74, 0.16);
  float hot = 0.04 + 0.96 * exp(-dot(dh, dh) / 0.07);
  float lum = dot(texture(uImg, iu).rgb, vec3(0.3, 0.55, 0.15));
  float gate = water * near * smoothstep(0.1, 0.3, lum);
  float spec = pow(nh, 160.0) * 0.05 * hot * gate;
  // искры: короткие вспышки на гребнях, гуще в солнечной зоне и в порывах
  float cpx = 10.0 * uPx;
  vec2 gc = gl_FragCoord.xy / cpx; vec2 ci = floor(gc); vec2 cf = fract(gc);
  float r1 = hash12(ci), r2 = hash12(ci + 17.31), r3 = hash12(ci + 41.77);
  vec2 dd = (cf - (0.28 + 0.44 * vec2(r1, r2))) * cpx / uPx;
  float d2 = dot(dd, dd);
  float pulse = pow(max(sin(t * (1.1 + 2.4 * r3) + r1 * 61.0), 0.0), 18.0);
  float crest = smoothstep(0.5, 0.97, nh);
  float dens = step(1.0 - (0.08 + 0.5 * hot), r2 * 0.5 + r3 * 0.5);
  float patchy = smoothstep(0.0, 0.7, snoise(P * 21.0 + vec2(t * 0.12, -t * 0.07)) * 0.5 + 0.5 * gust - 0.2);
  spec += (exp(-d2 / 0.9) + 0.2 * exp(-d2 / 7.0)) * pulse * crest * dens * (0.5 + r1) * hot * patchy * 1.5 * gate;
  col += vec3(1.0, 0.95, 0.86) * spec;

  // пена у борта: тонкая, рваная, у носа гуще (без ореола)
  float fn = snoise(Py * vec2(420.0, 190.0) + vec2(t * 0.35, -t * 0.8)) * 0.6 + snoise(Py * 900.0 - vec2(t * 0.6, t * 0.2)) * 0.4;
  float thin = (1.0 - smoothstep(0.0, 0.0026, dH)) * smoothstep(-0.0004, 0.0004, dH);
  float bowk = 1.0 - smoothstep(0.395, 0.46, Py.y);
  float lap = 0.55 + 0.45 * sin(t * 1.3 + Py.y * 70.0 + fn);
  float hullFoam = thin * smoothstep(0.05, 0.55, fn + 0.25 * bowk) * (0.35 + 0.65 * bowk) * lap;
  float wash = (1.0 - smoothstep(0.003, 0.009, dH)) * step(0.003, dH) * smoothstep(0.45, 0.85, fn) * bowk * 0.6;
  // пена следа: рваная текстура поверх мягкого поля из буфера
  float fb = snoise(P * 640.0 + vec2(t * 0.2, -t * 0.15)) * 0.55 + snoise(P * 1500.0 - vec2(t * 0.3, t * 0.1)) * 0.45;
  float wakeFoam = smoothstep(0.1, 0.65, foam * (0.75 + 0.6 * fb)) * water;
  col = mix(col, col + vec3(0.03, 0.06, 0.065), clamp(foamW, 0.0, 1.0) * water); // взбитая вода чуть светлее
  float fa = clamp(max(hullFoam * 0.95 + wash * 0.45, wakeFoam * 0.7), 0.0, 0.8);
  col = mix(col, vec3(0.82, 0.90, 0.91), fa);

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// След за курсором — ОДНА волна буквой V, как за катером (просьба владельца: без ряби и наложений).
// Принцип Гюйгенса: каждая точка пути «лодки» пускает круговой фронт, который расходится со скоростью
// c = U·sin 19,47° (U — скорость лодки в момент прохода). Огибающая всех фронтов — два прямых крыла
// под углом Кельвина ~19,5° к курсу. Берём только эту огибающую (расстояние до объединения растущих
// кругов, посчитанное точно по отрезкам — «неровная капсула»), поэтому гребень один, без колец и
// интерференции. С возрастом волна расплывается (шире и ниже) и тает. По оси курса — узкая полоса пены.
const WMAX = 72;
const WAKE_FRAG = /* glsl */`
precision highp float;
out vec4 fragColor;
uniform vec2 uSz; uniform float uCell, uTime, uEnc;
uniform int uN;
uniform vec4 uW[${WMAX}];   // x, y (CSS px, ось y вверх), время прохода, сила (0..1)
uniform vec2 uR[${WMAX}];   // радиус фронта сейчас (px), номер хода (между разворотами)
float cro(vec2 a, vec2 b){ return a.x * b.y - a.y * b.x; }
// расстояние до «неровной капсулы» (круг ra в pa → круг rb в pb), Inigo Quilez
float sdUC(vec2 p, vec2 pa, vec2 pb, float ra, float rb){
  p -= pa; pb -= pa; float h = dot(pb, pb);
  float b = ra - rb;
  if (h <= b * b + 1e-3) return max(length(p) - ra, length(p - pb) - rb) < 0.0 ? -1.0 : min(length(p) - ra, length(p - pb) - rb);
  vec2 q = vec2(dot(p, vec2(pb.y, -pb.x)), dot(p, pb)) / h;
  q.x = abs(q.x);
  vec2 c = vec2(sqrt(h - b * b), b);
  float k = cro(c, q), m = dot(c, q), n = dot(q, q);
  if (k < 0.0) return sqrt(h * n) - ra;
  if (k > c.x) return sqrt(h * (n + 1.0 - 2.0 * q.y)) - rb;
  return m - ra;
}
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0); return length(pa - ba * h); }
// высота волны в точке: один гребень на фронте + мягкая впадина за ним
// гребень одного хода: огибающая его фронтов (best) → высота
float crest(float best, float age, float amp){
  if (best > 1e8) return 0.0;
  float w = 3.5 + 3.0 * age;                       // гребень расплывается
  float A = amp * exp(-age / 1.7) / (1.0 + 0.35 * age) * smoothstep(3.0, 2.0, age);
  float x = best / w;
  return A * (exp(-x * x) - 0.45 * exp(-(x + 1.7) * (x + 1.7)) * step(0.0, -best + w)); // гребень + впадина внутри клина
}
// путь разбит на почти прямые «ходы» (поворот ≤ ~55°): у каждого своя огибающая = чистая V.
// Ходы не стирают друг друга: берём самый высокий гребень и самую глубокую впадину (без сложения — без ряби).
// Скругления у начала хода (позади) и у конца законченного хода (впереди) погашены по направлению курса.
uniform float uLive; // номер хода, который ещё идёт (−1 — лодка стоит)
float finish(vec2 p, float best, float age, float amp, int i0, int i1){
  float h = crest(best, age, amp);
  vec2 S = uW[i0].xy, dS = uW[i0 + 1].xy - S;
  if (dot(dS, dS) > 1e-4) h *= smoothstep(-40.0, 6.0, dot(p - S, normalize(dS))) * smoothstep(-40.0, 6.0, dot(p - S, normalize(dS)));
  if (uR[i1].y != uLive){
    vec2 E = uW[i1].xy, dE = E - uW[i1 - 1].xy;
    if (dot(dE, dE) > 1e-4) h *= smoothstep(40.0, -6.0, dot(p - E, normalize(dE))) * smoothstep(40.0, -6.0, dot(p - E, normalize(dE)));
  }
  return h;
}
vec2 wave(vec2 p, out float foam){
  float best = 1e9, age = 0.0, amp = 0.0, dTrack = 1e9, ageT = 0.0, ampT = 0.0;
  float hp = 0.0, hn = 0.0; int i0 = 0;
  for (int i = 0; i < ${WMAX} - 1; i++){
    if (i >= uN - 1) break;
    vec4 a = uW[i], b = uW[i + 1];
    if (uR[i + 1].y != uR[i].y){                    // конец хода
      if (i > i0){ float h = finish(p, best, age, amp, i0, i); hp = max(hp, h); hn = min(hn, h); }
      best = 1e9; i0 = i + 1; continue;
    }
    float d = sdUC(p, a.xy, b.xy, uR[i].x, uR[i + 1].x);
    if (d < best){ best = d; age = uTime - 0.5 * (a.z + b.z); amp = 0.5 * (a.w + b.w); }
    float s = sdSeg(p, a.xy, b.xy);
    if (s < dTrack){ dTrack = s; ageT = uTime - 0.5 * (a.z + b.z); ampT = 0.5 * (a.w + b.w); }
  }
  if (uN - 1 > i0){ float h = finish(p, best, age, amp, i0, uN - 1); hp = max(hp, h); hn = min(hn, h); }
  foam = 0.0;
  if (dTrack < 1e8){
    float wf = 2.0 + 2.2 * ageT;
    foam = 0.55 * ampT * exp(-dTrack * dTrack / (wf * wf)) * exp(-ageT / 0.7) * smoothstep(0.0, 0.15, ageT);
  }
  return vec2(hp + hn, 0.0);
}
void main(){
  vec2 p = gl_FragCoord.xy * uCell;
  float f0, f1, f2; float e = uCell * 0.75;
  float h0 = wave(p, f0).x, hx = wave(p + vec2(e, 0.0), f1).x, hy = wave(p + vec2(0.0, e), f2).x;
  vec2 g = vec2(hx - h0, hy - h0) / e; float hh = h0;
  if (uEnc > 0.5){ g = clamp(g * 0.5 + 0.5, 0.0, 1.0); hh = clamp(hh * 0.5 + 0.5, 0.0, 1.0); } // 8-битный запасной формат
  fragColor = vec4(g, clamp(f0, 0.0, 1.0), hh);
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

  // след: поле наклонов и пены считается в буфере (половина CSS-разрешения), фото читает его с фильтрацией
  const gl = renderer.getContext();
  const half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, stencilBuffer: false, type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  rt.texture.generateMipmaps = false;

  const U = {
    uImg: { value: tex }, uRip: { value: rt.texture }, uFoamT: { value: rt.texture },
    uRes: { value: new THREE.Vector2(1, 1) }, uRipSz: { value: new THREE.Vector2(256, 256) },
    uSimL: { value: new THREE.Vector2(1, 1) }, uSimPad: { value: new THREE.Vector2() }, uHost: { value: new THREE.Vector2(1, 1) },
    uImgA: { value: IMG_A }, uTime: { value: 0 }, uZoom: { value: 1 }, uOct: { value: 3 }, uRipOn: { value: 0 }, uPx: { value: 1 }, uRipK: { value: 1 }, uEnc: { value: half ? 0 : 1 },
    uBob: { value: new THREE.Vector4(0, 1, 0, 0) }, uBob2: { value: new THREE.Vector3() },
  };
  const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT_QUAD, fragmentShader: HERO_FRAG, uniforms: U, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(quad, mat); mesh.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(mesh);

  const wArr = Array.from({ length: WMAX }, () => new THREE.Vector4());
  const rArr = Array.from({ length: WMAX }, () => new THREE.Vector2());
  const WU = { uSz: { value: new THREE.Vector2(4, 4) }, uCell: { value: 2 }, uTime: { value: 0 }, uEnc: U.uEnc, uLive: { value: -1 }, uN: { value: 0 }, uW: { value: wArr }, uR: { value: rArr } };
  const wmat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT_QUAD, fragmentShader: WAKE_FRAG, uniforms: WU, depthTest: false, depthWrite: false });
  const wmesh = new THREE.Mesh(quad, wmat); wmesh.frustumCulled = false;
  const wscene = new THREE.Scene(); wscene.add(wmesh);

  // «лодка» догоняет курсор с ограниченной скоростью; путь хранится точками раз в 1/24 с, ~3 с
  const PHYS = { umax: 330, sinK: 0.3333, life: 3.0, every: 1 / 24 };
  let W = 1, H = 1, dpr = 1, ready = false, shown = false;
  let simOn = false, idle = 0, acc = 0, simT = 0, lastEmit = -1, runId = 0, runDir = null;
  const boat = { x: 0, y: 0, vx: 0, vy: 0, has: false };
  const path = []; // {x, y, t, u, a}
  let target = null, lastMove = 0;

  function clearSim() { path.length = 0; }

  function resize() {
    if (dead) return;
    const r = host.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Q.dpr();
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    U.uRes.value.set(W * dpr, H * dpr); U.uPx.value = dpr;
    const cell = Q.mobile ? 2.5 : (Q.level >= 2 ? 2 : 3);
    const rw = Math.max(16, Math.ceil(W / cell)), rh = Math.max(16, Math.ceil(H / cell));
    rt.setSize(rw, rh); WU.uSz.value.set(rw, rh); WU.uCell.value = cell;
    U.uRipK.value = 32;
    simOn = false; boat.has = false; clearSim(); U.uRipOn.value = 0;
  }

  function pointer(cx, cy) {
    const r = host.getBoundingClientRect();
    if (cx < r.left || cy < r.top || cx > r.right || cy > r.bottom) { target = null; return; }
    target = { x: cx - r.left, y: r.bottom - cy }; // CSS px, ось y вверх
    lastMove = performance.now() / 1000;
    if (!boat.has || !simOn) { boat.x = target.x; boat.y = target.y; boat.vx = boat.vy = 0; boat.has = true; }
    simOn = true; idle = 0;
  }

  // шаг движения «лодки» (Δt = 1/60 с) и запись пути
  function step(dt) {
    const now = performance.now() / 1000;
    if (target && now - lastMove > 0.25) target = null; // курсор замер — лодка тормозит
    let ux = 0, uy = 0;
    if (target) {
      ux = (target.x - boat.x) * 4; uy = (target.y - boat.y) * 4;
      const m = Math.hypot(ux, uy); if (m > PHYS.umax) { ux *= PHYS.umax / m; uy *= PHYS.umax / m; }
    }
    const k = 1 - Math.exp(-dt * 5);
    boat.vx += (ux - boat.vx) * k; boat.vy += (uy - boat.vy) * k;
    boat.x += boat.vx * dt; boat.y += boat.vy * dt;
    simT += dt;
    const sp = Math.hypot(boat.vx, boat.vy);
    if (simT - lastEmit >= PHYS.every) {
      lastEmit = simT;
      // ходы: лодка встала — ход закончен; курс ушёл от начального > ~55° — новый ход с общей точкой стыка
      if (sp < 25) { if (path.length && path[path.length - 1].run === runId) runId++; runDir = null; }
      else {
        const dir = { x: boat.vx / sp, y: boat.vy / sp };
        const last = path[path.length - 1];
        if (!runDir || !last || last.run !== runId) runDir = dir;
        else if (dir.x * runDir.x + dir.y * runDir.y < 0.57) { runId++; runDir = dir; path.push({ ...last, run: runId }); }
        path.push({ x: boat.x, y: boat.y, t: simT, u: sp, a: sstep(15, 120, sp), run: runId });
      }
      while (path.length > WMAX - 1) path.shift();
    }
    while (path.length && simT - path[0].t > PHYS.life) path.shift();
    idle = sp > 3 ? 0 : idle + dt;
  }

  // буфер следа: свежая точка — «нос» лодки (текущее положение), фронты растут со скоростью c = U·sin 19,5°
  function synth() {
    const n = path.length;
    let j = 0;
    for (let i = 0; i < n && j < WMAX - 1; i++, j++) {
      const p = path[i]; const age = simT - p.t;
      wArr[j].set(p.x, p.y, p.t, p.a); rArr[j].set(p.u * PHYS.sinK * age, p.run);
    }
    // «нос» — текущее положение лодки, если ход продолжается
    const live = n && path[n - 1].run === runId && Math.hypot(boat.vx, boat.vy) >= 25;
    if (live) { wArr[j].set(boat.x, boat.y, simT, path[n - 1].a); rArr[j].set(0, runId); j++; }
    WU.uLive.value = live ? runId : -1;
    WU.uN.value = j; WU.uTime.value = simT;
    renderer.setRenderTarget(rt); renderer.render(wscene, cam); renderer.setRenderTarget(null);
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

    // физика следа: фиксированный шаг 1/60 с, не больше трёх шагов за кадр
    if (simOn) {
      acc = Math.min(acc + Math.max(0, dt || 0), 3 / 60);
      while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; }
      synth(); U.uRipOn.value = 1;
      if (idle > PHYS.life + 0.5) { simOn = false; clearSim(); U.uRipOn.value = 0; } // вода успокоилась
    }
    renderer.render(scene, cam);
    if (!shown) {
      shown = true;
      // показать канвас только после первого кадра — фото под ним плавно уходит (CSS .live)
      requestAnimationFrame(() => { canvas.style.opacity = '1'; host.classList.add('live'); });
    }
    return true;
  }

  function setQuality(q) {
    U.uOct.value = q >= 1 ? 3 : 2;
    resize();
  }

  let dead = false;
  function destroy() {
    if (dead) return; dead = true;
    try { renderer.dispose(); tex.dispose(); rt.dispose(); mat.dispose(); wmat.dispose(); quad.dispose(); } catch (e) { /* */ }
    canvas.remove(); host.classList.remove('live');
  }

  // тест-хук: n шагов физики по заданному пути (CSS px от левого верхнего угла), без привязки к fps
  function simulate(n, path) {
    const r = host.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const q = path(i / 60);
      if (q) pointer(r.left + q.x, r.top + q.y); else target = null;
      step(1 / 60);
    }
    synth(); U.uRipOn.value = 1; renderer.render(scene, cam);
    return true;
  }

  const dbg = () => ({ n: path.length, runId, sp: Math.hypot(boat.vx, boat.vy), runs: [...new Set(path.map(q => q.run))], a: path.slice(-5).map(q => +q.a.toFixed(2)), uN: WU.uN.value, simT });
  return { canvas, renderer, resize, render, load, pointer, simulate, dbg, get trail() { return simOn ? Math.round(Math.hypot(boat.vx, boat.vy)) : 0; }, release() { target = null; }, setQuality, destroy, get ready() { return ready; } };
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
// тонкие перистые облака у горизонта, подсвеченные солнцем (amt — плотность)
vec3 clouds(vec3 c, vec3 d, float amt){
  float y = d.y;
  if (y > 0.0){
    float sd = dot(d, uSun);
    vec2 cp = d.xz / (y + 0.06);
    float n = fbm(cp * vec2(0.55, 1.9) + vec2(uTime * 0.004, 0.0));
    float cl = smoothstep(0.52, 0.82, n) * smoothstep(0.005, 0.05, y) * (1.0 - smoothstep(0.18, 0.45, y)) * amt;
    float lit = pow(max(sd, 0.0), 6.0);
    vec3 shade = uZen * 0.75 + uHor * 0.12;
    vec3 litC = uSunCol * (1.7 * uSunI) + uGlow * uGlowAmt * 0.5 + vec3(0.06, 0.07, 0.09) * uMoonI;
    vec3 cc = mix(shade, litC, clamp(lit * 0.85 + 0.12 * uSunI + 0.08, 0.0, 1.0));
    c = mix(c, cc, cl * 0.7);
  }
  return c;
}
vec3 sky(vec3 d, bool detail){
  vec3 c = skyBase(d);
  float y = d.y;
  float sd = dot(d, uSun);
  // солнечный диск
  c += uSunCol * uSunI * smoothstep(0.99994, 0.999965, sd) * mix(3.5, 14.0, smoothstep(0.0, 0.14, uSun.y));
  c = clouds(c, d, uCloud);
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
  // только неподвижный дизеринг ±1/255 против полос — никакого «зерна», которое мерцает по пикселям
  float gr = hash12(fc) + hash12(fc + 71.3) - 1.0;
  return c + gr * (1.0 / 255.0);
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

const NW = 6;
// Мелкая рябь — не 30 синусов в каждом пикселе (они давали «пиксельный» шум и муар), а две бесшовные карты
// наклонов, которые каждый кадр считает видеокарта: 4 канала = (наклон x, наклон z, x², z²) — моменты LEAN mapping.
// У карт есть mip-уровни и анизотропная фильтрация: вдали рябь честно усредняется, а её разброс уходит
// в шероховатость блика — солнечная дорожка становится мягкой полосой искр, а не солью из пикселей.
const NK = 48;
const TILE_A = 8.5, TILE_B = 31; // метров на плитку: A — рябь 2,8 м…15 см, B — чоп 7,7…1 м
const GEN_FRAG = /* glsl */`
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec4 uK[${NK}]; uniform float uN, uRes;
void main(){
  vec2 p = gl_FragCoord.xy / uRes;
  vec2 s = vec2(0.0);
  for (int i = 0; i < ${NK}; i++){
    if (float(i) >= uN) break;
    vec4 w = uK[i]; // (m, n) — целые числа волн на плитку (бесшовно), z — амплитуда наклона, w — фаза
    s += normalize(w.xy) * (w.z * cos(6.2831853 * dot(w.xy, p) + w.w));
  }
  o = vec4(s * 0.5 + 0.5, s * s);
}`;
const WATER_VERT = /* glsl */`
precision highp float;
in vec3 position;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec4 uW[${NW}]; uniform float uT, uGridN;
out vec3 vWp; out vec2 vG;
float gridStep(float x){ return 2200.0 * 2.4 * pow(max(abs(x), 0.01) / 2200.0, 1.4 / 2.4) * 2.0 / uGridN; }
void main(){
  vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
  vec2 g = p.xz; vec3 o = vec3(0.0);
  // вдали вершины редкие: волны короче пары шагов сетки не двигают вершины (иначе «зубцы» и мерцание)
  float st = max(gridStep(g.x), gridStep(g.y));
  for (int i = 0; i < ${NW}; i++){
    vec4 w = uW[i]; float k = 6.28318 / w.w; float c = sqrt(9.8 / k);
    float f = k * (dot(w.xy, g) - c * uT); float a = w.z / k * (1.0 - smoothstep(w.w * 0.25, w.w * 0.5, st));
    o.x += w.x * a * cos(f); o.z += w.y * a * cos(f); o.y += a * sin(f);
  }
  p += o; vWp = p; vG = g;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const WATER_FRAG = /* glsl */`
precision highp float;
in vec3 vWp; in vec2 vG; out vec4 fragColor;
uniform vec4 uW[${NW}]; uniform float uT, uFog, uRough, uRipK, uBias, uAn, uQ;
uniform sampler2D uNA, uNB;
uniform vec3 uCam, uBoat; uniform float uBoatL;
${SKY_GLSL}
// один слой карты: средний наклон и дисперсия (из mip-уровня) в мировых осях.
// Градиенты задаём сами: у горизонта пиксель вытянут в 30–100 раз, а железо фильтрует максимум 16× —
// остаток превращался в шум. Поэтому вытянутость ограничена 8× (дальше — честное размытие), bias — запас.
void layer(sampler2D t, vec2 g, vec2 gx, vec2 gy, float ang, float sc, vec2 off, float gain, float bias, inout vec2 m, inout vec2 v){
  float c = cos(ang), s = sin(ang);
  mat2 M = mat2(c, s, -s, c) * sc;
  vec2 dx = M * gx * bias, dy = M * gy * bias;
  float lx = length(dx), ly = length(dy);
  if (ly > uAn * lx) dx *= ly / (uAn * max(lx, 1e-8)); else if (lx > uAn * ly) dy *= lx / (uAn * max(ly, 1e-8));
  vec4 e = textureGrad(t, M * g + off, dx, dy);
  vec2 mt = e.xy * 2.0 - 1.0; vec2 vt = max(e.zw - mt * mt, 0.0);
  m += gain * vec2(c * mt.x + s * mt.y, -s * mt.x + c * mt.y);
  v += gain * gain * vec2(c * c * vt.x + s * s * vt.y, s * s * vt.x + c * c * vt.y);
}
// Бекман в пространстве наклонов (LEAN): ширина блика = разброс наклонов внутри пикселя
float beck(vec3 V, vec3 L, vec2 m, vec2 v){
  vec3 H = normalize(V + L); if (H.y <= 0.0) return 0.0;
  vec2 d = -H.xz / H.y - m;
  float h2 = H.y * H.y;
  return exp(-0.5 * (d.x * d.x / v.x + d.y * d.y / v.y)) / (6.28318 * sqrt(v.x * v.y) * h2 * h2);
}
// отражение неба по наклону: луч вниз (в склон соседней волны) — темнее, а не второе небо
vec3 envR(vec3 V, vec2 s){
  vec3 r = reflect(-V, normalize(vec3(-s.x, 1.0, -s.y)));
  vec3 c = skyBase(vec3(r.x, abs(r.y), r.z));
  return r.y >= 0.0 ? c : c * mix(1.0, 0.5, smoothstep(0.0, 0.12, -r.y));
}
void main(){
  vec2 g = vG;
  vec3 dp = vWp - uCam; float dist = length(dp);
  vec3 V = -dp / dist;
  vec2 gx = dFdx(g), gy = dFdy(g);
  vec2 fwv = abs(gx) + abs(gy); float fw = max(fwv.x, fwv.y);
  // крупные волны Герстнера: средний наклон; если волна мельче пикселя ВДОЛЬ своего направления — только в шероховатость
  // капиллярная рябь мельче карт (Кокс–Манк): поперёк ветра почти как вдоль — дорожка солнца шире и ровнее
  vec3 n = vec3(0.0, 1.0, 0.0); float crest = 0.0; vec2 var = uRough * vec2(1.8, 1.0);
  for (int i = 0; i < ${NW}; i++){
    vec4 w = uW[i]; float k = 6.28318 / w.w; float c = sqrt(9.8 / k);
    float f = k * (dot(w.xy, g) - c * uT);
    float fk = abs(dot(w.xy, gx)) + abs(dot(w.xy, gy));
    float fade = 1.0 - smoothstep(0.15, 0.45, fk / w.w);
    n.x -= w.x * w.z * cos(f) * fade; n.z -= w.y * w.z * cos(f) * fade; n.y -= w.z * sin(f) * 0.6 * fade;
    crest += w.z * sin(f) * fade;
    float r = w.z * w.z * 0.5 * (1.0 - fade); var += r * w.xy * w.xy;
  }
  vec2 m = -n.xz / n.y;
  // рябь: карты наклонов (B — зыбь 15…1,5 м, A — рябь), повороты малые — гребни остаются длинными, поперёк взгляда
  float near = 1.0 - smoothstep(150.0, 400.0, dist);
  vec2 gw = g + near * vec2(sin(g.y * 0.11 + uT * 0.05) + 0.5 * sin(g.x * 0.07 - g.y * 0.05), cos(g.x * 0.09 - uT * 0.04) + 0.5 * cos(g.y * 0.06 + g.x * 0.04)) * 0.9;
  float gust = mix(1.0, 0.6 + 0.8 * vnoise(g * 0.018 + vec2(uT * 0.025, -uT * 0.01)), near);
  layer(uNB, g, gx, gy, 0.0, 1.0 / ${TILE_B.toFixed(1)}, vec2(0.0), 1.0, uBias, m, var);
  layer(uNA, gw, gx, gy, 0.22, 1.0 / ${TILE_A.toFixed(1)}, vec2(0.31, 0.77), uRipK * 0.8 * gust, uBias, m, var);
  if (uQ > 0.5) layer(uNA, gw, gx, gy, -0.3, 0.71 / ${TILE_A.toFixed(1)}, vec2(0.62, 0.13), uRipK * 0.55 * gust, uBias, m, var);
  var += 0.0012 * smoothstep(0.05, 0.8, fw); // вдали искры мягче пикселя
  var = min(var, vec2(0.12));
  n = normalize(vec3(-m.x, 1.0, -m.y));
  vec2 sd = sqrt(var);

  float ndv = max(dot(n, V), 1e-3);
  // Френель (Шлик, n = 1,33 → F0 = 0,02); у шероховатой воды на скользящих углах чуть меньше (затенение микрогранями)
  float fres = 0.02 + 0.98 * pow(1.0 - ndv, 5.0) / (1.0 + 4.0 * (sd.x + sd.y));
  // отражение неба размыто по разбросу наклонов: вдоль взгляда (z) важнее всего
  vec2 sdc = min(sd, vec2(0.3));
  vec3 refl;
  if (uQ > 1.5) refl = 0.25 * (envR(V, m + vec2(sdc.x, 0.0)) + envR(V, m - vec2(sdc.x, 0.0)) + envR(V, m + vec2(0.0, sdc.y)) + envR(V, m - vec2(0.0, sdc.y)));
  else refl = 0.5 * (envR(V, m + vec2(0.0, sdc.y)) + envR(V, m - vec2(0.0, sdc.y)));
  // облака — по зеркалу гладкой воды (их шум, отражённый рябью, давал «соль» из пикселей), слабее там, где вода шершавая
  vec3 Rf = vec3(-V.x, abs(V.y), -V.z);
  refl = mix(refl, clouds(refl, Rf, uCloud), 0.4 * (1.0 - smoothstep(0.05, 0.25, sd.y)));
  // тело воды: почти чёрная глубина + свет сквозь тонкие гребни против солнца (зелёно-бирюзовый)
  vec3 amb = uZen * 0.6 + uHor * 0.4;
  vec3 body = amb * vec3(0.025, 0.06, 0.07);
  vec2 sh = normalize(uSun.xz + 1e-5); float back = pow(max(dot(-V.xz, sh), 0.0), 4.0);
  float thin = smoothstep(0.0, 0.12, crest) * smoothstep(-0.02, 0.2, m.y);
  body += uSunCol * uSunI * thin * back * vec3(0.06, 0.16, 0.13) * 0.35 * smoothstep(-0.02, 0.05, uSun.y) * near;
  vec3 col = mix(body, refl, fres);

  // солнечная дорожка (Бекман по моментам наклонов): у камеры — отдельные искры, к горизонту — сплошной столб
  float vis = smoothstep(-0.015, 0.006, uSun.y);
  vec3 Hs = normalize(V + uSun);
  float Fs = 0.02 + 0.98 * pow(1.0 - max(dot(Hs, V), 0.0), 5.0);
  float spec = beck(V, uSun, m, var) * Fs / (4.0 * max(ndv, 0.1));
  spec = 4.5 * (1.0 - exp(-spec * 1.6 / 4.5)); // мягкий потолок: искры яркие, но без плоских белых пятен с рваным краем
  col += mix(uSunCol * vec3(1.0, 0.82, 0.55), vec3(1.0, 0.9, 0.7), smoothstep(1.5, 4.5, spec)) * uSunI * vis * spec; // хвост — цвета солнца, ядро — тёплое белое
  // лунная дорожка
  vec3 Hm = normalize(V + uMoon);
  float Fm = 0.02 + 0.98 * pow(1.0 - max(dot(Hm, V), 0.0), 5.0);
  float mspec = beck(V, uMoon, m, var) * Fm / (4.0 * max(ndv, 0.1));
  mspec = 6.0 * (1.0 - exp(-mspec / 6.0));
  col += vec3(0.75, 0.8, 0.92) * uMoonI * uMoonI * smoothstep(-0.02, 0.02, uMoon.y) * mspec * 0.16;

  // отражение огней далёкой яхты
  if (uBoatL > 0.0){
    vec3 tb = uBoat - uCam; float bd = length(tb.xz);
    vec2 bdir = tb.xz / bd;
    float along = dot(dp.xz, bdir);
    float lat = abs(dp.x * bdir.y - dp.z * bdir.x) * (bd / max(along, 1.0));
    float streak = exp(-lat * lat / 9.0) * smoothstep(bd * 0.55, bd * 0.97, along) * (1.0 - smoothstep(bd * 0.995, bd * 1.002, along));
    float flick = 0.4 + 0.6 * smoothstep(0.3, 0.8, vnoise(vec2(along * 0.9, uT * 2.0 + lat)));
    flick = mix(flick, 0.7, smoothstep(0.4, 1.2, fwidth(along) * 0.9));
    col += vec3(1.0, 0.62, 0.3) * streak * flick * uBoatL * 0.6;
  }

  // дымка к горизонту — цвет неба у горизонта в этом направлении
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
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 4000);
  // вода не должна быть «пиксельной»: холст всегда в родном разрешении экрана (Windows 100/125/150 % — без растяжения),
  // только на экранах 2× и выше при самом слабом качестве — 1,5×. Экономим на шейдере, а не на пикселях; ниже 1 — никогда.
  const oceanDpr = () => { const d = window.devicePixelRatio || 1; return Math.max(1, Math.min(d, Q.level >= 1 ? 2 : 1.5)); };
  camera.rotation.order = 'YXZ';

  const waves = [];
  const wdef = [[18, 0.085, 34], [-14, 0.075, 21], [31, 0.065, 13.5], [-36, 0.055, 9.2], [8, 0.05, 6.1], [-24, 0.045, 4.2]];
  wdef.forEach(([deg, st, L]) => { const a = (deg + 180) * Math.PI / 180; waves.push(new THREE.Vector4(Math.sin(a), Math.cos(a), st, L)); });
  // бесшовные карты ряби: целые волновые векторы на плитку, направления всё шире вокруг ветра (детерминированно)
  let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  function tileWaves(tile, cmin, cmax, rms, spread0, spread1) {
    const out = [], used = new Set();
    for (let tries = 0; out.length < NK && tries < 4000; tries++) {
      const u = rnd(); const c = cmin * Math.pow(cmax / cmin, u);
      const a = (190 + (rnd() * 2 - 1) * (spread0 + (spread1 - spread0) * u)) * Math.PI / 180;
      const m = Math.round(Math.sin(a) * c), n = Math.round(Math.cos(a) * c);
      const key = m + ',' + n; if ((!m && !n) || used.has(key)) continue; used.add(key);
      const k = TAU * Math.hypot(m, n) / tile;
      out.push({ m, n, amp: 0.6 + 0.8 * rnd(), ph: rnd() * TAU, om: Math.sqrt(9.8 * k + 0.074 * k * k * k / 1000) });
    }
    const s = Math.sqrt(out.reduce((q, w) => q + w.amp * w.amp / 2, 0)); out.forEach(w => { w.amp *= rms / s; });
    return out;
  }
  const genCam = new THREE.Camera(), quad = new THREE.PlaneGeometry(2, 2);
  const half = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  function makeTile(tile, cmin, cmax, rms, spread0, spread1) {
    const waves = tileWaves(tile, cmin, cmax, rms, spread0, spread1);
    const U = { uK: { value: Array.from({ length: NK }, () => new THREE.Vector4()) }, uN: { value: waves.length }, uRes: { value: 512 } };
    const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT_QUAD, fragmentShader: GEN_FRAG, uniforms: U, depthTest: false, depthWrite: false });
    const sc = new THREE.Scene(); const me = new THREE.Mesh(quad, mat); me.frustumCulled = false; sc.add(me);
    const rt = new THREE.WebGLRenderTarget(512, 512, {
      type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false,
      wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter,
      generateMipmaps: true, anisotropy: aniso, colorSpace: THREE.NoColorSpace,
    });
    let n = waves.length;
    return {
      rt, mat,
      setQuality(size, count) { n = Math.min(count, waves.length); U.uN.value = n; U.uRes.value = size; if (rt.width !== size) rt.setSize(size, size); },
      update(t) {
        const f = Math.sqrt(waves.length / n); // меньше волн — та же общая «рябь»
        for (let i = 0; i < n; i++) { const w = waves[i]; let ph = (w.ph - w.om * t) % TAU; U.uK.value[i].set(w.m, w.n, w.amp * f, ph); }
        renderer.setRenderTarget(rt); renderer.render(sc, genCam);
      },
      dispose() { rt.dispose(); mat.dispose(); },
    };
  }
  const tileA = makeTile(TILE_A, 3, 56, 0.13, 30, 90);
  const tileB = makeTile(TILE_B, 4, 30, 0.16, 15, 45);
  let genT = -1, genSkip = 0;

  const S = {
    uZen: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() },
    uSun: { value: new THREE.Vector3(0, 0.1, -1) }, uMoon: { value: new THREE.Vector3(0, -0.1, -1) },
    uGlowAmt: { value: 1 }, uSunI: { value: 1 }, uMoonI: { value: 0 }, uStars: { value: 0 }, uTime: { value: 0 }, uCloud: { value: 1 }, uExp: { value: 1 },
    uW: { value: waves }, uT: { value: 0 }, uFog: { value: 0.0016 }, uGridN: { value: 1 }, uRough: { value: 0.005 }, uRipK: { value: 1 }, uBias: { value: 1.0 }, uAn: { value: 8 }, uQ: { value: 2 },
    uNA: { value: tileA.rt.texture }, uNB: { value: tileB.rt.texture },
    uCam: { value: new THREE.Vector3() }, uBoat: { value: new THREE.Vector3() }, uBoatL: { value: 0 },
  };

  const skyGeo = new THREE.SphereGeometry(1, 48, 24);
  const skyMat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: S, side: THREE.BackSide, depthWrite: false, depthTest: false });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat); skyMesh.scale.setScalar(1500); skyMesh.renderOrder = -1; skyMesh.frustumCulled = false;
  scene.add(skyMesh);

  const gridN = Q.mobile ? 180 : 300;
  let waterGeo = waterGeometry(gridN); S.uGridN.value = gridN;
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
    const d = oceanDpr(); renderer.setPixelRatio(d); renderer.setSize(W, H, false);
    if (window.__salitre) Object.assign(window.__salitre, { oceanDpr: d, oceanQ: Q.level, oceanCanvas: canvas.width + '×' + canvas.height, oceanCss: W + '×' + H });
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
    // карты ряби: пересчёт на видеокарте (на слабом качестве — через кадр)
    if (t !== genT && !(Q.level === 0 && (genSkip++ & 1))) { genT = t; tileA.update(t); tileB.update(t); renderer.setRenderTarget(null); }
    renderer.render(scene, camera);
    if (!shown) { shown = true; requestAnimationFrame(() => { canvas.style.opacity = '1'; host.classList.add('live'); }); }
    return true;
  }

  function setQuality(q) {
    const size = q >= 1 ? 512 : 256;
    tileA.setQuality(size, q >= 2 ? NK : q === 1 ? 32 : 20); tileB.setQuality(size, q >= 2 ? NK : q === 1 ? 28 : 16);
    S.uQ.value = q; genT = -1;
    resize();
  }

  let dead = false;
  function destroy() {
    if (dead) return; dead = true;
    try { tileA.dispose(); tileB.dispose(); quad.dispose(); renderer.dispose(); skyGeo.dispose(); waterGeo.dispose(); boatGeo.dispose(); skyMat.dispose(); waterMat.dispose(); boatMat.dispose(); } catch (e) { /* */ }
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
  // у каждой части своё качество: тяжёлый первый экран не должен «портить» закат (раньше общий q падал из-за героя)
  const mkQ = () => { const o = { mobile, q: 2, get level() { return o.q; }, dpr: () => Math.min(window.devicePixelRatio || 1, o.q >= 2 ? cap : o.q === 1 ? 1 : 0.75) }; return o; };
  const Qh = mkQ(), Qo = mkQ();

  const parts = [];
  const vis = new Map();
  let H = null, O = null;
  state.simulate = (n, path) => (H ? H.simulate(n, path) : false);
  state.dbg = () => (H ? H.dbg() : null);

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
      H = createHero(hero, Qh); H._Q = Qh;
      guard('hero', hero, H);
      const h = H;
      h.load().then(() => { if (!h._killed) state.hero = 'gl'; }).catch(e => { warn('hero', e && e.message); kill(h); });
    } catch (e) { warn('hero', e && e.message); if (H) kill(H); H = null; state.hero = 'off'; }
  }
  if (ocean) {
    try { O = createOcean(ocean, Qo); O._Q = Qo; guard('ocean', ocean, O); state.ocean = 'gl'; }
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

  function setPartQ(p, n) { p._Q.q = clamp(n | 0, 0, 2); try { p.setQuality(p._Q.q); } catch (e) { /* */ } }
  function setQ(n) {
    q = clamp(n | 0, 0, 2); state.quality = q;
    parts.forEach(p => setPartQ(p, q));
  }
  setQ(2);

  let visKey = '', raf = 0, alive = true, paused = false, pausedAt = 0, t0 = performance.now(), last = 0, acc = 0, frames = 0, slow = 0, fast = 0, fpsAcc = 0, fpsN = 0, cool = 0;
  function frame(now) {
    if (!alive || paused) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = 0; return; }
    const rdt = last ? (now - last) / 1000 : 0; last = now; // реальное время кадра — для замеров
    const dt = Math.min(0.1, rdt);
    // тест-хук: window.__salitre.time = число → время сцены заморожено (для скриншотов)
    const t = typeof state.time === 'number' ? state.time : (now - t0) / 1000;
    let drew = false; const on = [];
    for (const p of parts) {
      if (!vis.get(p)) continue;
      try { if (p.render(t, dt)) { drew = true; on.push(p); } } catch (e) { warn('render', e && e.message); }
    }
    // сменился набор видимых частей — замер заново (медленные кадры героя не снижают качество заката)
    const key = on.map(p => parts.indexOf(p)).join();
    if (key !== visKey) { visKey = key; acc = 0; frames = 0; slow = 0; fast = 0; }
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
      if (avg > 1 / 40) { slow++; fast = 0; if (slow >= 2 && on.some(p => p._Q.q > 0)) { on.forEach(p => setPartQ(p, p._Q.q - 1)); slow = 0; cool = 20; } }
      else { slow = 0; if (avg < 1 / 54) { fast++; if (fast >= 3 && on.some(p => p._Q.q < 2)) { on.forEach(p => setPartQ(p, p._Q.q + 1)); fast = 0; cool = 20; } } else fast = 0; }
      state.quality = Math.min(Qh.q, Qo.q); state.heroQ = Qh.q; state.oceanQ = Qo.q;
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
