// Asset definitions. Each returns { w, h, svg } at 2x display size.
// Architecture follows the mid first century AD (Paul's journeys, c. AD 46-62):
// no Colosseum (AD 80), no Library of Celsus (2nd c.), Herod's Temple standing.
import {
  PAL, rng, iso, Scene, groundTile, svgDoc, olive, cypress, broadleaf, cedar, palm, tuft,
  mountain, hill, ship, blob, smooth,
} from './kit.mjs';

const lime = { top: PAL.limestone, left: PAL.limestone, right: PAL.limeShade };
const limeWarm = { top: '#E3D3B0', left: '#E0CEA8', right: '#C4AF86' };
const stoneWall = { top: '#D9CBA8', left: '#CDBD98', right: '#AD9B76' };
const marble = { top: PAL.marble, left: PAL.marbleShade, right: PAL.marbleDark };
const shadowEllipse = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#shadow)"/>`;

// anchor = the pixel that sits on the geographic coordinate (default: base centre)
function frame(w, h, body, seed, anchor = [w / 2, h * 0.86]) {
  return { w, h, anchor, svg: svgDoc(w, h, `<g filter="url(#wc)">${body}</g>`, seed) };
}

// small helper: scatter screen-space trees inside an iso rectangle
function trees(P, r, x0, y0, x1, y1, n, kind = 'olive', s0 = 1.1) {
  const s = s0 * 1.6;
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
    const [a, b] = P(x, y, 0);
    const fn = { olive, cypress, broadleaf, cedar, palm }[kind];
    out.push({ depth: x + y, svg: fn(a, b, s, r) });
  }
  return out;
}

// Greek-style theater cut into a slope: filled cavea with tier lines.
function theater(tx, ty, rx, ry, tiers = 7, stone = PAL.marble) {
  let g = `<path d="M${tx - rx},${ty} A${rx},${ry} 0 0 1 ${tx + rx},${ty} L${tx + rx * 0.45},${ty + 3} A${rx * 0.45},${ry * 0.4} 0 0 0 ${tx - rx * 0.45},${ty + 3}z" fill="${stone}" stroke="${PAL.ink}" stroke-opacity="0.45"/>`;
  for (let i = 1; i < tiers; i++) {
    const k = 1 - (i / tiers) * 0.55;
    g += `<path d="M${tx - rx * k},${ty + i * 0.4} A${rx * k},${ry * k} 0 0 1 ${tx + rx * k},${ty + i * 0.4}" fill="none" stroke="${PAL.marbleDark}" stroke-opacity="0.7" stroke-width="0.9"/>`;
  }
  for (const a of [0.25, 0.5, 0.75]) {
    const ang = Math.PI * (1 + a);
    g += `<path d="M${tx + Math.cos(ang) * rx * 0.47},${ty + 3 + Math.sin(ang) * ry * 0.42} L${tx + Math.cos(ang) * rx},${ty + Math.sin(ang) * ry}" stroke="${PAL.marbleDark}" stroke-opacity="0.6" stroke-width="0.8"/>`;
  }
  g += `<path d="M${tx - rx * 0.45},${ty + 3} A${rx * 0.45},${ry * 0.4} 0 0 0 ${tx + rx * 0.45},${ty + 3} z" fill="${PAL.sand}"/>`;
  g += `<rect x="${tx - rx * 0.55}" y="${ty + 3}" width="${rx * 1.1}" height="7" fill="${PAL.marbleShade}" stroke="${PAL.ink}" stroke-opacity="0.45"/>`;
  return g;
}

// ---------------------------------------------------------------- cities
export function jerusalem() {
  const W = 380, H = 330, r = rng(11);
  const P = iso(10.5, W / 2, H * 0.64 - 8 * 10.5);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.68, 170, 62) + groundTile(P, -0.5, -0.5, 17, 17, '#D8C79F', PAL.soilDark, 0.7, rng(5));
  // Mount of Olives slope east (screen right/back) with olive trees
  under += `<path d="${blob(...P(12, -2.5), 70, 24, r, 14, 0.1)}" fill="${PAL.sage}" opacity="0.9"/>`;
  for (const t of trees(P, r, 13, -4, 17, 1, 9, 'olive', 1.2)) S.add(t.depth - 20, t.svg);
  for (const t of trees(P, r, -1, 14.5, 6, 16.5, 4, 'olive', 1.1)) S.add(t.depth, t.svg);
  // city walls
  S.wall(1, 1, 15, 1, 1.3, stoneWall).wall(1, 1, 1, 15, 1.3, stoneWall);
  // Temple Mount platform (east side), raised on retaining walls
  S.box(8.5, 1.4, 0, 6.3, 6.2, 1.5, { top: '#E9DFC6', left: '#D6C7A2', right: '#B9A781' }, { depth: 8.5 + 1.4 + 1 });
  // porticoes on platform edges
  S.box(8.6, 1.5, 1.5, 6.1, 0.6, 0.9, marble, { depth: 8.6 + 1.5 + 6.1 + 0.1 });
  S.box(14.1, 1.5, 1.5, 0.6, 6, 0.9, marble, { depth: 14.1 + 1.5 + 6.1 + 0.3 });
  S.colonnade(8.8, 7.5, 14.5, 7.5, 1.5, 1.0, 10, { w: 2.2 });
  // Royal Stoa along the south edge (front)
  S.box(8.6, 7.1, 1.5, 6.1, 0.5, 1.3, marble, { depth: 8.6 + 7.1 + 6.1 + 0.6 });
  // the Temple: sanctuary + wider, taller porch facing east (screen right)
  S.box(10.2, 3.4, 1.5, 2.6, 2.2, 1.0, marble, { depth: 10.2 + 3.4 + 2.6 + 2.2 - 0.2 }); // inner court terrace
  S.box(10.5, 3.7, 2.5, 2.4, 1.6, 2.4, { top: PAL.goldLight, left: PAL.marble, right: PAL.marbleShade }, { depth: 10.5 + 3.7 + 4 + 0.01 });
  S.box(12.8, 3.3, 2.5, 0.8, 2.4, 3.1, { top: PAL.goldLight, left: PAL.marble, right: PAL.marbleShade }, { depth: 12.8 + 3.3 + 3.2 + 0.02 });
  S.add(12.8 + 3.3 + 3.2 + 0.03, (() => {
    const [a, b] = P(13.6, 4.5, 2.5); const [, bt] = P(13.6, 4.5, 4.6);
    return `<rect x="${a - 3}" y="${bt}" width="6" height="${b - bt}" fill="${PAL.gold}" opacity="0.9"/>`
      + `<path d="M${P(12.8, 3.3, 5.6).join(',')} L${P(13.6, 3.3, 5.6).join(',')} L${P(13.6, 5.7, 5.6).join(',')}" stroke="${PAL.gold}" stroke-width="2" fill="none"/>`;
  })());
  // Antonia fortress at the NW corner of the platform
  S.box(7.4, 1.4, 0, 1.8, 1.8, 2.2, stoneWall);
  for (const [x, y, h] of [[7.2, 1.2, 3.2], [8.7, 1.2, 2.8], [7.2, 2.7, 2.8], [8.7, 2.7, 2.8]]) S.box(x, y, 0, 0.7, 0.7, h, stoneWall);
  // Herod's palace towers on the west wall (Phasael, Hippicus, Mariamne)
  S.tower(0.6, 5.0, 1.2, 3.2, stoneWall).tower(0.7, 6.6, 1.0, 2.6, stoneWall).tower(0.7, 8.0, 0.9, 2.2, stoneWall);
  // flat-roofed limestone houses
  const taken = (x, y) => (x > 7.2 && y < 8) ;
  for (let i = 0; i < 70; i++) {
    const x = 2 + r() * 12.4, y = 2 + r() * 12.4;
    if (taken(x, y)) continue;
    const w = 0.8 + r() * 0.8, d = 0.8 + r() * 0.8;
    if (x + w > 15 || y + d > 15) continue;
    S.house(x, y, w, d, 0.6 + r() * 0.9, { flat: true, walls: r() > 0.5 ? lime : limeWarm, windows: PAL.limeDark });
  }
  // front walls drawn last (south + east), lower so city shows behind
  S.wall(1, 15, 15, 15, 1.1, stoneWall).wall(15, 1, 15, 15, 1.1, stoneWall);
  S.tower(14.6, 14.6, 1, 1.7, stoneWall).tower(0.5, 14.6, 1, 1.6, stoneWall).tower(14.6, 0.5, 1, 1.6, stoneWall).tower(0.5, 0.5, 1, 1.6, stoneWall);
  S.tower(7.5, 14.6, 1, 1.7, stoneWall);
  return frame(W, H, under + S.render(), 21, P(8, 8));
}

export function rome() {
  const W = 400, H = 340, r = rng(23);
  const P = iso(10, W / 2, H * 0.64 - 9 * 10);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.68, 180, 66) + groundTile(P, -0.5, -0.5, 19, 19, '#B9BE98', PAL.soilDark, 0.7, rng(8));
  // Tiber: a curving band along the left (west) edge
  const tiber = [[-0.5, 6], [2, 7], [3.2, 9.5], [2.4, 12], [3.5, 14.5], [5.5, 16], [6.5, 18.5]].map(([x, y]) => P(x, y));
  const tiberR = [[6.5 - 1.6, 18.6], [4.2, 16.6], [2.2, 14.8], [1, 12], [1.8, 9.4], [0.8, 7.6], [-0.5, 7.4]].map(([x, y]) => P(x, y));
  under += `<path d="${smooth([...tiber, ...tiberR], true)}" fill="${PAL.water}" stroke="${PAL.waterDark}" stroke-width="1.2" stroke-opacity="0.6"/>`;
  under += `<path d="${blob(...P(2.4, 12.5), 10, 5, r, 10, 0.1)}" fill="${PAL.sage}"/>`; // Tiber Island
  // Capitoline hill (west) and Palatine
  under += `<path d="${blob(...P(5.5, 6.5), 48, 20, r, 12, 0.12)}" fill="${PAL.sageDark}" opacity="0.75"/>`;
  under += `<path d="${blob(...P(8.5, 12.5), 52, 20, r, 12, 0.12)}" fill="${PAL.sageDark}" opacity="0.6"/>`;
  // Temple of Jupiter Optimus Maximus on the Capitoline (gilded roof tiles)
  S.temple(4.2, 4.6, 3.2, 4.2, { z: 0.9, front: 6, side: 6, colH: 2.3, roofLight: PAL.goldLight, roofDark: PAL.gold });
  // Forum: paved square with two temples and a basilica
  under += `<path d="${smooth([P(8, 5), P(12, 5), P(12, 9), P(8, 9)].map((p) => p), true)}" fill="#E4DAC0" opacity="0.9"/>`;
  S.temple(8.4, 5.4, 1.4, 2.2, { front: 4, side: 5, colH: 1.6 });
  S.temple(10.4, 5.6, 1.3, 2, { front: 4, side: 4, colH: 1.5 });
  S.box(8.2, 8.2, 0, 3.8, 1.2, 1.4, marble);
  S.roof(8.1, 8.1, 1.4, 4, 1.4, 0.7, { light: PAL.roofLight, dark: PAL.roofDark, gable: PAL.marble });
  S.colonnade(8.3, 9.4, 11.9, 9.4, 0, 1.3, 9, { w: 2 });
  // Circus Maximus in the valley between Palatine and Aventine
  const cx0 = 4, cy0 = 13.4, cw = 7.5, cd = 1.8;
  S.box(cx0, cy0, 0, cw, cd, 0.9, { top: '#D7C29A', left: PAL.limeShade, right: PAL.limeDark }, { depth: cx0 + cy0 + cw + cd - 1 });
  S.add(cx0 + cy0 + cw + cd - 0.9, `<path d="${smooth([P(cx0 + 0.5, cy0 + 0.5, 0.9), P(cx0 + cw - 0.6, cy0 + 0.5, 0.9), P(cx0 + cw - 0.2, cy0 + cd / 2, 0.9), P(cx0 + cw - 0.6, cy0 + cd - 0.5, 0.9), P(cx0 + 0.5, cy0 + cd - 0.5, 0.9)], true)}" fill="${PAL.sand}" stroke="${PAL.sandShade}" stroke-width="1"/>`
    + `<line x1="${P(cx0 + 1.4, cy0 + cd / 2, 0.9)[0]}" y1="${P(cx0 + 1.4, cy0 + cd / 2, 0.9)[1]}" x2="${P(cx0 + cw - 1.4, cy0 + cd / 2, 0.9)[0]}" y2="${P(cx0 + cw - 1.4, cy0 + cd / 2, 0.9)[1]}" stroke="${PAL.marbleDark}" stroke-width="2"/>`);
  // Aqueduct arches approaching from the east (Aqua Claudia, completed AD 52)
  for (let i = 0; i < 9; i++) {
    const y = 3 + i * 1.1;
    S.box(17, y, 0, 0.5, 0.35, 2.2, stoneWall);
    if (i < 8) S.box(17, y, 1.8, 0.5, 1.1, 0.4, stoneWall, { depth: 17.5 + y + 1.45 + 0.05 });
  }
  // insulae and domus with terracotta roofs
  for (let i = 0; i < 75; i++) {
    const x = 3.5 + r() * 13, y = 1 + r() * 16.5;
    if (x > 3.8 && x < 12.4 && y > 4.4 && y < 9.8) continue;
    if (x > 3.4 && x < 12 && y > 12.8 && y < 15.6) continue;
    if (x < 6 && y > 14.5) continue;
    const w = 0.8 + r() * 1.1, d = 0.8 + r() * 1.1;
    if (x + w > 16.6 || y + d > 18) continue;
    S.house(x, y, w, d, 0.8 + r() * 1.6, { walls: r() > 0.4 ? limeWarm : lime, windows: PAL.limeDark });
  }
  for (const t of trees(P, r, 0, 0, 3, 5, 5, 'cypress', 1.1)) S.add(t.depth, t.svg);
  for (const t of trees(P, r, 13, 15, 18, 18, 6, 'broadleaf', 1.0)) S.add(t.depth, t.svg);
  return frame(W, H, under + S.render(), 31, P(9, 9));
}

export function ephesus() {
  const W = 380, H = 330, r = rng(37);
  const P = iso(10.5, W / 2, H * 0.64 - 8 * 10.5);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.68, 170, 62) + groundTile(P, -0.5, -0.5, 17, 17, '#BFC39C', PAL.soilDark, 0.7, rng(9));
  // harbor basin (front-left, west)
  under += `<path d="${smooth([P(-0.5, 9), P(3.5, 9.5), P(4.5, 12.5), P(3.8, 16.5), P(-0.5, 16.5)], true)}" fill="${PAL.water}" stroke="${PAL.waterDark}" stroke-opacity="0.6" stroke-width="1.2"/>`;
  under += `<path d="${smooth([P(0.5, 11), P(2.5, 11.4)], false)}" stroke="${PAL.ivory}" stroke-width="1.2" fill="none" opacity="0.7"/>`;
  S.add(1 + 13, ship(...P(1.2, 13.6), 0.9, 1));
  S.add(0.5 + 10.8, ship(...P(1.5, 10.2), 0.7, -1));
  // Mount Pion behind, Great Theater carved into its slope (Acts 19:29)
  under += `<path d="${blob(...P(10, 3), 95, 42, r, 14, 0.1)}" fill="${PAL.sageDark}" opacity="0.85"/>`;
  under += `<path d="${blob(...P(9.5, 2.6), 70, 26, r, 12, 0.12)}" fill="${PAL.sage}" opacity="0.9"/>`;
  const [tx, ty] = P(9, 6, 1.6);
  S.add(9 + 6 - 0.5, theater(tx, ty, 46, 30, 8));
  // colonnaded harbor street from the harbor to the theater
  under += `<path d="${smooth([P(4, 11, 0), P(9, 11, 0), P(9, 10.2, 0), P(4, 10.2, 0)], true)}" fill="#E8DEC8"/>`;
  S.colonnade(4.4, 10.1, 9, 10.1, 0, 1.2, 9, { w: 1.8 });
  S.colonnade(4.4, 11.2, 9, 11.2, 0, 1.2, 9, { w: 1.8 });
  // Temple of Artemis (the Artemision), set apart on the right (NE of city)
  S.temple(13, 7.2, 2.8, 5.4, { front: 8, side: 10, colH: 2.6, podium: 0.8 });
  // marble and terracotta town on the slopes
  for (let i = 0; i < 55; i++) {
    const x = 4.5 + r() * 8, y = 5 + r() * 11.2;
    if (y > 9.8 && y < 11.6) continue;
    if (x > 6.5 && x < 11.5 && y < 7.4) continue;
    const w = 0.8 + r() * 0.9, d = 0.8 + r() * 0.9;
    S.house(x, y, w, d, 0.7 + r() * 1.0, { walls: r() > 0.5 ? lime : marble, windows: PAL.limeDark });
  }
  for (const t of trees(P, r, 13, 13.5, 16.5, 16.5, 6, 'cypress', 1.1)) S.add(t.depth, t.svg);
  for (const t of trees(P, r, 13, 0, 16.5, 5, 5, 'olive', 1.1)) S.add(t.depth, t.svg);
  return frame(W, H, under + S.render(), 41, P(8, 8));
}

export function corinth() {
  const W = 360, H = 340, r = rng(43);
  const P = iso(10.5, W / 2, H * 0.66 - 7.5 * 10.5);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.7, 160, 58) + groundTile(P, -0.5, -0.5, 16, 16, '#C3C29A', PAL.soilDark, 0.7, rng(4));
  // Acrocorinth: a tall rocky citadel behind the city, walled at the summit
  const [ax, ay] = P(3, 2);
  under += `<g>${mountain(ax + 10, ay + 18, 170, 118, rng(44), { lit: '#C9C2B0', shade: '#7F7C72', base: PAL.gray })}</g>`;
  // Temple of Apollo (archaic Doric, local limestone) on its low rise
  S.box(6.5, 4.5, 0, 4.2, 2.6, 0.6, { top: '#DCCFB0', left: '#CBBB97', right: '#AE9C78' });
  S.temple(7, 4.8, 3.4, 2.0, { z: 0.6, front: 8, side: 5, colH: 1.8, podium: 0.4 });
  // Agora with long stoa and the bema (Acts 18:12)
  under += `<path d="${smooth([P(5, 9), P(12, 9), P(12, 12), P(5, 12)], true)}" fill="#E6DCC3"/>`;
  S.box(5, 8.4, 0, 7.4, 0.8, 1.2, marble);
  S.roof(4.9, 8.3, 1.2, 7.6, 1, 0.5, { light: PAL.roofLight, dark: PAL.roofDark, gable: PAL.marble });
  S.colonnade(5.1, 9.3, 12.3, 9.3, 0, 1.2, 12, { w: 1.8 });
  S.box(8, 10.4, 0, 1.2, 0.7, 0.5, marble);
  // hillside houses
  for (let i = 0; i < 48; i++) {
    const x = 1 + r() * 13.5, y = 3 + r() * 11.5;
    if (x > 4.6 && x < 12.6 && y > 4 && y < 12.4) continue;
    const w = 0.8 + r() * 0.9, d = 0.8 + r() * 0.9;
    if (x + w > 15 || y + d > 15) continue;
    S.house(x, y, w, d, 0.7 + r() * 0.8, { walls: r() > 0.5 ? limeWarm : lime, windows: PAL.limeDark });
  }
  for (const t of trees(P, r, 0, 12, 4, 15.5, 6, 'olive', 1.1)) S.add(t.depth, t.svg);
  for (const t of trees(P, r, 12.5, 12.5, 15.5, 15.5, 4, 'cypress', 1.0)) S.add(t.depth, t.svg);
  return frame(W, H, under + S.render(), 51, P(7.5, 7.5));
}

export function philippi() {
  const W = 380, H = 330, r = rng(53);
  const P = iso(10.5, W / 2, H * 0.66 - 8 * 10.5);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.7, 170, 60) + groundTile(P, -0.5, -0.5, 17, 17, '#B4BE95', PAL.soilDark, 0.7, rng(14));
  // surrounding mountains behind
  // mountains rise directly behind the back walls (base sits on the tile edge)
  const [bx, byy] = P(0, 0);
  under += mountain(bx - 60, byy + 40, 120, 70, rng(54), {});
  under += mountain(bx + 30, byy + 22, 150, 92, rng(55), {});
  under += hill(bx + 110, byy + 44, 120, 44, rng(56));
  // acropolis hill with wall
  under += `<path d="${blob(...P(4, 3), 44, 22, r, 12, 0.12)}" fill="${PAL.sageDark}"/>`;
  S.wall(1, 1, 15, 1, 1.2, stoneWall).wall(1, 1, 1, 15, 1.2, stoneWall);
  // the Via Egnatia crossing the city east-west
  under += `<path d="${smooth([P(-0.5, 9.4), P(16.5, 9.4), P(16.5, 10.4), P(-0.5, 10.4)], true)}" fill="#D9CEB2" stroke="${PAL.limeDark}" stroke-opacity="0.6"/>`;
  for (let i = 0; i < 16; i++) under += `<path d="M${P(i, 9.9).join(',')} L${P(i + 0.6, 9.9).join(',')}" stroke="${PAL.limeDark}" stroke-width="1" opacity="0.6"/>`;
  // theater against the acropolis
  const [tx, ty] = P(5, 5, 0.6);
  S.add(9.4, theater(tx, ty, 32, 20, 6, PAL.limestone));
  // Roman forum south of the road
  under += `<path d="${smooth([P(7, 11), P(12, 11), P(12, 14), P(7, 14)], true)}" fill="#E6DCC3"/>`;
  S.temple(7.3, 11.3, 1.4, 2, { front: 4, side: 5, colH: 1.5 });
  S.temple(10.3, 11.3, 1.4, 2, { front: 4, side: 5, colH: 1.5 });
  S.colonnade(7.2, 14, 12, 14, 0, 1.1, 8, { w: 1.8 });
  for (let i = 0; i < 50; i++) {
    const x = 2 + r() * 12.5, y = 2 + r() * 12.5;
    if (y > 9 && y < 10.8) continue;
    if (x > 6.8 && x < 12.4 && y > 10.8) continue;
    if (x < 7 && y < 6.5) continue;
    const w = 0.8 + r() * 0.8, d = 0.8 + r() * 0.8;
    if (x + w > 15 || y + d > 15) continue;
    S.house(x, y, w, d, 0.7 + r() * 0.8, { walls: r() > 0.5 ? limeWarm : lime, windows: PAL.limeDark });
  }
  S.wall(1, 15, 15, 15, 1.0, stoneWall).wall(15, 1, 15, 15, 1.0, stoneWall);
  // the river outside the gate where Lydia heard Paul (Acts 16:13)
  under += `<path d="${smooth([P(-0.5, 16.2), P(3, 15.8), P(6, 16.6), P(9, 16.1), P(12, 16.7), P(16.5, 16.3)], false)}" stroke="${PAL.water}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  for (const t of trees(P, r, 15.5, 2, 16.6, 14, 5, 'broadleaf', 1.0)) S.add(t.depth + 2, t.svg);
  return frame(W, H, under + S.render(), 61, P(8, 8));
}

export function antioch() {
  const W = 400, H = 330, r = rng(61);
  const P = iso(10, W / 2, H * 0.64 - 9 * 10);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.68, 180, 62) + groundTile(P, -0.5, -0.5, 19, 19, '#BBC29C', PAL.soilDark, 0.7, rng(15));
  // Mount Silpius behind the city, walls climbing its ridge
  under += `<path d="${blob(...P(13, 2), 120, 44, r, 14, 0.12)}" fill="${PAL.sageDark}" opacity="0.85"/>`;
  under += hill(...P(13.5, 3.5), 210, 70, rng(62), PAL.sage, PAL.sageDark);
  under += `<path d="${smooth([P(4, 1), P(9, -1, 3), P(14, -2, 4.5), P(18, 1, 3)], false)}" stroke="${PAL.limeDark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // the Orontes river along the front with the island
  under += `<path d="${smooth([P(-0.5, 13.5), P(6, 14.2), P(12, 13.6), P(18.5, 14.4), P(18.5, 16.4), P(12, 15.7), P(6, 16.4), P(-0.5, 15.6)], true)}" fill="${PAL.water}" stroke="${PAL.waterDark}" stroke-opacity="0.6" stroke-width="1.2"/>`;
  under += `<path d="${blob(...P(4, 15), 30, 9, r, 10, 0.08)}" fill="${PAL.sage}"/>`;
  // bridge
  S.box(9, 13.6, 0.2, 0.9, 2.8, 0.35, stoneWall);
  // great colonnaded street running parallel to the mountain
  under += `<path d="${smooth([P(1, 7.2), P(18, 7.2), P(18, 8.2), P(1, 8.2)], true)}" fill="#E6DCC3"/>`;
  S.colonnade(1.5, 7.1, 17.5, 7.1, 0, 1.2, 18, { w: 1.7 });
  S.colonnade(1.5, 8.3, 17.5, 8.3, 0, 1.2, 18, { w: 1.7 });
  S.temple(10.5, 3.6, 1.8, 2.6, { front: 6, side: 6, colH: 1.8 });
  for (let i = 0; i < 80; i++) {
    const x = 1 + r() * 17, y = 2 + r() * 11;
    if (y > 6.6 && y < 8.9) continue;
    if (x > 10 && x < 12.8 && y < 6.6) continue;
    const w = 0.8 + r() * 1, d = 0.8 + r() * 1;
    if (y + d > 13.2) continue;
    S.house(x, y, w, d, 0.7 + r() * 1.1, { walls: r() > 0.5 ? limeWarm : lime, windows: PAL.limeDark });
  }
  for (const t of trees(P, r, 0, 16.5, 18, 18.5, 9, 'broadleaf', 0.95)) S.add(t.depth, t.svg);
  for (const t of trees(P, r, 15, 9, 18, 13, 5, 'cypress', 1)) S.add(t.depth, t.svg);
  return frame(W, H, under + S.render(), 71, P(9, 9));
}

export function malta() {
  const W = 360, H = 300, r = rng(71);
  const P = iso(10.5, W / 2, H * 0.6 - 7 * 10.5);
  const S = new Scene(P);
  // rocky island with cliffs; a sheltered bay at the front-left
  const rim = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2; const k = 1 + (r() - 0.5) * 0.25;
    rim.push([7 + Math.cos(a) * 7.5 * k, 7 + Math.sin(a) * 6.5 * k]);
  }
  const top = rim.map(([x, y]) => P(x, y, 0)), low = rim.map(([x, y]) => P(x, y, -2.2));
  let under = `<ellipse cx="${W / 2}" cy="${H * 0.72}" rx="165" ry="54" fill="${PAL.waterLight}" opacity="0.55"/>`;
  under += `<path d="${smooth(low)}" fill="#A99572"/><path d="${smooth(low.map(([x, y]) => [x, y - 9]))}" fill="#C2AE86" opacity="0.8"/>`;
  for (let i = 0; i < 9; i++) {
    const [a, b] = P(7 + Math.cos(0.3 + i * 0.35) * 7.4, 7 + Math.sin(0.3 + i * 0.35) * 6.4, -0.3);
    under += `<path d="M${a},${b} l${(r() - 0.5) * 4},${16 + r() * 6}" stroke="${PAL.soilDark}" stroke-opacity="0.5" stroke-width="1.2"/>`;
  }
  under += `<path d="${smooth(top)}" fill="#C9C29A" stroke="${PAL.ink}" stroke-opacity="0.4"/>`;
  // garrigue scrub patches
  for (let i = 0; i < 10; i++) under += `<path d="${blob(...P(1 + r() * 12, 1 + r() * 12), 10, 4, r, 8, 0.3)}" fill="${PAL.sageDark}" opacity="0.6"/>`;
  // bay carved in at the front
  under += `<path d="${blob(...P(4.5, 12.6, 0), 34, 13, r, 12, 0.12)}" fill="${PAL.water}" stroke="${PAL.waterDark}" stroke-opacity="0.5"/>`;
  under += `<path d="${smooth([P(2.5, 12.8), P(5.5, 12.8)], false)}" stroke="${PAL.ivory}" stroke-width="1.2" opacity="0.7" fill="none"/>`;
  S.add(30, ship(...P(4.6, 12.8), 0.75, 1));
  // Melite: a modest walled hilltop town of flat-roofed limestone houses
  under += `<path d="${blob(...P(8, 5.5), 60, 26, r, 12, 0.1)}" fill="#BDB48C"/>`;
  S.wall(5.5, 3, 10.5, 3, 0.9, stoneWall).wall(5.5, 3, 5.5, 8, 0.9, stoneWall);
  for (let i = 0; i < 26; i++) {
    const x = 6 + r() * 4, y = 3.5 + r() * 4;
    S.house(x, y, 0.7 + r() * 0.6, 0.7 + r() * 0.6, 0.6 + r() * 0.6, { flat: true, walls: limeWarm, windows: PAL.limeDark });
  }
  S.wall(5.5, 8, 10.5, 8, 0.8, stoneWall).wall(10.5, 3, 10.5, 8, 0.8, stoneWall);
  // farm terraces and a few olive and carob trees
  for (const t of trees(P, r, 1, 2, 5, 9, 5, 'olive', 1)) S.add(t.depth, t.svg);
  for (const t of trees(P, r, 10.8, 7, 13, 11, 4, 'olive', 1)) S.add(t.depth, t.svg);
  return frame(W, H, under + S.render(), 81, P(7, 7));
}

// ---------------------------------------------------------------- settlements
export function town() {
  const W = 180, H = 150, r = rng(81);
  const P = iso(8, W / 2, H * 0.62 - 4 * 8);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.66, 80, 28) + groundTile(P, -0.3, -0.3, 8.6, 8.6, '#C4C29C', PAL.soilDark, 0.6, rng(2));
  for (let i = 0; i < 14; i++) {
    const x = 0.8 + r() * 6, y = 0.8 + r() * 6;
    S.house(x, y, 0.8 + r() * 0.7, 0.8 + r() * 0.7, 0.7 + r() * 0.7, { walls: r() > 0.5 ? limeWarm : lime, windows: PAL.limeDark });
  }
  for (const t of trees(P, r, 6, 0, 8, 8, 3, 'cypress', 0.9)) S.add(t.depth, t.svg);
  return frame(W, H, under + S.render(), 91, P(4, 4));
}

export function townEast() {
  // Levantine and Judean towns: flat roofs, limestone
  const W = 180, H = 150, r = rng(83);
  const P = iso(8, W / 2, H * 0.62 - 4 * 8);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.66, 80, 28) + groundTile(P, -0.3, -0.3, 8.6, 8.6, '#D2C49C', PAL.soilDark, 0.6, rng(3));
  for (let i = 0; i < 16; i++) {
    const x = 0.8 + r() * 6, y = 0.8 + r() * 6;
    S.house(x, y, 0.8 + r() * 0.7, 0.8 + r() * 0.7, 0.5 + r() * 0.7, { flat: true, walls: r() > 0.5 ? limeWarm : lime, windows: PAL.limeDark });
  }
  for (const t of trees(P, r, 6.2, 0, 8, 8, 3, 'olive', 0.85)) S.add(t.depth, t.svg);
  return frame(W, H, under + S.render(), 93, P(4, 4));
}

export function port() {
  const W = 190, H = 150, r = rng(85);
  const P = iso(8, W / 2, H * 0.6 - 4 * 8);
  const S = new Scene(P);
  let under = shadowEllipse(W / 2, H * 0.66, 84, 28) + groundTile(P, -0.3, -0.3, 8.6, 8.6, '#C4C29C', PAL.soilDark, 0.6, rng(6));
  under += `<path d="${smooth([P(-0.5, 5.5), P(5, 6.2), P(8.8, 6.6), P(8.8, 9.2), P(-0.5, 9.2)], true)}" fill="${PAL.water}" stroke="${PAL.waterDark}" stroke-opacity="0.5"/>`;
  S.box(1, 5.6, 0, 6.5, 0.5, 0.3, stoneWall); // quay
  S.box(6.9, 5.6, 0, 0.5, 2.2, 0.3, stoneWall); // mole
  S.add(20, ship(...P(3.6, 7.8), 0.6, 1));
  for (let i = 0; i < 12; i++) {
    const x = 0.6 + r() * 6.4, y = 0.4 + r() * 3.8;
    S.house(x, y, 0.8 + r() * 0.7, 0.8 + r() * 0.7, 0.7 + r() * 0.8, { walls: r() > 0.5 ? limeWarm : lime, windows: PAL.limeDark });
  }
  return frame(W, H, under + S.render(), 95, P(4, 4));
}

// ---------------------------------------------------------------- environment
export function mountainHigh() {
  const W = 200, H = 150, r = rng(101);
  let s = mountain(80, 132, 130, 104, r, { snow: true, snowLine: 0.28 });
  s += mountain(138, 140, 100, 70, rng(102), { snow: true, snowLine: 0.18 });
  s += mountain(52, 144, 80, 44, rng(103));
  return frame(W, H, shadowEllipse(100, 140, 95, 12) + s, 111);
}

export function mountainMid() {
  const W = 180, H = 130, r = rng(111);
  let s = mountain(95, 116, 120, 78, r, {});
  s += mountain(52, 122, 80, 50, rng(112), {});
  s += mountain(140, 124, 70, 40, rng(113), {});
  return frame(W, H, shadowEllipse(95, 120, 85, 10) + s, 121);
}

export function mountainWarm() {
  // drier southern ranges: ochre and terracotta stone
  const W = 180, H = 130, r = rng(121);
  const o = { lit: '#D8C29A', shade: '#9B7356', base: '#BC9A72' };
  let s = mountain(92, 116, 120, 72, r, o);
  s += mountain(50, 122, 76, 46, rng(122), o);
  s += mountain(138, 124, 66, 38, rng(123), o);
  return frame(W, H, shadowEllipse(95, 120, 85, 10) + s, 131);
}

export function hills() {
  const W = 170, H = 90, r = rng(131);
  let s = hill(70, 78, 110, 40, r) + hill(118, 82, 90, 30, rng(132), PAL.sageLight, PAL.sage);
  s += tuft(40, 80, 1.2) + tuft(130, 83, 1.1);
  return frame(W, H, shadowEllipse(85, 80, 80, 8) + s, 141);
}

export function hillsDry() {
  const W = 170, H = 90, r = rng(133);
  let s = hill(70, 78, 110, 38, r, '#CDB58A', '#A88D63') + hill(118, 82, 90, 28, rng(134), '#D9C59C', '#B49A6C');
  return frame(W, H, shadowEllipse(85, 80, 80, 8) + s, 143);
}

function grove(kind, W, H, n, seed, s0 = 1.5) {
  const s = s0 * 2.3;
  const r = rng(seed);
  const items = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 4), col = i % 4;
    const x = 34 + col * ((W - 76) / 3) + (row % 2) * 12 + (r() - 0.5) * 10;
    const y = H * 0.62 + row * 13 + (r() - 0.5) * 6;
    items.push([x, y]);
  }
  items.sort((a, b) => a[1] - b[1]);
  const fn = { olive, cypress, broadleaf, cedar, palm }[kind];
  return shadowEllipse(W / 2, H * 0.78, W * 0.45, H * 0.14) + items.map(([x, y]) => fn(x, y, s * (0.85 + r() * 0.3), r)).join('');
}

export const oliveGrove = () => frame(170, 110, `<path d="${blob(85, 82, 74, 18, rng(9), 12, 0.1)}" fill="#C9BE91" opacity="0.6"/>` + grove('olive', 170, 110, 10, 141, 1.7), 151);
export const forest = () => frame(170, 120, grove('broadleaf', 170, 120, 12, 151, 1.8) + cypress(30, 96, 1.4, rng(5)), 161);
export const cedars = () => frame(170, 130, grove('cedar', 170, 130, 7, 161, 1.9), 171);
export const palms = () => frame(150, 120, `<path d="${blob(75, 98, 60, 12, rng(7), 10, 0.1)}" fill="${PAL.sage}" opacity="0.5"/>` + grove('palm', 150, 120, 6, 171, 1.6), 181);

export function dunes() {
  const W = 190, H = 80, r = rng(181);
  let s = shadowEllipse(95, 70, 90, 9);
  const dune = (cx, by, w, h) => `<path d="M${cx - w / 2},${by} Q${cx - w * 0.1},${by - h * 1.3} ${cx + w * 0.12},${by - h} Q${cx + w * 0.3},${by - h * 0.6} ${cx + w / 2},${by}z" fill="${PAL.sand}"/>`
    + `<path d="M${cx + w * 0.12},${by - h} Q${cx + w * 0.3},${by - h * 0.6} ${cx + w / 2},${by} Q${cx + w * 0.2},${by + 2} ${cx + w * 0.1},${by} Q${cx + w * 0.18},${by - h * 0.5} ${cx + w * 0.12},${by - h}z" fill="${PAL.sandShade}" opacity="0.7"/>`
    + `<path d="M${cx - w / 2},${by} Q${cx - w * 0.1},${by - h * 1.3} ${cx + w * 0.12},${by - h}" stroke="${PAL.ink}" stroke-opacity="0.35" fill="none" stroke-width="1"/>`;
  s += dune(70, 62, 100, 28) + dune(132, 66, 90, 22) + dune(98, 74, 120, 14);
  for (let i = 0; i < 4; i++) s += `<path d="M${30 + r() * 120},${60 + r() * 12} q8,-3 16,0" stroke="${PAL.sandShade}" fill="none" opacity="0.6"/>`;
  return frame(W, H, s, 191);
}

export function mesa() {
  const W = 180, H = 100, r = rng(191);
  let s = shadowEllipse(90, 88, 84, 9);
  const m = (cx, by, w, h) => `<path d="M${cx - w / 2},${by} L${cx - w * 0.38},${by - h} L${cx + w * 0.34},${by - h} L${cx + w / 2},${by}z" fill="#C89F78"/>`
    + `<path d="M${cx + w * 0.1},${by - h} L${cx + w * 0.34},${by - h} L${cx + w / 2},${by} L${cx + w * 0.16},${by}z" fill="#9B6F50" opacity="0.8"/>`
    + `<path d="M${cx - w * 0.38},${by - h} L${cx + w * 0.34},${by - h} L${cx + w * 0.3},${by - h - 5} L${cx - w * 0.33},${by - h - 5}z" fill="#DBBD95"/>`
    + `<path d="M${cx - w * 0.44},${by - h * 0.45} L${cx + w * 0.42},${by - h * 0.45}" stroke="#8B654A" stroke-opacity="0.5"/>`
    + `<path d="M${cx - w / 2},${by} L${cx - w * 0.38},${by - h} L${cx + w * 0.34},${by - h} L${cx + w / 2},${by}" stroke="${PAL.ink}" stroke-opacity="0.4" fill="none"/>`;
  s += m(72, 80, 90, 42) + m(136, 86, 60, 26);
  s += `<path d="M20,88 q30,-6 60,0 t70,0" stroke="${PAL.sandShade}" fill="none" opacity="0.5"/>`;
  return frame(W, H, s, 201);
}

export function fields() {
  // agricultural settlement: patchwork of fields and a farmstead
  const W = 190, H = 120, r = rng(201);
  const P = iso(9, W / 2, 26);
  const S = new Scene(P);
  const cols = [PAL.goldLight, PAL.sageLight, '#CDB27E', PAL.sage, '#D9C99A', '#B9B47F'];
  let under = shadowEllipse(W / 2, H * 0.62, 88, 26);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const x = i * 2.6, y = j * 2.6;
    const c = cols[Math.floor(r() * cols.length)];
    under += `<polygon points="${[P(x, y), P(x + 2.5, y), P(x + 2.5, y + 2.5), P(x, y + 2.5)].map((p) => p.join(',')).join(' ')}" fill="${c}" stroke="${PAL.ink}" stroke-opacity="0.25"/>`;
    for (let k = 0.5; k < 2.5; k += 0.5) under += `<line x1="${P(x + k, y + 0.1)[0]}" y1="${P(x + k, y + 0.1)[1]}" x2="${P(x + k, y + 2.4)[0]}" y2="${P(x + k, y + 2.4)[1]}" stroke="${PAL.ink}" stroke-opacity="0.12"/>`;
  }
  S.house(2.8, 2.8, 1.4, 1, 0.9, { walls: limeWarm, windows: PAL.limeDark });
  S.house(4.4, 3.0, 0.9, 0.8, 0.7, { walls: lime, windows: PAL.limeDark });
  for (const t of trees(P, r, 7.4, 0, 8, 7.5, 3, 'olive', 0.9)) S.add(t.depth, t.svg);
  return frame(W, H, under + S.render(), 211, P(3.9, 3.9));
}

export function cliff() {
  // a rocky limestone headland dropping into surf
  const W = 160, H = 100, r = rng(211);
  let s = `<ellipse cx="80" cy="86" rx="72" ry="9" fill="${PAL.waterLight}" opacity="0.6"/>`;
  const top = [[10, 80], [16, 66], [22, 58], [30, 44], [38, 40], [46, 30], [58, 28], [66, 20], [78, 22], [90, 14], [100, 20], [112, 26], [122, 34], [132, 46], [140, 52], [146, 70]];
  const face = [...top, [150, 84], [118, 88], [80, 90], [40, 88], [10, 82]];
  const facePath = 'M' + face.map((p) => p.join(',')).join(' L') + 'Z';
  s += `<path d="${facePath}" fill="#BFAE8A" stroke-linejoin="round"/>`;
  // shaded right-hand face
  s += `<path d="M90,14 L100,20 L112,26 L122,34 L132,46 L140,52 L146,70 L150,84 L118,88 L108,52 Z" fill="#8E7B5E" opacity="0.75"/>`;
  // vertical fissures and strata
  for (let i = 0; i < 9; i++) {
    const x = 22 + i * 14 + (r() - 0.5) * 6;
    s += `<path d="M${x},${44 + r() * 10} q${(r() - 0.5) * 6},18 ${(r() - 0.5) * 4},${30 + r() * 10}" stroke="#6E5E46" stroke-opacity="0.45" stroke-width="1.1" fill="none"/>`;
  }
  // scrubby top
  s += `<path d="M30,44 L38,40 L46,30 L58,28 L66,20 L78,22 L90,14 L100,20 L112,26 L122,34 L110,36 L92,30 L80,34 L64,32 L50,40 Z" fill="${PAL.sage}"/>`;
  s += `<path d="${blob(60, 34, 14, 4, r, 9, 0.3)}" fill="${PAL.sageDark}" opacity="0.7"/><path d="${blob(102, 34, 12, 3.5, r, 9, 0.3)}" fill="${PAL.sageDark}" opacity="0.7"/>`;
  s += `<path d="${facePath}" fill="none" stroke="${PAL.ink}" stroke-opacity="0.45" stroke-width="1.1" stroke-linejoin="round"/>`;
  // fallen rocks and surf
  s += `<path d="${blob(24, 86, 7, 4, r, 8, 0.3)}" fill="#A39070"/><path d="${blob(140, 88, 6, 3.5, r, 8, 0.3)}" fill="#A39070"/>`;
  s += `<path d="M6,88 q14,-5 28,0 t30,0 t32,0 t32,0 t28,0" stroke="${PAL.ivory}" stroke-width="2.2" fill="none" opacity="0.95"/>`;
  return frame(W, H, s, 221, [80, 84]);
}

export const shipEast = () => frame(110, 90, ship(55, 66, 2.4, 1), 231);
export const shipWest = () => frame(110, 90, ship(55, 66, 2.4, -1), 233);

export function cloud(seed = 241) {
  const W = 260, H = 120, r = rng(seed);
  let s = '';
  const puffs = 7;
  for (let i = 0; i < puffs; i++) {
    const x = 50 + i * 26 + (r() - 0.5) * 14, y = 70 - Math.sin((i / (puffs - 1)) * Math.PI) * 26 + (r() - 0.5) * 8;
    s += `<path d="${blob(x, y, 30 + r() * 12, 22 + r() * 8, r, 12, 0.12)}" fill="#FBF7EC" opacity="0.92"/>`;
  }
  s += `<path d="${blob(130, 84, 100, 14, r, 12, 0.08)}" fill="#D9DCD6" opacity="0.6"/>`;
  return { w: W, h: H, anchor: [W / 2, H * 0.6], svg: svgDoc(W, H, `<g filter="url(#cloudf)" opacity="0.95">${s}</g>`, seed) };
}

export const ASSETS = {
  // cities
  'city-jerusalem': jerusalem, 'city-rome': rome, 'city-ephesus': ephesus, 'city-corinth': corinth,
  'city-philippi': philippi, 'city-antioch': antioch, 'city-malta': malta,
  'town': town, 'town-east': townEast, 'port': port,
  // environment
  'mountain-high': mountainHigh, 'mountain': mountainMid, 'mountain-warm': mountainWarm,
  'hills': hills, 'hills-dry': hillsDry, 'olive-grove': oliveGrove, 'forest': forest, 'cedars': cedars,
  'palms': palms, 'dunes': dunes, 'mesa': mesa, 'fields': fields, 'cliff': cliff,
  'ship-east': shipEast, 'ship-west': shipWest, 'cloud-1': () => cloud(241), 'cloud-2': () => cloud(257),
};
