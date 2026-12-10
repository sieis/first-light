// The narrative panel: journey chapters, step-by-step travel log and the
// place card. Historical text comes from Acts; references are shown with
// every claim so the reader can check the source.
import { JOURNEYS, type Journey } from '../data/journeys';
import { placeById, type Place } from '../data/places';
import { spriteUrl } from '../map/sprites';

export interface PanelEvents {
  onJourney(id: string): void;
  onStep(index: number): void;
  onPlay(): void;
  onClosePlace(): void;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Shared markup for a place: used by the panel card and the map popup. */
export function placeHtml(p: Place, withArt = true) {
  const journeys = JOURNEYS.filter((j) => j.steps.some((s) => s.place === p.id));
  return `${withArt && p.sprite ? `<img class="place-card__art" src="${spriteUrl(p.sprite)}" alt="Illustration of ${esc(p.name)}">` : ''}
      <h3>${esc(p.name)}</h3>
      ${p.modern ? `<p class="place-card__modern">Today: ${esc(p.modern)}${p.approx ? ' (location approximate)' : ''}</p>` : p.approx ? '<p class="place-card__modern">Location approximate</p>' : ''}
      ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
      ${p.refs?.length ? `<p class="place-card__refs">${p.refs.map(esc).join(' · ')}</p>` : ''}
      ${journeys.length ? `<p class="place-card__journeys">On the ${journeys.map((j) => `<span style="--c:${j.color}">${j.title.toLowerCase()}</span>`).join(', ')}</p>` : ''}`;
}

export function createPanel(root: HTMLElement, ev: PanelEvents) {
  root.innerHTML = `
    <nav class="chapters" aria-label="Journeys">
      ${JOURNEYS.map((j, i) => `<button class="chapter" data-id="${j.id}" style="--c:${j.color}"><span class="chapter__num">${['I', 'II', 'III', 'IV'][i]}</span><span class="chapter__name">${j.title}</span></button>`).join('')}
    </nav>
    <section class="journey" aria-live="polite"></section>
    <aside class="place-card" hidden></aside>`;
  const journeyEl = root.querySelector<HTMLElement>('.journey')!;
  const card = root.querySelector<HTMLElement>('.place-card')!;
  root.querySelectorAll<HTMLButtonElement>('.chapter').forEach((b) => b.addEventListener('click', () => ev.onJourney(b.dataset.id!)));

  function showJourney(j: Journey) {
    root.querySelectorAll<HTMLButtonElement>('.chapter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === j.id)));
    journeyEl.style.setProperty('--c', j.color);
    journeyEl.innerHTML = `
      <header class="journey__head">
        <h2>${j.title}</h2>
        <p class="journey__meta">${j.dates} <span aria-hidden="true">·</span> ${j.ref}</p>
        <p class="journey__intro">${esc(j.intro)}</p>
        <div class="mileage" aria-live="off">
          <span class="mileage__label">Miles travelled</span>
          <span class="mileage__value"><b class="mileage__done">0</b> <span class="mileage__of">of <span class="mileage__total">0</span> mi</span></span>
          <span class="mileage__bar"><i></i></span>
          <span class="mileage__split"><span class="mileage__land">0</span> by land · <span class="mileage__sea">0</span> by sea · <span class="mileage__km">0</span> km</span>
        </div>
        <button class="play" type="button"><span class="play__icon" aria-hidden="true">▶</span><span class="play__text">Follow the journey</span></button>
      </header>
      <ol class="steps">
        ${j.steps.map((s, i) => {
          const p = placeById[s.place];
          return `<li class="step" data-i="${i}"><button type="button"><span class="step__mark" aria-hidden="true"></span><span class="step__place">${esc(p.name)}${s.mode === 'sea' ? ' <em class="step__mode">by sea</em>' : ''}</span>${s.text ? `<span class="step__text">${esc(s.text)}</span>` : ''}${s.ref ? `<cite>${esc(s.ref)}</cite>` : ''}</button></li>`;
        }).join('')}
      </ol>`;
    journeyEl.querySelector('.play')!.addEventListener('click', () => ev.onPlay());
    journeyEl.querySelectorAll<HTMLElement>('.step button').forEach((b) => b.addEventListener('click', () => ev.onStep(+b.parentElement!.dataset.i!)));
  }

  function setStep(i: number) {
    journeyEl.querySelectorAll<HTMLElement>('.step').forEach((li) => {
      const n = +li.dataset.i!;
      li.classList.toggle('is-done', n < i);
      li.classList.toggle('is-current', n === i);
    });
    const cur = journeyEl.querySelector<HTMLElement>(`.step[data-i="${i}"]`);
    cur?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  const KM_PER_MI = 1.609344;
  const fmt = (km: number) => Math.round(km / KM_PER_MI).toLocaleString('en-US');
  function setMileage(c: { land: number; sea: number; total: number }, journeyKm: number) {
    const q = (sel: string) => journeyEl.querySelector<HTMLElement>(sel);
    if (!q('.mileage')) return;
    q('.mileage__done')!.textContent = fmt(c.total);
    q('.mileage__total')!.textContent = fmt(journeyKm);
    q('.mileage__land')!.textContent = fmt(c.land);
    q('.mileage__sea')!.textContent = fmt(c.sea);
    q('.mileage__km')!.textContent = Math.round(c.total).toLocaleString('en-US');
    q('.mileage__bar i')!.style.width = `${journeyKm ? (100 * c.total) / journeyKm : 0}%`;
  }

  function setPlaying(playing: boolean) {
    const b = journeyEl.querySelector('.play');
    if (!b) return;
    b.querySelector('.play__icon')!.textContent = playing ? '❚❚' : '▶';
    b.querySelector('.play__text')!.textContent = playing ? 'Pause' : 'Follow the journey';
  }

  function showPlace(p: Place) {
    card.hidden = false;
    card.innerHTML = `<button class="place-card__close" type="button" aria-label="Close">×</button>${placeHtml(p)}`;
    card.querySelector('.place-card__close')!.addEventListener('click', () => { card.hidden = true; ev.onClosePlace(); });
  }
  function hidePlace() { card.hidden = true; }

  return { showJourney, setStep, setPlaying, setMileage, showPlace, hidePlace };
}
