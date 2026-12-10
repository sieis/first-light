// Places on the map. Coordinates are WGS84 [longitude, latitude] of the
// ancient site (archaeological remains or best scholarly identification).
// `approx: true` marks sites whose exact location is uncertain.

export type PlaceKind = 'city' | 'town' | 'port';

export interface Place {
  id: string;
  name: string;
  modern?: string;
  coord: [number, number];
  kind: PlaceKind;
  /** sprite id for major illustrated cities */
  sprite?: string;
  /** settlements east of the Aegean use flat-roofed houses */
  east?: boolean;
  approx?: boolean;
  summary?: string;
  refs?: string[];
}

export const PLACES: Place[] = [
  {
    id: 'jerusalem', name: 'Jerusalem', modern: 'Jerusalem', coord: [35.2354, 31.778], kind: 'city', sprite: 'city-jerusalem', east: true,
    summary: 'The city of the Temple, rebuilt on a grand scale by Herod the Great. Paul met the apostles here, attended the council over Gentile believers, and was arrested in the Temple courts on his final visit.',
    refs: ['Acts 9:26-28', 'Acts 15:1-29', 'Acts 21:17-23:30'],
  },
  {
    id: 'rome', name: 'Rome', modern: 'Rome', coord: [12.4853, 41.8925], kind: 'city', sprite: 'city-rome',
    summary: 'Capital of the empire. Paul arrived under guard about AD 60 and lived two years in rented quarters, receiving visitors and teaching openly.',
    refs: ['Acts 28:14-31', 'Romans 1:7-15'],
  },
  {
    id: 'ephesus', name: 'Ephesus', modern: 'near Selçuk', coord: [27.3419, 37.9411], kind: 'city', sprite: 'city-ephesus',
    summary: 'A great harbor city of Asia and home of the Temple of Artemis. Paul taught here more than two years; the silversmiths’ riot filled the theater. The harbor has since silted up, leaving the ruins several kilometres inland.',
    refs: ['Acts 18:19-21', 'Acts 19:1-41', 'Acts 20:17-38'],
  },
  {
    id: 'corinth', name: 'Corinth', modern: 'Ancient Corinth', coord: [22.8786, 37.9055], kind: 'city', sprite: 'city-corinth',
    summary: 'A Roman colony on the isthmus below the rock of Acrocorinth, with ports on two seas. Paul stayed eighteen months, working with Aquila and Priscilla, and stood before the proconsul Gallio.',
    refs: ['Acts 18:1-18', '1 Corinthians 1:2', '2 Corinthians 1:1'],
  },
  {
    id: 'philippi', name: 'Philippi', modern: 'near Krinides', coord: [24.2864, 41.0131], kind: 'city', sprite: 'city-philippi',
    summary: 'A Roman colony on the Via Egnatia. Lydia was baptized by the river outside the gate; Paul and Silas were beaten and jailed, and the jailer and his household believed.',
    refs: ['Acts 16:12-40', 'Philippians 1:1'],
  },
  {
    id: 'antioch', name: 'Antioch', modern: 'Antakya', coord: [36.1606, 36.2021], kind: 'city', sprite: 'city-antioch', east: true,
    summary: 'Capital of Syria on the Orontes River, one of the largest cities of the empire. Disciples were first called Christians here, and each of Paul’s three missionary journeys began here.',
    refs: ['Acts 11:19-26', 'Acts 13:1-3', 'Acts 14:26-28', 'Acts 18:22-23'],
  },
  {
    id: 'malta', name: 'Malta (Melite)', modern: 'Mdina, Malta', coord: [14.4031, 35.8858], kind: 'city', sprite: 'city-malta',
    summary: 'After two weeks adrift in a storm, the ship ran aground and all 276 aboard reached shore. The islanders showed unusual kindness; Paul healed the father of Publius, the chief official, and the party wintered three months.',
    refs: ['Acts 27:27-44', 'Acts 28:1-11'],
  },
  // ---- other stops
  { id: 'seleucia', name: 'Seleucia', modern: 'Çevlik', coord: [35.922, 36.123], kind: 'port', east: true, summary: 'Antioch’s seaport, where Barnabas and Saul embarked for Cyprus.', refs: ['Acts 13:4'] },
  { id: 'salamis', name: 'Salamis', modern: 'near Famagusta', coord: [33.9008, 35.1846], kind: 'port', summary: 'Port on the east coast of Cyprus; they preached in the synagogues.', refs: ['Acts 13:5'] },
  { id: 'paphos', name: 'Paphos', modern: 'Kato Paphos', coord: [32.4067, 34.7562], kind: 'port', summary: 'Seat of the governor of Cyprus. The proconsul Sergius Paulus believed.', refs: ['Acts 13:6-12'] },
  { id: 'perga', name: 'Perga', modern: 'near Aksu', coord: [30.8539, 36.9614], kind: 'town', summary: 'City of Pamphylia. John Mark left the company here and returned to Jerusalem.', refs: ['Acts 13:13', 'Acts 14:25'] },
  { id: 'pisidian-antioch', name: 'Antioch in Pisidia', modern: 'near Yalvaç', coord: [31.189, 38.306], kind: 'town', summary: 'A Roman colony. Paul’s synagogue sermon here is his first recorded at length in Acts.', refs: ['Acts 13:14-50'] },
  { id: 'iconium', name: 'Iconium', modern: 'Konya', coord: [32.4932, 37.8746], kind: 'town', summary: 'A great number believed, but a plot to stone them forced them to flee.', refs: ['Acts 13:51-14:5'] },
  { id: 'lystra', name: 'Lystra', modern: 'near Hatunsaray', coord: [32.383, 37.577], kind: 'town', approx: true, summary: 'A lame man was healed; the crowd first hailed Paul and Barnabas as gods, then stoned Paul. On a later visit Timothy joined Paul from this area.', refs: ['Acts 14:6-20', 'Acts 16:1-2'] },
  { id: 'derbe', name: 'Derbe', modern: 'near Karaman', coord: [33.39, 37.35], kind: 'town', approx: true, summary: 'They preached and made many disciples before retracing their steps.', refs: ['Acts 14:20-21'] },
  { id: 'attalia', name: 'Attalia', modern: 'Antalya', coord: [30.704, 36.8848], kind: 'port', summary: 'Port from which they sailed back to Antioch.', refs: ['Acts 14:25-26'] },
  { id: 'troas', name: 'Troas', modern: 'Alexandria Troas', coord: [26.158, 39.752], kind: 'port', summary: 'Paul saw a vision of a man of Macedonia pleading for help. Later, Eutychus fell from a window during Paul’s long talk and was restored.', refs: ['Acts 16:8-11', 'Acts 20:6-12'] },
  { id: 'samothrace', name: 'Samothrace', coord: [25.53, 40.5], kind: 'port', summary: 'Island where the ship anchored on the run to Macedonia.', refs: ['Acts 16:11'] },
  { id: 'neapolis', name: 'Neapolis', modern: 'Kavala', coord: [24.412, 40.937], kind: 'port', summary: 'Port of Philippi, Paul’s first landing in Europe.', refs: ['Acts 16:11'] },
  { id: 'amphipolis', name: 'Amphipolis', coord: [23.846, 40.821], kind: 'town', summary: 'Passed through on the Via Egnatia.', refs: ['Acts 17:1'] },
  { id: 'apollonia', name: 'Apollonia', coord: [23.47, 40.64], kind: 'town', approx: true, summary: 'Passed through on the Via Egnatia.', refs: ['Acts 17:1'] },
  { id: 'thessalonica', name: 'Thessalonica', modern: 'Thessaloniki', coord: [22.9444, 40.64], kind: 'port', summary: 'Paul reasoned in the synagogue three Sabbaths; a mob attacked Jason’s house.', refs: ['Acts 17:1-9', '1 Thessalonians 1:1'] },
  { id: 'berea', name: 'Berea', modern: 'Veria', coord: [22.202, 40.524], kind: 'town', summary: 'The Bereans examined the Scriptures daily to see if these things were so.', refs: ['Acts 17:10-14'] },
  { id: 'athens', name: 'Athens', coord: [23.7257, 37.9715], kind: 'town', summary: 'Paul spoke at the Areopagus about an altar “to an unknown god.”', refs: ['Acts 17:15-34'] },
  { id: 'cenchreae', name: 'Cenchreae', coord: [22.993, 37.884], kind: 'port', summary: 'Corinth’s eastern port, home of Phoebe.', refs: ['Acts 18:18', 'Romans 16:1'] },
  { id: 'caesarea', name: 'Caesarea', coord: [34.892, 32.5], kind: 'port', east: true, summary: 'Herod’s harbor city and seat of the Roman governors. Paul was held here two years before appealing to Caesar.', refs: ['Acts 18:22', 'Acts 21:8-14', 'Acts 23:23-26:32'] },
  { id: 'assos', name: 'Assos', coord: [26.337, 39.487], kind: 'port', summary: 'Paul walked here from Troas and rejoined the ship.', refs: ['Acts 20:13-14'] },
  { id: 'mitylene', name: 'Mitylene', coord: [26.555, 39.104], kind: 'port', summary: 'Chief city of Lesbos.', refs: ['Acts 20:14'] },
  { id: 'chios', name: 'Chios', coord: [26.136, 38.37], kind: 'port', summary: 'Sailed past, opposite the island.', refs: ['Acts 20:15'] },
  { id: 'samos', name: 'Samos', coord: [26.944, 37.691], kind: 'port', summary: 'The ship touched at Samos.', refs: ['Acts 20:15'] },
  { id: 'miletus', name: 'Miletus', coord: [27.278, 37.53], kind: 'port', summary: 'Paul’s farewell to the Ephesian elders, who wept knowing they would not see his face again.', refs: ['Acts 20:15-38'] },
  { id: 'cos', name: 'Cos', coord: [27.288, 36.893], kind: 'port', refs: ['Acts 21:1'] },
  { id: 'rhodes', name: 'Rhodes', coord: [28.227, 36.451], kind: 'port', refs: ['Acts 21:1'] },
  { id: 'patara', name: 'Patara', coord: [29.315, 36.26], kind: 'port', summary: 'They found a ship crossing to Phoenicia.', refs: ['Acts 21:1-2'] },
  { id: 'tyre', name: 'Tyre', coord: [35.196, 33.271], kind: 'port', east: true, summary: 'The ship unloaded cargo; disciples knelt with Paul on the beach to pray.', refs: ['Acts 21:3-6'] },
  { id: 'ptolemais', name: 'Ptolemais', modern: 'Acre', coord: [35.069, 32.923], kind: 'port', east: true, refs: ['Acts 21:7'] },
  { id: 'sidon', name: 'Sidon', modern: 'Saida', coord: [35.369, 33.563], kind: 'port', east: true, summary: 'Julius the centurion let Paul visit friends.', refs: ['Acts 27:3'] },
  { id: 'myra', name: 'Myra', modern: 'Demre', coord: [29.985, 36.259], kind: 'port', summary: 'The centurion moved his prisoners to an Alexandrian grain ship bound for Italy.', refs: ['Acts 27:5-6'] },
  { id: 'cnidus', name: 'Cnidus', coord: [27.374, 36.686], kind: 'port', summary: 'Headwinds made progress slow.', refs: ['Acts 27:7'] },
  { id: 'fair-havens', name: 'Fair Havens', modern: 'Kaloi Limenes', coord: [24.806, 34.933], kind: 'port', summary: 'Paul warned against sailing on; the centurion followed the pilot and owner instead.', refs: ['Acts 27:8-12'] },
  { id: 'syracuse', name: 'Syracuse', coord: [15.293, 37.06], kind: 'port', summary: 'They stayed three days.', refs: ['Acts 28:12'] },
  { id: 'rhegium', name: 'Rhegium', modern: 'Reggio Calabria', coord: [15.647, 38.111], kind: 'port', refs: ['Acts 28:13'] },
  { id: 'puteoli', name: 'Puteoli', modern: 'Pozzuoli', coord: [14.122, 40.823], kind: 'port', summary: 'Grain port of Rome; believers hosted Paul seven days.', refs: ['Acts 28:13-14'] },
  { id: 'forum-appii', name: 'Forum of Appius', coord: [13.05, 41.43], kind: 'town', approx: true, summary: 'Believers from Rome came this far on the Appian Way to meet Paul.', refs: ['Acts 28:15'] },
  { id: 'three-taverns', name: 'Three Taverns', coord: [12.83, 41.6], kind: 'town', approx: true, summary: 'A second group met them; Paul thanked God and took courage.', refs: ['Acts 28:15'] },
];

export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p])) as Record<string, Place>;
