// Environmental illustrations placed by scripts/place-assets.ts.
// Three density tiers appear as the reader zooms in.
import type { Map as MLMap } from 'maplibre-gl';
import { addSprites, anchorOffsetExpr, type Manifest } from './sprites';

const TIER_ZOOM = [3.2, 4.9, 6.2];

export async function addEnvironment(map: MLMap, manifest: Manifest, beforeId?: string) {
  const res = await fetch(`${import.meta.env.BASE_URL}data/assets.json`);
  const { kinds, rows } = (await res.json()) as { kinds: string[]; rows: number[][] };
  await addSprites(map, manifest, kinds);
  map.addSource('environment', {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: rows.map(([lon, lat, k, tier, s]) => ({ type: 'Feature', properties: { kind: kinds[k], tier, s }, geometry: { type: 'Point', coordinates: [lon, lat] } })),
    },
  });
  const offset = anchorOffsetExpr(manifest, kinds);
  TIER_ZOOM.forEach((z, tier) => {
    map.addLayer({
      id: `env-${tier}`, type: 'symbol', source: 'environment', minzoom: z, filter: ['==', ['get', 'tier'], tier],
      layout: {
        'icon-image': ['get', 'kind'],
        'icon-anchor': 'bottom',
        'icon-offset': offset,
        'icon-size': ['interpolate', ['exponential', 1.6], ['zoom'], ...[[3, 0.3], [5, 0.42], [7, 0.62], [9, 0.95], [11, 1.25]].flatMap(([z, v]) => [z, ['*', ['get', 's'], v]])] as any,
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'symbol-z-order': 'viewport-y',
      },
      paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], z, 0, z + 0.6, 1] },
    }, beforeId);
  });
}
