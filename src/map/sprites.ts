// Loads the illustrated asset library into the map's sprite atlas.
import type { Map as MLMap } from 'maplibre-gl';

export interface SpriteInfo { w: number; h: number; anchor: [number, number] }
export type Manifest = Record<string, SpriteInfo>;
const base = import.meta.env.BASE_URL;
export const spriteUrl = (id: string) => `${base}assets/illustrations/${id}.webp`;

export async function loadManifest(): Promise<Manifest> {
  return (await fetch(`${base}assets/illustrations/manifest.json`)).json();
}

export async function addSprites(map: MLMap, manifest: Manifest, ids: string[]) {
  await Promise.all(ids.map(async (id) => {
    if (map.hasImage(id)) return;
    const img = await map.loadImage(spriteUrl(id));
    map.addImage(id, img.data, { pixelRatio: 2 });
  }));
}

/** icon-offset expression that puts each sprite's anchor pixel on its point (icon-anchor: bottom). */
export function anchorOffsetExpr(manifest: Manifest, ids: string[]): any {
  const expr: any[] = ['match', ['get', 'kind']];
  for (const id of ids) {
    const m = manifest[id];
    if (!m) continue;
    expr.push(id, ['literal', [(m.w / 2 - m.anchor[0]) / 2, (m.h - m.anchor[1]) / 2]]);
  }
  expr.push(['literal', [0, 0]]);
  return expr;
}
