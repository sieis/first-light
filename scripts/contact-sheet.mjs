// Renders every illustration on a parchment background for visual review.
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = 'public/assets/illustrations';
const files = (await fs.readdir(dir)).filter((f) => f.endsWith('.webp'));
const imgs = await Promise.all(files.map(async (f) => `<figure><img src="data:image/webp;base64,${(await fs.readFile(`${dir}/${f}`)).toString('base64')}"><figcaption>${f}</figcaption></figure>`));
const html = `<body style="margin:0;background:#F2EAD6;font:12px serif;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:${process.argv[2] || 1600}px">${imgs.join('')}</body>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.argv[2] || 1600) + 16, height: 800 } });
await p.setContent(html); await p.screenshot({ path: process.argv[3] || '/tmp/sheet.png', fullPage: true }); await b.close();
