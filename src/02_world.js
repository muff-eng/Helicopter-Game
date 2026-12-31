// World layout, heightfield, roads, control maps. WH is half the width of the map in metres.
// Two nested grids of the same size: the middle (half width CW) every 8 m, and the whole map every 16 m
const WH = 24576, CW = 12288, CELL = 8, GN = CW * 2 / CELL + 1;
const SEA = 0;
// kind drives the site builder and which contracts a place produces
const LOCS = [
  { id: 'home', name: 'Ridgeway Field', kind: 'home', x: 0, z: 760, r: 215, fuel: 1, yaw: 0, desc: 'Your operating base: hangar, fuel and maintenance.' },
  { id: 'millbrook', name: 'Millbrook', kind: 'town', x: 1180, z: 2520, r: 330, yaw: .3, desc: 'Market town on the west bank of the Arrow River.' },
  { id: 'harlan', name: 'Harlan Works', kind: 'industrial', x: 3950, z: 900, r: 290, fuel: 1, yaw: .12, desc: 'Heavy fabrication plant and power station.' },
  { id: 'port', name: 'Port Calder', kind: 'port', x: 4980, z: 4180, r: 300, fuel: 1, yaw: .58, desc: 'Deep-water container terminal.' },
  { id: 'airport', name: 'Calder Regional', kind: 'airport', x: -2600, z: 3950, r: 260, rx: 820, rz: 250, fuel: 1, yaw: .22, desc: 'Regional airport with air freight apron.' },
  { id: 'depot', name: 'Crossroads Freight', kind: 'depot', x: 620, z: 5080, r: 200, yaw: .1, desc: 'Regional warehousing and distribution.' },
  { id: 'quarry', name: 'Greystone Quarry', kind: 'quarry', x: -5650, z: 5150, r: 215, yaw: .5, desc: 'Open-cut granite quarry.' },
  { id: 'logging', name: 'Timber Creek Camp', kind: 'logging', x: -4650, z: 2500, r: 135, yaw: -.4, desc: 'Logging camp deep in the western forest.' },
  { id: 'pineflats', name: 'Pine Flats Strip', kind: 'airstrip', x: -5450, z: 300, r: 170, rx: 420, rz: 150, fuel: 1, yaw: -.3, desc: 'Gravel bush strip with a fuel shed.' },
  { id: 'windfarm', name: 'Highmoor Wind Farm', kind: 'windfarm', x: -2750, z: 1500, r: 125, yaw: .8, desc: 'Turbines under construction on the moor.' },
  { id: 'bridge', name: 'Halden Crossing', kind: 'construction', x: -1950, z: -480, r: 160, yaw: .2, desc: 'Major river crossing under construction.' },
  { id: 'brannock', name: 'Fort Brannock', kind: 'fort', x: 4850, z: -1900, r: 340, fuel: 1, mil: 1, yaw: 0, desc: 'Brigade headquarters and military airhead.' },
  { id: 'kestrel', name: 'FOB Kestrel', kind: 'fob', x: 1700, z: -3350, r: 122, fuel: 1, mil: 1, yaw: .4, desc: 'Forward operating base in the foothills.' },
  { id: 'mercy', name: 'Camp Mercy', kind: 'hospital', x: 3350, z: -4750, r: 115, mil: 1, yaw: -.2, desc: 'Tented field hospital.' },
  { id: 'sabre', name: 'Outpost Sabre', kind: 'cop', x: -650, z: -5050, r: 85, mil: 1, hot: .55, yaw: .7, desc: 'Ridge-line outpost. Hostile activity reported.' },
  { id: 'vulture', name: 'Outpost Vulture', kind: 'cop', x: 5650, z: -5350, r: 85, mil: 1, hot: .75, yaw: -.5, desc: 'Newly established and regularly probed.' },
  { id: 'anvil', name: 'Supply Point Anvil', kind: 'cop', x: 6150, z: -3700, r: 80, mil: 1, hot: .4, yaw: .2, desc: 'Temporary supply point on the eastern track.' },
  { id: 'eagles', name: "Eagle's Rest", kind: 'village', x: -3450, z: -4550, r: 150, yaw: .5, desc: 'High alpine settlement, cut off most winters.' },
  { id: 'stillwater', name: 'Stillwater', kind: 'village', x: -6150, z: -1650, r: 140, yaw: 1.2, desc: 'Remote fishing settlement on the lake.' },
  { id: 'relay', name: 'Summit Relay', kind: 'relay', x: -2050, z: -6250, r: 42, peak: 1, yaw: 0, desc: 'Mountain-top radio station. Thin air.' },
  { id: 'whitefang', name: 'Whitefang Ledge', kind: 'wild', x: -5250, z: -5600, r: 30, yaw: 0, desc: 'Unprepared alpine landing zone.' },
  { id: 'carver', name: 'Carver Gulch', kind: 'wild', x: 900, z: -6350, r: 30, yaw: 0, desc: 'Tight clearing at the head of a gulch.' },
  { id: 'heron', name: 'Heron Marsh', kind: 'wild', x: 6250, z: 1900, r: 32, yaw: 0, desc: 'Survey clearing on the eastern flats.' },
  { id: 'echo', name: 'Echo Ridge', kind: 'wild', x: -6450, z: -3950, r: 30, yaw: 0, desc: 'Geological survey site.' },
  // ---- major airfields, one civil and one military on each side of the map ----
  { id: 'northgate', name: 'Northgate International', kind: 'intl', v: 0, x: -7700, z: -9500, r: 480, rx: 1420, rz: 470, fuel: 1, yaw: .1, desc: 'Mountain gateway for the ski country. Long runway in a high valley, busy with airliners all winter.' },
  { id: 'frostline', name: 'Frostline Air Base', kind: 'airbase', v: 0, x: -2100, z: -9900, r: 480, rx: 1420, rz: 470, fuel: 1, mil: 1, yaw: -.12, desc: 'Northern air defence base. Fighters on alert and hardened shelters, half an hour from the militia lines.' },
  { id: 'harrow', name: 'Harrow International', kind: 'intl', v: 1, x: 9900, z: -900, r: 480, rx: 1420, rz: 470, fuel: 1, yaw: 1.42, desc: 'The country\'s busiest airport, on the east coast.' },
  { id: 'stonewall', name: 'Stonewall Air Base', kind: 'airbase', v: 1, x: 9650, z: -4350, r: 480, rx: 1420, rz: 470, fuel: 1, mil: 1, yaw: .13, desc: 'Closest major base to hostile territory. Transports and gunships turn around here day and night.' },
  { id: 'marlow', name: 'Marlow International', kind: 'intl', v: 2, x: -4350, z: 9150, r: 480, rx: 1420, rz: 470, fuel: 1, yaw: .1, desc: 'Coastal airport and the main freight hub for the south.' },
  { id: 'garrick', name: 'Garrick Air Base', kind: 'airbase', v: 2, x: -9350, z: 10050, r: 480, rx: 1420, rz: 470, fuel: 1, mil: 1, yaw: -.2, desc: 'Training wing and heavy transport base in the southern farmland.' },
  { id: 'westmark', name: 'Westmark International', kind: 'intl', v: 3, x: -9800, z: 4700, r: 480, rx: 1420, rz: 470, fuel: 1, yaw: 1.3, desc: 'Western hub with long-haul flights and a large cargo terminal.' },
  { id: 'holloway', name: 'Holloway Air Base', kind: 'airbase', v: 3, x: -9900, z: -1700, r: 480, rx: 1420, rz: 470, fuel: 1, mil: 1, yaw: .3, desc: 'Bomber and tanker base on the western plateau.' },
  // ---- new settlements ----
  { id: 'ashford', name: 'Ashford', kind: 'town', x: -8500, z: 1700, r: 330, yaw: -.2, desc: 'Western market town between the two big airfields.' },
  { id: 'fairhaven', name: 'Fairhaven', kind: 'town', x: 7850, z: -1900, r: 330, yaw: .5, desc: 'East coast town that grew up around Harrow International.' },
  { id: 'norden', name: 'Norden', kind: 'village', x: -4850, z: -8350, r: 150, yaw: -.3, desc: 'Alpine village on the road to Northgate.' },
  { id: 'meadow', name: 'Meadowbrook Depot', kind: 'depot', x: -6950, z: 7250, r: 200, yaw: -.15, desc: 'Grain and freight depot serving the southern farms.' },
  { id: 'copper', name: 'Copper Hill Mine', kind: 'quarry', x: -9900, z: -6200, r: 215, yaw: .2, desc: 'High open-pit copper mine at the edge of the mountains.' },
  // ---- hostile outposts, all inside the red zone in the north-east ----
  { id: 'viper', name: 'Camp Viper', kind: 'foe', foe: 1, v: 0, x: 4300, z: -8250, r: 115, yaw: .5, desc: 'Militia staging camp nearest the front.' },
  { id: 'scorpion', name: 'Scorpion Fort', kind: 'foe', foe: 1, v: 1, x: 7500, z: -8150, r: 130, yaw: -.3, desc: 'Walled hill fort that controls the main track.' },
  { id: 'kiln', name: 'The Kiln', kind: 'foe', foe: 1, v: 2, x: 10550, z: -7600, r: 115, yaw: .9, desc: 'Fuel and ammunition dump in an old brickworks.' },
  { id: 'raven', name: 'Raven Post', kind: 'foe', foe: 1, v: 3, x: 3650, z: -10750, r: 105, yaw: .2, desc: 'Radar and air defence post on the western edge.' },
  { id: 'jackal', name: 'Jackal Strip', kind: 'foe', foe: 1, v: 4, x: 6250, z: -10450, r: 150, rx: 340, rz: 140, yaw: -.15, desc: 'Smugglers\' airstrip that brings in weapons.' },
  { id: 'cinder', name: 'Cinder Gap', kind: 'foe', foe: 1, v: 5, x: 8900, z: -9950, r: 110, yaw: 1.1, desc: 'Tunnel complex dug into the ridge.' },
  { id: 'wolf', name: 'Wolfhead Command', kind: 'foe', foe: 1, v: 6, x: 11050, z: -10500, r: 140, yaw: -.6, desc: 'Militia headquarters for the southern front.' },
  // ---- the outer country: high north ----
  { id: 'skarn', name: 'Skarn Valley Airport', kind: 'regional', v: 0, x: -10200, z: -17300, r: 400, rx: 1180, rz: 400, fuel: 1, yaw: .25, desc: 'The only long runway in the high north. Everything the valley needs comes in by air.' },
  { id: 'tinder', name: 'Tindervik', kind: 'village', x: -13900, z: -19300, r: 150, yaw: .4, desc: 'Mining and trapping village at the head of the valley.' },
  { id: 'glacier', name: 'Glacier Station', kind: 'relay', x: -4200, z: -20300, r: 42, peak: 1, yaw: 0, desc: 'Weather and radio station above the ice.' },
  { id: 'icefall', name: 'Icefall Strip', kind: 'airstrip', v: 1, x: -2700, z: -15600, r: 200, rx: 660, rz: 180, fuel: 1, yaw: -.35, desc: 'Long gravel strip under the glacier. Supply flights only.' },
  // ---- western lake country ----
  { id: 'sandoval', name: 'Sandoval', kind: 'town', x: -18300, z: 3600, r: 330, yaw: .15, desc: 'Largest town in the west, on the bank of the Tamar River.' },
  { id: 'redrock', name: 'Redrock Army Airfield', kind: 'regional', v: 1, x: -20600, z: -2900, r: 400, rx: 1180, rz: 400, fuel: 1, mil: 1, yaw: 1.2, desc: 'Transport and gunship field in the far west.' },
  { id: 'tamarack', name: 'Tamarack', kind: 'village', x: -14900, z: -2100, r: 150, yaw: -.5, desc: 'Fishing village on Tamarack Lake.' },
  { id: 'blackpine', name: 'Blackpine Camp', kind: 'logging', x: -15600, z: -6400, r: 135, yaw: .7, desc: 'Logging camp in the big timber.' },
  // ---- the dry south-west ----
  { id: 'mesa', name: 'Mesa Regional', kind: 'regional', v: 2, x: -17600, z: 14900, r: 400, rx: 1180, rz: 400, fuel: 1, yaw: -.2, desc: 'Desert airport between the mesas. Hot, high and dusty.' },
  { id: 'cottonwood', name: 'Cottonwood', kind: 'town', x: -11900, z: 13500, r: 330, yaw: .5, desc: 'Ranch town where the farmland gives way to desert.' },
  { id: 'dusty', name: 'Dusty Creek Strip', kind: 'airstrip', v: 1, x: -21800, z: 9300, r: 200, rx: 660, rz: 180, fuel: 1, yaw: .5, desc: 'Ranch strip a long way from anywhere.' },
  { id: 'borax', name: 'Borax Mine', kind: 'quarry', x: -20700, z: 17600, r: 215, yaw: -.3, desc: 'Open pit on the edge of the salt flats.' },
  { id: 'halcyon', name: 'Halcyon Estate', kind: 'estate', x: -17550, z: 9000, r: 240, rx: 680, rz: 244, gx: -250, fuel: 1, yaw: 0, desc: 'Private airstrip and mansion of an investor who collects cars.' },
  // ---- islands in the south-east ----
  { id: 'kestra', name: 'Kestra Island Airport', kind: 'regional', v: 3, x: 8700, z: 15300, r: 400, rx: 1180, rz: 400, fuel: 1, yaw: .08, desc: 'Holiday and supply airport for the Kestra Islands.' },
  { id: 'lagoon', name: 'Port Lagoon', kind: 'village', x: 11900, z: 14900, r: 150, yaw: .9, desc: 'Harbour village on Kestra Island.' },
  { id: 'elmo', name: 'Elmo Naval Air Station', kind: 'regional', v: 4, x: 17800, z: 6700, r: 400, rx: 1180, rz: 400, fuel: 1, mil: 1, yaw: -.3, desc: 'Patrol and tanker base out in the eastern sea.' },
  { id: 'ember', name: 'Mount Ember Observatory', kind: 'relay', x: 18600, z: 17900, r: 42, peak: 1, yaw: 0, desc: 'Observatory on the rim of a sleeping volcano.' },
  { id: 'ashstrip', name: 'Ember Beach Strip', kind: 'airstrip', v: 1, x: 16500, z: 19600, r: 200, rx: 660, rz: 180, fuel: 1, yaw: .1, desc: 'Black gravel strip at the foot of Mount Ember.' },
  // ---- the main hostile front, north-east, and their island fortress ----
  { id: 'basilisk', name: 'Basilisk Air Defence Sector', kind: 'foe', foe: 1, v: 3, x: 14600, z: -12700, r: 130, yaw: .4, desc: 'The densest ring of radars and missiles on the map. Blind it before you cross it.' },
  { id: 'mantis', name: 'Mantis Radar Ridge', kind: 'foe', foe: 1, v: 3, x: 8800, z: -17200, r: 110, yaw: -.4, desc: 'Early warning radars looking south.' },
  { id: 'hydra', name: 'Hydra Airfield', kind: 'foe', foe: 1, v: 4, x: 19000, z: -15300, r: 150, rx: 340, rz: 140, yaw: .3, desc: 'Captured airfield used by militia transports.' },
  { id: 'locust', name: 'Locust Depot', kind: 'foe', foe: 1, v: 2, x: 14200, z: -20100, r: 120, yaw: 1, desc: 'The militia\'s largest fuel and ammunition dump.' },
  { id: 'gorgon', name: 'Gorgon Citadel', kind: 'foe', foe: 1, v: 6, x: 21300, z: -20800, r: 145, yaw: -.4, desc: 'High command. The most heavily defended place on the map.' },
  { id: 'kraken', name: 'Kraken Island Fortress', kind: 'foe', foe: 1, v: 1, x: 20500, z: -3600, r: 130, yaw: .6, desc: 'Island fort that shelters the militia\'s warships.' },
  // ---- not on any chart until someone lands there ----
  { id: 'site404', name: 'Site-404', kind: 'scp', sec: 1, x: -20050, z: -22900, r: 190, fuel: 1, mil: 1, yaw: .3, desc: 'Containment facility of the Foundation. Officially it does not exist. Setting by the SCP Wiki community (scp-wiki.wikidot.com), CC BY-SA 3.0.' }
];
// Hostile territory: every offensive contract is fought in here
const Zone = {
  name: 'Hostile territory', PS: [[[2500, -7500], [4900, -6950], [7000, -7000], [9000, -6500], [12100, -6300], [15200, -7300], [19000, -8900], [23900, -9700], [23900, -23900], [6400, -23900], [4000, -17000], [2700, -12100], [1900, -9900]], [[17900, -1500], [20200, -500], [22900, -1500], [23500, -4100], [22300, -6300], [19700, -6600], [17800, -4900]]],
  // signed distance to the border in metres, positive inside
  d(x, z) { return Math.max(this.pd(this.PS[0], x, z), this.pd(this.PS[1], x, z)); },
  pd(P, x, z) { let m = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j], dx = e - a, dz = f - b, t = sat(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)), D = hyp(x - a - dx * t, z - b - dz * t); if (D < m) m = D; if ((b > z) !== (f > z) && x < (e - a) * (z - b) / (f - b) + a) c = !c; } return c ? m : -m; },
  in(x, z) { if (x < 1200 || z > 400 || z > -5600 && x < 16500) return 0; // read from a 100 m table, it is asked for everywhere
    const S = 100, n = 256, G = this._g ||= (() => { const g = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = 600 + i * S, Z = 800 - j * S; g[j * n + i] = sstep(-520, 420, this.d(X, Z) + Noise.n(X / 520, Z / 520) * 260); } return g; })(), u = clamp((x - 600) / S, 0, n - 1.01), v = clamp((800 - z) / S, 0, n - 1.01), i = u | 0, j = v | 0, k = j * n + i, a = u - i, b = v - j; return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + n] * (1 - a) + G[k + n + 1] * a) * b; }
};
const LOC = Object.fromEntries(LOCS.map(l => [l.id, l]));
// The carrier joins LOCS after the terrain is baked, so no land is levelled for it. e is the flight deck height
const CARRIER = LOC.carrier = { id: 'carrier', name: 'CVN Resolute', kind: 'carrier', x: 4750, z: 6050, r: 150, e: 17, fuel: 1, mil: 1, yaw: .42, desc: 'Aircraft carrier holding station off Port Calder with two escorts. Fuel and ammunition on deck.' };
const ROADS = [
  ['home', 'millbrook', 0], ['millbrook', 'harlan', 0], ['harlan', 'port', 0], ['millbrook', 'depot', 0], ['depot', 'port', 0], ['depot', 'airport', 0], ['airport', 'quarry', 0],
  ['airport', 'logging', 1], ['logging', 'pineflats', 1], ['home', 'windfarm', 1], ['home', 'bridge', 0], ['harlan', 'brannock', 0], ['brannock', 'anvil', 1], ['anvil', 'vulture', 1],
  ['brannock', 'kestrel', 0], ['kestrel', 'mercy', 1], ['kestrel', 'sabre', 1], ['pineflats', 'stillwater', 1], ['stillwater', 'eagles', 1], ['windfarm', 'airport', 1],
  ['quarry', 'westmark', 0], ['westmark', 'ashford', 0], ['ashford', 'holloway', 0], ['ashford', 'pineflats', 1], ['holloway', 'stillwater', 1], ['holloway', 'copper', 1], ['airport', 'meadow', 0], ['meadow', 'marlow', 0], ['meadow', 'garrick', 0], ['garrick', 'westmark', 0],
  ['brannock', 'fairhaven', 0], ['fairhaven', 'harrow', 0], ['fairhaven', 'stonewall', 0], ['anvil', 'stonewall', 1], ['eagles', 'norden', 1], ['norden', 'northgate', 0], ['norden', 'frostline', 0], ['copper', 'northgate', 1],
  ['vulture', 'viper', 1], ['viper', 'scorpion', 1], ['scorpion', 'kiln', 1], ['kiln', 'wolf', 1], ['scorpion', 'cinder', 1], ['cinder', 'wolf', 1], ['viper', 'raven', 1], ['raven', 'jackal', 1], ['jackal', 'cinder', 1],
  ['northgate', 'skarn', 0], ['skarn', 'tinder', 1], ['frostline', 'icefall', 1], ['westmark', 'sandoval', 0], ['sandoval', 'redrock', 0], ['holloway', 'tamarack', 1], ['tamarack', 'redrock', 1], ['tamarack', 'blackpine', 1], ['blackpine', 'copper', 1],
  ['garrick', 'cottonwood', 0], ['cottonwood', 'mesa', 0], ['mesa', 'borax', 1], ['mesa', 'dusty', 1], ['dusty', 'sandoval', 1], ['kestra', 'lagoon', 0], ['ashstrip', 'ember', 1], ['halcyon', 'cottonwood', 0],
  ['wolf', 'basilisk', 1], ['basilisk', 'hydra', 1], ['hydra', 'gorgon', 1], ['basilisk', 'locust', 1], ['locust', 'gorgon', 1], ['raven', 'mantis', 1], ['mantis', 'locust', 1]
];
const POWER = [['harlan', 'millbrook'], ['harlan', 'port'], ['harlan', 'brannock'], ['millbrook', 'home'], ['millbrook', 'depot'], ['depot', 'airport'], ['brannock', 'fairhaven'], ['quarry', 'ashford'], ['airport', 'meadow'], ['westmark', 'sandoval'], ['cottonwood', 'mesa']];
const RIVER = [[-5300, -2600], [-4500, -2050], [-3500, -1550], [-2600, -1250], [-1900, -900], [-1000, -1000], [0, -700], [1000, -500], [1900, 0], [2400, 900], [2560, 2000], [2850, 3200], [3500, 4300], [4150, 5400], [5200, 6900]];
// second river: out of Tamarack Lake, past Sandoval and through the desert to the southern sea
const RIVER2 = [[-16700, -700], [-17300, 1100], [-16900, 3300], [-17000, 6200], [-15700, 9000], [-14700, 11700], [-14100, 14100], [-12900, 16000], [-11000, 17600], [-9000, 19500]];
// islands: x, z, half length, half width, turn, height of the hills, volcano
const ISLES = [[9800, 15300, 4300, 2300, .05, 190], [17800, 6900, 2700, 1900, -.3, 120], [18300, 18400, 2900, 2500, .5, 620, 1], [20500, -3600, 1500, 1150, .3, 90], [5200, 19800, 700, 420, .8, 60], [13200, 9700, 520, 330, -.4, 45], [22400, 12200, 900, 520, 1.1, 80], [14300, 21900, 480, 380, 0, 40], [9100, 10400, 420, 260, .7, 35], [21700, 2300, 560, 300, -.8, 50]];
const LAKES = [[-16200, -1400, 850, 520, .5], [-21500, 5200, 560, 300, -.4], [-5350, -2650, 720, 430, .35], [3900, -3050, 260, 170, 1.1], [-900, 4300, 230, 150, .4]];

const RIB = [0, 1, 2, 3].flatMap(k => [Math.cos(k * PI / 4), Math.sin(k * PI / 4)]);
const RWZ = l => l.rx > 1300 ? 335 : l.rx === 1180 ? 285 : l.kind === 'airport' ? 120 : l.kind === 'airstrip' && l.v ? 85 : l.kind === 'estate' ? 150 : undefined; // how far the runway lies from the middle of its site
const World = {
  H: new Float32Array(GN * GN), HO: new Float32Array(GN * GN), roads: [], wires: [], pylons: [], bridges: [], ctlA: null, ctlB: null,
  // ---- raw analytic height -----
  riverD(x, z) { return x > -13000 && z < 11000 ? this.rivD(RIVER, x, z) : this.rivD(RIVER2, x + Noise.n(x / 700, z / 700) * 230 + Noise.n(x / 240 + 5, z / 240) * 60, z); },
  // distance to water, exact only when it is close
  wetD(x, z) { const S = 256, n = WH * 2 / S + 5, a = x / S + n / 2 | 0, b = z / S + n / 2 | 0; if (a < 0 || b < 0 || a >= n || b >= n) return 1e4; let G = this._wd; if (!G) { G = this._wd = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i + .5 - n / 2) * S, Z = (j + .5 - n / 2) * S; G[j * n + i] = Math.min(this.riverD(X, Z), this.lakeD(X, Z)); } } const d = G[b * n + a]; return d > 640 ? d - 240 : Math.min(this.riverD(x, z), this.lakeD(x, z)); },
  rivD(V, x, z) { let m = 1e9; for (let i = 0; i < V.length - 1; i++) { const a = V[i], b = V[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = sat(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, w = 34 + (i + t) * 3.2; m = Math.min(m, Math.sqrt(ex * ex + ez * ez) - w); } return m; },
  lakeD(x, z) { let m = 1e9; for (const [lx, lz, a, b, r] of LAKES) { const c = Math.cos(r), s = Math.sin(r), dx = x - lx, dz = z - lz, u = (dx * c + dz * s) / a, v = (-dx * s + dz * c) / b, l = Math.sqrt(u * u + v * v); m = Math.min(m, (l - 1) * Math.min(a, b)); } return m; },
  // 0 in the old middle of the map, 1 well outside it
  far(x, z) { return sstep(300, 2300, Math.max(Math.abs(x), Math.abs(z)) - CW); },
  // desert in the south-west
  arid(x, z) { if (x > -8000 || z < 4000) return 0; const N = Noise, n = N.fbm(x / 2600 + 7, z / 2600, 3) * 2600 + N.n(x / 420, z / 420) * 260; return this.far(x, z) * sstep(-600, 900, Math.max(Math.min(-14300 - x, z - 8000), Math.min(-10800 - x, z - 13600)) + n); },
  isle(x, z) {
    let h = -22; for (const [ix, iz, a, b, r, top, vol] of ISLES) { const dx = x - ix, dz = z - iz, R = a * 1.45; if (Math.abs(dx) > R || Math.abs(dz) > R) continue; const N = Noise, c = Math.cos(r), s = Math.sin(r), u = (dx * c - dz * s) / a, v = (dx * s + dz * c) / b, q = Math.sqrt(u * u + v * v) + N.n(x / 900 + ix, z / 900) * .16 + N.n(x / 260, z / 260 + iz) * .05; if (q > 1.3) continue;
      let y = -22 + 27 * sstep(1.28, .9, q) + top * .18 * sstep(.95, .4, q); if (vol) { const d = hyp(dx - 300, dz + 500) / 1500, k = Math.max(0, 1 - d); y += top * (Math.pow(k, 1.5) * (1 + .16 * N.fbm(x / 420, z / 420, 4)) - .22 * sstep(.13, 0, d)); } else y += top * sstep(.95, .35, q) * Math.max(0, N.fbm(x / 1300 + ix, z / 1300, 4) + .28) * 1.3; h = Math.max(h, y); }
    return h;
  },
  // everything but the mountains
  low(x, z) {
    const N = Noise, cd = .55 * x + .83 * z + N.n(x / 900, z / 900) * 260; if (cd >= 6900) return x > 4000 ? Math.max(-22, this.isle(x, z)) : -22; const wx = x + N.n(x / 2100 + 7, z / 2100) * 260, wz = z + N.n(x / 2100, z / 2100 + 19) * 260, M = z < -900 ? Relief.mask(x, z) : 0;
    let h = 17 + 26 * (N.fbm(wx / 1700, wz / 1700, 4) + .5) + 5 * N.n(x / 260, z / 260);
    const W = sstep(-1300, -5400, x) * (1 - M);
    if (W > 0) h += W * (35 + 170 * sat(N.fbm(wx / 1500 + 4, wz / 1500, 4) + .35));
    const S = sstep(-1200, -3200, z) * (1 - M); if (S > 0) h += S * 95 * sat(N.fbm(wx / 1100, wz / 1100 + 9, 4) + .45);
    // valley and river/lake beds
    let d = Math.min(this.riverD(x, z), this.lakeD(x, z)); d += N.n(x / 180, z / 180) * 14;
    const v = 1 - sstep(40, 1050, d); if (v > 0) h = lerp(h, 7 + h * .16, v * .92);
    if (d < 70) h = lerp(-8, h, sstep(-25, 60, d));
    const A = this.arid(x, z); if (A > 0) { const m = N.fbm(wx / 1900 + 50, wz / 1900 + 8, 4) + .5, t = N.n(x / 170, z / 170) * .012; h = lerp(h, 34 + 16 * N.fbm(x / 1200, z / 1200 + 3, 3) + 95 * sstep(.6 + t, .645 + t, m) + 80 * sstep(.74 + t, .785 + t, m), A * (1 - v * .9)); if (d < 70) h = lerp(-8, h, sstep(-25, 60, d)); }
    const c = sstep(5900, 6900, cd); if (c > 0) { h = lerp(h, -22, c); if (x > 4000) h = Math.max(h, this.isle(x, z)); }
    return h;
  },
  // full height before sites and roads are cut in; F = the relief grid to read
  raw(x, z, F = Relief.far) { const M = z > -900 ? 0 : Relief.mask(x, z); if (M < .06) return this.low(x, z); let h = F.at(F.h, x, z); const d = Math.min(this.riverD(x, z), this.lakeD(x, z)); if (d < 90) h = lerp(-8, h, sstep(-25, 80, d)); return M > .5 ? h : lerp(this.low(x, z), h, sstep(.06, .5, M)); },
  hAt(x, z) {
    const o = x < -CW || x > CW || z < -CW || z > CW, W = o ? WH : CW, c = o ? CELL * 2 : CELL, fx = clamp((x + W) / c, 0, GN - 1.001), fz = clamp((z + W) / c, 0, GN - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * GN + i, H = o ? this.HO : this.H;
    return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + GN] * (1 - u) + H[k + GN + 1] * u) * v;
  },
  nAt(x, z, out) { const e = CELL; return out.set(this.hAt(x - e, z) - this.hAt(x + e, z), 2 * e, this.hAt(x, z - e) - this.hAt(x, z + e)).normalize(); },
  slope(x, z) { const e = 10; return hyp(this.hAt(x - e, z) - this.hAt(x + e, z), this.hAt(x, z - e) - this.hAt(x, z + e)) / (2 * e); },
  // ground a wheel can stand on: terrain, or the carrier's deck
  top(x, z) { const l = CARRIER, dx = x - l.x, dz = z - l.z; if (Math.abs(dx) < 160 && Math.abs(dz) < 160) { const c = Math.cos(l.yaw), s = Math.sin(l.yaw), u = dx * c - dz * s, v = dx * s + dz * c; if (u > -32 && u < 28 && Math.abs(v) < 124) return l.e; } return this.hAt(x, z); },
  surf(x, z) { return Math.max(this.hAt(x, z), SEA); },

  siteD(l, x, z) { const dx = x - l.x, dz = z - l.z; if (l.rx) { const c = Math.cos(l.yaw), s = Math.sin(l.yaw), u = Math.abs(dx * c - dz * s) - l.rx, v = Math.abs(dx * s + dz * c) - l.rz; return Math.max(u, v) < 0 ? Math.max(u, v) : hyp(Math.max(u, 0), Math.max(v, 0)); } return hyp(dx, dz) - l.r; },
  // the two grids: heights, cell size, half width
  fields() { return [{ H: this.H, c: CELL, W: CW }, { H: this.HO, c: CELL * 2, W: WH, o: 1 }]; },
  // analytic height on a grid of twice the cell size (lowland interpolated from four times, away from water), Catmull-Rom upsampled, then fine detail
  async fill(F, G, prog, p0, p1) {
    const { H, c, W, o } = F, c2 = c * 2, c4 = c * 4, LN = (GN + 1) / 2 + 2, Lo = new Float32Array(LN * LN), QN = (LN >> 1) + 3, Ql = new Float32Array(QN * QN), Qw = new Uint8Array(QN * QN), q0 = -W - c * 6, off = 512 / c2 - 1, G1 = Relief.g, B = 472, say = f => prog(lerp(p0, p1, f), 'Surveying terrain');
    const deep = (x, z, m) => o && x > -CW + m && x < CW - m && z > -CW + m && z < CW - m; // already covered by the fine grid
    for (let j = 0; j < QN; j++) for (let i = 0; i < QN; i++) { const x = q0 + i * c4, z = q0 + j * c4; if (deep(x, z, 288)) continue; Ql[j * QN + i] = this.low(x, z); Qw[j * QN + i] = this.wetD(x, z) < 90 + c4 * 2 ? 1 : 0; }
    const cr = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16; await say(.1);
    const low = (i, j) => { const u = i + 2, v = j + 2, k = (v >> 1) * QN + (u >> 1); if (Qw[k]) return this.low((i - 1) * c2 - W, (j - 1) * c2 - W); const R = r => u & 1 ? cr(Ql[r - 1], Ql[r], Ql[r + 1], Ql[r + 2]) : Ql[r]; return v & 1 ? cr(R(k - QN), R(k), R(k + QN), R(k + 2 * QN)) : R(k); };
    for (let j = 0; j < LN; j++) { const z = (j - 1) * c2 - W; for (let i = 0; i < LN; i++) { const x = (i - 1) * c2 - W; if (deep(x, z, 128)) continue; const M = z > -900 ? 0 : Relief.mask(x, z); if (M < .06) { Lo[j * LN + i] = low(i, j); continue; } let h = G.h[(j + off) * G.nx + i + off]; if (o) { const m = Math.max(Math.abs(x), -z) - CW; if (m < B) h = lerp(G1.at(G1.h, clamp(x, -CW - B, CW + B), Math.max(z, -CW - B)), h, sstep(0, 1, m / B)); } if (Qw[((j + 2) >> 1) * QN + ((i + 2) >> 1)]) { const d = this.wetD(x, z); if (d < 90) h = lerp(-8, h, sstep(-25, 80, d)); } Lo[j * LN + i] = M > .5 ? h : lerp(low(i, j), h, sstep(.06, .5, M)); } if (j % 200 === 0) await say(.1 + j / LN * .4); }
    const row = new Float32Array(LN * GN);
    for (let j = 0; j < LN; j++) for (let i = 0; i < GN; i++) { const k = j * LN + (i >> 1) + 1; row[j * GN + i] = i & 1 ? cr(Lo[k - 1], Lo[k], Lo[k + 1], Lo[Math.min(k + 2, j * LN + LN - 1)]) : Lo[k]; }
    for (let j = 0; j < GN; j++) { const q = (j >> 1) + 1, z = j * c - W; for (let i = 0; i < GN; i++) { const x = i * c - W; if (deep(x, z, 48)) continue; let h = j & 1 ? cr(row[(q - 1) * GN + i], row[q * GN + i], row[(q + 1) * GN + i], row[Math.min(q + 2, LN - 1) * GN + i]) : row[q * GN + i]; if (h > 4) { h += .9 * Noise.n(x / 60, z / 60) * Math.min(1, (h - 4) / 6); if (z < -1500 && h > 60) { const e = row[q * GN + i], gx = row[q * GN + Math.min(i + 2, GN - 1)] - e, gz = row[(q + 1) * GN + i] - e, G2 = hyp(gx, gz), r = sstep(.3, .75, G2 / c2); if (r > 0) h += r * this.ribs(x, z, gx / G2, gz / G2); } } H[j * GN + i] = h; } if (j % 400 === 0) await say(.5 + j / GN * .5); }
  },
  async bake(prog) {
    const H = this.H, FS = this.fields(); await prog(.02, 'Raising mountains'); await Relief.build(dx => prog({ 512: .04, 256: .06, 128: .1, 64: .2, 32: .32, 16: .42 }[dx], 'Carving valleys'));
    await this.fill(FS[0], Relief.g, prog, .45, .55); await this.fill(FS[1], Relief.g2, prog, .55, .65);
    // peaks: snap to local summit
    for (const l of LOCS) if (l.peak) { let b = -1e9, bx = l.x, bz = l.z; for (let a = -900; a <= 900; a += 24) for (let c = -700; c <= 700; c += 24) { const h = this.hAt(l.x + a, l.z + c); if (h > b) { b = h; bx = l.x + a; bz = l.z + c; } } l.x = bx; l.z = bz; }
    for (const l of LOCS) {
      let s = 0, n = 0; const R = l.rx || l.r, c = Math.cos(l.yaw), S = Math.sin(l.yaw); for (let a = -1; a <= 1; a += .25) for (let b = -1; b <= 1; b += .25) if (a * a + b * b <= 1) { const u = a * R, v = b * (l.rz || R); s += this.hAt(l.x + u * c + v * S, l.z - u * S + v * c); n++; }
      l.e = Math.max(l.peak ? lerp(this.hAt(l.x, l.z) - 9, s / n, .35) : s / n, l.kind === 'port' ? 5 : 7);
      const bl = l.rx === 1180 ? 380 : l.kind === 'wild' ? 60 : l.peak ? 330 : l.rx > 1000 ? 420 : 70 + Math.min(160, l.e * .35), RR = (l.rx ? hyp(l.rx, l.rz) : R) + bl + 10;
      for (const { H, c, W } of FS) { const i0 = Math.max(0, (l.x - RR + W) / c | 0), i1 = Math.min(GN - 1, (l.x + RR + W) / c + 1 | 0), j0 = Math.max(0, (l.z - RR + W) / c | 0), j1 = Math.min(GN - 1, (l.z + RR + W) / c + 1 | 0);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = i * c - W, Z = j * c - W, d = this.siteD(l, X, Z), k = j * GN + i; if (d < bl) { const t = sstep(l.peak ? 4 : 10, bl, d), h = lerp(l.e, H[k], t); H[k] = l.peak && d > 0 ? Math.max(h, l.e - d * .62 - d * d * .0012 + Noise.n(X / 40, Z / 40) * Math.min(d * .12, 9)) : h; } } }
    }
    // approaches: nothing taller than a shallow glide path off either end of a runway, opening into a valley at the sides
    for (const l of LOCS) { const v0 = RWZ(l); if (v0 === undefined) continue; const c = Math.cos(l.yaw), s = Math.sin(l.yaw), E = l.rx - 60, RR = l.rx + 5400, near = LOCS.filter(o => o !== l && hyp(o.x - l.x, o.z - l.z) < RR + 1500);
      for (const { H, c: g, W } of FS) { const i0 = Math.max(0, (l.x - RR + W) / g | 0), i1 = Math.min(GN - 1, (l.x + RR + W) / g + 1 | 0), j0 = Math.max(0, (l.z - RR + W) / g | 0), j1 = Math.min(GN - 1, (l.z + RR + W) / g + 1 | 0);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = i * g - W, Z = j * g - W, dx = X - l.x, dz = Z - l.z, r = Math.abs(dx * c - dz * s) - E, v = Math.abs(dx * s + dz * c - v0); if (r < 0 || r > 5400 || v > 2300) continue; const k = j * GN + i, h = H[k], sd = Math.max(0, v - 110 - r * .07), lim = l.e - 1.5 + r * .034 + sd * (.16 + Math.min(.3, sd * .0007)) + Math.max(0, r - 4300) * .35; if (h < lim - 34) continue; const q = sat(.5 + (lim - h) / 68), n = lerp(lim, h, q) - 34 * q * (1 - q) + Noise.n(X / 90, Z / 90) * Math.min(7, sd * .03); if (n >= h) continue; let w = sstep(0, 420, r); if (h > lim && w < 1) w = Math.max(w, sstep(0, 90, r)); for (const o of near) { const d = this.siteD(o, X, Z); if (d < 260) w *= sstep(20, 260, d); } H[k] = lerp(h, n, w); } } }
    // port: carve a dock basin on the seaward side
    { const l = LOC.port, c = Math.cos(l.yaw), s = Math.sin(l.yaw); for (let a = -330 - 0; a <= 330; a += 6) for (let b = 150; b < 1500; b += 6) { const x = l.x + a * c + b * s, z = l.z - a * s + b * c, i = Math.round((x + CW) / CELL), j = Math.round((z + CW) / CELL); if (i < 0 || j < 0 || i >= GN || j >= GN) continue; H[j * GN + i] = Math.min(H[j * GN + i], -9 * sstep(150, 175, b) - 1); } }
    await prog(.66, 'Laying roads'); this.buildRoads();
    // the coarse grid takes over exactly where the fine one ends
    { const O = this.HO, n = CW * 2 / 16, q = (WH - CW) / 16; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) O[(j + q) * GN + i + q] = H[j * 2 * GN + i * 2]; }
    await prog(.7, 'Painting land cover'); this.ctlP = [];
    await this.buildControl(FS[0], prog, .7, .85); await this.buildControl(FS[1], prog, .85, 1); await prog(1, 'Painting land cover');
  },
  // chutes and rock ribs that run down a steep face, blended from four fixed directions so they follow the fall line
  ribs(x, z, gx, gz) { let s = 0, w = 0; for (let k = 0; k < 4; k++) { const c = RIB[k * 2], d = RIB[k * 2 + 1], a = Math.abs(gx * c + gz * d); if (a < .7) continue; const q = (a - .7) * (a - .7), u = x * d - z * c, v = x * c + z * d; s += q * ((1 - 2 * Math.abs(Noise.n(u / 74 + k * 9, v / 330))) * 5.5 + Noise.n(u / 27 + 3, v / 120 + k * 5) * 3.2); w += q; } return w ? s / w + 1.2 * Noise.n(x / 23, z / 23 + 7) : 0; },
  // where roads meet a site: a point outside it and one just inside. Big airfields have one gate on the land side
  gated: l => l.rx > 1000 || l.gx !== undefined,
  gate(l) { if (!this.gated(l)) return null; const c = Math.cos(l.yaw), s = Math.sin(l.yaw), u = l.gx || 0, p = v => [l.x + u * c + v * s, l.z - u * s + v * c]; return { o: p(-l.rz - 120), i: p(-l.rz + 6) }; },
  buildRoads() {
    const S = 128, G = WH * 2 / S, hh = new Float32Array(G * G), lake = new Uint8Array(G * G), pen = new Uint8Array(G * G);
    const cx = i => i * S - WH + S / 2; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = j * G + i; hh[k] = this.hAt(cx(i), cx(j)); lake[k] = this.lakeD(cx(i), cx(j)) < 40 || hh[k] < -12 ? 1 : 0; LOCS.forEach((l, q) => { if (l.rx > 1000 ? this.siteD(l, cx(i), cx(j)) < 70 : l.r > 60 && hyp(cx(i) - l.x, cx(j) - l.z) < (l.rx || l.r) + 60) pen[k] = q + 1; }); }
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
    const used = new Uint8Array(G * G);
    const path = (a, b) => {
      const ga = this.gate(a)?.o || [a.x, a.z], gb = this.gate(b)?.o || [b.x, b.z], cell = p => clamp((p[0] + WH) / S | 0, 0, G - 1) + clamp((p[1] + WH) / S | 0, 0, G - 1) * G, s = cell(ga), e = cell(gb), ia = this.gated(a) ? -1 : LOCS.indexOf(a) + 1, ib = this.gated(b) ? -1 : LOCS.indexOf(b) + 1;
      const g = new Float32Array(G * G).fill(1e9), from = new Int32Array(G * G).fill(-1), ex = e % G, ey = e / G | 0, F = [0], C = [s]; g[s] = 0; // binary heap on F
      const add = (f, c) => { let i = F.length; F.push(f); C.push(c); while (i) { const p = (i - 1) >> 1; if (F[p] <= f) break; F[i] = F[p]; C[i] = C[p]; i = p; } F[i] = f; C[i] = c; }, take = () => { const r = C[0], f = F.pop(), c = C.pop(), n = F.length; if (n) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && F[k + 1] < F[k]) k++; if (F[k] >= f) break; F[i] = F[k]; C[i] = C[k]; i = k; } F[i] = f; C[i] = c; } return r; };
      while (F.length) {
        const c = take(); if (c === e) break; const x = c % G, y = c / G | 0;
        for (const [dx, dy] of nb) { const X = x + dx, Y = y + dy; if (X < 1 || Y < 1 || X >= G - 1 || Y >= G - 1) continue; const k = Y * G + X, L = hyp(dx, dy), sl = Math.abs(hh[k] - hh[c]) / (L * S), co = L * (1 + sl * 14 + sl * sl * 120) * (used[k] ? .7 : 1) + (hh[k] < 1.5 ? 5 : 0) + (lake[k] ? 60 : 0) + (pen[k] && pen[k] !== ia && pen[k] !== ib ? LOCS[pen[k] - 1].rx > 1000 ? 60 : 9 : 0), n = g[c] + co; if (n < g[k]) { g[k] = n; from[k] = c; add(n + hyp(X - ex, Y - ey) * .9, k); } }
      }
      const out = []; for (let c = e; c !== -1; c = from[c]) { out.push([cx(c % G), cx(c / G | 0)]); used[c] = 1; } return out.reverse();
    };
    for (const [A, B, kind] of ROADS) {
      const a = LOC[A], b = LOC[B]; let p = path(a, b); const inS = (l, q) => this.siteD(l, q[0], q[1]) < 30; while (p.length > 2 && inS(a, p[0])) p.shift(); while (p.length > 2 && inS(b, p[p.length - 1])) p.pop();
      const gate = (l, q) => { const G1 = this.gate(l); if (G1) return G1.i; const dx = q[0] - l.x, dz = q[1] - l.z, d = hyp(dx, dz) || 1; let t = l.rx ? 0 : l.r * (l.kind === 'town' ? .62 : .86); if (l.rx) { t = d; for (let s = 0; s < d; s += 6) if (this.siteD(l, l.x + dx / d * s, l.z + dz / d * s) > -14) { t = s; break; } } return [l.x + dx / d * t, l.z + dz / d * t]; };
      { const oa = this.gate(a)?.o, ob = this.gate(b)?.o, A1 = gate(a, p[0]), B1 = gate(b, p[p.length - 1]); if (oa) p[0] = oa; if (ob) p[p.length - 1] = ob; p = [A1, ...p, B1]; }
      for (let it = 0; it < 3; it++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const u = p[i], v = p[i + 1]; o.push([lerp(u[0], v[0], .25), lerp(u[1], v[1], .25)], [lerp(u[0], v[0], .75), lerp(u[1], v[1], .75)]); } o.push(p[p.length - 1]); p = o; }
      this.addRoad(p, kind, A, B);
    }
    // town streets
    const L = (l, x, z) => { const c = Math.cos(l.yaw), s = Math.sin(l.yaw); return [l.x + x * c + z * s, l.z - x * s + z * c]; };
    const st = (l, pts, k = 0) => this.addRoad(pts.map(p => L(l, ...p)), k, l.id, l.id, 1);
    for (const m of LOCS) if (m.kind === 'town') { for (const x of [-190, -60, 70, 200]) st(m, [[x, -230], [x, 230]]); for (const z of [-210, -70, 70, 210]) st(m, [[-250, z], [250, z]]); }
    for (const v of LOCS) if (v.kind === 'village') { st(v, [[-110, 0], [-40, 14], [40, -10], [115, 0]], 1); }
    const h = LOC.harlan; st(h, [[-250, 0], [250, 0]]); st(h, [[0, -210], [0, 210]]);
    const pt = LOC.port; st(pt, [[-250, -60], [250, -60]]); const f = LOC.brannock; st(f, [[-280, 40], [280, 40]]); st(f, [[-60, -270], [-60, 270]]);
    // carve
    for (const { H, c, W, o } of this.fields()) { const D = new Float32Array(GN * GN).fill(99), Y = new Float32Array(GN * GN), R = o ? 38 : 28, r0 = o ? 13 : 7;
      for (const r of this.roads) { if (r.street) continue; const n = r.pts.length; for (let i = 0; i < n - 1; i++) { if (r.br[i] || r.br[i + 1]) continue; this.raster(r.pts[i], r.pts[i + 1], R, c, GN, (k, d, t) => { if (d < D[k]) { D[k] = d; Y[k] = lerp(r.y[i], r.y[i + 1], t); } }, W); } }
      for (let k = 0; k < H.length; k++) if (D[k] < R) H[k] = lerp(Y[k], H[k], sstep(r0, R, D[k])); }
  },
  raster(a, b, R, cell, N, cb, W = WH) {
    const x0 = Math.min(a[0], b[0]) - R, x1 = Math.max(a[0], b[0]) + R, z0 = Math.min(a[1], b[1]) - R, z1 = Math.max(a[1], b[1]) + R, dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1; if (x1 < -W || x0 > W || z1 < -W || z0 > W) return;
    for (let j = Math.max(0, Math.ceil((z0 + W) / cell)); j <= Math.min(N - 1, (z1 + W) / cell); j++) for (let i = Math.max(0, Math.ceil((x0 + W) / cell)); i <= Math.min(N - 1, (x1 + W) / cell); i++) { const x = i * cell - W, z = j * cell - W, t = sat(((x - a[0]) * dx + (z - a[1]) * dz) / L), d = hyp(x - a[0] - dx * t, z - a[1] - dz * t); if (d < R) cb(j * N + i, d, t); }
  },
  addRoad(p, kind, a, b, street = 0) {
    const pts = []; for (let i = 0; i < p.length - 1; i++) { const u = p[i], v = p[i + 1], L = hyp(v[0] - u[0], v[1] - u[1]), n = Math.max(1, Math.round(L / 12)); for (let k = 0; k < n; k++) pts.push([lerp(u[0], v[0], k / n), lerp(u[1], v[1], k / n)]); } pts.push(p[p.length - 1]);
    const raw = pts.map(q => this.hAt(q[0], q[1])), n = pts.length; let y = raw.slice(); const br = raw.map(h => h < 1.2 ? 1 : 0);
    if (!street) {
      for (let i = 0; i < n; i++) if (br[i]) y[i] = 8; for (let k = 0; k < 5; k++) { const o = y.slice(); for (let i = 1; i < n - 1; i++) { let s = 0, c = 0; for (let j = -7; j <= 7; j++) { const q = i + j; if (q >= 0 && q < n) { s += o[q]; c++; } } y[i] = s / c; } for (let i = 0; i < n; i++) if (br[i]) y[i] = Math.max(y[i], 7); }
      for (let i = 0; i < n; i++) if (raw[i] < y[i] - 3 && raw[i] < 6) br[i] = 1;
    }
    const s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.roads.push({ pts, y, br, s, len: s[n - 1], kind, a, b, street });
  },
  roadAt(r, d) { const n = r.pts.length; d = clamp(d, 0, r.len - .01); let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.s[m] <= d) lo = m; else hi = m; } const t = (d - r.s[lo]) / (r.s[lo + 1] - r.s[lo] || 1), a = r.pts[lo], b = r.pts[lo + 1]; return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), y: r.br[lo] || r.br[lo + 1] ? lerp(r.y[lo], r.y[lo + 1], t) : null, dx: (b[0] - a[0]) / (r.s[hi] - r.s[lo] || 1), dz: (b[1] - a[1]) / (r.s[hi] - r.s[lo] || 1) }; },
  fN(x, z) { const n = Math.round(WH / 20); if (!this._f) { this._f = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const X = i / n * WH * 2 - WH, Z = j / n * WH * 2 - WH; this._f[j * (n + 1) + i] = Noise.fbm(X / 900 + 31, Z / 900 + 11, 5); } } const u = clamp((x + WH) / (WH * 2) * n, 0, n - .001), v = clamp((z + WH) / (WH * 2) * n, 0, n - .001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (n + 1) + i, F = this._f; return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + n + 1] * (1 - a) + F[k + n + 2] * a) * b; },
  forest(x, z, h, sl) { // 0..1 tree density
    if (h < 3.5 || sl > .85) return 0;
    let f = this.fN(x, z) + sstep(-1200, -4200, x) * .22 + sstep(-1000, -2600, z) * .12 - sstep(1500, 4500, x) * .06;
    f = sstep(.03, .2, f) * (1 - sstep(400, 560, h)); if (x < -9000 && z > 6000) f *= 1 - .94 * this.arid(x, z); return z < 400 && x > 1200 ? f * (1 - .3 * Zone.in(x, z)) : f;
  },
  field(x, z, h, sl) { return h > 5 && h < 95 && sl < .13 ? sstep(.02, -.1, this.fN(x, z) + .02) * sstep(-2200, -900, z) * Math.max(sstep(-4300, -2700, x), sstep(5200, 6400, z)) * (1 - sstep(6000, 6400, .55 * x + .83 * z)) * (1 - this.arid(x, z)) : 0; },
  // A: road distance, side, forest, field. C: ground normal (root coded), hollows and ridges, drainage. B: yards, shallow water, road surface, dry land
  async buildControl(FL, prog, p0, p1) {
    const { H, c, W, o: OUT } = FL, N = GN - 1, RR = OUT ? 48 : 24, say = f => prog(lerp(p0, p1, f), 'Painting land cover'), A = new Uint8Array(N * N * 4), C = new Uint8Array(N * N * 4), RD = new Float32Array(N * N).fill(RR), RS = new Float32Array(N * N).fill(RR / 2), enc = v => 127.5 + 127.5 * Math.sign(v) * Math.sqrt(Math.abs(v));
    // sample positions are texel centres, so shift the raster grid by half a texel
    for (const r of this.roads) for (let i = 0; i < r.pts.length - 1; i++) { if (r.br[i] && r.br[i + 1]) continue; const o = c / 2, a = [r.pts[i][0] - o, r.pts[i][1] - o], b = [r.pts[i + 1][0] - o, r.pts[i + 1][1] - o]; const sx = b[0] - a[0], sz = b[1] - a[1]; this.raster(a, b, RR, c, N, (k, d) => { if (d < RD[k]) { RD[k] = d; const x = k % N * c - W - a[0], z = (k / N | 0) * c - W - a[1]; RS[k] = sx * z - sz * x > 0 ? d : -d; } }, W); }
    const sites = LOCS.map(l => ({ l, R: (l.rx ? hyp(l.rx, l.rz) : l.r) + 60 }));
    // wide average of the ground, to tell ridges from hollows
    const q = N / 8, Bl = new Float32Array(q * q), Bt = new Float32Array(q * q); for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { let s = 0; for (let b = 1; b < 8; b += 2) for (let a = 1; a < 8; a += 2) s += H[(j * 8 + b) * GN + i * 8 + a]; Bl[j * q + i] = s / 16; } for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = i + a, Y = j + b; if (X >= 0 && Y >= 0 && X < q && Y < q) { s += Bl[Y * q + X]; n++; } } Bt[j * q + i] = s / n; }
    const h2 = N / 2, Fo = new Float32Array((h2 + 1) * (h2 + 1)), Fi = new Float32Array((h2 + 1) * (h2 + 1)); for (let j = 0; j <= h2; j++) for (let i = 0; i <= h2; i++) { const x = i * c * 2 - W, z = j * c * 2 - W, k = Math.min(j * 2, N) * GN + Math.min(i * 2, N), h = H[k]; if (h < 3) continue; const sl = this.slope(x, z), o = j * (h2 + 1) + i; Fo[o] = this.forest(x, z, h, sl); Fi[o] = this.field(x, z, h, sl); } await say(.4);
    const G = OUT ? Relief.g2 : Relief.g, near = []; for (let j = 0; j < N; j++) {
      const z = (j + .5) * c - W; near.length = 0; for (const s of sites) if (Math.abs(z - s.l.z) < s.R) near.push(s); const gz = Math.round((z - G.z0) / G.dx);
      for (let i = 0; i < N; i++) {
        const x = (i + .5) * c - W, k = j * N + i, o = j * GN + i, a = H[o], b = H[o + 1], d = H[o + GN], e = H[o + GN + 1], h = (a + b + d + e) / 4, dx = (a + d - b - e) / (2 * c), dz = (a + b - d - e) / (2 * c), L = 1 / Math.sqrt(1 + dx * dx + dz * dz); let sd = 60, f = 0, fl = 0;
        if (h > 3) { const p = (j >> 1) * (h2 + 1) + (i >> 1), u = i & 1 ? .75 : .25, v = j & 1 ? .75 : .25, w = p + h2 + 1; f = (Fo[p] * (1 - u) + Fo[p + 1] * u) * (1 - v) + (Fo[w] * (1 - u) + Fo[w + 1] * u) * v; fl = (Fi[p] * (1 - u) + Fi[p + 1] * u) * (1 - v) + (Fi[w] * (1 - u) + Fi[w + 1] * u) * v; }
        if (f || fl) { for (const s of near) if (Math.abs(x - s.l.x) < s.R) sd = Math.min(sd, this.siteD(s.l, x, z)); f *= sstep(8, 40, sd) * sstep(9, 17, RD[k]); fl *= sstep(20, 55, sd) * sstep(10, 13, RD[k]); }
        const m = k * 4; A[m] = sat(RD[k] / RR) * 255; A[m + 1] = sat(RS[k] / RR + .5) * 255; A[m + 2] = f * 255; A[m + 3] = fl * 255;
        C[m] = enc(dx * L); C[m + 1] = enc(dz * L); C[m + 2] = sat(.5 + (h - Bt[(j >> 3) * q + (i >> 3)]) / 110) * 255; C[m + 3] = z < -900 && gz < G.nz ? sat(Math.log2(G.a[gz * G.nx + Math.round((x - G.x0) / G.dx)] / 256) / 14) * 255 : 0;
      } if (j % 600 === 0) await say(.4 + j / N * .5);
    }
    const M_ = 2048, B = new Uint8Array(M_ * M_ * 4), cb = W * 2 / M_;
    const KD = new Float32Array(M_ * M_).fill(60), KK = new Uint8Array(M_ * M_); for (const r of this.roads) for (let i = 0; i < r.pts.length - 1; i++) this.raster([r.pts[i][0] - cb / 2, r.pts[i][1] - cb / 2], [r.pts[i + 1][0] - cb / 2, r.pts[i + 1][1] - cb / 2], 60, cb, M_, (k, d) => { if (d < KD[k]) { KD[k] = d; KK[k] = r.kind * 255; } }, W);
    for (let j = 0; j < M_; j++) { const z = (j + .5) * cb - W; for (let i = 0; i < M_; i++) { const x = (i + .5) * cb - W, k = j * M_ + i, o = k * 4; B[o + 1] = sat((this.hAt(x, z) + 12) / 24) * 255; B[o + 2] = KK[k]; B[o + 3] = 255 * (1 - Math.max(Zone.in(x, z), OUT ? .8 * this.arid(x, z) : 0)); } }
    for (const { l, R } of sites) for (let j = Math.max(0, (l.z - R + W) / cb | 0); j <= Math.min(M_ - 1, (l.z + R + W) / cb); j++) for (let i = Math.max(0, (l.x - R + W) / cb | 0); i <= Math.min(M_ - 1, (l.x + R + W) / cb); i++) { const x = (i + .5) * cb - W, z = (j + .5) * cb - W, k = (j * M_ + i) * 4, d = this.siteD(l, x, z) + Noise.n(x / 24, z / 24) * 10, w = { town: .15, village: .5, wild: .35, airport: .12, home: .3, intl: 0, airbase: 0, regional: 0 }[l.kind] ?? .9; B[k] = Math.max(B[k], w * sstep(6, -22, d) * 255); }
    const mk = (d, n) => { const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }, once = t => { t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t; }; // the graphics card keeps its own copy
    this.AN = N; this.BN = M_; this.ctlP.push({ A, B, tA: mk(A, N), tB: mk(B, M_), tC: once(mk(C, N)), W, K: RR });
  },
  gravel(x, z) { const o = Math.abs(x) > CW || Math.abs(z) > CW ? 1 : 0, P = this.ctlP[o], N = this.BN, i = clamp((x + P.W) / (P.W * 2) * N | 0, 0, N - 1), j = clamp((z + P.W) / (P.W * 2) * N | 0, 0, N - 1); return P.B[(j * N + i) * 4] / 255; },
  // 0: road distance over 24 m, 1: side of the road, 2: forest, 3: field
  ctl(x, z, ch) { const o = Math.abs(x) > CW || Math.abs(z) > CW ? 1 : 0, P = this.ctlP[o], N = this.AN, i = clamp((x + P.W) / (P.W * 2) * N | 0, 0, N - 1), j = clamp((z + P.W) / (P.W * 2) * N | 0, 0, N - 1), v = P.A[(j * N + i) * 4 + ch] / 255; return o && !ch ? Math.min(1, v * 2) : v; }
};
