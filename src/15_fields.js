// Things weapons leave on the ground: laid mines, enemy minefields, clearing lines and burning patches
const Fields = {
  mines: [], foe: [], lines: [], fires: [],
  // ---- fire: incendiary rounds keep hurting whatever stands in them ----
  burn(p, r = 3, L = 5.5) { const y = World.surf(p.x, p.z); if (p.y > y + 6 || World.hAt(p.x, p.z) < 0) return; for (const f of this.fires) if (hyp(f.p.x - p.x, f.p.z - p.z) < 2.6) { f.t = Math.max(f.t, L); return; } if (this.fires.length > 60) this.fires.shift(); this.fires.push({ p: V3(p.x, Math.max(y, p.y - .5), p.z), r, t: L, k: rand() * .25 }); },
  // ---- mines dropped by the Little Bird ----
  mineGeo() { return this.mg ||= mkMesh(b => mineDisc(b, 0, 0, 0)).geometry; },
  drop(h, m, q) { const o = new T.Mesh(this.mineGeo(), uberMat); o.castShadow = true; Engine.scene.add(o); this.mines.push({ p: m.clone(), v: h.v.clone().multiplyScalar(.9), t: 0, o, q: q || Navy.own.find(q => q.sp === 'minelay' && !q._n.over) || null }); },
  set(x, z, q) { const o = new T.Mesh(this.mineGeo(), uberMat); o.position.set(x, World.top(x, z), z); Engine.scene.add(o); this.mines.push({ p: o.position.clone(), v: V3(), t: 9, live: 1, o, q }); },
  // ---- rocket-fired line: the rocket pulls a rope out ahead, it settles, then the whole length goes off ----
  line(h, m, at) {
    const d = at.clone().sub(m).setY(0), L = clamp(d.length(), 95, 200); d.normalize(); const e = V3(m.x + d.x * L, 0, m.z + d.z * L); e.y = World.surf(e.x, e.z); const N = 14, seg = []; const g = this.rg ||= new T.CylinderGeometry(.075, .075, 1, 6), mt = this.rm ||= new T.MeshLambertMaterial({ color: 0xe8d9a8 }); for (let i = 0; i < N; i++) { const s = new T.Mesh(g, mt); s.visible = false; Engine.scene.add(s); seg.push(s); }
    const o = mkMesh(b => { b.cyl(0, 0, .5, .075, .9, MAT.white, { rx: -PI / 2, s: 10 }); b.cyl(0, 0, -.4, .075, .22, MAT.orange, { rx: -PI / 2, s: 10, r2: .01 }); }); Engine.scene.add(o); this.lines.push({ a: m.clone(), e, d, L, t: 0, seg, o, st: 0 }); bus.emit('gun', 'rocket', m);
  },
  node(l, k) { const x = l.e.x - l.d.x * k * l.len, z = l.e.z - l.d.z * k * l.len; return V3(x, World.surf(x, z) + .1, z); },
  update(dt, h) {
    for (let i = this.fires.length - 1; i >= 0; i--) { const f = this.fires[i]; f.t -= dt; f.k -= dt; if (rand() < dt * 13) FX.fire(V3(f.p.x + (rand() - .5) * f.r, f.p.y + .3, f.p.z + (rand() - .5) * f.r), 1.1); if (rand() < dt * 3) FX.smoke(f.p, .8, .85, 2.4); if (f.k < 0) { f.k = .25; for (const q of People.list) if (q.side === 2 && !q.dead && hyp(q.x - f.p.x, q.z - f.p.z) < f.r + .8) Shots.damage(q, 9, 1); for (const t of Targets) if (t.hp > 0 && t.p.distanceTo(f.p) < f.r * .6 + t.r) Shots.damage(t, 9 + (t.armor || 0), 1); } if (f.t <= 0) this.fires.splice(i, 1); }
    for (let i = this.mines.length - 1; i >= 0; i--) {
      const m = this.mines[i]; m.t += dt; let gone = 0; if (!m.live) { m.v.x *= Math.exp(-dt * .6); m.v.z *= Math.exp(-dt * .6); m.v.y -= GRAV * dt; m.p.addScaledVector(m.v, dt); const y = World.surf(m.p.x, m.p.z); m.o.rotation.x += dt * 2; if (m.p.y <= y + .02) { m.p.y = y; m.o.rotation.set(0, rand() * 6, 0); if (World.hAt(m.p.x, m.p.z) < .2) { gone = 1; Game.note('That mine went into the water', 'warn', 3); } else { m.live = 1; m.t = 0; FX.hit(m.p, 1); if (m.q && m.q._n && !m.q._n.over) SPEC.minelay.laid(m.q, m); } } m.o.position.copy(m.p); }
      else if (m.t > 1.2) for (const t of Targets) if (t.hp > 0 && t.obj && t.k !== 'boat' && t.k !== 'drone' && hyp(t.p.x - m.p.x, t.p.z - m.p.z) < 4.4) { gone = 1; FX.explode(m.p, 1.9); Shots.splash(m.p, GUNS.mine.blast, GUNS.mine.dmg, 1, t); break; }
      if (gone || m.t > 1100) { m.o.removeFromParent(); this.mines.splice(i, 1); }
    }
    for (let i = this.lines.length - 1; i >= 0; i--) {
      const l = this.lines[i]; l.t += dt; const T1 = l.L / 105; if (l.st === 0) {
        const k = Math.min(1, l.t / T1), at = k => { const p = l.a.clone().lerp(l.e, k); p.y += Math.sin(k * PI) * 13; return p; }, p = at(k), v = at(Math.min(1, k + .02)).sub(at(Math.max(0, k - .02))).normalize(); l.o.position.copy(p); l.o.quaternion.setFromUnitVectors(V3(0, 0, -1), v); FX.add(p.x, p.y, p.z, { s0: .4, s1: 2.4, l: 1.1, c: [.62, .6, .57], a: .5, low: 1 }); FX.add(p.x, p.y, p.z, { s0: .6, s1: .2, l: .07, c: [3, 1.8, .7], a: 1, t: 1, add: 1 });
        const n = l.seg.length, len = Math.min(112, l.L * k), sag = q => { const kk = k - q * len / l.L, r = at(Math.max(0, kk)); return r; }; for (let j = 0; j < n; j++) this.rope(l.seg[j], sag(j / n), sag((j + 1) / n)); if (k >= 1) { l.st = 1; l.t = 0; l.len = Math.min(112, l.L); l.o.removeFromParent(); FX.hit(l.e, 1); }
      } else if (l.st === 1) { const n = l.seg.length, dr = sat(l.t / .9), P = k => { const g = this.node(l, k), a = Math.sin((1 - k * l.len / l.L) * PI) * 13 * (1 - dr) * (1 - dr); g.y += Math.max(0, a); return g; }; for (let j = 0; j < n; j++) this.rope(l.seg[j], P(j / n), P((j + 1) / n)); if (l.t > 2.1) { l.st = 2; l.t = 0; l.i = 0; } }
      else { while (l.i < 14 && l.t > l.i * .035) { const p = this.node(l, l.i / 13); if (l.i % 2 === 0) FX.explode(p, 1.15); else FX.hit(p, 1); Shots.splash(p, GUNS.line.blast, GUNS.line.dmg, 1); this.sweep(p); l.seg[l.i].removeFromParent(); l.i++; } if (l.i >= 14) this.lines.splice(i, 1); }
    }
    void h;
  },
  rope(s, a, b) { const d = b.clone().sub(a), L = d.length(); s.visible = L > .05; if (!s.visible) return; s.position.copy(a).addScaledVector(d, .5); s.scale.set(1, L, 1); s.quaternion.setFromUnitVectors(V3(0, 1, 0), d.divideScalar(L)); },
  // every buried mine near this stretch of the line goes off with it
  sweep(p) { for (const f of this.foe) for (let i = 0; i < f.m.length; i++) { const m = f.m[i]; if (!m[2] || hyp(m[0] - p.x, m[1] - p.z) > 13) continue; this.pop(f, i); if (rand() < .3) FX.explode(V3(m[0], World.hAt(m[0], m[1]) + .3, m[1]), .7); } },
  pop(f, i) { f.m[i][2] = 0; f.im.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0)); f.im.instanceMatrix.needsUpdate = true; },
  // an enemy minefield: m is [[x, z, live]…] and is saved with the contract
  lay(m) { const im = new T.InstancedMesh(mkMesh(b => { b.cyl(0, -.04, 0, .85, .06, M(0x5a4a34, 1), { s: 14, r2: .6 }); b.cyl(0, -.02, 0, .42, .16, M(0x3c3a2c, .8), { s: 16 }); b.cyl(0, .14, 0, .16, .06, M(0x8a6a2c, .7), { s: 12 }); b.pipe([.7, 0, .1], [.7, 1.3, .1], .025, MAT.steel, { s: 5 }); b.box(.96, .92, .1, .5, .36, .02, MAT.red); }).geometry, new T.MeshLambertMaterial({ vertexColors: true }), m.length), X = new T.Matrix4(); m.forEach((q, i) => im.setMatrixAt(i, q[2] ? X.makeTranslation(q[0], World.hAt(q[0], q[1]), q[1]) : new T.Matrix4().makeScale(0, 0, 0))); im.frustumCulled = false; Engine.scene.add(im); const f = { m, im }; this.foe.push(f); return f; },
  lift(f) { f.im.removeFromParent(); f.im.geometry.dispose(); this.foe = this.foe.filter(o => o !== f); },
  clear() { for (const m of this.mines) m.o.removeFromParent(); for (const l of this.lines) { l.o.removeFromParent(); for (const s of l.seg) s.removeFromParent(); } for (const f of [...this.foe]) this.lift(f); this.mines = []; this.lines = []; this.fires = []; }
};
