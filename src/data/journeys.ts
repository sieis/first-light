// Paul's journeys as recorded in Acts. Each step arrives at a place by land
// or sea. Sea legs are routed around real coastlines at build time
// (scripts/build-routes.ts); `via` points shape a leg where Acts names a
// passage (e.g. "under the lee of Cyprus") or where Roman roads ran.
// The exact paths between named stops are reconstructions.

export type Mode = 'land' | 'sea';
export interface Step {
  place: string;
  mode?: Mode; // how this step is reached from the previous one
  via?: [number, number][];
  ref?: string;
  text?: string;
}
export interface Journey {
  id: string;
  title: string;
  dates: string;
  ref: string;
  color: string;
  intro: string;
  steps: Step[];
}

// Roman road waypoints reused by several legs
const CILICIA: [number, number][] = [[36.2, 36.49], [36.17, 36.85], [35.58, 36.95]]; // Syrian Gates, Issus, Mopsuestia
const CILICIAN_GATES: [number, number][] = [[34.895, 36.917], [34.78, 37.28]]; // Tarsus, the pass through the Taurus
const PHRYGIA: [number, number][] = [[32.49, 37.87], [31.19, 38.31], [30.4, 38.75]];
const EGNATIA_W: [number, number][] = [[23.846, 40.821], [23.47, 40.64]]; // Amphipolis, Apollonia
const THESSALY: [number, number][] = [[22.42, 39.64], [22.43, 38.9], [23.32, 38.32], [23.35, 38.0]]; // Larissa, Lamia, Thebes, Megara

export const JOURNEYS: Journey[] = [
  {
    id: 'first', title: 'First Journey', dates: 'c. AD 46–48', ref: 'Acts 13–14', color: '#B67C5C',
    intro: 'Set apart by the church at Antioch, Barnabas and Saul sailed to Cyprus and then crossed into the highlands of Asia Minor.',
    steps: [
      { place: 'antioch', text: 'The Holy Spirit says, “Set apart for me Barnabas and Saul.”', ref: 'Acts 13:1-3' },
      { place: 'seleucia', mode: 'land', text: 'They go down to the port and sail for Cyprus.', ref: 'Acts 13:4' },
      { place: 'salamis', mode: 'sea', text: 'They proclaim the word in the synagogues, with John Mark as helper.', ref: 'Acts 13:5' },
      { place: 'paphos', mode: 'land', via: [[33.63, 34.92], [33.14, 34.71], [32.88, 34.66]], text: 'Crossing the island, they meet the proconsul Sergius Paulus, who believes.', ref: 'Acts 13:6-12' },
      { place: 'perga', mode: 'sea', via: [[30.93, 36.85]], text: 'John Mark leaves them and returns to Jerusalem.', ref: 'Acts 13:13' },
      { place: 'pisidian-antioch', mode: 'land', via: [[30.85, 37.4], [31.0, 37.9]], text: 'Paul preaches in the synagogue; the word spreads through the whole region.', ref: 'Acts 13:14-49' },
      { place: 'iconium', mode: 'land', text: 'Many believe, but a plot to stone them forces them to flee.', ref: 'Acts 13:51-14:6' },
      { place: 'lystra', mode: 'land', text: 'A man lame from birth walks. The crowd calls them gods, then stones Paul.', ref: 'Acts 14:8-20' },
      { place: 'derbe', mode: 'land', text: 'They make many disciples.', ref: 'Acts 14:20-21' },
      { place: 'lystra', mode: 'land', text: 'Returning, they strengthen the disciples.', ref: 'Acts 14:21-22' },
      { place: 'iconium', mode: 'land', ref: 'Acts 14:21' },
      { place: 'pisidian-antioch', mode: 'land', text: 'They appoint elders in every church.', ref: 'Acts 14:21-23' },
      { place: 'perga', mode: 'land', via: [[31.0, 37.9], [30.85, 37.4]], text: 'They speak the word in Perga.', ref: 'Acts 14:24-25' },
      { place: 'attalia', mode: 'land', ref: 'Acts 14:25' },
      { place: 'antioch', mode: 'sea', via: [[35.85, 36.1]], text: 'They report all that God had done, and how he opened a door of faith to the Gentiles.', ref: 'Acts 14:26-28' },
    ],
  },
  {
    id: 'second', title: 'Second Journey', dates: 'c. AD 49–52', ref: 'Acts 15:36–18:22', color: '#465E48',
    intro: 'Paul and Silas revisit the churches, are called across the sea to Macedonia, and carry the gospel into Greece.',
    steps: [
      { place: 'antioch', text: 'Paul chooses Silas and sets out, strengthening the churches of Syria and Cilicia.', ref: 'Acts 15:36-41' },
      { place: 'derbe', mode: 'land', via: [...CILICIA, ...CILICIAN_GATES], ref: 'Acts 16:1' },
      { place: 'lystra', mode: 'land', text: 'Timothy, well spoken of by the believers, joins them.', ref: 'Acts 16:1-3' },
      { place: 'iconium', mode: 'land', text: 'They deliver the decisions of the Jerusalem council, and the churches grow daily.', ref: 'Acts 16:2-5' },
      { place: 'troas', mode: 'land', via: [[31.19, 38.31], [30.4, 38.9], [28.9, 39.5], [27.5, 39.65]], text: 'Through Phrygia, Galatia and Mysia. At night Paul sees a man of Macedonia: “Come over and help us.”', ref: 'Acts 16:6-10' },
      { place: 'samothrace', mode: 'sea', ref: 'Acts 16:11' },
      { place: 'neapolis', mode: 'sea', ref: 'Acts 16:11' },
      { place: 'philippi', mode: 'land', text: 'Lydia is baptized. Paul and Silas, beaten and jailed, sing hymns at midnight; the jailer believes.', ref: 'Acts 16:12-40' },
      { place: 'amphipolis', mode: 'land', ref: 'Acts 17:1' },
      { place: 'apollonia', mode: 'land', ref: 'Acts 17:1' },
      { place: 'thessalonica', mode: 'land', text: 'Three Sabbaths of reasoning from the Scriptures; then a riot.', ref: 'Acts 17:1-9' },
      { place: 'berea', mode: 'land', text: 'The Bereans receive the word eagerly and examine the Scriptures daily.', ref: 'Acts 17:10-12' },
      { place: 'athens', mode: 'sea', via: [[22.6, 40.4]], text: 'Sent away to the sea. In Athens Paul speaks at the Areopagus.', ref: 'Acts 17:14-34' },
      { place: 'corinth', mode: 'land', via: [[23.54, 38.04], [23.35, 38.0]], text: 'Paul stays eighteen months, making tents with Aquila and Priscilla.', ref: 'Acts 18:1-17' },
      { place: 'cenchreae', mode: 'land', ref: 'Acts 18:18' },
      { place: 'ephesus', mode: 'sea', text: 'He reasons in the synagogue and promises to return.', ref: 'Acts 18:19-21' },
      { place: 'caesarea', mode: 'sea', ref: 'Acts 18:22' },
      { place: 'jerusalem', mode: 'land', via: [[34.95, 32.1], [34.89, 31.95], [35.1, 31.87]], text: 'He goes up and greets the church.', ref: 'Acts 18:22' },
      { place: 'antioch', mode: 'land', via: [[34.95, 32.1], [35.07, 32.92], [35.2, 33.27], [35.37, 33.56], [35.5, 33.89], [35.65, 34.12], [35.84, 34.44], [35.9, 34.9], [35.78, 35.52]], text: 'He goes down to Antioch.', ref: 'Acts 18:22' },
    ],
  },
  {
    id: 'third', title: 'Third Journey', dates: 'c. AD 53–57', ref: 'Acts 18:23–21:17', color: '#C2A46B',
    intro: 'A long ministry at Ephesus, a return through Macedonia and Greece, and a resolute voyage toward Jerusalem.',
    steps: [
      { place: 'antioch', text: 'Paul sets out again, strengthening the disciples of Galatia and Phrygia.', ref: 'Acts 18:23' },
      { place: 'ephesus', mode: 'land', via: [...CILICIA, ...CILICIAN_GATES, ...PHRYGIA, [29.1, 38.3], [28.3, 38.0]], text: 'More than two years of teaching. The silversmiths of Artemis fill the theater in uproar.', ref: 'Acts 19:1-41' },
      { place: 'troas', mode: 'land', via: [[27.14, 38.42], [27.18, 39.12]], ref: '2 Corinthians 2:12-13' },
      { place: 'neapolis', mode: 'sea', ref: 'Acts 20:1' },
      { place: 'philippi', mode: 'land', text: 'He travels through Macedonia, encouraging the believers.', ref: 'Acts 20:1-2' },
      { place: 'thessalonica', mode: 'land', via: EGNATIA_W, ref: 'Acts 20:2' },
      { place: 'corinth', mode: 'land', via: [[22.55, 40.3], ...THESSALY], text: 'Three months in Greece, most likely at Corinth, where he writes to the Romans.', ref: 'Acts 20:2-3' },
      { place: 'philippi', mode: 'land', via: [...THESSALY].reverse().concat([[22.94, 40.64], [23.47, 40.64], [23.846, 40.821]]), text: 'A plot changes his plans; he returns through Macedonia.', ref: 'Acts 20:3-6' },
      { place: 'neapolis', mode: 'land', ref: 'Acts 20:6' },
      { place: 'troas', mode: 'sea', text: 'Eutychus falls from a third-story window during Paul’s long talk and is restored alive.', ref: 'Acts 20:6-12' },
      { place: 'assos', mode: 'land', text: 'Paul goes on foot while the others sail.', ref: 'Acts 20:13-14' },
      { place: 'mitylene', mode: 'sea', ref: 'Acts 20:14' },
      { place: 'chios', mode: 'sea', ref: 'Acts 20:15' },
      { place: 'samos', mode: 'sea', ref: 'Acts 20:15' },
      { place: 'miletus', mode: 'sea', text: 'Farewell to the Ephesian elders: “It is more blessed to give than to receive.”', ref: 'Acts 20:15-38' },
      { place: 'cos', mode: 'sea', ref: 'Acts 21:1' },
      { place: 'rhodes', mode: 'sea', ref: 'Acts 21:1' },
      { place: 'patara', mode: 'sea', ref: 'Acts 21:1-2' },
      { place: 'tyre', mode: 'sea', via: [[32.2, 34.3], [33.6, 34.2]], text: 'Sighting Cyprus and leaving it on the left, they land at Tyre. The disciples kneel with Paul on the beach.', ref: 'Acts 21:3-6' },
      { place: 'ptolemais', mode: 'sea', ref: 'Acts 21:7' },
      { place: 'caesarea', mode: 'sea', text: 'At Philip’s house, the prophet Agabus binds his own hands with Paul’s belt.', ref: 'Acts 21:8-14' },
      { place: 'jerusalem', mode: 'land', via: [[34.95, 32.1], [34.89, 31.95], [35.1, 31.87]], text: 'The brothers receive them gladly.', ref: 'Acts 21:15-17' },
    ],
  },
  {
    id: 'rome', title: 'Voyage to Rome', dates: 'c. AD 59–60', ref: 'Acts 27–28', color: '#799FAE',
    intro: 'Having appealed to Caesar, Paul sails as a prisoner under the centurion Julius. Storm and shipwreck lie between him and Rome.',
    steps: [
      { place: 'caesarea', text: 'Paul and other prisoners are handed to Julius, a centurion of the Augustan Cohort.', ref: 'Acts 27:1-2' },
      { place: 'sidon', mode: 'sea', ref: 'Acts 27:3' },
      { place: 'myra', mode: 'sea', via: [[34.75, 35.85], [33.6, 36.1], [31.6, 36.4]], text: 'Sailing under the lee of Cyprus, then across the sea off Cilicia and Pamphylia. Here they board an Alexandrian ship bound for Italy.', ref: 'Acts 27:4-6' },
      { place: 'cnidus', mode: 'sea', text: 'Slow sailing for many days against the wind.', ref: 'Acts 27:7' },
      { place: 'fair-havens', mode: 'sea', via: [[26.45, 35.3], [25.8, 34.9]], text: 'Under the lee of Crete, off Salmone. Paul warns that the voyage will bring loss.', ref: 'Acts 27:7-12' },
      { place: 'malta', mode: 'sea', via: [[24.3, 35.0], [24.1, 34.76], [20.0, 35.0], [14.45, 35.98]], text: 'The northeaster strikes. Driven past Cauda, they drift fourteen days before running aground. All 276 reach land safely.', ref: 'Acts 27:13-28:10' },
      { place: 'syracuse', mode: 'sea', text: 'After three months they sail on a ship that had wintered at the island.', ref: 'Acts 28:11-12' },
      { place: 'rhegium', mode: 'sea', ref: 'Acts 28:13' },
      { place: 'puteoli', mode: 'sea', text: 'Believers here invite them to stay seven days.', ref: 'Acts 28:13-14' },
      { place: 'forum-appii', mode: 'land', via: [[14.25, 41.08], [13.83, 41.16], [13.25, 41.29]], text: 'Believers from Rome come down the Appian Way to meet him.', ref: 'Acts 28:15' },
      { place: 'three-taverns', mode: 'land', ref: 'Acts 28:15' },
      { place: 'rome', mode: 'land', via: [[12.67, 41.72]], text: 'Paul lives two years in his own rented house, welcoming all who come to him.', ref: 'Acts 28:16-31' },
    ],
  },
];
