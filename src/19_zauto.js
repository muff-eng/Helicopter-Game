// The paid autopilot: flies the whole leg to the tracked contract, or home, and lands where there is something to land on.
// It steers through the same hold the AI gunner pilot uses, so the flight model does the flying
const Auto = {
  COST: 5000, on: 0, say: '', what: '', h: null, G: null, st: '', T: 0, vd: V3(),
  wait: null, has: a => !!a?.ap,
  buy(a) { if (a.ap) return 'Already fitted'; if (!Career.can(this.COST)) return 'Not enough funds'; Career.tx('upgrade', -this.COST, `Autopilot, ${a.name}`); a.ap = 1; Career.time(1); Career.save(); return null; },
  toggle(h) {
    const no = s => { Game.note(s, 'warn'); Snd.play('deny'); }; if (this.on) { this.off('Autopilot off. You have the controls'); return; } if (this.wait?.n > 0) { this.wait = null; Game.note('Autopilot off. You have the controls'); Snd.play('close'); return; }
    if (!this.has(h.ac)) return no(`No autopilot in this aircraft. Add one on the Packages page for ${money(this.COST)}`); if (Game.job) return no('Wait until loading has finished'); if (h.ac.fuel <= 0) return no('Fuel tanks are empty'); if (!h.eng && h.agl > 3) return no('The engines are off'); if (h.ac.cond.avionics < 8) return no('The avionics are too badly damaged for the autopilot');
    this.h = h; this.q = Game.tracked; this.G = this.goal(h); if (!this.G) return no('Nowhere to go. Accept a contract, or fly away from base first');
    if (h.pf.plane && h.contact && this.G.site?.plane && this.G.site.out(h.p.x, h.p.z) < 40) { const g = this.G, q = this.q; if (q) this.wait = { q: q.id, h, k: g.k, t: g.t, x: g.x, z: g.z, s: g.site, n: 0, m: 0 }; Game.note(`Already here. ${g.t || ''}`, 'good', 6); return; }
    if (h.pf.plane && h.contact) { const E = this.strip(h); if (E) { this.E = E; this.st = 'roll'; } else { const F = this.field(h); if (!F) return no('There is no runway here to take off from'); this.E = F; this.st = 'taxi'; this.tx = { x: 0, s: 0 }; } } else { this.st = h.contact || h.load && h.agl < h.hookL + h.load.s[1] + 20 ? 'up' : 'go'; this.E = null; } this.wait = null; this.say = '';
    this.on = 1; this.T = 0; this.ct = this.th = 0; this.est = 0; this.arr = 0; this.need = h.p.y; this.vl = 99; this.vd.copy(h.v).setY(0); this.dn = this.gt = 0; h.hold = null; h.eng = true; if (h.pf.plane) { h.gd = h.contact ? 1 : 0; h.fm = null; } Stick.rest(); Game.mst.x = Game.mst.y = 0; Snd.play('open'); Game.note(`Autopilot on: ${this.G.t || 'flying the route'}. Move the stick to take over`, 'good', 6);
  },
  off(s, k = '', keep) { if (!this.on) return; const h = this.h; this.on = 0; this.say = ''; if (h) { h.stick.set(0, 0, 0); h.ped = h.cIn = 0; h.hold = null; if (h.pf.plane) h.gam = Math.atan2(h.v.y, Math.max(20, hyp(h.v.x, h.v.z))); else if (keep && settings.assist !== 'manual' && !h.contact) h.hold = { mode: 'hover', x: h.p.x, z: h.p.z, y: h.p.y }; } if (s) Game.note(s, k, 6); Snd.play('close'); },
  // one leg is done: hand over, but stay ready for the next leg
  park(h, s, keep) { const g = this.G, q = this.q; this.off(s, 'good', keep); this.wait = q ? { q: q.id, h, k: g.k, t: g.t, x: g.x, z: g.z, s: h.pf.plane && g.site, n: 0, m: 0 } : null; },
  // waiting for the pilot to hook up, load or unload. When the contract has somewhere new to go, count down and carry on
  idle(dt, h, sx, sy, pd, cl) {
    const w = this.wait, J = Game.S.jobs, old = J.some(j => j.id === w.q); if (h !== w.h || h.dead || !h.eng && !h.contact || !old && !J.length) { this.wait = null; this.say = ''; if (!old && !J.length && h === w.h && !h.dead) Game.note(`No contracts left. ${keyName(bind('apilot'))} flies you home`, '', 6); return; }
    const g = this.goal(h), q = Game.tracked, near = g && (hyp(g.x - w.x, g.z - w.z) < 60 || w.s && g.site === w.s), same = !g || q.id === w.q && (g.k === w.k && g.t === w.t && (g.k === 'fight' || near || hyp(g.x - h.p.x, g.z - h.p.z) < 150) || w.k === 'drop' && g.k === 'pick' && near);
    if (same || Game.job) { w.n = 0; this.say = ''; return; } const busy = Math.abs(sx) > .1 || Math.abs(sy) > .1 || Math.abs(pd) > .1 || cl;
    if (busy) { w.n = 0; this.say = 'let go of the stick to continue'; if ((w.m += dt) > 12) { this.wait = null; this.say = ''; } return; }
    if (!w.n) Game.note(`Autopilot carries on: ${g.t || 'next stop'}. ${keyName(bind('apilot'))} cancels`, '', 4); w.n += dt; this.say = `carrying on in ${Math.max(1, Math.ceil(3 - w.n))}`; if (w.n > 3) { this.wait = null; this.toggle(h); }
  },
  goal(h) { const q = Game.tracked, g = q ? Game.goal(q) : Game.homeGoal(); return g && isFinite(g.x) ? g : null; },
  // the runway the plane is standing on and lined up with, with room left to get off
  strip(h) { for (const s of Sites.list) { if (!s.plane || !s.rw || hyp(s.l.x - h.p.x, s.l.z - h.p.z) > 3500) continue; for (const E of Plane.ends(s)) { const r = Plane.rel(E, h.p.x, h.p.z); if (r.al > -40 && r.al < E.L * .45 && Math.abs(r.lat) < E.W * .5 && Math.abs(wrapA(E.yaw - h.yaw)) < .3) return E; } } return null; },
  // off the runway or facing the wrong way: which direction has the most room
  field(h) { const s = Sites.list.filter(s => s.plane && s.rw).sort((a, b) => hyp(a.l.x - h.p.x, a.l.z - h.p.z) - hyp(b.l.x - h.p.x, b.l.z - h.p.z))[0]; if (!s || s.out(h.p.x, h.p.z) > 80) return null; const [A, B] = Plane.ends(s), a = Plane.rel(A, h.p.x, h.p.z).al; return a < A.L / 2 ? A : B; },
  // called every frame in place of the pilot's hands
  input(dt, h, sx, sy, pd, cl) {
    if (h !== this.h || h.dead) { this.on = 0; return; } if (Math.abs(sx) > .35 || Math.abs(sy) > .35 || Math.abs(pd) > .4) { this.off('You have the controls'); return; }
    if (press('hover')) { this.off('Autopilot off. You have the controls', '', 1); return; } if (h.ac.fuel <= 0 || !h.eng) { this.off('Engine failure! You have the controls', 'bad'); return; } if (Game.job) { this.off('Autopilot off'); return; }
    h.stick.set(0, 0, 0); h.ped = 0; h.cIn = 0; h.lev = undefined; if (!dt) return; this.T += dt;
    if ((this.th -= dt) <= 0) { this.th = .4; const g = this.goal(h), q = Game.tracked; if (!(h.pf.plane && (this.E || this.st === 'stop'))) { if (!g) { if (this.G?.k !== 'home') { this.off('Autopilot: arrived', 'good', 1); return; } } else { if (q !== this.q || !this.G || hyp(g.x - this.G.x, g.z - this.G.z) > 150) { this.dn = 0; this.arr = 0; } this.G = g; this.q = q; } } }
    const g = this.G; this.what = g.t || 'the destination'; h.pf.plane ? this.plane(dt, h, g) : this.heli(dt, h, g);
  },
  // ---------- helicopters ----------
  heli(dt, h, g) {
    const p = h.p, lh = h.load ? h.hookL + h.load.s[1] + 5 : 0, dx = g.x - p.x, dz = g.z - p.z, d = hyp(dx, dz) || 1, ux = dx / d, uz = dz / d;
    if (h.contact) { h.hold = null; this.vd.set(0, 0, 0); if (this.dn) { this.say = 'Touching down'; h.cIn = -.2; this.gt = h.landed && h.coll < .04 ? (this.gt || 0) + dt : 0; if (this.gt > .6) this.park(h, `Autopilot: landed. ${g.t || ''}`); return; } if (d < 12 && !h.load && this.lands(h, g)) { this.park(h, `Already there. ${g.t || ''}`); return; } this.say = h.rpm > .96 ? 'Lifting off' : 'Waiting for rotor speed'; this.st = 'up'; if (h.rpm > .96) h.cIn = 1; return; }
    const D = h.hold && h.hold.mode === 'ai' ? h.hold : h.hold = { mode: 'ai', vx: h.v.x, vz: h.v.z, ax: 0, az: 0, y: p.y, yaw: h.yaw };
    if (this.st === 'up') { D.vx = D.vz = 0; D.y = p.y + 9; this.say = 'Climbing out'; if (h.agl < 22 + lh) return; this.st = 'go'; }
    // how close is close enough: over a load or a pad, but well short of a fight
    const far = g.k === 'fight' ? 1300 : 0, e = Math.max(0, d - far), Vm = h.load ? 30 : Math.min(h.pf.vne * .82, 95), a = h.pf.tilt ? 1.5 : 1.7;
    let V = Math.min(Vm, e < 24 ? e * .3 : Math.sqrt(50 + 2 * a * (e - 24)), this.vl);
    if ((this.ct -= dt) <= 0) { this.ct = .16; const c = 45 + lh, sp = hyp(h.v.x, h.v.z), up = h.pf.climb * .6; let nd = World.surf(p.x, p.z) + c, vl = 999; for (let i = 1, r = 14; i <= 24; i++, r += 14 + i * 5) { if (r > d + 40) break; const w = Math.min(1, r / 160), gx = sp > 4 ? lerp(h.v.x / sp, ux, w * .6) : ux, gz = sp > 4 ? lerp(h.v.z / sp, uz, w * .6) : uz, x = p.x + gx * r, z = p.z + gz * r; let y = World.surf(x, z) + c; if (r < 260 && Col.hit(x, p.y - lh, z, 14)) y = Math.max(y, p.y + 30); if (r < sp * 15 + 120) nd = Math.max(nd, y); const m = y - p.y; if (m > 6) vl = Math.min(vl, r * up / m); } this.need = nd; this.vl = Math.max(vl, 4); }
    const gy = Math.max(World.surf(g.x, g.z), g.y ?? -99), land = this.lands(h, g), over = e < 3.2 && hyp(h.v.x, h.v.z) < 2.2;
    if (over && !far) this.arr = 1; else if (d > 14) { this.arr = 0; this.dn = 0; }
    if (far && e < 30) { this.park(h, 'Autopilot: holding short of the target area. You have the controls', 1); return; }
    if (this.arr) {
      if (land) { this.dn = 1; D.y = p.y - (h.agl > 22 ? 4.5 : h.agl > 7 ? 2.4 : 1.1) / .6; this.say = 'Landing'; }
      else { const y = gy + (h.load ? lh + 2 : g.L ? g.L.s[1] + h.hookL + 6 : 24); D.y = Math.max(y, p.y - 7); this.say = 'Moving into position'; if (Math.abs(p.y - y) < 2.5 || h.agl < lh + 5) { this.park(h, g.k === 'pick' ? 'Autopilot: over the load. Lower the hook and attach' : g.k === 'drop' ? 'Autopilot: over the drop zone. Lower the load and release' : `Autopilot: arrived. ${g.t || ''}`, 1); return; } }
    } else { D.y = Math.max(this.need, e < 120 ? gy + 30 + lh : 0); const gap = this.need - p.y; if (gap > 8) V *= clamp(1 - (gap - 8) / 55, .1, 1); this.say = `${this.what}, ${UN.di(d).join(' ')}`; }
    const wx = ux * V, wz = uz * V, ex = wx - this.vd.x, ez = wz - this.vd.z, el = hyp(ex, ez), s = (h.load ? 1.8 : 4.4) * dt, k = el > s ? s / el : 1; this.vd.x += ex * k; this.vd.z += ez * k; D.vx = this.vd.x; D.vz = this.vd.z; if (d > 25) D.yaw = Math.atan2(-ux, -uz);
  },
  // is this somewhere to put the wheels down, rather than hover over?
  lands: (h, g) => !h.load && (g.k === 'cabin' || g.k === 'home' || g.k === '' && !!g.site || g.k === 'drop' && !!h.vb) && World.hAt(g.x, g.z) > -.5 || !h.load && g.k === 'cabin',
  // ---------- airplanes ----------
  get L0() { return this.h?.pf.fan ? 7400 : 5600; },
  plane(dt, h, g) {
    const p = h.p, yaw = h.yaw, V = h.ias;
    if (this.st === 'taxi') { // to the centreline, back along it if the run is short, then round into the takeoff direction
      const E = this.E, r = Plane.rel(E, p.x, p.z), t = this.tx, need = Math.min(E.L - 120, h.pf.fan ? 1500 : 1200), s = h.v.dot(h.dir(0, 0, -1)); h.hold = null; h.fm = null; if (h.rpm < .9) { this.say = 'Waiting for the engines'; h.coll = 0; return; }
      if (!t.s) t.s = Math.abs(r.lat) > E.W * .4 ? 1 : 2; if (t.s === 1 && Math.abs(r.lat) < 14) t.s = 2; if (t.s === 2 && (E.L - r.al > need || r.al < 70)) { t.s = 3; t.d = 0; }
      const turn = (al, lt) => { const X = E.a.x + E.d.x * al - E.d.z * lt, Z = E.a.z + E.d.z * al + E.d.x * lt; return wrapA(Math.atan2(-(X - p.x), -(Z - p.z)) - yaw); }; t.al ??= clamp(r.al, 40, E.L - 40);
      let e = t.s === 1 ? turn(t.al + 25, 0) : t.s === 2 ? turn(r.al - 90, 0) : wrapA(E.yaw + clamp(r.lat * .02, -.35, .35) - yaw); if (t.s === 3) { if (Math.abs(e) > 2.4) { t.d ||= Math.abs(r.lat) > 4 ? -Math.sign(r.lat) : Math.sign(e); if (Math.sign(e) !== t.d) e = t.d * 3; } else if (Math.abs(e) < .12 && Math.abs(wrapA(E.yaw - yaw)) < .22) { this.st = 'roll'; return; } }
      h.ped = clamp(-e * 2.2, -1, 1); const v = Math.abs(e) > .35 ? 4.5 : t.s === 2 ? 16 : t.s === 1 ? 10 : 7; h.coll = s > v + 1.5 ? 0 : clamp(.04 + (v - s) * .05, .03, .4); this.say = t.s === 3 ? 'Lining up' : 'Taxiing to the runway'; return;
    }
    if (this.st === 'roll') { // takeoff run down the middle, then a clean climb
      const E = this.E, r = Plane.rel(E, p.x, p.z), er = wrapA(E.yaw + clamp(r.lat * .012, -.15, .15) - yaw); if (h.contact) { h.hold = null; h.ped = clamp(-er * 4, -1, 1); this.say = h.rpm > .95 ? 'Takeoff run' : 'Waiting for the engines'; if (h.rpm > .95) h.cIn = 1; if (V > h.vst * 1.05) h.stick.y = -.55; return; }
      this.say = 'Climbing out'; h.cIn = 1; h.stick.y = h.gam < 7 * DEG ? -.4 : 0; if (h.agl > 60) { this.st = 'go'; this.E = null; this.th = 0; h.stick.y = 0; h.cIn = 0; } return;
    }
    if (this.st === 'stop') { // rolling out: brakes, reverse, and back to the pilot
      const E = this.E, r = Plane.rel(E, p.x, p.z), er = wrapA(E.yaw + clamp(r.lat * .012, -.15, .15) - yaw); h.hold = null; h.ped = clamp(-er * 4, -1, 1); h.coll = approach(h.coll, 0, dt * 2); const s = h.v.dot(h.dir(0, 0, -1)); this.say = 'Braking'; if (h.agl > 4 && !h.contact) { h.gam = Math.min(h.gam, -1.2 * DEG); return; } h.cIn = -1; if (s < .7 && h.contact) this.park(h, `Autopilot: landed. ${g.t || ''}`); return;
    }
    const D = h.hold && h.hold.mode === 'ai' ? h.hold : h.hold = { mode: 'ai', y: p.y, spd: V, hd: yaw }; D.gf = 0; const vz = h.pf.vk || 1, cr = Math.min(h.pf.vne * .8, 175), s = g.site;
    const bound = s && s.rw && (g.rw || g.fix || g.k === 'cabin' || g.k === 'home' || g.k === 'pick'); let hd, want = 0, spd = cr, free = 0;
    if (bound || this.E) {
      const E = this.E ||= this.end(h, s), r = Plane.rel(E, p.x, p.z), lt = r.lat, he = wrapA(E.yaw - yaw), L0 = this.L0; this.what = E.s.l.name;
      // established on the centreline, or flying out to a point where there is room to line up
      if (!this.est && r.al < -L0 * .62 && r.al > -L0 * 2.6 && Math.abs(lt) < 2400 && Math.abs(he) < 1.7) this.est = 1;
      if (this.est && r.al > -1500 && r.al < 0 && (Math.abs(lt) > 45 || Math.abs(he) > .25 || p.y - h.cg - E.e > 170 || h.ias > h.vst * 1.95)) { this.est = 0; Game.note('Autopilot: going around', 'warn'); }
      if (this.est) {
        // steer in at the steepest angle the turn onto the centreline can still absorb, corrected for drift
        const gs = Math.max(40, hyp(h.v.x, h.v.z)), R = gs * gs / (GRAV * .42) * 1.25, x = Math.min(.85, Math.acos(clamp(1 - Math.abs(lt) / R, -1, 1)), Math.abs(lt) * .004) * Math.sign(lt); hd = E.yaw + x + clamp(wrapA(yaw - Math.atan2(-h.v.x, -h.v.z)), -.2, .2); const al = Math.min(r.al, 260); want = E.e + h.cg + (240 - al) * Plane.GS; let hi = -99; for (let i = 0; i < 9; i++) { const k = 150 + i * 220; if (r.al + k > -450) break; hi = Math.max(hi, World.surf(p.x - Math.sin(yaw) * k, p.z - Math.cos(yaw) * k) + 55); } if (r.al < -L0) want = E.e + 330; const clear = want >= hi; want = Math.max(want, hi); D.gf = clear && r.al > -L0 && p.y > want - 12 ? -Plane.GS * .95 : 0; free = 1;
        spd = r.al < (h.pf.fan ? -6600 : -4600) ? 84 * vz : Math.max(h.vst * 1.27, 53 * vz); if (h.agl < 9 && r.al > -200) spd = h.vst * .9; this.say = `Final approach, runway ${E.n}, ${UN.di(Math.max(0, -r.al)).join(' ')}`; if (h.contact) { this.st = 'stop'; h.hold = null; h.coll = 0; return; }
      } else {
        const sd = Math.sign(lt) || 1, near = r.al > -L0 * .9, F = near ? [-L0 * 1.45, sd * Math.max(2300, Math.min(Math.abs(lt), 4200))] : [-L0 * 1.05, 0], X = E.a.x + E.d.x * F[0] - E.d.z * F[1], Z = E.a.z + E.d.z * F[0] + E.d.x * F[1], q = hyp(X - p.x, Z - p.z); hd = Math.atan2(-(X - p.x), -(Z - p.z)); if (q < 7000) spd = lerp(88 * vz, cr, sat((q - 3500) / 3500)); want = E.e + 330; this.say = `${this.what}, ${UN.di(hyp(E.a.x - p.x, E.a.z - p.z)).join(' ')}`;
      }
    } else { // somewhere with no runway: fly there and circle
      const dx = g.x - p.x, dz = g.z - p.z, d = hyp(dx, dz), R = Math.max(1500, h.pf.orb || 0); want = World.surf(g.x, g.z) + 420; if (d < R * 1.3 || this.arr) { if (!this.arr) { this.arr = 1; Game.note(`Autopilot: circling. ${this.what}`, 'good', 6); } D.c = V3(g.x, 0, g.z); D.R = R; D.hd = undefined; spd = 95 * vz; this.say = 'Circling the target area'; if (d > R * 3) this.arr = 0; } else { hd = Math.atan2(-dx, -dz); this.say = `${this.what}, ${UN.di(d).join(' ')}`; }
    }
    // look along the way: climb in time, and turn aside in a climbing circle when the ground rises faster than the airplane can
    if (!free) {
      if ((this.ct -= dt) <= 0) { this.ct = .35; let nd = World.surf(p.x, p.z) + 160, k = 0; const sp = Math.max(50, hyp(h.v.x, h.v.z)), ws = hd === undefined ? [] : [hd]; for (const w of ws) for (let r = 250; r < 7500; r += 250) { const y = World.surf(p.x - Math.sin(w) * r, p.z - Math.cos(w) * r) + 160; if (r < 5500) nd = Math.max(nd, y); k = Math.max(k, (y - p.y) / Math.max(120, r - 500)); } let y = yaw, x = p.x, z = p.z; for (let i = 0; i < 26; i++) { y += h.w.y; x -= Math.sin(y) * sp; z -= Math.cos(y) * sp; nd = Math.max(nd, World.surf(x, z) + 130); } this.need = Math.min(nd, Plane.CEIL - 80); this.stp = this.stp ? k > .06 : k > .11; }
      want = Math.max(want, this.need); if (this.stp && hd !== undefined && !(p.y > Plane.CEIL - 250)) { hd = yaw + .75; this.say = 'Climbing to clear the terrain'; spd = Math.min(spd, 100 * vz); }
    }
    D.brk = (V > spd + 4 || p.y > want + 40) && h.agl > 25; D.y = want; D.spd = spd; if (hd !== undefined) { D.hd = hd; D.c = null; }
  },
  // the runway end that is easier to reach, keeping the approach on the chart
  end(h, s) { const p = h.p, f = E => { const x = E.a.x - E.d.x * this.L0 * 1.45, z = E.a.z - E.d.z * this.L0 * 1.45, r = Plane.rel(E, p.x, p.z); let hi = 0; for (let k = 600; k < this.L0; k += 300) hi = Math.max(hi, World.surf(E.a.x - E.d.x * k, E.a.z - E.d.z * k) + 25 - (E.e + (240 + k) * Plane.GS)); return hyp(x - p.x, z - p.z) + (r.al > 0 ? 2500 : 0) + (Math.max(Math.abs(x), Math.abs(z)) > WH - 1200 ? 9e4 : 0) + Math.max(0, hi) * 900; }, [A, B] = Plane.ends(s); return f(A) <= f(B) ? A : B; }
};
