// Drawing kit for the illustrated asset library.
// Everything is hand-authored SVG: isometric primitives, painterly shapes and
// a watercolor filter. build-art.mjs rasterises the results to transparent WebP.

export const PAL = {
  ivory: '#F2EAD6', sage: '#8C9B79', forest: '#465E48', blue: '#799FAE',
  gray: '#92918B', terracotta: '#B67C5C', gold: '#C2A46B', charcoal: '#292D2B',
  // derived tints and shades
  ink: '#3a3530',
  limestone: '#E8DEC4', limeShade: '#CDBF9F', limeDark: '#AE9F80',
  marble: '#F0EBDF', marbleShade: '#D4CCBA', marbleDark: '#B5AC98',
  roof: '#B67C5C', roofLight: '#C99377', roofDark: '#93604A',
  sageLight: '#A9B596', sageDark: '#6F7F60', forestDark: '#33473A', forestLight: '#5E7759',
  grayLight: '#B9B6AC', grayDark: '#6E6D67', snow: '#F6F1E4',
  goldLight: '#D8C291', sand: '#DCCB9F', sandDark: '#BFA572', sandShade: '#A88D5E',
  water: '#799FAE', waterLight: '#A2BEC7', waterDark: '#5C8393',
  soil: '#9A7558', soilDark: '#76563F', wood: '#7A5A43', woodDark: '#5A4232',
};

// Seeded RNG so every build produces identical art.
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- isometric projection ----------------------------------------------
const C = Math.cos(Math.PI / 6);
export function iso(scale, ox, oy) {
  const P = (x, y, z = 0) => [ox + (x - y) * C * scale, oy + (x + y) * 0.5 * scale - z * scale];
  return P;
}
const f = (n) => Math.round(n * 10) / 10;
export const pts = (arr) => arr.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
export const poly = (arr, fill, extra = '') => `<polygon points="${pts(arr)}" fill="${fill}" ${extra}/>`;

const STROKE = `stroke="${PAL.ink}" stroke-opacity="0.55" stroke-width="1.1" stroke-linejoin="round"`;

// A scene collects drawables and sorts them back-to-front (painter's algorithm).
export class Scene {
  constructor(P) { this.P = P; this.items = []; }
  add(depth, svg) { this.items.push({ depth, svg }); return this; }
  render() { return this.items.sort((a, b) => a.depth - b.depth).map((i) => i.svg).join('\n'); }

  box(x, y, z, w, d, h, c, o = {}) {
    const P = this.P;
    const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
    let s = poly(left, c.left, STROKE) + poly(right, c.right, STROKE);
    if (!o.noTop) s += poly(top, c.top, STROKE);
    if (o.windows) s += this.windows(x, y, z, w, d, h, o.windows);
    this.add(o.depth ?? x + w + y + d + z * 0.01, `<g>${s}</g>`);
    return this;
  }

  windows(x, y, z, w, d, h, color) {
    const P = this.P; let s = '';
    const rows = Math.max(1, Math.floor(h / 1.1));
    for (let r = 0; r < rows; r++) {
      const zz = z + h * ((r + 0.45) / rows);
      for (let i = 0.6; i < w - 0.3; i += 1.1) {
        const [a, b] = P(x + i, y + d, zz);
        s += `<rect x="${f(a - 1.6)}" y="${f(b - 2.4)}" width="3.2" height="4.4" rx="1.4" fill="${color}" opacity="0.75"/>`;
      }
      for (let j = 0.6; j < d - 0.3; j += 1.1) {
        const [a, b] = P(x + w, y + j, zz);
        s += `<rect x="${f(a - 1.6)}" y="${f(b - 2.4)}" width="3.2" height="4.4" rx="1.4" fill="${color}" opacity="0.6"/>`;
      }
    }
    return s;
  }

  // gable roof; axis 'x' means the ridge runs along x
  roof(x, y, z, w, d, rh, c, axis = 'x', depth) {
    const P = this.P; let s = '';
    if (axis === 'x') {
      const m = y + d / 2;
      s += poly([P(x, y, z), P(x + w, y, z), P(x + w, m, z + rh), P(x, m, z + rh)], c.back ?? c.dark, STROKE);
      s += poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, m, z + rh), P(x, m, z + rh)], c.light, STROKE);
      s += poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, m, z + rh)], c.gable ?? c.dark, STROKE);
    } else {
      const m = x + w / 2;
      s += poly([P(x, y, z), P(x, y + d, z), P(m, y + d, z + rh), P(m, y, z + rh)], c.back ?? c.light, STROKE);
      s += poly([P(x + w, y, z), P(x + w, y + d, z), P(m, y + d, z + rh), P(m, y, z + rh)], c.dark, STROKE);
      s += poly([P(x, y + d, z), P(x + w, y + d, z), P(m, y + d, z + rh)], c.gable ?? c.light, STROKE);
    }
    this.add(depth ?? x + w + y + d + z * 0.01 + 0.001, `<g>${s}</g>`);
    return this;
  }

  // house = walls + terracotta gable roof (or flat roof with parapet)
  house(x, y, w, d, h, o = {}) {
    const walls = o.walls ?? { top: PAL.limestone, left: PAL.limestone, right: PAL.limeShade };
    const dep = x + w + y + d;
    this.box(x, y, o.z ?? 0, w, d, h, walls, { windows: o.windows ?? PAL.ink, depth: dep, noTop: !o.flat });
    if (o.flat) {
      this.box(x, y, (o.z ?? 0) + h, w, d, 0.18, { top: PAL.limeShade, left: walls.left, right: walls.right }, { depth: dep + 0.0005 });
    } else {
      this.roof(x - 0.1, y - 0.1, (o.z ?? 0) + h, w + 0.2, d + 0.2, o.rh ?? Math.min(w, d) * 0.45,
        o.roof ?? { light: PAL.roofLight, dark: PAL.roofDark, gable: PAL.roof }, o.axis ?? (w >= d ? 'x' : 'y'), dep + 0.001);
    }
    return this;
  }

  // column row along an edge. side 'front' = y+d edge, 'right' = x+w edge
  colonnade(x0, y0, x1, y1, z, h, n, c = {}) {
    const P = this.P;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const [a, b] = P(x, y, z); const [, bt] = P(x, y, z + h);
      const w = c.w ?? 3.2;
      const svg = `<g><rect x="${f(a - w / 2)}" y="${f(bt)}" width="${f(w)}" height="${f(b - bt)}" fill="url(#colGrad)" ${STROKE} stroke-width="0.6"/>`
        + `<rect x="${f(a - w / 2 - 0.9)}" y="${f(bt - 1)}" width="${f(w + 1.8)}" height="1.6" fill="${PAL.marbleShade}"/></g>`;
      this.add(x + y + z * 0.01 + 0.002, svg);
    }
    return this;
  }

  // classical temple: stepped podium, columns, pediment roof. Long axis along y.
  temple(x, y, w, d, o = {}) {
    const z0 = o.z ?? 0, ph = o.podium ?? 0.6, ch = o.colH ?? 2.4;
    const m = { top: PAL.marble, left: PAL.marbleShade, right: PAL.marbleDark };
    const dep = x + w + y + d + z0 * 0.01;
    this.box(x - 0.3, y - 0.3, z0, w + 0.6, d + 0.6, ph, m, { depth: dep - 0.5 });
    // cella (inner room) behind columns
    this.box(x + 0.45, y + 0.6, z0 + ph, w - 0.9, d - 1.2, ch, { top: PAL.marbleShade, left: PAL.limeShade, right: PAL.limeDark }, { depth: dep - 0.4 });
    const nf = o.front ?? 6, ns = o.side ?? 8;
    this.colonnade(x + 0.15, y + d - 0.15, x + w - 0.15, y + d - 0.15, z0 + ph, ch, nf);
    this.colonnade(x + w - 0.15, y + 0.15, x + w - 0.15, y + d - 0.4, z0 + ph, ch, ns);
    // entablature + roof drawn in front of columns
    const E = new Scene(this.P);
    E.box(x - 0.1, y - 0.1, z0 + ph + ch, w + 0.2, d + 0.2, 0.45, m);
    E.roof(x - 0.15, y - 0.15, z0 + ph + ch + 0.45, w + 0.3, d + 0.3, o.rh ?? w * 0.32,
      { light: o.roofLight ?? PAL.roofLight, dark: o.roofDark ?? PAL.roofDark, gable: PAL.marble, back: PAL.roofLight }, 'y');
    this.add(dep + 0.5, E.render());
    return this;
  }

  // a run of wall with crenellations between two points (axis aligned)
  wall(x0, y0, x1, y1, h, c, t = 0.5) {
    const crenel = (x, y, w, d) => this.box(x, y, h, w, d, 0.35, c);
    if (y0 === y1) {
      const [a, b] = x0 < x1 ? [x0, x1] : [x1, x0];
      this.box(a, y0, 0, b - a, t, h, c, { depth: b + y0 + t - 0.2 });
      for (let x = a; x < b - 0.3; x += 0.9) crenel(x, y0, 0.45, t);
    } else {
      const [a, b] = y0 < y1 ? [y0, y1] : [y1, y0];
      this.box(x0, a, 0, t, b - a, h, c, { depth: x0 + t + b - 0.2 });
      for (let y = a; y < b - 0.3; y += 0.9) crenel(x0, y, t, 0.45);
    }
    return this;
  }

  tower(x, y, s, h, c, o = {}) {
    this.box(x, y, o.z ?? 0, s, s, h, c, { windows: o.windows });
    for (const [dx, dy] of [[0, 0], [s - 0.4, 0], [0, s - 0.4], [s - 0.4, s - 0.4]]) this.box(x + dx, y + dy, (o.z ?? 0) + h, 0.4, 0.4, 0.4, c);
    return this;
  }
}

// Ground patch for a settlement: a soft iso lozenge with a thin earthen edge.
export function groundTile(P, x0, y0, w, d, top, edge = PAL.soil, thick = 0.5, r = rng(3)) {
  const pts_ = [];
  const N = 28;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const k = 1 + (r() - 0.5) * 0.14;
    pts_.push([x0 + w / 2 + Math.cos(a) * (w / 2) * k, y0 + d / 2 + Math.sin(a) * (d / 2) * k]);
  }
  const topPts = pts_.map(([x, y]) => P(x, y, 0));
  const lowPts = pts_.map(([x, y]) => P(x, y, -thick));
  return `<g filter="url(#wc)"><path d="${smooth(lowPts)}" fill="${edge}"/>`
    + `<path d="${smooth(topPts)}" fill="${top}" stroke="${PAL.ink}" stroke-opacity="0.35" stroke-width="1"/></g>`;
}

// Closed Catmull-Rom spline through points -> smooth organic outline.
export function smooth(p, closed = true) {
  const n = p.length; let d = `M${f(p[0][0])},${f(p[0][1])}`;
  const get = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

// ---- painterly natural forms (screen space) -------------------------------
export function blob(cx, cy, rx, ry, r, n = 12, jitter = 0.18) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (r() - 0.5) * jitter * 2;
    p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(p);
}

export function olive(cx, cy, s, r) {
  let g = `<path d="M${f(cx - 0.6 * s)},${f(cy)} q${f(0.4 * s)},${f(-1.2 * s)} ${f(0.2 * s)},${f(-2.6 * s)} l${f(0.9 * s)},0 q${f(-0.3 * s)},${f(1.2 * s)} ${f(0.4 * s)},${f(2.6 * s)}z" fill="${PAL.wood}"/>`;
  g += `<path d="${blob(cx, cy - 4.2 * s, 3.4 * s, 2.5 * s, r, 14, 0.22)}" fill="${PAL.sageDark}"/>`;
  g += `<path d="${blob(cx - 0.6 * s, cy - 4.8 * s, 2.7 * s, 1.9 * s, r, 12, 0.25)}" fill="${PAL.sage}"/>`;
  g += `<path d="${blob(cx - 1.2 * s, cy - 5.4 * s, 1.5 * s, 1.0 * s, r, 10, 0.25)}" fill="${PAL.sageLight}" opacity="0.9"/>`;
  return g;
}

export function cypress(cx, cy, s, r, col = PAL.forest) {
  const h = (6 + r() * 2) * s, w = 1.3 * s;
  return `<path d="M${f(cx)},${f(cy - h)} C${f(cx + w * 1.3)},${f(cy - h * 0.6)} ${f(cx + w)},${f(cy - h * 0.1)} ${f(cx)},${f(cy)} C${f(cx - w)},${f(cy - h * 0.1)} ${f(cx - w * 1.3)},${f(cy - h * 0.6)} ${f(cx)},${f(cy - h)}z" fill="${col}"/>`
    + `<path d="M${f(cx - w * 0.2)},${f(cy - h * 0.9)} C${f(cx - w * 0.9)},${f(cy - h * 0.6)} ${f(cx - w * 0.8)},${f(cy - h * 0.25)} ${f(cx - w * 0.3)},${f(cy - h * 0.1)}" fill="none" stroke="${PAL.forestLight}" stroke-width="${f(0.6 * s)}" stroke-linecap="round" opacity="0.8"/>`;
}

export function broadleaf(cx, cy, s, r, dark = PAL.forestDark, mid = PAL.forest, light = PAL.forestLight) {
  return `<rect x="${f(cx - 0.4 * s)}" y="${f(cy - 2 * s)}" width="${f(0.8 * s)}" height="${f(2 * s)}" fill="${PAL.woodDark}"/>`
    + `<path d="${blob(cx, cy - 4 * s, 3 * s, 2.7 * s, r, 12, 0.2)}" fill="${dark}"/>`
    + `<path d="${blob(cx - 0.5 * s, cy - 4.6 * s, 2.3 * s, 2 * s, r, 12, 0.22)}" fill="${mid}"/>`
    + `<path d="${blob(cx - 1.1 * s, cy - 5.3 * s, 1.2 * s, 1 * s, r, 9, 0.25)}" fill="${light}"/>`;
}

export function cedar(cx, cy, s, r) {
  let g = `<rect x="${f(cx - 0.45 * s)}" y="${f(cy - 3 * s)}" width="${f(0.9 * s)}" height="${f(3 * s)}" fill="${PAL.woodDark}"/>`;
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const ty = cy - (2.2 + i * 1.7) * s, tw = (4.4 - i * 0.9) * s;
    g += `<path d="${blob(cx + (r() - 0.5) * s, ty, tw, 0.8 * s, r, 10, 0.25)}" fill="${i % 2 ? PAL.forest : PAL.forestDark}"/>`;
    g += `<path d="${blob(cx - tw * 0.3, ty - 0.35 * s, tw * 0.5, 0.35 * s, r, 8, 0.2)}" fill="${PAL.forestLight}" opacity="0.8"/>`;
  }
  return g;
}

export function palm(cx, cy, s, r) {
  const lean = (r() - 0.5) * 2 * s;
  const tx = cx + lean, ty = cy - 9 * s;
  let g = `<path d="M${f(cx - 0.5 * s)},${f(cy)} Q${f(cx + lean * 0.3)},${f(cy - 5 * s)} ${f(tx - 0.3 * s)},${f(ty)} L${f(tx + 0.4 * s)},${f(ty)} Q${f(cx + lean * 0.3 + s)},${f(cy - 5 * s)} ${f(cx + 0.5 * s)},${f(cy)}z" fill="${PAL.wood}"/>`;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.05 + (i / 6) * 0.9) + (r() - 0.5) * 0.2;
    const ex = tx + Math.cos(a) * 4.2 * s, ey = ty - Math.sin(a) * 2.2 * s * -1 - 0.5 * s;
    const mx = tx + Math.cos(a) * 2.4 * s, my = ty - 1.6 * s;
    g += `<path d="M${f(tx)},${f(ty)} Q${f(mx)},${f(my)} ${f(ex)},${f(ey + 1.5 * s)}" fill="none" stroke="${i % 2 ? PAL.sageDark : PAL.forest}" stroke-width="${f(1.1 * s)}" stroke-linecap="round"/>`;
  }
  return g;
}

export function tuft(cx, cy, s, col = PAL.sageDark) {
  return `<path d="M${f(cx - 1.5 * s)},${f(cy)} q${f(0.5 * s)},${f(-1.5 * s)} ${f(0.8 * s)},${f(-2 * s)} M${f(cx)},${f(cy)} q0,${f(-1.8 * s)} ${f(0.2 * s)},${f(-2.4 * s)} M${f(cx + 1.4 * s)},${f(cy)} q${f(-0.4 * s)},${f(-1.4 * s)} ${f(-0.6 * s)},${f(-1.9 * s)}" stroke="${col}" stroke-width="${f(0.5 * s)}" fill="none" stroke-linecap="round"/>`;
}

// Mountain: lit left face, shaded right face, optional snow, ridge strokes.
export function mountain(cx, by, w, h, r, o = {}) {
  const peakX = cx + (r() - 0.5) * w * 0.15;
  const L = [cx - w / 2, by], R = [cx + w / 2, by], T = [peakX, by - h];
  const ridge = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    ridge.push([T[0] + (cx + (r() - 0.5) * w * 0.12 - T[0]) * t, T[1] + (by - T[1]) * t]);
  }
  const lit = o.lit ?? PAL.grayLight, shade = o.shade ?? PAL.grayDark, base = o.base ?? PAL.gray;
  const leftSide = [L, ...jag([L, T], r, w * 0.04, 4), T, ...ridge.slice(1).reverse().slice(0, -1).reverse()];
  let g = `<path d="${smooth([L, ...jag([L, T], r, w * 0.035, 5), T, ...jag([T, R], r, w * 0.035, 5), R, [cx, by + h * 0.04]])}" fill="${base}"/>`;
  // shaded right half
  g += `<path d="M${f(T[0])},${f(T[1])} ${ridge.map(([x, y]) => `L${f(x)},${f(y)}`).join(' ')} L${f(R[0] - w * 0.05)},${f(by)} Q${f(R[0] - w * 0.2)},${f(by - h * 0.4)} ${f(T[0] + w * 0.02)},${f(T[1] + h * 0.02)}z" fill="${shade}" opacity="0.85"/>`;
  // lit left wash
  g += `<path d="M${f(T[0] - 1)},${f(T[1] + 2)} Q${f(cx - w * 0.3)},${f(by - h * 0.5)} ${f(L[0] + w * 0.12)},${f(by - 1)} L${f(cx - w * 0.05)},${f(by - h * 0.15)}z" fill="${lit}" opacity="0.8"/>`;
  if (o.snow) {
    const sh = h * (o.snowLine ?? 0.3);
    g += `<path d="M${f(T[0])},${f(T[1])} L${f(T[0] - w * 0.16)},${f(T[1] + sh)} l${f(w * 0.05)},${f(-sh * 0.25)} l${f(w * 0.05)},${f(sh * 0.3)} l${f(w * 0.06)},${f(-sh * 0.35)} l${f(w * 0.06)},${f(sh * 0.2)} L${f(T[0] + w * 0.14)},${f(T[1] + sh * 0.9)}z" fill="${PAL.snow}"/>`;
  }
  g += `<path d="M${f(T[0])},${f(T[1])} ${ridge.map(([x, y]) => `L${f(x)},${f(y)}`).join(' ')}" fill="none" stroke="${PAL.ink}" stroke-opacity="0.45" stroke-width="1.1" stroke-linecap="round"/>`;
  // a couple of gully strokes
  for (let i = 0; i < 3; i++) {
    const t = 0.35 + r() * 0.4; const sx = T[0] + (R[0] - T[0]) * t * 0.6, sy = T[1] + (by - T[1]) * t;
    g += `<path d="M${f(sx)},${f(sy)} q${f(w * 0.04)},${f(h * 0.12)} ${f(w * 0.02)},${f(h * 0.22)}" stroke="${PAL.ink}" stroke-opacity="0.3" stroke-width="0.9" fill="none"/>`;
  }
  g += `<path d="${smooth([L, ...jag([L, T], r, w * 0.035, 5), T, ...jag([T, R], r, w * 0.035, 5), R, [cx, by + h * 0.04]])}" fill="none" stroke="${PAL.ink}" stroke-opacity="0.5" stroke-width="1.2"/>`;
  return g;
}

function jag([a, b], r, amp, n) {
  const out = [];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    out.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * amp, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * amp]);
  }
  return out;
}

export function hill(cx, by, w, h, r, top = PAL.sage, shade = PAL.sageDark) {
  const p = [[cx - w / 2, by], [cx - w * 0.3, by - h * 0.6], [cx - w * 0.05, by - h], [cx + w * 0.2, by - h * 0.85], [cx + w * 0.42, by - h * 0.35], [cx + w / 2, by]];
  const path = smooth(p, false) + ` Q${f(cx)},${f(by + h * 0.12)} ${f(cx - w / 2)},${f(by)}Z`;
  return `<path d="${path}" fill="${top}"/>`
    + `<path d="M${f(cx - w * 0.05)},${f(by - h)} Q${f(cx + w * 0.25)},${f(by - h * 0.7)} ${f(cx + w / 2)},${f(by)} Q${f(cx + w * 0.15)},${f(by + h * 0.08)} ${f(cx + w * 0.05)},${f(by)} Q${f(cx + w * 0.12)},${f(by - h * 0.5)} ${f(cx - w * 0.05)},${f(by - h)}z" fill="${shade}" opacity="0.75"/>`
    + `<path d="${path}" fill="none" stroke="${PAL.ink}" stroke-opacity="0.4" stroke-width="1.1"/>`;
}

// Roman merchant ship (corbita): curved hull, swan-neck sternpost, square sail.
export function ship(cx, cy, s, facing = 1, sail = PAL.ivory) {
  const k = facing;
  const X = (dx) => cx + dx * s * k;
  const hull = `M${f(X(-11))},${f(cy - 3 * s)} Q${f(X(-9))},${f(cy + 3 * s)} ${f(X(0))},${f(cy + 3 * s)} Q${f(X(9))},${f(cy + 3 * s)} ${f(X(11))},${f(cy - 2 * s)} L${f(X(8))},${f(cy - 1 * s)} L${f(X(-8))},${f(cy - 1 * s)}z`;
  const stern = `M${f(X(-10.5))},${f(cy - 2 * s)} Q${f(X(-14))},${f(cy - 6 * s)} ${f(X(-11))},${f(cy - 8 * s)} Q${f(X(-10))},${f(cy - 8.5 * s)} ${f(X(-10))},${f(cy - 7.4 * s)} Q${f(X(-12.4))},${f(cy - 6 * s)} ${f(X(-9.4))},${f(cy - 2 * s)}z`;
  let g = `<path d="${hull}" fill="${PAL.wood}" stroke="${PAL.ink}" stroke-opacity="0.6" stroke-width="1"/>`;
  g += `<path d="M${f(X(-9))},${f(cy - 0.2 * s)} L${f(X(9.5))},${f(cy - 0.6 * s)}" stroke="${PAL.gold}" stroke-width="${f(0.8 * s)}"/>`;
  g += `<path d="${stern}" fill="${PAL.woodDark}"/>`;
  g += `<line x1="${f(X(0))}" y1="${f(cy - 1 * s)}" x2="${f(X(0))}" y2="${f(cy - 17 * s)}" stroke="${PAL.woodDark}" stroke-width="${f(0.9 * s)}"/>`;
  g += `<line x1="${f(X(7))}" y1="${f(cy - 1.5 * s)}" x2="${f(X(11.5))}" y2="${f(cy - 8 * s)}" stroke="${PAL.woodDark}" stroke-width="${f(0.7 * s)}"/>`;
  g += `<path d="M${f(X(-6.5))},${f(cy - 15.5 * s)} Q${f(X(0))},${f(cy - 13.5 * s)} ${f(X(6.5))},${f(cy - 15.5 * s)} Q${f(X(7.8))},${f(cy - 9 * s)} ${f(X(6))},${f(cy - 4 * s)} Q${f(X(0))},${f(cy - 2.6 * s)} ${f(X(-6))},${f(cy - 4 * s)} Q${f(X(-4.8))},${f(cy - 9 * s)} ${f(X(-6.5))},${f(cy - 15.5 * s)}z" fill="${sail}" stroke="${PAL.ink}" stroke-opacity="0.5" stroke-width="0.9"/>`;
  g += `<path d="M${f(X(-5.8))},${f(cy - 10 * s)} Q${f(X(0))},${f(cy - 8.3 * s)} ${f(X(6.6))},${f(cy - 10 * s)}" stroke="${PAL.terracotta}" stroke-width="${f(1.1 * s)}" fill="none" opacity="0.8"/>`;
  g += `<path d="M${f(X(9.5))},${f(cy - 7 * s)} L${f(X(12.5))},${f(cy - 4.5 * s)} L${f(X(9.2))},${f(cy - 3 * s)}z" fill="${sail}" stroke="${PAL.ink}" stroke-opacity="0.5" stroke-width="0.7"/>`;
  // wake
  g += `<path d="M${f(X(-14))},${f(cy + 2.5 * s)} q${f(4 * s * k)},${f(1.2 * s)} ${f(8 * s * k)},0 M${f(X(-18))},${f(cy + 4 * s)} q${f(4 * s * k)},${f(1 * s)} ${f(7 * s * k)},0" stroke="${PAL.ivory}" stroke-width="${f(0.8 * s)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  return g;
}

// Shared <defs>: watercolor filter, column gradient, paper grain.
export function defs(seed = 4) {
  return `<defs>
  <filter id="wc" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="${seed}" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="${seed + 7}" result="g"/>
    <feColorMatrix in="g" type="saturate" values="0" result="gg"/>
    <feComponentTransfer in="gg" result="grain"><feFuncR type="linear" slope="0.32" intercept="0.78"/><feFuncG type="linear" slope="0.32" intercept="0.78"/><feFuncB type="linear" slope="0.32" intercept="0.78"/></feComponentTransfer>
    <feBlend in="d" in2="grain" mode="multiply" result="m"/>
    <feComposite in="m" in2="d" operator="in" result="tex"/>
    <feMorphology in="d" operator="erode" radius="1.6" result="er"/>
    <feComposite in="d" in2="er" operator="out" result="rim"/>
    <feColorMatrix in="rim" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.17  0 0 0 0 0.14  0 0 0 0.28 0" result="rimc"/>
    <feMerge><feMergeNode in="tex"/><feMergeNode in="rimc"/></feMerge>
  </filter>
  <filter id="cloudf" x="-15%" y="-25%" width="130%" height="150%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="${seed}" result="w"/>
    <feDisplacementMap in="SourceGraphic" in2="w" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="2.2"/>
  </filter>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
  <linearGradient id="colGrad" x1="0" x2="1"><stop offset="0" stop-color="${PAL.marble}"/><stop offset="0.55" stop-color="${PAL.marbleShade}"/><stop offset="1" stop-color="${PAL.marbleDark}"/></linearGradient>
  <radialGradient id="shadow"><stop offset="0" stop-color="${PAL.charcoal}" stop-opacity="0.28"/><stop offset="1" stop-color="${PAL.charcoal}" stop-opacity="0"/></radialGradient>
</defs>`;
}

export function svgDoc(w, h, body, seed) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(seed)}${body}</svg>`;
}
