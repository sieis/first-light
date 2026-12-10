import 'maplibre-gl/dist/maplibre-gl.css';
import '@fontsource/cinzel/500.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/im-fell-english/400-italic.css';
import './styles.css';

import * as maplibregl from 'maplibre-gl';
// MapLibre 6 ships its worker as a standalone module; hand its bundled URL over.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { buildStyle } from './map/style';
import { wash, paperGrain } from './map/textures';
import { loadManifest, addSprites } from './map/sprites';
import { addEnvironment } from './map/assets';
import { Routes, type RouteData } from './map/routes';
import { startAtmosphere } from './map/atmosphere';
import { addSettlements } from './map/settlements';
import { createPanel, placeHtml } from './ui/panel';
import type { Place } from './data/places';
import { JOURNEYS } from './data/journeys';
import { placeById } from './data/places';
import { reducedMotion, loop } from './motion';

maplibregl.setWorkerUrl(workerUrl);

const base = import.meta.env.BASE_URL;
document.querySelector<HTMLElement>('.paper')!.style.backgroundImage = `url(${paperGrain()})`;

const map = new maplibregl.Map({
  container: 'map',
  style: buildStyle(),
  center: [24.5, 37.2],
  zoom: 4.3,
  minZoom: 3.2,
  maxZoom: 10,
  maxBounds: [[-2, 23], [50, 48.5]],
  // a north-up world map: the illustrated perspective stays coherent
  dragRotate: false,
  pitchWithRotate: false,
  touchPitch: false,
  renderWorldCopies: false,
  attributionControl: { compact: true, customAttribution: 'Geography: <a href="https://www.naturalearthdata.com/">Natural Earth</a> · Illustrations: First Light' },
});
if (import.meta.env.DEV) (window as any).__map = map;
map.touchZoomRotate.disableRotation();
map.keyboard.disableRotation();
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
map.addControl(new maplibregl.ScaleControl({ unit: 'metric', maxWidth: 120 }), 'bottom-left');

// watercolor patterns referenced by the style
map.addImage('sea-wash', wash({ base: '#86A9B6', blotch: '#6C95A5', light: '#A7C2C8', seed: 3, strength: 0.9 }), { pixelRatio: 2 });
map.addImage('land-wash', wash({ base: '#EEE5CF', blotch: '#D9CFA8', light: '#F6F0E0', seed: 8, strength: 0.8, grain: 10 }), { pixelRatio: 2 });
{
  // the traveler on land: a small lantern glow
  const c = document.createElement('canvas'); c.width = c.height = 48;
  const g = c.getContext('2d')!; const r = g.createRadialGradient(24, 24, 2, 24, 24, 22);
  r.addColorStop(0, 'rgba(255,246,214,1)'); r.addColorStop(0.3, 'rgba(194,164,107,0.95)'); r.addColorStop(1, 'rgba(194,164,107,0)');
  g.fillStyle = r; g.fillRect(0, 0, 48, 48);
  map.addImage('traveler-lamp', g.getImageData(0, 0, 48, 48), { pixelRatio: 2 });
}

const panelRoot = document.querySelector<HTMLElement>('#panel')!;
let routes: Routes;
let journey = JOURNEYS[0];
let step = 0;
let dist = 0;
let playing = false;
let stopPlay: (() => void) | null = null;

const panel = createPanel(panelRoot, {
  onJourney: (id) => selectJourney(id, true),
  onStep: (i) => goToStep(i),
  onPlay: () => (playing ? pause() : play(0.3)),
  onClosePlace: () => settlements.focus(null),
});

let settlements: ReturnType<typeof addSettlements>;

map.on('load', async () => {
  const manifest = await loadManifest();
  await addSprites(map, manifest, ['ship-east', 'ship-west', 'cloud-1', 'cloud-2']);
  const data: RouteData = await (await fetch(`${base}data/journeys.json`)).json();
  await addEnvironment(map, manifest);
  routes = new Routes(map, data);
  startAtmosphere(map, data.lanes);
  settlements = addSettlements(map, manifest, (p) => openPlace(p));
  selectJourney(journey.id, true, false);
  document.body.classList.add('is-ready');
});

// ---- camera ---------------------------------------------------------------
// While a journey plays the camera follows the current leg. Once the reader
// moves the map themselves (or opens a place), following stops and a
// "Return to the journey" button brings them back.
let following = true;
const returnBtn = document.querySelector<HTMLButtonElement>('.return')!;
returnBtn.addEventListener('click', () => { following = true; returnBtn.hidden = true; popup.remove(); showLeg(true); });
map.on('movestart', (e: any) => { if (e.originalEvent) leaveJourney(); });
function leaveJourney() {
  following = false;
  returnBtn.hidden = false;
}

const panelWidth = () => (window.innerWidth > 900 ? panelRoot.offsetWidth : 0);
const padding = () => window.innerWidth > 900
  ? { top: 150, bottom: 80, left: 90, right: panelWidth() + 60 }
  : { top: 120, bottom: Math.round(window.innerHeight * 0.46) + 40, left: 40, right: 40 };

function move(opts: { bounds?: maplibregl.LngLatBounds; center?: [number, number]; zoom?: number }, duration = 1600) {
  const animate = !reducedMotion;
  if (opts.bounds) map.fitBounds(opts.bounds, { padding: padding(), maxZoom: 7.2, duration, animate, essential: false });
  else map.easeTo({ center: opts.center, zoom: opts.zoom, padding: padding(), duration: animate ? duration : 0 });
}

/** frame the leg being travelled: from the current stop to the next one */
function showLeg(force = false) {
  if (!following && !force) return;
  const legIndex = Math.min(step, routes.legs.length - 1); // leg i runs from step i to step i+1
  const b = new maplibregl.LngLatBounds();
  for (const c of routes.legs[legIndex].coords) b.extend(c);
  move({ bounds: b });
}

// ---- place popup ----------------------------------------------------------
const popup = new maplibregl.Popup({ className: 'place-popup', maxWidth: '320px', offset: 18, focusAfterOpen: false });
popup.on('close', () => settlements?.focus(null));
function openPlace(p: Place) {
  leaveJourney();
  settlements.focus(p.id);
  popup.setLngLat(p.coord).setHTML(placeHtml(p)).addTo(map);
  // zoom in and leave room above the place for the popup
  move({ center: p.coord, zoom: Math.max(map.getZoom(), 7) }, 1400);
}

function revealTo(d: number, traveler = true) {
  routes.reveal(d, traveler);
  panel.setMileage(routes.covered(d), routes.total);
}

function selectJourney(id: string, fly: boolean, animate = true) {
  pause();
  journey = JOURNEYS.find((j) => j.id === id)!;
  routes.select(id);
  panel.showJourney(journey);
  settlements.highlight(journey.steps.map((s) => s.place));
  step = 0; dist = 0;
  revealTo(reducedMotion ? routes.total : 0, false);
  panel.setStep(-1);
  following = true; returnBtn.hidden = true; popup.remove();
  if (fly) fitJourney(animate);
  if (!reducedMotion) play(fly ? 2.4 : 0.8);
  else { panel.setStep(journey.steps.length - 1); }
}

function fitJourney(animate = true) {
  const b = new maplibregl.LngLatBounds();
  for (const s of journey.steps) b.extend(placeById[s.place].coord);
  const opts = { padding: padding(), maxZoom: 6.5 };
  reducedMotion || !animate ? map.fitBounds(b, { ...opts, animate: false }) : map.fitBounds(b, { ...opts, duration: 1600 });
}
function stepAt(d: number) {
  let s = 0;
  for (let i = 1; i < journey.steps.length; i++) if (d >= routes.distanceAtStep(i) - 0.01) s = i;
  return s;
}

function play(initialHold = 0.8) {
  if (dist >= routes.total - 0.01) { dist = 0; step = 0; }
  playing = true; panel.setPlaying(true);
  following = true; returnBtn.hidden = true; popup.remove();
  stopPlay?.();
  // the reveal speed adapts so a whole journey takes about a minute,
  // pausing briefly at each named stop
  const speed = routes.total / 55;
  let hold = initialHold;
  // after the overview, close in on the first leg
  setTimeout(() => { if (playing) showLeg(); }, Math.max(0, initialHold - 0.6) * 1000);
  stopPlay = loop(30, (_t, dt) => {
    if (hold > 0) { hold -= dt; return; }
    const next = routes.distanceAtStep(step + 1);
    dist = Math.min(routes.total, dist + speed * dt);
    if (step + 1 < journey.steps.length && dist >= next) { dist = next; step++; hold = 1.8; panel.setStep(step); showLeg(); }
    revealTo(dist);
    if (dist >= routes.total) { revealTo(dist, false); pause(); }
  });
  panel.setStep(step);
}

function pause() {
  playing = false; stopPlay?.(); stopPlay = null;
  panel.setPlaying(false);
}

function goToStep(i: number) {
  pause();
  step = i; dist = routes.distanceAtStep(i);
  revealTo(dist, false);
  panel.setStep(i);
  const p = placeById[journey.steps[i].place];
  panel.hidePlace();
  settlements.focus(p.id);
  popup.setLngLat(p.coord).setHTML(placeHtml(p)).addTo(map);
  following = true; returnBtn.hidden = true;
  move({ center: p.coord, zoom: Math.max(map.getZoom(), 7) }, 1600);
}

map.on('click', () => { panel.hidePlace(); });
