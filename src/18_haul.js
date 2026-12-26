// Cargo bay work: delivery rounds, there-and-back exchanges and fragile freight.
// Options on top of a normal cabin contract: kg [lo, hi], stops n (extra drops), bk [freight] (return load), frg (fragility)
const Haul = {
  setup(q, k, r, To) {
    const c = q.cb; if (k.frg) { c.cond = 100; c.frg = k.frg; }
    if (k.stops) {
      const left = To.filter(id => id !== q.from && id !== q.to), run = [q.from, q.to]; while (left.length && run.length < k.stops + 2) { const at = run[run.length - 1]; left.sort((a, b) => Career.dist(at, a) - Career.dist(at, b)); run.push(left.shift()); }
      const n = run.length - 1, part = Math.round(c.kg / n / 10) * 10; c.kg = part * n; c.legs = run.slice(2).map(to => ({ to, drop: part }));
    }
    if (k.bk) c.legs = [{ to: q.from, w: r.pick(k.bk), kg: Math.round(c.kg * r.range(.4, .9) / 10) * 10, pick: 1 }];
    if (c.legs) { let at = q.to; for (const l of c.legs) { q.dist += Career.dist(at, l.to) / 1000; at = l.to; } }
    q.payC = 950 + c.kg * 1.75 + q.dist * 300 + (c.legs?.length || 0) * 700 + (k.bk ? c.legs[0].kg * 1.2 : 0); if (k.frg) q.payC *= 1.25; return (c.legs ? .4 : 0) + (k.frg ? .5 : 0);
  },
  // share the final fee out over the stops, once every multiplier is in
  split(q) { const L = q.cb?.legs; if (L) for (const l of L) l.pay = Math.round(q.payC / (L.length + 1) / 50) * 50; },
  text(q) {
    const c = q.cb, L = c?.legs; let s = ''; if (L) s += L[0].pick ? ` Then load ${wt(L[0].kg)} of ${CABIN[L[0].w]} there and bring it back to ${LOC[L[0].to].name}. Each trip pays separately.` : ` Then on to ${L.map(l => LOC[l.to].name).join(' and ')}. Each stop pays as you unload it.`;
    if (c?.frg) s += ' Fragile: hard banks, sharp pull-ups and heavy landings break it and cut the fee. Arrive with it intact for a bonus.'; return s;
  },
  route(q) { return [q.from, q.to, ...(q.cb?.legs || []).map(l => l.to)]; },
  care(c, pay, note) { if (c.cond === undefined) return pay; const f = lerp(.35, 1.2, c.cond / 100); note.push([f >= 1 ? 'Arrived intact' : `Breakages, ${Math.round(100 - c.cond)}%`, pay * (f - 1)]); return pay * f; },
  // one stop is done: pay for it and set up the next
  leg(q) {
    const c = q.cb, l = c.legs.shift(), note = [], S = Career.S; let pay = this.care(c, l.pay, note); if (q.late) { note.push(['Late delivery', -pay * .4]); pay *= .6; } S.stats.tons += (l.pick ? c.kg : l.drop) / 1000; Career.tx('contract', pay, `${q.n}, ${LOC[q.to].name}`); q.got = (q.got || 0) + pay; q.notes = (q.notes || []).concat([[`Delivered to ${LOC[q.to].name}`, l.pay]], note); q.payC -= l.pay;
    if (l.pick) { q.from = q.to; c.w = l.w; c.kg = l.kg; c.st = 'wait'; delete c.cond; delete c.frg; } else { c.kg -= l.drop; c.st = 'aboard'; } q.to = l.to; q._h = 0; if (!c.legs.length) delete c.legs; Game.cabin(); Snd.play('cash'); Game.note(`Stop paid: ${money(pay)}. ${l.pick ? `Load the ${CABIN[c.w]} for ${LOC[q.to].name}` : `Next stop: ${LOC[q.to].name}`}`, 'good', 7); Career.save();
  },
  shake(q, h, dt) {
    const c = q.cb; if (c?.cond === undefined || c.st !== 'aboard') return; let e = 0; if (!h.contact) { const r = Math.abs(new T.Euler().setFromQuaternion(h.q, 'YXZ').z); e = (Math.max(0, r - .5) * 14 + Math.max(0, Math.abs(h.nz - 1) - .4) * 16) * dt; c._v = -h.v.y; } else if (c._v !== undefined) { e = Math.max(0, c._v - 1.8) * 14; c._v = undefined; }
    if (!e) return; c.cond = clamp(c.cond - e * c.frg, 0, 100); if (c.cond < 80 && !c._w) { c._w = 1; Game.note(`The ${CABIN[c.w]} ${/s$/.test(CABIN[c.w]) ? 'are' : 'is'} breaking. Fly gently`, 'warn'); }
  },
  // what the freight looks like in the bay: [box colour, height scale, material]
  look: { mail: [0xb9925a, .8], fish: [0xdfe8ec, .7], glass: [0x9cc4c8, 1.25], chicks: [0xe0c04a, .55], cash: [0x4c5560, .6], art: [0xc9a877, 1.3], cores: [0x8a8378, .5], ration: [0x6b6a48, .8], empty: [0x55604a, .9], ammo2: [0x4d5638, .7], instr: [0x33383c, .85], failed: [0x7a4a38, .85], servers: [0x23282c, 1.35], bulk: [0xa98a5c, 1.2], meds: [0xe8e8e4, .7], batt: [0x2f4d63, .7] }
};
Object.assign(CABIN, { fish: 'iced fish', glass: 'window glass', chicks: 'day-old chicks', cash: 'payroll boxes', art: 'museum pieces', cores: 'rock core samples', ration: 'fresh rations', empty: 'empty ration containers', instr: 'avionics units', failed: 'failed avionics units', servers: 'server racks', bulk: 'palletized freight', worn: 'worn parts for repair' });
TPL.push(...[
  // ---- early: a refurbished Black Hawk cabin is enough ----
  ['outback', 0, ['home', 'airport', 'millbrook'], ['pineflats', 'logging', 'stillwater', 'windfarm', 'bridge'], { cab: ['mail'], kg: [300, 900], stops: 2, n: 'Backcountry post round', w: 2 }],
  ['arrow', 0, ['harlan', 'depot'], ['millbrook', 'bridge', 'home', 'stillwater'], { cab: ['glass'], kg: [400, 1000], frg: 1, n: 'Window glass delivery', w: 1.6 }],
  ['calder', 0, ['port', 'stillwater'], ['airport', 'millbrook', 'depot'], { cab: ['fish'], kg: [400, 1200], timed: 1, n: 'Fresh catch express', w: 1.6 }],
  ['harlan', 0, ['harlan', 'home'], ['quarry', 'logging', 'windfarm', 'bridge'], { cab: ['tools', 'parts'], kg: [400, 1100], bk: ['worn'], n: 'Workshop exchange', w: 1.8 }],
  ['range', 0, ['airport', 'millbrook'], ['stillwater', 'pineflats', 'eagles'], { cab: ['chicks'], kg: [150, 400], frg: .8, timed: 1, n: 'Hatchery run', w: 1.3 }],
  // ---- Local Contractor ----
  ['calder', 1, ['airport', 'millbrook'], ['logging', 'quarry', 'pineflats', 'windfarm'], { cab: ['cash'], kg: [200, 500], stops: 2, timed: 1, n: 'Payroll run', w: 1.7 }],
  ['health', 1, ['airport', 'millbrook'], ['stillwater', 'eagles', 'pineflats', 'logging'], { cab: ['meds', 'food'], kg: [600, 1500], stops: 2, n: 'Clinic supply round', w: 1.8 }],
  ['heritage', 1, ['port', 'airport'], ['millbrook', 'harlan', 'home', 'eagles'], { cab: ['art'], kg: [300, 900], frg: 1.4, n: 'Museum transfer', w: 1.5 }],
  ['strata', 1, ['harlan', 'home', 'airport'], ['echo', 'heron', 'whitefang', 'carver'], { cab: ['tools', 'food'], kg: [400, 1000], bk: ['cores'], n: 'Survey camp exchange', w: 1.6 }],
  ['brigade', 1, ['brannock'], ['kestrel', 'mercy'], { cab: ['ration'], kg: [900, 2000], bk: ['empty'], n: 'Mess hall exchange', w: 1.7 }],
  // ---- mid game ----
  ['brigade', 2, ['brannock', 'kestrel'], ['sabre', 'vulture', 'anvil', 'mercy'], { cab: ['ammo2', 'ration'], kg: [1200, 3000], stops: 2, hot: 1, n: 'Outpost supply round', w: 2.2 }],
  ['navy', 2, ['port', 'airport'], ['carrier'], { cab: ['instr'], kg: [500, 1400], frg: 1.2, bk: ['failed'], n: 'Avionics exchange', w: 1.6 }],
  ['wind', 2, ['airport', 'harlan'], ['relay', 'windfarm'], { cab: ['servers', 'batt'], kg: [800, 1800], frg: 1, n: 'Relay station refit', w: 1.6 }],
  ['calder', 2, ['port', 'depot'], ['airport', 'harlan', 'quarry', 'pineflats'], { cab: ['bulk'], kg: [2500, 7500], n: 'Bulk bay freight', w: 2.2 }],
  ['outback', 2, ['airport', 'depot'], ['eagles', 'stillwater', 'pineflats', 'logging'], { cab: ['food', 'bulk'], kg: [2400, 6000], stops: 3, n: 'Winter relief round', w: 2 }],
  ['engineers', 3, ['brannock', 'harlan'], ['kestrel', 'anvil', 'vulture'], { cab: ['parts', 'batt'], kg: [3000, 8000], bk: ['worn'], hot: 1, n: 'Field workshop exchange', w: 2 }]
]);
