// Site-404 work: odd freight for people who do not exist. Opens once the player has landed at the site; never more than three offers on the board.
// Setting by the SCP Wiki community, CC BY-SA 3.0 (see 06_sites_xscp.js)
CUST.scp = ['The Foundation', 'spec', []];
Object.assign(CABIN, { breach: 'breach response gear', amn: 'amnestic ampoules', odd: 'recovered artifacts' });
Object.assign(Haul.look, { breach: [0x24282b, .9], amn: [0xdfe6ea, .6], odd: [0x5a4a62, 1.1] });
const scpLid = (b, w, h, l) => { for (const x of [-1, 1]) { for (const z of [-1, 1]) b.box(x * (w / 2 - .07), 0, z * (l / 2 - .07), .16, h, .16, MAT.dsteel, { bv: .02 }); b.box(x * (w / 2 - .02), .16, 0, .08, .22, l - .3, MAT.hazard); } for (const z of [-1, 1]) b.box(0, .16, z * (l / 2 - .02), w - .3, .22, .08, MAT.hazard); };
Object.assign(CARGO, {
  scpbox: { n: 'sealed containment crate', steel: 1, one: 1, s: [2.1, 2, 2.1], m: [700, 1500], fr: 1, mk: b => { b.box(0, 0, 0, 2.1, .16, 2.1, MAT.dsteel); b.box(0, .16, 0, 1.94, 1.76, 1.94, SCPS, { bv: .05 }); scpLid(b, 2.1, 1.98, 2.1); scpMark(b, 0, 1.14, .985, .5, MAT.white, PI / 2); b.box(0, 1.35, -.98, .9, .2, .05, MAT.glass); b.box(.97, 1.2, 0, .06, .5, .7, MAT.yellow); b.box(-.7, 1.9, .7, .18, .14, .18, SCPL); } },
  scpkit: { n: 'containment kits', s: [2, 1.5, 2.6], m: [600, 1300], fr: .9, mk: b => { b.box(0, 0, 0, 2.05, .12, 2.65, MAT.alu); for (let k = 0; k < 3; k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const x = -.5 + i, z = -.86 + j * .86, y = .12 + k * .44; b.box(x, y, z, .94, .42, .8, M((i + j + k) % 4 ? 0x24282b : 0xc9a21c, .6, .1), { bv: .04 }); b.box(x, y + .17, z, .955, .05, .815, MAT.steel); } for (const z of [-.7, .7]) b.box(0, .12, z, 2, 1.35, .05, MAT.orange); } },
  scptank: { n: 'specimen tank', s: [2.2, 2.9, 2.2], m: [1500, 2600], fr: 1.9, tier: 1, calm: 1.1, mk: b => { b.box(0, 0, 0, 2.2, .3, 2.2, MAT.dsteel, { bv: .04 }); b.cyl(0, .3, 0, .98, .3, SCPS, { s: 28 }); b.cyl(0, .6, 0, .84, 1.7, M(0x3f8f74, .12, .1, 0, .28), { s: 28 }); b.cyl(0, 2.3, 0, .98, .4, SCPS, { s: 28 }); b.cyl(0, 2.7, 0, .6, .16, MAT.hazard, { s: 24 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4; b.cyl(Math.cos(a) * .95, .3, Math.sin(a) * .95, .06, 2.1, MAT.steel, { s: 8 }); } b.pipe([.95, .4, 0], [1.02, 2.5, 0], .07, MAT.red); b.pipe([-.95, .4, 0], [-1.02, 2.5, 0], .07, MAT.steel); b.sph(.1, 1.5, .62, .24, M(0x14211c, .5), { s: 12, sy: 2.2, sz: .9 }); b.box(0, .34, 1.02, .8, .22, .08, MAT.yellow); } },
  scpcell: { n: 'modular containment cell', one: 1, s: [2.7, 2.9, 4.9], m: [4600, 7800], fr: .6, tier: 2, heavy: 1, mk: b => { b.box(0, 0, 0, 2.7, .26, 4.9, MAT.dsteel); b.box(0, .26, 0, 2.56, 2.5, 4.76, SCPW, { bv: .08 }); scpLid(b, 2.7, 2.86, 4.9); b.box(0, .4, 2.38, 1.3, 2.1, .14, SCPS, { bv: .03 }); b.box(0, 1.8, 2.47, .6, .18, .04, MAT.glass); b.cyl(.42, 1.2, 2.5, .16, .06, MAT.yellow, { rx: PI / 2, s: 16 }); for (const s of [-1, 1]) scpMark(b, s * 0, 2.775, -s * 1.2, .7, MAT.white); b.box(.9, 2.5, 2.44, .2, .2, .1, SCPL); } },
  scpvault: { n: 'containment vault', s: [2.7, 2.8, 4.8], m: [5400, 9000], fr: 1.5, tier: 3, heavy: 1, calm: .8, mk: b => { b.box(0, 0, 0, 2.6, .3, 4.8, MAT.dsteel); b.cyl(0, 1.55, 2.1, 1.14, 4.2, SCPS, { rx: -PI / 2, s: 32 }); for (const z of [-1.8, -.6, .6, 1.8]) b.tor(0, 1.55, z, 1.16, .1, z < 0 ? MAT.hazard : MAT.yellow, { s: 32 }); b.cyl(0, 1.55, 2.32, .9, .2, MAT.steel, { rx: -PI / 2, s: 28 }); b.tor(0, 1.55, 2.36, .5, .06, MAT.red, { s: 24 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.box(Math.cos(a) * .72, 1.55 + Math.sin(a) * .72 - .08, 2.36, .16, .16, .12, MAT.dsteel); } for (const s of [-1, 1]) { b.box(s * 1.05, .3, 0, .3, .8, 4.2, MAT.gun); for (let i = 0; i < 4; i++) b.box(s * 1.18, .8, -1.5 + i, .08, .12, .3, SCPL); } } }
});
const Scp = {
  id: 'site404', MAX: 3, t: 40, on: () => !!Career.S?.scp, hid(l) { return l.sec && !this.on(); }, pick: L => L[Math.random() * L.length | 0],
  // what the paperwork says, by contract name
  SAY: {
    'Safe object transfer': ['The object is a kitchen chair that always faces whoever is looking at it.', 'The object is a brass clock that is right once a day, about something else.', 'The object is a door. Do not knock.', 'The object is a vending machine. It takes no coins and is never empty.'],
    'Site supply drop': ['Officially there is nothing at that location, and nothing needs a lot of supplies.', 'If anyone at the loading pad asks, you are delivering to a weather station.'],
    'Containment breach supplies': ['Something got out, went back in, and took the door with it. They need foam, plating and locks right away.', 'Sirens have been going for an hour and the last crate of floodlights is empty. The night shift would like more.'],
    'Breach gear express': ['Suits, masks and very long poles. They would not say what the poles are for.'],
    'Mobile Task Force deployment': ['The team is called "Wrong Number". They bring their own coffee and answer no questions.', 'The team is called "Lost and Found". One of them counts the seats twice.', 'The team is called "Second Shift". Please do not mention the first shift.'],
    'Breach response team': ['They want to be on the ground before the site goes into lockdown.'],
    'D-class transfer': ['Orange overalls, one-way paperwork. Guards ride along.'],
    'Euclid object transfer': ['The liquid is harmless. What lives in it is mostly asleep.', 'It hums. If it starts humming a song you know, fly a little faster.'],
    'Cover story': ['The villagers saw a gas leak. After this delivery they will remember one too.'],
    'Containment cell delivery': ['Two doors, no windows, and walls that are thicker on the inside.'],
    'Keter relocation': ['The locks run on a battery and the battery is not new. Do not drop it, do not swing it, and do not talk to it.'],
    'Field recovery': ['A field team bagged up everything that was moving when it should not have been.'],
    'Research staff rotation': ['Fresh staff in, tired staff out. The tired ones do not like mirrors any more.']
  },
  CLS: { 'Safe object transfer': 'Safe', 'Euclid object transfer': 'Euclid', 'Keter relocation': 'Keter' },
  lead(q, w, f, t) { const c = this.CLS[q.n], s = q.px ? `Fly ${w[w.length - 1]} from ${f} to ${t}.` : c ? `SCP-████, object class ${c}. Take ${w[0]} from ${f} to ${t}.` : `Take ${w.join(' and ')} from ${f} to ${t}.`; return s + ' ' + this.pick(this.SAY[q.n] || ['']); },
  // keep a few offers on the board: mostly ones this aircraft can fly
  board(S, T0) {
    if (!S.scp) return; const M = TPL.filter(t => t[0] === 'scp' && t[1] <= T0), mine = () => S.offers.filter(q => q.c === 'scp'); for (let i = 0; i < 40 && mine().length < this.MAX; i++) { const q = Career.mk(rand.pick(M)); if (!q || mine().some(o => o.n === q.n) || S.jobs.some(o => o.n === q.n)) continue; const bad = Career.why(q); if (bad && (i < 24 || mine().some(o => Career.why(o)))) continue; S.offers.push(q); }
  },
  find() {
    const S = Career.S; S.scp = 1; S.stand.scp = 40; this.board(S, Career.tier()); Snd.play('rank'); Game.note('Site-404 found. It is on your map now, and its contracts are on your board', 'good', 12); Game.note('Loudspeaker: "You were not supposed to find this place. Sign here, here and here. Then we have some freight for you."', '', 14); Career.save();
  },
  tick(dt, h) {
    if (!this.on()) { const l = LOC[this.id], d = hyp(h.p.x - l.x, h.p.z - l.z); if (d > 5200) return; if (!this.wr) { this.wr = 1; Snd.play('beep'); Game.note('Unknown station: "Aircraft on this heading, there is nothing here. Turn around."', 'warn', 9); } if (h.landed && d < l.r && Game.onPad(Sites.map[l.id])) this.find(); return; }
    // cargo with a mind of its own: now and then it lets you know
    const q = Career.S.jobs.find(q => q.c === 'scp' && (q.sl && Game.loads.get(q.id)?.held === h || q.cb?.st === 'aboard')), L = q && Game.loads.get(q.id), c = q && this.CLS[q.n]; if (!q || h.contact || q.cb && q.cb.w !== 'amn' && q.cb.w !== 'odd') return; if ((this.t -= dt) > 0) return; this.t = 35 + rand() * 40; let s;
    if (c === 'Keter' || c === 'Euclid') { const k = c === 'Keter' ? 1.5 : .8, a = rand() * TAU; if (L && !L.held?.vb) { L.v.x += Math.cos(a) * k; L.v.z += Math.sin(a) * k; } if (Snd.on) { Snd.tone(c === 'Keter' ? 47 : 92, 1.6, .16, 'sine'); Snd.tone(c === 'Keter' ? 71 : 138, 1.3, .06, 'triangle', .2); } if (c === 'Keter') this.dim(); s = c === 'Keter' ? ['Something in the vault just knocked', 'The instruments flicker', 'The vault is heavier than it was a minute ago'] : ['The tank is humming along with your rotor', 'Something in the tank turned around', 'The hook load moved. There is no wind']; }
    else s = c === 'Safe' ? ['The crate is quiet. That is a good sign'] : q.cb.w === 'amn' ? ['Copilot: "What are we carrying again?"', 'Copilot: "Have we met?"'] : ['One of the bags in the back is ticking', 'Copilot: "There were nine bags when we left. I count ten."']; Game.note(this.pick(s), 'warn', 6);
  },
  dim() { const e = $('#hud').style; let n = 0; const f = () => { e.opacity = n % 2 ? 1 : .25; if (++n < 6) setTimeout(f, 60 + Math.random() * 90); else e.opacity = ''; }; f(); }
};
bus.on('begin', () => { Scp.wr = 0; Scp.t = 40; });
TPL.push(...[
  ['scp', 0, ['skarn', 'tinder', 'glacier', 'icefall'], ['site404'], { g: ['scpbox'], n: 'Safe object transfer', w: 1.6 }],
  ['scp', 0, ['skarn', 'northgate', 'frostline'], ['site404'], { g: ['crates', 'generator', 'water', 'drums'], n: 'Site supply drop', w: 1.4 }],
  ['scp', 0, ['skarn', 'tinder', 'icefall'], ['site404'], { g: ['scpkit'], timed: 1, n: 'Containment breach supplies', w: 1.7 }],
  ['scp', 0, ['skarn', 'frostline'], ['site404'], { cab: ['breach'], kg: [300, 900], timed: 1, n: 'Breach gear express', w: 1.3 }],
  ['scp', 1, ['site404'], ['tinder', 'icefall', 'glacier', 'blackpine', 'copper'], { pax: 'MTF operatives', np: [5, 11], timed: 1, n: 'Mobile Task Force deployment', w: 1.8 }],
  ['scp', 1, ['frostline', 'skarn'], ['site404'], { pax: 'MTF operatives', np: [6, 18], timed: 1, n: 'Breach response team', w: 1.3 }],
  ['scp', 1, ['northgate', 'skarn'], ['site404'], { pax: 'D-class personnel', np: [4, 11], n: 'D-class transfer', w: 1 }],
  ['scp', 1, ['glacier', 'icefall', 'tinder'], ['site404'], { g: ['scptank'], n: 'Euclid object transfer', w: 1.6 }],
  ['scp', 1, ['site404'], ['tinder', 'skarn', 'icefall', 'blackpine'], { cab: ['amn'], kg: [150, 500], frg: 1.2, stops: 1, n: 'Cover story', w: 1.3 }],
  ['scp', 1, ['glacier', 'tinder', 'copper'], ['site404'], { cab: ['odd'], kg: [200, 800], frg: 1, n: 'Field recovery', w: 1.3 }],
  ['scp', 2, ['northgate', 'skarn'], ['site404'], { g: ['scpcell'], n: 'Containment cell delivery', w: 1.4 }],
  ['scp', 2, ['northgate', 'site404'], ['site404', 'northgate'], { pax: 'researchers', np: [4, 14], n: 'Research staff rotation', w: 1 }],
  ['scp', 3, ['site404'], ['frostline', 'skarn', 'northgate'], { g: ['scpvault'], timed: 1, n: 'Keter relocation', w: 1.6 }]
]);
