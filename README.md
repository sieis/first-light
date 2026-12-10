# First Light

An illustrated historical map of the first-century Mediterranean that follows Paul's journeys as recorded in Acts. The geography is real; the painting on top of it is original.

![](docs/preview.png)

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/ (set BASE=/sub/path/ for a sub-path host)
```

No API keys are needed.

## How it is built

| Layer | Source |
| --- | --- |
| Coastlines, islands, lakes, rivers | [Natural Earth](https://www.naturalearthdata.com/) 1:10m (public domain), clipped to the region. Modern reservoirs and canals are removed. |
| Relief (color and hillshade) | [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) elevation tiles on AWS Open Data, rendered by MapLibre `color-relief` and `hillshade`. The sea is painted over the relief so sea-floor bathymetry stays hidden. |
| Orontes river, Roman roads | Hand-entered in `src/data/features.ts` from the modern course and known Roman stations (simplified). |
| Places | `src/data/places.ts`: coordinates of the ancient sites, with `approx` where the location is uncertain (Derbe, Lystra, Apollonia, Forum of Appius, Three Taverns). |
| Journeys | `src/data/journeys.ts`: every stop and its order follow Acts, with references. |
| Illustrations | Original hand-authored SVG in `scripts/art/`, rasterised to transparent WebP in `public/assets/illustrations/`. |

MapLibre renders the real geography; the watercolor look comes from procedural, seamlessly tiling washes (`src/map/textures.ts`), a paper-grain overlay and the palette below.

`#F2EAD6` ivory · `#8C9B79` sage · `#465E48` forest · `#799FAE` Mediterranean blue · `#92918B` mountain gray · `#B67C5C` terracotta · `#C2A46B` antique gold · `#292D2B` charcoal

### Data pipeline

The generated data is committed, so these only need re-running when inputs change:

```sh
npm run data:geo        # download + clip Natural Earth → public/data, data/geo
npm run data:routes     # route the journeys → public/data/journeys.json
npm run data:placement  # place landscape illustrations → public/data/assets.json
npm run art             # SVG → WebP asset library (needs Playwright's Chromium)
```

- **Sea routes** are found with A* over a land/sea raster of the Natural Earth coastline, weighted to stay offshore, then smoothed and re-checked so no line crosses land. `via` points shape legs where Acts names a passage ("under the lee of Cyprus", "off Salmone", Cauda).
- **Landscape placement** reads elevation and local relief from the DEM, Natural Earth desert/delta polygons, distance to the coast and latitude. High relief gets mountains (snow above ~1,900 m), Mount Lebanon gets cedars, the Nile and Jordan get palms, coastal hill country gets olive groves, and flat plateaus stay mostly open. Each point has a density tier that appears with zoom.
- **Illustrations** are drawn in a consistent implied isometric perspective on a north-up map. The map never rotates or tilts, so the art stays coherent while the geography stays true.

## Historical accuracy

- Cities show buildings standing in the mid first century: Herod's Temple and the Antonia fortress in Jerusalem; the Capitoline temple, Circus Maximus and Aqua Claudia (AD 52) in Rome, with no Colosseum (AD 80); the theater and Artemision at Ephesus, with no Library of Celsus (2nd century).
- Province and sea names follow Roman usage around AD 50 (Iudaea, Asia, Achaia, Nabataea, Mare Internum, called "the Great Sea" in the Hebrew Bible).
- Paths between named stops and the journey dates are reconstructions; the map says so in its "About this map" note.
- No fictional creatures, buildings or events.

## Motion

Clouds drift on the westerlies, small merchant ships sail the grain and trade lanes, coastal swell moves slowly outward, city markers glow softly and each journey is drawn as it is read. All motion stops, and routes are shown complete, when the reader prefers reduced motion.
