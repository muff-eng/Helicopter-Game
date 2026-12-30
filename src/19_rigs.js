// CH-180L rigs: vehicles in the cargo bay, the 155 mm gun that lives indoors, and JATO

// what fits through the ramp. 1 drives itself in and out, 2 is pulled in on the cargo winch
const VBAY = { mbt: 1, apc: 1, lav: 1, hmmwv: 1, pickup: 1, dozer: 1, mbtw: 2, howitzer: 2 };
// Which vehicles an aircraft may take, on top of its payload rating
const Fit = {
  // what the real cargo hook is rated for (kg), whatever the engines could pull. Types not listed are held by payload alone
  HOOK: { mh60r: 2722, uh60: 4082, v22: 6804, ch47: 11793, ch53: 16329 }, cap: ac => ac.type === 'oh58' ? packOf(ac)?.id === 'ex' ? 1361 : 907 : Fit.HOOK[ac.type] ?? 1e9,
  // tracked and wheeled armor: only the big two have the floor for it
  ARMOR: ['mbt', 'mbtw', 'm3', 'stryker', 'strmgs', 'apc', 'lav', 'mlrs', 'paladin'],
  bay(t, ty) { return t === 'c130' && this.ARMOR.includes(ty) ? `The C-130 takes light vehicles and trucks only. The ${CARGO[ty].n} needs a bigger aircraft` : null; },
  // contracts accepted before these limits existed can still be finished
  old: L => { const q = L.q0 || L.vq; return !!q && !q.fit; }, max: (h, L) => Fit.old(L) ? Math.max(h.pf.hookMax, h.pf.hookOld) : h.pf.hookMax,
  // heaviest vehicle a type can move, for the encyclopedia
  most(t, P) { if (P.veh) return t === 'c130' ? 'Trucks and light vehicles, inside' : 'Main battle tank, inside'; if (AIR[t].plane) return 'None in this fit'; const l = Object.keys(VBAY).filter(v => !CARGO[v].car && CARGO[v].m[0] <= P.hookMax).sort((a, b) => CARGO[b].m[0] - CARGO[a].m[0]); return l.length ? `${CARGO[l[0]].n[0].toUpperCase() + CARGO[l[0]].n.slice(1)}, on the hook` : 'None'; }
};
const VBay = {
  get geo() { const a = Game.heli?.ac; return a?.type === 'c17' ? a.up.fort ? [6.8, 12.55, 1.63] : [6.2, 11.95, 1.63] : a?.type === 'c130' ? a.up.sup ? [6.93, 10.93, 1.05] : [4.9, 8.9, 1.05] : [4.95, 10.42, 1.47]; }, get EDGE() { return this.geo[0]; }, get FOOT() { return this.geo[1]; }, get FL() { return this.geo[2]; }, get REACH() { return Game.heli?.pf.plane ? 80 : 60; }, // ramp hinge line and foot, aft of the centre of gravity, and the height of the bay floor
  // where a vehicle's middle sits when it is stowed: a tank hangs its gun forward, so it rides near the ramp
  // cars ride one behind the other in an airplane, the third with its back wheels on the closed ramp
  // the bay as a box: front wall aft of the centre of gravity, clear width and height, and how many vehicles the chains are for. Any new aircraft only needs a line here
  BAY: { c130: { f: -6.98, sup: -9.5, w: 3.12, h: 2.95, n: 3 }, c17: { f: -14.6, sup: -19.5, w: 5.3, h: 3.7, n: 10, two: 2.55, ov: 2.7 }, ch180: { f: -7.05, w: 4.9, h: 4, n: 2 } }, bay(h = Game.heli) { const B = this.BAY[h?.ac.type] || this.BAY.ch180; return { ...B, f: (h?.ac.up?.sup || h?.ac.up?.fort) && B.sup || B.f }; },
  // two: a floor wide enough for vehicles up to this width to ride side by side, ov: how far the last one may stand on the closed ramp
  lay(h, L) { const B = this.bay(h), l = h.vbs.includes(L) ? h.vbs : [...h.vbs, L]; let z = B.f, r = null; for (const v of l) { const w = v.s[2], nar = v.s[0] <= B.two; if (nar && r && r.one && w <= r.w + .5) { r.one = 0; if (v === L) return [1.32, r.z + w / 2, Math.max(z, r.z + w)]; z = Math.max(z, r.z + w + .3); continue; } r = { z, w, one: nar }; if (v === L) return [nar ? -1.32 : 0, z + w / 2, z + w]; z += w + .3; } return [0, 0, 0]; }, bx(L) { const h = Game.heli; return this.bay(h).two ? this.lay(h, L)[0] : 0; },
  // short vehicles are chained one behind the other from the front wall. A long one gets the bay to itself, in the middle
  solo(h, L) { return !this.bay(h).two && !CARGO[L.type].car && L.s[2] > (this.EDGE - this.bay(h).f) * .5; },
  bz(L) { const h = Game.heli, B = this.bay(h), n = CARGO[L.type]; if (B.two) return this.lay(h, L)[1]; if (this.solo(h, L)) { const c = (B.f + this.EDGE) / 2; return n.bz ?? clamp(0, Math.min(c, B.f + L.s[2] / 2 + .1), Math.max(c, this.EDGE - L.s[2] / 2)); } let z = B.f; for (const v of h.vbs) { if (v === L) break; z += v.s[2] + .16; } return z + L.s[2] / 2; },
  room(h, L) { if (!h.vb) return true; const B = this.bay(h), l = [...h.vbs, L]; if (B.two) return l.length <= B.n && this.lay(h, L)[2] <= this.EDGE + B.ov; const c = l.every(v => CARGO[v.type].car); return l.length <= B.n && !l.some(v => this.solo(h, v)) && l.reduce((a, v) => a + v.s[2] + .16, 0) <= this.EDGE - B.f + (c && h.pf.plane ? 3.6 : .2); },
  // the next car of the same contract that still fits
  more(h) { if (!h.vb?.vc) return null; const q = h.vb.vq, L = q.sp === 'lift' ? this.first(q) : this.near(h, q); return L && !this.why(h, L) ? L : null; }, first(q) { return q._n?.L.find((L, i) => L && !L.held && ['pad', 'field'].includes(q.nv.c[i].st)) || null; },
  // another vehicle waiting behind the ramp that would still fit
  next(h) { if (!h.vb || h.vb.vc || h.vb.tst === 2) return null; const L = this.near(h); return L && L.p.distanceTo(h.p) < 45 && this.loc(h, L).z > 0 && !this.why(h, L) && !(L.q0 && h.vb.q0 && L.q0 !== h.vb.q0) ? L : null; },
  half: L => CARGO[L.type].hl || L.s[2] / 2, name: L => CARGO[L.type].n,
  near(h = Game.heli, q) { let b = null, bd = this.REACH; for (const L of Load.all) { if (!VBAY[L.type] || L.held || L.gone || L.dead || L.vc?.st === 'done' || q && L.vq !== q || L.v.length() > .5 || Math.abs(L.p.y - h.p.y) > 9) continue; const d = hyp(L.p.x - h.p.x, L.p.z - h.p.z); if (d < bd) { bd = d; b = L; } } return b; },
  why(h, L) { const p = h.pf, on = h.vbs.reduce((a, v) => a + v.mass, 0); if (!p.veh) return h.ac.type === 'ch180' ? 'Only the transport fit leaves the bay and ramp clear for a vehicle' : 'Too big for this aircraft'; const B = this.bay(h), s = CARGO[L.type], nf = !Fit.old(L) && Fit.bay(h.ac.type, L.type); if (nf) return nf; if (L.s[0] > B.w || (s.th || L.s[1]) > B.h) return `The ${this.name(L)} is too ${L.s[0] > B.w ? 'wide' : 'tall'} for this bay`; if (!this.room(h, L)) return h.vbs.length > 1 ? 'The bay is full' : `No room left behind the ${this.name(h.vb)}`; if (h.ac.cabinKg > on + 1) return 'Empty the bay before loading a vehicle'; if (L.mass + on > p.cabin) return `The ${this.name(L)} is ${wt(L.mass)}: over the ${wt(p.cabin)} bay limit`; if (L.mass + on + (h.load ? h.load.mass * EXT : 0) > p.pay) return 'That would exceed the payload limit'; return null; },
  // the load key: returns 1 when it has dealt with it
  key(h) {
    if (h.vb) { const n = this.more(h) || this.next(h); n ? this.start(h, n, 1) : this.start(h, h.vb, -1); return 1; } const g = Army.near(h); let L = this.near(h); if (!L && g) L = Army.back(g); if (L?.vq?.sp === 'lift') L = this.first(L.vq) || L; if (!L || !h.pf.veh && h.ac.type !== 'ch180') return 0; const cab = Game.S.jobs.find(q => { const P = q.cb || q.px; return P && (P.st === 'wait' && Game.onPad(Sites.map[q.from]) || P.st === 'aboard' && Game.dropPad(q)); }); if (cab && !(L.q0?.id === Game.S.track && !h.ac.cabinKg)) return 0;
    const w = this.why(h, L); if (w) { Game.note(w, 'bad'); Snd.play('deny'); return 1; } this.start(h, L, 1); return 1;
  },
  loc(h, L) { return L.p.clone().sub(h.p).applyQuaternion(_q.copy(h.q).invert()); },
  start(h, L, dir) {
    const out = this.FOOT + this.half(L) + 1.4, W = [], w2 = VBAY[L.type] === 2; if (dir > 0) { const a = this.loc(h, L); L.held = h; L.sleep = false; L.rig.visible = false; L.pl?.removeFromParent(); if (a.z < out - 1.5) { const s = a.x < 0 ? -1 : 1, X = (h.pf.fan ? 6.4 : 4.2) + L.s[0] / 2 + 1.2; if (Math.abs(a.x) < X || a.z < -4) W.push([s * Math.max(X, Math.min(Math.abs(a.x), 16)), Math.min(a.z, 4)]); W.push([s * X, Math.max(a.z, 5)]); } W.push([0, out]); }
    else { const q = L.q0, d = L.vc ? Vip.spot(L, h) : q && Game.drop(q); W.push([0, out]); if (L.vc && !d) W.push([(h.vbs.length % 3 - 1) * 4.6, out + 9]); if (d && !w2 && (L.vc || hyp(d.x - h.p.x, d.z - h.p.z) < 95)) { const b = V3(d.x, h.p.y, d.z).sub(h.p).applyQuaternion(_q.copy(h.q).invert()), X = (h.pf.fan ? 6.4 : 4.2) + L.s[0] / 2 + 1.2; if (b.z < out - 1 && Math.abs(b.x) < X + 6) { const s = b.x < 0 ? -1 : 1; W.push([s * X, out], [s * X, Math.max(b.z, -14)]); } if (L.vc) { const e = V3(d.x + Math.sin(d.yaw) * 8, h.p.y, d.z + Math.cos(d.yaw) * 8).sub(h.p).applyQuaternion(_q.copy(h.q).invert()); W.push([e.x, e.z]); } W.push([b.x, b.z]); } }
    // way points in world space, plus the length of the run for the progress bar
    const P = W.map(([x, z]) => h.world(V3(x, -h.cg, z))), J = Game.job = { veh: 1, L, dir, t: 0, T: 1, di: 0, crew: [], P, i: 0, ph: dir > 0 ? 0 : 1, v: 0, sn: 0, far: 0, out }; let n = 0, o = dir > 0 ? L.p : P[0]; for (const p of P) { n += hyp(p.x - o.x, p.z - o.z); o = p; } J.len = n + (out - this.bz(L)) * 1.8; J.yaw = this.yaw(L); h.model.doors[0].want = 1; if (h.pf.plane) h.model.doors[1].want = 1; Snd.play('load'); Game.note(dir > 0 ? `${w2 ? 'Winching in' : 'Loading'} the ${this.name(L)}. Hold position` : `Unloading the ${this.name(L)}. Hold position`);
  },
  yaw(L) { const f = V3(0, 0, -1).applyQuaternion(L.q); return Math.atan2(-f.x, -f.z); },
  // height of whatever the tracks are standing on, z metres aft of the centre of gravity: bay floor, ramp, then the ground
  floor(h, x, z) { const f = h.world(V3(x, this.FL - h.cg, Math.min(z, this.EDGE)), V3()).y; if (z <= this.EDGE) return f; const w = h.world(V3(x, -h.cg, z), V3()), g = this.gnd(w.x, w.z, h.p.y); if (z >= this.FOOT) return g; const e = h.world(V3(x, -h.cg, this.FOOT), V3()); return lerp(f, this.gnd(e.x, e.z, h.p.y) + .06, (z - this.EDGE) / (this.FOOT - this.EDGE)); },
  gnd: (x, z, y) => Math.max(Col.floor(x, z, y), SEA),
  // rest the vehicle on the ground or the ramp: nose and tail set the pitch, then lift it clear of the crest
  seat(h, L, x, z, yaw, axis) {
    const a = this.half(L) * .7, F = (s) => { if (axis) return this.floor(h, x, z + s); return this.gnd(x - Math.sin(yaw) * -s, z - Math.cos(yaw) * -s, h.p.y); }, f = F(-a), r = F(a), k = (r - f) / (2 * a); let y = -1e9; for (let i = 0; i <= 6; i++) { const s = lerp(-a, a, i / 6); y = Math.max(y, F(s) - k * s); } const pt = -Math.atan(k), W = axis ? h.world(V3(x, 0, z), V3()) : V3(x, 0, z); L.q.setFromEuler(_eu.set(pt, yaw, 0, 'YXZ')); L.p.set(W.x, y + L.s[1] / 2 * Math.cos(pt) + .01, W.z); L.v.set(0, 0, 0); L.w.set(0, 0, 0);
  },
  tick(dt) {
    const J = Game.job, h = Game.heli, L = J.L, w2 = VBAY[L.type] === 2, B = this.bz(L), cr = CARGO[L.type].car; if (!h.landed || h.dead) { this.stop(); return; } const k = (Career.has('utility') ? 1.5 : 1) * (h.pf.fan ? 1.8 : 1), want = (J.ph ? 2.3 : 4.8) * (w2 ? .62 : cr ? 1.35 : 1) * k; const hz = CARGO[L.type].hz; if (hz && !w2) Snd.car(J.v / 6.5, hz, L.p); J.sn -= dt; if (J.sn < 0) { J.sn = w2 ? .16 : .24; if (J.v > .2 && !(hz && !w2)) Snd.play(w2 ? 'winch' : 'tracks'); if (J.v > 1 && !J.ph && !cr) FX.add(L.p.x, L.p.y - L.s[1] / 2 + .3, L.p.z, { vx: (rand() - .5) * 2, vy: .6, vz: (rand() - .5) * 2, s0: 1, s1: 4, l: 1.6, c: [.5, .45, .35], a: .22, t: 0, low: 1 }); }
    if (J.ph === 0) { // out on the ground: turn toward the next point, then roll to it
      const p = J.P[J.i], dx = p.x - L.p.x, dz = p.z - L.p.z, d = hyp(dx, dz), last = J.i === J.P.length - 1; if (d < (last ? .35 : 1.8)) { if (last) { if (J.dir < 0) { this.done(1); return; } const e = wrapA(h.yaw - J.yaw); J.v = 0; if (Math.abs(e) < .02) { J.ph = 1; J.z = J.out; } else { J.yaw += clamp(e, -.95 * k * dt, .95 * k * dt); this.seat(h, L, L.p.x, L.p.z, J.yaw); } return; } J.i++; return; }
      const e = wrapA(Math.atan2(-dx, -dz) - J.yaw); J.yaw += clamp(e, -.95 * k * dt, .95 * k * dt); J.v = approach(J.v, want * Math.max(0, 1 - Math.abs(e) * 1.7) * Math.min(1, .25 + d / 4), 3.2 * dt); const s = Math.min(d, J.v * dt); this.seat(h, L, L.p.x - Math.sin(J.yaw) * s, L.p.z - Math.cos(J.yaw) * s, J.yaw); J.far += s;
    } else if (h.model.doors[0].t < .97) J.v = 0; // wait for the ramp
    else { // on the ramp, square to the aircraft
      J.z ??= B; const end = J.dir > 0 ? B : J.out, d = Math.abs(end - J.z); J.v = approach(J.v, want * Math.min(1, .2 + d / 2), 2.4 * dt); const s = Math.min(d, J.v * dt); J.z += Math.sign(end - J.z) * s; J.far += s * 1.8; const bx = J.bx ??= this.bx(L), xt = z => bx * (1 - sstep(this.EDGE + this.half(L) * .5, J.out - 1, z)), x0 = this.loc(h, L).x - xt(J.z - Math.sign(end - J.z) * s); this.seat(h, L, xt(J.z), J.z, h.yaw, 1); if (J.z > this.EDGE && Math.abs(x0) > .02) L.p.add(h.dir(x0 * Math.exp(-2.5 * dt), 0, 0, w2v)); J.yaw = h.yaw; if (d < .02) { if (J.dir > 0) { this.done(0); return; } J.i = 1; J.ph = 0; J.v = 0; if (J.P.length < 2) { this.done(1); return; } }
    }
    L.sync(); J.t = Math.min(.99, J.far / J.len); this.rope(h, w2 && J.ph !== 0 || w2 && J.dir > 0 ? L : null);
  },
  // the cargo winch cable for things that cannot drive
  rope(h, L) { if (!L) { if (this.rp) this.rp.visible = false; return; } this.rp ||= (() => { const m = new T.Mesh(new T.CylinderGeometry(.028, .028, 1, 6), new T.MeshLambertMaterial({ color: 0x1b1c1d })); m.frustumCulled = false; Engine.scene.add(m); return m; })(); const a = h.world(V3(0, this.FL - h.cg + .35, -7.2)), b = V3(0, -L.s[1] * .18, -this.half(L)).applyQuaternion(L.q).add(L.p), d = b.clone().sub(a), D = d.length(); this.rp.visible = D > .3; this.rp.position.copy(a).addScaledVector(d, .5); this.rp.scale.y = D; this.rp.quaternion.setFromUnitVectors(V3(0, 1, 0), d.divideScalar(D || 1)); },
  end() { const h = Game.heli; Game.job = null; this.rope(h, null); if (h.model.doors[0]) h.model.doors[0].want = 0; if (h.pf.plane) h.model.doors[1].want = 0; },
  done(out) {
    const J = Game.job, L = J.L, h = Game.heli, q = L.q0; this.end(); if (L.vc) { Vip.done(h, L, out); return; } if (!out) { this.put(h, L); Game.note(`The ${this.name(L)} is chained down in the bay`, 'good'); Snd.play('accept'); if (q) Game.S.track = q.id; Career.save(); return; }
    this.free(h, L); Snd.play('accept'); if (!q && L.tst && Army.is(L.type)) { Army.from(L); if (h.vb) this.start(h, h.vb, -1); return; } if (q) { q.sl.st = 'field'; const d = Game.drop(q), e = hyp(L.p.x - d.x, L.p.z - d.z); if (e < 95 && !Ops.delivered(q, L)) { Game.loads.delete(q.id); L.dead = 90; L.q0 = null; const c = VBAY[L.type] === 2 ? .5 : 1 - Math.min(1, e / (d.r + 6)); Game.paid(q, 'sl', { acc: c, e }); if (Army.is(L.type)) Army.from(L); return; } q.sl.x = L.p.x; q.sl.z = L.p.z; } Game.note(`The ${this.name(L)} is on the ground`, 'good');
  },
  // lifted off or crashed with a vehicle half way
  stop() { const J = Game.job, L = J.L, h = Game.heli, z = this.loc(h, L).z; this.end(); if (J.ph && J.z !== undefined && J.z < this.EDGE - 1.5 || J.ph && J.z === undefined) this.put(h, L); else { this.free(h, L); if (L.q0) L.q0.sl.st = 'field'; } if (!h.dead) Game.note('Loading interrupted', 'warn'); },
  put(h, L) { L.held = h; L.sleep = false; L.rig.visible = false; L.pl?.removeFromParent(); if (!h.vbs.includes(L)) h.vbs.push(L); h.vb = L; if (L.q0) L.q0.sl.st = 'bay'; if (L.vc) L.vc.st = 'bay'; Game.cabin(); this.sync(h); if (h.landed) { Weapons.jolt(.55, V3(0, 1, 0)); Snd.thump(1.1); } },
  free(h, L) { const i = h.vbs.indexOf(L); if (i >= 0) h.vbs.splice(i, 1); h.vb = h.vbs[h.vbs.length - 1] || null; if (L.vc) L.vc.st = 'field'; L.held = null; L.sleep = false; L.st = 0; L.mg = -1; L.mag(Load.mg); L.ps = 0; L.soft = 1.5; L.sync(); Game.cabin(); },
  // every frame: the vehicle rides with the airframe and the sidewall seats fold out of its way
  sync(h) { const m = h.model, L = h.vb; if (m.seatGrp) { const v = !!(L || Game.job?.veh && !(Game.job.dir < 0 && !L)); m.seatGrp.visible = !v; m.foldGrp.visible = v; } for (const v of h.vbs) if (Game.job?.L !== v) this.rest(h, v); },
  // sit a stowed vehicle on the bay floor, or half on the ramp as it swings
  rest(h, L) {
    const c = CARGO[L.type], T2 = this.bay(h).two, [x, z] = T2 ? this.lay(h, L) : [0, this.bz(L)], a = L.s[2] * (c.car ? .27 : .34), E = this.EDGE; let y = this.FL, k = 0; if (z + a > E && (T2 || c.car)) { const d = h.model.doors[0].t, e = d * d * (3 - 2 * d), sl = lerp(T2 ? .293 : .268, -this.FL / (this.FOOT - E), e), r = (z + a - E) * sl; k = r / (2 * a); y += r / 2; } h.world(V3(x, y - h.cg + L.s[1] / 2, z), L.p); L.q.copy(h.q); if (k) L.q.multiply(_q.setFromAxisAngle(_a.set(1, 0, 0), -Math.atan(k))); L.v.copy(h.v); L.sync();
  },
  prompt(h, K) { const n = this.more(h) || this.next(h); if (n) return `${K('load')}  Drive the ${this.name(n)} in as well`; if (h.vbs.length > 1) return `${K('load')}  Drive the ${h.vbs.length} ${CARGO[h.vb.type].car ? 'cars' : 'vehicles'} out`; if (h.vb) return `${K('load')}  ${VBAY[h.vb.type] === 2 ? 'Winch out' : 'Drive out'} the ${this.name(h.vb)}`; if (!h.pf.veh || h.ac.cabinKg) return null; const g = Army.near(h), L = this.near(h) || g && { type: g.id }, c = L?.vc && h.pf.plane ? L.vq.nv.c.filter(c => c.st === 'pad' || c.st === 'field').length : 0; return c > 1 ? `${K('load')}  Drive the ${c} ${Vw(L.vq)}s into the bay` : L ? `${K('load')}  ${VBAY[L.type] === 2 ? 'Winch' : 'Drive'} the ${this.name(L)} into the bay` : null; }
};
const w2v = V3();

// ---------- the 155 mm gun: stowed in the bay, doors shut, unless it is wanted ----------
const Dip = {
  LOW: 8, KEEP: 9, // needs this much air under the belly, and goes back up after this many seconds without a shot
  tick(dt, h, fire) {
    const D = h.model.dip; if (!D) { h.out = 0; return; } const G = Weapons.cur(h) && GUNS[Weapons.cur(h)].dip, ok = !h.landed && !h.dead && h.agl > this.LOW; D.k = Math.max(0, (D.k || 0) - dt); if (G && (fire || Gunner.on)) D.k = this.KEEP; if (!ok) { if (D.t > .5 && (D.pin || D.k > 0) && !h.dead && !h.landed) Game.note('Too low for the howitzer. Stowing it', 'warn'); D.k = D.pin = 0; }
    const to = D.k > 0 || D.pin ? 1 : 0; if (to !== D.to) { D.to = to; Snd.play(to ? 'gunout' : 'gunin'); } if (D.t > .97 && !D.lk) { D.lk = 1; Snd.play('gunlock'); } if (D.t < .03 && D.lk) { D.lk = 0; Snd.play('gunlock'); } h.out = D.t;
  },
  // the mission system key lowers it to stay, or puts it away
  key(h) { const D = h.model.dip; if (D.to) { D.pin = D.k = 0; Game.note('Stowing the howitzer'); return; } if (h.landed || h.agl <= this.LOW) { Game.note(`The howitzer needs ${UN.al(this.LOW).join(' ')} of air under the belly`, 'warn'); Snd.play('deny'); return; } D.pin = 1; Game.note('Lowering the howitzer. It adds drag while it is out'); },
  say(h) { const D = h.model.dip, K = a => keyName(bind(a)); return D.t > .97 ? [`Down. ${K('sys')} stows it, or it goes up by itself`, 1] : D.to ? ['Lowering the howitzer', 0] : D.t > .03 ? ['Stowing the howitzer', 0] : h.landed || h.agl <= this.LOW ? ['Stowed in the bay', 1] : [`Stowed. Hold ${K('fire')} or click to lower and fire`, 1]; }
};

// ---------- JATO ----------
const Jato = {
  P: [[-2.47, -6.1], [2.47, -6.1], [-2.47, 4.0], [2.47, 4.0]], // the four corners of the cargo bay
  key(h) {
    const a = h.ac.ammo, K = keyName(bind('jato')), no = (s, k = 'warn') => { Game.note(s, k); Snd.play('deny'); }; if (!h.pf.jato) return no(OPTS[h.ac.type]?.jato ? 'No JATO boosters fitted. Add them on the Fit page in the hangar' : 'Only the CH-180L, the Hercules and the Globemaster can carry JATO boosters'); if (h.jb > 0) return; if (h.jd) this.drop(h); if (Game.job) return no('Wait until loading has finished'); if (!(a.jato > 0)) return no('The JATO bottles are spent. Reload them on the Fit page at base', 'bad'); if (!h.eng || h.rpm < .9) return no('Bring the engines up to full speed first');
    a.jato--; h.model.jset?.(a.jato); h.jb = JATO.T; h.ju = 1; h.jd = 1; bus.emit('gun', 'jato', h.p); const n = a.jato; Game.note(n ? `JATO! ${n} boost${n > 1 ? 's' : ''} left on ${K}` : 'JATO! That was the last boost', 'good', 4); Weapons.stores(h);
  },
  // burnt out: the racks let go once the bottles can fall clear, one after another
  l: [], drop(h) {
    const n = h.ac.ammo.jato || 0, Q = h.model.jq?.[clamp(n, 0, 2)]; h.jd = 0; if (!Q) return; h.model.jplug[clamp(n, 0, 2)][0].visible = false; const up = h.ac.type === 'ch180', G = this.geo ||= mkMesh(b => { b.push(0, 0, .5); jatoBottle(b); b.pop(); }).geometry; Q.forEach(([x, y, z, rx, ry], i) => { const o = new T.Mesh(G, uberMat), s = Math.sign(x); o.castShadow = true; o.quaternion.setFromEuler(new T.Euler(rx, ry, 0, 'YXZ')).premultiply(h.q); Engine.scene.add(o); const p = h.world(V3(x, y - h.cg, z), V3()), a = h.dir(...(up ? [s * 1.6, -5, 0] : [s * 4.2, -2.6, 1.5]), V3()); this.l.push({ o, p, v: h.v.clone().add(a), w: V3(rand() - .5, (rand() - .5) * .6, rand() - .5).multiplyScalar(up ? 2.4 : 4), t: -i * .12, sm: 0, h, r: V3(x, y - h.cg, z), qr: new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0, 'YXZ')), a }); });
    Snd.play('unhook'); Game.note(n ? 'Empty JATO bottles away' : 'Last JATO bottles away', '', 3); while (this.l.length > 24) this.l.shift().o.removeFromParent();
  },
  fall(dt) {
    for (let i = this.l.length - 1; i >= 0; i--) { const d = this.l[i], { p, v, w } = d; d.t += dt; if (d.t < 0) { d.h.world(d.r, p); d.o.position.copy(p); d.o.quaternion.copy(d.h.q).multiply(d.qr); v.copy(d.h.v).add(d.a); continue; } if (d.t > 34 || d.t > 5 && p.distanceTo(Engine.cam.position) > 2500) { d.o.removeFromParent(); this.l.splice(i, 1); continue; } if (d.t > 30) { d.o.position.y -= dt * .1; continue; }
      if (!d.rest) { const sp = v.length(); v.multiplyScalar(Math.max(0, 1 - sp * .0035 * dt)); v.y -= GRAV * dt; p.addScaledVector(v, dt); const a = w.length(); if (a > .001) d.o.quaternion.premultiply(_q.setFromAxisAngle(_k3.copy(w).divideScalar(a), a * dt)); const lie = Math.abs(_k3.set(0, 0, 1).applyQuaternion(d.o.quaternion).y), sea = World.hAt(p.x, p.z) < SEA, y = (sea ? SEA : Col.floor(p.x, p.z, p.y + .5)) + (sea ? 0 : .16 + lie * .5);
        if (p.y < y) { if (sea) { for (let k = 0; k < 9; k++) FX.add(p.x, SEA + .2, p.z, { vx: (rand() - .5) * 5, vy: 3 + rand() * 6, vz: (rand() - .5) * 5, s0: .4, s1: 2.6, l: .9, c: [.8, .86, .9], a: .5, t: 1, g: 9 }); d.o.removeFromParent(); this.l.splice(i, 1); continue; } p.y = y; const hard = -v.y; if (hard > 2.5) { if (p.distanceTo(Engine.cam.position) < 260) Snd.clank(0, Math.min(1, hard * .06)); for (let k = 0; k < 4; k++) FX.add(p.x, y, p.z, { vx: (rand() - .5) * 4, vy: 1 + rand() * 1.5, vz: (rand() - .5) * 4, s0: .5, s1: 2.8, l: .9, c: [.6, .54, .44], a: .32, t: 1, dr: 1.4 }); } v.y = hard > 1.4 ? hard * .32 : 0; const k = hard > 1.4 ? .72 : Math.exp(-dt * 2.6); v.x *= k; v.z *= k; w.multiplyScalar(hard > 1.4 ? .75 : Math.exp(-dt * 3)); if (lie > .05) { const ax = _k1.set(0, 0, 1).applyQuaternion(d.o.quaternion), e = _k2.set(ax.x, 0, ax.z); if (e.lengthSq() > .001) d.o.quaternion.premultiply(_q.setFromUnitVectors(ax, e.normalize()).slerp(_q2.identity(), Math.exp(-dt * 7))); } if (v.length() < .25 && lie < .06) d.rest = 1; } }
      d.o.position.copy(p); d.sm += dt * (d.t < 3 ? 26 : d.t < 9 ? 6 : 0); while (d.sm > 1) { d.sm--; _k3.set(0, 0, .8).applyQuaternion(d.o.quaternion).add(p); FX.add(_k3.x, _k3.y, _k3.z, { vx: v.x * .2, vy: .5 + rand() * .5, vz: v.z * .2, s0: .22, s1: 1.7, l: 1.3 + rand(), c: [.62, .61, .59], a: .3, t: 1, dr: 1.2 }); } }
  },
  tick(dt, h) {
    const m = h.model, on = h.jb > 0 ? h.jk || 0 : 0; this.fall(dt); if (h.jd) { const o = m.jplug?.[clamp(h.ac.ammo.jato || 0, 0, 2)]?.[0]; if (o) o.visible = true; if (h.jb <= 0 && !h.dead && (h.pf.plane || h.agl > 2.4)) this.drop(h); } if (m.jflame) { m.jflame.visible = on > .02; if (on > .02) m.jflame.children.forEach((f, i) => { const r = .82 + Math.sin(U.time.value * 71 + i * 2.1) * .1 + rand() * .12; m.jdir ? f.scale.setScalar(Math.max(.01, on * r)) : f.scale.set(r, on * r * 1.1, r); }); } if (on < .02 || h.dead) return; h.shake = Math.max(h.shake, .42 * on); this.t = (this.t || 0) + dt * 60; const gy = World.surf(h.p.x, h.p.z), water = World.hAt(h.p.x, h.p.z) < 0; let n = 0; while (this.t > 1 && n++ < 3) {
      this.t--; for (const s of m.jpos || this.P) { const j = m.jdir, x = j ? s.x : s[0], z = j ? s.z : s[1], p = h.world(V3(x + (rand() - .5) * .5, (j ? s.y : .1) - h.cg, z + (rand() - .5) * .5), V3()), d = j ? h.dir(j[0] * Math.sign(x), j[1], j[2], V3()).normalize() : h.dir(0, -1, 0, V3()), H = p.y - gy; if (rand() < .8) FX.add(p.x, p.y, p.z, { vx: h.v.x + d.x * 34 + (rand() - .5) * 4, vy: h.v.y + d.y * 34, vz: h.v.z + d.z * 34 + (rand() - .5) * 4, s0: .7, s1: 2.6, l: .2 + rand() * .12, c: [3.4, 1.9, .7], a: .8, t: 1, add: 1, dr: 1.5 });
        const e = j ? 9 : Math.min(9, Math.max(1.5, H)); FX.add(p.x + d.x * e, p.y + d.y * e, p.z + d.z * e, { vx: h.v.x * .3 + (rand() - .5) * 7, vy: h.v.y * .15 - (H > 14 ? 12 : 1), vz: h.v.z * .3 + (rand() - .5) * 7, s0: 1.3, s1: 7, l: 1.7 + rand(), c: [.8, .79, .77], a: .4, t: 1, dr: 1.6 }); if (H < 26 && rand() < .5) { const a = rand() * TAU, v = 14 + rand() * 14; FX.add(p.x + Math.cos(a) * 2, gy + .5, p.z + Math.sin(a) * 2, { vx: Math.cos(a) * v, vy: 1 + rand() * 2.5, vz: Math.sin(a) * v, s0: 1.4, s1: 8, l: 1.6, c: water ? [.75, .8, .83] : [.6, .53, .42], a: .4, t: 1, dr: 1.7, low: 1 }); } }
    } if ((this.fl = (this.fl || 0) - dt) < 0) { this.fl = .07; FX.flash(h.world(V3(0, -h.cg - 1.5, -1)), 48 + rand() * 22); }
  }
};
bus.on('begin', () => { for (const d of Jato.l) d.o.removeFromParent(); Jato.l = []; });
bus.on('magnet', on => { Snd.play(on ? 'magon' : 'magoff'); Game.note(on ? 'Magnet live and coming down' : 'Magnet off and stowed'); });

// ---------- Kiowa belly turret: finds its own targets, drops out to shoot, and folds away to reload ----------
const Turret = {
  MAG: 30, LOW: 4, R: 950,
  reset(D) { D.k = 'in'; D.mag = null; D.az = D.el = 0; D.cd = D.sc = D.w = D.idle = 0; D.on = D.on ?? 1; },
  tick(dt, h) {
    const D = h.model.tur; if (!D) return; if (!D.k) this.reset(D); const a = h.ac.ammo, G = GUNS.b25; D.mag ??= Math.min(this.MAG, a.b25 || 0); D.cd -= dt; D.sc -= dt; const air = !h.landed && !h.dead && h.agl > this.LOW;
    // look for work: whatever is closest, already shooting distance and in plain sight
    if (D.sc <= 0) { D.sc = .35; let b = null, bd = this.R; if (air && D.on) for (const t of Weapons.foes()) { const c = Weapons.at(t), L = c.distanceTo(h.p) - (t === D.tg ? 80 : 0); if (L > bd) continue; const [, el] = Weapons.ang(h, c.clone().sub(h.p)); if (el > G.arc[3] || el < G.arc[2] || !losClear(h.p, c)) continue; bd = L; b = t; } D.tg = b; if (b) D.idle = 0; }
    if (D.tg && (D.tg.dead || D.tg.hp <= 0)) D.tg = null; D.idle += dt; if (D.w > 0) { D.w -= dt; if (D.w <= 0) { D.mag = Math.min(this.MAG, a.b25 || 0); Snd.play('gunlock'); } }
    const want = air && D.on && D.mag > 0 && !(D.w > 0) && (D.tg || D.t > .5 && D.idle < 5) ? 1 : 0; if (want !== D.to) { D.to = want; if (want || D.t > .02) Snd.play(want ? 'gunout' : 'gunin'); if (want && !D.said) { D.said = 1; Game.note('The belly turret has found a target and is firing on its own', '', 5); } }
    let az = 0, el = 0; if (D.tg && want) [az, el] = Weapons.ang(h, Weapons.at(D.tg).sub(h.world(V3(0, .3 - h.cg, D.g.position.z)))); const free = want && D.t > .9, sl = dt * 2.6; D.az = wrapA(D.az + clamp(wrapA((free ? az : 0) - D.az), -sl, sl)); D.el = approach(D.el, free ? clamp(el, G.arc[2], G.arc[3]) : 0, sl); const back = Math.abs(D.az) < .06 && Math.abs(D.el) < .06; D.t = approach(D.t, want ? 1 : back ? 0 : D.t, dt * 1.15); this.pose(h.model);
    if (D.mag <= 0 && !(D.w > 0) && D.t < .03 && (a.b25 || 0) > 0) { D.w = 5; Snd.play('ratchet'); }
    if (!free || !D.tg || D.cd > 0 || D.mag <= 0 || Math.abs(wrapA(az - D.az)) > .05 || Math.abs(el - D.el) > .06) return; D.cd = G.rate; D.b = ((D.b || 0) + 1) % 6; if (!D.b) D.cd = 1.1; D.mag--; a.b25--; const at = Weapons.at(D.tg), L = at.distanceTo(h.p) * .004; at.add(V3((rand() - .5) * L, (rand() - .5) * L * .5, (rand() - .5) * L)); const y = D.g.position.y - .2, p = V3(-Math.sin(D.az) * 1.75 * Math.cos(D.el), y + Math.sin(D.el) * 1.6, D.g.position.z - Math.cos(D.az) * 1.75 * Math.cos(D.el)); h.model.muzzles.b25.copy(p); const m = h.world(p.clone().setY(p.y - h.cg)), d = Weapons.jit(at.sub(m).normalize(), G.spread); Shots.ray(m, d, 1600, G.dmg, G.blast, 1, FIRE.b25.T); Weapons.muz(h, 'b25', m, d, D.bar); bus.emit('gun', 'b25', m); Weapons.kick(h, 'b25', m, d, D.bar);
  },
  pose(m) { const D = m.tur, e = D.t * D.t * (3 - 2 * D.t); D.g.position.y = lerp(1.05, .55, sat((e - .25) / .75)); D.y.rotation.y = D.az; D.p.rotation.x = D.el; for (const [d, q] of D.doors) d.rotation.z = q * -1.75 * sat(e * 4); },
  key(h) { const D = h.model.tur; D.on = D.on ? 0 : 1; D.sc = 0; Game.note(D.on ? 'Belly turret free to fire' : 'Belly turret holding fire', D.on ? 'good' : ''); Snd.play('click'); },
  say(h) { const D = h.model.tur, n = h.ac.ammo.b25 || 0; return !D.on ? ['Holding fire', 0] : !n && !D.mag ? ['Out of ammunition', 0] : D.w > 0 ? [`Reloading, ${Math.ceil(D.w)} s`, 0] : D.mag <= 0 ? ['Folding away to reload', 0] : D.tg ? [`Firing at ${D.tg.p ? D.tg.name.toLowerCase() : 'infantry'}`, 1] : D.t > .05 ? ['Searching', 1] : ['Watching from the bay', 1]; }
};
