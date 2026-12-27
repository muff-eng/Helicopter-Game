// World layout, heightfield, roads, control maps. WH is half the width of the map in metres
const WH = 12288, CELL = 8, GN = WH * 2 / CELL + 1;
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
  { id: 'wolf', name: 'Wolfhead Command', kind: 'foe', foe: 1, v: 6, x: 11050, z: -10500, r: 140, yaw: -.6, desc: 'Militia headquarters. The most heavily defended place on the map.' }
];
// Hostile territory: every offensive contract is fought in here
const Zone = {
  name: 'Hostile territory', P: [[2500, -7500], [4900, -6950], [7000, -7000], [9000, -6500], [12100, -6300], [12100, -12100], [2700, -12100], [1900, -9900]],
  // signed distance to the border in metres, positive inside
  d(x, z) { const P = this.P; let m = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j], dx = e - a, dz = f - b, t = sat(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)), D = hyp(x - a - dx * t, z - b - dz * t); if (D < m) m = D; if ((b > z) !== (f > z) && x < (e - a) * (z - b) / (f - b) + a) c = !c; } return c ? m : -m; },
  in(x, z) { return x < 1200 || z > -5600 ? 0 : sstep(-520, 420, this.d(x, z) + Noise.n(x / 520, z / 520) * 260); }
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
  ['vulture', 'viper', 1], ['viper', 'scorpion', 1], ['scorpion', 'kiln', 1], ['kiln', 'wolf', 1], ['scorpion', 'cinder', 1], ['cinder', 'wolf', 1], ['viper', 'raven', 1], ['raven', 'jackal', 1], ['jackal', 'cinder', 1]
];
const POWER = [['harlan', 'millbrook'], ['harlan', 'port'], ['harlan', 'brannock'], ['millbrook', 'home'], ['millbrook', 'depot'], ['depot', 'airport'], ['brannock', 'fairhaven'], ['quarry', 'ashford'], ['airport', 'meadow']];
const RIVER = [[-5300, -2600], [-4500, -2050], [-3500, -1550], [-2600, -1250], [-1900, -900], [-1000, -1000], [0, -700], [1000, -500], [1900, 0], [2400, 900], [2560, 2000], [2850, 3200], [3500, 4300], [4150, 5400], [5200, 6900]];
const LAKES = [[-5350, -2650, 720, 430, .35], [3900, -3050, 260, 170, 1.1], [-900, 4300, 230, 150, .4]];

const RIB = [0, 1, 2, 3].flatMap(k => [Math.cos(k * PI / 4), Math.sin(k * PI / 4)]);
const World = {
  H: new Float32Array(GN * GN), roads: [], wires: [], pylons: [], bridges: [], ctlA: null, ctlB: null,
  // ---- raw analytic height -----
  riverD(x, z) { let m = 1e9; for (let i = 0; i < RIVER.length - 1; i++) { const a = RIVER[i], b = RIVER[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = sat(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, w = 34 + (i + t) * 3.2; m = Math.min(m, Math.sqrt(ex * ex + ez * ez) - w); } return m; },
  lakeD(x, z) { let m = 1e9; for (const [lx, lz, a, b, r] of LAKES) { const c = Math.cos(r), s = Math.sin(r), dx = x - lx, dz = z - lz, u = (dx * c + dz * s) / a, v = (-dx * s + dz * c) / b, l = Math.sqrt(u * u + v * v); m = Math.min(m, (l - 1) * Math.min(a, b)); } return m; },
  // everything but the mountains
  low(x, z) {
    const N = Noise, wx = x + N.n(x / 2100 + 7, z / 2100) * 260, wz = z + N.n(x / 2100, z / 2100 + 19) * 260, M = z < -900 ? Relief.mask(x, z) : 0;
    let h = 17 + 26 * (N.fbm(wx / 1700, wz / 1700, 4) + .5) + 5 * N.n(x / 260, z / 260);
    const W = sstep(-1300, -5400, x) * (1 - M);
    if (W > 0) h += W * (35 + 170 * sat(N.fbm(wx / 1500 + 4, wz / 1500, 4) + .35));
    const S = sstep(-1200, -3200, z) * (1 - M); if (S > 0) h += S * 95 * sat(N.fbm(wx / 1100, wz / 1100 + 9, 4) + .45);
    // valley and river/lake beds
    let d = Math.min(this.riverD(x, z), this.lakeD(x, z)); d += N.n(x / 180, z / 180) * 14;
    const v = 1 - sstep(40, 1050, d); if (v > 0) h = lerp(h, 7 + h * .16, v * .92);
    if (d < 70) h = lerp(-8, h, sstep(-25, 60, d));
    const cd = .55 * x + .83 * z + N.n(x / 900, z / 900) * 260, c = sstep(5900, 6900, cd); if (c > 0) h = lerp(h, -22, c);
    return h;
  },
  // full height before sites and roads are cut in; F = the relief grid to read
  raw(x, z, F = Relief.far) { const M = z > -900 ? 0 : Relief.mask(x, z); if (M < .06) return this.low(x, z); let h = F.at(F.h, x, z); const d = Math.min(this.riverD(x, z), this.lakeD(x, z)); if (d < 90) h = lerp(-8, h, sstep(-25, 80, d)); return M > .5 ? h : lerp(this.low(x, z), h, sstep(.06, .5, M)); },
  hAt(x, z) {
    const fx = clamp((x + WH) / CELL, 0, GN - 1.001), fz = clamp((z + WH) / CELL, 0, GN - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * GN + i, H = this.H;
    return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + GN] * (1 - u) + H[k + GN + 1] * u) * v;
  },
  nAt(x, z, out) { const e = CELL; return out.set(this.hAt(x - e, z) - this.hAt(x + e, z), 2 * e, this.hAt(x, z - e) - this.hAt(x, z + e)).normalize(); },
  slope(x, z) { const e = 10; return hyp(this.hAt(x - e, z) - this.hAt(x + e, z), this.hAt(x, z - e) - this.hAt(x, z + e)) / (2 * e); },
  // ground a wheel can stand on: terrain, or the carrier's deck
  top(x, z) { const l = CARRIER, dx = x - l.x, dz = z - l.z; if (Math.abs(dx) < 160 && Math.abs(dz) < 160) { const c = Math.cos(l.yaw), s = Math.sin(l.yaw), u = dx * c - dz * s, v = dx * s + dz * c; if (u > -32 && u < 28 && Math.abs(v) < 124) return l.e; } return this.hAt(x, z); },
  surf(x, z) { return Math.max(this.hAt(x, z), SEA); },

  siteD(l, x, z) { const dx = x - l.x, dz = z - l.z; if (l.rx) { const c = Math.cos(l.yaw), s = Math.sin(l.yaw), u = Math.abs(dx * c - dz * s) - l.rx, v = Math.abs(dx * s + dz * c) - l.rz; return Math.max(u, v) < 0 ? Math.max(u, v) : hyp(Math.max(u, 0), Math.max(v, 0)); } return hyp(dx, dz) - l.r; },
  async bake(prog) {
    const H = this.H; await prog(.02, 'Raising mountains'); await Relief.build(dx => prog({ 512: .04, 256: .06, 128: .1, 64: .18, 32: .27, 16: .42 }[dx], 'Carving valleys'));
    // analytic height on a 16 m grid (lowland interpolated from 32 m away from water), Catmull-Rom upsampled to 8 m, then fine detail
    const LN = (GN + 1) / 2 + 2, Lo = new Float32Array(LN * LN), QN = (LN >> 1) + 3, Ql = new Float32Array(QN * QN), Qw = new Uint8Array(QN * QN), G = Relief.g, q0 = -WH - 48; for (let j = 0; j < QN; j++) for (let i = 0; i < QN; i++) { const x = q0 + i * 32, z = q0 + j * 32; Ql[j * QN + i] = this.low(x, z); Qw[j * QN + i] = Math.min(this.riverD(x, z), this.lakeD(x, z)) < 150 ? 1 : 0; }
    const cr = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16; await prog(.5, 'Surveying terrain');
    const low = (i, j) => { const u = i + 2, v = j + 2, k = (v >> 1) * QN + (u >> 1); if (Qw[k]) return this.low((i - 1) * 16 - WH, (j - 1) * 16 - WH); const R = r => u & 1 ? cr(Ql[r - 1], Ql[r], Ql[r + 1], Ql[r + 2]) : Ql[r]; return v & 1 ? cr(R(k - QN), R(k), R(k + QN), R(k + 2 * QN)) : R(k); };
    for (let j = 0; j < LN; j++) { const z = (j - 1) * 16 - WH; for (let i = 0; i < LN; i++) { const x = (i - 1) * 16 - WH, M = z > -900 ? 0 : Relief.mask(x, z); if (M < .06) { Lo[j * LN + i] = low(i, j); continue; } let h = G.h[(j + 31) * G.nx + i + 31]; if (Qw[((j + 2) >> 1) * QN + ((i + 2) >> 1)]) { const d = Math.min(this.riverD(x, z), this.lakeD(x, z)); if (d < 90) h = lerp(-8, h, sstep(-25, 80, d)); } Lo[j * LN + i] = M > .5 ? h : lerp(low(i, j), h, sstep(.06, .5, M)); } if (j % 200 === 0) await prog(.5 + j / LN * .08, 'Surveying terrain'); }
    const row = new Float32Array(LN * GN);
    for (let j = 0; j < LN; j++) for (let i = 0; i < GN; i++) { const k = j * LN + (i >> 1) + 1; row[j * GN + i] = i & 1 ? cr(Lo[k - 1], Lo[k], Lo[k + 1], Lo[Math.min(k + 2, j * LN + LN - 1)]) : Lo[k]; }
    for (let j = 0; j < GN; j++) { const q = (j >> 1) + 1, z = j * CELL - WH; for (let i = 0; i < GN; i++) { let h = j & 1 ? cr(row[(q - 1) * GN + i], row[q * GN + i], row[(q + 1) * GN + i], row[Math.min(q + 2, LN - 1) * GN + i]) : row[q * GN + i]; const x = i * CELL - WH; if (h > 4) { h += .9 * Noise.n(x / 60, z / 60) * Math.min(1, (h - 4) / 6); if (z < -1500 && h > 60) { const e = row[q * GN + i], gx = row[q * GN + Math.min(i + 2, GN - 1)] - e, gz = row[(q + 1) * GN + i] - e, G2 = hyp(gx, gz), r = sstep(.3, .75, G2 / 16); if (r > 0) h += r * this.ribs(x, z, gx / G2, gz / G2); } } H[j * GN + i] = h; } if (j % 400 === 0) await prog(.58 + j / GN * .12, 'Surveying terrain'); }
    // peaks: snap to local summit
    for (const l of LOCS) if (l.peak) { let b = -1e9, bx = l.x, bz = l.z; for (let a = -900; a <= 900; a += 24) for (let c = -700; c <= 700; c += 24) { const h = this.hAt(l.x + a, l.z + c); if (h > b) { b = h; bx = l.x + a; bz = l.z + c; } } l.x = bx; l.z = bz; }
    for (const l of LOCS) {
      let s = 0, n = 0; const R = l.rx || l.r, c = Math.cos(l.yaw), S = Math.sin(l.yaw); for (let a = -1; a <= 1; a += .25) for (let b = -1; b <= 1; b += .25) if (a * a + b * b <= 1) { const u = a * R, v = b * (l.rz || R); s += this.hAt(l.x + u * c + v * S, l.z - u * S + v * c); n++; }
      l.e = Math.max(l.peak ? lerp(this.hAt(l.x, l.z) - 9, s / n, .35) : s / n, l.kind === 'port' ? 5 : 7);
      const bl = l.kind === 'wild' ? 60 : l.peak ? 330 : l.rx > 1000 ? 420 : 70 + Math.min(160, l.e * .35), RR = (l.rx ? hyp(l.rx, l.rz) : R) + bl + 10;
      const i0 = Math.max(0, (l.x - RR + WH) / CELL | 0), i1 = Math.min(GN - 1, (l.x + RR + WH) / CELL + 1 | 0), j0 = Math.max(0, (l.z - RR + WH) / CELL | 0), j1 = Math.min(GN - 1, (l.z + RR + WH) / CELL + 1 | 0);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = this.siteD(l, i * CELL - WH, j * CELL - WH), k = j * GN + i; if (d < bl) { const t = sstep(l.peak ? 4 : 10, bl, d), h = lerp(l.e, H[k], t); H[k] = l.peak && d > 0 ? Math.max(h, l.e - d * .62 - d * d * .0012 + Noise.n((i * CELL) / 40, (j * CELL) / 40) * Math.min(d * .12, 9)) : h; } }
    }
    // port: carve a dock basin on the seaward side
    { const l = LOC.port, c = Math.cos(l.yaw), s = Math.sin(l.yaw); for (let a = -330 - 0; a <= 330; a += 6) for (let b = 150; b < 1500; b += 6) { const x = l.x + a * c + b * s, z = l.z - a * s + b * c, i = Math.round((x + WH) / CELL), j = Math.round((z + WH) / CELL); H[j * GN + i] = Math.min(H[j * GN + i], -9 * sstep(150, 175, b) - 1); } }
    await prog(.72, 'Laying roads');
    this.buildRoads(); await prog(.8, 'Painting land cover');
    await this.buildControl(prog); await prog(1, 'Painting land cover');
  },
  // chutes and rock ribs that run down a steep face, blended from four fixed directions so they follow the fall line
  ribs(x, z, gx, gz) { let s = 0, w = 0; for (let k = 0; k < 4; k++) { const c = RIB[k * 2], d = RIB[k * 2 + 1], a = Math.abs(gx * c + gz * d); if (a < .7) continue; const q = (a - .7) * (a - .7), u = x * d - z * c, v = x * c + z * d; s += q * ((1 - 2 * Math.abs(Noise.n(u / 74 + k * 9, v / 330))) * 5.5 + Noise.n(u / 27 + 3, v / 120 + k * 5) * 3.2); w += q; } return w ? s / w + 1.2 * Noise.n(x / 23, z / 23 + 7) : 0; },
  // where roads meet a site: a point outside it and one just inside. Big airfields have one gate on the land side
  gate(l) { if (!(l.rx > 1000)) return null; const c = Math.cos(l.yaw), s = Math.sin(l.yaw), p = v => [l.x + v * s, l.z + v * c]; return { o: p(-l.rz - 120), i: p(-l.rz + 6) }; },
  buildRoads() {
    const S = 128, G = WH * 2 / S, hh = new Float32Array(G * G), lake = new Uint8Array(G * G), pen = new Uint8Array(G * G);
    const cx = i => i * S - WH + S / 2; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = j * G + i; hh[k] = this.hAt(cx(i), cx(j)); lake[k] = this.lakeD(cx(i), cx(j)) < 40 || hh[k] < -12 ? 1 : 0; LOCS.forEach((l, q) => { if (l.rx > 1000 ? this.siteD(l, cx(i), cx(j)) < 70 : l.r > 60 && hyp(cx(i) - l.x, cx(j) - l.z) < (l.rx || l.r) + 60) pen[k] = q + 1; }); }
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
    const used = new Uint8Array(G * G);
    const path = (a, b) => {
      const ga = this.gate(a)?.o || [a.x, a.z], gb = this.gate(b)?.o || [b.x, b.z], cell = p => clamp((p[0] + WH) / S | 0, 0, G - 1) + clamp((p[1] + WH) / S | 0, 0, G - 1) * G, s = cell(ga), e = cell(gb), ia = a.rx > 1000 ? -1 : LOCS.indexOf(a) + 1, ib = b.rx > 1000 ? -1 : LOCS.indexOf(b) + 1;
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
    for (const id of ['eagles', 'stillwater', 'norden']) { const v = LOC[id]; st(v, [[-110, 0], [-40, 14], [40, -10], [115, 0]], 1); }
    const h = LOC.harlan; st(h, [[-250, 0], [250, 0]]); st(h, [[0, -210], [0, 210]]);
    const pt = LOC.port; st(pt, [[-250, -60], [250, -60]]); const f = LOC.brannock; st(f, [[-280, 40], [280, 40]]); st(f, [[-60, -270], [-60, 270]]);
    // carve
    const H = this.H, D = new Float32Array(GN * GN).fill(99), Y = new Float32Array(GN * GN);
    for (const r of this.roads) { if (r.street) continue; const n = r.pts.length; for (let i = 0; i < n - 1; i++) { if (r.br[i] || r.br[i + 1]) continue; this.raster(r.pts[i], r.pts[i + 1], 28, CELL, GN, (k, d, t) => { if (d < D[k]) { D[k] = d; Y[k] = lerp(r.y[i], r.y[i + 1], t); } }); } }
    for (let k = 0; k < H.length; k++) if (D[k] < 28) H[k] = lerp(Y[k], H[k], sstep(7, 28, D[k]));
  },
  raster(a, b, R, cell, N, cb) {
    const x0 = Math.min(a[0], b[0]) - R, x1 = Math.max(a[0], b[0]) + R, z0 = Math.min(a[1], b[1]) - R, z1 = Math.max(a[1], b[1]) + R, dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1;
    for (let j = Math.max(0, Math.ceil((z0 + WH) / cell)); j <= Math.min(N - 1, (z1 + WH) / cell); j++) for (let i = Math.max(0, Math.ceil((x0 + WH) / cell)); i <= Math.min(N - 1, (x1 + WH) / cell); i++) { const x = i * cell - WH, z = j * cell - WH, t = sat(((x - a[0]) * dx + (z - a[1]) * dz) / L), d = hyp(x - a[0] - dx * t, z - a[1] - dz * t); if (d < R) cb(j * N + i, d, t); }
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
  fN(x, z) { const n = Math.round(WH / 14); if (!this._f) { this._f = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const X = i / n * WH * 2 - WH, Z = j / n * WH * 2 - WH; this._f[j * (n + 1) + i] = Noise.fbm(X / 900 + 31, Z / 900 + 11, 5); } } const u = clamp((x + WH) / (WH * 2) * n, 0, n - .001), v = clamp((z + WH) / (WH * 2) * n, 0, n - .001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (n + 1) + i, F = this._f; return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + n + 1] * (1 - a) + F[k + n + 2] * a) * b; },
  forest(x, z, h, sl) { // 0..1 tree density
    if (h < 3.5 || sl > .85) return 0;
    let f = this.fN(x, z) + sstep(-1200, -4200, x) * .22 + sstep(-1000, -2600, z) * .12 - sstep(1500, 4500, x) * .06;
    f = sstep(.03, .2, f) * (1 - sstep(400, 560, h)); return z < -5600 && x > 1200 ? f * (1 - .3 * Zone.in(x, z)) : f;
  },
  field(x, z, h, sl) { return h > 5 && h < 95 && sl < .13 ? sstep(.02, -.1, this.fN(x, z) + .02) * sstep(-2200, -900, z) * Math.max(sstep(-4300, -2700, x), sstep(5200, 6400, z)) * (1 - sstep(6000, 6400, .55 * x + .83 * z)) : 0; },
  // A: road distance, side, forest, field. C: ground normal (root coded), hollows and ridges, drainage. B: yards, shallow water, road surface, dry land
  async buildControl(prog) {
    const N = GN - 1, c = CELL, H = this.H, A = new Uint8Array(N * N * 4), C = new Uint8Array(N * N * 4), RD = new Float32Array(N * N).fill(24), RS = new Float32Array(N * N).fill(12), enc = v => 127.5 + 127.5 * Math.sign(v) * Math.sqrt(Math.abs(v));
    // sample positions are texel centres, so shift the raster grid by half a texel
    for (const r of this.roads) for (let i = 0; i < r.pts.length - 1; i++) { if (r.br[i] && r.br[i + 1]) continue; const o = c / 2, a = [r.pts[i][0] - o, r.pts[i][1] - o], b = [r.pts[i + 1][0] - o, r.pts[i + 1][1] - o]; const sx = b[0] - a[0], sz = b[1] - a[1]; this.raster(a, b, 24, c, N, (k, d) => { if (d < RD[k]) { RD[k] = d; const x = k % N * c - WH - a[0], z = (k / N | 0) * c - WH - a[1]; RS[k] = sx * z - sz * x > 0 ? d : -d; } }); }
    const sites = LOCS.map(l => ({ l, R: (l.rx ? hyp(l.rx, l.rz) : l.r) + 60 }));
    // wide average of the ground, to tell ridges from hollows
    const q = N / 8, Bl = new Float32Array(q * q), Bt = new Float32Array(q * q); for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { let s = 0; for (let b = 1; b < 8; b += 2) for (let a = 1; a < 8; a += 2) s += H[(j * 8 + b) * GN + i * 8 + a]; Bl[j * q + i] = s / 16; } for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = i + a, Y = j + b; if (X >= 0 && Y >= 0 && X < q && Y < q) { s += Bl[Y * q + X]; n++; } } Bt[j * q + i] = s / n; }
    const h2 = N / 2, Fo = new Float32Array((h2 + 1) * (h2 + 1)), Fi = new Float32Array((h2 + 1) * (h2 + 1)); for (let j = 0; j <= h2; j++) for (let i = 0; i <= h2; i++) { const x = i * 16 - WH, z = j * 16 - WH, k = Math.min(j * 2, N) * GN + Math.min(i * 2, N), h = H[k]; if (h < 3) continue; const sl = this.slope(x, z), o = j * (h2 + 1) + i; Fo[o] = this.forest(x, z, h, sl); Fi[o] = this.field(x, z, h, sl); } await prog(.86, 'Painting land cover');
    const G = Relief.g, near = []; for (let j = 0; j < N; j++) {
      const z = (j + .5) * c - WH; near.length = 0; for (const s of sites) if (Math.abs(z - s.l.z) < s.R) near.push(s); const gz = Math.round((z - G.z0) / 16);
      for (let i = 0; i < N; i++) {
        const x = (i + .5) * c - WH, k = j * N + i, o = j * GN + i, a = H[o], b = H[o + 1], d = H[o + GN], e = H[o + GN + 1], h = (a + b + d + e) / 4, dx = (a + d - b - e) / (2 * c), dz = (a + b - d - e) / (2 * c), L = 1 / Math.sqrt(1 + dx * dx + dz * dz); let sd = 60, f = 0, fl = 0;
        if (h > 3) { const p = (j >> 1) * (h2 + 1) + (i >> 1), u = i & 1 ? .75 : .25, v = j & 1 ? .75 : .25, w = p + h2 + 1; f = (Fo[p] * (1 - u) + Fo[p + 1] * u) * (1 - v) + (Fo[w] * (1 - u) + Fo[w + 1] * u) * v; fl = (Fi[p] * (1 - u) + Fi[p + 1] * u) * (1 - v) + (Fi[w] * (1 - u) + Fi[w + 1] * u) * v; }
        if (f || fl) { for (const s of near) if (Math.abs(x - s.l.x) < s.R) sd = Math.min(sd, this.siteD(s.l, x, z)); f *= sstep(8, 40, sd) * sstep(9, 17, RD[k]); fl *= sstep(20, 55, sd) * sstep(10, 13, RD[k]); }
        const m = k * 4; A[m] = sat(RD[k] / 24) * 255; A[m + 1] = sat(RS[k] / 24 + .5) * 255; A[m + 2] = f * 255; A[m + 3] = fl * 255;
        C[m] = enc(dx * L); C[m + 1] = enc(dz * L); C[m + 2] = sat(.5 + (h - Bt[(j >> 3) * q + (i >> 3)]) / 110) * 255; C[m + 3] = z < -900 && gz < G.nz ? sat(Math.log2(G.a[gz * G.nx + Math.round((x - G.x0) / 16)] / 256) / 14) * 255 : 0;
      } if (j % 600 === 0) await prog(.86 + j / N * .1, 'Painting land cover');
    }
    const M_ = 2048, B = new Uint8Array(M_ * M_ * 4), cb = WH * 2 / M_;
    const KD = new Float32Array(M_ * M_).fill(60), KK = new Uint8Array(M_ * M_); for (const r of this.roads) for (let i = 0; i < r.pts.length - 1; i++) this.raster([r.pts[i][0] - cb / 2, r.pts[i][1] - cb / 2], [r.pts[i + 1][0] - cb / 2, r.pts[i + 1][1] - cb / 2], 60, cb, M_, (k, d) => { if (d < KD[k]) { KD[k] = d; KK[k] = r.kind * 255; } });
    for (let j = 0; j < M_; j++) { const z = (j + .5) * cb - WH; for (let i = 0; i < M_; i++) { const x = (i + .5) * cb - WH, k = j * M_ + i, o = k * 4; B[o + 1] = sat((this.hAt(x, z) + 12) / 24) * 255; B[o + 2] = KK[k]; B[o + 3] = 255 * (1 - Zone.in(x, z)); } }
    for (const { l, R } of sites) for (let j = Math.max(0, (l.z - R + WH) / cb | 0); j <= Math.min(M_ - 1, (l.z + R + WH) / cb); j++) for (let i = Math.max(0, (l.x - R + WH) / cb | 0); i <= Math.min(M_ - 1, (l.x + R + WH) / cb); i++) { const x = (i + .5) * cb - WH, z = (j + .5) * cb - WH, k = (j * M_ + i) * 4, d = this.siteD(l, x, z) + Noise.n(x / 24, z / 24) * 10, w = { town: .15, village: .5, wild: .35, airport: .12, home: .3, intl: 0, airbase: 0 }[l.kind] ?? .9; B[k] = Math.max(B[k], w * sstep(6, -22, d) * 255); }
    const mk = (d, n) => { const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
    this.A = A; this.AN = N; this.B = B; this.BN = M_; this.ctlA = mk(A, N); this.ctlB = mk(B, M_); this.ctlC = mk(C, N);
  },
  gravel(x, z) { const N = this.BN, i = clamp((x + WH) / (WH * 2) * N | 0, 0, N - 1), j = clamp((z + WH) / (WH * 2) * N | 0, 0, N - 1); return this.B[(j * N + i) * 4] / 255; },
  ctl(x, z, ch) { const N = this.AN, i = clamp((x + WH) / (WH * 2) * N | 0, 0, N - 1), j = clamp((z + WH) / (WH * 2) * N | 0, 0, N - 1); return this.A[(j * N + i) * 4 + ch] / 255; }
};
