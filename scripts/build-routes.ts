// Routes the journeys. Land legs follow the listed stops and Roman-road
// waypoints. Sea legs are found with A* over a land/sea grid rasterised from
// Natural Earth coastlines, weighted to keep ships offshore where the sea
// allows, then smoothed and re-checked so no line crosses land.
// Output: public/data/journeys.json
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { JOURNEYS } from '../src/data/journeys.ts';
import { placeById } from '../src/data/places.ts';

import { COLS, ROWS, RES, N0, isLand, dist, cell, toLL, km, type LL } from './lib/grid.ts';

function nearestSea(i: number) {
  if (!isLand[i]) return i;
  const seen = new Set([i]); let frontier = [i];
  while (frontier.length) {
    const next: number[] = [];
    for (const c of frontier) {
      const x = c % COLS, y = (c / COLS) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const j = (y + dy) * COLS + (x + dx);
        if (seen.has(j)) continue; seen.add(j);
        if (!isLand[j]) return j;
        next.push(j);
      }
    }
    frontier = next;
  }
  return i;
}

// ---- A* with a binary heap
function astar(a: number, b: number): number[] {
  const g = new Float64Array(COLS * ROWS).fill(Infinity);
  const done = new Uint8Array(COLS * ROWS);
  const from = new Int32Array(COLS * ROWS).fill(-1);
  const heap: [number, number][] = [];
  const push = (n: [number, number]) => { heap.push(n); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0]; const last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const bx = b % COLS, by = (b / COLS) | 0;
  const h = (i: number) => Math.hypot((i % COLS) - bx, ((i / COLS) | 0) - by) * 0.85;
  g[a] = 0; push([h(a), a]);
  while (heap.length) {
    const [, i] = pop();
    if (done[i]) continue; done[i] = 1;
    if (i === b) break;
    const x = i % COLS, y = (i / COLS) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const j = ny * COLS + nx;
      if (isLand[j] && j !== b) continue;
      const lat = N0 - ny * RES;
      const step = Math.hypot(dx * Math.cos((lat * Math.PI) / 180), dy);
      const near = Math.max(0, (8 - dist[j]) / 8); // prefer open water
      const cost = g[i] + step * (1 + 3 * near * near);
      if (cost < g[j]) { g[j] = cost; from[j] = i; push([cost + h(j), j]); }
    }
  }
  const out: number[] = []; for (let c = b; c !== -1; c = from[c]) out.push(c);
  return out.reverse();
}

// line-of-sight across sea cells keeping at least `clear` cells from land
function clearLine(a: LL, b: LL, clear = 1) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (RES / 2));
  for (let k = 1; k < n; k++) {
    const t = k / n; const i = cell([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    if (isLand[i] || dist[i] < clear) return false;
  }
  return true;
}

function pull(path: LL[]) {
  const out = [path[0]]; let i = 0;
  while (i < path.length - 1) {
    let j = path.length - 1;
    while (j > i + 1 && !clearLine(path[i], path[j], 2)) j--;
    out.push(path[j]); i = j;
  }
  return out;
}

function chaikin(p: LL[], iters = 3) {
  for (let k = 0; k < iters; k++) {
    const o: LL[] = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = [p[i], p[i + 1]];
      o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    o.push(p[p.length - 1]); p = o;
  }
  return p;
}

const round = (p: LL[]) => p.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]);

function seaLeg(a: LL, b: LL): LL[] {
  if (km(a, b) < 16) return [a, b];
  const sa = nearestSea(cell(a)), sb = nearestSea(cell(b));
  const grid = astar(sa, sb).map(toLL);
  const pulled = pull(grid);
  const sm = chaikin(pulled);
  const ok = sm.every((p, k) => k === 0 || k === sm.length - 1 || !isLand[cell(p)]);
  return [a, ...(ok ? sm : pulled), b];
}

const out: Record<string, { legs: { from: string; to: string; mode: string; coords: number[][] }[] }> = {};
let problems = 0;
for (const j of JOURNEYS) {
  const legs = [];
  for (let s = 1; s < j.steps.length; s++) {
    const prev = j.steps[s - 1], cur = j.steps[s];
    const A = placeById[prev.place]?.coord as LL, B = placeById[cur.place]?.coord as LL;
    if (!A || !B) throw new Error(`unknown place in ${j.id}: ${prev.place} -> ${cur.place}`);
    const pts: LL[] = [A, ...((cur.via ?? []) as LL[]), B];
    let coords: LL[] = [];
    if (cur.mode === 'sea') {
      for (let k = 0; k < pts.length - 1; k++) {
        const seg = seaLeg(pts[k], pts[k + 1]);
        coords.push(...(k ? seg.slice(1) : seg));
      }
      // report any interior point on land (beyond the first/last 8 km)
      for (const p of coords) if (isLand[cell(p)] && km(p, A) > 8 && km(p, B) > 8 && !pts.some((v) => km(v, p) < 8)) { problems++; console.warn(`  land crossing ${j.id} ${prev.place}->${cur.place} at ${p.map((v) => v.toFixed(2))}`); break; }
    } else {
      coords = chaikin(pts, 2);
    }
    legs.push({ from: prev.place, to: cur.place, mode: cur.mode ?? 'land', coords: round(coords) });
  }
  out[j.id] = { legs };
  console.log(j.id, legs.length, 'legs');
}
// Busy first-century shipping lanes for the small animated vessels.
const LANES: LL[][] = [
  [[29.89, 31.21], [25.2, 34.6], [15.62, 38.2], [14.12, 40.82]], // Alexandrian grain ships to Puteoli
  [[34.892, 32.5], [29.89, 31.21]], // Caesarea to Alexandria
  [[22.993, 37.884], [27.3, 37.95]], // Cenchreae to Ephesus
  [[17.94, 40.64], [19.45, 41.31]], // Brundisium to Dyrrachium
  [[10.33, 36.85], [12.25, 41.73]], // Carthage to Ostia
  [[35.922, 36.123], [28.227, 36.451]], // Seleucia to Rhodes
  [[22.9444, 40.64], [23.63, 37.94]], // Thessalonica to Piraeus
];
const lanes = LANES.map((pts) => {
  const c: LL[] = [];
  for (let k = 0; k < pts.length - 1; k++) { const seg = seaLeg(pts[k], pts[k + 1]); c.push(...(k ? seg.slice(1) : seg)); }
  return round(c);
});
await fs.writeFile('public/data/journeys.json', JSON.stringify({ journeys: out, lanes }));
console.log(problems ? `${problems} legs cross land` : 'all sea legs clear of land');
if (process.env.DEBUG_ROUTES) {
  let n = 0; for (const v of isLand) n += v; console.log('land cells', n, 'of', isLand.length);
  const img = Buffer.alloc(COLS * ROWS * 3);
  for (let i = 0; i < isLand.length; i++) { const c = isLand[i] ? [200, 190, 160] : [120, 160, 175]; img.set(c, i * 3); }
  for (const j of Object.values(out)) for (const l of j.legs) for (const p of l.coords) { const i = cell(p as LL); img.set(l.mode === 'sea' ? [180, 40, 40] : [40, 90, 40], i * 3); }
  await sharp(img, { raw: { width: COLS, height: ROWS, channels: 3 } }).png().toFile(process.env.DEBUG_ROUTES);
}
