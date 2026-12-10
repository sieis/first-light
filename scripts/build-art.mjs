// Rasterises the SVG asset library to transparent WebP (2x pixel density)
// using headless Chromium, so SVG filters render exactly as in a browser.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { ASSETS } from './art/sprites.mjs';

// Playwright may be installed globally; CJS resolution honours NODE_PATH.
const { chromium } = createRequire(import.meta.url)('playwright');

const OUT = path.resolve('public/assets/illustrations');
const SRC = path.resolve('art-src');
await fs.mkdir(OUT, { recursive: true });
await fs.mkdir(SRC, { recursive: true });
const only = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
let manifest = {};
try { manifest = JSON.parse(await fs.readFile(path.join(OUT, 'manifest.json'), 'utf8')); } catch {}
for (const [name, fn] of Object.entries(ASSETS)) {
  if (only.length && !only.includes(name)) continue;
  const { w, h, svg, anchor } = fn();
  // Render on a padded canvas so nothing clips, then trim to the painted pixels.
  const PAD = 80;
  const padded = svg.replace(`viewBox="0 0 ${w} ${h}"`, `viewBox="${-PAD} ${-PAD} ${w + 2 * PAD} ${h + 2 * PAD}"`)
    .replace(`width="${w}" height="${h}"`, `width="${w + 2 * PAD}" height="${h + 2 * PAD}"`);
  await fs.writeFile(path.join(SRC, name + '.svg'), svg);
  await page.setViewportSize({ width: w + 2 * PAD, height: h + 2 * PAD });
  await page.setContent(`<html><body style="margin:0;background:transparent">${padded}</body></html>`);
  const png = await page.locator('svg').screenshot({ omitBackground: true });
  const { data, info } = await sharp(png).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const left = -info.trimOffsetLeft, top = -info.trimOffsetTop;
  await sharp(data).webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(path.join(OUT, name + '.webp'));
  // anchor in trimmed-image pixels: the point that sits on the coordinate
  const ax = Math.round(anchor[0] + PAD - left), ay = Math.round(anchor[1] + PAD - top);
  manifest[name] = { w: info.width, h: info.height, anchor: [ax, ay] };
  console.log(name, info.width, info.height, [ax, ay]);
}
await browser.close();
await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
