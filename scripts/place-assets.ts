// Places the environmental illustrations from real geography:
// elevation (Terrarium DEM), Natural Earth desert/delta/range polygons,
// distance to the coast and latitude. Output: public/data/assets.geojson
// Each point gets a `tier` that decides the zoom at which it appears.
import fs from 'node:fs/promises';
import * as turf from '@turf/turf';
import { isLand, distSea, cell, km, RES, type LL } from './lib/grid.ts';
import { loadTiles, elevation } from './lib/elevation.ts';
import { PLACES } from '../src/data/places.ts';

const BBOX: [number, number, number, number] = [-2, 23, 50, 48.5];
await loadTiles(BBOX);

const regions = JSON.parse(await fs.readFile('data/geo/regions.geojson', 'utf8')).features;
const rivers = JSON.parse(await fs.readFile('public/data/rivers.geojson', 'utf8')).features;
const deserts = regions.filter((f: any) => f.properties.featurecla === 'Desert');
const deltas = regions.filter((f: any) => f.properties.featurecla === 'Delta');
const inAny = (fs_: any[], p: LL) => fs_.some((f) => turf.booleanPointInPolygon(p, f));
const explode = (fs_: any[]) => fs_.flatMap((f) => f.geometry.type === 'MultiLineString' ? f.geometry.coordinates.map((c: LL[]) => turf.lineString(c)) : [f]);
const nile = explode(rivers.filter((f: any) => /Nile|Rosetta|Damietta/.test(f.properties.name ?? '')));
const jordan = explode(rivers.filter((f: any) => f.properties.name === 'Jordan'));
const nearLine = (lines: any[], p: LL, kmMax: number) => lines.some((l) => turf.pointToLineDistance(p, l, { units: 'kilometers' }) < kmMax);

// seeded random
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const STEP = 0.24; // base grid in degrees
const features: any[] = [];
const cities = PLACES.filter((p) => p.kind === 'city');
const others = PLACES.filter((p) => p.kind !== 'city');
const clearOfPlaces = (p: LL, tier: number) =>
  cities.every((c) => km(c.coord, p) > (tier === 0 ? 70 : 38)) && others.every((c) => km(c.coord, p) > (tier === 2 ? 14 : 24));

function classify(p: LL): string | null {
  const [lon, lat] = p;
  const e = elevation(lon, lat);
  const coastKm = distSea[cell(p)] * RES * 100;
  const desert = inAny(deserts, p) || (lat < 31.2 && lon > 32.3 && lon < 35.6) /* Sinai and Negev */ || (lat < 32.2 && lon > 35.7) /* Arabian steppe */;
  const south = lat < 33.5;
  // local relief separates real ranges from high, flat plateaus (central Anatolia)
  let lo = e, hi = e;
  for (const r of [0.09, 0.18]) for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, v = elevation(lon + Math.cos(a) * r, lat + Math.sin(a) * r);
    lo = Math.min(lo, v); hi = Math.max(hi, v);
  }
  const relief = hi - lo;
  if (e > 1900 && relief > 600) return desert ? 'mountain-warm' : 'mountain-high';
  if (e > 800 && relief > 500) {
    if (lon > 35.7 && lon < 36.6 && lat > 33.4 && lat < 34.7) return 'cedars'; // Mount Lebanon
    return desert || south ? 'mountain-warm' : 'mountain';
  }
  if (relief > 260 && e > 250) {
    if (desert) return rnd() < 0.5 ? 'mesa' : 'hills-dry';
    if (lat > 31 && lat < 41.5 && e < 1000 && rnd() < 0.35) return 'olive-grove'; // terraced hill country
    if (south || (lat < 37.5 && lon > 34.5)) return 'hills-dry';
    return lat > 39.2 && rnd() < 0.55 ? 'forest' : 'hills';
  }
  if (e > 700 && !desert) return rnd() < 0.45 ? 'fields' : null; // upland steppe and plateau farms
  if (inAny(deltas, p) || nearLine(nile, p, 9)) return rnd() < 0.5 ? 'palms' : 'fields';
  if (e < -50 && nearLine(jordan, p, 12)) return 'palms'; // Jordan rift, Jericho
  if (desert) return lat < 31.5 ? 'dunes' : rnd() < 0.5 ? 'dunes' : 'mesa';
  if (coastKm < 45 && lat > 31 && lat < 42.3) return rnd() < 0.7 ? 'olive-grove' : 'fields';
  if (lat > 40.5) return rnd() < 0.5 ? 'forest' : 'fields';
  return rnd() < 0.3 ? null : 'fields';
}

let gi = 0;
for (let lon = BBOX[0]; lon < BBOX[2]; lon += STEP, gi++) {
  let gj = 0;
  for (let lat = BBOX[1]; lat < BBOX[3]; lat += STEP, gj++) {
    const tier = gi % 4 === 0 && gj % 4 === 0 ? 0 : gi % 2 === 0 && gj % 2 === 0 ? 1 : 2;
    const p: LL = [lon + (rnd() - 0.5) * STEP * 1.6, lat + (rnd() - 0.5) * STEP * 1.6];
    if (!isLand[cell(p)] || distSea[cell(p)] < 2) continue;
    if (!clearOfPlaces(p, tier)) continue;
    const kind = classify(p);
    if (!kind) continue;
    // lowland detail is quieter than mountains: thin it out at low tiers
    const relief = kind.startsWith('mountain') || kind === 'cedars';
    if (!relief && tier < 2 && rnd() < 0.45) continue;
    if (!relief && tier === 2 && rnd() < 0.3) continue;
    // open desert reads as emptiness: keep it sparse
    if ((kind === 'dunes' || kind === 'mesa') && rnd() < 0.6) continue;
    features.push(turf.point(p.map((v) => Math.round(v * 1e4) / 1e4), { kind, tier, s: Math.round((0.85 + rnd() * 0.3) * 100) / 100 }));
  }
}

// coastal cliffs: coastline vertices where the land rises steeply within ~2 km
const coast = JSON.parse(await fs.readFile('data/geo/coastline.geojson', 'utf8')).features;
let last: LL | null = null;
for (const f of coast) {
  const lines = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const line of lines) for (const v of line as LL[]) {
    if (last && km(last, v) < 32) continue;
    let max = -1e9;
    for (const [dx, dy] of [[0.02, 0], [-0.02, 0], [0, 0.02], [0, -0.02], [0.014, 0.014], [-0.014, 0.014], [0.014, -0.014], [-0.014, -0.014]]) max = Math.max(max, elevation(v[0] + dx, v[1] + dy));
    if (max > 320 && clearOfPlaces(v, 2)) {
      features.push(turf.point(v, { kind: 'cliff', tier: 2, s: 1 }));
      last = v;
    }
  }
}

const counts: Record<string, number> = {};
for (const f of features) counts[f.properties.kind] = (counts[f.properties.kind] ?? 0) + 1;
console.log(features.length, 'assets', counts);
// compact form: kinds list + [lon, lat, kindIndex, tier, scale] rows
const kinds = Object.keys(counts);
const rows = features.map((f) => [...f.geometry.coordinates, kinds.indexOf(f.properties.kind), f.properties.tier, f.properties.s]);
await fs.writeFile('public/data/assets.json', JSON.stringify({ kinds, rows }));
