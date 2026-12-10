// Land/sea raster of the map region, rasterised from Natural Earth polygons,
// plus distance-to-land in cells. Shared by the route and placement builds.
import fs from 'node:fs/promises';
import sharp from 'sharp';

export type LL = [number, number];
export const [W0, S0, E0, N0] = [-2, 23, 50, 48.5];
export const RES = 0.025; // degrees per cell
export const COLS = Math.round((E0 - W0) / RES), ROWS = Math.round((N0 - S0) / RES);

const read = async (n: string) => JSON.parse(await fs.readFile(`public/data/${n}.geojson`, 'utf8'));
const land = [...(await read('land')).features, ...(await read('islands')).features];
const px = ([lon, lat]: LL) => `${((lon - W0) / RES).toFixed(2)},${((N0 - lat) / RES).toFixed(2)}`;
let paths = '';
for (const f of land) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const p of polys) paths += `<path d="${p.map((ring: LL[]) => 'M' + ring.map(px).join('L') + 'Z').join('')}"/>`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${COLS}" height="${ROWS}"><rect width="100%" height="100%" fill="black"/><g fill="white" fill-rule="evenodd">${paths}</g></svg>`;
const raw = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer();
export const isLand = new Uint8Array(COLS * ROWS);
for (let i = 0; i < isLand.length; i++) isLand[i] = raw[i] > 96 ? 1 : 0;

// distance (in cells) to the nearest cell of the other kind, capped at 40
function distanceTo(target: 0 | 1) {
  const d = new Float32Array(COLS * ROWS).fill(99);
  let q: number[] = [];
  for (let i = 0; i < isLand.length; i++) if (isLand[i] === target) { d[i] = 0; q.push(i); }
  for (let k = 1; k <= 40 && q.length; k++) {
    const nq: number[] = [];
    for (const i of q) {
      const x = i % COLS, y = (i / COLS) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const j = ny * COLS + nx;
        if (d[j] > k) { d[j] = k; nq.push(j); }
      }
    }
    q = nq;
  }
  return d;
}
/** for sea cells: cells to the nearest land */
export const dist = distanceTo(1);
/** for land cells: cells to the nearest sea */
export const distSea = distanceTo(0);

export const cell = ([lon, lat]: LL) => {
  const x = Math.min(COLS - 1, Math.max(0, Math.round((lon - W0) / RES)));
  const y = Math.min(ROWS - 1, Math.max(0, Math.round((N0 - lat) / RES)));
  return y * COLS + x;
};
export const toLL = (i: number): LL => [W0 + (i % COLS) * RES, N0 - ((i / COLS) | 0) * RES];
export const km = (a: LL, b: LL) => Math.hypot((b[0] - a[0]) * 111.32 * Math.cos((a[1] * Math.PI) / 180), (b[1] - a[1]) * 110.57);
