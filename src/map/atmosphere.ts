// Restrained environmental motion: drifting clouds, small ships on the
// first-century sea lanes and a slow coastal swell. Everything stops (and
// settles into a still composition) when the reader prefers reduced motion.
import type { GeoJSONSource, Map as MLMap } from 'maplibre-gl';
import { loop, reducedMotion, onMotionChange } from '../motion';
import { measure, sliceTo, type Measured } from './routes';
import { SEAWARD } from './style';

type LL = [number, number];
const BOUNDS = { w: 6, e: 44, s: 28, n: 46 };

export function startAtmosphere(map: MLMap, lanes: LL[][]) {
  // ---- clouds: geo-anchored, drifting east on the prevailing westerlies
  let s = 17; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const clouds = Array.from({ length: 16 }, (_, i) => ({
    lon: BOUNDS.w + rnd() * (BOUNDS.e - BOUNDS.w), lat: BOUNDS.s + 2 + rnd() * (BOUNDS.n - BOUNDS.s - 4),
    img: i % 2 ? 'cloud-1' : 'cloud-2', size: 0.7 + rnd() * 0.6, speed: 0.08 + rnd() * 0.06,
  }));
  map.addSource('clouds', { type: 'geojson', data: cloudData() });
  map.addLayer({
    id: 'clouds', type: 'symbol', source: 'clouds', maxzoom: 7.5,
    layout: { 'icon-image': ['get', 'img'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 3, ['*', ['get', 'size'], 0.7], 7, ['*', ['get', 'size'], 1.4]], 'icon-allow-overlap': true, 'icon-ignore-placement': true },
    paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.75, 5.5, 0.5, 7.2, 0] },
  });
  function cloudData(): any {
    return { type: 'FeatureCollection', features: clouds.map((c) => ({ type: 'Feature', properties: { img: c.img, size: c.size }, geometry: { type: 'Point', coordinates: [c.lon, c.lat] } })) };
  }

  // ---- ships on the lanes (ping-pong)
  const ships = lanes.flatMap((coords, i) => {
    const m = measure(coords);
    return [0, 0.55].map((p) => ({ m, d: m.total * ((p + i * 0.17) % 1), dir: p ? -1 : 1, speed: 26 + (i % 3) * 6 }));
  });
  map.addSource('ships', { type: 'geojson', data: shipData() });
  map.addLayer({
    id: 'ships', type: 'symbol', source: 'ships', minzoom: 4.3,
    layout: { 'icon-image': ['get', 'img'], 'icon-anchor': 'bottom', 'icon-size': ['interpolate', ['linear'], ['zoom'], 4.3, 0.35, 8, 0.75], 'icon-allow-overlap': true, 'icon-ignore-placement': true },
    paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], 4.3, 0, 5, 0.95] },
  }, 'clouds');
  function shipData(): any {
    return {
      type: 'FeatureCollection',
      features: ships.map((sh) => {
        const { head, dx } = sliceTo(sh.m as Measured, sh.d);
        const east = dx * sh.dir >= 0;
        return { type: 'Feature', properties: { img: east ? 'ship-east' : 'ship-west' }, geometry: { type: 'Point', coordinates: head } };
      }),
    };
  }

  // ---- animation
  let stop: (() => void) | null = null;
  const run = () => {
    stop?.();
    if (reducedMotion) {
      map.setPaintProperty('swell-a', 'line-offset', SEAWARD * 4); map.setPaintProperty('swell-b', 'line-offset', SEAWARD * 9);
      return;
    }
    stop = loop(12, (t, dt) => {
      for (const c of clouds) {
        c.lon += c.speed * dt;
        if (c.lon > BOUNDS.e + 3) c.lon = BOUNDS.w - 3;
      }
      (map.getSource('clouds') as GeoJSONSource).setData(cloudData());
      if (map.getZoom() >= 4.3) {
        for (const sh of ships) {
          sh.d += sh.dir * sh.speed * dt;
          if (sh.d > sh.m.total) { sh.d = sh.m.total; sh.dir = -1; }
          if (sh.d < 0) { sh.d = 0; sh.dir = 1; }
        }
        (map.getSource('ships') as GeoJSONSource).setData(shipData());
      }
      // swell rings expand slowly outward from the coast and fade
      const p = (t / 7) % 1, q = (p + 0.5) % 1;
      map.setPaintProperty('swell-a', 'line-offset', SEAWARD * (2 + p * 9));
      map.setPaintProperty('swell-a', 'line-opacity', 0.55 * Math.sin(Math.PI * p));
      map.setPaintProperty('swell-b', 'line-offset', SEAWARD * (2 + q * 9));
      map.setPaintProperty('swell-b', 'line-opacity', 0.55 * Math.sin(Math.PI * q));
    });
  };
  run();
  onMotionChange(run);
}
