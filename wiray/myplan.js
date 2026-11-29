/* WI·RAY — «Моя квартира»: план владельца (размеры, стены, двери, зона тревоги, устройства).
 * Чистые функции без DOM: каждая возвращает новый план. Работает в браузере (window.WiRayMyPlan) и в Node. */
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M; else root.WiRayMyPlan = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const SNAP = 0.25, MIN = 2, MAX = 30;
  const snap = (v) => Math.round(v / SNAP) * SNAP;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r2 = (v) => Math.round(v * 100) / 100;

  // Шаблон: две комнаты, роутер у двери посередине, компьютер рядом
  function template() {
    return {
      w: 8, h: 5,
      walls: [{ x0: 4, y0: 0, x1: 4, y1: 2, kind: 'wall' }, { x0: 4, y0: 2, x1: 4, y1: 2.9, kind: 'door' }, { x0: 4, y0: 2.9, x1: 4, y1: 5, kind: 'wall' }],
      zone: { x0: 4.25, y0: 0, x1: 8, y1: 5 },
      nodes: [{ id: 'router', kind: 'router', x: 3.75, y: 2.45 }, { id: 'pc', kind: 'pc', x: 3.25, y: 3 }]
    };
  }

  // Проверка того, что лежит в localStorage: всё лишнее и битое отбрасываем
  function normalize(raw) {
    if (!raw || typeof raw !== 'object') return template();
    const w = clamp(+raw.w || 8, MIN, MAX), h = clamp(+raw.h || 5, MIN, MAX);
    const num = (v, m) => clamp(+v || 0, 0, m);
    const walls = (Array.isArray(raw.walls) ? raw.walls : []).slice(0, 200)
      .map(q => ({ x0: num(q.x0, w), y0: num(q.y0, h), x1: num(q.x1, w), y1: num(q.y1, h), kind: q.kind === 'door' ? 'door' : 'wall' }))
      .filter(q => Math.hypot(q.x1 - q.x0, q.y1 - q.y0) >= 0.2);
    const z = raw.zone && typeof raw.zone === 'object' ? { x0: num(raw.zone.x0, w), y0: num(raw.zone.y0, h), x1: num(raw.zone.x1, w), y1: num(raw.zone.y1, h) } : null;
    const nodes = (Array.isArray(raw.nodes) ? raw.nodes : []).slice(0, 40)
      .filter(n => n && typeof n.id === 'string' && n.id.length <= 60)
      .map(n => ({ id: n.id, kind: ['router', 'pc', 'esp'].includes(n.kind) ? n.kind : 'esp', x: num(n.x, w), y: num(n.y, h) }));
    if (!nodes.some(n => n.kind === 'router')) nodes.unshift({ id: 'router', kind: 'router', x: w / 2, y: h / 2 });
    if (!nodes.some(n => n.kind === 'pc')) nodes.splice(1, 0, { id: 'pc', kind: 'pc', x: Math.min(w, w / 2 + 0.6), y: h / 2 });
    return { w, h, walls, zone: z && Math.abs(z.x1 - z.x0) >= 0.25 && Math.abs(z.y1 - z.y0) >= 0.25 ? z : null, nodes };
  }

  function setSize(plan, w, h) {
    w = clamp(+w || plan.w, MIN, MAX); h = clamp(+h || plan.h, MIN, MAX);
    return normalize({ ...plan, w, h });
  }

  // Новая стена или дверь: по линейке (горизонтально или вертикально), с шагом 25 см.
  // Дверь вырезает проём в стене, на которой стоит.
  function addSegment(plan, x0, y0, x1, y1, kind) {
    const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    const seg = horiz
      ? { x0: snap(Math.min(x0, x1)), x1: snap(Math.max(x0, x1)), y0: snap(y0), y1: snap(y0) }
      : { y0: snap(Math.min(y0, y1)), y1: snap(Math.max(y0, y1)), x0: snap(x0), x1: snap(x0) };
    const fit = { x0: clamp(seg.x0, 0, plan.w), x1: clamp(seg.x1, 0, plan.w), y0: clamp(seg.y0, 0, plan.h), y1: clamp(seg.y1, 0, plan.h), kind: kind === 'door' ? 'door' : 'wall' };
    if (Math.hypot(fit.x1 - fit.x0, fit.y1 - fit.y0) < 0.2) return plan;
    let walls = plan.walls;
    if (fit.kind === 'door') walls = walls.flatMap(w => cut(w, fit));
    return { ...plan, walls: walls.concat([fit]) };
  }
  // вырезать из стены w промежуток d (если они на одной линии)
  function cut(w, d) {
    if (w.kind !== 'wall') return [w];
    const horiz = w.y0 === w.y1, dh = d.y0 === d.y1;
    if (horiz !== dh) return [w];
    if (horiz ? Math.abs(w.y0 - d.y0) > 0.05 : Math.abs(w.x0 - d.x0) > 0.05) return [w];
    const [a0, a1] = horiz ? [Math.min(w.x0, w.x1), Math.max(w.x0, w.x1)] : [Math.min(w.y0, w.y1), Math.max(w.y0, w.y1)];
    const [b0, b1] = horiz ? [d.x0, d.x1] : [d.y0, d.y1];
    if (b1 <= a0 || b0 >= a1) return [w];
    const parts = [];
    if (b0 - a0 >= 0.2) parts.push([a0, b0]);
    if (a1 - b1 >= 0.2) parts.push([b1, a1]);
    return parts.map(([p, q]) => horiz ? { x0: p, x1: q, y0: w.y0, y1: w.y0, kind: 'wall' } : { x0: w.x0, x1: w.x0, y0: p, y1: q, kind: 'wall' });
  }

  function setZone(plan, x0, y0, x1, y1) {
    const z = { x0: clamp(snap(Math.min(x0, x1)), 0, plan.w), y0: clamp(snap(Math.min(y0, y1)), 0, plan.h), x1: clamp(snap(Math.max(x0, x1)), 0, plan.w), y1: clamp(snap(Math.max(y0, y1)), 0, plan.h) };
    return { ...plan, zone: z.x1 - z.x0 >= 0.25 && z.y1 - z.y0 >= 0.25 ? z : plan.zone };
  }

  const segDist = (px, py, w) => {
    const dx = w.x1 - w.x0, dy = w.y1 - w.y0, L = dx * dx + dy * dy || 1, t = clamp(((px - w.x0) * dx + (py - w.y0) * dy) / L, 0, 1);
    return Math.hypot(px - (w.x0 + t * dx), py - (w.y0 + t * dy));
  };
  function nodeAt(plan, x, y, r) {
    let best = null, bd = r || 0.4;
    for (const n of plan.nodes) { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  // Ластик: датчик (роутер и компьютер не удаляются) → стена/дверь → зона
  function eraseAt(plan, x, y) {
    const n = nodeAt(plan, x, y, 0.35);
    if (n && n.kind === 'esp') return { ...plan, nodes: plan.nodes.filter(q => q !== n) };
    let bi = -1, bd = 0.3;
    plan.walls.forEach((w, i) => { const d = segDist(x, y, w); if (d < bd) { bd = d; bi = i; } });
    if (bi >= 0) return { ...plan, walls: plan.walls.filter((_, i) => i !== bi) };
    const z = plan.zone;
    if (z && x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1) return { ...plan, zone: null };
    return plan;
  }

  function moveNode(plan, id, x, y) {
    return { ...plan, nodes: plan.nodes.map(n => n.id === id ? { ...n, x: r2(clamp(x, 0.1, plan.w - 0.1)), y: r2(clamp(y, 0.1, plan.h - 0.1)) } : n) };
  }
  function addNode(plan, id, kind, x, y) {
    if (plan.nodes.some(n => n.id === id)) return plan;
    return { ...plan, nodes: plan.nodes.concat([{ id, kind: kind || 'esp', x: r2(x == null ? plan.w / 2 : x), y: r2(y == null ? plan.h / 2 : y) }]) };
  }
  function nextEspId(plan) { let i = 1; while (plan.nodes.some(n => n.id === 'esp' + i)) i++; return 'esp' + i; }

  // Рекомендованная расстановка: 6 датчиков по периметру (в симуляции — ошибка ≈ 0,9 м)
  function suggestEsp(plan) {
    const { w, h } = plan, m = 0.15;
    const pts = [[m, h / 2], [w * 0.25, m], [w * 0.75, m], [w - m, h / 2], [w * 0.75, h - m], [w * 0.25, h - m]];
    let p = { ...plan, nodes: plan.nodes.filter(n => n.kind !== 'esp' || !/^esp\d+$/.test(n.id)) };
    pts.forEach(([x, y]) => { p = addNode(p, nextEspId(p), 'esp', x, y); });
    return p;
  }

  // Пары живого сигнала → отрезки на плане. 'router-pc' — роутер и компьютер; любая другая пара — роутер и точка с тем же именем.
  function linkGeometry(plan, ids) {
    const router = plan.nodes.find(n => n.kind === 'router'), pc = plan.nodes.find(n => n.kind === 'pc');
    const geo = [], missing = [];
    for (const id of ids) {
      const b = id === 'router-pc' ? pc : plan.nodes.find(n => n.id === id);
      if (router && b) geo.push({ id, a: { x: router.x, y: router.y }, b: { x: b.x, y: b.y } }); else missing.push(id);
    }
    return { geo, missing };
  }

  return { SNAP, template, normalize, setSize, addSegment, setZone, eraseAt, moveNode, addNode, nextEspId, nodeAt, suggestEsp, linkGeometry };
});
