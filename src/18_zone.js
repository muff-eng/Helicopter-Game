// Hostile territory: militia outposts with live garrisons, the border warning, bounties, and the contracts that lead there
const FOES = LOCS.filter(l => l.foe).map(l => l.id);
// road used by a hostile column: out of the outpost toward friendly ground
const colPath = q => LOC[q.to].foe ? Ambient.path(q.to, q.from) : Ambient.path(q.from, q.to);
const Foe = {
  // standing garrison: heavy pieces, number of fighters, threat 1..4
  G: { viper: [['technical', 'technical'], 9, 1], scorpion: [['technical', 'bunker'], 10, 2], kiln: [['technical', 'mortar'], 9, 1], raven: [['bunker', 'technical'], 8, 2], jackal: [['technical', 'technical', 'technical'], 10, 2], cinder: [['bunker', 'bunker', 'mortar'], 11, 3], wolf: [['bunker', 'bunker', 'armor', 'technical', 'technical', 'mortar'], 14, 4],
    basilisk: [['bunker', 'bunker', 'technical', 'mortar'], 12, 4], mantis: [['bunker', 'technical'], 9, 3], hydra: [['technical', 'technical', 'technical', 'armor'], 12, 3], locust: [['bunker', 'technical', 'mortar'], 10, 3], gorgon: [['bunker', 'bunker', 'bunker', 'armor', 'armor', 'technical', 'mortar'], 15, 4], kraken: [['bunker', 'bunker', 'technical', 'mortar'], 12, 4] },
  THREAT: ['', 'Moderate', 'High', 'High', 'Extreme'], HOLD: 14, in: 0, t: 0,
  left(id) { return Math.max(0, ((Game.S?.foe || {})[id] || 0) - Career.abs()); },
  owed(id) { return Game.S.jobs.some(q => q.fight && !q.won && q.to === id); },
  live(id) { return Encounter.all.find(e => e.o.base && e.site.id === id); },
  // a place inside the camp that is clear of walls and pads
  place(s, R, r0 = 16) { for (let i = 0; i < 60; i++) { const a = rand() * TAU, d = lerp(r0, s.l.r - 10, Math.sqrt(rand())), x = s.lz.x + Math.cos(a) * d, z = s.lz.z + Math.sin(a) * d, y = World.hAt(x, z); if (!Col.hit(x, y + 1, z, R) && World.slope(x, z) < .3 && Math.abs(y - s.e) < 5) return [x, z]; } return [s.lz.x + 20, s.lz.z + 14]; },
  raise(id, job, tg) { const s = Sites.map[id], [k, n] = this.G[id], lv = job ? job.lvl : clamp(.5 + Career.tier() * .35, .5, 2.4); this.live(id)?.end(); return new Encounter(s, lv, { base: 1, at: V3(s.lz.x, 0, s.lz.z), n: Math.round(n * (.7 + lv * .16)) + (job ? 3 : 0), targets: [...k, ...(tg || [])], job }); },
  update(dt, h) {
    if (!h) return; if (Career.moved && Game.mode === 'fly') { Game.note(`The map is bigger now, so your aircraft is back at Ridgeway Field${Career.moved > 1 ? '. Contracts tied to old terrain were closed without penalty' : ''}`, 'good', 10); Career.moved = 0; } const d = Zone.d(h.p.x, h.p.z); if (!this.in && d > 0) { this.in = 1; if (!h.dead && Game.mode === 'fly' && !Game.showcase) { Game.note('You are crossing into hostile territory. Every outpost marked red will open fire', 'bad', 9); Snd.play('warn'); } } else if (this.in && d < -350) { this.in = 0; if (!h.dead) Game.note('Back over friendly ground', 'good', 5); }
    if ((this.t -= dt) > 0) return; this.t = .7; if (d < -3200) return; for (const id of FOES) { const l = LOC[id], D = hyp(h.p.x - l.x, h.p.z - l.z); if (D < 2150 && !this.live(id) && !this.left(id) && !this.owed(id)) this.raise(id); }
  },
  // the last defender is down
  clear(e) { const id = e.site.id, S = Game.S; (S.foe ||= {})[id] = Career.abs() + this.HOLD; if (e.o.job) return; const p = Math.round(2600 * this.G[id][2] * (1 + .12 * Career.tier()) / 100) * 100; Career.tx('contract', p, `Bounty, ${LOC[id].name}`); S.stats.camps = (S.stats.camps || 0) + 1; Game.note(`${LOC[id].name} is cleared. Bounty paid: ${money(p)}`, 'good', 8); Snd.play('cash'); Career.save(); },
  tag(id) { const l = this.left(id); return l ? `Cleared, quiet for ${Math.ceil(l)} h` : 'Garrison active'; }
};
bus.on('clear', e => { if (e.o.base) Foe.clear(e); });
// every contract that attacks someone now happens inside the zone; defence and resupply stay at the friendly outposts along its edge
{
  const near = ['viper', 'scorpion', 'raven', 'jackal', 'kiln', 'cinder'], ATK = { awacs: 1, sam: 1, jamesc: 1, mech: 1, column: 1, sof: 1, minelay: 1, mclear: 1, hunt: 1, high: 1, park: 1, ghost: 1, drones: 1, cstrike: 1, spot: 1, jump: 1, csar: 1, rope: 1 }, BASE = ['stonewall', 'frostline'];
  for (const t of TPL) {
    const [c, tier, F, To, k] = t, mil = c === 'brigade' || c === 'engineers'; if (k.fight > 1) { t[3] = k.fight === 3 ? ['scorpion', 'raven', 'cinder', 'wolf', 'kiln', 'jackal'] : near; t[2] = [...F, ...BASE]; continue; } if (!mil) { if (k.sp === 'drones') t[3] = ['viper', 'kiln', 'scorpion']; continue; }
    if (k.sp === 'csar') { t[2] = ['viper', 'scorpion', 'kiln', 'jackal', 'raven']; t[3] = [...To, 'stonewall', 'frostline']; } else if (ATK[k.sp]) { t[3] = k.sp === 'hunt' ? ['viper', 'raven', 'cinder', 'wolf', 'jackal'] : tier > 2 ? [...near, 'wolf'] : near; t[2] = [...new Set([...F, ...BASE])]; } else if (k.fight === 1 || k.hot && F.includes('brannock')) t[2] = [...F, ...BASE];
  }
  const AIRP = ['harrow', 'northgate', 'westmark', 'marlow'], AB = ['stonewall', 'frostline', 'holloway', 'garrick'];
  TPL.push(
    ['calder', 0, ['harrow'], ['fairhaven', 'port', 'harlan'], { g: ['crates', 'pallet', 'drums'], n: 'Air cargo transfer', w: 1.4 }], ['calder', 0, ['westmark', 'marlow'], ['ashford', 'meadow', 'quarry', 'logging', 'depot'], { g: ['crates', 'pallet', 'drums', 'cement'], n: 'Air cargo transfer', w: 1.4 }], ['outback', 0, ['northgate', 'copper'], ['norden', 'eagles', 'copper', 'stillwater'], { g: ['crates', 'drums', 'lumber', 'water'], n: 'North valley resupply', w: 1.2 }], ['arrow', 0, ['meadow', 'home', 'depot'], ['ashford', 'fairhaven', 'norden'], { g: ['cement', 'lumber', 'beams', 'crates'], n: 'Housing materials', w: 1.4 }],
    ['health', 1, AIRP, ['fairhaven', 'ashford', 'norden', 'millbrook', 'eagles', 'stillwater'], { cab: ['meds'], timed: 1, n: 'Airport medical courier', w: 1.3 }], ['charter', 1, [...AIRP, 'airport'], ['ashford', 'fairhaven', 'millbrook', 'norden', 'harlan', 'home'], { pax: 'travellers', np: [4, 14], n: 'Airport shuttle', w: 1.6 }], ['charter', 2, AIRP, AIRP, { pax: 'executives', lux: 1, n: 'Airport to airport charter', w: 1.2 }], ['arrow', 1, ['harlan', 'depot', 'meadow'], AIRP, { g: ['beams', 'cement', 'generator', 'pipes'], n: 'Terminal extension', w: 1.4 }], ['calder', 2, [...AIRP, 'port'], AIRP, { g: ['jeteng'], timed: 1, n: 'Grounded airliner', w: 1.5 }], ['calder', 2, AIRP, ['port', 'depot', 'harlan', 'meadow'], { g: ['container'], n: 'Air freight container', w: 1.6 }], ['harlan', 2, ['copper', 'harlan'], ['copper', 'harlan', 'northgate', 'quarry'], { g: ['dozer', 'transformer', 'gen2'], n: 'Copper mine lift', w: 1.4 }],
    ['brigade', 1, BASE, ['kestrel', 'mercy', 'brannock', 'stonewall', 'frostline'], { g: ['ammo', 'pallet', 'water', 'crates'], n: 'Air base supply run', w: 1.8 }], ['brigade', 1, AB, AB, { pax: 'troops', np: [6, 16], n: 'Air base rotation', w: 1.4 }], ['brigade', 2, BASE, ['vulture', 'sabre', 'anvil', 'mercy'], { g: ['ammo', 'fuelblad', 'pallet', 'medical'], hot: .8, n: 'Front line supply', w: 2 }], ['brigade', 2, AB, AB, { g: ['jeteng', 'radar', 'howitzer'], n: 'Squadron spares transfer', w: 1.6 }], ['engineers', 2, ['harlan', 'port'], AB, { g: ['container', 'gen2', 'dozer'], n: 'Air base expansion', w: 1.4 }], ['brigade', 3, ['port', 'stonewall'], ['stonewall', 'frostline', 'vulture'], { g: ['apc'], n: 'Armor for the front', w: 1.6 }], ['brigade', 4, ['stonewall', 'port'], ['stonewall', 'vulture', 'kestrel', 'frostline'], { g: ['mbt'], need: 'mag', n: 'Tank battalion lift', w: 2.4 }],
    ['navy', 2, ['carrier'], ['harrow', 'stonewall'], { pax: 'troops', np: [4, 14], n: 'Air wing transfer', w: 1 }]);
}
