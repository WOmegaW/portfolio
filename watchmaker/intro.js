// Хронос — вход: 3D-пролёт камеры сквозь латунные шестерни (three.js, локально).
// Контракт: startIntro({container, onDone, reduced}) -> {skip()}
import * as THREE from './vendor/three.module.min.js';

const GRAPHITE = 0x0e0e10;
const BRASS = 0xc9a24b;
const IVORY = 0xefe6d2;
const DURATION = 5.2; // сек, 3D-пролёт
const FADE_MS = 700;

/* ---------- общее: управление завершением ---------- */
function makeFinisher(container, onDone, cleanup) {
  let state = 0; // 0 идёт, 1 затухает, 2 готово
  let timer = 0;
  function finish(fast) {
    if (state) return;
    state = 1;
    const ms = fast ? 0 : FADE_MS;
    try {
      container.style.transition = ms ? `opacity ${ms}ms ease` : 'none';
      container.style.opacity = '0';
    } catch (e) { /* noop */ }
    timer = setTimeout(() => {
      state = 2;
      try { cleanup(); } catch (e) { /* noop */ }
      try { onDone && onDone(); } catch (e) { console.error(e); }
    }, ms + 30);
  }
  return { finish, isActive: () => state === 0, isDone: () => state === 2, kill: () => clearTimeout(timer) };
}

/* ---------- форма шестерни (общая для 3D и 2D) ---------- */
// Зуб по центру на угле 0. Возвращает массив точек контура.
function toothOutline(N, rPitch, m) {
  const rOut = rPitch + m * 0.9, rRoot = rPitch - m * 1.1;
  const pts = [];
  const step = (Math.PI * 2) / N;
  for (let i = 0; i < N; i++) {
    const a = i * step;
    const w = [-0.5, -0.27, -0.17, 0.17, 0.27, 0.5];
    const r = [rRoot, rRoot, rOut, rOut, rRoot, rRoot];
    for (let k = 0; k < 6; k++) {
      if (i > 0 && k === 0) continue; // стык с предыдущим
      const aa = a + w[k] * step;
      pts.push([Math.cos(aa) * r[k], Math.sin(aa) * r[k]]);
    }
  }
  return pts;
}

/* ================= 3D ================= */
function buildGearGeometry(N, m, thickness, kind) {
  const rPitch = (N * m) / 2;
  const shape = new THREE.Shape();
  toothOutline(N, rPitch, m).forEach((p, i) => (i ? shape.lineTo(p[0], p[1]) : shape.moveTo(p[0], p[1])));
  shape.closePath();
  const rRoot = rPitch - m * 1.1;
  const hole = (r0, r1, a0, a1) => {
    // сектор-окно между спицами
    const h = new THREE.Path();
    const seg = 10;
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((a1 - a0) * i) / seg;
      i ? h.lineTo(Math.cos(a) * r1, Math.sin(a) * r1) : h.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    }
    for (let i = seg; i >= 0; i--) {
      const a = a0 + ((a1 - a0) * i) / seg;
      h.lineTo(Math.cos(a) * r0, Math.sin(a) * r0);
    }
    h.closePath();
    return h;
  };
  if (kind === 'ring') {
    // кольцевая шестерня: широкое отверстие для камеры
    const inner = rRoot * 0.52;
    const c = new THREE.Path();
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      i ? c.lineTo(Math.cos(a) * inner, Math.sin(a) * inner) : c.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    }
    c.closePath();
    shape.holes.push(c);
  } else {
    const hub = Math.max(rRoot * 0.2, m * 1.2);
    const rim = rRoot * 0.82;
    const spokes = N > 30 ? 6 : N > 18 ? 5 : 4;
    const gap = (Math.PI * 2) / spokes;
    const sw = Math.min(0.2, (m * 1.1) / rRoot * 1.8); // половина ширины спицы, рад.
    for (let i = 0; i < spokes; i++) {
      const a0 = i * gap + sw + 0.05, a1 = (i + 1) * gap - sw - 0.05;
      shape.holes.push(hole(hub * 1.5, rim, a0, a1));
    }
    const c = new THREE.Path();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      i ? c.lineTo(Math.cos(a) * hub * 0.5, Math.sin(a) * hub * 0.5) : c.moveTo(Math.cos(a) * hub * 0.5, Math.sin(a) * hub * 0.5);
    }
    c.closePath();
    shape.holes.push(c);
  }
  const bev = Math.min(thickness * 0.28, m * 0.35);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 2, curveSegments: 6,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function createWebGL(container, onDone, finisher) {
  const mobile = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 700;
  const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
  const gl = renderer.getContext();
  if (!gl) throw new Error('no webgl');
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(GRAPHITE, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(GRAPHITE);
  scene.fog = new THREE.FogExp2(0x0e0e10, 0.04);

  // процедурное окружение (мягкие тёплые панели) -> PMREM
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x15130f);
  const panel = (w, h, x, y, z, col, k) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };
  panel(14, 8, 0, 9, 4, 0xfff0d0, 9);
  panel(8, 14, -10, 1, 2, 0xffd9a0, 5);
  panel(8, 14, 10, 0, -3, 0xcfe0ff, 2.2);
  panel(12, 5, 0, -8, 0, 0xc9a24b, 2.5);
  panel(10, 10, 0, 0, -12, 0xffe2b0, 6);
  panel(10, 10, 0, 0, 12, 0x6a5a3a, 1.2);
  const envRT = pmrem.fromScene(envScene, 0.03);
  scene.environment = envRT.texture;
  envScene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });

  // свет
  scene.add(new THREE.AmbientLight(0x443826, 0.6));
  const key = new THREE.PointLight(0xffc880, 60, 40, 1.6); // тёплый — едет с камерой
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 1.4); // контровой
  rim.position.set(-4, 6, -10);
  scene.add(rim);
  const warm = new THREE.DirectionalLight(0xffb866, 1.1);
  warm.position.set(5, 3, 6);
  scene.add(warm);

  const mat = new THREE.MeshStandardMaterial({ color: BRASS, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.25 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x8a6a2c, metalness: 0.85, roughness: 0.38, envMapIntensity: 1.0 });

  // шестерни
  const M = 0.28;
  const geoCache = new Map();
  const getGeo = (N, kind, th) => {
    const k = `${N}|${kind}|${th}`;
    if (!geoCache.has(k)) geoCache.set(k, buildGearGeometry(N, M, th, kind));
    return geoCache.get(k);
  };
  const gears = []; // {mesh, base, dir, speed, N, parent, theta, phase}
  const LAYERS = 11, SPACING = 3.8, Z0 = 0;
  const layerCenter = (i) => {
    const z = Z0 - i * SPACING;
    return new THREE.Vector3(Math.sin(i * 0.9) * 0.5, Math.cos(i * 0.7) * 0.4, z);
  };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const baseSpeed = 0.55; // рад/с главной

  const addGear = (N, kind, th, pos, mate, theta, speedBase, zTilt) => {
    const mesh = new THREE.Mesh(getGeo(N, kind, th), kind === 'ring' ? mat : (N % 2 ? matDark : mat));
    mesh.position.copy(pos);
    scene.add(mesh);
    const g = { mesh, base: pos.clone(), N, mate, theta, speedBase, phase0: 0, angle: 0, disp: 0 };
    gears.push(g);
    return g;
  };

  for (let i = 0; i < LAYERS; i++) {
    const c = layerCenter(i);
    const sgn = i % 2 ? -1 : 1;
    const NR = 32;
    const ring = addGear(NR, 'ring', 0.85, c, null, 0, sgn * baseSpeed);
    ring.phase0 = rnd() * 6;
    const rR = (NR * M) / 2;
    // партнёры, зацепленные с кольцом снаружи
    const partners = [[26, rnd() * 6.28, 'spoke'], [18, rnd() * 6.28, 'spoke']];
    let prev = null;
    partners.forEach(([N, th, kind], idx) => {
      const rp = (N * M) / 2;
      const ang = idx === 0 ? th : partners[0][1] + 2.1 + rnd() * 1.4;
      const p = c.clone().add(new THREE.Vector3(Math.cos(ang) * (rR + rp - M * 0.2), Math.sin(ang) * (rR + rp - M * 0.2), 0));
      const g = addGear(N, kind, 0.7, p, ring, ang, 0);
      prev = g;
      // третья шестерня, зацепленная с партнёром, дальше от оси
      if (idx === 0) {
        const N3 = 14 + Math.floor(rnd() * 8);
        const r3 = (N3 * M) / 2;
        const ang3 = ang + (rnd() - 0.5) * 1.6;
        const p3 = p.clone().add(new THREE.Vector3(Math.cos(ang3) * (rp + r3 - M * 0.2), Math.sin(ang3) * (rp + r3 - M * 0.2), 0));
        addGear(N3, 'spoke', 0.6, p3, g, ang3, 0);
      }
    });
    // малые шестерни в промежутке между слоями (камера пролетает мимо них)
    if (i < LAYERS - 1) {
      const c2 = layerCenter(i + 0.5);
      for (let k = 0; k < 2; k++) {
        const Ns = 12 + ((i + k) % 3) * 3;
        const rs = (Ns * M) / 2;
        const ang = i * 1.9 + k * Math.PI + 0.6;
        const dist = 1.7 + rs + 0.4 + k * 0.5;
        const pos = new THREE.Vector3(c2.x + Math.cos(ang) * dist, c2.y + Math.sin(ang) * dist, c2.z);
        const g = addGear(Ns, 'spoke', 0.5, pos, null, 0, (k ? 1 : -1) * (0.8 + 0.2 * (i % 3)));
        g.phase0 = rnd() * 6;
      }
    }
  }
  // скорости и фазы зацепления
  const speedOf = (g) => {
    if (!g.mate) return g.speedBase;
    return -speedOf(g.mate) * (g.mate.N / g.N);
  };
  gears.forEach((g) => { g.speed = speedOf(g); });
  const angleOf = (g, t) => {
    if (!g.mate) return g.phase0 + g.speed * t;
    const a1 = angleOf(g.mate, t);
    const th = Math.atan2(g.base.y - g.mate.base.y, g.base.x - g.mate.base.x);
    return -(a1 - th) * (g.mate.N / g.N) + th + Math.PI + Math.PI / g.N;
  };
  // укоренить цепочки: у зависимых phase берётся из formula, у ring — phase0

  // искры/пыль
  const PN = 360;
  const ppos = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) {
    ppos[i * 3] = (rnd() - 0.5) * 12;
    ppos[i * 3 + 1] = (rnd() - 0.5) * 8;
    ppos[i * 3 + 2] = 4 - rnd() * (LAYERS * SPACING + 8);
  }
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute('position', new THREE.BufferAttribute(ppos, 3));
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,236,190,1)'); g.addColorStop(0.35, 'rgba(255,200,110,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  })();
  const pmat = new THREE.PointsMaterial({
    map: dotTex, size: 0.12, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8, sizeAttenuation: true,
  });
  const points = new THREE.Points(pgeo, pmat);
  scene.add(points);

  // свет в конце туннеля
  const endGlow = new THREE.Mesh(
    new THREE.CircleGeometry(7, 48),
    new THREE.MeshBasicMaterial({ color: 0xfff1d0, fog: false, toneMapped: false })
  );
  endGlow.position.set(layerCenter(LAYERS - 1).x, layerCenter(LAYERS - 1).y, layerCenter(LAYERS - 1).z - 12);
  scene.add(endGlow);

  // камера и сплайн
  const camPts = [new THREE.Vector3(0.4, 0.2, 7)];
  for (let i = 0; i < LAYERS; i++) {
    const c = layerCenter(i);
    camPts.push(new THREE.Vector3(c.x * 0.8 + Math.sin(i * 1.7) * 0.3, c.y * 0.8 + Math.cos(i * 1.3) * 0.25, c.z + 1.1));
    const c2 = layerCenter(i + 0.5);
    camPts.push(new THREE.Vector3(c2.x * 0.3, c2.y * 0.3, c2.z));
  }
  const last = layerCenter(LAYERS - 1);
  camPts.push(new THREE.Vector3(last.x * 0.4, last.y * 0.4, last.z - 3.5));
  const curve = new THREE.CatmullRomCurve3(camPts, false, 'centripetal');
  const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 120);
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);

  // вспышка (DOM, внутри контейнера)
  const flash = document.createElement('div');
  flash.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,#fff8e6 0%,#efe6d2 45%,#e3c98a 100%);';
  container.appendChild(flash);

  function resize() {
    const w = container.clientWidth || innerWidth, h = container.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 80 : 68;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  // профиль скорости: разгон 0..0.15, равномерно, торможение 0.8..1
  const prog = (u) => {
    const a = 0.16, b = 0.78;
    const v = 1 / (1 - a / 2 - (1 - b) / 2);
    if (u < a) return (v * u * u) / (2 * a);
    if (u < b) return (v * a) / 2 + v * (u - a);
    const d = 1 - b, t = u - b;
    return (v * a) / 2 + v * (b - a) + v * (t - (t * t) / (2 * d));
  };

  let t0 = performance.now(), raf = 0, running = true;
  const flashFrom = 0.8;
  function frame(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    const u = Math.min(t / DURATION, 1);
    const s = prog(u);
    curve.getPointAt(Math.min(s, 0.999), tmpA);
    curve.getPointAt(Math.min(s + 0.03, 1), tmpB);
    const sway = Math.sin(t * 1.7) * 0.07, swayY = Math.cos(t * 1.3) * 0.05;
    camera.position.set(tmpA.x + sway, tmpA.y + swayY, tmpA.z);
    camera.up.copy(up).applyAxisAngle(tmpB.clone().sub(tmpA).normalize(), Math.sin(t * 0.9) * 0.1 + (tmpB.x - tmpA.x) * 0.25);
    camera.lookAt(tmpB);
    key.position.copy(camera.position).add(new THREE.Vector3(0.3, 0.8, -1));
    // расхождение шестерён в финале
    const dsp = u > 0.78 ? Math.pow((u - 0.78) / 0.22, 2) * 5 : 0;
    gears.forEach((g) => {
      g.mesh.rotation.z = angleOf(g, t);
      if (dsp) {
        const dx = g.base.x - tmpA.x, dy = g.base.y - tmpA.y;
        const l = Math.hypot(dx, dy) || 1;
        g.mesh.position.set(g.base.x + (dx / l) * dsp, g.base.y + (dy / l) * dsp, g.base.z);
      }
    });
    points.rotation.z = t * 0.03;
    const f = u > flashFrom ? (u - flashFrom) / (1 - flashFrom) : 0;
    flash.style.opacity = String(Math.min(1, f * f * 1.1));
    camera.fov = (innerWidth / innerHeight < 0.8 ? 80 : 68) + f * 14;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (u >= 1) { running = false; finisher.finish(); return; }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return function dispose() {
    running = false;
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
    geoCache.forEach((g) => g.dispose());
    mat.dispose(); matDark.dispose(); pgeo.dispose(); pmat.dispose(); dotTex.dispose(); endGlow.geometry.dispose(); endGlow.material.dispose();
    envRT.dispose(); pmrem.dispose();
    renderer.dispose();
    try { renderer.forceContextLoss(); } catch (e) { /* noop */ }
    canvas.remove(); flash.remove();
  };
}

/* ================= 2D-запасной вариант ================= */
function create2D(container, finisher, ms) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;background:#0e0e10;';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return null; }
  let W = 0, H = 0, dpr = 1;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = container.clientWidth || innerWidth; H = container.clientHeight || innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
  };
  size();
  addEventListener('resize', size);
  const outlines = new Map();
  const path = (N, r) => {
    const k = N + '|' + r;
    if (!outlines.has(k)) {
      const p = new Path2D();
      toothOutline(N, r, (2 * r) / N).forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
      p.closePath();
      p.arc(0, 0, r * 0.55, 0, Math.PI * 2, true);
      outlines.set(k, p);
    }
    return outlines.get(k);
  };
  const defs = [[0.0, 0.0, 38, 1], [0.5, -0.1, 24, -1.58], [-0.55, 0.15, 20, -1.9], [0.15, 0.55, 16, 2.4], [-0.2, -0.5, 14, 2.7]];
  const t0 = performance.now();
  let raf = 0, running = true;
  function frame(now) {
    if (!running) return;
    const u = Math.min((now - t0) / ms, 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0e0e10'; ctx.fillRect(0, 0, W, H);
    const base = Math.min(W, H) * 0.3;
    const zoom = 1 + u * u * 4;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(zoom, zoom);
    defs.forEach(([x, y, N, sp], i) => {
      const r = N * 0.0085 * base * 3.3;
      ctx.save();
      ctx.translate(x * base * 1.6, y * base * 1.6);
      ctx.rotate(sp * u * 2.4 + i);
      const g = ctx.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, '#efe6d2'); g.addColorStop(0.45, '#c9a24b'); g.addColorStop(1, '#6e5421');
      ctx.fillStyle = g; ctx.globalAlpha = 0.9;
      ctx.fill(path(N, r), 'evenodd');
      ctx.restore();
    });
    ctx.restore();
    const f = u > 0.7 ? (u - 0.7) / 0.3 : 0;
    if (f) { ctx.fillStyle = `rgba(239,230,210,${f})`; ctx.fillRect(0, 0, W, H); }
    if (u >= 1) { running = false; finisher.finish(); return; }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return function dispose() {
    running = false; cancelAnimationFrame(raf);
    removeEventListener('resize', size);
    canvas.remove();
  };
}

/* ================= публичный вход ================= */
export function startIntro({ container, onDone, reduced } = {}) {
  let disposeFn = () => {};
  const finisher = makeFinisher(container, onDone, () => disposeFn());
  const done = { skip() { finisher.finish(); } };
  if (!container) { try { onDone && onDone(); } catch (e) { console.error(e); } return done; }
  container.style.opacity = '1';

  if (reduced) {
    // без движения: сразу открываем сайт
    setTimeout(() => finisher.finish(true), 0);
    return done;
  }
  let ok = false;
  try {
    const probe = document.createElement('canvas');
    if (probe.getContext('webgl2') || probe.getContext('webgl')) {
      disposeFn = createWebGL(container, onDone, finisher);
      ok = true;
    }
  } catch (e) {
    try { disposeFn(); } catch (_) { /* noop */ }
    container.querySelectorAll('canvas').forEach((c) => c.remove());
    ok = false;
  }
  if (!ok) {
    let d = null;
    try { d = create2D(container, finisher, 2200); } catch (e) { d = null; }
    if (d) disposeFn = d; else setTimeout(() => finisher.finish(true), 0);
  }
  return done;
}
