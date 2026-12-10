// Settlements as discoverable illustrated places (HTML markers), plus the
// region and sea names. Sizes follow zoom through a single CSS variable.
import * as maplibregl from 'maplibre-gl';
import type { Map as MLMap } from 'maplibre-gl';
import { PLACES, type Place } from '../data/places';
import { LABELS } from '../data/features';
import { spriteUrl, type Manifest } from './sprites';

export function addSettlements(map: MLMap, manifest: Manifest, onSelect: (p: Place) => void) {
  const markers = new Map<string, HTMLElement>();
  for (const p of PLACES) {
    const sprite = p.sprite ?? (p.kind === 'port' ? 'port' : p.east ? 'town-east' : 'town');
    const m = manifest[sprite];
    const el = document.createElement('button');
    el.className = `place place--${p.kind}`;
    el.type = 'button';
    el.setAttribute('aria-label', `${p.name}${p.modern ? `, today ${p.modern}` : ''}`);
    el.style.setProperty('--w', String(m.w / 2));
    el.style.setProperty('--h', String(m.h / 2));
    el.style.setProperty('--ax', String(m.anchor[0] / 2));
    el.style.setProperty('--ay', String(m.anchor[1] / 2));
    el.innerHTML = `<span class="place__glow"></span><img class="place__art" src="${spriteUrl(sprite)}" alt="" draggable="false"><span class="place__label">${p.name}</span>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); onSelect(p); });
    new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(p.coord).addTo(map);
    markers.set(p.id, el);
  }

  for (const l of LABELS) {
    const el = document.createElement('div');
    el.className = `map-label map-label--${l.kind}`;
    el.dataset.min = String(l.minZoom ?? 0);
    el.dataset.max = String(l.maxZoom ?? 99);
    el.style.setProperty('--s', String(l.size ?? 1));
    el.innerHTML = `<span>${l.text}</span>${l.sub ? `<small>${l.sub}</small>` : ''}`;
    new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(l.coord).addTo(map);
  }

  const root = map.getContainer();
  const update = () => {
    const z = map.getZoom();
    // city art scale: ~quarter size at the overview, full size when close
    const k = Math.min(1.25, Math.max(0.24, 0.24 * Math.pow(1.34, z - 3.2)));
    const kt = Math.min(1.1, Math.max(0.3, 0.3 * Math.pow(1.4, z - 4.6)));
    root.style.setProperty('--k-city', k.toFixed(3));
    root.style.setProperty('--k-town', kt.toFixed(3));
    root.style.setProperty('--label-k', Math.min(1.5, Math.max(0.75, 0.75 + (z - 3.5) * 0.16)).toFixed(3));
    root.dataset.zoom = z < 4.6 ? 'far' : z < 6 ? 'mid' : 'near';
    for (const el of root.querySelectorAll<HTMLElement>('.map-label')) {
      const on = z >= +el.dataset.min! && z <= +el.dataset.max!;
      el.classList.toggle('is-hidden', !on);
    }
  };
  map.on('zoom', update);
  update();

  return {
    highlight(ids: string[]) {
      for (const [id, el] of markers) el.classList.toggle('is-on-route', ids.includes(id));
    },
    focus(id: string | null) {
      for (const [pid, el] of markers) el.classList.toggle('is-focus', pid === id);
    },
  };
}
