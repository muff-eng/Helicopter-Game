// MQ-84K: a tailless-looking delta strike drone, 10.6 m long and 9.2 m across, that leaves the C-17 folded. Nose along -z, origin at the centre of gravity.
// The wings are two panels a side that fold over each other into the spine, the two fins lie flat on the aft deck, and the exhaust runs in a shallow trough between them
function mq84() {
  const G = new T.Group(), LT = M(0x5e656a, .62, .12), DK = M(0x40464b, .66, .12), TR = M(0x23272a, .5, .5), EDGE = M(0x737b80, .55, .15), put = (p, f, mt = uberMat) => { const o = mkMesh(f, mt); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  put(G, b => {
    // chined body: sharp edge all round, flat belly, the back swells into the engine and sinks to the trough
    b.loft([[-5.5, .0, .02, .03, .01], [-5.1, -.12, .1, .24, 0], [-4.4, -.24, .22, .52, 0], [-3.4, -.36, .38, .82, 0], [-2.2, -.46, .56, 1.06, .02], [-.8, -.52, .68, 1.2, .04], [.8, -.52, .72, 1.24, .05], [2.2, -.46, .66, 1.24, .05], [3.4, -.34, .46, 1.18, .04], [4.4, -.2, .22, 1.08, .02], [5.05, -.06, .04, .96, 0]].map(([z, yb, yt, w, yc]) => ({ z, yb, yt, w, yc, nt: 1.55, nb: 1.7 })), 48, LT, { flat: 0 });
    // single ventral intake with a dark mouth and a splitter
    b.loft([[-2.3, -1.0, -.44, .5], [-1.9, -1.02, -.4, .54], [-.6, -.96, -.4, .56], [.9, -.74, -.4, .5], [2.2, -.52, -.36, .36]].map(([z, yb, yt, w]) => ({ z, yb, yt, w, nt: 3.4, nb: 3 })), 28, LT); b.loft([[-2.32, -.96, -.5, .46], [-2.28, -.95, -.51, .45]].map(([z, yb, yt, w]) => ({ z, yb, yt, w, nt: 3.4, nb: 3 })), 24, MAT.black); b.box(0, -.43, -2.2, 1.0, .03, .5, DK, { c: 1 });
    // exhaust trough: flat nozzle under the end of the spine, heat-soaked tiles behind it
    b.box(0, .44, 2.95, .96, .2, .5, TR, { c: 1, bv: .05 }); b.box(0, .44, 3.21, .8, .12, .02, MAT.black, { c: 1 }); b.prof([[3.15, .36], [5.0, .04], [5.0, .015], [3.15, .28]], .94, M(0x4d3f33, .6, .5)); for (let i = 0; i < 5; i++) b.box(0, .335 - i * .064, 3.42 + i * .37, .9, .01, .03, TR, { c: 1, rx: .17 }); for (const q of [-1, 1]) b.prof([[2.7, .56], [3.6, .47], [5.0, .1], [5.0, 0], [2.7, .2]], .07, DK, { x: q * .53 });
    // seams, sensor window under the nose, air data probes, lights
    b.box(0, -.2, -4.5, .3, .16, .5, DK, { c: 1, bv: .04 }); b.box(0, -.3, -4.48, .24, .06, .36, OPTIC, { c: 1, bv: .02 }); for (const q of [-1, 1]) { b.box(q * .18, .5, -2.6, .012, .05, .9, DK, { c: 1 }); b.sph(q * .5, .32, -3.4, .05, OPTIC, { s: 10 }); b.pipe([q * .3, .06, -4.9], [q * .42, .06, -5.3], .012, MAT.steel); } b.box(0, .72, -.2, .3, .05, .8, NWHITE, { c: 1, bv: .02 }); b.pipe([0, 0, -5.4], [0, 0, -6.0], .014, MAT.steel);
    b.box(0, -.52, 1.7, .9, .02, .1, TR, { c: 1 });
  });
  // weapon bay doors either side of the intake duct
  const doors = [-1, 1].map(q => { const d = new T.Group(); d.position.set(q * 1.06, -.4, .6); put(d, b => b.box(-q * .23, 0, 0, .46, .03, 2.9, DK, { c: 1, bv: .01 })); G.add(d); return [d, q]; });
  // wings: inner and outer panel, hinged fore and aft
  const LEz = x => -1.9 + (x - 1.0) * 1.42, TEz = x => 3.9 - (x - 1.0) * .1, XF = 2.75, XT = 4.6, panel = (b, q, a, c) => b.wing(null, null, LT, { s: 14, secs: [a, (a + c) / 2, c].map(x => ({ p: [q * (x - a), 0, LEz(x)], c: TEz(x) - LEz(x) - .34, t: lerp(.2, .06, (x - 1) / 3.6) })) }); const wings = [-1, 1].map(q => {
    const g = new T.Group(), o = new T.Group(), e1 = new T.Group(), e2 = new T.Group(); g.position.set(q * 1.0, .02, 0); put(g, b => { panel(b, q, 1.0, XF); b.box(q * (XF - 1.0), 0, (LEz(XF) + TEz(XF)) / 2, .04, .13, TEz(XF) - LEz(XF) - .6, TR, { c: 1 }); }); o.position.set(q * (XF - 1.0), 0, 0); put(o, b => { panel(b, q, XF, XT); b.box(q * (XT - XF), 0, LEz(XT) + .62, .035, .06, .7, EDGE, { c: 1, bv: .015 }); }); g.add(o); G.add(g);
    // elevons on the trailing edge
    for (const [e, P, a, c] of [[e1, g, 1.15, XF - .06], [e2, o, XF + .06, XT - .2]]) { const a0 = P === g ? 1.0 : XF; e.position.set(0, 0, TEz(a) - .38); put(e, b => b.wing(null, null, DK, { s: 8, secs: [a, c].map(x => ({ p: [q * (x - a0), 0, TEz(x) - TEz(a) + .02], c: .42, t: .06 })) })); P.add(e); } return { q, g, o, e1, e2 };
  });
  const spine = [-1, 1].map(q => { const d = new T.Group(); d.position.set(q * .98, .3, .9); put(d, b => b.box(-q * .46, .24, 0, .94, .025, 5.2, DK, { c: 1, rz: q * -.44 })); G.add(d); return [d, q]; });
  // fins: canted out 38 degrees when up
  const fins = [-1, 1].map(q => { const f = new T.Group(); f.position.set(q * .86, .12, 0); put(f, b => { b.wing(null, null, LT, { s: 12, secs: [[0, 2.7, 2.15, .12], [1.0, 3.45, 1.55, .09], [1.75, 4.05, 1.0, .05]].map(([y, z, c, t]) => ({ p: [0, y, z], c, t })) }); }); G.add(f); return { q, f }; });
  // engine glow in the slot, no flame: it does not afterburn
  const gm = new T.MeshBasicMaterial({ color: 0xff8a4a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), glow = new T.Mesh(new T.PlaneGeometry(.78, .11), gm); glow.position.set(0, .44, 3.225); G.add(glow);
  // rocket sled bottles strapped under the tail for the launch
  const jb = put(G, b => { for (const q of [-1, 1]) { b.push(q * .62, -.62, 3.4); jatoBottle(b, 1.3); b.pop(); b.box(q * .62, -.44, 2.6, .1, .22, .5, MAT.dsteel, { c: 1 }); } }), fl = new T.Group(); for (const q of [-1, 1]) for (const [r, l, c, a] of [[.24, 3.6, 0xff8a3a, .5], [.13, 2.4, 0xffe2b0, .85]]) { const k = new T.CylinderGeometry(r, r * .25, l, 16, 1, true); k.translate(0, -l / 2, 0); const e = new T.Mesh(k, flameMat()); e.material.color.set(c); e.material.opacity = a; e.rotation.x = -PI / 2; e.position.set(q * .62, -.62, 3.8); e.renderOrder = 6; fl.add(e); } fl.visible = false; G.add(fl);
  // stores in the bay, shown while the doors are open
  const bay = new T.Group(); G.add(bay); const S = {
    g: G, doors, wings, fins, glow: gm, jb, fl, bay, k: 1, dk: 0,
    pose(k) { this.k = k; const s = (a, b) => { const t = sat((k - a) / (b - a)); return t * t * (3 - 2 * t); }, up = s(.06, .3), un = s(.24, .8), fi = s(.45, .95), cl = s(.72, 1), op = Math.max(0, s(0, .22) - cl); for (const { q, g, o } of wings) { g.position.y = lerp(-.06 + (q > 0 ? .09 : 0), .02, up) + Math.sin(un * PI) * .62; g.position.x = q * lerp(.72, 1.0, un); g.rotation.z = q * (1 - un) * (PI - .16); g.scale.y = lerp(.55, 1, un); o.rotation.z = -q * (1 - s(.4, .84)) * (PI - .05); o.visible = k > .12; g.visible = k > .04; } for (const [d, q] of spine) { d.rotation.z = -q * op * 1.7; d.visible = k < .995; } for (const { q, f } of fins) { f.rotation.z = -q * lerp(-1.42, .62, fi); f.position.x = q * lerp(.62, .86, fi); f.position.y = lerp(.3, .12, fi); f.scale.setScalar(lerp(.82, 1, fi)); f.visible = k > .2 || k <= .2; } },
    fly(dt, x, y, thr, open) { for (const { q, e1, e2 } of wings) { const a = clamp(y * .35 + q * x * .3, -.5, .5); e1.rotation.x = damp(e1.rotation.x, a, 10, dt); e2.rotation.x = damp(e2.rotation.x, a, 10, dt); } this.glow.opacity = .15 + thr * .5; this.dk = approach(this.dk, open ? 1 : 0, dt * 4); for (const [d, q] of doors) d.rotation.z = -q * this.dk * 1.75; },
    dispose() { G.traverse(o => { o.geometry?.dispose(); }); }
  }; S.pose(1); return S;
}
