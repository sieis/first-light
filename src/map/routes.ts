// Journey routes: a painted line revealed progressively along the way,
// with a small traveler (ship at sea, walker's lantern on land) at its head.
import type { GeoJSONSource, Map as MLMap } from 'maplibre-gl';
import { JOURNEYS } from '../data/journeys';

type LL = [number, number];
interface Leg { from: string; to: string; mode: 'land' | 'sea'; coords: LL[] }
export interface RouteData { journeys: Record<string, { legs: Leg[] }>; lanes: LL[][] }

const R = 6371;
const hav = (a: LL, b: LL) => {
  const toR = Math.PI / 180;
  const dLat = (b[1] - a[1]) * toR, dLon = (b[0] - a[0]) * toR;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * toR) * Math.cos(b[1] * toR) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
};

export interface Measured { coords: LL[]; cum: number[]; total: number }
export function measure(coords: LL[]): Measured {
  const cum = [0];
  for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + hav(coords[i - 1], coords[i]));
  return { coords, cum, total: cum[cum.length - 1] };
}
/** coordinates of the line up to distance d, plus the head point and heading */
export function sliceTo(m: Measured, d: number): { coords: LL[]; head: LL; dx: number } {
  if (d >= m.total) { const n = m.coords.length; return { coords: m.coords, head: m.coords[n - 1], dx: m.coords[n - 1][0] - m.coords[n - 2][0] }; }
  let i = 1; while (i < m.cum.length && m.cum[i] < d) i++;
  const a = m.coords[i - 1], b = m.coords[i];
  const t = (d - m.cum[i - 1]) / Math.max(1e-9, m.cum[i] - m.cum[i - 1]);
  const head: LL = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return { coords: [...m.coords.slice(0, i), head], head, dx: b[0] - a[0] };
}

export class Routes {
  legs: (Leg & { m: Measured })[] = [];
  /** cumulative distance at the end of each leg */
  ends: number[] = [];
  total = 0;
  journeyId = '';
  constructor(private map: MLMap, private data: RouteData) {
    const empty = { type: 'FeatureCollection', features: [] } as const;
    map.addSource('route', { type: 'geojson', data: empty as any, lineMetrics: true });
    map.addSource('route-all', { type: 'geojson', data: empty as any });
    map.addSource('traveler', { type: 'geojson', data: empty as any });
    // faint ghost of the whole journey, so the reader sees where it goes
    map.addLayer({ id: 'route-ghost', type: 'line', source: 'route-all', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-opacity': 0.28, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1.2, 8, 2.6], 'line-dasharray': [1, 2] } });
    map.addLayer({ id: 'route-halo', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#F7F0DE', 'line-opacity': 0.85, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 4, 8, 8], 'line-blur': 1.5 } });
    map.addLayer({ id: 'route-land', type: 'line', source: 'route', filter: ['==', ['get', 'mode'], 'land'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 2, 8, 4], 'line-opacity': 0.95 } });
    map.addLayer({ id: 'route-sea', type: 'line', source: 'route', filter: ['==', ['get', 'mode'], 'sea'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 2, 8, 4], 'line-dasharray': [2, 1.6], 'line-opacity': 0.95 } });
    map.addLayer({
      id: 'traveler', type: 'symbol', source: 'traveler',
      layout: { 'icon-image': ['get', 'icon'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 3, 0.4, 8, 0.8], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-anchor': 'bottom', 'icon-offset': [0, 6] },
    });
  }

  select(id: string) {
    this.journeyId = id;
    const j = this.data.journeys[id];
    const color = JOURNEYS.find((x) => x.id === id)!.color;
    this.legs = j.legs.map((l) => ({ ...l, m: measure(l.coords) }));
    let acc = 0; this.ends = this.legs.map((l) => (acc += l.m.total)); this.total = acc;
    (this.map.getSource('route-all') as GeoJSONSource).setData({
      type: 'FeatureCollection',
      features: this.legs.map((l) => ({ type: 'Feature', properties: { color }, geometry: { type: 'LineString', coordinates: l.coords } })),
    });
    this.color = color;
  }
  color = '#B67C5C';

  /** draw the route up to distance d (km) along the whole journey */
  reveal(d: number, showTraveler = true) {
    const features: any[] = [];
    let head: LL | null = null, dx = 1, mode: 'land' | 'sea' = 'land';
    for (let i = 0; i < this.legs.length; i++) {
      const start = i ? this.ends[i - 1] : 0;
      if (d <= start) break;
      const l = this.legs[i];
      const s = sliceTo(l.m, d - start);
      if (s.coords.length > 1) features.push({ type: 'Feature', properties: { mode: l.mode, color: this.color }, geometry: { type: 'LineString', coordinates: s.coords } });
      head = s.head; dx = s.dx; mode = l.mode;
    }
    (this.map.getSource('route') as GeoJSONSource).setData({ type: 'FeatureCollection', features });
    const tr = showTraveler && head && d < this.total
      ? [{ type: 'Feature', properties: { icon: mode === 'sea' ? (dx >= 0 ? 'ship-east' : 'ship-west') : 'traveler-lamp' }, geometry: { type: 'Point', coordinates: head } }]
      : [];
    (this.map.getSource('traveler') as GeoJSONSource).setData({ type: 'FeatureCollection', features: tr } as any);
  }

  /** kilometres covered by land and by sea once the route reaches distance d */
  covered(d: number) {
    let land = 0, sea = 0;
    this.legs.forEach((l, i) => {
      const start = i ? this.ends[i - 1] : 0;
      const k = Math.max(0, Math.min(l.m.total, d - start));
      if (l.mode === 'sea') sea += k; else land += k;
    });
    return { land, sea, total: land + sea };
  }

  /** distance at which the journey arrives at step index s (0 = start) */
  distanceAtStep(s: number) { return s <= 0 ? 0 : this.ends[Math.min(s, this.ends.length) - 1]; }
}
