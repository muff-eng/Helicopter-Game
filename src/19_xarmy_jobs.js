// Army vehicles as cargo, and the contracts that fly them
{
  const V = (id, n, s, m, o = {}) => { CARGO[id] = { n, s, m, fr: .45, tier: 2, hz: ARMY[id].hz, mk: b => armDraw(b, id), ...o }; }, H = { tier: 3, heavy: 1, fr: .3 };
  V('m3', 'M3 Bradley', [3.3, 2.9, 6.5], [26800, 27600], { ...H, steel: 1 }); V('stryker', 'Stryker carrier', [2.75, 2.75, 7.0], [16400, 17600], { ...H, steel: 1 }); V('strmgs', 'Stryker gun carrier', [2.75, 2.85, 7.0], [18300, 19200], { ...H, steel: 1, hl: 3.7 });
  V('hmgun', 'gun Humvee', [2.2, 2.35, 4.8], [2900, 3400]); V('hmtow', 'missile Humvee', [2.2, 2.3, 4.8], [3000, 3400]); V('hmadv', 'Avenger air defense vehicle', [2.2, 2.4, 4.9], [3700, 3950]); V('hmamb', 'Humvee ambulance', [2.2, 2.45, 4.9], [3300, 3600]);
  V('mrzr', 'MRZR scout buggy', [1.55, 1.8, 3.7], [880, 1150], { tier: 1, fr: .8 }); V('jltv', 'JLTV gun truck', [2.5, 2.9, 6.0], [6900, 7800]); V('lmtv', 'supply truck', [2.45, 2.8, 6.8], [9200, 11000], { ...H });
  V('mlrs', 'M270 rocket launcher', [3.0, 2.6, 6.95], [23800, 24900], { ...H, steel: 1 }); V('himars', 'HIMARS rocket launcher', [2.45, 2.75, 7.0], [13600, 15800], { ...H }); V('paladin', 'M109 Paladin', [3.15, 3.2, 6.9], [27400, 28800], { ...H, steel: 1, hl: 4.1 });
  V('m119', 'M119 light howitzer', [1.9, 1.3, 5.4], [1980, 2130], { fr: .7 }); const K = id => ({ grp: () => Kit.make(id).g, fr: .8, tier: 3, heavy: 1, hl: 5.6, bz: -1.05, off: 1.2 });
  V('uh60f', 'folded Black Hawk', [3.4, 3.4, 11.6], [5400, 5800], K('uh60f')); V('ah64f', 'folded Apache', [3.8, 3.6, 11.4], [5500, 6100], K('ah64f'));
  Object.assign(CARGO.mbt, { hl: 3.7, bz: -.3 }); Object.assign(CARGO.mbtw, { hl: 3.7, bz: -.3 }); CARGO.hmmwv.n = 'Humvee';
}
// ---------- bring the armor, then watch it win ----------
SPEC.push = {
  R: 1e9, c: q => LOC[q.from], CAP: 3,
  SETS: { light: [['hmgun', 'hmtow'], ['mrzr', 'jltv'], ['hmgun', 'hmadv', 'hmtow'], ['jltv', 'hmgun']], mid: [['stryker', 'strmgs'], ['stryker', 'jltv', 'hmtow'], ['himars', 'mrzr'], ['strmgs', 'lmtv']], heavy: [['mbt', 'm3'], ['mlrs', 'mrzr', 'hmgun'], ['paladin', 'mrzr', 'hmadv'], ['m3', 'ah64f'], ['mbt', 'uh60f']] },
  setup(q, k, r, lv) {
    const L = LOC[q.to], D = this2(LOC[q.from], L) / 1000, S = r.pick(this.SETS[k.set]), hv = k.set === 'heavy', e = Work.spot(L, 900, 1700, 26, .24); if (!e || !Sites.map[q.to].plane || !Sites.map[q.from].plane) return null;
    const kd = hv ? ['mbt', 'armor', 'mbt', 'technical', 'armor', 'mbt'] : k.set === 'mid' ? ['armor', 'technical', 'mbt', 'technical', 'armor'] : ['technical', 'technical', 'armor', 'technical'], n = Math.min(kd.length, 2 + lv), u = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + r(), R = 24 + r() * 34, x = Math.round(e[0] + Math.cos(a) * R), z = Math.round(e[1] + Math.sin(a) * R); if (World.hAt(x, z) > 1.5) u.push([x, z, 1, kd[i]]); }
    q.nv = { c: S.map(ty => ({ ty, m: Math.round(r.range(...CARGO[ty].m) / 10) * 10, r: r(), st: 'pad', dmg: 0 })), e, u, inf: 5 + lv * 2, tot: u.length }; q.dist = D; const kg = q.nv.c.reduce((a, c) => a + c.m, 0) / 1000; return 15000 + S.length * 5200 + kg * 420 + u.length * 3400 + S.length * D * 330;
  },
  desc(q, f, t) { const l = q.nv.c.map(c => CARGO[c.ty].n); return `A hostile column is dug in near ${t} and the brigade has nothing there that can stop it. Fly the ${l.slice(0, -1).join(', ')}${l.length > 1 ? ' and the ' : ''}${l[l.length - 1]} in from ${f}. Each one goes straight into action when it rolls off the ramp. The contract pays when the hostile force is gone, and more vehicles left standing means more money.`; },
  spawn(q, n, N) { SPEC.vip.spawn.call(this, q, n, N); n.u.forEach(p => { if (!p[2]) return; const t = Navy.unit(q, p[3], p[0], p[1], rand() * TAU); t.u = p; }); if (!n.ih) n.ih = 0; N.inf = Work.hostiles(q, ...n.e, Math.max(0, n.inf - n.ih), 40); N.a = []; n.c.forEach((c, i) => { if (c.st === 'done' && !c.ko) { const p = Vip.bay(q, i); this.deploy(q, N, c, i, p.x, p.z, p.yaw); } }); },
  deploy(q, N, c, i, x, z, yaw) { const L = N.L?.[i]; if (L && !L.gone) { const u = Army.from(L, { q }); if (N.L) N.L[i] = null; u.c = c; N.a.push(u); return u; } const u = Army.add(c.ty, x, z, yaw, { q }); u.c = c; N.a.push(u); return u; },
  tick(q, n, N, dt, h) {
    SPEC.vip.cars(q, n, N, dt, h); n.c.forEach((c, i) => { if (c.st === 'done' && N.L[i]) this.deploy(q, N, c, i); }); for (const t of N.u) if (t.hp <= 0 && t.u?.[2]) { t.u[2] = 0; Career.save(); } n.ih = n.inf - N.inf.filter(p => !p.dead).length; for (const u of N.a) if (u.hp <= 0 && !u.c.ko) { u.c.ko = 1; Career.save(); }
    // the brigade's mortars join in once the attack has been running for a while
    if (N.a.some(u => u.hp > 0) && !n.c.some(c => ['pad', 'bay', 'field'].includes(c.st))) { N.bt = (N.bt || 0) + dt; if (N.bt > 105) { if (!N.mo) { N.mo = 1; Game.note('Brigade: "Mortars are in range. Finishing this together."', 'good', 6); } N.ms = (N.ms || 0) - dt; if (N.ms < 0) { N.ms = 5 + rand() * 4; const l = [...N.u.filter(t => t.hp > 0), ...N.inf.filter(p => !p.dead)]; if (l.length) { const t = rand.pick(l), c = t.p || t, P = V3(c.x + (rand() - .5) * 7, 0, c.z + (rand() - .5) * 7); P.y = World.hAt(P.x, P.z) + .2; FX.explode(P, 1.5); Shots.splash(P, 13, 420, 1); } } } }
    const foe = N.u.some(t => t.hp > 0) || N.inf.some(p => !p.dead), up = n.c.filter(c => c.st !== 'lost' && !c.ko); if (!foe) { const k = n.c.reduce((a, c) => a + (c.st === 'lost' ? 0 : c.ko ? .45 : 1), 0) / n.c.length; if (n.c.some(c => c.st === 'done')) { for (const u of N.a) u.q = null; Navy.win(q, 'The column is destroyed', Math.max(.5, k), 'Vehicles lost'); } else if (!N.fr) { N.fr = 1; Navy.win(q, 'The column is destroyed', .55, 'Vehicles not delivered'); } return; }
    if (!up.length) { N.x = (N.x || 0) + dt; if (N.x > 90 || !Weapons.list(h).length) { Navy.end(q); Career.fail(q, 'the counterattack was stopped'); } }
  },
  end(q, N) { SPEC.vip.end(q, N); for (const u of N.a || []) u.q = null; },
  goal(q, h, G) { const n = q.nv, N = q._n; if (n.c.some(c => ['pad', 'field', 'bay'].includes(c.st)) || Game.job?.veh) return SPEC.vip.goal(q, h); const t = N?.u.find(t => t.hp > 0); return t ? G(t.p.x, t.p.z, `Support the attack: ${t.name}`, 60) : G(...n.e, 'Support the attack', 90); },
  parts(q, n) { const ab = n.c.filter(c => c.st === 'bay').map(c => CARGO[c.ty].n), up = n.c.filter(c => c.st === 'done' && !c.ko).length; return [[`Vehicles delivered ${n.c.filter(c => c.st === 'done').length} of ${n.c.length}`, 0], [ab.length ? `Aboard: ${ab.join(', ')}` : up ? `In action: ${up}` : 'Waiting on the apron', 0], [`Hostile vehicles ${n.u.filter(u => u[2]).length} of ${n.tot}`, 0]]; }
};
NAVY.push = 1; NAVY_WAR.push = 1; PLANE_SP.push = 1;
{
  const MI = ['frostline', 'stonewall', 'garrick', 'holloway', 'redrock', 'elmo'], ok = l => l.filter(id => LOC[id]), J = (t, from, to, o, w) => TPL.push(['brigade', t, ok(from), ok(to), { w, ...o }]), RG = ['skarn', 'mesa', 'kestra'], B = ['brannock', 'kestrel', ...MI], F = ['sabre', 'vulture', 'anvil', 'mercy', 'kestrel'];
  // Hercules: ramp to ramp
  const c = { air: ['c130'], fly: 1 }; J(2, MI, [...MI, ...RG], { ...c, g: ['hmgun', 'hmtow', 'hmadv', 'hmamb', 'mrzr'], n: 'Humvee rotation' }, 2.2); J(3, MI, [...MI, ...RG], { ...c, air: ['c17'], g: ['stryker', 'strmgs'], n: 'Stryker deployment' }, 2.4); J(3, MI, [...MI, ...RG], { ...c, g: ['himars'], timed: 1, n: 'HIMARS rapid move' }, 2.2); J(2, MI, [...MI, ...RG], { ...c, g: ['m119', 'howitzer'], n: 'Gun battery by air' }, 1.8); J(2, MI, [...MI, ...RG], { ...c, g: ['jltv', 'lmtv'], n: 'Truck company airlift' }, 1.8);
  J(2, MI, [...MI, ...RG], { sp: 'push', set: 'light', need: 'veh', air: ['c130', 'ch180'], n: 'Light armor to the fight' }, 3); J(3, MI, [...MI, ...RG], { sp: 'push', set: 'mid', need: 'veh', air: ['ch180'], n: 'Stryker assault' }, 3.2); J(4, MI, [...MI, ...RG], { sp: 'push', set: 'heavy', need: 'veh', air: ['ch180'], n: 'Heavy armor to the fight' }, 3.6);
  // CH-180L: straight into the outposts, under the magnet or in the bay
  const m = { need: 'mag' }; J(4, B, F, { ...m, g: ['m3', 'mlrs', 'paladin'], pm: .75, n: 'Tracked armor airlift' }, 3); J(4, B, F, { ...m, g: ['m3', 'mbt', 'paladin'], hot: .9, timed: 1, pm: .5, n: 'Reinforce the line' }, 3); J(3, B, F, { ...m, g: ['stryker', 'strmgs', 'himars', 'lmtv'], n: 'Wheeled armor airlift' }, 2.4); J(4, B, [...F, ...MI], { need: 'veh', air: ['ch180'], g: ['uh60f', 'ah64f'], n: 'Folded helicopter transport' }, 3);
  // slung under anything that can lift them
  J(1, B, F, { g: ['mrzr'], n: 'Scout buggy delivery' }, 1.5); J(1, B, F, { g: ['m119'], n: 'Light gun raid' }, 1.6); J(2, B, F, { g: ['hmgun', 'hmtow', 'hmamb', 'hmadv'], n: 'Humvee lift' }, 2); J(2, B, F, { g: ['hmgun', 'm119', 'hmtow'], hot: .9, timed: 1, n: 'Reinforcements under fire' }, 2); J(3, B, F, { g: ['jltv', 'howitzer'], n: 'Gun truck lift' }, 1.8);
}
CUST.brigade[2].push('mrzr', 'hmgun', 'm119');
