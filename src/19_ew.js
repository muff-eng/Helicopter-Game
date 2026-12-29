// EC-130 jamming pods. Blanket blinds up to five targets per pod at once; Focus burns through a single one, then takes it over or shuts it down for ground troops
const EWN = { radar: 6, launcher: 5, corv: 6, drone: 4, quad: 4, mbt: 2, armor: 2, boat: 3, technical: 1 };
const EW = {
  R: 9000, FR: 7000, ON: 42, COOL: 4, PER: 5, mode: 0, sel: [], fc: null, pg: 0, run: 0, rdy: 0, fr: [], t: 0,
  is: h => h?.pf.ew === 3 && h.pf.pods > 0, cap: h => h.pf.pods * EW.PER, ok: t => t && t.p && t.hp > 0 && Targets.includes(t) && !t.hid && !t.cap && EWN[t.k], ctl: t => t.k === 'radar' || t.k === 'launcher' || t.k === 'corv',
  d: (h, t) => hyp(t.p.x - h.p.x, t.p.z - h.p.z), unit: t => t.k === 'launcher' && t.S?.r.hp > 0 ? t.S.r : t, site: t => t.S || t.q?._n?.sites?.find(S => S.r === t || S.l === t),
  // is this missile site blinded right now
  blind(S, h, d) { return this.is(h) ? S.r.jam > 0 || S.l.jam > 0 : Navy.jamT > 0 && d < 5200; },
  list(h, R) { return Targets.filter(t => this.ok(t) && this.d(h, t) < R).sort((a, b) => this.d(h, a) - EWN[a.k] * 900 - this.d(h, b) + EWN[b.k] * 900); },
  // the fire button picks targets
  pick(h, t) {
    if (!this.ok(t)) { Game.note(t ? `Nothing to jam on the ${(t.name || 'fighter').toLowerCase()}` : 'Look at a target first', 'warn', 2); Snd.play('deny'); return; }
    if (this.mode) { t = this.unit(t); if (this.fc !== t) { this.fc = t; this.pg = 0; this.rdy = 0; } Snd.play('beep'); if (!this.run) Game.note(`${t.name} selected. ${keyName(bind('sys'))} focuses the pods on it`, 'good', 4); return; }
    const i = this.sel.indexOf(t); if (i >= 0) { this.sel.splice(i, 1); t.jam = 0; Snd.play('close'); return; } if (this.sel.length >= this.cap(h)) this.sel.shift(); this.sel.push(t); Snd.play('beep');
  },
  toggle(h) {
    if (!this.is(h)) return 0; if (this.rdy) { this.take(h, 0); return 1; } if (Navy.jamT > 0) { Navy.jamT = 0; Navy.jamC = 2; } this.run = this.pg = 0; this.mode = 1 - this.mode; Snd.play('click');
    Game.note(this.mode ? `Focus: every pod on one target. Pick it with the fire button, then ${keyName(bind('sys'))}` : `Blanket: up to ${this.cap(h)} targets at once. ${keyName(bind('sys'))} starts it`, '', 6); return 1;
  },
  // the mission key
  key(h) {
    const deny = s => { Game.note(s, 'warn'); Snd.play('deny'); }; if (this.rdy) { this.take(h, 1); return; } if (h.contact) { deny('Pods stay off on the ground'); return; }
    if (this.mode) { if (this.run) { this.run = this.pg = 0; Game.note('Focus off'); Snd.play('close'); return; } const t = this.ok(this.fc) ? this.fc : this.unit(this.list(h, this.FR)[0] || {}); if (!this.ok(t)) { deny(`No target within ${UN.di(this.FR).join(' ')}`); return; } if (this.d(h, t) > this.FR) { deny(`Get within ${UN.di(this.FR).join(' ')} of it`); return; } if (t !== this.fc) this.pg = 0; this.fc = t; this.run = 1; Snd.play('jam'); Game.note(`Focusing on the ${t.name.toLowerCase()}`, 'good', 4); return; }
    if (Navy.jamT > 0) { Navy.jamT = 0; Navy.jamC = 2; Game.note('Pods off'); Snd.play('close'); return; } if (Navy.jamC > 0) { deny(`Pods are cooling: ${Math.ceil(Navy.jamC)} seconds`); return; } this.fill(h); if (!this.sel.length) { deny(`Nothing to jam within ${UN.di(this.R).join(' ')}`); return; } Navy.jamT = this.ON; Snd.play('jam'); Game.note(`Blanket on: ${this.sel.length} target${this.sel.length > 1 ? 's' : ''} blinded for ${this.ON} seconds`, 'good', 5);
  },
  fill(h) { this.sel = this.sel.filter(t => this.ok(t) && this.d(h, t) < this.R); const c = this.cap(h); if (this.sel.length < c) for (const t of this.list(h, this.R)) { if (this.sel.length >= c) break; if (!this.sel.includes(t)) this.sel.push(t); } },
  // Focus finished: take it over, or burn it out so ground troops can walk in
  take(h, ctl) {
    const t = this.fc; this.rdy = this.run = this.pg = 0; this.fc = null; if (!this.ok(t)) return; const S = this.site(t), all = S && S.r !== S.l ? [S.r, S.l].filter(u => u.hp > 0) : [t], q = t.q; ctl = ctl && this.ctl(t);
    for (const u of all) { u.hp = 0; u.cap = ctl ? 1 : 2; u.jam = u.tag = 0; if (u.k === 'radar') for (const s of Shots.list) if (s.sam && s.src?.r === u) s.tgt = null; } if (S?.s) { S.s[2] = 0; S.cap = 1; } else if (t.u?.length > 2) t.u[2] = 0; else if (q?._n) Navy.killed(q, t);
    if (t.k === 'corv' && t.u) t.u[2] = 0; const L = all.find(u => u.k === 'launcher') || t; this.fr.push({ t: L, all, k: t.k === 'launcher' ? 'radar' : t.k, ctl, q, cd: 3, tm: 0, n: S && S.r !== S.l && !all.some(u => u.k === 'launcher') ? 0 : 14, m: [] }); this.sel = this.sel.filter(u => !all.includes(u)); Career.save(); Snd.play('accept'); bus.emit('tagged', t);
    Game.note(ctl ? `The ${t.name.toLowerCase()} is ours. It now marks and fires on hostile units nearby` : `The ${t.name.toLowerCase()} is dead. ${t.k === 'corv' ? 'A boarding party' : 'Ground troops'} will seize it`, 'good', 7);
  },
  // captured units fight, dead ones get occupied
  own(dt, h) {
    for (let i = this.fr.length - 1; i >= 0; i--) {
      const f = this.fr[i], t = f.t; f.tm += dt; if (!t.obj.parent || !t.q?._n && f.tm > 60) { for (const m of f.m) { m.removeFromParent(); m.geometry.dispose(); } for (const p of f.pp || []) People.drop(p); this.fr.splice(i, 1); continue; } for (const u of f.all) if (u.dish && f.ctl) u.dish.rotation.y += dt * 1.6;
      if (f.ctl) { if (rand() < dt * 1.2) FX.add(t.p.x, t.p.y + 4, t.p.z, { vy: 2, s0: .5, s1: .1, l: .5, c: [.4, 1.6, 2.6], a: 1, t: 1, add: 1 }); if ((f.cd -= dt) > 0) continue; f.cd = t.k === 'corv' ? 6 : 8; const T1 = Targets.filter(o => o.hp > 0 && !o.cap && o !== t && o.p.distanceTo(t.p) < 4200 && !(t.q?.sp === 'seize' && (o.k === 'radar' || o.k === 'launcher'))); for (const o of T1) { if (o.hid) { o.hid = 0; o.name = o.name.replace('Hidden a', 'A').replace('Hidden t', 'T'); } o.tag = Math.max(o.tag || 0, 12); } if (f.n <= 0) continue; const o = T1.sort((a, b) => a.p.distanceTo(t.p) - b.p.distanceTo(t.p))[0]; if (!o) continue; f.n--; const m = t.p.clone(); m.y += t.k === 'corv' ? 6 : 2.4; Shots.fire(m, V3(rand() - .5, 1.2, rand() - .5).normalize().multiplyScalar(60), { side: 1, guide: 1, tgt: o, turn: 3, vm: 260, ac: 130, trail: 1.5, k: 1.9, r: 10, dmg: 720, life: 24, loft: 1, obj: Weapons.ro(2.4) }); bus.emit('gun', 'rocket', m); }
      else if (!f.sz && f.tm > 21) { f.sz = 1; const sea = t.k === 'corv', pay = Math.round({ corv: 16000, radar: 8500, mbt: 5200, armor: 3800 }[f.k] || 2400); if (sea) { const m = mkMesh(UNIT.boat.mk); m.position.set(t.p.x + Math.cos(t.yaw) * 9, 0, t.p.z - Math.sin(t.yaw) * 9); m.rotation.y = t.yaw; Engine.scene.add(m); f.m.push(m); } else { f.pp = []; const a = rand() * TAU, x = t.p.x + Math.cos(a) * 7, z = t.p.z + Math.sin(a) * 7, m = mkMesh(WORK_MESH.flag(M(0x3f8f5a, .8))); m.position.set(x, World.hAt(x, z), z); Engine.scene.add(m); f.m.push(m); for (let j = 0; j < 4; j++) { const p = People.make('soldier', x + 2 + j * 1.6, z + (rand() - .5) * 5, { busy: 1 }); f.pp.push(p); } } Career.tx('contract', pay, `Captured ${t.name.toLowerCase()}`); Game.note(`${sea ? 'Boarding party' : 'Ground troops'}: "${f.all[0].name} secured." Bonus ${money(pay)}`, 'good', 6); Snd.play('cash'); Career.save(); }
    }
  },
  update(dt, h) {
    for (const t of Targets) if (t.jam > 0) t.jam -= dt; if (this.fr.length) this.own(dt, h); if (!this.is(h)) { if (this.run || this.sel.length) { this.run = 0; this.sel = []; this.fc = null; this.pg = this.rdy = 0; } return; }
    this.sel = this.sel.filter(t => this.ok(t) && this.d(h, t) < this.R * 1.05); if (Navy.jamT > 0 && !this.mode) { if ((this.t -= dt) < 0) { this.t = 1; this.fill(h); if (!this.sel.length) Navy.jamT = 0; } for (const t of this.sel) this.hit(t, dt); }
    if (this.fc && !this.ok(this.fc)) { this.fc = null; this.run = this.pg = this.rdy = 0; } const t = this.fc; if (!t || !this.mode) return; if (this.d(h, t) > this.FR) { if (this.run) { this.run = this.rdy = 0; Game.note('Focus lost: too far away', 'warn'); Snd.play('close'); } return; }
    if (!this.run) { this.pg = Math.max(0, this.pg - dt * .05); return; } this.hit(t, dt); const S = this.site(t); if (S) for (const u of [S.r, S.l]) if (u.hp > 0) this.hit(u, 0); this.pg = Math.min(1, this.pg + dt * h.pf.pods / 24); if (this.pg < 1) return; if (!this.ctl(t)) { this.take(h, 0); return; } if (!this.rdy) { this.rdy = 20; Snd.play('beep'); Game.note(`We are in. ${keyName(bind('sys'))} takes control, ${keyName(bind('ewm'))} switches it off for good`, 'good', 12); } else if ((this.rdy -= dt) <= 0) this.take(h, 0);
  },
  hit(t, dt) { t.jam = .4; t.jt = (t.jt || 0) + dt; if (rand() < dt * 3) FX.add(t.p.x + (rand() - .5) * 4, t.p.y + 2 + rand() * 3, t.p.z + (rand() - .5) * 4, { vy: 1, s0: .3, s1: .9, l: .35, c: [.5, 1.7, 2.8], a: .9, t: 1, add: 1 }); if ((t.k === 'quad' || t.k === 'drone') && t.jt > 5) Shots.damage(t, 9999, 1); }
};
Object.assign(SPEC, {
  // ---------- capture radar sites instead of flattening them ----------
  seize: {
    R: 8800, c: q => Work.mid(q.nv.s),
    setup(q, k, r, lv) { const n = Math.min(4, 2 + (lv > 2 ? 1 : 0)), t = Work.spread(LOC[q.to], n, 900, 700, 3000, 24, .3, Work.open); if (!t) return null; q.nv = { s: t.map(p => [...p, 1]), c: 0, n }; return 31000 + n * 9800; },
    desc: (q, f, t) => `The brigade wants the ${q.nv.n} missile sites around ${t} in one piece. Switch the pods to Focus with ${keyName(bind('ewm'))}, pick a radar and burn through it from up to ${UN.di(EW.FR).join(' ')} away. Then take it over with ${keyName(bind('sys'))}, or shut it down so ground troops can walk in. Every site that gets blown up instead costs you half its share.`,
    spawn(q, n) { for (const s of n.s) if (s[2]) Navy.site(q, s); Game.note(`Radar sites ahead. ${keyName(bind('ewm'))} switches the pods to Focus`, 'good', 7); },
    tick(q, n, N, dt, h) { Ghost.watch(N, dt, h); for (const S of N.sites) if (!S.s[2] && !S.cn) { S.cn = 1; if (S.cap) n.c++; Career.save(); } if (n.s.every(s => !s[2]) && !EW.fr.some(f => f.q === q && !f.ctl && !f.sz)) Navy.win(q, 'Radar sites captured', lerp(.5, 1, n.c / n.n), `${n.c} of ${n.n} taken intact`); },
    goal(q, h, G) { const c = Work.close(q.nv.s.filter(s => s[2]), h); return c && G(c.p[0], c.p[1], 'Radar site', 60); },
    parts(q, n) { return [[`Captured ${n.c} of ${n.n}`, 0], [EW.rdy ? `${keyName(bind('sys'))} takes control, ${keyName(bind('ewm'))} switches off` : EW.run ? `Focus ${Math.round(EW.pg * 100)}%` : EW.mode ? `Get within ${UN.di(EW.FR).join(' ')} of a radar` : `${keyName(bind('ewm'))} switches to Focus`, 0]]; }
  },
  // ---------- blind a squadron so the escorts can shoot first ----------
  fleet: {
    R: 9800, c: () => Navy.sea,
    setup(q, k, r, lv) { const l = LOC.carrier, n = Math.min(5, 2 + lv), s = []; for (let i = 0; i < 90 && s.length < n; i++) { const p = Navy.deep(l.x, l.z, 3300, 5600, 14); if (p && s.every(o => hyp(o[0] - p[0], o[1] - p[1]) > 520)) s.push([p[0], p[1], 1, Math.atan2(-(l.x - p[0]), -(l.z - p[1]))]); } if (s.length < 2) return null; q.nv = { s, hp: 100, n: s.length }; return 27000 + s.length * 9400; },
    desc: q => `${q.nv.n} missile corvettes are heading for the carrier group. Keep them blinded with Blanket jamming: a ship that has been jammed for seven seconds cannot stop the missiles our escorts fire at it. Focus can also take a ship over completely, and it will turn on the others.`,
    spawn(q, n) { for (const s of n.s) if (s[2]) Ghost.ship(q, s); },
    tick(q, n, N, dt, h) {
      Ghost.watch(N, dt, h); const l = LOC.carrier; for (const t of N.u) {
        if (t.hp <= 0) continue; const dx = l.x - t.p.x, dz = l.z - t.p.z, d = hyp(dx, dz), J = t.jam > 0; d > 1900 ? Ghost.steer(t, dx, dz, J ? 5 : 9.5, dt) : Ghost.steer(t, dz, -dx, 6, dt); t.u[0] = Math.round(t.p.x); t.u[1] = Math.round(t.p.z); if (!J) t.jt = Math.max(0, (t.jt || 0) - dt * .7); t.fi = (t.fi || 0) - dt;
        if (J && t.jt > 7 && t.fi <= 0 && !(N.fc > N.t)) { t.fi = 9; N.fc = N.t + 4.2; const e = rand.pick(Sites.map.carrier.esc), m = V3(e.x, 34, e.z); Shots.fire(m, V3(0, 60, 0), { side: 1, guide: 1, loft: 2, tgt: t, turn: 3, vm: 290, ac: 120, trail: 1.5, k: 2.2, r: 14, dmg: 1180, life: 34, obj: Weapons.ro(2.6) }); bus.emit('gun', 'rocket', m); if (!N.f1) { N.f1 = 1; Game.note('Escort: "They cannot see us. Missiles away!"', 'good', 5); } }
        t.sv = (t.sv ?? 20 + rand() * 16) - (J ? 0 : dt); if (d < 3600 && t.sv < 0) { t.sv = 32; const e = V3(l.x + (rand() - .5) * 60, 14, l.z + (rand() - .5) * 60), m = t.p.clone().setY(9); Shots.fire(m, V3(0, 60, 0), { side: 2, guide: 1, tgt: null, gp: e, turn: 2.6, vm: 210, ac: 90, trail: 1.4, k: 2.2, dmg: 0, life: 24, obj: Weapons.ro(2.4) }); bus.emit('gun', 'rocket', m); Game.note('A corvette has fired on the carrier group. Jam it', 'bad', 5); N.q.push([d / 190 + 1, () => { if (!N.over) Navy.group(q, n, 11, 'corvettes'); }]); }
      } Ghost.sunk(N); if (q._n && n.s.every(s => !s[2])) Navy.win(q, 'Squadron defeated', lerp(.65, 1, n.hp / 100), `Carrier group at ${Math.round(n.hp)}%`);
    },
    goal(q, h, G) { const c = Work.close(q.nv.s.filter(s => s[2]), h); return c && G(c.p[0], c.p[1], 'Missile corvette', 60); },
    parts(q, n) { return [[`Corvettes left ${n.s.filter(s => s[2]).length} of ${n.n}`, 0], [`Carrier group ${Math.round(n.hp)}%`, 0], [Navy.jamT > 0 ? `Blinded ${EW.sel.filter(t => t.k === 'corv').length} ships` : EW.run ? `Focus ${Math.round(EW.pg * 100)}%` : `${keyName(bind('sys'))} starts the pods`, 0]]; }
  }
});
for (const k of ['seize', 'fleet']) NAVY[k] = NAVY_WAR[k] = 1;
{
  const A = { air: ['c130'] }, MI = ['frostline', 'stonewall', 'garrick', 'holloway', 'redrock', 'elmo'], FO = ['viper', 'scorpion', 'raven', 'jackal', 'cinder', 'wolf', 'kiln', 'basilisk', 'mantis', 'hydra'];
  TPL.push(['aegis', 3, MI, FO, { ...A, sp: 'seize', need: 'pods', n: 'Radar seizure', w: 4 }], ['navy', 3, [...MI, 'kestra', 'marlow'], ['carrier'], { ...A, sp: 'fleet', need: 'pods', n: 'Fleet blackout', w: 4 }], ['brigade', 3, ['brannock', 'kestrel'], ['viper', 'raven', 'jackal', 'cinder'], { ...A, sp: 'jamesc', need: 'pods', n: 'Strike package escort', w: 3 }], ['brigade', 3, ['brannock', 'kestrel'], FO.slice(0, 6), { ...A, sp: 'awacs', need: 'radar', n: 'Airborne command post', w: 3.4 }], ['brigade', 3, MI, FO.slice(0, 7), { ...A, sp: 'sam', need: 'pods', n: 'Air defense suppression', w: 3 }]);
}
