// Heavy airlift: contracts for the C-17, from a whole armored platoon in one bay to a freight run through defended airspace
Object.assign(NEED_TXT, { laser: 'Needs the FORT laser and flak turrets', mq: 'Needs the MQ-84K', reach: 'Needs the drone center' });
Object.assign(Vip, {
  // places side by side behind the parking stand. The first one is in the middle, so each vehicle can leave past empty ones
  line(s, n, W = 5.4) {
    const ky = `_l${n}_${W}`; if (s[ky]) return s[ky]; const P = s.plane, c = Math.cos(P.yaw), k = Math.sin(P.yaw), at = (a, b) => ({ x: P.x + a * c + b * k, z: P.z - a * k + b * c, yaw: P.yaw }); let best = null, bs = -1;
    for (const [a, b] of [[0, 34], [0, 40], [0, 46], [-12, 38], [12, 38], [-22, 34], [22, 34], [-34, 26], [34, 26], [-36, 12], [36, 12], [0, -44]]) { const l = Array.from({ length: n }, (_, i) => at(a + (i + 1 >> 1) * (i % 2 ? 1 : -1) * W, b)), g = l.filter(p => World.slope(p.x, p.z) < .08 && !Col.hit(p.x, World.top(p.x, p.z) + 1.2, p.z, 3)).length; if (g > bs) { bs = g; best = l; } if (g === n) break; } return s[ky] = best;
  }
});
{ const at = Vip.at, bay = Vip.bay, W = q => q.nv.c.some(c => CARGO[c.ty].s[2] > 9) ? 6 : 5.4; Vip.at = (q, i) => q.sp === 'lift' ? Vip.line(Sites.map[q.from], Math.max(3, q.nv.c.length), W(q))[i] : at(q, i); Vip.bay = (q, i) => q.sp === 'lift' ? Vip.line(Sites.map[q.to], Math.max(3, q.nv.c.length), W(q))[i] : bay(q, i); }
SPEC.lift = {
  ...SPEC.vip, civ: 1,
  SETS: {
    armor: [['mbt', 'mbt'], ['mbt', 'm3', 'hmgun', 'hmtow'], ['mbt', 'jltv', 'hmadv'], ['m3', 'm3', 'hmgun', 'hmtow'], ['paladin', 'paladin', 'hmgun'], ['mlrs', 'm3', 'hmgun', 'hmadv']],
    wheels: [['stryker', 'stryker', 'strmgs'], ['strmgs', 'stryker', 'hmgun', 'hmtow'], ['himars', 'himars', 'lmtv', 'lmtv'], ['stryker', 'himars', 'lmtv', 'hmamb']],
    folded: [['uh60f', 'uh60f'], ['ah64f', 'ah64f'], ['uh60f', 'ah64f']],
    column: [['hmgun', 'hmgun', 'hmtow', 'hmtow', 'hmadv', 'hmamb'], ['lmtv', 'lmtv', 'hmgun', 'hmtow', 'hmamb'], ['hmgun', 'hmtow', 'hmadv', 'hmadv', 'm119', 'm119'], ['jltv', 'hmtow', 'hmgun', 'mrzr', 'mrzr']]
  },
  setup(q, k, r) { if (!Sites.map[q.from].plane || !Sites.map[q.to].plane) return null; const D = this2(LOC[q.from], LOC[q.to]) / 1000, S = r.pick(this.SETS[k.set]); q.nv = { c: S.map(ty => ({ ty, m: Math.round(r.range(...CARGO[ty].m) / 10) * 10, r: r(), st: 'pad', dmg: 0 })), k: k.set }; q.dist = D; const t = q.nv.c.reduce((a, c) => a + c.m, 0) / 1000; return 9000 + S.length * 2600 + t * 1250 + D * (420 + t * 45); },
  desc(q, f, t) { const n = {}; for (const c of q.nv.c) n[c.ty] = (n[c.ty] || 0) + 1; const N = ['', '', 'two', 'three', 'four'], P = s => /y$/.test(s) ? s.slice(0, -1) + 'ies' : s + 's', l = Object.entries(n).map(([k, m]) => m > 1 ? `${N[m]} ${P(CARGO[k].n)}` : `${/^[AEIOU]|^M[\dR]/.test(CARGO[k].n) ? 'an' : 'a'} ${CARGO[k].n}`), s = l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0], w = wt(q.nv.c.reduce((a, c) => a + c.m, 0)); return `${{ armor: 'An armored platoon is moving', wheels: 'A Stryker brigade is moving', folded: 'An aviation unit is moving its helicopters', column: 'A convoy is needed on the other side of the mountains' }[q.nv.k]}: ${s}, ${w} in all. Park at ${f}, load everything in one go and fly it to ${t}. Narrow vehicles ride two abreast. They are chained down, so fly smoothly: damage comes off the fee.`; },
  tick(q, n, N, dt, h) {
    SPEC.vip.cars(q, n, N, dt, h); if (Game.job?.veh || n.c.some(c => c.st !== 'done' && c.st !== 'lost')) return; const ok = n.c.filter(c => c.st === 'done'); if (!ok.length) { Navy.end(q); Career.fail(q, 'every vehicle was written off'); return; }
    const k = ok.reduce((a, c) => a + (c.dmg < 1.5 ? 1 : 1 - Math.min(.7, c.dmg / 100 * 1.1)), 0) / n.c.length; Navy.win(q, 'Vehicles delivered', k, ok.length < n.c.length ? 'A vehicle was lost' : 'Damage on the way');
  },
  parts(q) { return SPEC.vip.parts(q).map(([t, k]) => [t.replace('Cars', 'Vehicles'), k]); }
};
NAVY.lift = PLANE_SP.lift = 1;
// ---------- contested airlift: launchers along the way and attack drones that go for the aircraft ----------
SPEC.gaunt = {
  R: 1e9, c: q => LOC[q.from],
  setup(q, k, r, lv) {
    const F = LOC[q.from], L = LOC[q.to], dx = L.x - F.x, dz = L.z - F.z, s = [], n = lv > 2 ? 3 : 2; if (!Sites.map[q.from].plane || !Sites.map[q.to].plane || hyp(dx, dz) < 9000) return null; for (let i = 0; i < n; i++) { const t = lerp(.34, .72, n > 1 ? i / (n - 1) : 0), p = Ops.spot(F.x + dx * t, F.z + dz * t, 250, 1100, 12, .4); if (p) s.push([Math.round(p[0]), Math.round(p[1]), 1]); } if (!s.length) return null;
    q.dist = hyp(dx, dz) / 1000; q.cb = { w: r.pick(['ammo2', 'ration', 'batt']), kg: Math.round(r.range(...k.kg) / 10) * 10, st: 'wait' }; q.nv = { s, n: 6 + lv * 2, k: 0, out: 0 }; return 30000 + s.length * 6500 + q.nv.n * 1400 + q.cb.kg * 1.6 + q.dist * 900;
  },
  desc: (q, f, t) => `${t} is cut off and needs ${wt(q.cb.kg)} of ${CABIN[q.cb.w]}. The direct way there from ${f} crosses ${q.nv.s.length} missile sites, and attack drones will come for you. The laser and the flak turret work on their own, and flares and chaff help. Going around the sites costs time and nothing else.`,
  spawn(q, n, N) { for (const s of n.s) if (s[2]) Navy.site(q, s); N.w = 9; },
  tick(q, n, N, dt, h) {
    Navy.sites(N, dt, h.dead ? [] : [h]); const F = LOC[q.from], L = LOC[q.to], up = q.cb.st === 'aboard' && !h.contact && !h.dead, D = hyp(L.x - F.x, L.z - F.z), a = hyp(h.p.x - F.x, h.p.z - F.z), b = hyp(h.p.x - L.x, h.p.z - L.z), live = N.u.filter(t => t.k === 'quad' && t.hp > 0 && !t.gone);
    // three or four at a time, out of the sun ahead of the aircraft
    if (up && a > 2600 && b > 3400 && !live.length && n.k + n.out < n.n && (N.w -= dt) < 0) { N.w = 16 + rand() * 10; const m = Math.min(n.n - n.k - n.out, 3 + (rand() < .5 ? 1 : 0)), v = Math.atan2(-h.v.x, -h.v.z) + (rand() - .5) * 1.1; for (let i = 0; i < m; i++) { const R = 3000 + i * 170, x = h.p.x - Math.sin(v) * R + (i - 1) * 130, z = h.p.z - Math.cos(v) * R, t = Navy.unit(q, 'quad', x, z, 0, { y: Math.max(World.surf(x, z) + 60, h.p.y + (rand() - .5) * 120) }); t.v = V3(); } Game.note(`${m} attack drones, ${['ahead', 'ahead and to the left', 'ahead and to the right'][Math.abs(wrapA(v - h.yaw)) < .2 ? 0 : wrapA(v - h.yaw) > 0 ? 1 : 2]}`, 'warn', 5); Snd.play('warn'); }
    for (const t of N.u) { if (t.k !== 'quad' || t.gone) continue; if (t.hp > 0) { const d = h.p.distanceTo(t.p), e = V3().copy(h.p).addScaledVector(h.v, clamp(d / 150, 0, 9)).sub(t.p).normalize(); t.v.lerp(e.multiplyScalar(62), 1 - Math.exp(-1.1 * dt)); t.p.addScaledVector(t.v, dt); t.p.y = Math.max(t.p.y, World.surf(t.p.x, t.p.z) + 12); t.obj.position.copy(t.p); t.obj.rotation.set(-.2, Math.atan2(-t.v.x, -t.v.z), Math.sin(N.t * 2 + t.p.x) * .12, 'YXZ'); if (d < 17) { t.gone = 1; t.hp = 0; t.obj.visible = false; n.out++; FX.explode(t.p, 1.6); h.hurt(rand.pick(['fuselage', 'engine', 'tail']), 9 + rand() * 7, 'an attack drone'); Weapons.jolt?.(1.2, V3(0, 1, 0)); Game.note('A drone got through and hit the aircraft', 'bad', 5); } else if (up && t.past !== undefined && d > t.past + 900) { t.gone = 1; t.hp = 0; t.obj.visible = false; n.k++; } t.past = Math.min(t.past ?? 1e9, d); } else { t.vy = (t.vy || 0) - 9 * dt; t.p.y += t.vy * dt; t.obj.position.copy(t.p); t.obj.rotation.z += dt * 5; if (t.p.y < World.surf(t.p.x, t.p.z)) { t.gone = 1; n.k++; FX.explode(t.p, 1); t.obj.visible = false; t.burn = 0; } } } void D;
  },
  off(q) { if (!q._n) Navy.spawn(q); Navy.win(q, 'Supplies are through'); Game.cabin(); },
  goal(q, h) { const s = Sites.map[q.cb.st === 'aboard' ? q.to : q.from]; return { ...Plane.guide(h, s), t: `${q.cb.st === 'aboard' ? 'Unload' : 'Load'} the ${CABIN[q.cb.w]}`, k: 'cabin', part: 'cb', site: s }; },
  parts(q, n, N) { const l = N ? N.u.filter(t => t.k === 'quad' && t.hp > 0 && !t.gone).length : 0; return [[q.cb.st === 'aboard' ? `${wt(q.cb.kg)} aboard` : `${wt(q.cb.kg)} to load`, 0], [`Missile sites on the way: ${n.s.filter(s => s[2]).length}`, 0], [l ? `Drones closing in: ${l}` : 'No drones in sight', 0]]; }
};
NAVY.gaunt = NAVY_WAR.gaunt = PLANE_SP.gaunt = 1;
{
  // everything a Hercules is asked for, short of the work only its own packages can do
  for (const t of TPL) { const o = t[4]; if (o.air?.includes('c130') && !['moab', 'pods', 'radar'].includes(o.need)) o.air = [...o.air, 'c17']; else if (o.sp === 'push' && !o.air.includes('c17')) o.air = [...o.air, 'c17']; }
  const ok = l => l.filter(id => LOC[id]), MI = ok(['frostline', 'stonewall', 'garrick', 'holloway', 'redrock', 'elmo']), RG = ok(['skarn', 'mesa', 'kestra']), IN = ok(['airport', 'northgate', 'harrow', 'marlow', 'westmark']), FO = ok(['viper', 'scorpion', 'raven', 'jackal', 'cinder', 'wolf', 'kiln', 'basilisk', 'mantis', 'hydra', 'locust', 'gorgon']), J = (c, t, f, to, o, w) => TPL.push([c, t, f, to, { air: ['c17'], w, ...o }]);
  J('brigade', 4, MI, [...MI, ...RG], { sp: 'lift', need: 'veh', set: 'armor', n: 'Armored platoon airlift' }, 3.6); J('brigade', 4, MI, [...MI, ...RG], { sp: 'lift', need: 'veh', set: 'wheels', n: 'Stryker brigade airlift' }, 3.2); J('brigade', 4, MI, [...MI, ...RG], { sp: 'lift', need: 'veh', set: 'folded', n: 'Folded helicopter airlift' }, 3.2); J('brigade', 4, MI, [...MI, ...RG], { sp: 'lift', need: 'veh', set: 'column', n: 'Convoy in one flight' }, 3);
  J('brigade', 4, MI, [...MI, ...RG], { g: ['mbt'], fly: 1, timed: 1, pm: .6, n: 'Abrams rapid deployment' }, 2.6); J('brigade', 4, MI, MI, { cab: ['ammo2', 'parts', 'batt'], kg: [34000, 72000], n: 'Theater resupply' }, 2.8); J('brigade', 4, MI, MI, { pax: 'troops', np: [78, 102], n: 'Battalion deployment' }, 2);
  J('calder', 4, IN, [...IN, ...RG], { cab: ['bulk'], kg: [32000, 74000], n: 'Outsize freight charter' }, 2.8); J('calder', 4, IN, [...IN, ...RG], { cab: ['servers', 'instr'], kg: [16000, 34000], frg: .5, n: 'Data center move' }, 2); J('rescue', 4, RG, IN, { pax: 'evacuees', np: [80, 102], timed: 1, n: 'Regional evacuation' }, 2);
  J('brigade', 4, MI, [...MI, ...RG], { sp: 'gaunt', need: 'laser', kg: [26000, 60000], n: 'Contested airlift' }, 4);
  J('brigade', 4, MI, FO, { fight: 3, pm: 1.9, need: 'reach', n: 'Stand-off drone raid' }, 3.4); J('brigade', 4, MI, FO, { sp: 'park', pm: 1.9, need: 'reach', n: 'Long-range armor hunt' }, 3); J('brigade', 4, MI, FO, { sp: 'sam', pm: 1.9, need: 'mq', n: 'Unmanned air defense strike' }, 3.4); J('brigade', 4, MI, FO, { fight: 3, pm: 1.9, need: 'mq', n: 'Delta wing strike' }, 3.2); J('brigade', 4, MI, FO, { fight: 3, pm: 1.9, need: 10, n: 'Mothership fire support' }, 3);
}
