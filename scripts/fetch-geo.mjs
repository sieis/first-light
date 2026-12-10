// Downloads Natural Earth (public domain) vector data and clips it to the
// map's region. Output goes to public/data and is committed, so this only
// needs re-running when the region or source data changes.
import fs from 'node:fs/promises';
import path from 'node:path';
import * as turf from '@turf/turf';

const BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const RAW = path.resolve('data-raw');
const OUT = path.resolve('public/data');
export const BBOX = [-2, 23, 50, 48.5]; // [west, south, east, north]

const layers = [
  { src: 'ne_10m_land', out: 'land', tol: 0.004 },
  { src: 'ne_10m_coastline', out: 'coastline', tol: 0.004, buildOnly: true },
  { src: 'ne_10m_minor_islands', out: 'islands', tol: 0.002 },
  { src: 'ne_10m_lakes', out: 'lakes', tol: 0.004, skip: (p) => p.featurecla === 'Reservoir' },
  { src: 'ne_10m_rivers_lake_centerlines', out: 'rivers', tol: 0.006, keep: ['name', 'scalerank'], skip: (p) => /canal|csatorna/i.test(p.name ?? '') || p.featurecla === 'Canal' },
  { src: 'ne_10m_geography_regions_polys', out: 'regions', tol: 0.01, keep: ['name', 'featurecla', 'scalerank'], buildOnly: true },
];

async function get(name) {
  const file = path.join(RAW, name + '.geojson');
  try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch {}
  process.stdout.write(`downloading ${name}... `);
  const res = await fetch(BASE + name + '.geojson');
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  const text = await res.text();
  await fs.mkdir(RAW, { recursive: true });
  await fs.writeFile(file, text);
  console.log('ok');
  return JSON.parse(text);
}

const round = (fc) => JSON.stringify(fc, (k, v) => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v));

for (const l of layers) {
  const fc = await get(l.src);
  const bboxPoly = turf.bboxPolygon(BBOX);
  const out = [];
  for (const f of fc.features) {
    if (!f.geometry) continue;
    if (l.skip?.(f.properties)) continue; // modern reservoirs and canals did not exist
    const fb = turf.bbox(f);
    if (fb[2] < BBOX[0] || fb[0] > BBOX[2] || fb[3] < BBOX[1] || fb[1] > BBOX[3]) continue;
    let g = f;
    const inside = fb[0] >= BBOX[0] && fb[2] <= BBOX[2] && fb[1] >= BBOX[1] && fb[3] <= BBOX[3];
    if (!inside) {
      if (f.geometry.type.includes('Polygon')) {
        g = turf.intersect(turf.featureCollection([f, bboxPoly]));
        if (!g) continue;
      } else {
        g = turf.bboxClip(f, BBOX);
      }
    }
    g = turf.simplify(g, { tolerance: l.tol, highQuality: true });
    const props = {};
    for (const k of l.keep ?? []) props[k] = f.properties[k] ?? f.properties[k.toUpperCase()];
    out.push(turf.feature(g.geometry, props));
  }
  // runtime layers go to public/; inputs used only by the build scripts to data/geo
  await fs.writeFile(path.join(l.buildOnly ? path.resolve('data/geo') : OUT, l.out + '.geojson'), round(turf.featureCollection(out)));
  console.log(l.out, out.length, 'features');
}

// Sea polygon (region minus land and islands). Painted above the relief
// layers so the DEM's sea-floor bathymetry never shows through the water.
{
  const read = async (n) => JSON.parse(await fs.readFile(path.join(OUT, n + '.geojson'), 'utf8'));
  const landFc = [...(await read('land')).features, ...(await read('islands')).features];
  const pad = 1;
  const outer = turf.bboxPolygon([BBOX[0] - pad, BBOX[1] - pad, BBOX[2] + pad, BBOX[3] + pad]);
  let sea = turf.difference(turf.featureCollection([outer, ...landFc]));
  sea = turf.rewind(sea);
  await fs.writeFile(path.join(OUT, 'sea.geojson'), round(turf.featureCollection([sea])));
  console.log('sea', sea.geometry.type, sea.geometry.coordinates.length);
}
