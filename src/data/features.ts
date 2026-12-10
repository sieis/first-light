// Hand-entered geographic features that Natural Earth lacks at this scale.
// Coordinates traced from the modern courses and known Roman stations; the
// lines are simplified and meant for display at regional zoom levels.

type LL = [number, number];

/** The Orontes, from its springs near Hermel to the sea below Antioch. */
export const ORONTES: LL[] = [
  [36.4, 34.37], [36.52, 34.53], [36.58, 34.67], [36.7, 34.74], [36.72, 34.92], [36.75, 35.13], [36.58, 35.27],
  [36.4, 35.42], [36.36, 35.62], [36.32, 35.82], [36.39, 35.99], [36.42, 36.12], [36.38, 36.24], [36.25, 36.23],
  [36.16, 36.2], [36.05, 36.13], [35.96, 36.05],
];

export interface Road { name: string; coords: LL[] }
/** Major Roman roads relevant to the journeys (simplified). */
export const ROADS: Road[] = [
  {
    name: 'Via Egnatia',
    coords: [[19.45, 41.31], [20.0, 41.15], [20.8, 41.11], [21.33, 41.01], [22.05, 40.8], [22.52, 40.76], [22.9444, 40.64], [23.47, 40.64], [23.846, 40.821], [24.2864, 41.0131], [24.412, 40.937]],
  },
  {
    name: 'Via Appia',
    coords: [[12.4853, 41.8925], [12.67, 41.72], [12.83, 41.6], [13.05, 41.43], [13.25, 41.29], [13.83, 41.16], [14.25, 41.08], [14.78, 41.13], [15.81, 40.96], [17.24, 40.47], [17.94, 40.64]],
  },
  {
    name: 'Via Sebaste',
    coords: [[30.704, 36.8848], [30.85, 37.4], [31.0, 37.9], [31.189, 38.306], [32.4932, 37.8746], [32.383, 37.577]],
  },
  {
    name: 'Coastal road of Syria and Phoenicia',
    coords: [[36.1606, 36.2021], [35.78, 35.52], [35.9, 34.9], [35.84, 34.44], [35.65, 34.12], [35.5, 33.89], [35.369, 33.563], [35.196, 33.271], [35.069, 32.923], [34.892, 32.5], [34.95, 32.1], [34.89, 31.95], [35.1, 31.87], [35.2354, 31.778]],
  },
];

export interface MapLabel { text: string; sub?: string; coord: LL; kind: 'sea' | 'region'; minZoom?: number; maxZoom?: number; size?: number }
/** Region and sea names as they stood under Rome in the mid first century. */
export const LABELS: MapLabel[] = [
  { text: 'The Great Sea', sub: 'Mare Internum', coord: [18.5, 34.2], kind: 'sea', size: 1.5, maxZoom: 6.5 },
  { text: 'Mare Aegaeum', coord: [25.1, 38.9], kind: 'sea', minZoom: 4.6 },
  { text: 'Mare Ionium', coord: [18.6, 37.6], kind: 'sea', minZoom: 4.6 },
  { text: 'Mare Hadriaticum', coord: [15.6, 42.9], kind: 'sea', minZoom: 4.6 },
  { text: 'Pontus Euxinus', coord: [34.5, 43.2], kind: 'sea', minZoom: 4.2 },
  { text: 'Mare Tyrrhenum', coord: [11.6, 39.8], kind: 'sea', minZoom: 4.6 },
  { text: 'Italia', coord: [14.6, 41.9], kind: 'region' },
  { text: 'Sicilia', coord: [14.1, 37.55], kind: 'region', minZoom: 5 },
  { text: 'Macedonia', coord: [22.4, 41.15], kind: 'region' },
  { text: 'Achaia', coord: [22.2, 37.55], kind: 'region' },
  { text: 'Asia', coord: [28.6, 38.8], kind: 'region' },
  { text: 'Galatia', coord: [32.6, 39.3], kind: 'region' },
  { text: 'Lycia', coord: [29.6, 36.62], kind: 'region', minZoom: 5 },
  { text: 'Pamphylia', coord: [31.3, 37.1], kind: 'region', minZoom: 5 },
  { text: 'Cilicia', coord: [34.6, 37.25], kind: 'region', minZoom: 5 },
  { text: 'Syria', coord: [37.6, 35.0], kind: 'region' },
  { text: 'Iudaea', coord: [34.95, 31.4], kind: 'region', minZoom: 5 },
  { text: 'Aegyptus', coord: [30.6, 28.6], kind: 'region' },
  { text: 'Creta', coord: [24.9, 35.45], kind: 'region', minZoom: 5 },
  { text: 'Cyprus', coord: [33.1, 35.05], kind: 'region', minZoom: 5 },
  { text: 'Thracia', coord: [25.6, 41.8], kind: 'region', minZoom: 5 },
  { text: 'Cyrenaica', coord: [21.9, 31.9], kind: 'region' },
  { text: 'Africa', coord: [9.6, 34.2], kind: 'region' },
  { text: 'Nabataea', coord: [36.4, 30.3], kind: 'region' },
];
