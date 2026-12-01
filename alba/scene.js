// ALBA — единая WebGL-сцена: стеклянный флакон, облако частиц, кинокамера по прокрутке.
// Один рендерер на всю страницу. Управляется из app.js через возвращаемый объект.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

// Палитры неба: верх, середина, низ, свечение рассвета, сила свечения
const PAL = {
  night:  ['#070C1C', '#101C38', '#1E2446', '#E08A5E', 1.0],
  violet: ['#0A0A1D', '#1F1838', '#3B2446', '#E99464', 0.95],
  rose:   ['#110A1B', '#2C1430', '#4A2236', '#F2A27E', 0.8],
  sea:    ['#03101C', '#08263A', '#0E3B50', '#A6D8D6', 0.6],
  cedar:  ['#0D0806', '#20130C', '#3A2210', '#DE8F48', 0.8],
  deep:   ['#0A0B16', '#161229', '#25192F', '#EAAA68', 0.9],
  card:   ['#15111D', '#1C1626', '#2B1F31', '#D9935C', 0.65],
};

// Ключевые кадры = разделы страницы (data-k в разметке)
// cam/tgt — камера и точка взгляда; shift — сдвиг объекта в кадре (широкий / узкий экран, в долях NDC)
const KEYS = [
  { cam: [0, 0.22, 6.4],   tgt: [0, 0.22, 0],     shift: [0, 0],     shiftN: [0, 0.16], zN: 1.12, shape: 0, dis: 0, pal: 'night' },
  { cam: [2.3, 1.0, 4.7],  tgt: [0, 0.3, 0],      shift: [0.36, 0],  shiftN: [0, 0.42], zN: 1.3, shape: 1, dis: 1, pal: 'violet' },
  { cam: [0.35, 4.3, 4.3], tgt: [0, -0.3, 0],    shift: [0.34, 0],  shiftN: [0, 0.44], zN: 1.45, shape: 2, dis: 1, pal: 'rose' },
  { cam: [-3.1, 0.55, 4.9], tgt: [0.4, -0.55, -0.6], shift: [0.3, 0], shiftN: [0, 0.36], zN: 1.15, shape: 3, dis: 1, pal: 'sea' },
  { cam: [0.5, 2.7, 4.5],  tgt: [0, 0.35, 0],     shift: [0.34, 0],  shiftN: [0, 0.44], zN: 1.35, shape: 4, dis: 1, pal: 'cedar' },
  { cam: [-0.7, 0.45, 5.9], tgt: [0, 0.3, 0],     shift: [0.38, 0],  shiftN: [0, 0.6], zN: 2.9, shape: 5, dis: 0, pal: 'deep' },
  { cam: [0, 0.4, 9.5],    tgt: [0, 0.3, 0],      shift: [0, 0],     shiftN: [0, 0],    shape: 0, dis: 1, pal: 'deep' },
];

// Цвета частиц по формам (по 3 на форму: тон 0 → 0.5 → 1)
const SHAPE_COLORS = [
  ['#FFE4BE', '#EDB57E', '#FFFFFF'], // пыль
  ['#FFF3E4', '#F2C482', '#FF9B40'], // силуэт флакона
  ['#FFF8F0', '#F5AE9A', '#FFC24A'], // азахар
  ['#2A7EA6', '#8DD7DC', '#F4FCFF'], // море
  ['#F6C083', '#A9572A', '#D2C8DF'], // кедр и дым
  ['#FFF3E4', '#F2C482', '#FF9B40'], // ореол (цвет считается из смеси)
];
const NOTE_PART = ['#FFCB52', '#F9D4C6', '#C86E30', '#6CCAD2'];   // частицы: цитрус, цветы, дерево, море
const NOTE_LIQ = ['#F2B21E', '#E9A2A6', '#8A3608', '#3FA79C'];    // жидкость

const NOISE_GLSL = /* glsl */`
float aHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float aNoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(aHash(i), aHash(i + vec3(1,0,0)), f.x), mix(aHash(i + vec3(0,1,0)), aHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(aHash(i + vec3(0,0,1)), aHash(i + vec3(1,0,1)), f.x), mix(aHash(i + vec3(0,1,1)), aHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

// ---------- Генерация форм частиц ----------
function buildShapes(N, seed = 7) {
  let s = seed >>> 0;
  const R = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const G = () => { let u = 0; while (!u) u = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * R()); };
  const P = Array.from({ length: 6 }, () => new Float32Array(N * 3));
  const T = Array.from({ length: 6 }, () => new Float32Array(N));
  const rnd = new Float32Array(N * 4);
  const put = (k, i, x, y, z, t) => { const o = i * 3; P[k][o] = x; P[k][o + 1] = y; P[k][o + 2] = z; T[k][i] = t; };

  // кольца кедра: неравные годовые кольца
  const rings = []; let rr = 0.07; while (rr < 1.95) { rings.push(rr); rr += 0.045 + R() * 0.075; }
  const ROWS = N > 60000 ? 150 : 84;
  const BS = 0.82, BY = -0.2; // масштаб и сдвиг флакона (как у меша)

  for (let i = 0; i < N; i++) {
    rnd[i * 4] = R(); rnd[i * 4 + 1] = R(); rnd[i * 4 + 2] = R(); rnd[i * 4 + 3] = R();

    // 0 — золотая пыль, медленно поднимается
    put(0, i, (R() - 0.5) * 16, (R() - 0.5) * 7, -9 + R() * 11.5, R() * 0.5);

    // 1 — силуэт флакона
    {
      const r = R(); let x, y, z, t;
      if (r < 0.6) {
        const ux = G(), uy = G(), uz = G(), p = 8;
        const n = Math.pow(Math.abs(ux) ** p + Math.abs(uy) ** p + Math.abs(uz) ** p, 1 / p) || 1;
        x = ux / n * 0.75; y = uy / n * 1.0 - 0.15; z = uz / n * 0.5; t = R() * 0.18;
      } else if (r < 0.76) {
        x = (R() * 2 - 1) * 0.55; z = (R() * 2 - 1) * 0.31;
        y = R() < 0.3 ? 0.55 + G() * 0.006 : -0.81 + R() * 1.36; t = 0.88 + R() * 0.12;
      } else if (r < 0.8) {
        const a = R() * TAU, rad = 0.2 + R() * 0.04; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = 0.85 + R() * 0.22; t = 0.12;
      } else if (r < 0.82) {
        const a = R() * TAU; x = Math.cos(a) * 0.28; z = Math.sin(a) * 0.28; y = 1.02 + R() * 0.2; t = 0.55;
      } else if (r < 0.96) {
        const a = R() * TAU, rim = R() < 0.5; const rad = rim ? 0.55 : 0.55 * Math.sqrt(R());
        x = Math.cos(a) * rad; y = 1.72 + Math.sin(a) * rad; z = rim ? (R() - 0.5) * 0.22 : (R() < 0.5 ? -0.11 : 0.11); t = 0.42 + R() * 0.16;
      } else {
        const a = R() * TAU, b = Math.acos(2 * R() - 1), rad = 1.7 + R() * 1.0;
        x = Math.sin(b) * Math.cos(a) * rad; y = Math.cos(b) * rad + 0.3; z = Math.sin(b) * Math.sin(a) * rad; t = 0.5;
      }
      put(1, i, x * BS, y * BS + BY, z * BS, t);
    }

    // 2 — цветок апельсина (азахар): 5 мясистых лепестков, тычинки, пыльца
    {
      const r = R(); let x, y, z, t;
      if (r < 0.72) {
        const k = Math.floor(R() * 5); const u = R(); const e = R();
        const v = e < 0.2 ? (R() < 0.5 ? -1 : 1) * (1 - R() * 0.07) : e < 0.27 ? G() * 0.03 : R() * 2 - 1;
        const q = (u - 0.48) / 0.52; const W = 0.46 * Math.pow(Math.max(0, 1 - q * q), 0.62) * (1 - 0.18 * u);
        const lx = 0.13 + u * 1.75, ly = v * W;
        const h = 0.52 * Math.pow(u, 1.6) - 0.5 * Math.max(0, u - 0.72) ** 2 - 0.1 * v * v * u + 0.03 * Math.sin(u * 9 + k);
        const a = k * TAU / 5 + 0.12 * Math.sin(k * 3.1);
        x = lx * Math.cos(a) - ly * Math.sin(a); z = lx * Math.sin(a) + ly * Math.cos(a); y = h;
        t = clamp(0.44 * Math.pow(1 - u, 2.4) + (e < 0.2 ? 0.08 : 0.02), 0, 0.46);
      } else if (r < 0.87) {
        const j = Math.floor(R() * 22); const a = j / 22 * TAU + 0.2; const len = 0.55 + 0.22 * Math.abs(Math.sin(j * 12.9));
        if (R() < 0.38) { const rad = 0.42; x = Math.cos(a) * rad + G() * 0.025; z = Math.sin(a) * rad + G() * 0.025; y = len + G() * 0.025; t = 1.0; }
        else { const q = R(); const rad = 0.08 + q * 0.34; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = q * len; t = 0.72; }
      } else if (r < 0.9) {
        const q = R(); x = G() * 0.03; z = G() * 0.03; y = q * 0.8; t = 0.8;
      } else {
        const a = R() * TAU, rad = 1.3 + R() * 1.9; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = (R() - 0.3) * 1.8; t = 0.92;
      }
      put(2, i, x, y - 0.35, z, t);
    }

    // 3 — Средиземное море: тонкие строки поверхности + брызги
    if (R() < 0.93) {
      const row = Math.floor(R() * ROWS);
      put(3, i, -6.5 + R() * 13, -0.75, -5 + row / (ROWS - 1) * 7.5 + G() * 0.004, R() * 0.22);
    } else {
      put(3, i, -6.5 + R() * 13, -0.75, -5 + R() * 7.5, 0.985);
    }

    // 4 — срез кедра с годовыми кольцами и нить дыма
    {
      const r = R(); let x, y, z, t;
      if (r < 0.56) {
        const k = Math.floor(R() * rings.length), a = R() * TAU;
        const rad = rings[k] * (1 + 0.035 * Math.sin(3 * a + k * 0.7) + 0.018 * Math.sin(7 * a + k)) + G() * 0.006;
        x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = -0.45 + G() * 0.004; t = k % 2 ? 0.42 : 0.1 + R() * 0.08;
      } else if (r < 0.64) {
        const a = R() * TAU, rad = 1.98 + R() * 0.12; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = -0.45; t = 0.47;
      } else if (r < 0.75) {
        const a = R() * TAU, rad = 2.1 + G() * 0.01; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = -0.45 - R() * 0.8; t = 0.46;
      } else {
        x = G() * 0.12; z = G() * 0.12; y = 0; t = 0.99;
      }
      put(4, i, x, y, z, t);
    }

    // 5 — ореол вокруг флакона (раздел «Состав»)
    {
      let x, y, z;
      if (R() < 0.8) { const a = R() * TAU, rad = 1.9 + G() * 0.2; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = 0.2 + G() * 0.08; }
      else { const a = R() * TAU, rad = 1.0 + R() * 0.55; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = -1.1 + R() * 3.0; }
      const c = Math.cos(0.28), sn = Math.sin(0.28); // наклон кольца
      put(5, i, x, y * c - z * sn, y * sn + z * c, R());
    }
  }
  return { P, T, rnd };
}

// ---------- Шейдеры частиц ----------
const PARTICLE_VS = /* glsl */`
attribute vec3 aP1; attribute vec3 aP2; attribute vec3 aP3; attribute vec3 aP4; attribute vec3 aP5;
attribute vec4 aRnd; attribute vec3 aT0; attribute vec3 aT1;
uniform int uFrom; uniform int uTo; uniform float uT;
uniform float uTime, uPR, uSize, uAspect, uTanHalf, uBurst, uDrift, uAlpha;
uniform vec4 uMix;
#define WAKE_N 12
uniform vec4 uWakeA[WAKE_N]; // xy — точка следа (NDC), zw — направление движения (единичный, в долях высоты)
uniform vec2 uWakeB[WAKE_N]; // x — сила (∝ скорости, гаснет со временем), y — ширина (растёт с возрастом → V-образный след)
uniform vec3 uC[18]; uniform vec3 uNote[4]; uniform float uBright[6];
varying vec3 vCol; varying float vA;

vec3 getP(int s){ if(s==0) return position; if(s==1) return aP1; if(s==2) return aP2; if(s==3) return aP3; if(s==4) return aP4; return aP5; }
float getT(int s){ if(s==0) return aT0.x; if(s==1) return aT0.y; if(s==2) return aT0.z; if(s==3) return aT1.x; if(s==4) return aT1.y; return aT1.z; }
float waveH(vec2 q, float t){
  return 0.28*sin(q.x*0.9 + q.y*0.35 + t*0.9) + 0.14*sin(q.x*1.7 - q.y*0.9 + t*1.35) + 0.055*sin(q.x*3.1 + q.y*2.3 + t*2.1);
}
vec3 ramp(int s, float tone){
  vec3 a = uC[s*3], b = uC[s*3+1], c = uC[s*3+2];
  return tone < 0.5 ? mix(a, b, tone*2.0) : mix(b, c, (tone-0.5)*2.0);
}
// положение + цвет + прозрачность точки в форме s (с анимацией формы)
vec3 shape(int s, out vec3 col, out float a){
  vec3 p = getP(s); float tone = getT(s); a = uBright[s];
  if (s == 0) {
    float y = mod(p.y + 3.5 + uTime*0.05*(0.35 + aRnd.x), 7.0);
    a *= smoothstep(0.0, 0.8, y) * smoothstep(7.0, 6.2, y);
    p.y = y - 3.5;
  } else if (s == 3) {
    float h = waveH(p.xz, uTime);
    if (tone > 0.97) { float k = fract(aRnd.x + uTime*0.18); p.y += h + max(0.0, h - 0.12)*2.5*k + 0.05; a *= (1.0 - k) * step(0.1, h); }
    else p.y += h;
    tone = clamp(tone + (h + 0.22)*1.05, 0.0, 1.0);
  } else if (s == 4 && tone > 0.97) {
    float k = fract(aRnd.x + uTime*0.035);
    float sw = (0.08 + k*0.8);
    p.x = p.x*(0.4 + k*2.2) + sin(k*5.5 + uTime*0.5 + aRnd.y*1.5)*sw;
    p.z = p.z*(0.4 + k*2.2) + cos(k*4.0 + uTime*0.4)*sw*0.6;
    p.y = -0.45 + k*3.9;
    a *= smoothstep(0.0, 0.08, k) * (1.0 - k) * 0.75;
  } else if (s == 5) {
    float th = atan(p.z, p.x) + uTime*(0.12 - 0.07*uMix.z);
    float r = length(p.xz);
    r *= 1.0 + 0.16*uMix.y*cos(5.0*th) - 0.12*uMix.z;
    p.y += 0.28*uMix.w*sin(3.0*th + uTime*1.4) + 0.05*sin(th*9.0 + uTime);
    p.x = cos(th)*r; p.z = sin(th)*r;
    float w0 = uMix.x, w1 = w0 + uMix.y, w2 = w1 + uMix.z;
    vec3 base = tone < w0 ? uNote[0] : tone < w1 ? uNote[1] : tone < w2 ? uNote[2] : uNote[3];
    col = mix(base, vec3(1.0, 0.96, 0.9), aRnd.w*0.25);
    a *= 0.75 + 0.6*uMix.x*step(0.85, aRnd.y);
    return p;
  }
  col = ramp(s, tone);
  return p;
}
vec3 flow(vec3 p){
  return vec3(sin(p.y*1.7 + cos(p.z*1.3)), sin(p.z*1.5 + cos(p.x*1.1)), sin(p.x*1.9 + cos(p.y*1.4)));
}
void main(){
  vec3 c0, c1; float a0, a1;
  vec3 p0 = shape(uFrom, c0, a0);
  vec3 p1 = shape(uTo, c1, a1);
  float t = clamp((uT - aRnd.z*0.4) / 0.6, 0.0, 1.0);
  t = t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0)*0.5;
  vec3 p = mix(p0, p1, t);
  float transit = sin(3.14159*t);
  p += flow(p*0.45 + vec3(uTime*0.06, uTime*0.04, 0.0)) * (0.035 + transit*0.75) * uDrift;
  p += normalize(p + vec3(0.001)) * uBurst * (0.5 + aRnd.y) * 0.9;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 cp = projectionMatrix * mv;
  vec2 nd = cp.xy / cp.w;
  // след катера: частицы расходятся в стороны от пути указателя и чуть увлекаются вперёд,
  // затем плавно возвращаются (сила следа гаснет). Неподвижный указатель ничего не делает.
  vec2 off = vec2(0.0);
  for (int i = 0; i < WAKE_N; i++) {
    vec2 b = uWakeB[i];
    if (b.x < 0.002) continue;
    vec4 a = uWakeA[i];
    vec2 d = (nd - a.xy) * vec2(uAspect, 1.0);
    float w = b.y;
    float e = exp(-dot(d, d) / (w * w));
    vec2 perp = vec2(-a.w, a.z);
    float side = dot(d, perp) / w;          // производная гауссианы: 0 на линии пути, максимум по бокам
    off += (perp * side * 1.8 + a.zw * 0.55) * e * b.x * w;
  }
  float f = clamp(length(off) * 9.0, 0.0, 1.0);
  mv.xy += off * (-mv.z) * uTanHalf * (0.75 + aRnd.x * 0.5);
  gl_Position = projectionMatrix * mv;

  float sz = 0.55 + aRnd.y*0.9;
  gl_PointSize = clamp(uSize * sz * uPR * (1.0 + f*0.35) / -mv.z, 1.0, 48.0);
  vCol = mix(c0, c1, t) * (1.0 + f*0.45);
  float tw = 0.72 + 0.28*sin(uTime*1.7 + aRnd.w*40.0);
  vA = mix(a0, a1, t) * tw * uAlpha * smoothstep(0.7, 2.4, -mv.z);
}`;

const PARTICLE_FS = /* glsl */`
varying vec3 vCol; varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-d*d*4.5) + smoothstep(0.32, 0.0, d)*0.45;
  a *= vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vCol, a);
  #include <colorspace_fragment>
}`;

// ---------- Небо (фон) ----------
const SKY_VS = /* glsl */`
varying vec3 vDir;
void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`;
const SKY_FS = /* glsl */`
uniform vec3 uTop, uMid, uBot, uGlow; uniform float uGlowAmt; uniform vec3 uGlowDir;
varying vec3 vDir;
float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 d = normalize(vDir); float h = d.y;
  vec3 c = mix(uBot, uMid, smoothstep(-0.55, 0.02, h));
  c = mix(c, uTop, smoothstep(0.02, 0.75, h));
  float ang = acos(clamp(dot(d, normalize(uGlowDir)), -1.0, 1.0));
  c += uGlow * (exp(-ang*ang/0.012)*0.55 + exp(-ang/0.22)*0.16) * uGlowAmt;
  c += uGlow * exp(-abs(h + 0.09)*120.0) * 0.12 * uGlowAmt * exp(-ang/0.5);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (h21(gl_FragCoord.xy) - 0.5) / 255.0;
}`;

// ---------- Заголовок ALBA (за флаконом — его преломляет стекло) ----------
const TITLE_VS = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const TITLE_FS = /* glsl */`
uniform sampler2D uMap; uniform float uReveal; varying vec2 vUv;
void main(){
  float r = clamp(uReveal*1.7 - vUv.x*0.7, 0.0, 1.0);
  r = 1.0 - pow(1.0 - r, 3.0);
  vec2 uv = vec2(vUv.x, vUv.y + (1.0 - r)*0.9);
  if (uv.y > 1.0) discard;
  vec4 t = texture2D(uMap, uv);
  if (t.a < 0.02) discard;
  gl_FragColor = vec4(t.rgb, t.a);
  #include <colorspace_fragment>
}`;

// ---------- Окружение: студия с длинными софтбоксами ----------
function makeEnvironment(renderer, front = false) {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 30), new THREE.MeshBasicMaterial({ color: front ? new THREE.Color('#8a7050').multiplyScalar(0.3) : '#0c0e18', side: THREE.BackSide }));
  env.add(room);
  const box = (w, h, d, x, y, z, color, k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }));
    m.position.set(x, y, z); env.add(m);
  };
  box(1.1, 13, 1.1, -7, 1, 3, '#ffffff', 7);      // длинная полоса слева — главный блик
  box(0.6, 13, 0.6, 7, 1, -1, '#ffdcb4', 4.5);     // тёплая полоса справа
  box(0.35, 13, 0.35, 3.2, 1, 8, '#ffffff', 3);    // тонкая полоса спереди
  box(10, 0.3, 4, 0, 7.6, 0, '#ffffff', 1.4);      // верхний софтбокс
  box(16, 3, 0.4, 0, -1.5, -12, '#ff9a5a', 2.4);   // рассвет за спиной
  box(9, 0.4, 0.4, 0, -3.2, 9, '#a9c4ff', 1.2);    // холодная подсветка снизу
  if (front) { // только для латуни: кольцо вертикальных софтбоксов — при любом повороте диск ловит полосу блика
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + 0.2, k = i % 2 ? 1.1 : 3.4;
      box(1.4, 12, 1.4, Math.sin(a) * 12.5, 0.5, Math.cos(a) * 12.5, i % 3 ? '#ffe0b8' : '#ffffff', k);
    }
    box(8, 0.4, 8, 2, 7.6, 6, '#ffffff', 1.6);
  }
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(env, 0.012);
  pm.dispose();
  env.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return rt.texture;
}

function roundedRectShape(w, d, r, seg = 24) {
  // контур строим сами, без почти совпадающих точек: на них ExtrudeGeometry ломает направление фаски
  // и по всей высоте флакона появляется тёмный «шов»
  const pts = [];
  const corners = [[w / 2 - r, -d / 2 + r, -Math.PI / 2], [w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, Math.PI / 2], [-w / 2 + r, -d / 2 + r, Math.PI]];
  for (const [cx, cy, a0] of corners) for (let i = 0; i <= seg; i++) {
    const a = a0 + (Math.PI / 2) * i / seg, p = new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    if (!pts.length || pts[pts.length - 1].distanceTo(p) > 1e-5) pts.push(p);
  }
  if (pts[0].distanceTo(pts[pts.length - 1]) < 1e-5) pts.pop();
  return new THREE.Shape(pts);
}
// Толстое скруглённое тело: ширина W, глубина D, высота H, низ на y0
function slab(W, D, H, y0, bevel, corner) {
  const g = new THREE.ExtrudeGeometry(roundedRectShape(W - 2 * bevel, D - 2 * bevel, corner), {
    depth: H - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 10, curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0 + bevel, 0);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  const m = mergeVertices(g, 1e-4); m.computeVertexNormals(); g.dispose();
  return m;
}

// ---------- процедурные текстуры для крышки и таблички (canvas, без внешних файлов) ----------
function canvas2d(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }
// карта нормалей из карты высот (оператор Собеля)
function heightToNormal(src, strength) {
  const w = src.width, h = src.height, sd = src.getContext('2d').getImageData(0, 0, w, h).data;
  const [c, x] = canvas2d(w, h); const out = x.createImageData(w, h), o = out.data;
  const H = (i, j) => sd[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (H(i + 1, j - 1) + 2 * H(i + 1, j) + H(i + 1, j + 1)) - (H(i - 1, j - 1) + 2 * H(i - 1, j) + H(i - 1, j + 1));
    const dy = (H(i - 1, j + 1) + 2 * H(i, j + 1) + H(i + 1, j + 1)) - (H(i - 1, j - 1) + 2 * H(i, j - 1) + H(i + 1, j - 1));
    let nx = -dx * strength, ny = dy * strength, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const k = (j * w + i) * 4; o[k] = (nx * 0.5 + 0.5) * 255; o[k + 1] = (ny * 0.5 + 0.5) * 255; o[k + 2] = (nz * 0.5 + 0.5) * 255; o[k + 3] = 255;
  }
  x.putImageData(out, 0, 0);
  return new THREE.CanvasTexture(c);
}
// циферблат крышки: солнечные лучи-гильоше, полированный поясок, гравированная канавка и знак «солнце над горизонтом»
function dialTextures(n) {
  const R = n * 0.491, cx = n / 2;
  const draw = (x, mode) => { // mode: 'h' — высота, 'r' — шероховатость
    const H = mode === 'h';
    x.fillStyle = H ? '#808080' : 'rgb(40,40,40)'; x.fillRect(0, 0, n, n);
    const rays = 96;
    for (let i = 0; i < rays; i++) {
      const a0 = i / rays * TAU, a1 = (i + 0.5) / rays * TAU;
      x.beginPath(); x.moveTo(cx, cx); x.arc(cx, cx, R * 0.83, a0, a1); x.closePath();
      x.fillStyle = H ? '#a8a8a8' : 'rgb(150,150,150)'; x.fill();
    }
    if (!H) { x.globalCompositeOperation = 'source-over'; }
    // тонкие концентрические кольца поверх лучей
    for (let r = R * 0.2; r < R * 0.83; r += n / 170) { x.strokeStyle = H ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.18)'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cx, r, 0, TAU); x.stroke(); }
    // гладкий центр-кабошон и полированный внешний поясок
    x.fillStyle = H ? '#909090' : 'rgb(28,28,28)'; x.beginPath(); x.arc(cx, cx, R * 0.2, 0, TAU); x.fill();
    x.strokeStyle = H ? '#808080' : 'rgb(24,24,24)'; x.lineWidth = R * 0.16; x.beginPath(); x.arc(cx, cx, R * 0.92, 0, TAU); x.stroke();
    // гравированная канавка между лучами и пояском
    x.strokeStyle = H ? '#202020' : 'rgb(210,210,210)'; x.lineWidth = Math.max(2, n / 160); x.beginPath(); x.arc(cx, cx, R * 0.845, 0, TAU); x.stroke();
    // знак: полукруг солнца над линией горизонта (гравировка, матовая)
    x.fillStyle = H ? '#3a3a3a' : 'rgb(220,220,220)';
    x.beginPath(); x.arc(cx, cx + R * 0.035, R * 0.115, Math.PI, 0); x.closePath(); x.fill();
    x.fillRect(cx - R * 0.16, cx + R * 0.065, R * 0.32, Math.max(2, R * 0.022));
  };
  const [hc, hx] = canvas2d(n, n); draw(hx, 'h');
  const [rc, rx] = canvas2d(n, n); draw(rx, 'r');
  const normal = heightToNormal(hc, 2.2);
  const rough = new THREE.CanvasTexture(rc);
  [normal, rough].forEach(t => { t.anisotropy = 4; });
  return { normal, rough };
}
// табличка: латунь с гравировкой (map — цвет, rough — шероховатость, normal — рельеф букв)
function labelTextures(lines, w = 1024, h = 512) {
  const [cc, cx] = canvas2d(w, h), [rc, rx] = canvas2d(w, h), [hc, hx] = canvas2d(w, h);
  const paint = () => {
    // фон: полированная латунь, горизонтальная шлифовка
    cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, w, h);
    rx.fillStyle = 'rgb(55,55,55)'; rx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { const v = 40 + Math.random() * 40; rx.fillStyle = `rgb(${v},${v},${v})`; rx.fillRect(0, y, w, 1); }
    hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    const engrave = (fn) => { // одна и та же фигура: тёмная в цвете, матовая, утопленная
      cx.fillStyle = cx.strokeStyle = '#5a4a38'; fn(cx);
      rx.fillStyle = rx.strokeStyle = 'rgb(190,190,190)'; fn(rx);
      hx.fillStyle = hx.strokeStyle = '#303030'; fn(hx);
    };
    engrave(x => { x.lineWidth = 3; x.strokeRect(26, 26, w - 52, h - 52); x.lineWidth = 1.5; x.strokeRect(38, 38, w - 76, h - 76); });
    const text = (str, font, y, track) => engrave(x => {
      x.font = font; x.textBaseline = 'alphabetic';
      const chars = [...str]; const ws = chars.map(ch => x.measureText(ch).width);
      const tot = ws.reduce((a, b) => a + b, 0) + track * (chars.length - 1); let px = (w - tot) / 2;
      chars.forEach((ch, i) => { x.fillText(ch, px, y); px += ws[i] + track; });
    });
    text(lines[0], '400 150px Forum, Georgia, serif', 210, 34);
    engrave(x => { x.fillRect(w / 2 - 120, 248, 240, 2.5); x.beginPath(); x.arc(w / 2, 249, 9, Math.PI, 0); x.fill(); });
    text(lines[1], '400 40px Geologica, system-ui, sans-serif', 318, 9);
    text(lines[2], '400 64px Forum, Georgia, serif', 404, 6);
    text(lines[3], '400 27px Geologica, system-ui, sans-serif', 452, 7);
  };
  paint();
  const map = new THREE.CanvasTexture(cc); map.colorSpace = THREE.SRGBColorSpace;
  const rough = new THREE.CanvasTexture(rc);
  let normal = heightToNormal(hc, 1.6);
  [map, rough, normal].forEach(t => { t.anisotropy = 8; });
  return { map, rough, normal, repaint() { paint(); map.needsUpdate = true; rough.needsUpdate = true; const nn = heightToNormal(hc, 1.6); normal.image = nn.image; normal.needsUpdate = true; } };
}
// прожилки алебастра для крышки-варианта
function veinTexture(n) {
  const [c, x] = canvas2d(n, n); x.fillStyle = '#f3ede4'; x.fillRect(0, 0, n, n);
  for (let k = 0; k < 14; k++) {
    x.strokeStyle = `rgba(150,130,110,${0.06 + Math.random() * 0.12})`; x.lineWidth = 0.6 + Math.random() * 2.2;
    x.beginPath(); let px = Math.random() * n, py = 0; x.moveTo(px, py);
    while (py < n) { px += (Math.random() - 0.5) * 26; py += 8 + Math.random() * 14; x.lineTo(px, py); }
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function titleTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 600;
  const x = c.getContext('2d');
  x.font = '400 470px Forum, "Cormorant Garamond", Georgia, serif';
  x.textBaseline = 'alphabetic';
  const letters = 'ALBA'.split(''); const track = 60;
  const widths = letters.map(l => x.measureText(l).width);
  const total = widths.reduce((a, b) => a + b, 0) + track * (letters.length - 1);
  const g = x.createLinearGradient(0, 80, 0, 520);
  g.addColorStop(0, '#F8EBDA'); g.addColorStop(0.62, '#F1D2AE'); g.addColorStop(1, '#E39C62');
  x.fillStyle = g;
  let px = (c.width - total) / 2;
  letters.forEach((l, i) => { x.fillText(l, px, 505); px += widths[i] + track; });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// ===================================================================
export function createScene(canvas, opt = {}) {
  const Q = { count: 120000, dpr: 2, mobile: false, adaptive: true, ...opt };
  const reduced = !!opt.reduced;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, Q.dpr);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.environment = makeEnvironment(renderer);
  const brassEnv = makeEnvironment(renderer, true);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 120);

  // небо
  const skyU = {
    uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uBot: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() }, uGlowAmt: { value: 1 }, uGlowDir: { value: new THREE.Vector3(0, -0.09, -1) },
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({
    uniforms: skyU, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  const palC = {}; for (const k in PAL) palC[k] = { c: PAL[k].slice(0, 4).map(h => new THREE.Color(h)), g: PAL[k][4] };

  // заголовок
  const titleU = { uMap: { value: null }, uReveal: { value: reduced ? 1 : 0 } };
  const title = new THREE.Mesh(new THREE.PlaneGeometry(1, 600 / 2048), new THREE.ShaderMaterial({
    uniforms: titleU, vertexShader: TITLE_VS, fragmentShader: TITLE_FS, alphaToCoverage: true,
  }));
  title.position.set(0, 0.55, -1.7); title.visible = false; scene.add(title);
  const fontReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('400 120px Forum'), document.fonts.load('400 40px Geologica')]).catch(() => {}) : Promise.resolve();
  fontReady.then(() => { titleU.uMap.value = titleTexture(); title.visible = true; dirty = true; });

  // ---- флакон ----
  const U = { dis: { value: 0 }, edge: { value: new THREE.Color('#ffb36b') }, liq: { value: new THREE.Color('#d98a2b') } };
  const addDissolve = (mat, key, extra = '') => {
    mat.customProgramCacheKey = () => 'alba-' + key;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uDis = U.dis; sh.uniforms.uEdge = U.edge; sh.uniforms.uLiq = U.liq;
      sh.vertexShader = 'varying vec3 vDP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDP = position;');
      sh.fragmentShader = 'uniform float uDis; uniform vec3 uEdge; uniform vec3 uLiq; varying vec3 vDP;\n' + NOISE_GLSL + "\n" + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          float dnv = aNoise(vDP*4.0)*0.55 + aNoise(vDP*12.0)*0.15 + (1.0 - (vDP.y + 1.2)/3.2)*0.3;
          float thr = uDis*1.15 - 0.05;
          if (dnv < thr) discard;
          float edgeK = (1.0 - smoothstep(0.0, 0.045, dnv - thr)) * step(0.001, uDis);`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uEdge * edgeK * 3.5;\n' + extra);
    };
  };
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', transmission: 1, thickness: 1.15, ior: 1.5, roughness: 0.03, metalness: 0,
    clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.55, specularIntensity: 1,
    attenuationColor: new THREE.Color('#fff1e0'), attenuationDistance: 3.5, dispersion: 0.35,
  });
  addDissolve(glassMat, 'glass');
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: '#d98a2b', roughness: 0.14, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.08, envMapIntensity: 0.7,
  });
  addDissolve(liquidMat, 'liquid', `
    float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
    totalEmissiveRadiance += uLiq * (0.18 + 0.9*pow(facing, 1.4)) * (0.75 + 0.35*smoothstep(-0.8, 0.5, vDP.y));`);
  const SEG = Q.mobile ? 72 : 128; // сегменты вращения — меньше на телефоне
  const dial = dialTextures(Q.mobile ? 512 : 1024);
  const brassMat = new THREE.MeshPhysicalMaterial({ // крышка-циферблат: лучи гильоше, полированный поясок
    color: '#e8bb6e', metalness: 1, roughness: 1, roughnessMap: dial.rough, normalMap: dial.normal, normalScale: new THREE.Vector2(0.9, 0.9),
    envMap: brassEnv, envMapIntensity: 2.1, clearcoat: 0.35, clearcoatRoughness: 0.12,
  });
  addDissolve(brassMat, 'brass');
  const polMat = new THREE.MeshPhysicalMaterial({ color: '#ecc27a', metalness: 1, roughness: 0.14, envMap: brassEnv, envMapIntensity: 2.0 });
  addDissolve(polMat, 'brasspol');
  const label = labelTextures(['ALBA', 'EXTRAIT DE PARFUM', '06:42', 'MARBELLA — 50 ML']);
  fontReady.then(() => { label.repaint(); dirty = true; });
  const labelMat = new THREE.MeshPhysicalMaterial({
    color: '#efc888', map: label.map, metalness: 1, roughness: 1, roughnessMap: label.rough, normalMap: label.normal, normalScale: new THREE.Vector2(0.6, 0.6),
    envMap: brassEnv, envMapIntensity: 1.7, clearcoat: 0.4, clearcoatRoughness: 0.2,
  });
  // «прозрачный» при полной непрозрачности: табличка не попадает в проход преломления стекла
  // (иначе стекло показывает её второй, смещённой копией) и рисуется поверх стекла один раз
  labelMat.transparent = true; labelMat.depthWrite = true;
  addDissolve(labelMat, 'label');

  const bottle = new THREE.Group();
  const body = new THREE.Mesh(slab(1.5, 1.0, 2.0, -1.15, 0.15, 0.2), glassMat);
  // жидкость стоит на толстом стеклянном дне (0.34) и отступает от стенок (0.16) — видна толщина стекла
  const liquid = new THREE.Mesh(slab(1.18, 0.68, 1.36, -0.81, 0.08, 0.14), liquidMat);
  const neckG = new THREE.CylinderGeometry(0.19, 0.23, 0.24, SEG, 1); neckG.translate(0, 0.96, 0);
  const neck = new THREE.Mesh(neckG, glassMat);
  // обжимное кольцо с накаткой: рёбра — смещением вершин, без текстур
  const collarG = (() => {
    const ribs = Q.mobile ? 60 : 90;
    const g = new THREE.CylinderGeometry(0.27, 0.27, 0.12, ribs * 4, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z);
      if (r > 0.2) { const a = Math.atan2(z, x), k = 1 + 0.03 * Math.pow(Math.abs(Math.cos(a * ribs / 2)), 0.6); p.setX(i, x * k); p.setZ(i, z * k); }
    }
    g.computeVertexNormals(); g.translate(0, 1.08, 0); return g;
  })();
  const collar = new THREE.Mesh(collarG, polMat);
  const ring = (y, r, tube) => { const g = new THREE.TorusGeometry(r, tube, 10, SEG); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g; };
  const ringA = new THREE.Mesh(ring(1.02, 0.285, 0.016), polMat);
  const ringB = new THREE.Mesh(ring(1.14, 0.285, 0.016), polMat);
  // распылитель: полированный шток под крышкой
  const stemG = new THREE.CylinderGeometry(0.15, 0.2, 0.1, 64, 1); stemG.translate(0, 1.19, 0);
  const stem = new THREE.Mesh(stemG, polMat);
  // крышка-«солнце»: выпуклый циферблат с гильоше, скруглённое полированное ребро
  const CAP_Y = 1.72;
  const discG = (() => {
    const R = 0.47, t = 0.075, d = 0.07, prof = [];
    for (let i = 0; i <= 24; i++) { const r = R * i / 24; prof.push(new THREE.Vector2(Math.max(r, 1e-4), -(t + d * (1 - (r / R) ** 2)))); }
    for (let i = 1; i < 16; i++) { const a = -Math.PI / 2 + Math.PI * i / 16; prof.push(new THREE.Vector2(R + Math.cos(a) * t * 1.05, Math.sin(a) * t)); }
    for (let i = 24; i >= 0; i--) { const r = R * i / 24; prof.push(new THREE.Vector2(Math.max(r, 1e-4), t + d * (1 - (r / R) ** 2))); }
    const g = new THREE.LatheGeometry(prof, SEG);
    g.rotateX(Math.PI / 2);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 1.12 + 0.5, pos.getY(i) / 1.12 + 0.5);
    g.translate(0, CAP_Y, 0);
    return g;
  })();
  const disc = new THREE.Mesh(discG, brassMat);
  // гравированная латунная табличка на лицевой грани
  const plateG = (() => {
    const W = 0.76, Hh = 0.38, bev = 0.006;
    const g = new THREE.ExtrudeGeometry(roundedRectShape(W, Hh, 0.04, 6), { depth: 0.012, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2 });
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + W / 2 + bev) / (W + 2 * bev), (pos.getY(i) + Hh / 2 + bev) / (Hh + 2 * bev));
    g.translate(0, -0.16, 0.5 - 0.002);
    return g;
  })();
  const plate = new THREE.Mesh(plateG, labelMat);
  bottle.add(liquid, body, neck, collar, ringA, ringB, stem, disc, plate);
  bottle.scale.setScalar(0.82); bottle.position.y = -0.2;

  // варианты крышек для карточек коллекции (рендерятся только в снимках)
  const capVariants = {
    brass: brassMat,
    alabaster: new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: veinTexture(512), roughness: 0.3, metalness: 0, normalMap: dial.normal, normalScale: new THREE.Vector2(0.75, 0.75), sheen: 0.6, sheenColor: new THREE.Color('#fff4e6'), clearcoat: 0.5, clearcoatRoughness: 0.25, envMap: brassEnv, envMapIntensity: 2.2, emissive: new THREE.Color('#1c1712') }),
    onyx: new THREE.MeshPhysicalMaterial({ color: '#0e0c10', roughness: 0.06, metalness: 0, normalMap: dial.normal, normalScale: new THREE.Vector2(0.25, 0.25), clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.8 }),
    smoke: new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, thickness: 0.3, ior: 1.5, roughness: 0.04, attenuationColor: new THREE.Color('#9a6a44'), attenuationDistance: 0.9, envMap: brassEnv, normalMap: dial.normal, normalScale: new THREE.Vector2(0.3, 0.3), clearcoat: 1, envMapIntensity: 1.6 }),
  };
  scene.add(bottle);

  // мягкое свечение-ореол за флаконом (дешёвый «блум»)
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,190,120,0.55)'); g.addColorStop(0.4, 'rgba(255,150,90,0.16)'); g.addColorStop(1, 'rgba(255,140,80,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
  halo.scale.set(5.5, 5.5, 1); halo.position.set(0, 0.25, -1.2); scene.add(halo);

  // ---- частицы ----
  const N = Q.count;
  const { P, T, rnd } = buildShapes(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P[0], 3));
  for (let k = 1; k < 6; k++) geo.setAttribute('aP' + k, new THREE.BufferAttribute(P[k], 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
  const t0 = new Float32Array(N * 3), t1 = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { t0[i * 3] = T[0][i]; t0[i * 3 + 1] = T[1][i]; t0[i * 3 + 2] = T[2][i]; t1[i * 3] = T[3][i]; t1[i * 3 + 1] = T[4][i]; t1[i * 3 + 2] = T[5][i]; }
  geo.setAttribute('aT0', new THREE.BufferAttribute(t0, 3));
  geo.setAttribute('aT1', new THREE.BufferAttribute(t1, 3));
  const densityK = Math.sqrt(120000 / N); // меньше точек — чуть крупнее и ярче
  const PU = {
    uFrom: { value: 0 }, uTo: { value: 0 }, uT: { value: 0 }, uTime: { value: 0 }, uPR: { value: dpr },
    uSize: { value: (Q.mobile ? 15 : 17) * Math.min(1.6, densityK) }, uAspect: { value: 1 }, uTanHalf: { value: Math.tan(THREE.MathUtils.degToRad(17.5)) },
    uBurst: { value: 0 }, uDrift: { value: reduced ? 0.4 : 1 },
    uAlpha: { value: 0.5 * Math.min(1.8, densityK) },
    uWakeA: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) }, uWakeB: { value: Array.from({ length: 12 }, () => new THREE.Vector2()) },
    uMix: { value: new THREE.Vector4(0.25, 0.25, 0.25, 0.25) },
    uC: { value: SHAPE_COLORS.flat().map(h => new THREE.Color(h)) }, uNote: { value: NOTE_PART.map(h => new THREE.Color(h)) },
    uBright: { value: [0.38, 1.0, 0.8, 0.85, 0.95, 0.55] },
  };
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: PU, vertexShader: PARTICLE_VS, fragmentShader: PARTICLE_FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  points.frustumCulled = false;
  scene.add(points);

  // ---- состояние ----
  let W = 1, H = 1, narrow = false, distK = 1;
  let sTarget = 0, sCur = 0, time = 0, intro = reduced ? 1 : 0, introOn = reduced, introAt = 0;
  let parX = 0, parY = 0, parXs = 0, parYs = 0;
  // след указателя: короткая история точек со сглаженной скоростью
  const wake = []; let wLast = null, wVx = 0, wVy = 0, wakeE = 0;
  const WAKE_LIFE = 1.15;
  const wakeAmp = (smp, now) => { const age = now - smp.t; if (age > WAKE_LIFE) return 0; const k = 1 - age / WAKE_LIFE; return Math.min(1, smp.sp * 0.6) * k * k * (3 - 2 * k) * Math.min(1, age * 14 + 0.25); };
  let rotIdle = 0.5, rotUser = 0, rotVel = 0, dragging = false, burst = 0;
  const mixT = new THREE.Vector4(0.25, 0.25, 0.25, 0.25); const liqT = new THREE.Color('#d98a2b');
  let running = false, raf = 0, last = 0, dirty = true;
  const v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), tgt = new THREE.Vector3();
  // адаптивное качество
  let acc = 0, frames = 0, warm = 0, drawN = N;

  function resize() {
    W = canvas.clientWidth || window.innerWidth; H = canvas.clientHeight || window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    narrow = camera.aspect < 0.85;
    distK = narrow ? Math.pow(clamp(0.95 / camera.aspect, 1, 2.2), 0.72) : 1;
    PU.uAspect.value = camera.aspect;
    // ширина заголовка: доля видимой ширины на его глубине (из героя)
    const dz = 6.4 * distK + 1.7;
    const visW = 2 * dz * Math.tan(THREE.MathUtils.degToRad(17.5)) * camera.aspect;
    const tw = Math.min(visW * (narrow ? 0.94 : 0.8), 9.5);
    title.scale.set(tw, tw, 1);
    title.position.y = narrow ? 0.62 : 0.55;
    dirty = true;
  }

  function applyKeys(s) {
    const n = KEYS.length; s = clamp(s, 0, n - 1);
    const i = Math.min(n - 2, Math.floor(s)); const f = s - i; const A = KEYS[i], B = KEYS[i + 1];
    const e = easeIO(f);
    tgt.set(lerp(A.tgt[0], B.tgt[0], e), lerp(A.tgt[1], B.tgt[1], e), lerp(A.tgt[2], B.tgt[2], e));
    v3.set(lerp(A.cam[0], B.cam[0], e), lerp(A.cam[1], B.cam[1], e), lerp(A.cam[2], B.cam[2], e));
    v3.sub(tgt).multiplyScalar(distK * (narrow ? lerp(A.zN || 1, B.zN || 1, e) : 1));
    // мягкий параллакс от курсора
    v3b.set(parXs * 0.35, parYs * 0.22, 0).applyQuaternion(camera.quaternion);
    camera.position.copy(tgt).add(v3).add(v3b);
    camera.lookAt(tgt);
    camera.updateProjectionMatrix();
    const sa = narrow ? A.shiftN : A.shift, sb = narrow ? B.shiftN : B.shift;
    const sx = lerp(sa[0], sb[0], e), sy = lerp(sa[1], sb[1], e);
    camera.projectionMatrix.elements[8] = -sx; camera.projectionMatrix.elements[9] = -sy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    PU.uFrom.value = A.shape; PU.uTo.value = B.shape; PU.uT.value = sstep(0.12, 0.88, f);
    const dk = A.dis < B.dis ? sstep(0.04, 0.5, f) : sstep(0.45, 0.95, f);
    U.dis.value = lerp(A.dis, B.dis, dk);
    const pa = palC[A.pal], pb = palC[B.pal];
    skyU.uTop.value.copy(pa.c[0]).lerp(pb.c[0], e); skyU.uMid.value.copy(pa.c[1]).lerp(pb.c[1], e);
    skyU.uBot.value.copy(pa.c[2]).lerp(pb.c[2], e); skyU.uGlow.value.copy(pa.c[3]).lerp(pb.c[3], e);
    skyU.uGlowAmt.value = lerp(pa.g, pb.g, e);
    U.edge.value.copy(pa.c[3]).lerp(pb.c[3], e).multiplyScalar(1.4);
    // заголовок уходит вниз под маску при прокрутке
    titleU.uReveal.value = intro * (1 - sstep(0.02, 0.42, s));
    halo.material.opacity = 0.75 * (1 - U.dis.value);
  }

  function tick(dt) {
    if (!reduced) time += dt;
    sCur = reduced ? sTarget : damp(sCur, sTarget, 3.4, dt);
    if (introOn && intro < 1) intro = Math.min(1, (performance.now() - introAt) / 1500);
    parXs = damp(parXs, parX, 2.5, dt); parYs = damp(parYs, parY, 2.5, dt);
    applyKeys(sCur);

    // флакон: медленное вращение + перетаскивание с инерцией
    if (!reduced) rotIdle += dt * 0.16 * (dragging ? 0 : 1);
    if (!dragging) { rotUser += rotVel * dt; rotVel *= Math.exp(-dt * 2.6); }
    bottle.rotation.y = rotIdle + rotUser;
    bottle.rotation.x = damp(bottle.rotation.x, parYs * 0.06, 3, dt);
    bottle.rotation.z = damp(bottle.rotation.z, -parXs * 0.035, 3, dt);
    bottle.visible = U.dis.value < 0.995;
    title.visible = !!titleU.uMap.value && titleU.uReveal.value > 0.001;
    halo.visible = bottle.visible;
    points.rotation.y = (PU.uFrom.value === 1 || PU.uTo.value === 1) ? bottle.rotation.y * (PU.uTo.value === 1 ? sstep(0, 1, PU.uT.value) : 1 - PU.uT.value) : 0;

    // смесь нот и цвет жидкости — плавно
    const k = 1 - Math.exp(-dt * 5);
    PU.uMix.value.lerp(mixT, reduced ? 1 : k);
    liquidMat.color.lerp(liqT, reduced ? 1 : k);
    U.liq.value.copy(liquidMat.color).multiplyScalar(0.55);

    // след: сила ∝ скорости, плавное затухание (кривая «вода успокаивается»), ширина растёт с возрастом
    const now = performance.now() / 1000;
    while (wake.length && now - wake[0].t > WAKE_LIFE) wake.shift();
    wakeE = 0;
    for (let i = 0; i < 12; i++) {
      const smp = wake[wake.length - 1 - i];
      const A = PU.uWakeA.value[i], B = PU.uWakeB.value[i];
      if (!smp || reduced) { B.set(0, 0.1); continue; }
      const age = now - smp.t, amp = wakeAmp(smp, now);
      A.set(smp.x, smp.y, smp.dx, smp.dy); B.set(amp, 0.07 + age * 0.3);
      wakeE += amp;
    }
    burst = damp(burst, 0, 2.2, dt); PU.uBurst.value = reduced ? 0 : Math.sin(Math.min(1, burst) * Math.PI) * 0.9 * (burst > 0.001 ? 1 : 0);
    PU.uTime.value = time;
  }

  function adapt(dt) {
    if (!Q.adaptive) return;
    warm += dt; if (warm < 2.5) return;
    acc += dt; frames++;
    if (acc > 2) {
      const avg = acc / frames; acc = 0; frames = 0;
      if (avg > 1 / 42) {
        if (dpr > 1.01) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); PU.uPR.value = dpr; resize(); }
        else if (drawN > N * 0.45) { drawN = Math.max(Math.floor(N * 0.45), Math.floor(drawN * 0.8)); geo.setDrawRange(0, drawN); }
      }
    }
  }

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    const moving = !reduced || dirty || Math.abs(sCur - sTarget) > 1e-4;
    if (!moving) return;
    tick(dt);
    renderer.render(scene, camera);
    dirty = false;
    adapt(dt);
  }

  // ---- снимки флакона для карточек коллекции (тем же рендерером) ----
  function snapshots(list, w = 600, h = 750) {
    const out = [];
    const save = { pr: renderer.getPixelRatio(), pts: points.visible, ttl: title.visible, halo: halo.visible, dis: U.dis.value, rot: bottle.rotation.clone(), col: liquidMat.color.clone() };
    points.visible = false; title.visible = false; halo.visible = false; bottle.visible = true; U.dis.value = 0;
    const pc = palC.card; skyU.uTop.value.copy(pc.c[0]); skyU.uMid.value.copy(pc.c[1]); skyU.uBot.value.copy(pc.c[2]); skyU.uGlow.value.copy(pc.c[3]); skyU.uGlowAmt.value = pc.g;
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    const cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 120);
    cam.position.set(-0.6, 0.75, 6.7); cam.lookAt(0, 0.36, 0); cam.updateProjectionMatrix();
    bottle.rotation.set(0, 0.62, 0);
    for (const it of list) {
      const o = typeof it === 'string' ? { liq: it } : it;
      liquidMat.color.set(o.liq); U.liq.value.copy(liquidMat.color).multiplyScalar(0.55);
      disc.material = capVariants[o.cap] || brassMat;
      let lt = null;
      if (o.label) { lt = labelTextures(o.label); labelMat.map = lt.map; labelMat.roughnessMap = lt.rough; labelMat.normalMap = lt.normal; }
      renderer.render(scene, cam);
      out.push(canvas.toDataURL('image/webp', 0.9));
      if (lt) { labelMat.map = label.map; labelMat.roughnessMap = label.rough; labelMat.normalMap = label.normal; lt.map.dispose(); lt.rough.dispose(); lt.normal.dispose(); }
    }
    disc.material = brassMat;
    points.visible = save.pts; title.visible = save.ttl; halo.visible = save.halo; U.dis.value = save.dis;
    bottle.rotation.copy(save.rot); liquidMat.color.copy(save.col);
    renderer.setPixelRatio(save.pr); resize();
    dirty = true;
    if (running) { tick(0); renderer.render(scene, camera); }
    return out;
  }

  resize();
  applyKeys(0);

  return {
    canvas,
    count: N,
    resize,
    start() { if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    get running() { return running; },
    setScroll(s) { sTarget = s; dirty = true; },
    playIntro() { if (!introOn) { introOn = true; introAt = performance.now(); } },
    setPointer(nx, ny) {
      if (!Q.mobile) { parX = nx; parY = ny; }
      const t = performance.now() / 1000;
      if (wLast) {
        const dt = Math.max(1e-3, t - wLast.t);
        if (dt < 0.028) return; // не чаще ~35 раз в секунду — след ровнее
        const vx = (nx - wLast.x) * camera.aspect / dt, vy = (ny - wLast.y) / dt;
        const k = dt > 0.2 ? 1 : 0.45; // после паузы старая скорость не тянется в новое движение
        wVx = lerp(wVx, vx, k); wVy = lerp(wVy, vy, k);
        const sp = Math.hypot(wVx, wVy);
        if (sp > 0.05) wake.push({ x: nx, y: ny, dx: wVx / sp, dy: wVy / sp, sp, t });
        if (wake.length > 12) wake.shift();
      }
      wLast = { x: nx, y: ny, t }; dirty = true;
    },
    release() { wLast = null; },
    dragStart() { dragging = true; rotVel = 0; },
    dragBy(dxPx, dtS) { const d = dxPx * 0.009; rotUser += d; rotVel = dtS > 0 ? clamp(d / dtS, -8, 8) : rotVel; dirty = true; },
    dragEnd() { dragging = false; },
    setMix(w) { // w: [цитрус, цветы, дерево, море] — уже нормированы
      mixT.set(w[0], w[1], w[2], w[3]);
      // смешиваем по кругу оттенков (как краски экстракта), а не по RGB: иначе бирюза + янтарь = хаки
      let x = 0, y = 0, sw = 0, L = 0, S = 0;
      w.forEach((v, i) => {
        const h = {}; new THREE.Color().setStyle(NOTE_LIQ[i], THREE.SRGBColorSpace).getHSL(h, THREE.SRGBColorSpace);
        x += Math.cos(h.h * TAU) * v * h.s; y += Math.sin(h.h * TAU) * v * h.s; sw += v * h.s; L += h.l * v; S += h.s * v;
      });
      const hue = ((Math.atan2(y, x) / TAU) + 1) % 1;
      const c = new THREE.Color().setHSL(hue, clamp(S * 0.95, 0.5, 0.82), clamp(L * 0.92, 0.2, 0.52), THREE.SRGBColorSpace);
      liqT.copy(c); dirty = true;
    },
    burst() { burst = 1; },
    jump() { sCur = sTarget; dirty = true; }, // для автотестов: без плавного догона
    snapshots,
    info() { return { count: N, drawN, dpr, narrow, s: sCur, rot: bottle.rotation.y, wake: reduced ? 0 : wake.slice(-12).reduce((a, w) => a + wakeAmp(w, performance.now() / 1000), 0), liq: "#" + liquidMat.color.getHexString(), title: title.visible, reveal: titleU.uReveal.value, map: !!titleU.uMap.value, dis: U.dis.value, from: PU.uFrom.value, to: PU.uTo.value, t: PU.uT.value }; },
  };
}
