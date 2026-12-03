// Хронос — вход «занавес из шестерён»: две створки из сцепленных латунных шестерён раздвигаются.
// Без WebGL: inline SVG + CSS/WAAPI transform и opacity (GPU-композитинг).
// Контракт: startIntro({container, onDone, reduced}) -> {skip()}

const T_OPEN_START = 1200;  // мс, створки начинают раздвигаться
const T_MOVE_END = 4100;    // мс, створки за краями
const T_FADE_START = 3800;  // мс, начало fade-out
const FADE_MS = 700;
const SPIN_MS = 4600;       // длительность анимации шестерён
const V_PITCH = 78;         // px/с по делительной окружности

const f2 = (n) => Math.round(n * 100) / 100;
const TAU = Math.PI * 2;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- эвольвентный контур зубчатого колеса ---------- */
const inv = (a) => Math.tan(a) - a;
function gearGeom(N, m) {
  const rp = (m * N) / 2;
  return { rp, ra: rp + m * 0.95, rf: rp - m * 1.25 };
}
function toothPath(N, m) {
  const { rp, ra, rf } = gearGeom(N, m);
  const ap = (20 * Math.PI) / 180;
  const rb = rp * Math.cos(ap);
  const half = (r) => {
    const rr = Math.max(r, rb);
    const a = Math.acos(rb / rr);
    return Math.max(((Math.PI / (2 * N)) * 0.9) + inv(ap) - inv(a), (Math.PI / N) * 0.06);
  };
  const radii = [rf];
  const r0 = Math.max(rb, rf + 0.01);
  for (let i = 0; i <= 6; i++) radii.push(r0 + ((ra - r0) * i) / 6);
  const step = TAU / N;
  let d = '';
  for (let i = 0; i < N; i++) {
    const c = i * step;
    // левый фланк вверх
    for (let k = 0; k < radii.length; k++) {
      const r = radii[k], a = c - half(r);
      d += (i === 0 && k === 0 ? 'M' : 'L') + f2(r * Math.cos(a)) + ' ' + f2(r * Math.sin(a));
    }
    // правый фланк вниз
    for (let k = radii.length - 1; k >= 0; k--) {
      const r = radii[k], a = c + half(r);
      d += 'L' + f2(r * Math.cos(a)) + ' ' + f2(r * Math.sin(a));
    }
    // дуга впадины до следующего зуба
    const rr = rf, an = c + step - half(rf);
    d += 'A' + f2(rr) + ' ' + f2(rr) + ' 0 0 1 ' + f2(rr * Math.cos(an)) + ' ' + f2(rr * Math.sin(an));
  }
  return d + 'Z';
}

/* ---------- SVG шестерни ---------- */
let uid = 0;
function gearSVG(g) {
  const { N, m, mat } = g;
  const { rp, ra, rf } = gearGeom(N, m);
  const R = ra + 3;
  const rnd = rng(g.seed);
  const id = ++uid;
  const rimW = Math.max(m * 2.1, rp * 0.085);
  const rimIn = rf - rimW;
  const hubR = Math.max(m * 2.7, rp * 0.17);
  let body = toothPath(N, m);
  let spokes = 0;
  if (rimIn - hubR > m * 3.5 && rp >= m * 11) {
    spokes = rp >= m * 28 ? 6 : rp >= m * 20 ? 5 : rp >= m * 14 ? 4 : 3;
    const sw = Math.max(m * 0.9, rp * 0.042);
    const r1 = hubR + m * 0.8, r2 = rimIn;
    const rot0 = rnd() * TAU;
    for (let k = 0; k < spokes; k++) {
      const a = rot0 + (k * TAU) / spokes, a2 = a + TAU / spokes;
      const s2 = Math.asin(sw / r2), s1 = Math.asin(sw / r1);
      const P = (r, an) => f2(r * Math.cos(an)) + ' ' + f2(r * Math.sin(an));
      body += 'M' + P(r2, a + s2) + 'A' + f2(r2) + ' ' + f2(r2) + ' 0 0 1 ' + P(r2, a2 - s2) +
        'L' + P(r1, a2 - s1) + 'A' + f2(r1) + ' ' + f2(r1) + ' 0 0 0 ' + P(r1, a + s1) + 'Z';
    }
  }
  const fill = 'url(#wmi-' + mat + ')';
  // радиальная «шлифовка» и царапины
  let brush = '';
  const nb = Math.min(90, Math.max(30, Math.round(rp / 1.6)));
  for (let i = 0; i < nb; i++) {
    const a = rnd() * TAU, r1 = hubR * (0.9 + rnd() * 0.3), r2 = rf - rnd() * rimW * 0.4;
    brush += 'M' + f2(r1 * Math.cos(a)) + ' ' + f2(r1 * Math.sin(a)) + 'L' + f2(r2 * Math.cos(a)) + ' ' + f2(r2 * Math.sin(a));
  }
  let scr = '';
  for (let i = 0; i < 5; i++) {
    const r = rimIn + rnd() * (rf - rimIn), a = rnd() * TAU, b = a + 0.15 + rnd() * 0.5;
    scr += 'M' + f2(r * Math.cos(a)) + ' ' + f2(r * Math.sin(a)) + 'A' + f2(r) + ' ' + f2(r) + ' 0 0 1 ' + f2(r * Math.cos(b)) + ' ' + f2(r * Math.sin(b));
  }
  const grooveR = rf - rimW * 0.42;
  let hub = '';
  if (spokes) {
    hub = `<circle r="${f2(hubR)}" fill="${fill}" stroke="#3b2808" stroke-width=".9"/>
<circle r="${f2(hubR * 0.86)}" fill="none" stroke="#fff0c0" stroke-opacity=".35" stroke-width=".6"/>
<circle r="${f2(hubR * 0.7)}" fill="none" stroke="#2e1f06" stroke-opacity=".5" stroke-width=".7"/>`;
  } else {
    hub = `<circle r="${f2(hubR * 1.15)}" fill="none" stroke="#2e1f06" stroke-opacity=".55" stroke-width=".8"/>
<circle r="${f2(hubR * 1.15 + 0.9)}" fill="none" stroke="#fff0c0" stroke-opacity=".35" stroke-width=".6"/>
<circle r="${f2(hubR * 0.7)}" fill="none" stroke="#2e1f06" stroke-opacity=".45" stroke-width=".7"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${f2(R * 2)}" height="${f2(R * 2)}" viewBox="${f2(-R)} ${f2(-R)} ${f2(R * 2)} ${f2(R * 2)}" style="display:block;overflow:visible">
<defs><clipPath id="wmc${id}"><path clip-rule="evenodd" d="${body}"/></clipPath></defs>
<path fill-rule="evenodd" d="${body}" fill="${fill}" stroke="#2a1b05" stroke-width="1.5" stroke-linejoin="round"/>
<g clip-path="url(#wmc${id})">
<path d="${brush}" stroke="#fff4cf" stroke-opacity=".07" stroke-width=".55" fill="none"/>
<path d="${scr}" stroke="#fff4cf" stroke-opacity=".28" stroke-width=".4" fill="none"/>
<circle r="${f2(grooveR)}" fill="none" stroke="#2e1f06" stroke-opacity=".5" stroke-width=".7"/>
<circle r="${f2(grooveR + 1)}" fill="none" stroke="#fff0c0" stroke-opacity=".38" stroke-width=".6"/>
<path fill-rule="evenodd" d="${body}" fill="none" stroke="#2a1b05" stroke-opacity=".38" stroke-width="5" stroke-linejoin="round"/>
<path fill-rule="evenodd" d="${body}" fill="none" stroke="#fff0b8" stroke-opacity=".62" stroke-width="1.2" stroke-linejoin="round"/>
</g>
${hub}
</svg>`;
  return { svg, R, rp, ra, hubR };
}

function balanceSVG(r, seed) {
  const rnd = rng(seed);
  const R = r + 6;
  let screws = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16, x = r * Math.cos(a), y = r * Math.sin(a);
    screws += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r * 0.052)}" fill="url(#wmi-B)" stroke="#2a1b05" stroke-width=".6"/>`;
  }
  let spiral = '';
  for (let i = 0; i <= 150; i++) {
    const t = i / 150, a = t * TAU * 4.2, rr = r * (0.16 + 0.5 * t);
    spiral += (i ? 'L' : 'M') + f2(rr * Math.cos(a)) + ' ' + f2(rr * Math.sin(a));
  }
  const sp = rnd() * TAU;
  let bars = '';
  for (let k = 0; k < 3; k++) {
    const a = sp + (k * TAU) / 3;
    bars += `<path d="M0 0L${f2(r * Math.cos(a))} ${f2(r * Math.sin(a))}" stroke="url(#wmi-B)" stroke-width="${f2(r * 0.085)}" stroke-linecap="butt"/>
<path d="M0 0L${f2(r * Math.cos(a))} ${f2(r * Math.sin(a))}" stroke="#2a1b05" stroke-opacity=".5" stroke-width="${f2(r * 0.085 + 1.2)}" stroke-linecap="butt" style="opacity:.35"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f2(R * 2)}" height="${f2(R * 2)}" viewBox="${f2(-R)} ${f2(-R)} ${f2(R * 2)} ${f2(R * 2)}" style="display:block;overflow:visible">
<circle r="${f2(r)}" fill="none" stroke="#2a1b05" stroke-width="${f2(r * 0.16 + 1.6)}"/>
${bars}
<circle r="${f2(r)}" fill="none" stroke="url(#wmi-B)" stroke-width="${f2(r * 0.15)}"/>
<circle r="${f2(r * 0.93)}" fill="none" stroke="#fff0b8" stroke-opacity=".5" stroke-width=".7"/>
<circle r="${f2(r * 1.07)}" fill="none" stroke="#2a1b05" stroke-opacity=".55" stroke-width=".7"/>
${screws}
<path d="${spiral}" fill="none" stroke="#b7bfc6" stroke-width=".9" stroke-opacity=".85"/>
<circle r="${f2(r * 0.15)}" fill="url(#wmi-B)" stroke="#2a1b05" stroke-width=".8"/>
</svg>`;
}

/* ---------- раскладка зацепленных шестерён в прямоугольнике ---------- */
function layoutPanel(w, h, m, seed, fixed, maxGears) {
  const rnd = rng(seed);
  const Ns = [13, 15, 17, 20, 24, 28, 33, 39, 46, 54, 64, 76].filter((N) => (m * N) / 2 <= Math.min(w * 0.75, h * 0.24));
  const gears = [];
  const first = Ns[Ns.length - 3] || Ns[Ns.length - 1];
  let sx = w * (0.25 + rnd() * 0.3), sy = h * (0.2 + rnd() * 0.15);
  const mk = (N, x, y, th, dir, parent) => ({ N, m, x, y, th, dir, rp: (m * N) / 2, parent });
  gears.push(mk(first, sx, sy, rnd() * 360, 1, null));
  gears[0].th = rnd() * TAU;
  const clash = (x, y, rp, skip) => {
    for (const q of gears) {
      if (q === skip) continue;
      if (Math.hypot(q.x - x, q.y - y) < q.rp + rp + m * 2.6) return true;
    }
    for (const q of fixed) if (Math.hypot(q.x - x, q.y - y) < q.r + rp + m * 1.6) return true;
    return false;
  };
  if (clash(sx, sy, gears[0].rp, gears[0]) && fixed.length) { gears[0].x = w * 0.3; gears[0].y = h * 0.15; }
  let att = 0;
  while (att++ < 600 && gears.length < maxGears) {
    // лучший из нескольких кандидатов: тот, что уходит в самое свободное место
    let best = null, bestScore = -1e9;
    for (let k = 0; k < 40; k++) {
      const p = gears[(rnd() * gears.length) | 0];
      const N = Ns[Math.floor(Math.pow(rnd(), 0.7) * Ns.length)];
      const rp = (m * N) / 2, dist = p.rp + rp, ang = rnd() * TAU;
      const x = p.x + dist * Math.cos(ang), y = p.y + dist * Math.sin(ang);
      if (x < -rp * 0.25 || x > w + rp * 0.25 || y < -rp * 0.25 || y > h + rp * 0.25) continue;
      if (clash(x, y, rp, p)) continue;
      let open = 1e9;
      for (const q of gears) if (q !== p) open = Math.min(open, Math.hypot(q.x - x, q.y - y) - q.rp - rp);
      const score = Math.min(open, 400) + rp * 0.6 + rnd() * 30;
      if (score > bestScore) { bestScore = score; best = { p, N, x, y, ang }; }
    }
    if (!best) continue;
    const { p, N, x, y, ang } = best;
    const stepP = TAU / p.N, stepC = TAU / N;
    const alpha = (ang - p.th) / stepP;
    const th = ang + Math.PI - stepC * (0.5 - alpha);
    gears.push(mk(N, x, y, th, -p.dir, p));
  }
  return gears;
}

/* ---------- зерно ---------- */
function grainURL() {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(128, 128);
    const r = rng(7);
    for (let i = 0; i < 128 * 128; i++) {
      const v = r(), o = i * 4;
      if (v < 0.5) { img.data[o] = 0; img.data[o + 1] = 0; img.data[o + 2] = 0; }
      else { img.data[o] = 255; img.data[o + 1] = 226; img.data[o + 2] = 160; }
      img.data[o + 3] = Math.floor(r() * r() * 70);
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  } catch (e) { return ''; }
}

const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="wmi-B"><stop offset="0" stop-color="#f6dc94"/><stop offset=".3" stop-color="#dcb862"/><stop offset=".55" stop-color="#c9a24b"/><stop offset=".72" stop-color="#efd08a"/><stop offset=".86" stop-color="#bf9640"/><stop offset=".94" stop-color="#a67f2f"/><stop offset="1" stop-color="#8a6522"/></radialGradient>
<radialGradient id="wmi-D"><stop offset="0" stop-color="#cfa955"/><stop offset=".3" stop-color="#a8832f"/><stop offset=".55" stop-color="#8f6d24"/><stop offset=".72" stop-color="#b99444"/><stop offset=".86" stop-color="#7d5c1e"/><stop offset=".94" stop-color="#5f4416"/><stop offset="1" stop-color="#3f2c0d"/></radialGradient>
<radialGradient id="wmi-S"><stop offset="0" stop-color="#cfd5db"/><stop offset=".3" stop-color="#aab2ba"/><stop offset=".55" stop-color="#8f98a1"/><stop offset=".72" stop-color="#c4cad0"/><stop offset=".86" stop-color="#838b94"/><stop offset=".94" stop-color="#646c75"/><stop offset="1" stop-color="#454b52"/></radialGradient>
<radialGradient id="wmi-Ru" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff7a68"/><stop offset=".5" stop-color="#d0202c"/><stop offset="1" stop-color="#5f0510"/></radialGradient>
<radialGradient id="wmi-St" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#eef2f6"/><stop offset=".5" stop-color="#9aa3ac"/><stop offset="1" stop-color="#4a525a"/></radialGradient>
<radialGradient id="wmi-Sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".84" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs></svg>`;

const PLATE = 'repeating-linear-gradient(104deg,rgba(255,214,140,.05) 0 2px,rgba(0,0,0,.2) 2px 6px),radial-gradient(120% 90% at 30% 15%,#2f2417 0%,#18120a 55%,#0b0805 100%)';

function ruby(x, y, r, rot) {
  return `<g transform="translate(${f2(x)} ${f2(y)})"><circle cx="1.6" cy="2.6" r="${f2(r + 1)}" fill="#000" fill-opacity=".5"/>
<circle r="${f2(r)}" fill="url(#wmi-B)" stroke="#3a2808" stroke-width=".9"/>
<circle r="${f2(r * 0.78)}" fill="#2a1b05" fill-opacity=".55"/>
<circle r="${f2(r * 0.62)}" fill="url(#wmi-Ru)"/>
<ellipse cx="${f2(-r * 0.22)}" cy="${f2(-r * 0.26)}" rx="${f2(r * 0.2)}" ry="${f2(r * 0.1)}" fill="#fff" fill-opacity=".6" transform="rotate(-35 ${f2(-r * 0.22)} ${f2(-r * 0.26)})"/>
<circle r="${f2(r * 0.17)}" fill="#240106" fill-opacity=".8"/></g>`;
}
function screw(x, y, r, rot) {
  return `<g transform="translate(${f2(x)} ${f2(y)})"><circle cx="1.4" cy="2.4" r="${f2(r + 1)}" fill="#000" fill-opacity=".5"/>
<circle r="${f2(r)}" fill="url(#wmi-St)" stroke="#1d2126" stroke-width=".9"/>
<g transform="rotate(${f2(rot)})"><path d="M${f2(-r * 0.72)} 0H${f2(r * 0.72)}" stroke="#12151a" stroke-width="${f2(r * 0.26)}"/><path d="M${f2(-r * 0.72)} ${f2(r * 0.15)}H${f2(r * 0.72)}" stroke="#fff" stroke-opacity=".3" stroke-width=".6"/></g></g>`;
}

/* ---------- сборка створки ---------- */
function buildPanel(side, pw, H, m, seed, withBalance) {
  const rnd = rng(seed * 3 + 1);
  const fixed = [];
  let bal = null;
  if (withBalance) {
    const br = Math.min(Math.max(H * 0.085, 48), Math.min(88, pw * 0.34));
    bal = { x: pw * 0.6, y: H * 0.56, r: br };
    fixed.push({ x: bal.x, y: bal.y, r: br + 8 });
  }
  const maxG = Math.min(15, Math.max(11, Math.round((pw * H) / 42000)));
  const gears = layoutPanel(pw, H, m, seed, fixed, maxG);
  let shadows = '', caps = '', wheels = '';
  const items = [];
  gears.forEach((g, i) => {
    const mats = ['B', 'B', 'B', 'D', 'S'];
    const mat = rnd() < 0.2 ? 'S' : rnd() < 0.3 ? 'D' : 'B';
    const out = gearSVG({ N: g.N, m, mat, seed: seed * 100 + i });
    g.R = out.R;
    wheels += `<div class="wmi-w" style="position:absolute;left:${f2(g.x - out.R)}px;top:${f2(g.y - out.R)}px;width:${f2(out.R * 2)}px;height:${f2(out.R * 2)}px;will-change:transform;transform:rotate(${f2((g.th * 180) / Math.PI)}deg)">${out.svg}</div>`;
    shadows += `<circle cx="${f2(g.x + 4)}" cy="${f2(g.y + 7)}" r="${f2(out.ra * 1.05)}" fill="url(#wmi-Sh)"/>`;
    const capR = Math.max(m * 2.5, Math.min(out.hubR * 0.82, 16));
    if (g.rp > m * 7) caps += (rnd() < 0.42 ? ruby : screw)(g.x, g.y, capR, rnd() * 180);
    // скорость: общая окружная скорость, знак по зацеплению
    g.omega = (g.dir * V_PITCH * 180) / (Math.PI * g.rp);
    g.th0 = (g.th * 180) / Math.PI;
    items.push(g);
  });
  let balHTML = '';
  if (bal) {
    const R = bal.r + 6;
    shadows += `<circle cx="${f2(bal.x + 4)}" cy="${f2(bal.y + 7)}" r="${f2(bal.r * 1.12)}" fill="url(#wmi-Sh)"/>`;
    balHTML = `<div class="wmi-bal" style="position:absolute;left:${f2(bal.x - R)}px;top:${f2(bal.y - R)}px;width:${f2(R * 2)}px;height:${f2(R * 2)}px;will-change:transform">${balanceSVG(bal.r, seed + 5)}</div>`;
    caps += ruby(bal.x, bal.y, bal.r * 0.2, 0);
  }
  const inner = side === 'L' ? 'right' : 'left';
  const dirGrad = side === 'L' ? '90deg' : '270deg';
  const rail = `<div style="position:absolute;top:0;bottom:0;${inner}:0;width:17px;background:radial-gradient(circle at 50% 35px,#fbeab0 0 1.4px,#8a6a25 2.6px,#2b1d07 4.2px,transparent 4.8px) 0 0/17px 74px repeat-y,linear-gradient(${dirGrad},#4a3410,#b28b37 22%,#f4dc92 46%,#c09a45 70%,#4a3410)"></div>`;
  const sheen = 'linear-gradient(135deg,rgba(255,235,180,.1) 0%,rgba(0,0,0,0) 40%,rgba(0,0,0,.28) 100%),radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%)';
  const grain = grainURL();
  const shadowSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${f2(pw)}" height="${f2(H)}"><defs><radialGradient id="s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".84" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>${shadows.replace(/url\(#wmi-Sh\)/g, 'url(#s)')}</svg>`;
  const shadowURI = 'data:image/svg+xml,' + encodeURIComponent(shadowSVG);
  const html = `<div class="wmi-p" style="position:absolute;top:0;bottom:0;width:${f2(pw)}px;${side === 'L' ? 'left:0' : 'right:0'};will-change:transform">
<div style="position:absolute;inset:0;overflow:hidden;background:url(&quot;${shadowURI}&quot;) 0 0/100% 100% no-repeat,${PLATE}">
${wheels}${balHTML}
<svg width="${f2(pw)}" height="${f2(H)}" style="position:absolute;left:0;top:0;pointer-events:none">${caps}</svg>
<div style="position:absolute;inset:0;background:${sheen}${grain ? `,url(${grain})` : ''}"></div>
${rail}
</div>
<div style="position:absolute;top:0;bottom:0;${inner}:-50px;width:50px;background:linear-gradient(${side === 'L' ? '90deg' : '270deg'},rgba(0,0,0,.7),rgba(0,0,0,0))"></div>
</div>`;
  return { html, items, hasBalance: !!bal };
}

/* ---------- запуск ---------- */
export function startIntro({ container, onDone, reduced }) {
  let state = 0; // 0 идёт, 1 затухает, 2 готово
  const timers = [];
  const anims = [];
  const root = container.parentElement || container;

  function cleanup() {
    try { anims.forEach((a) => { try { a.cancel(); } catch (e) { /* noop */ } }); } catch (e) { /* noop */ }
    try { container.innerHTML = ''; } catch (e) { /* noop */ }
  }
  function fin() {
    if (state === 2) return;
    state = 2;
    timers.forEach(clearTimeout);
    try { root.style.opacity = '0'; } catch (e) { /* noop */ }
    cleanup();
    try { onDone && onDone(); } catch (e) { console.error(e); }
  }
  function end(ms) {
    if (state) return;
    state = 1;
    timers.forEach(clearTimeout);
    timers.length = 0;
    if (ms > 0 && root.animate) {
      let cur = 1;
      try { cur = parseFloat(getComputedStyle(root).opacity); if (isNaN(cur)) cur = 1; } catch (e) { /* noop */ }
      try {
        const a = root.animate([{ opacity: cur }, { opacity: 0 }], { duration: ms, fill: 'forwards', easing: 'ease' });
        a.onfinish = fin;
        anims.push(a);
      } catch (e) { /* noop */ }
      timers.push(setTimeout(fin, ms + 300));
    } else {
      try { root.style.opacity = '0'; } catch (e) { /* noop */ }
      timers.push(setTimeout(fin, 30));
    }
  }

  const api = { skip() { end(350); } };
  if (reduced) { end(0); return api; }

  try {
    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;
    let bgInfo = null;
    const pw = Math.ceil(W / 2) + 9;           // перекрытие у шва
    const m = Math.min(4, Math.max(2.5, H / 250));
    const L = buildPanel('L', pw, H, m, 11, true);
    const Rr = buildPanel('R', pw, H, m, 29, false);

    // фон-механизм за створками (виден в щели)
    const bigR = H * 0.52, N1 = 44, N2 = 26, mb = (2 * bigR) / N1, rp2 = (mb * N2) / 2;
    const bg = [gearSVG({ N: N1, m: mb, mat: 'D', seed: 901 }), gearSVG({ N: N2, m: mb, mat: 'D', seed: 902 })];
    const cx1 = W * 0.5, cy1 = H * 0.46, bAng = 0.55;
    const cx2 = cx1 + (bigR + rp2) * Math.cos(bAng), cy2 = cy1 + (bigR + rp2) * Math.sin(bAng);
    const th2 = ((bAng + Math.PI - (TAU / N2) * (0.5 - bAng / (TAU / N1))) * 180) / Math.PI;
    bgInfo = { th2, w2: N1 / N2 };
    const bgHTML = `<div style="position:absolute;inset:0;background:${PLATE}"></div>
<div class="wmi-bg" style="visibility:hidden;position:absolute;left:${f2(cx1 - bg[0].R)}px;top:${f2(cy1 - bg[0].R)}px;width:${f2(bg[0].R * 2)}px;height:${f2(bg[0].R * 2)}px;will-change:transform">${bg[0].svg}</div>
<div class="wmi-bg" style="visibility:hidden;position:absolute;left:${f2(cx2 - bg[1].R)}px;top:${f2(cy2 - bg[1].R)}px;width:${f2(bg[1].R * 2)}px;height:${f2(bg[1].R * 2)}px;will-change:transform;transform:rotate(${f2(th2)}deg)">${bg[1].svg}</div>
<div style="position:absolute;inset:0;background:rgba(12,9,5,.5)"></div>
<div class="wmi-veil" style="position:absolute;top:0;bottom:0;left:${f2(W * 0.2)}px;width:${f2(W * 0.6)}px;background:linear-gradient(90deg,rgba(255,232,178,0),rgba(255,226,160,.22) 36%,rgba(255,240,205,.88) 50%,rgba(255,226,160,.22) 64%,rgba(255,232,178,0));opacity:0;will-change:opacity"></div>`;

    container.style.position = 'absolute';
    container.style.overflow = 'hidden';
    container.innerHTML = DEFS + bgHTML + L.html + Rr.html;

    const q = (sel) => Array.from(container.querySelectorAll(sel));
    const panels = q('.wmi-p');
    const wheelsL = q('.wmi-p')[0].querySelectorAll('.wmi-w');
    const wheelsR = q('.wmi-p')[1].querySelectorAll('.wmi-w');
    const bal = container.querySelector('.wmi-bal');
    const veil = container.querySelector('.wmi-veil');
    const bgw = q('.wmi-bg');

    // прогрев: два кадра, чтобы слои растеризовались до старта анимаций
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (state) return;
      if (!container.animate) { timers.push(setTimeout(() => end(FADE_MS), 3000)); return; }
      const run = (el, kf, opt) => { try { anims.push(el.animate(kf, Object.assign({ fill: 'forwards' }, opt))); } catch (e) { /* noop */ } };
      const spin = (els, items) => {
        els.forEach((el, i) => {
          const g = items[i];
          if (!g) return;
          const A = (g.omega * SPIN_MS) / 1000;
          run(el, [
            { transform: `rotate(${f2(g.th0)}deg)`, easing: 'cubic-bezier(.4,0,1,1)' },
            { offset: 0.1, transform: `rotate(${f2(g.th0 + A * 0.052)}deg)` },
            { transform: `rotate(${f2(g.th0 + A)}deg)` },
          ], { duration: SPIN_MS });
        });
      };
      spin(wheelsL, L.items);
      spin(wheelsR, Rr.items);
      if (bal) run(bal, [{ transform: 'rotate(-110deg)' }, { transform: 'rotate(110deg)' }], { duration: 650, iterations: 8, direction: 'alternate', easing: 'ease-in-out' });
      bgw.forEach((el, i) => run(el, i ? [{ transform: `rotate(${f2(bgInfo.th2)}deg)` }, { transform: `rotate(${f2(bgInfo.th2 - 26 * bgInfo.w2)}deg)` }] : [{ transform: 'rotate(0deg)' }, { transform: 'rotate(26deg)' }], { duration: SPIN_MS, easing: 'linear' }));
      // створки: дрожь механизма, затем раздвижение
      const travel = Math.ceil(W / 2) + 70;
      const o = T_OPEN_START / T_MOVE_END;
      [[panels[0], -1], [panels[1], 1]].forEach(([el, s]) => {
        run(el, [
          { transform: 'translate3d(0,0,0)', easing: 'ease-out' },
          { offset: 0.04, transform: `translate3d(${2 * s}px,0,0)`, easing: 'ease-in-out' },
          { offset: 0.08, transform: `translate3d(${-1.6 * s}px,0,0)`, easing: 'ease-in-out' },
          { offset: 0.13, transform: `translate3d(${1.1 * s}px,0,0)`, easing: 'ease-in-out' },
          { offset: 0.18, transform: 'translate3d(0,0,0)', easing: 'linear' },
          { offset: o, transform: 'translate3d(0,0,0)', easing: 'cubic-bezier(.66,0,.26,1)' },
          { transform: `translate3d(${travel * s}px,0,0)` },
        ], { duration: T_MOVE_END });
      });
      if (veil) run(veil, [
        { opacity: 0 }, { offset: o, opacity: 0 }, { offset: 0.45, opacity: 1 }, { offset: 0.75, opacity: 0.85 }, { opacity: 0 },
      ], { duration: T_MOVE_END });
      timers.push(setTimeout(() => { bgw.forEach((el) => { el.style.visibility = 'visible'; }); }, T_OPEN_START - 150));
      timers.push(setTimeout(() => end(FADE_MS), T_FADE_START));
    }));
    timers.push(setTimeout(() => end(FADE_MS), 9000)); // страховка
  } catch (e) {
    console.error(e);
    end(0);
  }
  return api;
}
