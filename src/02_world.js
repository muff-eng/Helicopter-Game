// World layout, heightfield, roads, control maps
const WH = 7168, CELL = 8, GN = WH * 2 / CELL + 1;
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
  { id: 'echo', name: 'Echo Ridge', kind: 'wild', x: -6450, z: -3950, r: 30, yaw: 0, desc: 'Geological survey site.' }
];
const LOC = Object.fromEntries(LOCS.map(l => [l.id, l]));
// The carrier joins LOCS after the terrain is baked, so no land is levelled for it. e is the flight deck height
const CARRIER = LOC.carrier = { id: 'carrier', name: 'CVN Resolute', kind: 'carrier', x: 4750, z: 6050, r: 150, e: 17, fuel: 1, mil: 1, yaw: .42, desc: 'Aircraft carrier holding station off Port Calder with two escorts. Fuel and ammunition on deck.' };
const ROADS = [
  ['home', 'millbrook', 0], ['millbrook', 'harlan', 0], ['harlan', 'port', 0], ['millbrook', 'depot', 0], ['depot', 'port', 0], ['depot', 'airport', 0], ['airport', 'quarry', 0],
  ['airport', 'logging', 1], ['logging', 'pineflats', 1], ['home', 'windfarm', 1], ['home', 'bridge', 0], ['harlan', 'brannock', 0], ['brannock', 'anvil', 1], ['anvil', 'vulture', 1],
  ['brannock', 'kestrel', 0], ['kestrel', 'mercy', 1], ['kestrel', 'sabre', 1], ['pineflats', 'stillwater', 1], ['stillwater', 'eagles', 1], ['windfarm', 'airport', 1]
];
const POWER = [['harlan', 'millbrook'], ['harlan', 'port'], ['harlan', 'brannock'], ['millbrook', 'home'], ['millbrook', 'depot'], ['depot', 'airport']];
const RIVER = [[-5300, -2600], [-4500, -2050], [-3500, -1550], [-2600, -1250], [-1900, -900], [-1000, -1000], [0, -700], [1000, -500], [1900, 0], [2400, 900], [2560, 2000], [2850, 3200], [3500, 4300], [4150, 5400], [5200, 6900]];
const LAKES = [[-5350, -2650, 720, 430, .35], [3900, -3050, 260, 170, 1.1], [-900, 4300, 230, 150, .4]];

const World = {
  H: new Float32Array(GN * GN), roads: [], wires: [], pylons: [], bridges: [], ctlA: null, ctlB: null,
  // ---- raw analytic height -----
  riverD(x, z) { let m = 1e9; for (let i = 0; i < RIVER.length - 1; i++) { const a = RIVER[i], b = RIVER[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = sat(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, w = 34 + (i + t) * 3.2; m = Math.min(m, Math.sqrt(ex * ex + ez * ez) - w); } return m; },
  lakeD(x, z) { let m = 1e9; for (const [lx, lz, a, b, r] of LAKES) { const c = Math.cos(r), s = Math.sin(r), dx = x - lx, dz = z - lz, u = (dx * c + dz * s) / a, v = (-dx * s + dz * c) / b, l = Math.sqrt(u * u + v * v); m = Math.min(m, (l - 1) * Math.min(a, b)); } return m; },
  raw(x, z) {
    const N = Noise, wx = x + N.n(x / 2100 + 7, z / 2100) * 260, wz = z + N.n(x / 2100, z / 2100 + 19) * 260;
    const M = sstep(-1900, -4900, z + N.n(x / 3100, z / 3100 + 3) * 850 + (x > 2500 ? (x - 2500) * .16 : 0));
    let h = 17 + 26 * (N.fbm(wx / 1700, wz / 1700, 4) + .5) + 5 * N.n(x / 260, z / 260);
    const W = sstep(-1300, -5400, x) * (1 - M);
    if (W > 0) h += W * (35 + 170 * sat(N.fbm(wx / 1500 + 4, wz / 1500, 4) + .35));
    const S = sstep(-1200, -3200, z) * (1 - M); if (S > 0) h += S * 95 * sat(N.fbm(wx / 1100, wz / 1100 + 9, 4) + .45);
    if (M > 0) { const r = N.ridged(wx / 2700 + 2, wz / 2700 + 5, 6); const r2 = N.ridged(x / 760 + 8, z / 760 + 1, 4); h += M * (50 + 880 * Math.pow(r, 1.7) + 330 * (r2 - .35) * sat(r * 1.5) + 40 * N.fbm(x / 210, z / 210, 3)); }
    // valley and river/lake beds
    let d = Math.min(this.riverD(x, z), this.lakeD(x, z)); d += N.n(x / 180, z / 180) * 14;
    const v = 1 - sstep(40, 1050, d); if (v > 0) h = lerp(h, 7 + h * .16, v * .92);
    if (d < 70) h = lerp(-8, h, sstep(-25, 60, d));
    const cd = .55 * x + .83 * z + N.n(x / 900, z / 900) * 260, c = sstep(5900, 6900, cd); if (c > 0) h = lerp(h, -22, c);
    return h;
  },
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
    const H = this.H;
    // analytic height on a 16 m grid, Catmull-Rom upsampled to 8 m, then fine detail
    const LN = (GN + 1) / 2 + 2, Lo = new Float32Array(LN * LN);
    for (let j = 0; j < LN; j++) { const z = (j - 1) * CELL * 2 - WH; for (let i = 0; i < LN; i++) Lo[j * LN + i] = this.raw((i - 1) * CELL * 2 - WH, z); if (j % 60 === 0) await prog(j / LN * .7, 'Surveying terrain'); }
    const cr = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16, row = new Float32Array(LN * GN);
    for (let j = 0; j < LN; j++) for (let i = 0; i < GN; i++) { const k = j * LN + (i >> 1) + 1; row[j * GN + i] = i & 1 ? cr(Lo[k - 1], Lo[k], Lo[k + 1], Lo[Math.min(k + 2, j * LN + LN - 1)]) : Lo[k]; }
    for (let j = 0; j < GN; j++) { const q = (j >> 1) + 1; for (let i = 0; i < GN; i++) { let h = j & 1 ? cr(row[(q - 1) * GN + i], row[q * GN + i], row[(q + 1) * GN + i], row[Math.min(q + 2, LN - 1) * GN + i]) : row[q * GN + i]; const x = i * CELL - WH, z = j * CELL - WH; if (h > 4) h += .9 * Noise.n(x / 60, z / 60) * Math.min(1, (h - 4) / 6) + (h > 170 ? sat((h - 170) / 160) * 9 * Noise.n(x / 42 + 3, z / 42) : 0); H[j * GN + i] = h; } }
    await prog(.78, 'Surveying terrain');
    // peaks: snap to local summit
    for (const l of LOCS) if (l.peak) { let b = -1e9, bx = l.x, bz = l.z; for (let a = -900; a <= 900; a += 24) for (let c = -700; c <= 700; c += 24) { const h = this.hAt(l.x + a, l.z + c); if (h > b) { b = h; bx = l.x + a; bz = l.z + c; } } l.x = bx; l.z = bz; }
    for (const l of LOCS) {
      let s = 0, n = 0; const R = l.rx || l.r; for (let a = -1; a <= 1; a += .25) for (let b = -1; b <= 1; b += .25) if (a * a + b * b <= 1) { s += this.hAt(l.x + a * R, l.z + b * (l.rz || R)); n++; }
      l.e = Math.max(l.peak ? this.hAt(l.x, l.z) - 7 : s / n, l.kind === 'port' ? 5 : 7);
      const bl = l.kind === 'wild' ? 60 : l.peak ? 90 : 70 + Math.min(160, l.e * .35), RR = R + bl + 10;
      const i0 = Math.max(0, (l.x - RR + WH) / CELL | 0), i1 = Math.min(GN - 1, (l.x + RR + WH) / CELL + 1 | 0), j0 = Math.max(0, (l.z - RR + WH) / CELL | 0), j1 = Math.min(GN - 1, (l.z + RR + WH) / CELL + 1 | 0);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = this.siteD(l, i * CELL - WH, j * CELL - WH), k = j * GN + i; if (d < bl) { const t = sstep(10, bl, d); H[k] = lerp(l.e, H[k], t); } }
    }
    // port: carve a dock basin on the seaward side
    { const l = LOC.port, c = Math.cos(l.yaw), s = Math.sin(l.yaw); for (let a = -330 - 0; a <= 330; a += 6) for (let b = 150; b < 1500; b += 6) { const x = l.x + a * c + b * s, z = l.z - a * s + b * c, i = Math.round((x + WH) / CELL), j = Math.round((z + WH) / CELL); H[j * GN + i] = Math.min(H[j * GN + i], -9 * sstep(150, 175, b) - 1); } }
    await prog(.84, 'Grading sites');
    this.buildRoads(); await prog(.93, 'Laying roads');
    this.buildControl(); await prog(1, 'Painting land cover');
  },
  buildRoads() {
    const G = 112, S = 128, cost = new Float32Array(G * G), hh = new Float32Array(G * G), lake = new Uint8Array(G * G);
    const cx = i => i * S - WH + S / 2; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = j * G + i; hh[k] = this.hAt(cx(i), cx(j)); lake[k] = this.lakeD(cx(i), cx(j)) < 40 || hh[k] < -12 ? 1 : 0; }
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
    const used = new Uint8Array(G * G);
    const path = (a, b) => {
      const s = clamp((a.x + WH) / S | 0, 0, G - 1) + clamp((a.z + WH) / S | 0, 0, G - 1) * G, e = clamp((b.x + WH) / S | 0, 0, G - 1) + clamp((b.z + WH) / S | 0, 0, G - 1) * G;
      const g = new Float32Array(G * G).fill(1e9), from = new Int32Array(G * G).fill(-1), open = [[0, s]]; g[s] = 0; const ex = e % G, ey = e / G | 0;
      while (open.length) {
        let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i; const [, c] = open[m]; open[m] = open[open.length - 1]; open.pop(); if (c === e) break; const x = c % G, y = c / G | 0;
        for (const [dx, dy] of nb) { const X = x + dx, Y = y + dy; if (X < 1 || Y < 1 || X >= G - 1 || Y >= G - 1) continue; const k = Y * G + X, L = hyp(dx, dy); let sl = Math.abs(hh[k] - hh[c]) / (L * S); let co = L * (1 + sl * 14 + sl * sl * 120) * (used[k] ? .7 : 1) + (hh[k] < 1.5 ? 5 : 0) + (lake[k] ? 60 : 0);
          for (const l of LOCS) if (l !== a && l !== b && l.r > 60 && hyp(cx(X) - l.x, cx(Y) - l.z) < (l.rx || l.r) + 60) co += 9;
          const n = g[c] + co; if (n < g[k]) { g[k] = n; from[k] = c; open.push([n + hyp(X - ex, Y - ey) * .9, k]); } }
      }
      const out = []; for (let c = e; c !== -1; c = from[c]) { out.push([cx(c % G), cx(c / G | 0)]); used[c] = 1; } return out.reverse();
    };
    for (const [A, B, kind] of ROADS) {
      const a = LOC[A], b = LOC[B]; let p = path(a, b); const inS = (l, q) => this.siteD(l, q[0], q[1]) < 30; while (p.length > 2 && inS(a, p[0])) p.shift(); while (p.length > 2 && inS(b, p[p.length - 1])) p.pop();
      const gate = (l, q) => { const dx = q[0] - l.x, dz = q[1] - l.z, d = hyp(dx, dz) || 1; let t = l.rx ? 0 : l.r * (l.kind === 'town' ? .62 : .86); if (l.rx) { t = d; for (let s = 0; s < d; s += 6) if (this.siteD(l, l.x + dx / d * s, l.z + dz / d * s) > -14) { t = s; break; } } return [l.x + dx / d * t, l.z + dz / d * t]; };
      p = [gate(a, p[0]), ...p, gate(b, p[p.length - 1])];
      for (let it = 0; it < 3; it++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const u = p[i], v = p[i + 1]; o.push([lerp(u[0], v[0], .25), lerp(u[1], v[1], .25)], [lerp(u[0], v[0], .75), lerp(u[1], v[1], .75)]); } o.push(p[p.length - 1]); p = o; }
      this.addRoad(p, kind, A, B);
    }
    // town streets
    const L = (l, x, z) => { const c = Math.cos(l.yaw), s = Math.sin(l.yaw); return [l.x + x * c + z * s, l.z - x * s + z * c]; };
    const st = (l, pts, k = 0) => this.addRoad(pts.map(p => L(l, ...p)), k, l.id, l.id, 1);
    const m = LOC.millbrook; for (const x of [-190, -60, 70, 200]) st(m, [[x, -230], [x, 230]]); for (const z of [-210, -70, 70, 210]) st(m, [[-250, z], [250, z]]);
    for (const id of ['eagles', 'stillwater']) { const v = LOC[id]; st(v, [[-110, 0], [-40, 14], [40, -10], [115, 0]], 1); }
    const h = LOC.harlan; st(h, [[-250, 0], [250, 0]]); st(h, [[0, -210], [0, 210]]);
    const pt = LOC.port; st(pt, [[-250, -60], [250, -60]]); const f = LOC.brannock; st(f, [[-280, 40], [280, 40]]); st(f, [[-60, -270], [-60, 270]]);
    // carve
    const H = this.H, D = new Float32Array(GN * GN).fill(99), Y = new Float32Array(GN * GN);
    for (const r of this.roads) { if (r.street) continue; const n = r.pts.length; for (let i = 0; i < n - 1; i++) { if (r.br[i] || r.br[i + 1]) continue; this.raster(r.pts[i], r.pts[i + 1], 28, CELL, GN, (k, d, t) => { if (d < D[k]) { D[k] = d; Y[k] = lerp(r.y[i], r.y[i + 1], t); } }); } }
    for (let k = 0; k < H.length; k++) if (D[k] < 28) H[k] = lerp(Y[k], H[k], sstep(7, 28, D[k]));
    this.roadD = D;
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
  fN(x, z) { const n = 512; if (!this._f) { this._f = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const X = i / n * WH * 2 - WH, Z = j / n * WH * 2 - WH; this._f[j * (n + 1) + i] = Noise.fbm(X / 900 + 31, Z / 900 + 11, 5); } } const u = clamp((x + WH) / (WH * 2) * n, 0, n - .001), v = clamp((z + WH) / (WH * 2) * n, 0, n - .001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (n + 1) + i, F = this._f; return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + n + 1] * (1 - a) + F[k + n + 2] * a) * b; },
  forest(x, z, h, sl) { // 0..1 tree density
    if (h < 3.5 || sl > .85) return 0;
    let f = this.fN(x, z) + sstep(-1200, -4200, x) * .22 + sstep(-1000, -2600, z) * .12 - sstep(1500, 4500, x) * .06;
    f = sstep(.03, .2, f) * (1 - sstep(400, 560, h)); return f;
  },
  field(x, z, h, sl) { return h > 5 && h < 95 && sl < .13 ? sstep(.02, -.1, this.fN(x, z) + .02) * sstep(-2200, -900, z) * sstep(-4300, -2700, x) * (1 - sstep(6000, 6400, .55 * x + .83 * z)) : 0; },
  buildControl() {
    const N = 2048, c = WH * 2 / N, A = new Uint8Array(N * N * 4), RD = new Float32Array(N * N).fill(24), RS = new Float32Array(N * N).fill(12);
    // sample positions are texel centres, so shift the raster grid by half a texel
    for (const r of this.roads) for (let i = 0; i < r.pts.length - 1; i++) { if (r.br[i] && r.br[i + 1]) continue; const o = c / 2, a = [r.pts[i][0] - o, r.pts[i][1] - o], b = [r.pts[i + 1][0] - o, r.pts[i + 1][1] - o]; const sx = b[0] - a[0], sz = b[1] - a[1]; this.raster(a, b, 24, c, N, (k, d) => { if (d < RD[k]) { RD[k] = d; const x = k % N * c - WH - a[0], z = (k / N | 0) * c - WH - a[1]; RS[k] = sx * z - sz * x > 0 ? d : -d; } }); }
    const sites = LOCS.map(l => ({ l, R: (l.rx || l.r) + 60 }));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + .5) * c - WH, z = (j + .5) * c - WH, k = j * N + i, h = this.hAt(x, z), sl = this.slope(x, z); let f = this.forest(x, z, h, sl), fl = this.field(x, z, h, sl), sd = 60;
      for (const s of sites) { const dx = x - s.l.x, dz = z - s.l.z; if (Math.abs(dx) < s.R && Math.abs(dz) < s.R) sd = Math.min(sd, this.siteD(s.l, x, z)); }
      f *= sstep(8, 40, sd) * sstep(9, 17, RD[k]); fl *= sstep(20, 55, sd) * sstep(10, 13, RD[k]);
      A[k * 4] = sat(RD[k] / 24) * 255; A[k * 4 + 1] = sat(RS[k] / 24 + .5) * 255; A[k * 4 + 2] = f * 255; A[k * 4 + 3] = fl * 255;
    }
    const M = 1024, B = new Uint8Array(M * M * 4), cb = WH * 2 / M;
    const KD = new Float32Array(M * M).fill(60), KK = new Uint8Array(M * M); for (const r of this.roads) for (let i = 0; i < r.pts.length - 1; i++) this.raster([r.pts[i][0] - cb / 2, r.pts[i][1] - cb / 2], [r.pts[i + 1][0] - cb / 2, r.pts[i + 1][1] - cb / 2], 60, cb, M, (k, d) => { if (d < KD[k]) { KD[k] = d; KK[k] = r.kind * 255; } });
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const x = (i + .5) * cb - WH, z = (j + .5) * cb - WH, k = (j * M + i) * 4; let g = 0;
      for (const s of sites) { const l = s.l; if (Math.abs(x - l.x) < s.R && Math.abs(z - l.z) < s.R) { const d = this.siteD(l, x, z) + Noise.n(x / 24, z / 24) * 10, w = { town: .15, village: .5, wild: .35, airport: .12, home: .3 }[l.kind] ?? .9; g = Math.max(g, w * sstep(6, -22, d)); } }
      B[k] = g * 255; B[k + 1] = sat((this.hAt(x, z) + 12) / 24) * 255; B[k + 2] = KK[k / 4]; B[k + 3] = 255;
    }
    const mk = (d, n) => { const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
    this.A = A; this.AN = N; this.B = B; this.BN = M; this.ctlA = mk(A, N); this.ctlB = mk(B, M);
  },
  gravel(x, z) { const N = this.BN, i = clamp((x + WH) / (WH * 2) * N | 0, 0, N - 1), j = clamp((z + WH) / (WH * 2) * N | 0, 0, N - 1); return this.B[(j * N + i) * 4] / 255; },
  ctl(x, z, ch) { const N = this.AN, i = clamp((x + WH) / (WH * 2) * N | 0, 0, N - 1), j = clamp((z + WH) / (WH * 2) * N | 0, 0, N - 1); return this.A[(j * N + i) * 4 + ch] / 255; }
};
