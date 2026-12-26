// Gunner seat: the player works the guns while an AI pilot flies the aircraft
const FLY = { // how the pilot flies each weapon: side = broadside circle, face = nose on, tail = tail on, ring = wide circle, run = straight passes
  door: ['side', 280, 95, 26], tw14: ['side', 300, 95, 27], dual20: ['side', 290, 95, 26], c46: ['side', 380, 120, 26], mgun: ['side', 240, 85, 24], ramp: ['tail', 260, 85, 11], how1: ['tail', 620, 150, 9],
  gat: ['face', 420, 90, 12], rocket: ['face', 520, 100, 12], hell: ['face', 950, 130, 14], how: ['face', 650, 150, 9], tag: ['ring', 700, 170, 28], loit: ['ring', 800, 170, 28], bomb: ['run', 60, 150, 28], b250: ['run', 60, 150, 28], b500: ['run', 60, 190, 28], torp: ['run', 40, 45, 24]
};
const SIGHT = [-2.5, 2.5, -1.5, .5];
const Gunner = {
  on: 0, fov: 50, kR: 1, kH: 0, sd: 1, t: 0, pt: V3(), vd: V3(), c: V3(), cv: V3(), at: V3(),
  why(h) { return !h || h.dead || Game.walk ? 'Board the aircraft first' : !h.pf.guns.length ? 'There is no gun aboard. Fit one in the hangar first' : Game.job ? 'Wait until loading has finished' : h.ac.fuel <= 0 ? 'Fuel tanks are empty' : h.ac.cond.engine < 8 && !h.eng ? 'Engines are too badly damaged to start' : null; },
  toggle() { if (this.on) { this.stop(); return; } const h = Game.heli, w = this.why(h); if (w) { Game.note(w, 'warn'); Snd.play('deny'); return; } this.start(h); },
  start(h) {
    this.on = 1; Stick.rest(); this.t = 0; this.was = Game.cam === 3 ? 0 : Game.cam; Game.cam = 4; this.kR = 1; this.kH = 0; this.fov = 50; this.pin = this.tg = null; this.up = h.agl > 25 ? 1 : 0; this.th = 0; this.auto = 1; this.leg = null; this.g = null; this.vd.set(h.v.x, 0, h.v.z); this.home = h.p.clone(); this.c.copy(h.p); this.cv.set(0, 0, 0); this.need = h.p.y; h.stick.set(0, 0, 0); h.ped = h.cIn = 0; h.aF = h.aR = 0; h.hold = { mode: 'ai', vx: h.v.x, vz: h.v.z, ax: 0, az: 0, y: h.p.y, yaw: h.yaw }; this.say = 'Taking the controls';
    if (!h.eng) h.eng = true; const g = Weapons.cur(h); Game.note(`You are on the ${GUNS[g].name}. The AI pilot is flying`, 'good', 6); Snd.play('accept');
  },
  stop(msg) { if (!this.on) return; this.on = 0; Stick.rest(); const h = Game.heli; if (Game.cam === 4) { Game.cam = this.was; Game.yaw = 0; Game.pit = Game.pit0(); } this.hide(h, 1); if (!h) return; h.stick.set(0, 0, 0); h.ped = h.cIn = 0; h.hold = null; if (h.dead) return; Game.mst.x = Game.mst.y = 0; if (!h.contact && settings.assist !== 'manual' && h.eng) Game.hover(); Game.note(msg || 'You have the controls', msg ? 'bad' : 'good', 5); },
  // the figure manning the gun would block the view from its seat
  hide(h, v) { if (h) for (const k of ['gunner', 'gunL', 'gunR']) if (h.model[k]) h.model[k].visible = !!v; },
  lim(g) { return GUNMESH[g] ? GUNS[g].arc : SIGHT; },
  // eye position in the world for the current gun
  eye(h, g, d) { if (GUNMESH[g]) { const p = Weapons.gz(h, g, this.sd), hw = GUNS[g].how, u = h.dir(0, 1, 0, V3()); return p.addScaledVector(d, hw ? -.5 : -.95).addScaledVector(u, hw ? .66 : .44); } const m = h.model; return h.world(V3(0, .2 - h.cg, (m.dims ? m.dims.nose : -5) + .4)); },
  look(dt, h, g) {
    const L = this.lim(g), s = .0022 * settings.sens * this.fov / 62, inv = settings.invert ? -1 : 1, mv = Keys.mx || Keys.my; if (mv && Game.cam === 4) this.auto = 0; if (Keys.wheel) this.fov = clamp(this.fov * (1 + Keys.wheel * .0012), 11, 62);
    if (this.auto) { const t = this.tg ? Weapons.at(this.tg) : this.hot ? this.c.clone() : null; if (t) this.pt.lerp(t, 1 - Math.exp(-dt * 6)); else this.pt.copy(h.p).addScaledVector(Weapons.vec(h, clamp(GUNMESH[g] ? (L.mir ? this.sd * 1.5 : (L[0] + L[1]) / 2) : 0, -PI, PI), -.28), 300); }
    const d0 = this.dir || V3(0, 0, -1), o = this.eye(h, g, d0), d = this.pt.clone().sub(o).normalize(); let y = Math.atan2(-d.x, -d.z), p = Math.asin(clamp(d.y, -1, 1)); if (mv && Game.cam === 4) { y -= Keys.mx * s; p = clamp(p - Keys.my * s * inv, -1.54, 1.2); d.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)); }
    const [az, el] = Weapons.ang(h, d), [a, e, ok] = Weapons.fit(L, az, el); if (!ok) Weapons.vec(h, a, e, d); if (L.mir && (!this.tg || !this.auto)) this.sd = a < 0 ? -1 : 1; if (!ok && !this.auto || mv) this.pt.copy(Weapons.march(o, d, 2200, 6)); this.dir = d; return d;
  },
  view(c, h, js) { const g = Weapons.cur(h); if (!g) return 60; this.hide(h, 0); const d = this.dir || h.dir(0, 0, -1, V3()); c.position.copy(this.eye(h, g, d)).addScaledVector(js, .25); const L = this.lim(g), w = this.pt.clone().sub(c.position).normalize(), [az, el] = Weapons.ang(h, w), [a, e, ok] = Weapons.fit(L, az, el); if (!ok) Weapons.vec(h, a, e, w); c.up.set(0, 1, 0); c.lookAt(w.multiplyScalar(50).add(c.position)); return this.fov; },
  input(dt, h, sx, sy, cl) {
    const g = Weapons.cur(h), n = (t, k) => Game.note(t, k || '', 3); this.t += dt; if (!g) { this.stop(); return; } if (g !== this.g) { this.g = g; this.auto = 1; this.leg = null; }
    if (press('camera')) Game.cam = Game.cam === 4 ? 0 : 4; if (press('look')) { this.auto = 1; if (!this.tg) n('No target in sight'); }
    if (sy) this.kR = clamp(this.kR * Math.exp(-sy * dt * .5), .45, 2.4); if (cl) this.kH = clamp(this.kH + cl * dt * 28, -60, 320); if (sx && !this.sx) { this.ord = sx < 0 ? 1 : -1; this.leg = null; if (FLY[g][0] === 'side' && !GUNS[g].arc.mir) n('Pilot: "This gun only fires to one side. Keeping it on them."'); else n(FLY[g][0] === 'side' ? `Pilot: "Putting them on the ${sx < 0 ? 'left' : 'right'}."` : 'Pilot: "Going the other way around."'); } this.sx = sx;
    if (press('hover')) { if (this.pin) { this.pin = null; n('Pilot: "Back to the contract."'); } else { const o = this.eye(h, g, this.dir), p = Weapons.march(Game.cam === 4 ? o : Engine.cam.position, Game.cam === 4 ? this.dir : Engine.cam.getWorldDirection(V3()), 2600, 8); p.x = clamp(p.x, -7000, 7000); p.z = clamp(p.z, -7000, 7000); this.pin = p.setY(World.surf(p.x, p.z)); this.tg = null; this.th = 0; n('Pilot: "Moving to the point you marked."'); Snd.play('beep'); } }
    for (const k of ['engine', 'load', 'cargo', 'use', 'hookDn', 'hookUp', 'jettison']) if (press(k)) { n(`Take the controls first with ${keyName(bind('gunner'))}`, 'warn'); break; }
    this.look(dt, h, g); this.fly(dt, h, g);
  },
  // what to fly to: a marked point, hostiles near the job, the job itself, or where the seat was taken
  think(h, g) {
    const q = Game.tracked, gl = q ? Game.goal(q) : null, fight = gl && gl.k === 'fight', F = Weapons.foes(); let b = null, bs = 1e9; const f0 = this.pin || (fight ? gl : null), alive = this.tg && !this.tg.dead && this.tg.hp > 0;
    if (alive && (!f0 || hyp(Weapons.at(this.tg).x - f0.x, Weapons.at(this.tg).z - f0.z) < 1500)) b = this.tg; else for (const t of F) { const c = Weapons.at(t), d = hyp(c.x - h.p.x, c.z - h.p.z), e = f0 ? hyp(c.x - f0.x, c.z - f0.z) : 0; if (f0 ? e > 1200 : d > 1500) continue; const s = d + e * .6 - (t.p ? 250 : 0); if (s < bs) { bs = s; b = t; } } if (b !== this.tg) { this.tg = b; this.leg = null; }
    this.hot = !!(b || fight || this.pin); this.nav = gl; const c = this.pin || (GUNS[g].water ? gl : null) || (b ? Weapons.at(b) : gl || this.home); this.goalP = c; const nm = b ? (b.p ? b.name.toLowerCase() : 'infantry') : ''; this.what = this.pin ? 'the marked point' : b ? 'the ' + nm : gl ? gl.t[0].toLowerCase() + gl.t.slice(1) : 'here';
  },
  fly(dt, h, g) {
    const D = h.hold && h.hold.mode === 'ai' ? h.hold : h.hold = { mode: 'ai', vx: 0, vz: 0, ax: 0, az: 0, y: h.p.y, yaw: h.yaw }, p = h.p, Y = (x, z) => Math.atan2(-x, -z); h.stick.set(0, 0, 0); h.ped = 0; h.cIn = 0;
    if (h.ac.fuel <= 0 || (!h.eng && !h.contact)) { this.stop('Engine failure! You have the controls'); return; }
    if ((this.th -= dt) <= 0) { this.th = .4; this.think(h, g); } const G = this.goalP; if (!G) return; const jump = hyp(G.x - this.at.x, G.z - this.at.z), T0 = this.tg ? Weapons.at(this.tg) : G; if (jump > 12) this.cv.set(0, 0, 0); this.at.copy(T0); if (this.c.distanceTo(T0) < 12 && dt > 0) { this.cv.x = damp(this.cv.x, (T0.x - this.c.x) / dt, 1.2, dt); this.cv.z = damp(this.cv.z, (T0.z - this.c.z) / dt, 1.2, dt); if (this.cv.length() > 45) this.cv.setLength(45); } else this.cv.set(0, 0, 0); this.c.set(T0.x, World.surf(T0.x, T0.z), T0.z);
    // lift off straight up before going anywhere
    if (h.contact) { D.vx = D.vz = D.ax = D.az = 0; D.yaw = h.yaw; this.vd.set(0, 0, 0); if (!h.eng) h.eng = true; this.say = h.rpm > .96 ? 'Lifting off' : 'Waiting for rotor speed'; this.up = 0; if (h.rpm > .96) h.cIn = 1; return; }
    const lh = h.load ? h.hookL + h.load.s[1] + 6 : 0; if (!this.up) { if (h.agl < 24 + lh) { h.cIn = 1; this.say = 'Climbing out'; D.vx = D.vz = 0; return; } this.up = 1; D.y = p.y; }
    const M = FLY[g], hot = this.hot, kind = hot ? M[0] : 'ring', R = (hot ? M[1] : 190) * (kind === 'run' ? 1 : this.kR), dx = this.c.x - p.x, dz = this.c.z - p.z, d = hyp(dx, dz) || 1, ux = dx / d, uz = dz / d, e = d - R, tilt = h.pf.tilt, Vm = h.load ? 27 : Math.min(h.pf.vne * .76, 88), arc = GUNS[g].arc;
    // side guns circle with the target on the gun's side; the rest keep their direction until told otherwise
    let s = kind === 'side' ? (arc.mir ? this.ord || (Weapons.ang(h, V3(dx, 0, dz))[0] < 0 ? -1 : 1) : arc[0] + arc[1] > 0 ? 1 : -1) : this.ord || 1; if (kind === 'side') { if (arc.mir && !this.ord) this.ord = s; if (this.auto) this.sd = s; } const tx = -uz * s, tz = ux * s; let V = M[3], fx, fz, yaw;
    if (kind === 'run') { if (!this.leg && e < 60) this.leg = { x: h.v.x || ux, z: h.v.z || uz }; if (this.leg && d > 430) this.leg = null; const l = this.leg, n = l ? hyp(l.x, l.z) || 1 : 1; fx = l ? l.x / n : ux; fz = l ? l.z / n : uz; if (!l) V = Math.min(Vm, Math.sqrt(V * V + 4 * Math.max(0, e - 350))); yaw = Y(fx, fz); D.ax = D.az = 0; }
    else { const x = clamp(Math.atan(e * .014), -1.35, 1.5), cx = Math.cos(x), sx = Math.sin(x); fx = tx * cx + ux * sx; fz = tz * cx + uz * sx; const V0 = V; V = Math.min(Vm, Math.sqrt(V * V + (tilt ? 5.2 : 4.4) * Math.max(0, e - 40))); const k = V0 * V0 / Math.max(d, 80) * cx * cx * (e < 200 ? 1 : 0); D.ax = ux * k; D.az = uz * k; yaw = kind === 'face' && e < 420 ? Y(ux, uz) : kind === 'tail' && e < 160 ? Y(-ux, -uz) : Y(fx, fz); }
    // keep clear of terrain, trees and masts ahead, and fly no faster than the climb over them allows
    if ((this.ct = (this.ct || 0) - dt) <= 0) { this.ct = .16; const cl = 42 + lh, sp = hyp(h.v.x, h.v.z), up = h.pf.climb * .62; let nd = World.surf(p.x, p.z) + cl, vl = 999; for (let i = 1, r = 14; i <= 22; i++, r += 14 + i * 5) { const w = Math.min(1, r / 160), gx = sp > 4 ? lerp(h.v.x / sp, fx, w * .5) : fx, gz = sp > 4 ? lerp(h.v.z / sp, fz, w * .5) : fz, x = p.x + gx * r, z = p.z + gz * r; if (r > d + 60 && kind !== 'run') break; let y = World.surf(x, z) + cl; if (r < 260 && Col.hit(x, p.y - lh, z, 14)) y = Math.max(y, p.y + 30); if (r < sp * 15 + 120) nd = Math.max(nd, y); const g = y - p.y; if (g > 6) vl = Math.min(vl, r * up / g); } this.need = nd; this.vl = Math.max(vl, 5); }
    V = Math.min(V, this.vl || 999);
    const H = Math.max(hot ? M[2] : 95, 0) + this.kH, near = Math.max(this.c.y, World.surf(p.x, p.z)); D.y = Math.max(this.need, near + Math.max(H, 28 + lh)); const gap = this.need - p.y; if (gap > 8) V *= clamp(1 - (gap - 8) / 55, .1, 1);
    const wx = fx * V + this.cv.x, wz = fz * V + this.cv.z, ex = wx - this.vd.x, ez = wz - this.vd.z, el = hyp(ex, ez), st = (h.load ? 1.8 : tilt ? 5 : 4.2) * dt, k = el > st ? st / el : 1; this.vd.x += ex * k; this.vd.z += ez * k; D.vx = this.vd.x; D.vz = this.vd.z; D.yaw = yaw;
    this.dist = d; this.say = e > 500 ? (this.what === 'here' ? 'Flying back' : `Flying to ${this.what}`) : `${kind === 'run' ? 'Making passes over' : kind === 'side' || kind === 'ring' ? 'Circling' : 'Holding on'} ${this.what}`;
  },
  hud(H, h) {
    const C = H.C, k = H.k, g = H.g, cx = H.W / 2, K = a => keyName(bind(a)); if (Game.cam === 4) { const cy = H.H / 2, r = 26 * k, z = 62 / this.fov; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) H.line(cx + a * r * .45, cy + b * r * .45, cx + a * r, cy + b * r, 'rgba(241,239,228,.75)', 1.6); if (z > 1.3) H.t(z.toFixed(1) + 'x', cx + r + 8 * k, cy + 5 * k, 15, C.m); }
    const help = this.t < 16 || !this.up, y = H.H - (H.scope > 1 ? 262 : H.scope ? 218 : 26) * k - (help ? 74 : 32) * k, a = `AI pilot: ${this.say}`, b = [`${K('pitchF')} ${K('pitchB')} closer or farther`, `${K('collUp')} ${K('collDn')} higher or lower`, `${K('rollL')} ${K('rollR')} other way around`], c = [`${K('hover')} marks a point to circle`, `${K('look')} looks at the target`, `${K('gunner')} takes the controls back`]; g.font = `600 ${18 * k}px "Barlow Condensed"`; const w = Math.max(g.measureText(a).width + 34 * k, help ? 500 * k : 0); H.box(cx - w / 2, y, w, (help ? 74 : 32) * k, 'rgba(18,22,18,.8)'); H.t(a, cx, y + 22 * k, 18, C.g, 'center'); if (help) { H.t(b.join('    '), cx, y + 44 * k, 15, C.w, 'center', 500); H.t(c.join('    '), cx, y + 63 * k, 15, C.w, 'center', 500); }
  }
};
bus.on('crash', () => Gunner.stop());
