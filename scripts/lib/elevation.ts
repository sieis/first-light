// Elevation sampling from the open Terrarium DEM tiles (Mapzen / AWS Open
// Data, no key). Tiles are cached in data-raw/terrarium.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const Z = 7, SIZE = 256;
const DIR = path.resolve('data-raw/terrarium');
const tiles = new Map<string, Float32Array>();

const tx = (lon: number) => ((lon + 180) / 360) * 2 ** Z;
const ty = (lat: number) => { const r = (lat * Math.PI) / 180; return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** Z; };

export async function loadTiles(bbox: [number, number, number, number]) {
  await fs.mkdir(DIR, { recursive: true });
  const [x0, x1] = [Math.floor(tx(bbox[0])), Math.floor(tx(bbox[2]))];
  const [y0, y1] = [Math.floor(ty(bbox[3])), Math.floor(ty(bbox[1]))];
  const jobs: Promise<void>[] = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) jobs.push((async () => {
    const file = path.join(DIR, `${Z}-${x}-${y}.png`);
    let buf: Buffer;
    try { buf = await fs.readFile(file); } catch {
      const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`);
      if (!res.ok) throw new Error(`tile ${x},${y}: ${res.status}`);
      buf = Buffer.from(await res.arrayBuffer()); await fs.writeFile(file, buf);
    }
    const raw = await sharp(buf).removeAlpha().raw().toBuffer();
    const e = new Float32Array(SIZE * SIZE);
    for (let i = 0; i < e.length; i++) e[i] = raw[i * 3] * 256 + raw[i * 3 + 1] + raw[i * 3 + 2] / 256 - 32768;
    tiles.set(`${x}-${y}`, e);
  })());
  await Promise.all(jobs);
}

export function elevation(lon: number, lat: number) {
  const fx = tx(lon), fy = ty(lat);
  const t = tiles.get(`${Math.floor(fx)}-${Math.floor(fy)}`);
  if (!t) return 0;
  const px = Math.min(SIZE - 1, Math.floor((fx % 1) * SIZE)), py = Math.min(SIZE - 1, Math.floor((fy % 1) * SIZE));
  return t[py * SIZE + px];
}
