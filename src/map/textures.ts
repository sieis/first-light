// Procedural watercolor textures, painted into canvases at startup.
// Every texture tiles seamlessly (periodic value noise), so MapLibre can use
// them as fill and background patterns without visible seams.

function hash(x: number, y: number, seed: number) {
  let h = x * 374761393 + y * 668265263 + seed * 2147483647;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** periodic fractal noise in [0,1], wrapping every `size` pixels */
function fbm(size: number, seed: number, baseCells: number, octaves: number) {
  const out = new Float32Array(size * size);
  let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const cells = baseCells << o;
    const step = size / cells;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const gx = x / step, gy = y / step;
      const x0 = Math.floor(gx), y0 = Math.floor(gy);
      const tx = gx - x0, ty = gy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const v00 = hash(x0 % cells, y0 % cells, seed + o), v10 = hash((x0 + 1) % cells, y0 % cells, seed + o);
      const v01 = hash(x0 % cells, (y0 + 1) % cells, seed + o), v11 = hash((x0 + 1) % cells, (y0 + 1) % cells, seed + o);
      const v = (v00 * (1 - sx) + v10 * sx) * (1 - sy) + (v01 * (1 - sx) + v11 * sx) * sy;
      out[y * size + x] += v * amp;
    }
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);

interface WashOptions { size?: number; base: string; blotch: string; light: string; seed: number; strength?: number; grain?: number }

/** A watercolor wash: soft pigment pooling, lighter blooms and paper grain. */
export function wash(o: WashOptions): ImageData {
  const size = o.size ?? 256;
  const big = fbm(size, o.seed, 3, 4), mid = fbm(size, o.seed + 11, 8, 3), fine = fbm(size, o.seed + 23, 64, 2);
  const base = hex(o.base), blotch = hex(o.blotch), light = hex(o.light);
  const img = new ImageData(size, size);
  const k = o.strength ?? 1;
  for (let i = 0; i < size * size; i++) {
    let c = base;
    const pool = Math.max(0, big[i] - 0.5) * 2.2 * k; // pigment pooling
    const bloom = Math.max(0, 0.45 - mid[i]) * 1.8 * k; // lighter blooms
    c = mix(c, blotch, Math.min(1, pool));
    c = mix(c, light, Math.min(1, bloom));
    // tide lines where pooled pigment dried at an edge
    const edge = Math.abs(big[i] - 0.56) < 0.012 ? 0.08 * k : 0;
    const g = (fine[i] - 0.5) * (o.grain ?? 14);
    img.data[i * 4] = c[0] - edge * 60 + g;
    img.data[i * 4 + 1] = c[1] - edge * 60 + g;
    img.data[i * 4 + 2] = c[2] - edge * 60 + g;
    img.data[i * 4 + 3] = 255;
  }
  return img;
}

/** Transparent paper-grain overlay as a data URL (CSS background). */
export function paperGrain(size = 256): string {
  const fine = fbm(size, 91, 128, 2), fibers = fbm(size, 97, 16, 3);
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = fine[i] * 0.6 + fibers[i] * 0.4;
    const dark = Math.max(0, v - 0.5) * 2;
    img.data[i * 4] = 70; img.data[i * 4 + 1] = 58; img.data[i * 4 + 2] = 40;
    img.data[i * 4 + 3] = Math.round(dark * 70);
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}
