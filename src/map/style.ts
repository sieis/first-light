// The MapLibre style: real geography, painted in the First Light palette.
import type { StyleSpecification } from 'maplibre-gl';
import { ORONTES, ROADS } from '../data/features';

export const PALETTE = {
  ivory: '#F2EAD6', sage: '#8C9B79', forest: '#465E48', blue: '#799FAE',
  gray: '#92918B', terracotta: '#B67C5C', gold: '#C2A46B', charcoal: '#292D2B',
};

const base = import.meta.env.BASE_URL;
/** sign of line-offset that points from the coastline out to sea (sea.geojson rings are rewound) */
export const SEAWARD = 1;

export function buildStyle(): StyleSpecification {
  return {
    version: 8,
    name: 'First Light watercolor',
    projection: { type: 'mercator' },
    sources: {
      land: { type: 'geojson', data: `${base}data/land.geojson`, tolerance: 0.2 },
      sea: { type: 'geojson', data: `${base}data/sea.geojson`, tolerance: 0.2 },
      islands: { type: 'geojson', data: `${base}data/islands.geojson` },
      lakes: { type: 'geojson', data: `${base}data/lakes.geojson` },
      rivers: { type: 'geojson', data: `${base}data/rivers.geojson` },
      orontes: { type: 'geojson', data: { type: 'Feature', properties: { name: 'Orontes' }, geometry: { type: 'LineString', coordinates: ORONTES } } },
      roads: {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: ROADS.map((r) => ({ type: 'Feature', properties: { name: r.name }, geometry: { type: 'LineString', coordinates: r.coords } })) },
      },
      // Open terrain tiles (Mapzen Terrarium on AWS Open Data): relief only
      dem: {
        type: 'raster-dem',
        tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
        encoding: 'terrarium', tileSize: 256, maxzoom: 10,
        attribution: 'Terrain: <a href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrarium</a>',
      },
    },
    layers: [
      { id: 'sea', type: 'background', paint: { 'background-pattern': 'sea-wash', 'background-opacity': 1 } },
      { id: 'land', type: 'fill', source: 'land', paint: { 'fill-pattern': 'land-wash', 'fill-antialias': true } },
      { id: 'islands', type: 'fill', source: 'islands', paint: { 'fill-pattern': 'land-wash' } },
      {
        id: 'relief-color', type: 'color-relief', source: 'dem',
        paint: {
          'color-relief-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.55, 9, 0.4],
          'color-relief-color': [
            'interpolate', ['linear'], ['elevation'],
            -1, 'rgba(0,0,0,0)', 0, 'rgba(140,155,121,0)', 60, 'rgba(140,155,121,0.55)', 400, 'rgba(160,166,118,0.6)',
            800, 'rgba(194,164,107,0.6)', 1400, 'rgba(160,150,128,0.7)', 2200, 'rgba(146,145,139,0.8)', 3200, 'rgba(242,234,214,0.9)',
          ],
        },
      },
      {
        id: 'hillshade', type: 'hillshade', source: 'dem',
        paint: {
          'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 3, 0.55, 9, 0.35],
          'hillshade-shadow-color': 'rgba(70,58,44,0.55)',
          'hillshade-highlight-color': 'rgba(250,244,228,0.45)',
          'hillshade-accent-color': 'rgba(90,80,60,0.3)',
          'hillshade-illumination-direction': 315,
        },
      },
      // the sea is painted over the relief so sea-floor bathymetry stays hidden
      { id: 'sea-fill', type: 'fill', source: 'sea', paint: { 'fill-pattern': 'sea-wash', 'fill-antialias': false } },
      // shallow-water glow and coastal swell rings, offset to the seaward side (offset is animated)
      { id: 'shallows', type: 'line', source: 'sea', paint: { 'line-color': '#A9C4C8', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 8, 8, 24], 'line-offset': ['interpolate', ['linear'], ['zoom'], 3, SEAWARD * 4, 8, SEAWARD * 12], 'line-blur': ['interpolate', ['linear'], ['zoom'], 3, 6, 8, 18], 'line-opacity': 0.75 } },
      { id: 'swell-a', type: 'line', source: 'sea', paint: { 'line-color': '#EEEBDD', 'line-width': 1.1, 'line-offset': SEAWARD * 4, 'line-blur': 0.8, 'line-opacity': 0.5 } },
      { id: 'swell-b', type: 'line', source: 'sea', paint: { 'line-color': '#EEEBDD', 'line-width': 1.0, 'line-offset': SEAWARD * 9, 'line-blur': 1, 'line-opacity': 0.3 } },
      { id: 'coast-edge', type: 'line', source: 'sea', paint: { 'line-color': '#5E7F8C', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.8, 8, 1.8], 'line-blur': 0.6, 'line-opacity': 0.75 } },
      { id: 'lakes', type: 'fill', source: 'lakes', paint: { 'fill-pattern': 'sea-wash', 'fill-outline-color': '#5E7F8C' } },
      {
        id: 'rivers', type: 'line', source: 'rivers', layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#6F97A6', 'line-opacity': 0.85, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, ['match', ['get', 'scalerank'], [1, 2, 3, 4], 1.4, 0.6], 8, ['match', ['get', 'scalerank'], [1, 2, 3, 4], 3.2, 1.8]] },
      },
      { id: 'orontes', type: 'line', source: 'orontes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#6F97A6', 'line-opacity': 0.85, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.8, 8, 2.4] } },
      {
        id: 'roads', type: 'line', source: 'roads', minzoom: 4.5, layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#8E6B52', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 4.5, 0, 5.2, 0.55], 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1, 9, 2.4], 'line-dasharray': [0.2, 2.2] },
      },
    ],
  };
}
