// VIP Vehicle Transport: collector cars from an international airport to the strip at Halcyon. A Hercules takes three in line, the CH-180L two
Object.assign(CARGO, {
  r8: { n: 'Audi R8', s: [1.98, 1.25, 4.45], m: [1560, 1620], fr: 1.5, car: 1, hz: [58, 2.5], mk: (b, r) => VEH.r8(b, [0x8b9197, 0x15171a, 0x9c1a16, 0x2c4f7c][r * 4 | 0]) },
  viper: { n: 'Dodge Viper', s: [1.98, 1.2, 4.5], m: [1540, 1600], fr: 1.5, car: 1, hz: [40, 2.5], mk: (b, r) => VEH.viper(b, ...[[0x15358f, 0xe9e9e4], [0x9c1512, 0xe9e9e4], [0x131517, 0xb9bcbf], [0xe0e0da, 0x15358f]][r * 4 | 0]) },
  stang: { n: 'Mustang fastback', s: [1.88, 1.33, 4.68], m: [1300, 1420], fr: 1.5, car: 1, hz: [33, 2], mk: (b, r) => VEH.stang(b, [0x1f3b2a, 0x1c2c4a, 0x7c1713, 0x17191b][r * 4 | 0]) }
});
Object.assign(VBAY, { r8: 1, viper: 1, stang: 1 }); Object.assign(NEED_TXT, { veh: 'Needs a clear bay and ramp for vehicles' }); PLANE_SP.vip = 1;
CUST.vance = ['Vance Private Collection', 'civ', []];
const Vw = q => q.sp === 'push' || q.sp === 'lift' ? 'vehicle' : 'car'; // what a contract calls its vehicles
const Vip = {
  // three free places in a row on the apron behind the parking stand, noses toward the aircraft
  row(s, W = 4.2) {
    const ky = W > 5 ? '_cv' : '_cr'; if (s[ky]) return s[ky]; const P = s.plane, c = Math.cos(P.yaw), n = Math.sin(P.yaw), at = (a, b) => ({ x: P.x + a * c + b * n, z: P.z - a * n + b * c, yaw: P.yaw }); let best = null; for (const [a, b] of [[0, 31], [-20, 27], [20, 27], [0, 40], [-27, 14], [27, 14], [-30, 30], [30, 30], [0, -34]]) { const l = [-1, 0, 1].map(i => at(a + i * W, b)); best ||= l; if (l.every(p => World.slope(p.x, p.z) < .07 && !Col.hit(p.x, World.top(p.x, p.z) + 1.2, p.z, 3.4))) return s[ky] = l; } return s[ky] = best;
  },
  bay: (q, i) => { const s = Sites.map[q.to], l = q.sp === 'push' ? Vip.row(s, 5.6) : s.vip || Vip.row(s); return l[i % l.length]; },
  at: (q, i) => Vip.row(Sites.map[q.from], q.sp === 'push' ? 5.6 : 4.2)[i % 3],
  // where this car should end up if we are parked at the right place, else null
  spot(L, h) { const q = L.vq, i = q.nv.c.indexOf(L.vc), p = this.bay(q, i); return hyp(p.x - h.p.x, p.z - h.p.z) < 270 ? p : null; },
  // no waiting vehicle of the contract fits in any more
  full: (h, wait) => h.vbs.length && wait.every(([, L]) => VBay.why(h, L)),
  // a car has finished driving: in (out = 0) or out of the aircraft. Then the next one moves
  done(h, L, out) {
    const q = L.vq, c = L.vc; if (!out) { VBay.put(h, L); Game.S.track = q.id; Snd.play('accept'); const n = VBay.more(h); Game.note(n ? `${VBay.name(L)} secured. ${VBay.name(n)} next` : `${VBay.name(L)} secured${h.vbs.length > 1 ? `. ${h.vbs.length} ${Vw(q)}s aboard` : ''}`, 'good'); Career.save(); if (n) VBay.start(h, n, 1); return; }
    VBay.free(h, L); const p = this.spot(L, h); if (p) { L.place(p.x, p.z, p.yaw); c.st = 'done'; c.dmg = L.dmg; Snd.play('accept'); const n = q.nv.c.filter(o => o.st === 'done').length, bad = c.dmg > 1.5; Game.note(`${VBay.name(L)} delivered${bad ? `, ${Math.round(100 - c.dmg)}% condition` : ', not a scratch'}. ${n} of ${q.nv.c.length}`, bad ? '' : 'good', 5); } else { c.st = 'field'; c.x = L.p.x; c.z = L.p.z; c.yaw = VBay.yaw(L); Game.note(`The ${VBay.name(L)} is on the ground`); }
    Career.save(); if (h.vb?.vc) VBay.start(h, h.vb, -1);
  }
};
SPEC.vip = {
  civ: 1, R: 1e9, c: q => LOC[q.from],
  setup(q, k, r) { const D = this2(LOC[q.from], LOC[q.to]) / 1000, M = ['r8', 'viper', 'stang'].sort(() => r() - .5), n = k.cars || 3; if (r() < .3) M[2] = M[0]; q.nv = { c: M.slice(0, n).map(ty => ({ ty, m: Math.round(r.range(...CARGO[ty].m) / 10) * 10, r: r(), st: 'pad', dmg: 0 })) }; q.dist = D; return 9000 + n * (5200 + D * 330); },
  desc(q, f, t) { const l = q.nv.c.map(c => CARGO[c.ty].n), a = l.map(n => (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n), n = l.length; return `${n > 1 ? `${['', '', 'Two', 'Three'][n]} cars have` : 'A car has'} just been shipped in to ${f}: ${n > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[n - 1] : a[0]}. Fly ${n > 1 ? 'them' : 'it'} to the private airstrip at ${t} for a wealthy investor. An airplane carries all three at once, the CH-180L two. Knocks and hard landings come off the fee.`; },
  spawn(q, n, N) {
    const s = Sites.map[q.from], row = [0, 1, 2].map(i => Vip.at(q, i)), h = Game.heli; N.L = n.c.map((c, i) => { if (c.st === 'lost') return null; const L = new Load(c.ty, c.m, c.r), p = c.st === 'done' ? Vip.bay(q, i) : c.st === 'field' && c.x !== undefined ? c : row[i % 3]; L.vc = c; L.vq = q; L.noh = 1; L.dmg = c.dmg; L.place(p.x, p.z, p.yaw || 0); L.rig.visible = false; return L; });
    N.L.forEach(L => { if (L?.vc.st !== 'bay') return; if (h.pf.veh && VBay.room(h, L)) VBay.put(h, L); else L.vc.st = 'pad'; }); const e = row[2], y = e.yaw, m = People.make(q.sp === 'push' || q.sp === 'lift' ? 'soldier' : 'worker', e.x + Math.cos(y) * 3.4, e.z - Math.sin(y) * 3.4, { busy: 1 }); m.q = q; m.yaw = y + PI / 2; N.pp.push(m);
  },
  cars(q, n, N, dt, h) {
    n.c.forEach((c, i) => {
      const L = N.L[i]; if (!L || c.st === 'done' || c.st === 'lost') return; if (L.rig.visible) L.rig.visible = false; L.pl?.removeFromParent();
      if (c.st === 'bay') {
        if (h.dead) { VBay.free(h, L); L.dmg = 100; L.dead = 60; } else if (L.held !== h && L.held?.ac === h.ac && h.pf.veh && VBay.room(h, L)) VBay.put(h, L); else if (L.held !== h) { L.held = null; const p = Vip.at(q, i); L.place(p.x, p.z, p.yaw); c.st = 'pad'; Game.note(`The ${VBay.name(L)} was left behind at ${LOC[q.from].name}`, 'warn', 6); }
        else { const e = _eu.setFromQuaternion(h.q, 'YXZ'); L.dmg = Math.min(100, L.dmg + (Math.max(0, Math.abs(h.nz - 1) - .95) * 24 + Math.max(0, Math.abs(e.z) - 1.1) * 9) * dt); if (L.dmg > 4 && !N.w) { N.w = 1; Game.note(`The ${Vw(q)}s are pulling at their chains. Fly it gently`, 'warn', 5); } }
      } else if (c.st === 'field' && !L.held) { c.x = L.p.x; c.z = L.p.z; }
      c.dmg = L.dmg; if (L.dmg >= 85) { c.st = 'lost'; if (L.held) VBay.free(h, L); c.st = 'lost'; L.dead = 60; FX.smoke(L.p, 2, .8); Game.note(`The ${VBay.name(L)} is a write-off`, 'bad', 7); Career.save(); }
    });
  },
  tick(q, n, N, dt, h) {
    SPEC.vip.cars(q, n, N, dt, h); const T1 = LOC[q.to]; if (!N.inv && hyp(h.p.x - T1.x, h.p.z - T1.z) < 1500) { N.inv = 1; const p = Vip.bay(q, 0), f = V3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)); for (let i = 0; i < 3; i++) { const m = People.make('civ', p.x + f.x * 4.4 + f.z * (i * 1.3 + 3.2), p.z + f.z * 4.4 - f.x * (i * 1.3 + 3.2), { busy: 1 }); m.q = q; m.yaw = p.yaw + PI; N.pp.push(m); } }
    if (Game.job?.veh || n.c.some(c => c.st !== 'done' && c.st !== 'lost')) return; const ok = n.c.filter(c => c.st === 'done'); if (!ok.length) { Navy.end(q); Career.fail(q, 'every car was written off'); return; }
    const k = ok.reduce((a, c) => a + (c.dmg < 1.5 ? 1 : 1 - Math.min(.7, c.dmg / 100 * 1.1)), 0) / n.c.length; Navy.win(q, ok.length > 1 ? 'Cars delivered' : 'Car delivered', k, ok.length < n.c.length ? 'A car was lost' : 'Scratches and dents');
  },
  end(q, N) { const h = Game.heli; for (const L of N.L || []) { if (!L) continue; if (L.held && h?.vbs.includes(L)) VBay.free(h, L); if (Game.job?.L === L) VBay.end(); L.vq = L.vc = null; L.noh = 0; if (!L.dead) L.dead = q.won ? 240 : 25; } },
  goal(q, h) {
    const n = q.nv, N = q._n, J = Game.job?.veh && Game.job.L.vq === q ? Game.job : null, ab = h.vbs.filter(L => L.vq === q).length, wait = n.c.map((c, i) => [c, N?.L[i]]).filter(([c, L]) => (c.st === 'pad' || c.st === 'field') && L), out = J ? J.dir < 0 : ab && (Vip.full(h, wait) || !wait.length || !h.contact && hyp(h.p.x - LOC[q.to].x, h.p.z - LOC[q.to].z) < 2500), s = Sites.map[out ? q.to : q.from];
    const c = out ? Vip.bay(q, 0) : wait[0]?.[1].p || s.plane, near = hyp(c.x - h.p.x, c.z - h.p.z), w = Vw(q), t = out ? ab > 1 ? `Unload the ${w}s` : `Unload the ${w}` : wait.length > 1 && (h.pf.plane || w !== 'car') ? `Load the ${w}s` : `Load the ${wait[0] ? CARGO[wait[0][0].ty].n : 'car'}`; if (h.pf.plane && !(h.contact && near < 240)) return { ...Plane.guide(h, s), t, k: 'cabin', site: s }; const z = !h.pf.plane && out && s.pads?.lz?.[0] || (!h.pf.plane ? { x: s.plane.x, z: s.plane.z } : c); return { x: z.x, z: z.z, y: World.top(z.x, z.z), r: h.pf.plane ? 8 : 16, t, k: h.pf.plane ? 'pick' : 'cabin', site: s };
  },
  parts(q) { const n = q.nv, ab = n.c.filter(c => c.st === 'bay').map(c => CARGO[c.ty].n), low = Math.min(...n.c.filter(c => c.st !== 'lost').map(c => 100 - c.dmg)); return [[`Cars delivered ${n.c.filter(c => c.st === 'done').length} of ${n.c.length}`, 0], [ab.length ? `Aboard: ${ab.join(', ')}` : 'Waiting on the apron', 0], ...(low < 98.5 ? [[`Condition ${Math.round(low)}%`, 0]] : [])]; }
};
NAVY.vip = 1;
TPL.push(['vance', 2, ['harrow', 'northgate', 'marlow', 'westmark'], ['halcyon'], { sp: 'vip', need: 'veh', air: ['c130'], w: 3.4, n: 'VIP vehicle transport' }], ['vance', 2, ['westmark', 'marlow'], ['halcyon'], { sp: 'vip', need: 'veh', air: ['c130', 'ch180'], w: 3, n: 'VIP vehicle transport' }]);
